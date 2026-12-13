// Subirse a los muebles: Bizcocho salta encima, anda por arriba y tira lo que se encuentra.
import * as THREE from '../vendor/three.min.js';
import { sfx } from './audio.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const TOUCH = .38; // a esta distancia choca con las cosas al andar por arriba

// x, z: por dónde puede pisar; y: altura; front: borde de delante; box: lo que se toca con el dedo [x0, y0, z0, x1, y1, z1]
const SURFACES = [
  { id: 'sofa', room: 'salon', rip: 'sofa', x: [1.1, 3.5], z: [-3.2, -2.8], y: .77, front: -2.5, box: [.6, 0, -3.7, 4, 1.4, -2.5] },
  { id: 'table', room: 'cocina', x: [-1.1, .9], z: [-.85, 0], y: 1.12, front: .25, box: [-1.3, .95, -1.05, 1.1, 1.14, .25] },
  { id: 'counter', room: 'cocina', x: [1.65, 4.35], z: [-3.6, -3.15], y: 1.3, front: -2.85, box: [1.4, 0, -3.9, 4.6, 1.32, -2.87] },
  { id: 'bed', room: 'cuarto', rip: 'bed', x: [1.15, 3.6], z: [-3.5, -2.15], y: .89, front: -1.95, box: [.7, 0, -3.75, 3.9, .95, -1.95] },
  { id: 'roof', room: 'jardin', x: [3.55, 3.65], z: [-3.2, -2.2], y: 1.76, front: -1.9, box: [2.75, 1.1, -3.5, 4.45, 1.8, -1.9] },
];

