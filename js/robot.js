// La aspiradora robot: limpia sola por la casa, se traga la pelusa y las migas, y Bizcocho se puede subir a dar una vuelta.
import * as THREE from '../vendor/three.min.js';
import { mat, mesh, G, shiny } from './models.js';
import { contact } from './surfaces.js';
import { PASS } from './house.js';
import { sfx } from './audio.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const rand = (a, b) => a + Math.random() * (b - a);
const R = .34, TOP = .2, RIDE = 13, DOCK = [4.62, -3.5];
const angle = (a) => Math.atan2(Math.sin(a), Math.cos(a));

function makeRobot() {
  const g = new THREE.Group(), white = shiny('#f7f9fb'), dark = mat('#2b3044', { roughness: .35 });
  const light = new THREE.MeshBasicMaterial({ color: '#5df0c0' });
  g.add(mesh(G.cyl(R, R, .1, 40), dark, 0, .075, 0), mesh(G.cyl(R - .03, R, .06, 40), white, 0, .15, 0), mesh(G.cyl(.11, .12, .05, 28), dark, 0, .2, -.06));
  const ring = new THREE.Mesh(G.torus(.135, .012), light); ring.rotation.x = Math.PI / 2; ring.position.set(0, .185, -.06); g.add(ring);
  // ojitos en el parachoques
  const eyes = [-.1, .1].map(x => { const e = new THREE.Mesh(G.sphere(.032, 14, 10), light); e.position.set(x, .105, R - .012); e.scale.z = .5; g.add(e); return e; });
  const brush = new THREE.Group(); brush.position.set(.25, .03, .2); g.add(brush);
  for (let i = 0; i < 5; i++) { const b = mesh(G.box(.02, .012, .16, .004), mat('#f2a65a'), 0, 0, .08); const h = new THREE.Group(); h.rotation.y = i / 5 * Math.PI * 2; h.add(b); brush.add(h); }
  g.add(contact(R * 1.5, R * 1.5, .5));
  return { g, eyes, brush, light };
}
function makeDock() {
  const g = new THREE.Group(), w = shiny('#f7f9fb');
  g.add(mesh(G.box(.62, .5, .14, .05), w, 0, .25, -.36), mesh(G.box(.66, .03, .6, .014), mat('#2b3044', { roughness: .5 }), 0, .015, -.05), mesh(G.box(.2, .03, .02, .008), new THREE.MeshBasicMaterial({ color: '#5df0c0' }), 0, .38, -.285));
  return g;
}

