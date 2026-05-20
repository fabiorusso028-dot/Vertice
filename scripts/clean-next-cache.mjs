import { rmSync, existsSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const targets = [".next", join("node_modules", ".cache")];

for (const rel of targets) {
  const path = join(root, rel);
  if (existsSync(path)) {
    rmSync(path, { recursive: true, force: true });
    console.log(`Removed ${rel}`);
  }
}

console.log("Next.js cache cleared.");