export function createClimb(ctx) {
  const { dog, nav, cxOf, roomIndex, dogRoom, things, knock, tasks, care, burst, clearErrands, onTop } = ctx;
  const list = SURFACES.map(s => {
    const ri = roomIndex[s.room], cx = cxOf(ri), b = s.box;
    return { ...s, ri, x: s.x.map(x => x + cx), box: new THREE.Box3(V(b[0] + cx, b[1], b[2]), V(b[3] + cx, b[4], b[5])) };
  });
  const pos = dog.root.position;
  let on = null;    // mueble en el que está subido
  let hop = null;   // { s, from, to, t, d }: saltando hacia arriba
  let fall = null, y = 0; // velocidad y altura al bajar

  const inside = (s) => pos.x > s.x[0] - .2 && pos.x < s.x[1] + .2 && pos.z > s.z[0] - .2 && pos.z < s.front + .05;
  const within = (s, x, z) => V(clamp(x, ...s.x), s.y, clamp(z, ...s.z));
  const onIt = (s) => things.filter(t => t.room === s.ri && t.state === 'rest' && Math.abs(t.home.pos.y - s.y) < .3
    && t.home.pos.x > s.x[0] - .4 && t.home.pos.x < s.x[1] + .4 && t.home.pos.z < s.front);

  // suelo libre delante del mueble
  function ground(s, x) {
    const p = nav.clamp(V(clamp(x, ...s.x), 0, s.front + .32), s.ri);
    while (!nav.isFree(s.ri, p.x, p.z) && p.z < 2) p.z += .1;
    return p;
  }
  // hueco sin cosas más cercano a donde se ha tocado
  function gap(s, p) {
    const goal = within(s, p.x, p.z), busy = onIt(s);
    let best = goal, bd = Infinity;
    for (let x = s.x[0]; x <= s.x[1] + .01; x += .1) for (const z of [s.z[0], (s.z[0] + s.z[1]) / 2, s.z[1]]) {
      const d = Math.hypot(x - goal.x, z - goal.z);
      if (d < bd && !busy.some(t => Math.hypot(t.home.pos.x - x, t.home.pos.z - z) < TOUCH + .06)) { bd = d; best = V(x, s.y, z); }
    }
    return best;
  }

  function hopTo(s, to) {
    hop = { s, from: pos.clone(), to, t: 0, d: .42 + s.y * .08 };
    on = null; fall = null;
    dog.faceLock = Math.atan2(to.x - pos.x, to.z - pos.z);
    sfx.boing();
  }
  function up(s, p) {
    clearErrands();
    if (on === s) { // ya está arriba: anda hasta allí
      tasks.stop(); care.interrupt();
      dog.goTo([within(s, p.x, p.z)], 3);
      sfx.step();
      return;
    }
    const to = gap(s, p);
    tasks.go(ground(s, to.x), () => hopTo(s, to));
  }
  // Para irse a otro sitio: por dónde tiene que bajar, si está subido
  function wayDown() { const s = hop ? hop.s : on; return s && ground(s, pos.x); }

  // Con el botón de salto: el mueble que tiene justo al lado
  function near() {
    if (on || hop) return null;
    return list.find(s => {
      if (s.ri !== dogRoom()) return false;
      const dx = clamp(pos.x, s.box.min.x, s.box.max.x) - pos.x, dz = clamp(pos.z, s.box.min.z, s.box.max.z) - pos.z, d = Math.hypot(dx, dz);
      if (d < .05 || d > .8) return false;
      return !dog.moving || (dx * Math.sin(dog.heading) + dz * Math.cos(dog.heading)) / d > .4; // si va corriendo, solo hacia donde va
    }) || null;
  }

  function update(dt) {
    if (hop && dog.path.length) { hop = null; dog.faceLock = null; fall = 0; y = pos.y; } // le han mandado a otro sitio
    if (hop) {
      hop.t += dt;
      const k = Math.min(1, hop.t / hop.d);
      pos.lerpVectors(hop.from, hop.to, k);
      pos.y += Math.sin(k * Math.PI) * .5;
      if (k < 1) return;
      on = hop.s; hop = null; dog.faceLock = null;
      sfx.tap(); burst(pos, 6, ['#ffffff']);
      bump();
      onTop(on);
      return;
    }
    if (on && !inside(on)) {
      const s = on;
      on = null; fall = 1.5; pos.y = y = s.y;
      if (Math.abs(pos.x - clamp(pos.x, ...s.x)) > 1 || pos.z > s.front + 1) { fall = null; pos.y = 0; } // ya no está cerca: lo han movido
    }
    if (on) { pos.y = on.y; if (dog.moving) bump(); return; }
    if (fall != null) {
      if (care.activity && ['bath', 'sleep'].includes(care.activity.type)) { fall = null; return; }
      fall -= 11 * dt; pos.y = y = Math.max(0, y + fall * dt); // care.js también la baja: manda esta
      if (!y) { fall = null; sfx.step(); }
    }
  }
  function bump() {
    onIt(on).forEach(t => { if (Math.hypot(t.home.pos.x - pos.x, t.home.pos.z - pos.z) < TOUCH) knock(t); });
  }

  // Sitio junto a una cosa del mismo mueble, para tirarla sin bajarse
  function beside(t) {
    if (!on || !onIt(on).includes(t)) return null;
    const p = t.home.pos, side = pos.x < p.x ? -1 : 1;
    const a = within(on, p.x + side * .62, p.z), b = within(on, p.x - side * .62, p.z);
    return Math.abs(a.x - p.x) > .45 ? a : b;
  }

  // Lo que hay bajo el dedo
  const top = new THREE.Plane(V(0, 1, 0), 0), hit = V(), spot = V();
  function pick(ray, ri) {
    let best = null;
    for (const s of list) {
      if (s.ri !== ri || !ray.intersectBox(s.box, hit)) continue;
      const d = hit.distanceTo(ray.origin);
      if (best && best.d < d) continue;
      top.constant = -s.y;
      const p = (ray.intersectPlane(top, spot) ? spot : hit).clone();
      best = { d, at: hit.clone(), s, tap: () => up(s, p) };
    }
    return best;
  }

  return {
    update, pick, wayDown, near, beside, jumpOn: (s) => hopTo(s, gap(s, pos)),
    within: (p) => within(on, p.x, p.z),
    busy: () => !!hop, get on() { return on; },
  };
}
