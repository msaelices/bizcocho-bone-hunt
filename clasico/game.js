// Bizcocho busca sus huesos — minijuego para tablet.
// Toca las cosas para tirarlas: debajo de algunas hay huesos escondidos.

const TOTAL_BONES = 10;
const SAVE_KEY = 'bizcocho-v1';

const BONE_SVG = `<svg viewBox="0 0 100 50" xmlns="http://www.w3.org/2000/svg">
  <path d="M22 14 C14 0 -4 6 4 20 C-4 32 12 44 22 34 L78 34 C88 44 104 32 96 20 C104 6 86 0 78 14 Z"
    fill="#fffaf0" stroke="#d9c7a3" stroke-width="4" stroke-linejoin="round"/></svg>`;

// x: centro en % del ancho · y: base en % del alto · s: tamaño · bone: id del hueso escondido debajo
// Rectángulos de decoración en % del escenario.
const ROOMS = {
  salon: {
    wall: 'linear-gradient(#ffc2d4, #ffa3c0)',
    floor: 'repeating-linear-gradient(90deg, #d9a066 0 9%, #c98f55 9% 9.4%)',
    deco: [
      { r: [6, 46, 18, 34], bg: '#bfe8ff', b: '1.2vmin solid #fff', rad: '1vmin' },   // ventana
      { e: '☁️', x: 13, y: 62, s: 9 }, { e: '☀️', x: 19, y: 69, s: 6 },
      { r: [30, 46, 22, 2], bg: '#a0612f', rad: '.6vmin' },                             // estante
      { r: [52, 14, 36, 14], bg: '#8e6cff', rad: '3vmin 3vmin 1vmin 1vmin' },          // sofá respaldo
      { r: [50, 8, 40, 10], bg: '#7a55f2', rad: '2vmin' },                              // sofá asiento
      { r: [48, 8, 5, 16], bg: '#6a45e0', rad: '2vmin' }, { r: [87, 8, 5, 16], bg: '#6a45e0', rad: '2vmin' },
      { r: [10, 6, 30, 2.4], bg: '#ff6f91', rad: '2vmin' },                             // alfombra
    ],
    objs: [
      { e: '🖼️', x: 70, y: 62, s: 15, bone: 's1' },
      { e: '📚', x: 34, y: 48, s: 9 },
      { e: '🏺', x: 42, y: 48, s: 10, bone: 's2' },
      { e: '⏰', x: 49, y: 48, s: 7 },
      { e: '🧸', x: 62, y: 21, s: 12, bone: 's3' },
      { e: '🧶', x: 78, y: 21, s: 9 },
      { e: '🪴', x: 95, y: 3, s: 15, bone: 's4' },
      { e: '📻', x: 26, y: 4, s: 9 },
      { e: '🎈', x: 92, y: 50, s: 10 },
    ],
  },
  cocina: {
    wall: 'linear-gradient(#fff4a3, #ffe66b)',
    floor: 'repeating-conic-gradient(#fff 0 25%, #8fd3ff 0 50%) 0 0 / 8vmin 8vmin',
    deco: [
      { r: [2, 2, 17, 70], bg: '#e9fbff', b: '.6vmin solid #9fd8ea', rad: '2vmin' },  // nevera
      { r: [16, 45, 1.5, 12], bg: '#9fd8ea', rad: '1vmin' },
      { r: [30, 48, 18, 28], bg: '#bfe8ff', b: '1.2vmin solid #fff', rad: '1vmin' },  // ventana
      { r: [28, 16, 34, 3], bg: '#ff9f43', rad: '1vmin' },                             // mesa
      { r: [31, 3, 2.5, 13], bg: '#e07f22' }, { r: [57, 3, 2.5, 13], bg: '#e07f22' },
      { r: [68, 3, 31, 30], bg: '#ffffff', b: '.6vmin solid #e0d6c2', rad: '1vmin' }, // encimera
      { r: [72, 8, 10, 18], bg: '#f2ece0', rad: '1vmin' }, { r: [85, 8, 10, 18], bg: '#f2ece0', rad: '1vmin' },
      { e: '🌼', x: 39, y: 54, s: 7 },
    ],
    objs: [
      { e: '🧲', x: 9, y: 58, s: 7 },
      { e: '🍯', x: 10, y: 73, s: 9, bone: 'c1' },
      { e: '🍰', x: 36, y: 19, s: 10, bone: 'c2' },
      { e: '🍎', x: 44, y: 19, s: 7 },
      { e: '🥛', x: 51, y: 19, s: 8 },
      { e: '🍌', x: 57, y: 19, s: 7 },
      { e: '🍳', x: 74, y: 33, s: 10 },
      { e: '🫖', x: 83, y: 33, s: 9 },
      { e: '🥫', x: 92, y: 33, s: 9, bone: 'c3' },
      { e: '🧺', x: 64, y: 3, s: 10 },
    ],
  },
  cuarto: {
    wall: 'linear-gradient(#c6ebff, #93d3ff)',
    floor: 'linear-gradient(#c7a6ff, #b08cf5)',
    deco: [
      { r: [6, 50, 26, 2], bg: '#a0612f', rad: '.6vmin' },                              // estante
      { e: '🌙', x: 50, y: 72, s: 9 }, { e: '⭐', x: 42, y: 62, s: 5 }, { e: '⭐', x: 58, y: 80, s: 4 },
      { r: [52, 6, 4, 38], bg: '#ff6fa3', rad: '2vmin 2vmin 0 0' },                      // cabecero
      { r: [52, 6, 44, 14], bg: '#ffffff', rad: '1.5vmin' },                             // cama
      { r: [60, 6, 36, 16], bg: '#ff9ec3', rad: '2vmin 2vmin 1vmin 1vmin' },             // manta
      { r: [33, 3, 10, 18], bg: '#e3a86b', rad: '1vmin' },                               // mesilla
    ],
    objs: [
      { e: '🎁', x: 12, y: 52, s: 9, bone: 'r1' },
      { e: '🦆', x: 20, y: 52, s: 8 },
      { e: '🏆', x: 27, y: 52, s: 8 },
      { e: '💡', x: 38, y: 21, s: 9 },
      { e: '☁️', x: 58, y: 20, s: 10 },
      { e: '🦄', x: 75, y: 22, s: 12, bone: 'r2' },
      { e: '📖', x: 88, y: 22, s: 8 },
      { e: '⚽', x: 22, y: 3, s: 9, bone: 'r3' },
      { e: '🚂', x: 47, y: 3, s: 9 },
    ],
  },
};

