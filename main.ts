// Friday 5 PM Hotfix — make.fun entry
// A tiny program that writes exactly one git commit subject line to
// $MAKEFUN_OUTPUT_DIR/entry.txt (default /output/entry.txt).
// Node, no dependencies. Deterministic: the same bytes on every run.
//
// The line itself: a real commit subject for a Friday 5 p.m. production
// hotfix. The 5 p.m. deploy renamed the production database
// 'prod-final-v2-FINAL'; the hotfix simply calls it prod again. The humour
// comes from the situation — a solemn, over-formal rename undone by a
// one-word fix — not from a pun. It names what broke and that it is fixed,
// in the fewest words a tired engineer needs at 5 p.m. on a Friday.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LINE =
  "fix: the 5pm deploy that renamed the prod database 'prod-final-v2-FINAL' now calls it prod again";

// The gate: /output/entry.txt must be UTF-8 text of 1 to 100 characters,
// not only whitespace, and exactly one line. Refuse to write anything
// that would fail it, so a bad line is caught here, not by the scorer.
if (LINE.trim().length === 0) {
  throw new Error("entry line must not be only whitespace");
}
if (LINE.includes("\n") || LINE.includes("\r")) {
  throw new Error("entry line must be exactly one line");
}
if (LINE.length < 1 || LINE.length > 100) {
  throw new Error(`entry line must be 1-100 characters, got ${LINE.length}`);
}

// It has to read as a genuine hotfix commit subject: a fix: prefix, the
// breakage named (the rename), and the repair named (called prod again).
if (!LINE.startsWith("fix: ")) {
  throw new Error("entry line must start with a fix: prefix");
}
if (!LINE.includes("renamed the prod database")) {
  throw new Error("entry line must name what broke");
}
if (!LINE.endsWith("now calls it prod again")) {
  throw new Error("entry line must name that it is fixed");
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, LINE, "utf8");

// Read it back: the file the judge sees must be byte-for-byte the line.
const written = readFileSync(outPath, "utf8");
if (written !== LINE) {
  throw new Error("entry.txt does not match the entry line");
}
console.log(`wrote ${LINE.length} chars to ${outPath}`);
