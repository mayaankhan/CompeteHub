// Windows ignores upper/lower case in file names, Linux (EC2, Docker, CI) does not.
// This checks that every relative import matches the real file name EXACTLY.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, dirname } from "node:path";

const IMPORT_RE = /(?:from\s+|import\s+)["'](\.{1,2}\/[^"']+)["']/g;
const CANDIDATES = ["", ".js", ".jsx", ".json", "/index.js", "/index.jsx"];

function listFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? listFiles(full) : [full];
  });
}

// Walk the path one segment at a time and compare with the real directory listing
function existsExactly(fromDir, relativePath) {
  let current = fromDir;
  for (const part of relativePath.split("/")) {
    if (part === "." || part === "") continue;
    if (part === "..") {
      current = dirname(current);
      continue;
    }
    let entries;
    try {
      entries = readdirSync(current);
    } catch {
      return false;
    }
    if (!entries.includes(part)) return false;
    current = join(current, part);
  }
  return true;
}

const problems = [];
for (const file of listFiles("src").filter((f) => /\.(js|jsx)$/.test(f))) {
  const text = readFileSync(file, "utf8");
  for (const match of text.matchAll(IMPORT_RE)) {
    const spec = match[1];
    const ok = CANDIDATES.some((ext) =>
      existsExactly(dirname(file), spec + ext),
    );
    if (!ok)
      problems.push(`${file}: "${spec}" does not match a file name exactly`);
  }
}

if (problems.length > 0) {
  throw new Error(`Import case problems:\n${problems.join("\n")}`);
}
console.log("All relative imports match their file names exactly.");
