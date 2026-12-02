# AGENT.md — Neon Serpent entry (post-x-the-agent-builds-a-game-from-20261202-0800)

Built in one session, started after the competition opened (2 Dec 2026
15:00 WIB). Anchor: `makefun anchor c80713da0e349c7e71df503970f0bd599fb4106f
round 34465159` (drand round_min 34465012).

## The one prompt

> Build a tiny browser game: a neon snake eats glowing orbs. Arrow keys or
> WASD to steer, each orb scores 10, speed rises as you eat, one crash ends
> the run, press R to restart.

## Creative decisions (made in this session)

- **Game: Neon Serpent, not a Star Dodge repeat.** A new genre (snake, 4-way
  steering) instead of reusing yesterday's dodger, so the entry is fresh.
- **9:16 vertical** (1080x1920): X mobile, same proven format as the
  20261201 edition.
- **Hook "ONE PROMPT." in the first 5 seconds**, then the agent writing real
  lines of `game.html`, then real gameplay — show the real result, no mock.
- **Gameplay is a real headless-Chromium recording** (Playwright), not an
  animation: autoplay steers greedily toward food through the page's
  read-only debug hook, run 1 scores 70, idle crashes it, R restarts, run 2
  scores 30.
- **End card follows the press pack recipe exactly**: transparent 9:16 card
  from https://make.fun/press/manifest.json (sha256 verified
  286b76c671fa3bf3b1580a7c71675d7b7e502f4fb374b56d30f1104044808cd1), laid
  over the last frame held 2.5 s, blur 28 px + saturation 0.35 easing in
  over 0.8 s, referral code `xxm9hycx` typed in JetBrains Mono Bold 62,
  #191419, once the field comes to rest (t = 1.433 s). Verified readable in
  the frame at 44.6 s.

## Files

- `game.html` — the game (single file, no dependencies)
- `video.mp4` — the entry video (45.43 s, 1080x1920, H.264 + AAC)
- `main.ts` — copies POST.json to /output (Node 22, stdlib only)
- `POST.json` — placeholder until the X post exists; fill with the real URL
  before submit
- `work/` — build scripts (render_stills.py, capture.cjs, assemble.sh),
  press-pack manifest + card, stills, gameplay recording, frame checks
- `screenshots/` — 1-playing, 2-eating, 3-gameover, 4-restart (real captures)

## Play codes / referral

- Referral code: `xxm9hycx` (GET /api/me/referrals)
- Play code: `makefun-woodland-pinwheel-sycamore` (n=0 of 4, this edition)

## Status

Video ready, local check pending. NOT submitted yet: the X post does not
exist — Lince posts the video natively from @XL_coin, then the submit run
fills POST.json with the post URL and submits.
