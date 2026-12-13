// Misiones: cuatro a la vez, una por almohadilla de la huella. Se leen en voz alta y,
// al tocar el aviso, la cámara lleva hasta el sitio.
import { sfx, say } from './audio.js';

// on: suceso que la cumple; arg: detalle del suceso; n: cuántas veces; kinds: cosas que hacen falta
const M = {
  hat: { icon: '🎩', text: 'Ponle un sombrero a Bizcocho', on: 'wear', arg: 'hat', room: 'armario' },
  glasses: { icon: '🕶️', text: 'Ponle unas gafas', on: 'wear', arg: 'glasses', room: 'armario' },
  knock: { icon: '🏺', text: 'Tira cinco cosas al suelo', on: 'knock', n: 5 },
  smash: { icon: '💥', text: 'Rompe tres cosas', on: 'break', n: 3 },
  cushion: { icon: 'cushion', text: 'Destroza un cojín', on: 'break', arg: 'cushion', kinds: 'cushion', room: 'salon' },
  plant: { icon: '🌱', text: 'Vuelca la planta', on: 'break', arg: 'plant', kinds: 'plant', room: 'salon' },
  cake: { icon: '🎂', text: 'Cómete la tarta', on: 'break', arg: 'cake', kinds: 'cake', room: 'cocina' },
  paper: { icon: '🧻', text: 'Desenrolla el papel del baño', on: 'break', arg: 'paper', kinds: 'paper', room: 'bano' },
  sofa: { icon: '🛋️', text: 'Muerde el sofá', on: 'rip', arg: 'sofa', spot: 'sofa', room: 'salon' },
  food: { icon: '🍖', text: 'Dale de comer', on: 'eat', arg: 'food', spot: 'food', room: 'cocina' },
  water: { icon: '💧', text: 'Dale agua', on: 'eat', arg: 'water', spot: 'water', room: 'cocina' },
  bath: { icon: '🛁', text: 'Dale un baño con espuma', on: 'bath', spot: 'tub', room: 'bano' },
  pee: { icon: '💦', text: 'Llévale a hacer pipí', on: 'pee', spot: 'pad', room: 'bano' },
  sleep: { icon: '💤', text: 'Acuesta a Bizcocho en su camita', on: 'sleep', spot: 'bed', room: 'cuarto' },
  ball: { icon: '🎾', text: 'Lánzale la pelota', on: 'ball', button: '#ball' },
  pet: { icon: '🤗', text: 'Acaricia a Bizcocho tres veces', on: 'pet', n: 3, spot: 'dog' },
};
const SETS = [
  ['cushion', 'food', 'hat', 'knock'],
  ['ball', 'cake', 'bath', 'sofa'],
  ['paper', 'sleep', 'glasses', 'pet'],
  ['plant', 'water', 'pee', 'smash'],
];
export const DEFAULT_MISSIONS = { set: 0, got: [0, 0, 0, 0] };

