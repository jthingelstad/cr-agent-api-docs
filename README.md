# Clash Royale API Agent Reference

This repository is an agent-first documentation set for the public Clash Royale API at `https://api.clashroyale.com/v1`.

It is designed for agentic use: LLM agents, coding agents, automation workflows, and API clients that need a practical,
accurate reference for live endpoint behavior rather than a thin endpoint list.

## What This Provides

- A structured reference for the documented Clash Royale API surface area
- Endpoint-by-endpoint notes on parameters, response shapes, pagination, caching, and error behavior
- Field-level model references based on live API responses
- Gameplay-mode context so agents do not treat Trophy Road as the only meaningful player activity surface
- Coverage of known quirks, broken endpoints, removed endpoints, and inconsistent behaviors
- Cross-links between related resources such as players, clans, river race, locations, rankings, tournaments, cards,
  events, and leaderboards

## Intended Use

This repo is written to be consumed by agents as much as by humans.

That means it emphasizes:

- Deterministic endpoint descriptions
- Observed response schemas
- Edge cases and failure modes
- Notes about deprecated or misleading API behavior
- Practical implementation details an agent can use when generating code, tools, tests, or integrations

If you are building an autonomous or semi-autonomous client, this collection is meant to reduce guesswork.

## Recommended Agent Workflow

If an agent is using this repo to answer questions, generate integrations, or validate API behavior, the recommended
order is:

1. Start with [index.md](index.md) for common API rules, global caveats, and endpoint discovery.
2. Open the domain file for the target surface area such as [players.md](players.md) or [clans.md](clans.md).
3. Use [models.md](models.md) or the focused files in [models/](models/) to validate field presence, optionality, and
   shared object shapes.
4. Use [game-modes.md](game-modes.md) when interpreting player activity across Trophy Road, Ranked / Path of Legend,
   Clan Wars, events, tournaments, 2v2, and side modes.
5. Prefer observed behavior notes over generic assumptions, especially for pagination, error payloads, and older
   endpoints.
6. Treat endpoints marked broken, disabled, or removed as operational constraints, not temporary noise.

The intended opinionated use is simple: agents should treat this repo as a live-behavior reference, not just a static
API catalog.

## Reference Anchor

For clan-based examples and verification, this documentation uses this sample clan tag:

- `#J2RGCRVG`

Remember that Clash Royale tags must be URL-encoded in paths:

- `#J2RGCRVG` → `%23J2RGCRVG`

## Contents

- [index.md](index.md): master index and common API behavior
- [players.md](players.md): player profiles, battle logs, upcoming chests
- [clans.md](clans.md): clan detail, members, river race, clan search
- [locations.md](locations.md): locations, rankings, seasons, Path of Legend
- [leaderboards.md](leaderboards.md): game-mode leaderboards
- [tournaments.md](tournaments.md): player-created tournaments
- [globaltournaments.md](globaltournaments.md): global tournaments
- [cards.md](cards.md): card catalog and support items
- [events.md](events.md): current live events
- [challenges.md](challenges.md): undocumented challenge endpoint status
- [game-modes.md](game-modes.md): gameplay-mode context and API observability notes
- [deck-archetypes.md](deck-archetypes.md): how players name decks, with a source per fact
- [wiki-api-crosswalk.md](wiki-api-crosswalk.md): wiki concept to API doc crosswalk
- [models.md](models.md): shared response model router
- [models/](models/): focused model reference files
- [recipes/](recipes/): short procedures, such as pagination, card-level normalization and verifying a claim
- [data/endpoints.json](data/endpoints.json): machine-readable endpoint routing and quirks
- [data/wiki-api-crosswalk.json](data/wiki-api-crosswalk.json): machine-readable wiki/API crosswalk
- [data/game-modes.json](data/game-modes.json): machine-readable mode taxonomy for agent routing
- [data/card-roles.json](data/card-roles.json): machine-readable win conditions, bait units and bridge partners
- [data/deck-aliases.json](data/deck-aliases.json): machine-readable community deck names and what they resolve to
- [tools/cr-probe/](tools/cr-probe/): `crprobe`, the tool that calls, watches and records the live API
- [fan-content-policy.md](fan-content-policy.md): Supercell fan content constraints

## Status

The docs in this repo are intended to reflect live behavior, including places where the API is inconsistent, partially
broken, or no longer maintained cleanly.

Use [index.md](index.md) as the starting point.

## Quality Checks

The Node-based documentation tooling lives in [tools/docs-build/](tools/docs-build/) to keep the repository root focused
on the docs themselves.

Run all checks from the repository root with:

```sh
npm --prefix tools/docs-build run build
```

Run Markdown formatting with:

```sh
npm --prefix tools/docs-build run format
```

The docs tooling's dependency checks are `npm --prefix tools/docs-build run test:audit`,
`npm audit --prefix tools/docs-build --omit=dev --audit-level=low` and
`npm --prefix tools/docs-build run audit:dependencies`. The [audit policy](tools/docs-build/AUDIT.md) records the one
approved development-only exception and its removal condition.

The gate is CI: every pull request runs the docs build, the offline `crprobe` tests and a workflow lint, and `main`
accepts a change only when the aggregate `validate` check is green. See [AGENTS.md](AGENTS.md) for how changes land.

As an optional convenience, versioned local Git hooks run the same docs build before a commit or push. They are not
installed by default; to enable them in a clone, run:

```sh
git config core.hooksPath tools/git-hooks
```

## Fan Content and Attribution

This is an unofficial, non-commercial fan reference. It is not affiliated with, authorized, or endorsed by Supercell.
Clash Royale and the Clash Royale API are trademarks of Supercell, and the game data, card names, and API behavior
described here are Supercell's intellectual property, referenced under Supercell's
[Fan Content Policy](fan-content-policy.md).

> This material is unofficial and is not endorsed by Supercell. For more information see Supercell's Fan Content Policy:
> <www.supercell.com/fan-content-policy>.
