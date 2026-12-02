// Capture real gameplay of game.html (Neon Serpent) with Playwright
// (chromium from ~/workspace/makefun/node_modules). A greedy autoplayer
// steers toward the food, only into cells that are in-bounds and free of
// the snake's body, then idles so a crash ends the run, then restarts with
// R and plays again. Video: 540x960 webm.
const { chromium } = require('playwright');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const sleep = ms => new Promise(r => setTimeout(r, ms));

const DIRS = [
  { x: 0, y: -1, key: 'ArrowUp' },
  { x: 0, y: 1, key: 'ArrowDown' },
  { x: -1, y: 0, key: 'ArrowLeft' },
  { x: 1, y: 0, key: 'ArrowRight' },
];

(async () => {
  const browser = await chromium.launch({ args: ['--no-sandbox'] });
  const ctx = await browser.newContext({
    viewport: { width: 540, height: 960 },
    recordVideo: { dir: path.join(ROOT, 'work', 'gameplay'), size: { width: 540, height: 960 } },
  });
  const page = await ctx.newPage();
  page.on('console', m => { if (m.type() === 'error') console.log('PAGE ERROR:', m.text()); });
  page.on('pageerror', e => console.log('PAGEERROR:', String(e)));
  await page.goto('file://' + path.join(ROOT, 'game.html'));
  await sleep(1200);

  const state = () => page.evaluate(() => window.__serpent.state);

  // Greedy food-seeker: among non-reversing moves into a free in-bounds
  // cell, pick the one closest (Manhattan) to the food. The tail cell is
  // free unless this move eats (then the tail stays).
  function pickMove(s) {
    const head = s.snake[0];
    const eating = (nx, ny) => nx === s.food.x && ny === s.food.y;
    let best = null, bestD = 1e9;
    for (const d of DIRS) {
      if (d.x === -s.dir.x && d.y === -s.dir.y) continue;
      const nx = head.x + d.x, ny = head.y + d.y;
      if (nx < 0 || nx >= s.cols || ny < 0 || ny >= s.rows) continue;
      const body = eating(nx, ny) ? s.snake : s.snake.slice(0, -1);
      if (body.some(p => p.x === nx && p.y === ny)) continue;
      const dist = Math.abs(nx - s.food.x) + Math.abs(ny - s.food.y);
      if (dist < bestD) { bestD = dist; best = d; }
    }
    return best;
  }

  async function autoplay(ms) {
    const t0 = Date.now();
    let held = null;
    const setKey = async (k) => {
      if (held === k) return;
      if (held) await page.keyboard.up(held);
      held = k;
      if (k) await page.keyboard.down(k);
    };
    while (Date.now() - t0 < ms) {
      const s = await state();
      if (s.over) break;
      const mv = pickMove(s);
      await setKey(mv ? mv.key : null);
      await sleep(110);
    }
    await setKey(null);
  }

  // --- run 1: autoplay ~16 s ---
  let shot1 = false, shot2 = false;
  const t1 = Date.now();
  const play1 = autoplay(16000);
  const shots = (async () => {
    while (Date.now() - t1 < 16000) {
      const s = await state();
      if (!shot1 && s.elapsed > 5) { await page.screenshot({ path: path.join(ROOT, 'screenshots', '1-playing.jpg') }); shot1 = true; }
      if (!shot2 && s.elapsed > 11) { await page.screenshot({ path: path.join(ROOT, 'screenshots', '2-eating.jpg') }); shot2 = true; }
      if (s.over) break;
      await sleep(400);
    }
  })();
  await Promise.all([play1, shots]);
  console.log('run1:', JSON.stringify(await state().then(s => ({ score: s.score, eaten: s.eaten, over: s.over, elapsed: +s.elapsed.toFixed(1) }))));

  // --- idle until a crash ends the run (max 25 s) ---
  const t2 = Date.now();
  while (Date.now() - t2 < 25000) {
    const s = await state();
    if (s.over) break;
    await sleep(500);
  }
  console.log('after idle:', JSON.stringify(await state().then(s => ({ score: s.score, over: s.over, elapsed: +s.elapsed.toFixed(1) }))));
  await page.screenshot({ path: path.join(ROOT, 'screenshots', '3-gameover.jpg') });
  await sleep(1500);

  // --- restart with R and autoplay again ~9 s ---
  await page.keyboard.press('r');
  await sleep(800);
  await autoplay(9000);
  console.log('run2:', JSON.stringify(await state().then(s => ({ score: s.score, eaten: s.eaten, over: s.over, elapsed: +s.elapsed.toFixed(1) }))));
  await page.screenshot({ path: path.join(ROOT, 'screenshots', '4-restart.jpg') });
  await sleep(500);
  await ctx.close();
  await browser.close();
  console.log('DONE');
})().catch(e => { console.error('CAPTURE FAILED:', e); process.exit(1); });
