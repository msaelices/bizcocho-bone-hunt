// Insignias: Kiko, el loro, pide trastadas y da una medalla por cada una.
// Cualquier trastada de la lista vale aunque no sea la que pide ahora. En el álbum, las que
// faltan salen en sombra: al tocar una, Kiko la pide y enseña dónde es.
import { sfx, say } from './audio.js';

// on: suceso que la cumple; arg: detalle(s) del suceso; n: cuántas veces; room: dónde; spot: qué señalar
const M = [
  { id: 'cushion', icon: 'cushion', c: '#ff6fa3', text: '¡Destroza un cojín!', on: 'break', arg: ['cushion'], room: 'salon' },
  { id: 'knock', icon: '🧸', c: '#3d8bfd', text: '¡Tira cinco cosas al suelo!', on: 'knock', n: 5 },
  { id: 'cake', icon: '🎂', c: '#9b5de5', text: '¡Cómete la tarta!', on: 'break', arg: ['cake'], room: 'cocina' },
  { id: 'glass', icon: '🎳', c: '#2bb5c0', text: '¡Coge la bola y rompe la puerta de cristal!', on: 'glass', spot: 'glass', room: 'salon' },
  { id: 'dig', icon: '🕳️', c: '#a8703f', text: '¡Cava un agujero en el jardín!', on: 'dig', spot: 'dig', room: 'jardin' },
  { id: 'sofa', icon: '🛋️', c: '#35b88f', text: '¡Muerde el sofá!', on: 'rip', arg: ['sofa'], spot: 'sofa', room: 'salon' },
  { id: 'paper', icon: '🧻', c: '#2bb5c0', text: '¡Desenrolla el papel del baño!', on: 'break', arg: ['paper'], room: 'bano' },
  { id: 'balloon', icon: '🎈', c: '#ffb020', text: '¡Explota el globo!', on: 'pop', arg: ['balloon'], room: 'salon' },
  { id: 'gnome', icon: 'gnome', c: '#35b88f', text: '¡Rompe un gnomo del jardín!', on: 'break', arg: ['gnome'], room: 'jardin' },
  { id: 'plant', icon: '🪴', c: '#ff8a5c', text: '¡Rompe la maceta!', on: 'break', arg: ['plant'], room: 'salon' },
  { id: 'pee', icon: '💦', c: '#7a5cff', text: '¡Hazte pipí en la alfombra!', on: 'puddle', spot: 'rug', room: 'salon' },
  { id: 'book', icon: '📚', c: '#e5484d', text: '¡Rompe un libro!', on: 'break', arg: ['books', 'openbook'], room: 'salon' },
  { id: 'bed', icon: '🛏️', c: '#3d8bfd', text: '¡Muerde la cama de mamá!', on: 'rip', arg: ['bed'], spot: 'bigbed', room: 'cuarto' },
  { id: 'vase', icon: '🏺', c: '#35b88f', text: '¡Haz añicos el jarrón!', on: 'break', arg: ['vase'], room: 'salon' },
  { id: 'flowers', icon: '🌷', c: '#7a5cff', text: '¡Arranca las flores!', on: 'knock', arg: ['flowers'], n: 3, room: 'jardin' },
  { id: 'hat', icon: '🎩', c: '#ff6fa3', text: '¡Disfrázate con un sombrero, que no te reconozcan!', on: 'wear', arg: ['hat'] },
  { id: 'pan', icon: '🍳', c: '#ffb020', text: '¡Haz ruido! ¡Tira la sartén!', on: 'knock', arg: ['pan'], room: 'cocina' },
  { id: 'plush', icon: '🦄', c: '#9b5de5', text: '¡Destroza el unicornio!', on: 'break', arg: ['unicorn'], room: 'cuarto' },
  { id: 'mud', icon: '🐾', c: '#a8703f', text: '¡Corre y deja huellas de barro!', on: 'mud', n: 8 },
  { id: 'caught', icon: '😱', c: '#e5484d', text: '¡Haz un desastre y que te pille mamá!', on: 'caught' },
  // las nuevas van al final: lo guardado en la tablet depende del orden
  { id: 'piano', icon: '🎹', c: '#7a5cff', text: '¡Toca el piano con las patas!', on: 'piano', spot: 'piano', room: 'cuarto' },
  { id: 'fridge', icon: '🧀', c: '#3d8bfd', text: '¡Asalta la nevera!', on: 'fridge', spot: 'fridge', room: 'cocina' },
  { id: 'washer', icon: '🫧', c: '#ff6fa3', text: '¡Pon la lavadora y llena la cocina de espuma!', on: 'washer', spot: 'washer', room: 'cocina' },
  { id: 'birds', icon: '🐦', c: '#ffb020', text: '¡Asusta a los pájaros del jardín!', on: 'birds', spot: 'birds', room: 'jardin' },
  { id: 'robot', icon: '🤖', c: '#35b88f', text: '¡Súbete a la aspiradora!', on: 'robot', spot: 'robot', room: 'salon' },
  { id: 'pit', icon: '🔴', c: '#ff8a5c', text: '¡Tírate a la piscina de bolas!', on: 'pit', spot: 'pit', room: 'juegos' },
  { id: 'tower', icon: '🧱', c: '#7a5cff', text: '¡Derriba la torre de bloques!', on: 'knock', arg: ['tower'], room: 'juegos' },
  { id: 'tv', icon: '📺', c: '#3d8bfd', text: '¡Rompe la tele!', on: 'break', arg: ['tv'], room: 'salon' },
];
const CHEERS = ['¡Ja, ja, ja! ¡Qué travieso!', '¡Menudo lío! ¡Me encanta!', '¡Toma insignia, granuja!', '¡Así se hace, Bizcocho!', '¡Qué desastre más bonito!'];
const zeros = () => M.map(() => 0);
const isCount = (a) => Array.isArray(a) && a.length <= M.length && a.every(n => Number.isInteger(n) && n >= 0);
const pad = (a) => M.map((m, i) => a[i] || 0); // una partida de antes puede tener menos insignias
export const validBadges = (b) => b && isCount(b.times) && isCount(b.part) && M[b.now]
  ? { times: pad(b.times), part: pad(b.part), now: b.now } : { times: zeros(), part: zeros(), now: 0 }; // times: veces ganada; part: a medias; now: la que pide

