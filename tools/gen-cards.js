import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const cardsDir = path.join(rootDir, 'cards');

fs.mkdirSync(cardsDir, { recursive: true });

const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const SUITS = [
  { id: 1, name: 'spade', color: '#1A1A1A' },
  { id: 2, name: 'club', color: '#1A1A1A' },
  { id: 3, name: 'diamond', color: '#C8102E' },
  { id: 4, name: 'heart', color: '#C8102E' },
];

function suitShape(suitId, color) {
  switch (suitId) {
    case 4: // heart
      return `<path fill="${color}" d="M50 88 C20 65 5 48 5 30 C5 15 17 5 30 5 C40 5 47 11 50 18 C53 11 60 5 70 5 C83 5 95 15 95 30 C95 48 80 65 50 88 Z"/>`;
    case 3: // diamond
      return `<path fill="${color}" d="M50 4 L88 50 L50 96 L12 50 Z"/>`;
    case 1: // spade
      return `<path fill="${color}" d="M50 6 C80 30 95 45 95 60 C95 74 84 82 72 82 C63 82 56 77 53 71 C54 82 58 90 66 95 L34 95 C42 90 46 82 47 71 C44 77 37 82 28 82 C16 82 5 74 5 60 C5 45 20 30 50 6 Z"/>`;
    case 2: // club
      return [
        `<circle fill="${color}" cx="50" cy="28" r="20"/>`,
        `<circle fill="${color}" cx="28" cy="58" r="20"/>`,
        `<circle fill="${color}" cx="72" cy="58" r="20"/>`,
        `<path fill="${color}" d="M46 60 C46 78 42 88 34 95 L66 95 C58 88 54 78 54 60 Z"/>`,
      ].join('');
    default:
      throw new Error(`Unknown suit ${suitId}`);
  }
}

function buildCardSvg(rankNum, suit) {
  const rank = RANKS[rankNum - 1];
  const color = suit.color;
  const isFace = rankNum >= 11;
  const isTen = rankNum === 10;
  const code = `${rankNum}-${suit.id}`;
  const shape = suitShape(suit.id, color);

  const cornerRankSize = isTen ? 78 : 90;
  const centerContent = isFace
    ? [
        `<text x="540" y="545" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-weight="700" font-size="250" fill="${color}">${rank}</text>`,
        `<g transform="translate(465 595) scale(1.5)">${shape}</g>`,
      ].join('\n      ')
    : `<g transform="translate(415 415) scale(2.5)">${shape}</g>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1080" width="1080" height="1080" data-code="${code}">
  <defs>
    <radialGradient id="felt" cx="50%" cy="46%" r="72%">
      <stop offset="0%" stop-color="#1F5E3B"/>
      <stop offset="68%" stop-color="#14432A"/>
      <stop offset="100%" stop-color="#0F3322"/>
    </radialGradient>
    <radialGradient id="vignette" cx="50%" cy="50%" r="65%">
      <stop offset="55%" stop-color="#000000" stop-opacity="0"/>
      <stop offset="100%" stop-color="#000000" stop-opacity="0.38"/>
    </radialGradient>
    <filter id="cardShadow" x="-15%" y="-15%" width="135%" height="135%">
      <feDropShadow dx="0" dy="22" stdDeviation="24" flood-color="#05160D" flood-opacity="0.58"/>
    </filter>
    <linearGradient id="paper" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF"/>
      <stop offset="100%" stop-color="#F6F5F0"/>
    </linearGradient>
  </defs>

  <rect width="1080" height="1080" fill="url(#felt)"/>
  <rect width="1080" height="1080" fill="url(#vignette)"/>

  <!-- Subtle table ring accent -->
  <ellipse cx="540" cy="560" rx="430" ry="390" fill="none" stroke="#FFFFFF" stroke-opacity="0.04" stroke-width="3"/>

  <g transform="rotate(-6 540 540)" filter="url(#cardShadow)">
    <rect x="260" y="140" width="560" height="800" rx="36" fill="url(#paper)" stroke="#E4E1D6" stroke-width="2"/>
    <rect x="284" y="164" width="512" height="752" rx="24" fill="none" stroke="${color}" stroke-opacity="0.08" stroke-width="2"/>

    <!-- Top-left corner index -->
    <text x="336" y="256" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-weight="700" font-size="${cornerRankSize}" letter-spacing="-3" fill="${color}">${rank}</text>
    <g transform="translate(306 276) scale(0.6)">${shape}</g>

    <!-- Bottom-right corner index (rotated 180°) -->
    <g transform="rotate(180 540 540)">
      <text x="336" y="256" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-weight="700" font-size="${cornerRankSize}" letter-spacing="-3" fill="${color}">${rank}</text>
      <g transform="translate(306 276) scale(0.6)">${shape}</g>
    </g>

    <!-- Center artwork -->
    ${centerContent}
  </g>
</svg>
`;
}

let count = 0;
for (let r = 1; r <= 13; r++) {
  for (const suit of SUITS) {
    const file = path.join(cardsDir, `${r}-${suit.id}.svg`);
    fs.writeFileSync(file, buildCardSvg(r, suit), 'utf8');
    count++;
  }
}

console.log(`Generated ${count} card SVGs in cards/`);