export function createRobot({ scene, dog, cxOf, nav, HOUSE, roomAt, dogRoom, legs, tasks, care, mischief, burst, emojis, hearts, emit }) {
  const { go, sit, atEnd, stop } = tasks;
  const bot = makeRobot(), dock = makeDock(), p = bot.g.position;
  const home = V(cxOf(0) + DOCK[0], 0, DOCK[1]);
  dock.position.copy(home); scene.add(dock, bot.g); p.copy(home);
  let path = [], yaw = 0, riding = 0, waiting = false, hungry = false, pause = 3, plan = 0, beep = 0, belly = 0, t = 0, cool = 0;
  const here = () => roomAt(p.x);

  function route(target, ri) { const a = here(); path = legs(p.clone(), a, ri, target); }
  // adónde va: a lo más sucio de la habitación de Bizcocho o a cualquier rincón
  const dirty = (ri) => mischief.dirtAt(ri).filter(q => nav.isFree(ri, q.x, q.z)); // debajo del sofá no cabe
  function choose() {
    const dr = dogRoom(), a = here(), ri = riding || dirty(a).length ? a : dr < HOUSE && Math.random() < .75 ? dr : Math.max(0, Math.min(HOUSE - 1, a + (Math.random() < .5 ? -1 : 1)));
    const dirt = riding ? [] : dirty(ri);
    hungry = dirt.length > 0;
    if (hungry) { const from = a === ri ? p : V(cxOf(ri), 0, PASS); const q = dirt.reduce((m, d) => Math.hypot(d.x - from.x, d.z - from.z) < Math.hypot(m.x - from.x, m.z - from.z) ? d : m); route(V(q.x, 0, q.z), ri); return; }
    for (let i = 0; i < 12; i++) {
      const q = V(cxOf(ri) + rand(-6, 6), 0, rand(-3, 4.2));
      if (nav.isFree(ri, q.x, q.z) && (riding ? q.distanceTo(p) > 3 : Math.hypot(q.x - dog.root.position.x, q.z - dog.root.position.z) > 1.2)) { route(q, ri); return; }
    }
  }
  function ride() {
    if (riding) { stop(); return; }
    path = []; waiting = true; pause = 6; // se queda quieta esperándole
    const side = dog.root.position.x < p.x ? -1 : 1;
    go(V(p.x + side * .55, 0, p.z + .15), () => {
      waiting = false; dog.jump(); sfx.boing(); sit(p.clone().setY(TOP));
      riding = .001; pause = .45; dog.setPose('sit', RIDE + 1);
      atEnd(() => { riding = 0; pause = 2; path = []; dog.setPose('stand'); if (dog.root.position.y < .5) dog.root.position.y = 0; });
      emit('robot'); emojis(p.clone().add(V(0, 1.2, 0)), '🎶', 2); sfx.chirp();
    });
  }

  function update(dt) {
    t += dt; beep -= dt; cool -= dt;
    const dp = dog.root.position;
    bot.eyes.forEach(e => { e.scale.y = (t % 3.7) < .13 ? .12 : 1; });
    if (riding) {
      riding += dt;
      if (riding > RIDE) { stop(); dog.happy(1.4); hearts(dp.clone().add(V(0, 1, 0))); sfx.bark(); care.interrupt(); }
      else if (riding % 3 < dt) emojis(p.clone().add(V(0, 1.2, 0)), '🎶', 1);
    }
    if (mischief.momHere()) { path = []; pause = 1; }
    if ((pause -= dt) <= 0) {
      waiting = false;
      if (!path.length && (plan -= dt) <= 0) { plan = .3; choose(); }
      if (path.length) {
        const q = path[0], dx = q.x - p.x, dz = q.z - p.z, l = Math.hypot(dx, dz), want = Math.atan2(dx, dz), off = angle(want - yaw);
        yaw += Math.max(-dt * (riding ? 5 : 3.4), Math.min(dt * (riding ? 5 : 3.4), off));
        const far = here() !== dogRoom() && !riding, v = (riding ? 2.3 : far || hungry ? 1.9 : 1) * Math.max(0, 1 - Math.abs(off) / .9);
        if (l < .12) path.shift(); else { p.x += dx / l * Math.min(l, v * dt); p.z += dz / l * Math.min(l, v * dt); }
        bot.brush.rotation.y += dt * 11;
        // choca con Bizcocho: pita, y se va por otro lado
        if (!riding && cool <= 0 && dp.y < .3 && Math.hypot(dp.x - p.x, dp.z - p.z) < .58 && Math.abs(angle(Math.atan2(dp.x - p.x, dp.z - p.z) - yaw)) < 1) {
          cool = 3; pause = .6; sfx.squeak(); bot.light.color.set('#ffb347');
          const a = Math.atan2(p.x - dp.x, p.z - dp.z) + rand(-.7, .7), ri = here(), b = nav.clamp(V(p.x + Math.sin(a) * 2.2, 0, p.z + Math.cos(a) * 2.2), ri);
          path = nav.route(ri, p.clone(), b);
        }
      }
    }
    if (cool < 2) bot.light.color.set('#5df0c0');
    // traga lo que pilla
    const n = mischief.vacuum(p, R + .06);
    if (n) { belly += n; if (beep <= 0) { beep = .18; sfx.bubble(); } if (belly > 60) { belly = 0; burst(p.clone().add(V(0, .3, 0)), 10); sfx.chirp(); } }
    care.mop(p, R + .25);
    bot.g.rotation.y = yaw; p.y = 0;
    bot.g.children[1].position.y = .15 + (path.length && pause <= 0 ? Math.sin(t * 38) * .002 : 0);
    if (riding && riding > .3) { dp.set(p.x, TOP, p.z); sit(dp.clone()); dog.faceLock = yaw; }
  }

  return {
    update, spot: () => p.clone().add(V(0, 1, 0)),
    pickables: (ri) => here() === ri ? [{ c: p.clone().add(V(0, .16, 0)), r: .42, bias: 1.2, tap: ride }] : [],
    // viene a la habitación donde Kiko la está enseñando, y espera
    come: (ri) => { if (riding) return; if (here() !== ri && ri < HOUSE) { const side = Math.sign(cxOf(here()) - cxOf(ri)) || 1; p.set(cxOf(ri) + side * 5.6, 0, PASS); } path = []; pause = 8; },
    get riding() { return riding > 0; }, get waiting() { return waiting; }, position: p,
  };
}
