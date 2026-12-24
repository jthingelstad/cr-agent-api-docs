"""Credential discovery must identify a key by what it IS, not what it is called."""

import base64
import json

import pytest

from crprobe.credentials import Candidate, default_key_files, discover


def _fake_jwt(payload: dict) -> str:
    def seg(obj):
        raw = json.dumps(obj).encode()
        return base64.urlsafe_b64encode(raw).decode().rstrip("=")
    # The signature must still be valid base64url even though nothing verifies
    # it -- PyJWT decodes all three segments before it decides to skip checking.
    fake_sig = base64.urlsafe_b64encode(b"not-a-real-signature").decode().rstrip("=")
    return f"{seg({'alg': 'HS512', 'typ': 'JWT'})}.{seg(payload)}.{fake_sig}"


SUPERCELL = _fake_jwt({"iss": "supercell", "aud": "supercell:gameapi",
                       "limits": [{"cidrs": ["203.0.113.7/32"], "type": "client"}]})
OTHER_SERVICE = _fake_jwt({"iss": "some-other-issuer", "sub": "abc"})


def test_finds_key_under_an_unexpected_variable_name(tmp_path):
    """The whole point: point it at any file and it works out which value is the key."""
    env = tmp_path / ".env"
    env.write_text(f"TOTALLY_UNRELATED_NAME={SUPERCELL}\nDEBUG=true\n")

    found = discover((str(env),))

    assert [c.name for c in found] == ["TOTALLY_UNRELATED_NAME"]
    assert found[0].looks_supercell


def test_ignores_jwts_from_other_services(tmp_path):
    env = tmp_path / ".env"
    env.write_text(f"SESSION_JWT={OTHER_SERVICE}\n")

    assert discover((str(env),)) == []


def test_ignores_other_providers_secrets_by_name(tmp_path):
    """A .env is a junk drawer; probing AWS keys wastes calls and buries the answer."""
    env = tmp_path / ".env"
    env.write_text("AWS_SECRET_ACCESS_KEY=wJalrXUtnFEMI/K7MDENG\nGITHUB_TOKEN=ghp_xxx\n")

    assert discover((str(env),)) == []


def test_supercell_keys_sort_before_weaker_guesses(tmp_path):
    env = tmp_path / ".env"
    env.write_text(f"CR_API_KEY=not-a-jwt-just-a-name-match\nSOMETHING={SUPERCELL}\n")

    found = discover((str(env),))

    assert found[0].name == "SOMETHING", "a positively identified key must be tried first"


def test_reads_a_file_that_is_only_the_token(tmp_path):
    bare = tmp_path / "token.txt"
    bare.write_text(f"  {SUPERCELL}  \n")

    found = discover((str(bare),))

    assert len(found) == 1
    assert found[0].name == "(file contents)"


def test_key_name_narrows_to_one_variable(tmp_path):
    env = tmp_path / ".env"
    second = _fake_jwt({"iss": "supercell", "candidate": "second"})
    env.write_text(f"FIRST={SUPERCELL}\nSECOND={second}\n")

    found = discover((str(env),), name="SECOND")

    assert [c.name for c in found] == ["SECOND"]


def test_allowlist_is_extracted_and_compared():
    candidate = Candidate("t/.env", "K", SUPERCELL, json.loads(
        base64.urlsafe_b64decode(SUPERCELL.split(".")[1] + "==").decode()))

    assert candidate.allowed_cidrs == ["203.0.113.7/32"]
    assert candidate.permits_ip("203.0.113.7") is True
    assert candidate.permits_ip("198.51.100.9") is False
    assert candidate.permits_ip(None) is None, "unknown IP must not be reported as a mismatch"


def test_label_never_exposes_the_value():
    candidate = Candidate("elixir-mcp/.env", "CR_API_TOKEN", SUPERCELL)

    assert candidate.label == "elixir-mcp/.env:CR_API_TOKEN"
    assert SUPERCELL not in repr(candidate)


@pytest.mark.parametrize("segment", [0, 1], ids=["header", "payload"])
def test_deeply_nested_jwt_is_not_a_candidate(tmp_path, segment):
    """Unverified candidate inspection must reject malformed recursive input."""
    parts = SUPERCELL.split(".")
    nested = b"[" * 2000 + b"0" + b"]" * 2000
    parts[segment] = base64.urlsafe_b64encode(nested).decode().rstrip("=")
    env = tmp_path / ".env"
    env.write_text(f"CANDIDATE={'.'.join(parts)}\n")

    assert discover((str(env),)) == []


def test_noncanonical_signature_is_not_a_candidate(tmp_path):
    """Identification still requires syntactically valid JWT segments."""
    env = tmp_path / ".env"
    env.write_text(f"CANDIDATE={SUPERCELL[:-1]}x\n")

    assert discover((str(env),)) == []


@pytest.mark.parametrize("var", ["API_KEY", "KEY", "TOKEN", "API_TOKEN"])
def test_a_generic_variable_name_is_not_a_candidate(tmp_path, var):
    """Another service's API_KEY must never be sent to Supercell as a Bearer token."""
    env = tmp_path / ".env"
    env.write_text(f"{var}=some-other-services-secret\n")

    assert discover((str(env),)) == []


def test_a_generic_variable_is_usable_when_named_explicitly(tmp_path):
    env = tmp_path / ".env"
    env.write_text("API_KEY=synthetic-not-a-jwt\nTOKEN=another-synthetic-value\n")

    found = discover((str(env),), name="API_KEY")

    assert [c.name for c in found] == ["API_KEY"]


def test_reads_a_single_line_json_key_file(tmp_path):
    """Minified JSON has no newline and may have no '='; it is still JSON."""
    keyfile = tmp_path / "key.json"
    keyfile.write_text(json.dumps({"apiKey": SUPERCELL, "port": 8080}, separators=(",", ":")))

    found = discover((str(keyfile),))

    assert [c.name for c in found] == ["apiKey"]
    assert found[0].looks_supercell


def test_a_json_file_that_is_not_an_object_yields_nothing(tmp_path):
    keyfile = tmp_path / "key.json"
    keyfile.write_text("[1,2,3]")

    assert discover((str(keyfile),)) == []


def test_default_key_files_are_siblings_of_the_repo(tmp_path):
    """The repo sits beside the other project checkouts; no absolute home paths."""
    repo = tmp_path / "group" / "cr-agent-api-docs"
    (repo / ".git").mkdir(parents=True)

    files = default_key_files(repo)

    assert files == (
        str(tmp_path / "group" / "drop.poapkings.com" / ".env"),
        str(tmp_path / "group" / "elixir-mcp" / ".env"),
        str(repo / ".env"),
        "./.env",
    )


def test_default_key_files_in_a_worktree_follow_the_main_checkout(tmp_path):
    """A linked worktree has no siblings of its own; the main checkout does."""
    main = tmp_path / "group" / "cr-agent-api-docs"
    (main / ".git" / "worktrees" / "wt").mkdir(parents=True)
    worktree = tmp_path / "elsewhere" / "cr-agent-api-docs"
    worktree.mkdir(parents=True)
    (worktree / ".git").write_text(f"gitdir: {main / '.git' / 'worktrees' / 'wt'}\n")

    files = default_key_files(worktree)

    assert files[0] == str(tmp_path / "group" / "drop.poapkings.com" / ".env")
    assert files[2] == str(main / ".env")


def test_default_key_files_resolve_from_this_checkout():
    from pathlib import Path

    import crprobe.credentials as creds

    here = Path(creds.__file__).resolve().parents[3]
    assert creds.REPO_ROOT == here
    assert all("~" not in p for p in default_key_files())
