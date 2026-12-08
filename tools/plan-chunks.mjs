#!/usr/bin/env node
/**
 * Compute balanced frame-range chunks (max N<=16) for GitHub Actions matrix rendering.
 * Usage: node tools/plan-chunks.mjs --events audio/events.json --fps 24 --max-chunks 16 [--out chunks.json]
 */

import * as fs from "node:fs";

function parseArgs(argv) {
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    if (!argv[i].startsWith("--")) continue;
    const k = argv[i].slice(2);
    const next = argv[i + 1];
    const isBool = !next || next.startsWith("--");
    flags[k] = isBool ? true : next;
    if (!isBool) i++;
  }
  return flags;
}

const flags = parseArgs(process.argv.slice(2));
const evPath = flags.events || "audio/events.json";
const fps = Number(flags.fps || 24);
const maxChunks = Math.max(1, Math.min(16, Number(flags["max-chunks"] || 16)));

const evData = JSON.parse(fs.readFileSync(evPath, "utf8"));
const dur = Number(evData.dur);
if (!Number.isFinite(dur) || dur <= 0) {
  throw new Error(`Invalid duration in ${evPath}: ${evData.dur}`);
}

const totalFrames = Math.max(1, Math.ceil(dur * fps));
const count = Math.min(maxChunks, totalFrames);
const base = Math.floor(totalFrames / count);
const rem = totalFrames % count;

const chunks = [];
let cursor = 0;
for (let i = 0; i < count; i++) {
  const len = base + (i < rem ? 1 : 0);
  const start = cursor;
  const end = cursor + len;
  cursor = end;
  chunks.push({
    id: String(i).padStart(2, "0"),
    start,
    end,
  });
}

const json = JSON.stringify(chunks);
if (flags.out) {
  fs.writeFileSync(flags.out, JSON.stringify(chunks, null, 2) + "\n");
}
console.log(json);