// ---------- Estado ----------
const state = load();
function load() {
  try {
    const s = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (s && Array.isArray(s.found)) return { found: s.found, outfit: { hat: 'none', glasses: 'none', neck: 'collar', body: 'none', ...s.outfit }, muted: !!s.muted };
  } catch (e) {}
  return { found: [], outfit: { hat: 'none', glasses: 'none', neck: 'collar', body: 'none' }, muted: false };
}
function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch (e) {} }

// ---------- Sonidos (sintetizados, sin archivos) ----------
let ac = null;
function audio() {
  if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} }
  if (ac && ac.state === 'suspended') ac.resume();
  return state.muted ? null : ac;
}
function tone(freq, dur, type = 'sine', vol = .25, slideTo = null, delay = 0) {
  const a = audio(); if (!a) return;
  const t = a.currentTime + delay;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + .02);
}
function noise(dur, vol = .3, delay = 0, freq = 900) {
  const a = audio(); if (!a) return;
  const t = a.currentTime + delay;
  const buf = a.createBuffer(1, a.sampleRate * dur, a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 2;
  const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
  f.type = 'bandpass'; f.frequency.value = freq; g.gain.value = vol;
  src.buffer = buf; src.connect(f).connect(g).connect(a.destination); src.start(t);
}
const sfx = {
  bark() { tone(520, .12, 'square', .12, 260); tone(600, .14, 'square', .12, 280, .18); noise(.08, .15, 0, 1400); noise(.08, .15, .18, 1400); },
  crash() { noise(.35, .5, 0, 700); tone(180, .2, 'triangle', .2, 80); },
  boing() { tone(220, .3, 'sine', .25, 660); },
  pop() { tone(500, .12, 'sine', .3, 1100); },
  found() { [660, 880, 1100].forEach((f, i) => tone(f, .18, 'triangle', .22, null, i * .1)); },
  step() { tone(140, .05, 'sine', .08); },
  fanfare() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, .28, 'triangle', .22, null, i * .16)); },
};

