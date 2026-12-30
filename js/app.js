import CONFIG from '../config.js';
import {
  RANKS,
  SUITS,
  zoneToRank,
  zoneToSuit,
  makeCode,
  parseCode,
  cardLabel,
  formatViDate,
  allCodes,
  archivePosition,
  archiveCell,
} from './logic.js';

const STORAGE_KEY = 'ltd_state';
const TAP_MAX_MOVE = 10;
const TAP_MAX_MS = 450;
const IDLE_LONG_MS = 700;
const POST_LONG_MS = 1000;
const POST_DELAY_MS = 250;

const isTrain = new URLSearchParams(window.location.search).get('train') === '1';

const idleSection = document.getElementById('idle');
const postSection = document.getElementById('post');
const postHeader = document.getElementById('postHeader');
const cardImg = document.getElementById('cardImg');
const postDateEl = document.getElementById('postDate');
const statPostsEl = document.getElementById('statPosts');

const trainLayer = document.getElementById('trainLayer');
const trainBanner = document.getElementById('trainBanner');
const trainGrid = document.getElementById('trainGrid');
const trainToast = document.getElementById('trainToast');

let currentScreen = 'idle';
let pendingRank = null;
let revealTimer = null;
let toastTimer = null;

// Pointer tracking state
let activePointer = null;
let longPressTimer = null;
let longPressFired = false;

// Training state
const codes = allCodes();
let trainTarget = null;
let trainHits = 0;
let trainTotal = 0;

function vibrate(pattern) {
  if (!CONFIG.haptics) return;
  try {
    navigator.vibrate?.(pattern);
  } catch {
    // Ignore on unsupported devices
  }
}

function makeTileElement(item) {
  const tile = document.createElement('div');
  tile.className = item.darkText ? 'tile dark-text' : 'tile';
  tile.style.background = item.bg;

  const emoji = document.createElement('div');
  emoji.className = 'tile-emoji';
  emoji.textContent = item.label || '';
  tile.appendChild(emoji);

  if (item.sub) {
    const sub = document.createElement('div');
    sub.className = 'tile-sub';
    sub.textContent = item.sub;
    tile.appendChild(sub);
  }
  return tile;
}

function populateConfig() {
  document.title = CONFIG.appName;
  document.getElementById('brandName').textContent = CONFIG.appName;
  document.getElementById('displayName').textContent = CONFIG.displayName;
  document.getElementById('profileUsername').textContent = `@${CONFIG.username}`;
  document.getElementById('profileBio').textContent = CONFIG.bio;

  const avatarBg = `url("${CONFIG.avatar}")`;
  document.getElementById('profileAvatar').style.backgroundImage = avatarBg;
  document.getElementById('postAvatar').style.backgroundImage = avatarBg;

  resetPostsStat();
  document.getElementById('statFollowers').textContent = CONFIG.stats.followers;
  document.getElementById('statFollowing').textContent = CONFIG.stats.following;

  document.getElementById('postHeaderUser').textContent = `@${CONFIG.username}`;
  document.getElementById('postAuthorName').textContent = CONFIG.username;
  document.getElementById('postCaptionUser').textContent = CONFIG.username;
  document.getElementById('postCaptionText').textContent = CONFIG.caption;
  document.getElementById('postLikes').textContent = CONFIG.likes;
  document.getElementById('postCommentsCount').textContent =
    `Xem tất cả ${CONFIG.commentsCount} bình luận`;

  const fillerGrid = document.getElementById('fillerGrid');
  fillerGrid.innerHTML = '';
  for (const item of CONFIG.fillers) {
    fillerGrid.appendChild(makeTileElement(item));
  }

  const moreGrid = document.getElementById('morePostsGrid');
  moreGrid.innerHTML = '';
  for (const item of CONFIG.fillers.slice(0, 3)) {
    moreGrid.appendChild(makeTileElement(item));
  }

  const commentsList = document.getElementById('postCommentsList');
  commentsList.innerHTML = '';
  for (const c of CONFIG.comments) {
    const row = document.createElement('div');
    row.className = 'comment-item';
    const userEl = document.createElement('strong');
    userEl.textContent = c.user;
    const textEl = document.createElement('span');
    textEl.textContent = c.text;
    row.appendChild(userEl);
    row.appendChild(textEl);
    commentsList.appendChild(row);
  }
}

