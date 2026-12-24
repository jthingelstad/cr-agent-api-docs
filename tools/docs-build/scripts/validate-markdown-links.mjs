import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { glob } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");

const markdownFiles = [];

for await (const file of glob("**/*.{md,txt}", {
  cwd: repoRoot,
  exclude: ["tools/docs-build/**"]
})) {
  markdownFiles.push(file);
}

// The anchors a markdown file offers, as GitHub renders them: each heading's
// text lowercased, punctuation dropped, spaces turned to hyphens, and a
// repeated slug numbered -1, -2. Fenced code is skipped, so a `#` comment in a
// shell example is not taken for a heading. Explicit <a id> / <a name> count.
const anchorCache = new Map();

// Tags are removed until none is left, so a tag that only appears once an
// inner one is gone ("<scr<b>ipt>") is removed too.
function stripTags(text) {
  let previous;
  do {
    previous = text;
    text = text.replace(/<[^>]+>/g, "");
  } while (text !== previous);
  return text;
}

function slugify(heading) {
  return stripTags(heading.replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1"))
    .replace(/[`*]/g, "")
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\p{M}_ -]/gu, "")
    .replace(/ /g, "-");
}

async function anchorsOf(absolutePath) {
  if (anchorCache.has(absolutePath)) {
    return anchorCache.get(absolutePath);
  }

  const anchors = new Set();
  const seen = new Map();
  let fence = null;

  for (const line of (await readFile(absolutePath, "utf8")).split("\n")) {
    const fenceMatch = line.match(/^ {0,3}(`{3,}|~{3,})/);
    if (fenceMatch) {
      if (fence === null) {
        fence = fenceMatch[1][0];
      } else if (fenceMatch[1][0] === fence) {
        fence = null;
      }
      continue;
    }
    if (fence !== null) {
      continue;
    }

    for (const explicit of line.matchAll(/<a\s+(?:id|name)="([^"]+)"/g)) {
      anchors.add(explicit[1]);
    }

    const heading = line.match(/^ {0,3}#{1,6}\s+(.*?)(?:\s+#+)?\s*$/);
    if (!heading) {
      continue;
    }
    const slug = slugify(heading[1]);
    const count = seen.get(slug) ?? 0;
    seen.set(slug, count + 1);
    anchors.add(count === 0 ? slug : `${slug}-${count}`);
  }

  anchorCache.set(absolutePath, anchors);
  return anchors;
}

const markdownLinkPattern = /(?<!!)\[[^\]]+\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
const failures = [];

for (const file of markdownFiles.sort()) {
  const text = await readFile(resolve(repoRoot, file), "utf8");

  for (const match of text.matchAll(markdownLinkPattern)) {
    const rawHref = match[1];
    const hrefWithoutAnchor = rawHref.split("#", 1)[0];
    const anchor = rawHref.includes("#") ? rawHref.slice(rawHref.indexOf("#") + 1) : "";

    if (/^[a-z][a-z0-9+.-]*:/i.test(hrefWithoutAnchor)) {
      continue;
    }

    if (hrefWithoutAnchor === "") {
      // A link to a heading of the same file.
      if (anchor !== "" && file.endsWith(".md")) {
        const anchors = await anchorsOf(resolve(repoRoot, file));
        if (!anchors.has(decodeURIComponent(anchor).toLowerCase())) {
          failures.push(`${file}: missing anchor in this file: ${rawHref}`);
        }
      }
      continue;
    }

    if (hrefWithoutAnchor.startsWith("/")) {
      failures.push(`${file}: absolute internal link is not portable: ${rawHref}`);
      continue;
    }

    const target = resolve(repoRoot, dirname(file), decodeURIComponent(hrefWithoutAnchor));
    if (!existsSync(target)) {
      failures.push(`${file}: missing internal link target: ${rawHref}`);
      continue;
    }

    // A file that exists is not enough: the heading the link names must too.
    if (anchor !== "" && target.endsWith(".md")) {
      const anchors = await anchorsOf(target);
      if (!anchors.has(decodeURIComponent(anchor).toLowerCase())) {
        failures.push(`${file}: missing anchor in link target: ${rawHref}`);
      }
    }
  }
}

if (failures.length > 0) {
  for (const failure of failures) {
    console.error(failure);
  }
  process.exit(1);
}

console.log(`Validated links in ${markdownFiles.length} markdown/text file(s).`);