// ---------- Utilidades ----------
const $ = (s) => document.querySelector(s);
const stage = $('#stage');
let unit = 10;
function measure() {
  const r = stage.getBoundingClientRect();
  unit = Math.min(r.width / 160, r.height / 100) || 6;
  stage.style.setProperty('--u', unit + 'px');
  stage.querySelectorAll('[data-s]').forEach(el => el.style.fontSize = el.dataset.s * unit + 'px');
  if (dogEl) { dogEl.style.width = 27 * unit + 'px'; dogEl.style.height = 30 * unit + 'px'; }
}
const rand = (a, b) => a + Math.random() * (b - a);

function sparkles(x, y, chars = ['✨', '⭐', '💛']) {
  for (let i = 0; i < 8; i++) {
    const s = document.createElement('div');
    s.className = 'spark'; s.textContent = chars[i % chars.length];
    s.style.left = x + 'px'; s.style.top = y + 'px';
    const ang = (i / 8) * Math.PI * 2;
    s.style.setProperty('--dx', Math.cos(ang) * 14 * unit + 'px');
    s.style.setProperty('--dy', Math.sin(ang) * 14 * unit + 'px');
    stage.appendChild(s); setTimeout(() => s.remove(), 1000);
  }
}

// ---------- Perrito en la habitación ----------
let dogEl = null, dogX = 22, walkTimer = null;
function makeRoomDog() {
  dogEl = document.createElement('div');
  dogEl.id = 'dog';
  dogEl.innerHTML = `<div class="flip"><div class="jump">${dogSVG()}</div></div>`;
  applyOutfit(dogEl, state.outfit);
  dogEl.style.left = dogX + '%';
  dogEl.addEventListener('pointerdown', (ev) => { ev.stopPropagation(); petDog(); });
  stage.appendChild(dogEl);
}
function dogTo(x, then) {
  x = Math.max(8, Math.min(92, x));
  const dist = Math.abs(x - dogX);
  if (x < dogX - .5) dogEl.classList.add('left'); else if (x > dogX + .5) dogEl.classList.remove('left');
  const ms = Math.max(150, dist * 22);
  dogEl.style.transitionDuration = ms + 'ms';
  dogEl.style.left = x + '%';
  dogX = x;
  dogEl.classList.remove('happy'); dogEl.classList.add('walk');
  clearTimeout(walkTimer);
  walkTimer = setTimeout(() => { dogEl.classList.remove('walk'); then && then(); }, ms);
}
function dogHappy() {
  dogEl.classList.remove('happy'); void dogEl.offsetWidth; dogEl.classList.add('happy');
  setTimeout(() => dogEl && dogEl.classList.remove('happy'), 1000);
}
const WOOF = ['¡Guau!', '¡Guau guau!', '¡Yupi!', '¡Hola!'];
function petDog() {
  sfx.bark(); dogHappy();
  const r = dogEl.getBoundingClientRect(), sr = stage.getBoundingClientRect();
  const b = document.createElement('div');
  b.className = 'bubble'; b.textContent = WOOF[Math.floor(Math.random() * WOOF.length)];
  b.style.left = (r.left + r.width / 2 - sr.left) + 'px'; b.style.top = (r.top - sr.top) + 'px';
  stage.appendChild(b); setTimeout(() => b.remove(), 1300);
  for (let i = 0; i < 3; i++) {
    const h = document.createElement('div');
    h.className = 'heart'; h.textContent = '💗';
    h.style.left = (r.left - sr.left + rand(.2, .7) * r.width) + 'px';
    h.style.top = (r.top - sr.top + r.height * .3) + 'px';
    h.style.animationDelay = i * .15 + 's';
    stage.appendChild(h); setTimeout(() => h.remove(), 1600);
  }
}

