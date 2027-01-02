import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

const PREVIEW_DIR = path.join(process.cwd(), 'public', 'images', 'previews');
const WIDTH = 1200;
const HEIGHT = 630;

const BG = [0x12, 0x0f, 0x17];
const FG = [0xf4, 0xf1, 0xea];
const ACCENT = [0x6d, 0x28d9, 0x9b];

const FONT = {
  ' ': 0b00000,
  'A': 0b01110_10001_10001_11111_10001,
  'B': 0b11110_10001_11110_10001_11110,
  'C': 0b01110_10000_10000_10000_01110,
  'D': 0b11110_10001_10001_10001_11110,
  'E': 0b11111_10000_11110_10000_11111,
  'F': 0b11111_10000_11110_10000_10000,
  'G': 0b01110_10000_10111_10001_01110,
  'H': 0b10001_10001_11111_10001_10001,
  'I': 0b11111_00100_00100_00100_11111,
  'J': 0b00001_00001_00001_10001_01110,
  'K': 0b10001_10010_10100_10010_10001,
  'L': 0b10000_10000_10000_10000_11111,
  'M': 0b10001_11011_10101_10001_10001,
  'N': 0b10001_11001_10101_10011_10001,
  'O': 0b01110_10001_10001_10001_01110,
  'P': 0b11110_10001_11110_10000_10000,
  'Q': 0b01110_10001_10001_10101_01010,
  'R': 0b11110_10001_11110_10100_10001,
  'S': 0b01111_10000_01110_00001_11110,
  'T': 0b11111_00100_00100_00100_00100,
  'U': 0b10001_10001_10001_10001_01110,
  'V': 0b10001_10001_10001_01010_00100,
  'W': 0b10001_10001_10101_11011_10001,
  'X': 0b10001_01010_00100_01010_10001,
  'Y': 0b10001_01010_00100_00100_00100,
  'Z': 0b11111_00010_00100_01000_11111,
  '0': 0b01110_10001_10101_10001_01110,
  '1': 0b00100_01100_00100_00100_11111,
  '2': 0b01110_00001_01110_10000_11111,
  '3': 0b01110_00001_01110_00001_01110,
  '4': 0b10001_10001_11111_00001_00001,
  '5': 0b11111_10000_11110_00001_11110,
  '6': 0b01110_10000_11110_10001_01110,
  '7': 0b11111_00001_00010_00100_01000,
  '8': 0b01110_10001_01110_10001_01110,
  '9': 0b01110_10001_01111_00001_01110,
  '-': 0b00000_00000_00110_00000_00000,
  '/': 0b00001_00010_00100_01000_10000,
  '&': 0b01010_10101_10101_01010_00100,
  '.': 0b00000_00000_00000_00110_00110,
  ':': 0b00000_00110_00000_00110_00000,
  '|': 0b00100_00100_00100_00100_00100,
};

const CHAR_W = 7;
const CHAR_H = 7;

const buf = Buffer.alloc(WIDTH * HEIGHT * 4, 0);
function setPixel(x, y, r, g, b, a = 255) {
  if (x < 0 || x >= WIDTH || y < 0 || y >= HEIGHT) return;
  const i = (y * WIDTH + x) * 4;
  buf[i] = r;
  buf[i + 1] = g;
  buf[i + 2] = b;
  buf[i + 3] = a;
}

function getFontBits(ch) {
  const bits = FONT[ch.toUpperCase()];
  return bits !== undefined ? bits : FONT['?'] || 0;
}

function drawText(text, cx, cy, color = FG, scale = 2) {
  let x = cx - (text.length * CHAR_W * scale) / 2;
  let y = cy - (CHAR_H * scale) / 2;
  for (const ch of text) {
    const bits = getFontBits(ch);
    for (let row = 0; row < CHAR_H; row++) {
      const rowBits = (bits >> (row * 7)) & 0x7f;
      for (let col = 0; col < CHAR_W; col++) {
        if ((rowBits >> col) & 1) {
          for (let dy = 0; dy < scale; dy++) {
            for (let dx = 0; dx < scale; dx++) {
              setPixel(x + col * scale + dx, y + row * scale + dy, color[0], color[1], color[2], 255);
            }
          }
        }
      }
    }
    x += CHAR_W * scale;
  }
}

