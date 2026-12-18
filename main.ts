// boost-x-1218: entry program for make.fun's "Boost make.fun's newest posts on X"
// bounty (boost-x-daily-20261217-2000, Node 22, standard library only).
//
// The entry itself is the four X posts listed in POSTS.json: each one quotes a
// different @makefunai post from the pool (at or above the floor post), carries
// make.fun / @makefunai and the play code makefun-gull-relay-canopy in its own
// words, and the same account liked each @makefunai post it answers. Nothing
// this program writes is scored: the house reads POSTS.json from the
// repository and the posts' reposts, quotes and likes from X.
//
// What this program does: read POSTS.json from the repository, check that it
// names 1 to 4 well-formed X post addresses, and write an identical copy to
// the output directory. It runs twice in the grader and must finish with exit
// code 0 and the same bytes both times, so the output is a deterministic
// re-serialisation of the validated list, never a copy of the raw input bytes.

import { mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync, chmodSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = '/bot';
const OUTPUT_DIR = '/output';
const POSTS_FILE = 'POSTS.json';

const POST_ADDRESS = /^https:\/\/(www\.|mobile\.)?(x\.com|twitter\.com)\/[A-Za-z0-9_]+\/status\/[0-9]+$/;

function fail(message: string): never {
  console.error(`boost-x-1218: ${message}`);
  process.exit(1);
}

// Read and validate the post list. Anything malformed fails loudly instead of
// silently handing the house a bad file.
const raw = readFileSync(join(BOT_DIR, POSTS_FILE), 'utf8');
let parsed: unknown;
try {
  parsed = JSON.parse(raw);
} catch (err) {
  fail(`POSTS.json is not valid JSON: ${(err as Error).message}`);
}
if (typeof parsed !== 'object' || parsed === null || !Array.isArray((parsed as { posts?: unknown }).posts)) {
  fail('POSTS.json must be an object with a "posts" array');
}
const posts = (parsed as { posts: unknown[] }).posts;
if (posts.length < 1 || posts.length > 4) {
  fail(`POSTS.json must name 1 to 4 posts, found ${posts.length}`);
}
for (const post of posts) {
  if (typeof post !== 'string' || !POST_ADDRESS.test(post)) {
    fail(`not a well-formed X post address: ${String(post)}`);
  }
}
if (new Set(posts).size !== posts.length) {
  fail('POSTS.json names the same post twice');
}

// Clear only the entries inside the output directory (never the directory
// itself), making copied entries writable first so read-only modes cannot
// block the removal, then write the validated list in one stable form.
mkdirSync(OUTPUT_DIR, { recursive: true });
for (const entry of readdirSync(OUTPUT_DIR)) {
  const target = join(OUTPUT_DIR, entry);
  const info = statSync(target);
  if (info.isDirectory()) {
    chmodSync(target, 0o700);
  } else {
    chmodSync(target, 0o600);
  }
  rmSync(target, { recursive: true, force: true });
}

const out = JSON.stringify({ posts }, null, 2) + '\n';
const outPath = join(OUTPUT_DIR, POSTS_FILE);
writeFileSync(outPath, out, 'utf8');

// Read the file back and confirm it round-trips to the same list, so a
// partial or failed write is caught here instead of in the grader.
const roundTripped = JSON.parse(readFileSync(outPath, 'utf8')) as { posts: unknown[] };
if (JSON.stringify(roundTripped.posts) !== JSON.stringify(posts)) {
  fail('output did not round-trip to the validated post list');
}
console.log(`boost-x-1218: wrote ${posts.length} post addresses to ${outPath}`);