// ---------- Habitaciones ----------
let currentRoom = null;
function showRoom(id) {
  document.querySelectorAll('.room-btn').forEach(b => b.classList.toggle('active', b.dataset.room === id));
  currentRoom = id;
  resetIdle();
  if (id === 'armario') {
    stage.hidden = true; $('#wardrobe').hidden = false; $('#tidy').hidden = true;
    renderWardrobe(); sfx.pop();
    return;
  }
  $('#wardrobe').hidden = true; stage.hidden = false; $('#tidy').hidden = false;
  const room = ROOMS[id];
  stage.innerHTML = '';
  stage.style.setProperty('--wall', room.wall);
  stage.style.setProperty('--floor', room.floor);
  stage.classList.remove('enter'); void stage.offsetWidth; stage.classList.add('enter');

  room.deco.forEach(d => {
    const el = document.createElement('div');
    el.className = 'deco';
    if (d.r) {
      const [x, y, w, h] = d.r;
      Object.assign(el.style, { left: x + '%', bottom: y + '%', width: w + '%', height: h + '%', background: d.bg, borderRadius: d.rad || 0, border: d.b || 0 });
    } else {
      el.classList.add('emoji'); el.textContent = d.e;
      el.style.left = d.x + '%'; el.style.bottom = d.y + '%'; el.dataset.s = d.s;
    }
    stage.appendChild(el);
  });

  room.objs.forEach(o => {
    const el = document.createElement('button');
    el.className = 'obj';
    el.setAttribute('aria-label', 'objeto');
    el.innerHTML = `<span class="r"><span class="e">${o.e}</span></span>`;
    el.style.left = o.x + '%'; el.style.bottom = o.y + '%'; el.dataset.s = o.s;
    el._o = o; el._fallen = false;
    el.addEventListener('pointerdown', (ev) => { ev.stopPropagation(); hitObject(el); });
    stage.appendChild(el);
  });

  makeRoomDog();
  measure();

}

function hitObject(el) {
  audio();
  resetIdle();
  const o = el._o;
  const xNow = parseFloat(el.style.left);
  if (el._fallen) {
    // Ya está en el suelo: rebota y rueda un poquito
    sfx.boing();
    el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump');
    const nx = Math.max(4, Math.min(96, xNow + rand(-6, 6)));
    el.style.left = nx + '%';
    el._rot += rand(-120, 120);
    el.querySelector('.r').style.transform = `rotate(${el._rot}deg)`;
    dogTo(nx + (nx > dogX ? -8 : 8));
    return;
  }
  // ¡A tirarlo!
  el._fallen = true;
  const fx = Math.max(4, Math.min(96, xNow + rand(-8, 8)));
  const fy = rand(1, 9);
  el._rot = (Math.random() < .5 ? -1 : 1) * rand(80, 200);
  el.classList.remove('wiggle');
  el.style.zIndex = 4;
  el.style.left = fx + '%';
  el.style.bottom = fy + '%';
  el.querySelector('.r').style.transform = `rotate(${el._rot}deg)`;
  setTimeout(() => { sfx.crash(); el.classList.add('landed'); }, 560);
  dogTo(fx + (fx > dogX ? -10 : 10), () => sfx.bark());

  if (o.bone && !state.found.includes(o.bone)) revealBone(o);
}

function revealBone(o) {
  if (stage.querySelector(`.bone[data-id="${o.bone}"]`)) return;
  const b = document.createElement('button');
  b.className = 'bone';
  b.dataset.id = o.bone;
  b.setAttribute('aria-label', 'hueso');
  b.innerHTML = BONE_SVG;
  b.style.left = o.x + '%';
  b.style.bottom = (o.y + 1) + '%';
  b.style.width = 14 * unit + 'px'; b.style.height = 7 * unit + 'px';
  b.addEventListener('pointerdown', (ev) => { ev.stopPropagation(); collectBone(b); });
  setTimeout(() => {
    stage.appendChild(b); sfx.pop();
    const r = b.getBoundingClientRect(), sr = stage.getBoundingClientRect();
    sparkles(r.left - sr.left + r.width / 2, r.top - sr.top);
  }, 250);
}

