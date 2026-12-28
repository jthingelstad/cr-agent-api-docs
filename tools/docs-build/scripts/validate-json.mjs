import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { glob } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");

const files = [];

for await (const file of glob("**/*.json", {
  cwd: repoRoot,
  exclude: ["tools/docs-build/**"]
})) {
  files.push(file);
}

let failures = 0;

for (const file of files.sort()) {
  try {
    JSON.parse(await readFile(resolve(repoRoot, file), "utf8"));
  } catch (error) {
    failures += 1;
    console.error(`${file}: invalid JSON`);
    console.error(error.message);
  }
}

// data/endpoints.json is how an agent finds the page for a route, so every page
// it names must exist.
let routes = [];
try {
  routes = JSON.parse(await readFile(resolve(repoRoot, "data/endpoints.json"), "utf8")).endpoints ?? [];
} catch {
  // Unreadable JSON is reported above.
}
if (routes.length === 0) {
  failures += 1;
  console.error("data/endpoints.json: lists no endpoints");
}
for (const route of routes) {
  for (const page of [route.doc, ...(route.models ?? [])]) {
    if (!page || !existsSync(resolve(repoRoot, page))) {
      failures += 1;
      console.error(`data/endpoints.json: ${route.method} ${route.path} names a missing page: ${page}`);
    }
  }
}

if (failures > 0) {
  process.exit(1);
}

console.log(`Validated ${files.length} JSON file(s).`);
