// Item catalog. Each item has an image (Twemoji SVG — real image file from CDN) and
// the zone it belongs in. Items are placed at random positions in the room.
const ITEMS = [
  // Toys
  { id: 'teddy',     zone: 'toybox',    name: 'Teddy bear',   img: '1f9f8' },
  { id: 'car',       zone: 'toybox',    name: 'Toy car',      img: '1f697' },
  { id: 'ball',      zone: 'toybox',    name: 'Soccer ball',  img: '26bd'  },
  { id: 'dice',      zone: 'toybox',    name: 'Game die',     img: '1f3b2' },
  { id: 'balloon',   zone: 'toybox',    name: 'Balloon',      img: '1f388' },
  { id: 'yoyo',      zone: 'toybox',    name: 'Yo-yo',        img: '1fa80' },
  { id: 'puzzle',    zone: 'toybox',    name: 'Puzzle piece', img: '1f9e9' },
  // Books
  { id: 'book1',     zone: 'bookshelf', name: 'Open book',    img: '1f4d6' },
  { id: 'book2',     zone: 'bookshelf', name: 'Green book',   img: '1f4d7' },
  { id: 'book3',     zone: 'bookshelf', name: 'Blue book',    img: '1f4d8' },
  { id: 'book4',     zone: 'bookshelf', name: 'Orange book',  img: '1f4d9' },
  { id: 'notebook',  zone: 'bookshelf', name: 'Notebook',     img: '1f4d3' },
  // Laundry
  { id: 'shirt',     zone: 'laundry',   name: 'T-shirt',      img: '1f455' },
  { id: 'sock',      zone: 'laundry',   name: 'Sock',         img: '1f9e6' },
  { id: 'jeans',     zone: 'laundry',   name: 'Jeans',        img: '1f456' },
  { id: 'scarf',     zone: 'laundry',   name: 'Scarf',        img: '1f9e3' },
  { id: 'gloves',    zone: 'laundry',   name: 'Gloves',       img: '1f9e4' },
  { id: 'dress',     zone: 'laundry',   name: 'Dress',        img: '1f457' },
  // Shoes
  { id: 'sneaker',   zone: 'shoes',     name: 'Sneaker',      img: '1f45f' },
  { id: 'boot',      zone: 'shoes',     name: 'Boot',         img: '1f462' },
  { id: 'heel',      zone: 'shoes',     name: 'High heel',    img: '1f460' },
  { id: 'sandal',    zone: 'shoes',     name: 'Sandal',       img: '1f461' },
  // Trash
  { id: 'apple',     zone: 'trash',     name: 'Apple core',   img: '1f34e' },
  { id: 'paper',     zone: 'trash',     name: 'Crumpled paper', img: '1f4c4' },
  { id: 'banana',    zone: 'trash',     name: 'Banana peel',  img: '1f34c' },
  { id: 'newspaper', zone: 'trash',     name: 'Newspaper',    img: '1f4f0' },
  // Bed
  { id: 'pillow',    zone: 'bed',       name: 'Pillow',       img: '1f6cc' },
  // Desk
  { id: 'pencil',    zone: 'desk',      name: 'Pencil',       img: '270f'  },
  { id: 'scissors',  zone: 'desk',      name: 'Scissors',     img: '2702'  },
  { id: 'ruler',     zone: 'desk',      name: 'Ruler',        img: '1f4cf' },
  { id: 'paint',     zone: 'desk',      name: 'Paint palette', img: '1f3a8' },
  { id: 'magnifier', zone: 'desk',      name: 'Magnifier',    img: '1f50d' },
];

const TWEMOJI_BASE = 'https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/';

const roomEl = document.getElementById('room');
const itemsLeftEl = document.getElementById('itemsLeft');
const timerEl = document.getElementById('timer');
const scoreEl = document.getElementById('score');
const resetBtn = document.getElementById('resetBtn');
const winOverlay = document.getElementById('winOverlay');
const finalTimeEl = document.getElementById('finalTime');
const finalScoreEl = document.getElementById('finalScore');
const playAgainBtn = document.getElementById('playAgainBtn');

let state = {
  remaining: 0,
  score: 0,
  elapsed: 0,
  timerId: null,
  startTime: null,
};

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min)) + min;
}