function preloadCards() {
  for (const code of codes) {
    const img = new Image();
    img.src = CONFIG.cardPath(code);
  }
}

function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors
  }
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.screen === 'post' && parseCode(parsed.code)) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function clearState() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

function resetPostsStat() {
  statPostsEl.textContent = String(CONFIG.fillers.length + 1);
}

function showIdle() {
  if (revealTimer) {
    clearTimeout(revealTimer);
    revealTimer = null;
  }
  currentScreen = 'idle';
  pendingRank = null;
  postSection.hidden = true;
  idleSection.hidden = false;
  resetPostsStat();
  clearState();
  window.scrollTo(0, 0);
  if (isTrain) renderTrainGrid();
}

function showPost(code, { persist = true } = {}) {
  const valid = parseCode(code);
  if (!valid) return;

  currentScreen = 'post';
  pendingRank = null;
  cardImg.style.backgroundImage = `url("${CONFIG.cardPath(code)}")`;
  const isoDate = (CONFIG.dates && CONFIG.dates[code]) || CONFIG.postDate;
  postDateEl.textContent = formatViDate(isoDate);

  if (persist) {
    saveState({ screen: 'post', code });
  }

  idleSection.hidden = true;
  postSection.hidden = false;
  window.scrollTo(0, 0);
}

// ---------- Training mode (?train=1) ----------
function pickRandomTarget() {
  const next = codes[Math.floor(Math.random() * codes.length)];
  trainTarget = next;
  updateTrainBanner();
}

function updateTrainBanner() {
  if (!isTrain) return;
  const step = pendingRank === null ? 'Bước 1: chọn số' : `Bước 2: chọn chất (${RANKS[pendingRank - 1]})`;
  const score = `${trainHits}/${trainTotal}`;
  trainBanner.textContent = `Hãy nhập: ${cardLabel(trainTarget)}  •  ${step}  •  ${score}`;
}

function renderTrainGrid() {
  if (!isTrain) return;
  trainLayer.hidden = false;
  trainGrid.innerHTML = '';

  if (pendingRank === null) {
    trainGrid.className = 'train-grid mode-rank';
    for (let i = 0; i < 15; i++) {
      const cell = document.createElement('div');
      if (i < 13) {
        cell.className = 'train-cell';
        cell.textContent = RANKS[i];
      } else {
        cell.className = 'train-cell dead';
        cell.textContent = '—';
      }
      trainGrid.appendChild(cell);
    }
  } else {
    trainGrid.className = 'train-grid mode-suit';
    for (const suit of SUITS) {
      const cell = document.createElement('div');
      cell.className = suit.red ? 'train-cell suit-red' : 'train-cell';
      const sym = document.createElement('div');
      sym.textContent = suit.sym;
      const name = document.createElement('small');
      name.textContent = suit.name;
      cell.appendChild(sym);
      cell.appendChild(name);
      trainGrid.appendChild(cell);
    }
  }
  updateTrainBanner();
}

function showTrainToast(text, kind) {
  if (!isTrain) return;
  if (toastTimer) clearTimeout(toastTimer);
  trainToast.textContent = text;
  trainToast.className = `train-toast ${kind || ''}`.trim();
  trainToast.hidden = false;
  toastTimer = setTimeout(() => {
    trainToast.hidden = true;
  }, 1500);
}

// ---------- Pointer & gesture logic ----------
function clearLongPressTimer() {
  if (longPressTimer) {
    clearTimeout(longPressTimer);
    longPressTimer = null;
  }
}

function handleIdleLongPress() {
  longPressFired = true;
  pendingRank = null;
  if (revealTimer) {
    clearTimeout(revealTimer);
    revealTimer = null;
  }
  resetPostsStat();
  vibrate([30, 60, 30]);
  if (isTrain) {
    showTrainToast('Đã xóa, nhập lại', '');
    renderTrainGrid();
  }
}

function handlePostHeaderLongPress() {
  longPressFired = true;
  vibrate([30, 60, 30]);
  showIdle();
}

