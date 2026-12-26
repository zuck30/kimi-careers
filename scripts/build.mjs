// Copies the static site into dist/ for Netlify (and any other static host).
// Run through `npm run build` after Tailwind has compiled assets/site.css.
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");

const TOP_LEVEL_FILES = ["index.html", "404.html", "favicon.ico"];
const TOP_LEVEL_DIRS = ["about-us", "land-on", "campus", "social", "assets"];
// Source / tooling files that should not be uploaded with the static site.
const EXCLUDED_NAMES = new Set([".DS_Store", "tailwind.css", "Thumbs.db"]);

function shouldCopy(source) {
  return !EXCLUDED_NAMES.has(path.basename(source));
}

async function main() {
  await fs.rm(dist, { recursive: true, force: true });
  await fs.mkdir(dist, { recursive: true });

  for (const file of TOP_LEVEL_FILES) {
    const from = path.join(root, file);
    try {
      await fs.access(from);
    } catch {
      continue;
    }
    await fs.copyFile(from, path.join(dist, file));
  }

  for (const dir of TOP_LEVEL_DIRS) {
    const from = path.join(root, dir);
    await fs.cp(from, path.join(dist, dir), { recursive: true, filter: shouldCopy });
  }

  let count = 0;
  let bytes = 0;
  async function walk(dir) {
    const entries = await fs.readdir(dir, { withFileTypes: true });
    for (const entry of entries) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) await walk(full);
      else {
        count += 1;
        bytes += (await fs.stat(full)).size;
      }
    }
  }
  await walk(dist);
  console.log(`Built dist/ (${count} files, ${(bytes / 1024 / 1024).toFixed(2)} MB)`);
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
