import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  zoneToRank,
  zoneToSuit,
  makeCode,
  parseCode,
  cardLabel,
  formatViDate,
  formatEnDate,
  allCodes,
  archivePosition,
  archiveCell,
  stampText,
} from '../js/logic.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

// 1. All 15 rank cells on w=390, h=844 + edge overflow guards
const W = 390;
const H = 844;
for (let r = 0; r < 5; r++) {
  for (let c = 0; c < 3; c++) {
    const x = (c + 0.5) * (W / 3);
    const y = (r + 0.5) * (H / 5);
    const expected = r * 3 + c + 1 <= 13 ? r * 3 + c + 1 : null;
    assert.equal(zoneToRank(x, y, W, H), expected, `rank cell r=${r} c=${c}`);
  }
}
assert.equal(zoneToRank(W - 0.01, H - 0.01, W, H), null, 'bottom-right edge dead cell');
assert.equal(zoneToSuit(W - 0.01, H - 0.01, W, H), 4, 'bottom-right edge suit 4');
assert.equal(zoneToRank(0, 0, W, H), 1, 'top-left rank 1');
assert.equal(zoneToSuit(0, 0, W, H), 1, 'top-left suit 1');

// 2. Simulate all 52 (rank, suit) taps + roundtrip + formatting
const codes = allCodes();
assert.equal(codes.length, 52);

for (let rank = 1; rank <= 13; rank++) {
  const rIdx = Math.floor((rank - 1) / 3);
  const cIdx = (rank - 1) % 3;
  const rx = (cIdx + 0.5) * (W / 3);
  const ry = (rIdx + 0.5) * (H / 5);

  for (let suit = 1; suit <= 4; suit++) {
    const sr = Math.floor((suit - 1) / 2);
    const sc = (suit - 1) % 2;
    const sx = (sc + 0.5) * (W / 2);
    const sy = (sr + 0.5) * (H / 2);

    const gotRank = zoneToRank(rx, ry, W, H);
    const gotSuit = zoneToSuit(sx, sy, W, H);
    const code = makeCode(gotRank, gotSuit);
    assert.equal(code, `${rank}-${suit}`);
    assert.deepEqual(parseCode(code), { rank, suit });
  }
}

assert.equal(parseCode('0-1'), null);
assert.equal(parseCode('14-1'), null);
assert.equal(parseCode('5-5'), null);
assert.equal(parseCode('bad'), null);
assert.equal(cardLabel('12-3'), 'Q rô');
assert.equal(cardLabel('1-1'), 'A bích');
assert.equal(cardLabel('11-2'), 'J tép');
assert.equal(cardLabel('13-4'), 'K cơ');
assert.equal(formatViDate('2021-06-12'), '12 tháng 6, 2021');
assert.equal(formatEnDate('2021-06-12'), 'June 12, 2021');
assert.equal(formatEnDate('2020-01-05'), 'January 5, 2020');

// 2b. Archive position, cell, and film date stamp
assert.equal(archivePosition('1-1'), 1);
assert.equal(archivePosition('12-3'), 47);
assert.equal(archivePosition('13-4'), 52);
assert.equal(archivePosition('1-1', 'desc'), 52);
assert.deepEqual(archiveCell(47), { row: 16, col: 2 });
assert.deepEqual(archiveCell(1), { row: 1, col: 1 });
assert.equal(stampText('2021-06-12'), "'21 6 12");

const posSet = new Set(codes.map((c) => archivePosition(c, 'asc')));
assert.equal(posSet.size, 52, 'archive positions must be unique');
for (let i = 1; i <= 52; i++) {
  assert.ok(posSet.has(i), `missing archive position ${i}`);
}

// 3. All 52 card SVGs exist with matching data-code
for (const code of codes) {
  const filePath = path.join(rootDir, 'cards', `${code}.svg`);
  assert.ok(fs.existsSync(filePath), `missing ${filePath}`);
  const content = fs.readFileSync(filePath, 'utf8');
  assert.ok(
    content.includes(`data-code="${code}"`),
    `${filePath} missing data-code="${code}"`
  );
}

// 4. sw.js, manifest.webmanifest, and PNG integrity
const swText = fs.readFileSync(path.join(rootDir, 'sw.js'), 'utf8');
assert.ok(swText.includes('cards/${r}-${s}.svg'), 'sw.js missing cards/ loop');

const staticMatch = swText.match(/const STATIC_ASSETS = \[([\s\S]*?)\];/);
assert.ok(staticMatch, 'sw.js missing STATIC_ASSETS array');
const staticFiles = [...staticMatch[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
assert.ok(staticFiles.length > 0, 'STATIC_ASSETS empty');
for (const rel of staticFiles) {
  const target = path.join(rootDir, rel === './' ? 'index.html' : rel);
  assert.ok(fs.existsSync(target), `sw.js precache asset missing: ${rel}`);
}

const manifest = JSON.parse(
  fs.readFileSync(path.join(rootDir, 'manifest.webmanifest'), 'utf8')
);
assert.ok(Array.isArray(manifest.icons) && manifest.icons.length >= 2);
for (const icon of manifest.icons) {
  const iconPath = path.join(rootDir, icon.src);
  assert.ok(fs.existsSync(iconPath), `manifest icon missing: ${icon.src}`);
}

const PNG_SIG = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
for (const [name, expectedWidth] of [
  ['icon-192.png', 192],
  ['icon-512.png', 512],
  ['apple-touch-icon.png', 180],
]) {
  const p = path.join(rootDir, 'icons', name);
  assert.ok(fs.existsSync(p), `missing icon ${name}`);
  const buf = fs.readFileSync(p);
  assert.ok(buf.subarray(0, 8).equals(PNG_SIG), `${name} invalid PNG signature`);
  assert.equal(buf.readUInt32BE(16), expectedWidth, `${name} width mismatch`);
  assert.equal(buf.readUInt32BE(20), expectedWidth, `${name} height mismatch`);
}

console.log('ALL TESTS PASSED');
