import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const iconsDir = path.join(rootDir, 'icons');

fs.mkdirSync(iconsDir, { recursive: true });

// CRC32 table for PNG chunks
const CRC_TABLE = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
  }
  CRC_TABLE[n] = c >>> 0;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const crcBuf = Buffer.alloc(4);
  const combined = Buffer.concat([typeBuf, data]);
  crcBuf.writeUInt32BE(crc32(combined), 0);
  return Buffer.concat([lenBuf, combined, crcBuf]);
}

function encodePng(width, height, rgba) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0; // compression
  ihdr[11] = 0; // filter
  ihdr[12] = 0; // interlace

  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    const rowOffset = y * (stride + 1);
    raw[rowOffset] = 0; // filter type None
    rgba.copy(raw, rowOffset + 1, y * stride, (y + 1) * stride);
  }

  const compressed = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    sig,
    makeChunk('IHDR', ihdr),
    makeChunk('IDAT', compressed),
    makeChunk('IEND', Buffer.alloc(0)),
  ]);
}

// Geometry in normalized 0..100 space; cloud stays cleanly inside central ~60% (x: 20..80, y: 29..71)
function isInsideCloud(nx, ny) {
  const circles = [
    [35.5, 55.5, 13.0],
    [50.0, 46.5, 16.5],
    [65.5, 55.5, 12.0],
  ];
  for (const [cx, cy, r] of circles) {
    const dx = nx - cx;
    const dy = ny - cy;
    if (dx * dx + dy * dy <= r * r) return true;
  }
  // Rounded bottom bar connecting the three lobes
  if (nx >= 34.5 && nx <= 66.0 && ny >= 51.0 && ny <= 68.5) return true;
  return false;
}

function renderIconPng(size) {
  const ss = 4; // 4x supersampling for crisp anti-aliasing
  const teal = [14, 159, 154]; // #0E9F9A
  const white = [255, 255, 255];

  const rgba = Buffer.alloc(size * size * 4);
  const inv = 1 / (ss * ss);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let cloudHits = 0;
      for (let sy = 0; sy < ss; sy++) {
        const ny = ((y + (sy + 0.5) / ss) / size) * 100;
        for (let sx = 0; sx < ss; sx++) {
          const nx = ((x + (sx + 0.5) / ss) / size) * 100;
          if (isInsideCloud(nx, ny)) cloudHits++;
        }
      }
      const t = cloudHits * inv;
      const idx = (y * size + x) * 4;
      rgba[idx] = Math.round(teal[0] * (1 - t) + white[0] * t);
      rgba[idx + 1] = Math.round(teal[1] * (1 - t) + white[1] * t);
      rgba[idx + 2] = Math.round(teal[2] * (1 - t) + white[2] * t);
      rgba[idx + 3] = 255; // Opaque background for maskable & apple-touch-icon
    }
  }

  return encodePng(size, size, rgba);
}

const logoSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="512" height="512">
  <rect width="100" height="100" rx="22" fill="#0E9F9A"/>
  <g fill="#FFFFFF">
    <circle cx="35.5" cy="55.5" r="13"/>
    <circle cx="50" cy="46.5" r="16.5"/>
    <circle cx="65.5" cy="55.5" r="12"/>
    <rect x="22.5" y="51" width="55" height="17.5" rx="8.75"/>
  </g>
</svg>
`;

fs.writeFileSync(path.join(iconsDir, 'logo.svg'), logoSvg, 'utf8');

const outputs = [
  ['icon-192.png', 192],
  ['icon-512.png', 512],
  ['apple-touch-icon.png', 180],
];

for (const [name, size] of outputs) {
  const buf = renderIconPng(size);
  fs.writeFileSync(path.join(iconsDir, name), buf);
}

console.log('Generated icons/logo.svg, icon-192.png, icon-512.png, apple-touch-icon.png');
