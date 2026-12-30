export const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
export const SUITS = [
  { name: 'bích', sym: '♠', red: false },
  { name: 'tép', sym: '♣', red: false },
  { name: 'rô', sym: '♦', red: true },
  { name: 'cơ', sym: '♥', red: true },
];

export function zoneToRank(x, y, w, h) {
  const c = Math.min(2, Math.floor(x / (w / 3)));
  const r = Math.min(4, Math.floor(y / (h / 5)));
  const n = r * 3 + c + 1;
  return n <= 13 ? n : null;
}

export function zoneToSuit(x, y, w, h) {
  const c = Math.min(1, Math.floor(x / (w / 2)));
  const r = Math.min(1, Math.floor(y / (h / 2)));
  return r * 2 + c + 1;
}

export function makeCode(rank, suit) {
  return `${rank}-${suit}`;
}

export function parseCode(s) {
  const m = /^(\d{1,2})-([1-4])$/.exec(s || '');
  if (!m) return null;
  const r = +m[1];
  const su = +m[2];
  return r >= 1 && r <= 13 ? { rank: r, suit: su } : null;
}

export function cardLabel(code) {
  const p = parseCode(code);
  return p ? `${RANKS[p.rank - 1]} ${SUITS[p.suit - 1].name}` : '';
}

const EN_MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export function formatViDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} tháng ${m}, ${y}`;
}

export function formatEnDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return `${EN_MONTHS[m - 1]} ${d}, ${y}`;
}

export function allCodes() {
  const a = [];
  for (let r = 1; r <= 13; r++) {
    for (let s = 1; s <= 4; s++) {
      a.push(makeCode(r, s));
    }
  }
  return a;
}

export function archivePosition(code, order = 'asc') {
  const p = parseCode(code);
  if (!p) return null;
  const asc = (p.rank - 1) * 4 + p.suit;
  return order === 'desc' ? 53 - asc : asc;
}

export function archiveCell(pos) {
  return { row: Math.ceil(pos / 3), col: ((pos - 1) % 3) + 1 };
}

export function stampText(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return `'${String(y).slice(-2)} ${m} ${d}`;
}