function handleIdleTap(x, y) {
  const w = window.innerWidth;
  const h = window.innerHeight;

  if (pendingRank === null) {
    const rank = zoneToRank(x, y, w, h);
    if (rank === null) return; // dead cell ignored
    pendingRank = rank;
    vibrate(10);
    if (isTrain) renderTrainGrid();
    return;
  }

  const suit = zoneToSuit(x, y, w, h);
  const code = makeCode(pendingRank, suit);
  pendingRank = null;

  if (isTrain) {
    vibrate(10);
    trainTotal += 1;
    const ok = code === trainTarget;
    if (ok) trainHits += 1;
    const label = cardLabel(code);
    let extra = '';
    if (CONFIG.mode === 'ig') {
      const pos = archivePosition(code, CONFIG.archiveOrder);
      const cell = archiveCell(pos);
      extra = ` → Lưu trữ #${pos} (hàng ${cell.row}, cột ${cell.col})`;
    }
    showTrainToast(
      ok ? `✓ Đúng: ${label}${extra}` : `✗ Nhập ${label} (cần ${cardLabel(trainTarget)})${extra}`,
      ok ? 'ok' : 'bad'
    );
    pickRandomTarget();
    renderTrainGrid();
    return;
  }

  if (CONFIG.mode === 'ig') {
    const pos = archivePosition(code, CONFIG.archiveOrder);
    statPostsEl.textContent = String(pos);
    vibrate([10, 80, 10]);
    return;
  }

  vibrate(10);
  saveState({ screen: 'post', code });
  if (revealTimer) clearTimeout(revealTimer);
  revealTimer = setTimeout(() => {
    revealTimer = null;
    showPost(code, { persist: true });
  }, POST_DELAY_MS);
}

function onPointerDown(e) {
  if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;

  clearLongPressTimer();
  longPressFired = false;

  const inHeader = postHeader.contains(e.target);
  activePointer = {
    id: e.pointerId,
    x: e.clientX,
    y: e.clientY,
    time: performance.now(),
    moved: false,
    inHeader,
  };

  if (currentScreen === 'idle') {
    longPressTimer = setTimeout(() => {
      longPressTimer = null;
      if (activePointer && !activePointer.moved) {
        handleIdleLongPress();
      }
    }, IDLE_LONG_MS);
  } else if (currentScreen === 'post' && inHeader) {
    longPressTimer = setTimeout(() => {
      longPressTimer = null;
      if (activePointer && !activePointer.moved) {
        handlePostHeaderLongPress();
      }
    }, POST_LONG_MS);
  }
}

function onPointerMove(e) {
  if (!activePointer || e.pointerId !== activePointer.id) return;
  const dx = e.clientX - activePointer.x;
  const dy = e.clientY - activePointer.y;
  if (Math.hypot(dx, dy) > TAP_MAX_MOVE) {
    activePointer.moved = true;
    clearLongPressTimer();
  }
}

function onPointerUp(e) {
  if (!activePointer || e.pointerId !== activePointer.id) return;
  clearLongPressTimer();

  const start = activePointer;
  const elapsed = performance.now() - start.time;
  activePointer = null;

  if (longPressFired) {
    longPressFired = false;
    return; // Swallow pointerup after long press
  }

  if (currentScreen !== 'idle') return;
  if (start.moved || elapsed >= TAP_MAX_MS) return;

  handleIdleTap(e.clientX, e.clientY);
}

function onPointerCancel(e) {
  if (!activePointer || e.pointerId !== activePointer.id) return;
  clearLongPressTimer();
  activePointer = null;
  longPressFired = false;
}

// ---------- Init ----------
document.addEventListener('contextmenu', (e) => e.preventDefault());
document.addEventListener('pointerdown', onPointerDown, { passive: true });
document.addEventListener('pointermove', onPointerMove, { passive: true });
document.addEventListener('pointerup', onPointerUp, { passive: true });
document.addEventListener('pointercancel', onPointerCancel, { passive: true });

populateConfig();
preloadCards();

if (isTrain) {
  showIdle();
  pickRandomTarget();
  renderTrainGrid();
} else if (CONFIG.mode === 'ig') {
  clearState();
  showIdle();
} else {
  const saved = loadState();
  if (saved) {
    showPost(saved.code, { persist: false });
  } else {
    showIdle();
  }
}

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      // Ignore registration error in unsupported contexts
    });
  });
}