// Matches lib/gallery-path.ts gallerySlug() so preview names match route params.
function gallerySlug(filename) {
  if (/^(nature1|nature2)\.jpg$/.test(filename)) return filename.slice(0, -4);
  return filename;
}

fs.rmSync(PREVIEW_DIR, { recursive: true, force: true });
fs.mkdirSync(PREVIEW_DIR, { recursive: true });
await sharp('public/me.jpg').autoOrient().webp({ quality: 84 }).toFile('public/me.webp');
await sharp('public/favicon.png').webp({ lossless: true }).toFile('public/favicon.webp');
const iconDir = path.join('public', 'icons');
await Promise.all(fs.readdirSync(iconDir).filter(name => name.endsWith('.svg')).map(name =>
  sharp(path.join(iconDir, name)).resize(76, 76, { fit: 'inside' }).webp({ lossless: true })
    .toFile(path.join(iconDir, name.replace(/\.svg$/, '.webp'))),
));

const generated = [];

const SECTIONS = [
  { name: 'about', title: 'ABOUT', subtitle: 'Dev Borah — Bitupan Borah' },
  { name: 'gallery', title: 'GALLERY', subtitle: 'Photography, Diagrams, Experiments' },
  { name: 'license', title: 'DPCL-1.0', subtitle: 'Dev Personal & Commercial License' },
  { name: 'licensepublic', title: 'DPPL-1.0', subtitle: 'Dev Personal Public License' },
  { name: 'notifications', title: 'NOTIFICATIONS', subtitle: 'Latest posts and updates' },
  { name: 'writings', title: 'WRITINGS', subtitle: 'Engineering notes and thoughts' },
  { name: 'xeh', title: 'XEH', subtitle: 'Independent open-source engineering' },
];

async function render(name, title, subtitle) {
  for (let i = 0; i < buf.length; i += 4) {
    buf[i] = BG[0]; buf[i + 1] = BG[1]; buf[i + 2] = BG[2]; buf[i + 3] = 255;
  }
  for (let y = 0; y < 10; y++) {
    for (let x = 0; x < WIDTH; x++) setPixel(x, y, ACCENT[0], ACCENT[1], ACCENT[2], 255);
  }
  drawText(title, WIDTH / 2, HEIGHT / 2 - 20, FG, 3);
  drawText(subtitle, WIDTH / 2, HEIGHT / 2 + 30, [0xb0, 0xb0, 0xb0], 2);
  const out = path.join(PREVIEW_DIR, `${name}.webp`);
  const { size } = await sharp(buf, { raw: { width: WIDTH, height: HEIGHT, channels: 4 } })
    .webp({ lossless: true }).toFile(out);
  generated.push(name);
  console.log(`generated ${name} -> images/previews/${name}.webp (${size} bytes)`);
}

for (const s of SECTIONS) await render(s.name, s.title, s.subtitle);

// --- Dynamic gallery items (param = gallerySlug(filename)) ---
try {
  const gallery = JSON.parse(fs.readFileSync('public/content/gallery.json', 'utf-8'));
  for (const img of (gallery.images || [])) {
    if (img.hidden) continue;
    const param = gallerySlug(img.filename);
    await render(`gallery-${param}`, img.title, img.category || 'gallery');
  }
} catch (e) {
  console.warn('gallery dynamic previews skipped:', e.message);
}

// --- Dynamic writings (param = post.slug) ---
try {
  const writingsData = JSON.parse(fs.readFileSync('public/content/writings.json', 'utf-8'));
  const posts = writingsData.posts || [];
  for (const post of posts) {
    if (!post.published) continue;
    await render(`writings-${post.slug}`, post.title, post.category || 'writing');
  }
} catch (e) {
  console.warn('writing dynamic previews skipped:', e.message);
}

console.log(`Link preview images generated: ${generated.length} total`);