function collectBone(b) {
  if (b._taken) return;
  b._taken = true;
  const id = b.dataset.id;
  if (!state.found.includes(id)) state.found.push(id);
  save();
  sfx.found(); dogHappy();
  dogTo(parseFloat(b.style.left) - 6);
  const idx = state.found.length - 1;
  const slot = document.querySelectorAll('#bones .slot')[idx];
  const from = b.getBoundingClientRect();
  const fly = document.createElement('div');
  fly.className = 'flybone'; fly.innerHTML = BONE_SVG;
  Object.assign(fly.style, { left: from.left + 'px', top: from.top + 'px', width: from.width + 'px', height: from.height + 'px' });
  document.body.appendChild(fly);
  b.remove();
  requestAnimationFrame(() => requestAnimationFrame(() => {
    const to = slot.getBoundingClientRect();
    Object.assign(fly.style, { left: to.left + 'px', top: to.top + 'px', width: to.width + 'px', height: to.height + 'px' });
  }));
  setTimeout(() => {
    fly.remove(); renderBones(); sfx.pop();
    if (state.found.length >= TOTAL_BONES) setTimeout(win, 600);
  }, 850);
}

function tidy() {
  audio(); sfx.boing();
  showRoom(currentRoom);
}

function renderBones() {
  const box = $('#bones');
  if (!box.children.length) {
    for (let i = 0; i < TOTAL_BONES; i++) {
      const s = document.createElement('div'); s.className = 'slot'; s.innerHTML = BONE_SVG; box.appendChild(s);
    }
  }
  [...box.children].forEach((s, i) => s.classList.toggle('got', i < state.found.length));
}

function bonesLeftIn(roomId) {
  return ROOMS[roomId].objs.filter(o => o.bone && !state.found.includes(o.bone)).length;
}


// Pista: si pasa un rato sin encontrar nada, algo se mueve.
let idleTimer = null;
function resetIdle() {
  clearTimeout(idleTimer);
  idleTimer = setTimeout(giveHint, 12000);
}
function giveHint() {
  resetIdle();
  if (state.found.length >= TOTAL_BONES || $('#game').hidden) return;
  if (currentRoom !== 'armario' && ROOMS[currentRoom]) {
    const visibleBone = stage.querySelector('.bone');
    if (visibleBone) { sparkles(visibleBone.offsetLeft, visibleBone.offsetTop); return; }
    const holders = [...stage.querySelectorAll('.obj')].filter(el => !el._fallen && el._o.bone && !state.found.includes(el._o.bone));
    if (holders.length) {
      const el = holders[Math.floor(Math.random() * holders.length)];
      el.classList.remove('wiggle'); void el.offsetWidth; el.classList.add('wiggle');
      sfx.step();
      return;
    }
  }
  // No quedan huesos aquí: la habitación con huesos llama la atención
  const next = Object.keys(ROOMS).find(r => bonesLeftIn(r) > 0);
  if (next) {
    const btn = document.querySelector(`.room-btn[data-room="${next}"]`);
    btn.classList.remove('hint'); void btn.offsetWidth; btn.classList.add('hint');
  }
}

