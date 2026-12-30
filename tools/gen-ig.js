import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import CONFIG from '../config.js';
import { allCodes, cardLabel, stampText } from '../js/logic.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const cardsDir = path.join(rootDir, 'cards');
const outDir = path.join(rootDir, 'ig-upload');
const profileDir = path.join(os.tmpdir(), 'ltd-gen-ig');
const PORT = 9334;

const CANDIDATES = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
];

const SEG_MAP = {
  0: 'abcdef',
  1: 'bc',
  2: 'abdeg',
  3: 'abcdg',
  4: 'bcfg',
  5: 'acdfg',
  6: 'acdefg',
  7: 'abc',
  8: 'abcdefg',
  9: 'abcdfg',
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function findBrowser() {
  for (const p of CANDIDATES) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error('No Chrome/Edge binary found');
}

function buildSevenSegStamp(text) {
  const dw = 30; // digit width
  const dh = 54; // digit height
  const t = 7; // segment thickness
  const gap = 10; // gap between digits
  const spaceW = 22; // width of space
  const aposW = 6; // apostrophe width
  const aposH = 14; // apostrophe height
  const midY = (dh - t) / 2;
  const vLen = (dh - t) / 2;

  const rects = [];
  let cursor = 0;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === ' ') {
      cursor += spaceW;
      continue;
    }
    if (ch === "'") {
      rects.push(`<rect x="${cursor}" y="2" width="${aposW}" height="${aposH}" rx="2"/>`);
      cursor += aposW + gap;
      continue;
    }
    const segs = SEG_MAP[ch];
    if (!segs) continue;

    if (segs.includes('a')) rects.push(`<rect x="${cursor + 1}" y="0" width="${dw - 2}" height="${t}" rx="2.5"/>`);
    if (segs.includes('g')) rects.push(`<rect x="${cursor + 1}" y="${midY}" width="${dw - 2}" height="${t}" rx="2.5"/>`);
    if (segs.includes('d')) rects.push(`<rect x="${cursor + 1}" y="${dh - t}" width="${dw - 2}" height="${t}" rx="2.5"/>`);
    if (segs.includes('f')) rects.push(`<rect x="${cursor}" y="1" width="${t}" height="${vLen}" rx="2.5"/>`);
    if (segs.includes('b')) rects.push(`<rect x="${cursor + dw - t}" y="1" width="${t}" height="${vLen}" rx="2.5"/>`);
    if (segs.includes('e')) rects.push(`<rect x="${cursor}" y="${midY + 1}" width="${t}" height="${vLen}" rx="2.5"/>`);
    if (segs.includes('c')) rects.push(`<rect x="${cursor + dw - t}" y="${midY + 1}" width="${t}" height="${vLen}" rx="2.5"/>`);

    cursor += dw + gap;
  }

  const totalW = Math.max(0, cursor - gap);
  const rightMargin = 50;
  const topY = 975;
  const tx = Math.round(1080 - rightMargin - totalW);

  return `
  <defs>
    <filter id="stampGlow" x="-20%" y="-40%" width="140%" height="180%">
      <feGaussianBlur in="SourceGraphic" stdDeviation="2.5" result="blur"/>
      <feMerge>
        <feMergeNode in="blur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
  </defs>
  <g transform="translate(${tx} ${topY}) skewX(-8)" fill="#FF8A1F" fill-opacity="0.92" filter="url(#stampGlow)">
    ${rects.join('\n    ')}
  </g>
`;
}

function injectStamp(svgText, isoDate) {
  const stamp = buildSevenSegStamp(stampText(isoDate));
  const sized = svgText.replace(/<svg\b([^>]*)>/, (full, attrs) => {
    let next = attrs;
    if (!/\bwidth=/.test(next)) next += ' width="1080"';
    if (!/\bheight=/.test(next)) next += ' height="1080"';
    return `<svg${next}>`;
  });
  return sized.replace(/<\/svg>\s*$/, `${stamp}</svg>\n`);
}

