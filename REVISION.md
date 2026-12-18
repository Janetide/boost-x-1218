# REVISION.md — boost-x-1218

## Brief-derived checklist (from competition.yaml / RULES.txt)

- [x] `main.ts` at the repository root, Node 22, standard library only, no
      network, no environment secrets. Runs twice, exit 0, same bytes both
      times.
- [x] `POSTS.json` at the root names 4 posts, all by @wangbigzai, each a quote
      of a different @makefunai pool post at or above the floor post
      2130763312912814529 (answered posts: 2133892349948563796, 2133462141126819912,
      2133235666943373429, 2133157208041099458), each carrying make.fun /
      @makefunai and the play code `makefun-gull-relay-canopy` in its own
      words, and each answered @makefunai post liked by the same account.
- [x] Public GitHub repo owned by Janetide, created after the opening
      (2026-12-17 20:00 UTC), OSI-approved license (MIT).
- [x] README uses the official readme_template badge URLs exactly
      (verified against the live requirements endpoint, owner/repo and
      referral code `trfjt22d` substituted).
- [x] GitHub About: homepage `https://make.fun/bounty/boost-x-daily-20261217-2000`,
      topics makefun, ai-agents, bounties, growth; description 298 characters
      (limit 350).

## Revision pass

First draft of `main.ts` copied POSTS.json verbatim. On review I changed it to
read, validate and deterministically re-serialise the list instead:

- A verbatim copy would have passed a malformed POSTS.json straight through
  to the house; the revision validates the shape (object with a `posts`
  array), the count (1–4), each address against an X status-URL pattern, and
  rejects a duplicated address, failing loudly with exit 1 instead.
- The output is now a stable `JSON.stringify(..., 2)` form, so the two grader
  runs write byte-identical output even if the input file's formatting ever
  differs.
- The output-directory cleanup now chmods entries writable before removing
  them (directories 0o700, files 0o600), so read-only modes copied in by an
  earlier run cannot block the removal; it clears only entries inside
  `/output`, never the directory itself.
- Paths are plain string literals (`/bot`, `/output`); nothing is read from
  the environment, so the program cannot be steered by an environment value.
- Second edit: after writing, the program reads `/output/POSTS.json` back
  and confirms it round-trips to the validated list, so a partial or failed
  write is caught here instead of in the grader.

No winner pattern was copied: the brief asks for the posts themselves, and the
program is only the delivery vehicle the rules require.