// Lo que suelta Kiko porque sí, sin pedir nada concreto
const NAUGHTY = ['¡Pórtate mal!', '¡Venga, pórtate mal!', '¡Haz una trastada!', '¡Sé travieso!', '¡Lía una buena!', '¡Más trastadas, más trastadas!', '¡Ponlo todo patas arriba!', '¡Mamá no está! ¡Aprovecha!', '¡Pórtate muy, muy mal!', '¡Qué aburrido! ¡Rompe algo!'];
const pause = () => 16 + Math.random() * 12;

export function createBadges({ state, save, things, restore, showRoom, getRoom, getMode, openTab, garden, toys, spot, floorAhead, pointAt, focus, mischief, care, parrot, celebrate }) {
  const S = state.badges;
  const $ = (s) => document.querySelector(s);
  const banner = $('#mission'), toes = [...document.querySelectorAll('#paw .toe')];
  const button = $('#badges'), album = $('#album'), card = $('#newbadge');
  const need = (m) => m.n || 1;
  const round = () => Math.min(...S.times);      // al ganarlas todas, se pueden volver a ganar
  const isOpen = (i) => S.times[i] === round();
  const nextOpen = () => M.findIndex((m, i) => isOpen(i));
  if (!isOpen(S.now)) S.now = nextOpen();       // partida de antes de que hubiera insignias nuevas
  const total = () => S.times.reduce((a, b) => a + b, 0);
  const won = [];         // recién ganadas, a la espera de enseñarlas
  let seen = total();     // las que ya se han enseñado
  let cardT = 0, askT = 0, pointT = 0, party = false, started = false, greeted = false;
  let chatT = pause(), naughty = null, naughtyT = 0; // cuánto falta para soltar otra, y la que está diciendo

  function talk(text) {
    chatT = pause();
    say(text, { pitch: 1.9, rate: 1.12 });
    const sec = .6 + text.length * .07;
    parrot.talk(sec);
    banner.classList.add('talk'); clearTimeout(talk.t);
    talk.t = setTimeout(() => banner.classList.remove('talk'), sec * 1000);
  }
  function drawIcon(el, m) { const drawn = ['cushion', 'gnome'].includes(m.icon); el.textContent = drawn ? '' : m.icon; ['cushion', 'gnome'].forEach(k => el.classList.toggle(k, m.icon === k)); } // no hay emoji de cojín ni de gnomo
  function drawMedal(el, m) { el.style.setProperty('--c', m.c); drawIcon(el.querySelector('i'), m); }

  function render() {
    const lit = party ? 4 : seen % 4, m = M[S.now];
    toes.forEach((t, i) => t.classList.toggle('done', i < lit));
    button.querySelector('b').textContent = seen;
    banner.hidden = askT > 0 || cardT > 0 || won.length > 0;
    drawIcon(banner.querySelector('.icon'), naughty ? { icon: '😈' } : m);
    banner.querySelector('.text').textContent = naughty || m.text;
    banner.querySelector('.count').textContent = !naughty && need(m) > 1 ? `${S.part[S.now]}/${need(m)}` : '';
  }

  // Que siempre se pueda cumplir: repara lo que ya esté roto
  function prepare(m) {
    if (m.on === 'break' || m.on === 'pop' || m.id === 'pan' || m.id === 'tower') {
      const all = things.filter(t => m.arg.includes(t.def.k));
      const ok = m.on === 'break' ? ['rest', 'down', 'fly'] : ['rest'];
      if (!all.some(t => t.roomId !== 'armario' && ok.includes(t.state))) restore(all[0]);
    }
    if (m.id === 'flowers') {
      const all = things.filter(t => m.arg.includes(t.def.k)), left = need(m) - S.part[M.indexOf(m)];
      for (const t of all) if (all.filter(x => x.state === 'rest').length < left && t.state !== 'rest') restore(t);
    }
    if (m.on === 'glass') garden.mend();
    if (m.on === 'dig') garden.refill();
    toys.ready(m.id);
    if (m.id === 'knock') {
      const spare = things.filter(t => t.state !== 'rest' && t.room < 4);
      for (let have = things.filter(t => t.room < 4 && t.state === 'rest').length; have < need(m) + 3 && spare.length; have++) restore(spare.pop());
    }
    if (m.on === 'rip') mischief.mend();
    if (m.on === 'mud') state.needs.dirt = Math.max(state.needs.dirt, .8);
  }

  function emit(on, arg) {
    let hit = false;
    M.forEach((m, i) => {
      if (m.on !== on || (m.arg && !m.arg.includes(arg)) || !isOpen(i) || won.includes(i)) return;
      hit = true;
      if (++S.part[i] >= need(m)) won.push(i);
    });
    if (!hit) return;
    won.forEach(i => { if (S.part[i]) { S.part[i] = 0; S.times[i]++; } });
    save(); render();
  }

  // ---------- Nueva insignia ----------
  function award(i) {
    cardT = 2.8;
    seen++;
    party = seen % 4 === 0;
    closeAlbum();
    drawMedal(card.querySelector('.medal'), M[i]);
    card.className = ''; card.hidden = false;
    sfx.praise(); sfx.squawk();
    parrot.dance(2.6);
    talk(seen % M.length === 0 ? '¡Todas las insignias! ¡Eres el perrito más travieso del mundo!' : CHEERS[Math.floor(Math.random() * CHEERS.length)]);
    render();
    if (party) celebrate();
    const toe = toes[(seen - 1) % 4];
    toe.classList.remove('pop'); void toe.getBoundingClientRect(); toe.classList.add('pop');
  }
  function stepCard(dt) {
    const before = cardT;
    cardT -= dt;
    if (before > .6 && cardT <= .6) { // la medalla vuela al álbum
      const a = card.querySelector('.medal').getBoundingClientRect(), b = button.getBoundingClientRect();
      card.style.setProperty('--dx', b.left + b.width / 2 - a.left - a.width / 2 + 'px');
      card.style.setProperty('--dy', b.top + b.height / 2 - a.top - a.height / 2 + 'px');
      card.className = 'fly';
    }
    if (cardT > 0) return;
    card.hidden = true;
    button.classList.remove('pop'); void button.offsetWidth; button.classList.add('pop');
    sfx.pop();
    if (won.length) return;
    if (!isOpen(S.now)) { S.now = nextOpen(); save(); askT = party ? 2.5 : 1; }
    else if (party) askT = 2.5;
    render();
  }

  // ---------- Kiko pide ----------
  const other = (last) => { const l = NAUGHTY.filter(t => t !== last); return l[Math.floor(Math.random() * l.length)]; };
  let lastSaid = null;
  function chatter() {
    naughty = lastSaid = other(lastSaid); naughtyT = 3.5;
    render(); sfx.squawk(); talk(naughty);
  }
  function hush() { naughty = null; naughtyT = 0; }
  function ask() {
    const m = M[S.now];
    askT = 0; party = false; hush();
    prepare(m);
    render();
    banner.classList.remove('enter'); void banner.offsetWidth; banner.classList.add('enter');
    sfx.squawk();
    talk(`${greeted ? other(null) : NAUGHTY[0]} ${m.text}`);
    if (!greeted && getMode() === 'room') focus(parrot.center(), 2.4); // la primera vez, que se vea quién habla
    greeted = true;
  }

  function target(m) {
    if (m.room === 'jardin' && !garden.isOpen()) return spot('glass');
    if (m.spot) return spot(m.spot);
    if (m.on === 'mud') return floorAhead();
    const here = (t) => t.roomId === getRoom() && t.g.visible && (m.on === 'break' || t.state === 'rest');
    const t = m.arg ? things.find(t => m.arg.includes(t.def.k) && here(t)) : things.find(t => t.state === 'rest' && here(t));
    if (!t) return null;
    const p = t.g.position.clone(); // la manita, justo encima
    if (t.state === 'rest') p.add(t.centerOff);
    p.y += .6;
    return p;
  }

  // Tocar el bocadillo, al loro o una medalla que falta: lo repite y lleva hasta allí
  function guide() {
    if (banner.hidden) return;
    hush(); render();
    const m = M[S.now];
    const locked = m.room === 'jardin' && !garden.isOpen();
    sfx.squawk(); talk(locked ? '¡Primero coge la bola y rompe la puerta de cristal!' : m.text);
    if (mischief.momHere() || (care.activity && care.activity.type === 'pee')) return;
    if (locked) { showRoom('salon'); pointT = .8; return; }
    prepare(m);
    if (m.on === 'wear') { openTab('hat'); return; }
    if (m.on === 'caught' && mischief.messScore() >= 4) { // ya hay desastre: solo falta mamá
      const car = $('#momtrack'); car.classList.remove('hint'); void car.offsetWidth; car.classList.add('hint');
      return;
    }
    if (m.room && (getRoom() !== m.room || getMode() !== 'room')) showRoom(m.room);
    else if (getMode() !== 'room') showRoom('salon');
    pointT = .8;
  }
  banner.addEventListener('click', guide);
  const wants = (on, arg) => !banner.hidden && M[S.now].on === on && (!M[S.now].arg || M[S.now].arg.includes(arg));

  // ---------- Álbum ----------
  const cells = M.map((m, i) => {
    const b = document.createElement('button');
    b.innerHTML = '<span class="medal"><i></i></span><b></b>';
    b.setAttribute('aria-label', m.text);
    drawMedal(b.querySelector('.medal'), m);
    b.addEventListener('click', () => {
      if (!isOpen(i) || banner.hidden) { sfx.pop(); b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); return; }
      S.now = i; save(); render();
      closeAlbum(); guide();
    });
    album.querySelector('.grid').append(b);
    return b;
  });
  function openAlbum() {
    cells.forEach((b, i) => {
      b.classList.toggle('got', S.times[i] > 0);
      b.classList.toggle('now', i === S.now && isOpen(i));
      b.querySelector('b').textContent = S.times[i] > 1 ? '×' + S.times[i] : '';
    });
    album.hidden = false; sfx.pop();
  }
  function closeAlbum() { album.hidden = true; }
  button.addEventListener('click', () => { if (!mischief.momHere()) album.hidden ? openAlbum() : closeAlbum(); });
  album.addEventListener('click', (ev) => { if (ev.target === album || ev.target.closest('.close')) closeAlbum(); });

  function update(dt) {
    if (!started || (getMode() !== 'room' && getMode() !== 'wardrobe') || mischief.momHere()) { closeAlbum(); return; }
    if (cardT > 0) { stepCard(dt); return; }
    if (won.length) { award(won.shift()); return; }
    if (pointT > 0 && (pointT -= dt) <= 0 && getMode() === 'room') { const p = target(M[S.now]); if (p) pointAt(p, 7); } // da tiempo a tocarlo
    if (askT > 0 && (askT -= dt) <= 0) ask();
    if (naughtyT > 0 && (naughtyT -= dt) <= 0) { hush(); render(); } // vuelve a enseñar lo que pide
    if (banner.hidden || !album.hidden || care.activity && care.activity.type === 'sleep') return; // sin despertar a Bizcocho
    if ((chatT -= dt) <= 0) chatter();
  }

  // Lo que se puede tocar solo mientras Kiko lo pide
  function pickables(room) {
    const list = room === getRoom() ? [{ c: parrot.center(), r: .55, bias: .5, tap: guide }] : [];
    if (M[S.now].id === 'pee' && !banner.hidden && room === 'salon') list.push({ c: spot('rug'), r: .9, bias: -1, tap: () => care.peeAt(spot('rug')) });
    return list;
  }

  askT = 1.5;
  render();
  return { wants, emit, update, pickables, talk, start() { started = true; askT = 1.5; render(); } };
}