async function waitForTarget(port, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json/list`);
      if (res.ok) {
        const list = await res.json();
        const page = list.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
        if (page) return page;
      }
    } catch {
      // retry
    }
    await sleep(250);
  }
  throw new Error('Timed out waiting for CDP target');
}

function createCdpClient(wsUrl) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(wsUrl);
    let nextId = 1;
    const pending = new Map();

    ws.addEventListener('open', () => {
      resolve({
        send(method, params = {}) {
          const id = nextId++;
          return new Promise((res, rej) => {
            pending.set(id, { res, rej });
            ws.send(JSON.stringify({ id, method, params }));
          });
        },
        close() {
          ws.close();
        },
      });
    });
    ws.addEventListener('error', (err) => reject(err));
    ws.addEventListener('message', (event) => {
      const msg = JSON.parse(String(event.data));
      if (msg.id && pending.has(msg.id)) {
        const { res, rej } = pending.get(msg.id);
        pending.delete(msg.id);
        if (msg.error) rej(new Error(`${msg.error.code}: ${msg.error.message}`));
        else res(msg.result);
      }
    });
  });
}

async function main() {
  fs.mkdirSync(outDir, { recursive: true });
  fs.mkdirSync(profileDir, { recursive: true });

  const codes = allCodes();
  const browserPath = findBrowser();
  const proc = spawn(
    browserPath,
    [
      '--headless=new',
      `--remote-debugging-port=${PORT}`,
      `--user-data-dir=${profileDir}`,
      '--no-first-run',
      '--no-default-browser-check',
      '--disable-gpu',
      'about:blank',
    ],
    { stdio: 'ignore' }
  );

  let cdp = null;
  try {
    const target = await waitForTarget(PORT);
    cdp = await createCdpClient(target.webSocketDebuggerUrl);
    await cdp.send('Page.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 1080,
      height: 1080,
      deviceScaleFactor: 1,
      mobile: false,
    });

    const { frameTree } = await cdp.send('Page.getFrameTree');
    const frameId = frameTree.frame.id;

    for (const code of codes) {
      const svgPath = path.join(cardsDir, `${code}.svg`);
      const svgRaw = fs.readFileSync(svgPath, 'utf8');
      const isoDate = (CONFIG.dates && CONFIG.dates[code]) || CONFIG.postDate;
      const stamped = injectStamp(svgRaw, isoDate);
      const html = `<!DOCTYPE html><html><body style="margin:0;padding:0;background:#000;overflow:hidden">${stamped}</body></html>`;

      await cdp.send('Page.setDocumentContent', { frameId, html });
      await sleep(150);
      const { data } = await cdp.send('Page.captureScreenshot', {
        format: 'jpeg',
        quality: 92,
        clip: { x: 0, y: 0, width: 1080, height: 1080, scale: 1 },
      });
      fs.writeFileSync(path.join(outDir, `${code}.jpg`), Buffer.from(data, 'base64'));
    }
  } finally {
    try {
      cdp?.close();
    } catch {
      // ignore
    }
    try {
      proc.kill('SIGKILL');
    } catch {
      // ignore
    }
    try {
      fs.rmSync(profileDir, { recursive: true, force: true });
    } catch {
      // ignore
    }
  }

  // Posting order: from 13-4 (K cơ) down to 1-1 (A bích)
  const postOrder = [...codes].reverse();
  const lines = [
    'HƯỚNG DẪN ĐĂNG 52 BÀI LÊN INSTAGRAM THẬT',
    '========================================',
    '',
    '1. Đăng LẦN LƯỢT từ trên xuống dưới (từ 13-4 K cơ về 1-1 A bích).',
    '2. Dán cùng một caption cho tất cả 52 bài:',
    `   ${CONFIG.igCaption}`,
    '3. Sau khi đăng từng bài, bấm ··· → Lưu trữ ngay lập tức.',
    '4. Đăng xong 52 bài, mở Trang cá nhân → ☰ → Kho lưu trữ → Bài viết.',
    '   Nếu A bích nằm ở ô trên-trái đầu tiên thì giữ archiveOrder: "asc" trong config.js.',
    '   Nếu ngược lại (K cơ nằm đầu), đổi archiveOrder thành "desc".',
    '',
    'LƯU Ý: Instagram không cho lùi ngày đăng. Ngày hiển thị thật của IG là ngày bạn đăng bài;',
    'tem cam kiểu máy phim trên ảnh và dòng chữ trong caption mới mang ngày cũ.',
    '',
    'THỨ TỰ ĐĂNG (1 → 52):',
    '----------------------',
    ...postOrder.map((code, idx) => `${String(idx + 1).padStart(2, ' ')}. ${code}.jpg — ${cardLabel(code)}`),
    '',
  ];
  fs.writeFileSync(path.join(outDir, 'HUONG-DAN-DANG.txt'), lines.join('\n'), 'utf8');

  console.log(`Generated ${codes.length} stamped JPGs and HUONG-DAN-DANG.txt in ig-upload/`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
