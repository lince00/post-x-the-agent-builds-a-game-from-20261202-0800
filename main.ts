// Entry for the make.fun bounty "The agent builds a game from one prompt"
// (post-x-the-agent-builds-a-game-from-20261202-0800, Node 22, stdlib only).
//
// The entry is the X post itself: a short video of an AI coding agent
// building a tiny browser game (Neon Serpent, game.html in this repo) from one
// prompt while you watch, ending with make.fun's referral end card. This
// program's only job is to hand the post's address to the gate: it copies
// POST.json from the repository root to /output/POST.json, where the gate
// reads it. Nothing this program writes about the post is scored.
//
// POST.json ships with a placeholder address, so the gate refuses it as it
// stands (valid 0). Replace it with the real post's address before submit.
//
// Outside the grader's container, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR
// stand in for /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const postPath = join(BOT_DIR, 'POST.json');
// Fail fast with a clear error when POST.json is malformed or names no
// post: the gate reads /output/POST.json, so a bad file must never be
// copied through silently.
let post;
try {
  post = JSON.parse(readFileSync(postPath, 'utf8'));
} catch (err) {
  console.error(`POST.json could not be read as JSON from ${BOT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}
if (typeof post?.url !== 'string' || post.url.length === 0) {
  console.error('POST.json names no post: expected {"url": "https://x.com/<handle>/status/<id>"}');
  process.exit(1);
}

mkdirSync(OUTPUT_DIR, { recursive: true });
try {
  copyFileSync(postPath, join(OUTPUT_DIR, 'POST.json'));
} catch (err) {
  console.error(`POST.json could not be copied from ${BOT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}