function scatterItems() {
  // Clear existing items first
  roomEl.querySelectorAll('.item').forEach((n) => n.remove());

  const roomRect = roomEl.getBoundingClientRect();
  const padding = 16;
  const itemSize = 72;
  const maxX = Math.max(padding, roomRect.width - itemSize - padding);
  const maxY = Math.max(padding + 40, roomRect.height - itemSize - padding);

  const placed = [];
  ITEMS.forEach((item) => {
    let x, y, tries = 0;
    do {
      x = randInt(padding, maxX);
      y = randInt(padding + 40, maxY);
      tries++;
    } while (tries < 25 && placed.some((p) => Math.hypot(p.x - x, p.y - y) < 64));
    placed.push({ x, y });

    const el = document.createElement('div');
    el.className = 'item';
    el.draggable = true;
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    el.style.transform = `rotate(${randInt(-20, 20)}deg)`;
    el.dataset.itemId = item.id;
    el.dataset.zone = item.zone;
    el.title = item.name;

    const img = document.createElement('img');
    img.src = TWEMOJI_BASE + item.img + '.svg';
    img.alt = item.name;
    el.appendChild(img);

    el.addEventListener('dragstart', onDragStart);
    el.addEventListener('dragend', onDragEnd);

    roomEl.appendChild(el);
  });
}

function onDragStart(e) {
  e.dataTransfer.effectAllowed = 'move';
  e.dataTransfer.setData('text/plain', e.currentTarget.dataset.itemId);
  e.currentTarget.classList.add('dragging');
}

function onDragEnd(e) {
  e.currentTarget.classList.remove('dragging');
  document.querySelectorAll('.zone.over').forEach((z) => z.classList.remove('over'));
}

function setupZones() {
  document.querySelectorAll('.zone').forEach((zone) => {
    zone.addEventListener('dragover', (e) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      zone.classList.add('over');
    });
    zone.addEventListener('dragleave', () => zone.classList.remove('over'));
    zone.addEventListener('drop', (e) => {
      e.preventDefault();
      zone.classList.remove('over');
      const itemId = e.dataTransfer.getData('text/plain');
      const itemEl = roomEl.querySelector(`[data-item-id="${itemId}"]`);
      if (!itemEl) return;
      const expectedZone = itemEl.dataset.zone;
      const actualZone = zone.dataset.zone;
      if (expectedZone === actualZone) {
        zone.classList.add('correct-flash');
        setTimeout(() => zone.classList.remove('correct-flash'), 400);
        itemEl.remove();
        state.remaining--;
        state.score += 10;
        updateHud();
        if (state.remaining === 0) winGame();
      } else {
        zone.classList.add('wrong-flash');
        setTimeout(() => zone.classList.remove('wrong-flash'), 400);
        state.score = Math.max(0, state.score - 2);
        updateHud();
      }
    });
  });
}

function updateHud() {
  itemsLeftEl.textContent = state.remaining;
  scoreEl.textContent = state.score;
}

function startTimer() {
  state.startTime = Date.now();
  state.elapsed = 0;
  timerEl.textContent = '0';
  if (state.timerId) clearInterval(state.timerId);
  state.timerId = setInterval(() => {
    state.elapsed = Math.floor((Date.now() - state.startTime) / 1000);
    timerEl.textContent = state.elapsed;
  }, 250);
}

function stopTimer() {
  if (state.timerId) clearInterval(state.timerId);
  state.timerId = null;
}

function winGame() {
  stopTimer();
  const timeBonus = Math.max(0, 100 - state.elapsed);
  state.score += timeBonus;
  finalTimeEl.textContent = state.elapsed;
  finalScoreEl.textContent = state.score;
  updateHud();
  winOverlay.classList.remove('hidden');
}

function resetGame() {
  winOverlay.classList.add('hidden');
  state.remaining = ITEMS.length;
  state.score = 0;
  updateHud();
  scatterItems();
  startTimer();
}

resetBtn.addEventListener('click', resetGame);
playAgainBtn.addEventListener('click', resetGame);

setupZones();
// Wait a frame so the room has its real layout dimensions before placing items.
requestAnimationFrame(resetGame);
window.addEventListener('resize', () => {
  // Reposition items if room size changes substantially
  scatterItems();
});