// ---------- Armario ----------
let wardrobeTab = 'hat';
let wardrobeDogBuilt = false;
function renderWardrobe() {
  const dogBox = $('#wardrobeDog');
  if (!wardrobeDogBuilt) { dogBox.innerHTML = dogSVG(); wardrobeDogBuilt = true; }
  applyOutfit(dogBox, state.outfit);

  const tabs = $('#tabs');
  tabs.innerHTML = '';
  SLOTS.forEach(slot => {
    const t = document.createElement('button');
    t.textContent = WARDROBE[slot].icon;
    t.classList.toggle('active', slot === wardrobeTab);
    t.addEventListener('pointerdown', () => { wardrobeTab = slot; sfx.step(); renderWardrobe(); });
    tabs.appendChild(t);
  });
  const dice = document.createElement('button');
  dice.textContent = '🎲';
  dice.addEventListener('pointerdown', () => {
    SLOTS.forEach(slot => {
      const items = WARDROBE[slot].items;
      state.outfit[slot] = items[Math.floor(Math.random() * items.length)].id;
    });
    save(); sfx.boing(); wardrobeJump(); renderWardrobe();
  });
  tabs.appendChild(dice);

  const items = $('#items');
  items.innerHTML = '';
  WARDROBE[wardrobeTab].items.forEach(it => {
    const b = document.createElement('button');
    b.textContent = it.icon;
    b.classList.toggle('on', state.outfit[wardrobeTab] === it.id);
    b.addEventListener('pointerdown', () => {
      state.outfit[wardrobeTab] = it.id; save();
      sfx.pop(); if (it.id !== 'none') setTimeout(sfx.bark, 150);
      wardrobeJump(); renderWardrobe();
    });
    items.appendChild(b);
  });
}
function wardrobeJump() {
  const svg = $('#wardrobeDog svg');
  if (!svg) return;
  svg.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-8%) scale(1.04)' }, { transform: 'translateY(0)' }], { duration: 400, easing: 'ease-out' });
}

// ---------- Fin ----------
function win() {
  sfx.fanfare(); setTimeout(sfx.bark, 900);
  const w = $('#win');
  const dog = $('#winDog');
  dog.innerHTML = dogSVG(); applyOutfit(dog, state.outfit);
  w.hidden = false;
  const bits = ['🦴', '🎉', '⭐', '💖', '🎈', '🌟'];
  for (let i = 0; i < 70; i++) {
    const c = document.createElement('div');
    c.className = 'confetti';
    c.textContent = bits[i % bits.length];
    c.style.left = rand(0, 100) + 'vw';
    c.style.animationDuration = rand(2.2, 4.5) + 's';
    c.style.animationDelay = rand(0, 2) + 's';
    document.body.appendChild(c);
    setTimeout(() => c.remove(), 7000);
  }
}

// ---------- Arranque ----------
function start() {
  audio(); sfx.bark();
  const el = document.documentElement;
  if (el.requestFullscreen && !document.fullscreenElement) el.requestFullscreen().catch(() => {});
  $('#intro').hidden = true;
  $('#game').hidden = false;
  renderBones();
  showRoom('salon');
}

$('#introDog').innerHTML = dogSVG();
applyOutfit($('#introDog'), state.outfit);
$('#introDog').addEventListener('pointerdown', () => { audio(); sfx.bark(); });
$('#play').addEventListener('click', start);
$('#again').addEventListener('click', () => {
  state.found = []; save();
  $('#win').hidden = true;
  $('#bones').innerHTML = ''; renderBones();
  showRoom('salon');
});
document.querySelectorAll('.room-btn').forEach(b => b.addEventListener('pointerdown', () => { audio(); if (b.dataset.room !== currentRoom) showRoom(b.dataset.room); }));
$('#tidy').addEventListener('pointerdown', tidy);
const muteBtn = $('#mute');
muteBtn.textContent = state.muted ? '🔇' : '🔊';
muteBtn.addEventListener('pointerdown', () => {
  state.muted = !state.muted; save();
  muteBtn.textContent = state.muted ? '🔇' : '🔊';
  if (!state.muted) sfx.pop();
});
// Tocar el suelo o la pared: Bizcocho va hacia allí
stage.addEventListener('pointerdown', (ev) => {
  if (!dogEl) return;
  audio(); resetIdle();
  const r = stage.getBoundingClientRect();
  dogTo(((ev.clientX - r.left) / r.width) * 100);
});
window.addEventListener('resize', measure);
document.addEventListener('gesturestart', e => e.preventDefault());
document.addEventListener('contextmenu', e => e.preventDefault());