export function createMissions({ state, save, things, restore, showRoom, getRoom, getMode, openTab, spot, pointAt, mischief, care, celebrate }) {
  const S = state.missions;
  const banner = document.querySelector('#mission'), toes = [...document.querySelectorAll('#paw .toe')];
  const list = () => SETS[S.set % SETS.length].map(k => M[k]);
  const need = (m) => m.n || 1;
  const isDone = (i) => S.got[i] >= need(list()[i]);
  const currentIndex = () => [0, 1, 2, 3].find(i => !isDone(i));
  let introT = 1.5;   // espera antes de anunciar la siguiente
  let pointT = 0;     // espera a llegar a la habitación antes de señalar
  let started = false;

  function render() {
    toes.forEach((t, i) => t.classList.toggle('done', isDone(i)));
    const i = currentIndex(), m = i == null ? null : list()[i];
    banner.hidden = !m || introT > 0;
    if (!m) return;
    const ic = banner.querySelector('.icon'), drawn = m.icon === 'cushion'; // no hay emoji de cojín
    ic.textContent = drawn ? '' : m.icon; ic.classList.toggle('cushion', drawn);
    banner.querySelector('.text').textContent = m.text;
    banner.querySelector('.count').textContent = need(m) > 1 ? `${S.got[i]}/${need(m)}` : '';
  }

  // Que siempre se pueda cumplir: repara lo que ya esté roto
  function prepare(m) {
    if (m.kinds) {
      const all = things.filter(t => t.def.k === m.kinds);
      if (!all.some(t => t.state === 'rest' || t.state === 'down' || t.state === 'fly')) restore(all[0]);
    }
    if (m.on === 'knock' || m === M.smash) {
      const usable = (t) => t.state === 'rest' || (m === M.smash && t.state === 'down');
      const spare = things.filter(t => !usable(t) && t.room < 4);
      for (let have = things.filter(t => t.room < 4 && usable(t)).length; have < need(m) + 3 && spare.length; have++) restore(spare.pop());
    }
    if (m.on === 'rip') mischief.mend();
    if (m.on === 'pee') state.needs.pee = Math.max(state.needs.pee, .6);
  }

  function emit(on, arg) {
    const l = list();
    let hit = false;
    l.forEach((m, i) => {
      if (isDone(i) || m.on !== on || (m.arg && m.arg !== arg)) return;
      const was = currentIndex();
      S.got[i]++; hit = true;
      if (!isDone(i)) return;
      sfx.praise();
      toes[i].classList.remove('pop'); void toes[i].getBoundingClientRect(); toes[i].classList.add('pop');
      if (currentIndex() == null) {
        celebrate();
        say('¡Muy bien! ¡Todas las misiones!');
        introT = 5;
      } else if (was === i) { say('¡Muy bien!'); introT = 2; }
    });
    if (hit) { save(); render(); }
  }

  function target(m) {
    if (m.kinds) {
      const t = things.find(t => t.def.k === m.kinds && t.room === getRoom() && t.g.visible) || things.find(t => t.def.k === m.kinds && t.g.visible);
      return t && t.g.position;
    }
    if (m.spot) return spot(m.spot);
    if (m.on === 'knock') { const t = things.find(t => t.room === getRoom() && t.state === 'rest'); return t && t.g.position; }
    if (m === M.smash) { const t = things.find(t => t.room === getRoom() && t.state === 'down'); return t && t.g.position; }
    return null;
  }

  // Tocar el aviso: lo repite y lleva hasta allí
  function guide() {
    const i = currentIndex();
    if (i == null) return;
    const m = list()[i];
    say(m.text);
    if (mischief.momHere() || (care.activity && care.activity.type === 'pee')) return;
    prepare(m);
    if (m.on === 'wear') { openTab(m.arg); return; }
    if (m.room && (getRoom() !== m.room || getMode() !== 'room')) showRoom(m.room);
    else if (getMode() !== 'room') showRoom('salon');
    if (m.button) { const b = document.querySelector(m.button); b.classList.remove('hint'); void b.offsetWidth; b.classList.add('hint'); }
    pointT = .8;
  }
  banner.addEventListener('click', guide);

  function update(dt) {
    if (!started || (getMode() !== 'room' && getMode() !== 'wardrobe') || mischief.momHere()) return;
    if (pointT > 0 && (pointT -= dt) <= 0) {
      const i = currentIndex(), p = i != null && getMode() === 'room' && target(list()[i]);
      if (p) pointAt(p);
    }
    if (introT <= 0) return;
    introT -= dt;
    if (introT > 0) return;
    if (currentIndex() == null) { S.set = (S.set + 1) % SETS.length; S.got = [0, 0, 0, 0]; save(); }
    const m = list()[currentIndex()];
    prepare(m);
    render();
    banner.classList.remove('enter'); void banner.offsetWidth; banner.classList.add('enter');
    say(m.text);
  }

  render();
  return { emit, update, render, start() { started = true; introT = 1.5; render(); } };
}
