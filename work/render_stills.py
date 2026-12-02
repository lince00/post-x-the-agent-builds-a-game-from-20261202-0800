# Render the "prompt" and "agent working" stills for the video with PIL.
# A: the one prompt types out, word by word. B: real lines of game.html
# appear one by one in an editor frame. All frames 1080x1920.
from PIL import Image, ImageDraw, ImageFont
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'work', 'stills')
os.makedirs(OUT, exist_ok=True)

MONO = '/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf'
MONO_B = '/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf'
SANS_B = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
SANS = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'

W, H = 1080, 1920
BG = (5, 5, 16)
PANEL = (13, 17, 23)
WHITE = (235, 237, 243)
MUTED = (139, 148, 158)
TEAL = (8, 217, 214)
PINK = (255, 46, 99)
YELLOW = (255, 226, 89)
GREEN = (63, 185, 80)

def font(path, size):
    return ImageFont.truetype(path, size)

def wrap(draw, text, fnt, max_w):
    words = text.split(' ')
    lines, cur = [], ''
    for w in words:
        t = (cur + ' ' + w).strip()
        if draw.textlength(t, font=fnt) <= max_w:
            cur = t
        else:
            lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines

PROMPT = ('Build a tiny browser game: a neon snake eats glowing orbs. '
          'Arrow keys or WASD to steer, each orb scores 10, speed rises '
          'as you eat, one crash ends the run, press R to restart.')

# ---- Segment A: the prompt types out ----
a_font = font(MONO, 46)
a_head = font(SANS_B, 92)
a_sub = font(SANS, 40)
words = PROMPT.split(' ')
steps = [1, 4, 8, 12, 17, 22, len(words)]  # cumulative word counts
for i, n in enumerate(steps):
    im = Image.new('RGB', (W, H), BG)
    d = ImageDraw.Draw(im)
    d.text((80, 300), 'ONE PROMPT.', font=a_head, fill=WHITE)
    d.text((80, 420), 'watch my agent build it', font=a_sub, fill=TEAL)
    d.line([(80, 500), (1000, 500)], fill=(40, 40, 60), width=2)
    shown = ' '.join(words[:n])
    lines = wrap(d, shown, a_font, 920)
    y = 580
    for ln in lines:
        d.text((80, y), ln, font=a_font, fill=WHITE)
        y += 68
    last_w = d.textlength(lines[-1], font=a_font) if lines else 0
    cx = 80 + last_w + 8
    cy = y - 68 + 8
    if i % 2 == 0:
        d.rectangle([cx, cy, cx + 26, cy + 52], fill=YELLOW)
    d.text((80, 1760), 'make.fun  ·  $100 bounty  ·  @makefunai', font=font(SANS, 32), fill=MUTED)
    im.save(os.path.join(OUT, f'a{i+1:02d}.png'))

# ---- Segment B: the agent writes the game, line by line ----
CODE = [
    ("const cv = document.getElementById('game');", WHITE),
    ("const ctx = cv.getContext('2d');", WHITE),
    ("", WHITE),
    ("// a neon snake eats glowing orbs", GREEN),
    ("function spawnFood() {", WHITE),
    ("  const f = { x: 1 + Math.random()*16|0,", WHITE),
    ("              y: 3 + Math.random()*28|0 };", WHITE),
    ("  if (!snake.some(s => s.x === f.x &&", WHITE),
    ("      s.y === f.y)) { food = f; return; }", WHITE),
    ("}", WHITE),
    ("", WHITE),
    ("// one crash ends the run", GREEN),
    ("if (head.x < 0 || head.x >= COLS)", PINK),
    ("  return gameOver();", PINK),
]
c_font = font(MONO, 30)
c_head = font(SANS_B, 44)
c_small = font(SANS, 34)
for i in range(len(CODE)):
    im = Image.new('RGB', (W, H), BG)
    d = ImageDraw.Draw(im)
    # editor chrome
    d.rectangle([0, 0, W, 150], fill=PANEL)
    d.ellipse([60, 58, 92, 90], fill=(255, 95, 86))
    d.ellipse([112, 58, 144, 90], fill=(255, 189, 46))
    d.ellipse([164, 58, 196, 90], fill=(39, 201, 63))
    d.text((240, 48), 'game.html — Neon Serpent', font=c_head, fill=WHITE)
    d.text((80, 190), 'my agent is building…', font=c_small, fill=TEAL)
    d.text((80, 240), '0 errors  ·  running in the browser', font=c_small, fill=MUTED)
    y = 340
    for j in range(i + 1):
        text, color = CODE[j]
        d.text((80, y), f'{j+1:>2}', font=c_font, fill=(70, 76, 90))
        d.text((150, y), text, font=c_font, fill=color)
        y += 50
    last_text = CODE[i][0]
    cx = 150 + d.textlength(last_text, font=c_font) + 10
    cy = y - 50 + 5
    if i % 2 == 0:
        d.rectangle([cx, cy, cx + 18, cy + 36], fill=YELLOW)
    d.text((80, 1760), 'written live in this session  ·  make.fun', font=font(SANS, 32), fill=MUTED)
    im.save(os.path.join(OUT, f'b{i+1:02d}.png'))

print('stills:', sorted(os.listdir(OUT)))
