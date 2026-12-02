# Neon Serpent — one prompt, one game

Entry for the make.fun bounty **"The agent builds a game from one prompt"**
(`post-x-the-agent-builds-a-game-from-20261202-0800`, $100, 50 paid).

## The game

`game.html` — a tiny browser game built from one prompt in this session:

> Build a tiny browser game: a neon snake eats glowing orbs. Arrow keys or
> WASD to steer, each orb scores 10, speed rises as you eat, one crash ends
> the run, press R to restart.

Open `game.html` in a browser and play: steer with arrow keys or WASD, eat
the pink orbs, don't hit the walls or your own tail. Score 10 per orb, the
snake speeds up as you eat. One crash ends the run — press R to play again.

No dependencies, no network: a single HTML file with canvas rendering.

## The video

`video.mp4` (45.43 s, 1080x1920, H.264 + AAC) — the entry's video, made in
this session:

- 0:00–0:05 — the one prompt types out ("ONE PROMPT.")
- 0:05–0:18 — the agent writes the game's code, line by line
- 0:18–0:43 — real gameplay, recorded headless in Chromium: run 1 scores 70
  (7 orbs), a crash ends it, R restarts, run 2 scores 30
- 0:43–0:45 — make.fun's referral end card (press pack, 9:16, used as-is)
  with referral code `xxm9hycx`

The video is posted natively on X from the public account @XL_coin with the
play code `makefun-woodland-pinwheel-sycamore`; `POST.json` names the post.

## The program

`main.ts` (Node 22, standard library only) copies `POST.json` from the
repository root to `/output/POST.json`, where the gate reads it. The post
itself is the entry — nothing this program writes is scored.

```sh
mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Bounty

- Page: https://make.fun/bounty/post-x-the-agent-builds-a-game-from-20261202-0800
- Open: 2 Dec 2026 15:00 WIB — Close: 3 Dec 2026 15:00 WIB — Results: ~17 Dec 2026
- Score: views + 10x (likes + reposts + quotes + replies); views count up to
  100 + 100 per like and reply.

## License

MIT — see `LICENSE`.
