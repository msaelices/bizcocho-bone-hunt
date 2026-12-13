// Cosas de la casa que funcionan: piano, nevera, lavadora, lavabo, váter, cama elástica, aspersor, pájaros y caseta.
import * as THREE from '../vendor/three.min.js';
import { LIM_X } from './house.js';
import { mat, mesh, G } from './models.js';
import { sfx } from './audio.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const rand = (a, b) => a + Math.random() * (b - a);
const TUNE = [0, 0, 4, 4, 5, 5, 4, 3, 3, 2, 2, 1, 1, 0];   // Estrellita
const SCALE = [523, 587, 659, 698, 784, 880, 988];
const KEY_COLORS = ['#ff5f7e', '#ffa63d', '#ffd23f', '#66d17a', '#35b8c9', '#4c8dff', '#a06bff'];

// Muchas bolitas iguales (espuma, gotas)
function pool(scene, n, r, material) {
  const m = new THREE.InstancedMesh(new THREE.SphereGeometry(r, 12, 8), material, n), d = new THREE.Object3D(), items = [];
  m.count = 0; m.frustumCulled = false; scene.add(m);
  return {
    items,
    add(p, v, s, life) { if (items.length < n) items.push({ p, v, s, life, t: 0, k: 0 }); },
    step(dt, f) {
      for (let i = items.length - 1; i >= 0; i--) { const b = items[i]; b.t += dt; if (f(b) === false) items.splice(i, 1); }
      m.count = items.length;
      items.forEach((b, i) => { d.position.copy(b.p); d.scale.setScalar(Math.max(.001, b.k)); d.updateMatrix(); m.setMatrixAt(i, d.matrix); });
      m.instanceMatrix.needsUpdate = true;
    },
  };
}

function makePiano() {
  const g = new THREE.Group(), wood = mat('#8e5bd0', { physical: true, roughness: .25, clearcoat: 1 });
  g.add(mesh(G.box(2, 1.3, .5, .05), wood, 0, .65, -.15), mesh(G.box(2, .14, .5, .04), wood, 0, .72, .3), mesh(G.box(2.1, .08, .6, .03), wood, 0, 1.32, -.13));
  [-.9, .9].forEach(x => g.add(mesh(G.box(.12, .68, .12, .03), wood, x, .34, .46)));
  const keys = KEY_COLORS.map((c, i) => { const k = mesh(G.box(.25, .07, .4, .02), mat(c, { roughness: .3 }), -.81 + i * .27, .82, .32); g.add(k); return k; });
  return { g, keys };
}

function makeTrampoline() {
  const g = new THREE.Group(), leg = mat('#cfd6dd', { metalness: .8, roughness: .3 });
  const bed = mesh(G.cyl(.78, .78, .04, 40), mat('#2b3a55', { roughness: .6 }), 0, .36, 0);
  const ring = mesh(G.torus(.82, .09), mat('#ff6fa3', { roughness: .5 }), 0, .37, 0); ring.rotation.x = Math.PI / 2;
  g.add(bed, ring);
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; g.add(mesh(G.cyl(.035, .035, .36), leg, Math.cos(a) * .8, .18, Math.sin(a) * .8)); }
  return { g, bed };
}

function makeBird(color) {
  const g = new THREE.Group(), m = mat(color, { roughness: .8 }), ink = mat('#2b1d14');
  const body = mesh(G.sphere(.12, 16, 12), m, 0, .15, 0); body.scale.set(.85, .85, 1.2);
  const head = new THREE.Group(); head.position.set(0, .25, .1);
  head.add(mesh(G.sphere(.08, 16, 12), m), mesh(G.sphere(.015, 8, 6), ink, -.05, .02, .055), mesh(G.sphere(.015, 8, 6), ink, .05, .02, .055));
  const beak = mesh(G.cone(.025, .07, 10), mat('#ff9f2e'), 0, -.01, .1); beak.rotation.x = Math.PI / 2; head.add(beak);
  const tail = mesh(G.box(.07, .02, .14, .01), m, 0, .17, -.18);
  const wings = [-1, 1].map(s => { const w = new THREE.Group(); w.position.set(s * .08, .19, 0); w.add(mesh(G.box(.16, .02, .13, .01), m, s * .08, 0, -.01)); g.add(w); return w; });
  [-.04, .04].forEach(x => g.add(mesh(G.cyl(.008, .008, .08, 6), mat('#ff9f2e'), x, .04, .02)));
  g.add(body, head, tail);
  return { g, head, wings };
}

export function createToys(ctx) {
  const { scene, dog, nav, cxOf, roomIndex, fixtures, tasks, burst, emojis, hearts, emit, state, mischief, things, knock, dogRoom } = ctx;
  const { go, wait, sit, atEnd, stop } = tasks;
  const K = roomIndex.cocina, B = roomIndex.cuarto, W = roomIndex.bano, J = roomIndex.jardin;
  const at = (ri, x, y, z) => V(cxOf(ri) + x, y, z);
  const head = () => dog.root.position.clone().add(V(0, 1, 0));
  const place = (o, ri, x, y, z) => { o.position.copy(at(ri, x, y, z)); scene.add(o); return o; };
  const less = (need, n) => { state.needs[need] = Math.max(0, state.needs[need] - n); };

  // ---------- Piano: salta encima y toca una canción ----------
  const piano = makePiano();
  place(piano.g, B, -3.1, 0, -3.35); nav.add(B, piano.g, true);
  const press = KEY_COLORS.map(() => 0);
  function playPiano() {
    const key = (i) => at(B, -3.1 - .81 + i * .27, .86, -3);
    go(at(B, -3.1, 0, -2.5), () => {
      dog.jump(); sfx.boing(); dog.faceLock = 0;
      sit(key(0));
      TUNE.forEach((n, i) => wait(.5 + i * .34, () => {
        sit(key(n)); press[n] = 1; sfx.note(SCALE[n]);
        emojis(head(), i % 2 ? '🎵' : '🎶', 1); burst(key(n), 3, [KEY_COLORS[n]]);
        if (i === 6) emit('piano');
      }));
      wait(.9 + TUNE.length * .34, () => { stop(); sfx.bark(); dog.happy(1.2); less('fun', .3); });
    });
  }

  // ---------- Nevera: la abre y se come lo que cae ----------
  const fridge = fixtures['cocina.fridge'].userData;
  let fridgeOpen = false;
  const snacks = {
    cheese: () => mesh(G.cyl(.17, .17, .13, 3), mat('#ffd23f', { roughness: .4 })),
    sausage: () => mesh(G.capsule(.06, .26), mat('#d9634c', { roughness: .4 })),
    egg: () => { const m = mesh(G.sphere(.09), mat('#fff6e8', { roughness: .4 })); m.scale.y = 1.25; return m; },
    tomato: () => mesh(G.sphere(.11), mat('#f0433a', { roughness: .25 })),
  };
  const fridgeSpot = () => at(K, -3.85, 0, -2.05);
  function tapFridge() {
    go(fridgeSpot(), () => {
      dog.faceLock = Math.PI; dog.jump(); sfx.tap();
      wait(.35, () => {
        fridgeOpen = !fridgeOpen; sfx.door();
        if (!fridgeOpen) { wait(.4, stop); return; }
        things.filter(t => t.def.k === 'magnet' && t.state === 'rest').forEach(knock);
        const food = ['sausage', 'cheese', 'egg', 'tomato', 'sausage'].map(k => snacks[k]());
        food.forEach((f, i) => wait(.25 + i * .16, () => { sfx.pop(); mischief.toss([f], at(K, rand(-4.3, -3.7), rand(.9, 2), -2.6), K, 1, .6); }));
        emit('fridge');
        wait(1.7, () => { dog.setPose('eat', 2); });
        food.forEach((f, i) => wait(2 + i * .35, () => { sfx.crunch(); burst(f.position, 4, ['#ffd23f', '#ff8a5c']); f.removeFromParent(); }));
        wait(4, () => { stop(); less('food', .5); hearts(head()); dog.happy(1); });
      });
    });
  }

  // ---------- Lavadora: llena la cocina de espuma ----------
  const washer = fixtures['cocina.counter'].userData;
  const foam = pool(scene, 130, .2, new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: .15, transparent: true, opacity: .8, clearcoat: 1, emissive: '#dff4ff', emissiveIntensity: .25 }));
  const washAt = at(K, 1.93, .6, -2.85);
  let washT = 0, foamT = 0;
  function tapWasher() {
    go(at(K, 1.93, 0, -2.2), () => {
      dog.faceLock = Math.PI; dog.jump(); sfx.tap();
      wait(.4, () => { washT = 6; sfx.washer(); emit('washer'); mischief.mess(K, 3); });
      wait(1.3, () => { stop(); dog.happy(1.2); sfx.bark(); });
    });
  }
  function stepFoam(dt) {
    if (washT > 0) {
      washT -= dt; foamT -= dt; washer.drum.rotation.z -= dt * 9;
      if (foamT <= 0) { foamT = .05; foam.add(washAt.clone().add(V(rand(-.2, .2), rand(-.2, .2), .1)), V(rand(-1.8, .9), rand(.2, 1), rand(.8, 2.6)), rand(.6, 1.9), rand(9, 15)); }
    }
    const p = dog.root.position;
    foam.step(dt, (b) => {
      b.k = b.s * Math.min(1, b.t * 1.4) * (1 + Math.sin(b.t * 3 + b.s * 9) * .04);
      b.v.multiplyScalar(1 - Math.min(1, dt * .9)); b.v.y -= dt * .9;
      b.p.addScaledVector(b.v, dt);
      b.p.y = Math.max(b.k * .16, b.p.y); b.p.x = Math.max(cxOf(K) - LIM_X, Math.min(cxOf(K) + LIM_X, b.p.x)); b.p.z = Math.min(3.4, b.p.z);
      const popped = b.t > .8 && Math.hypot(b.p.x - p.x, b.p.z - p.z) < .22 + b.k * .16 && b.p.y < 1.2;
      if (popped || b.t > b.life) { if (popped) { sfx.bubble(); less('dirt', .01); } if (popped || Math.random() < .3) burst(b.p, 2, ['#ffffff', '#bfeaff']); return false; }
    });
  }

  // ---------- Lavabo: abre el grifo y se sale el agua ----------
  const water = new THREE.MeshPhysicalMaterial({ color: '#6cc6ff', roughness: .05, transparent: true, opacity: .6, clearcoat: 1 });
  const jet = place(mesh(G.cyl(.03, .04, .3, 12), water), W, -1.6, 1.14, -3.66);
  const basin = place(new THREE.Mesh(new THREE.CircleGeometry(.43, 28), water), W, -1.6, 1.09, -3.5); basin.rotation.x = -Math.PI / 2;
  const flood = place(new THREE.Mesh(new THREE.CircleGeometry(1, 48), water), W, -1.6, .02, -2.4); flood.rotation.x = -Math.PI / 2; flood.receiveShadow = true;
  let tapOn = false, flooded = 0, drip = 0, splash = 0;
  const drops = pool(scene, 160, .05, water);
  function tapSink() {
    go(at(W, -1.6, 0, -2.75), () => {
      dog.faceLock = Math.PI; dog.jump(); sfx.tap();
      wait(.3, () => {
        tapOn = !tapOn;
        if (!tapOn) { sfx.squeak(); wait(.3, stop); return; }
        sfx.water(); mischief.mess(W, 2);
        wait(.3, () => { dog.jump(); sfx.lap(); }); wait(.9, () => { dog.jump(); sfx.lap(); });
        wait(1.5, () => { stop(); less('water', .4); dog.happy(.8); });
      });
    });
  }
  function stepWater(dt) {
    flooded = Math.max(0, Math.min(1, flooded + dt * (tapOn ? .1 : -.12)));
    jet.visible = tapOn; basin.visible = tapOn || flooded > .05;
    flood.visible = flooded > .01; flood.scale.set(2.3 * Math.sqrt(flooded) + .01, 1.5 * Math.sqrt(flooded) + .01, 1);
    if (tapOn && (drip -= dt) <= 0) { drip = .06; drops.add(at(W, -1.6 + rand(-.42, .42), 1.05, -3.15), V(rand(-.2, .2), .3, rand(.1, .5)), rand(.7, 1.3), 1.2); }
    // chapotea al pasar por el charco
    const p = dog.root.position, dx = (p.x - flood.position.x) / (flood.scale.x || 1), dz = (p.z - flood.position.z) / (flood.scale.y || 1);
    if (flood.visible && dog.moving && dx * dx + dz * dz < 1 && (splash -= dt) <= 0) {
      splash = .16; sfx.lap();
      for (let i = 0; i < 6; i++) drops.add(p.clone().add(V(rand(-.2, .2), .05, rand(-.2, .2))), V(rand(-1.4, 1.4), rand(1.2, 2.4), rand(-1.4, 1.4)), rand(.6, 1.3), 1);
    }
    drops.step(dt, (b) => { b.k = b.s; b.v.y -= 9 * dt; b.p.addScaledVector(b.v, dt); return b.p.y > 0 && b.t < b.life; });
  }

  // ---------- Váter: bebe de él ----------
  function tapToilet() {
    go(at(W, -3.7, 0, -2.45), () => {
      dog.faceLock = Math.PI; dog.jump(); sfx.boing();
      sit(at(W, -3.7, .3, -2.72)); dog.setPose('eat', 2);
      for (let i = 0; i < 6; i++) wait(.5 + i * .26, sfx.lap);
      wait(2.2, () => { stop(); sfx.flush(); for (let i = 0; i < 14; i++) burst(at(W, -3.7, .7, -3.15), 1, ['#7cc8ff', '#ffffff']); emojis(head(), '🤢', 2); less('water', .5); });
    });
  }

  // ---------- Cama elástica ----------
  const tramp = makeTrampoline();
  place(tramp.g, J, .3, 0, 1); nav.add(J, tramp.g, true);
  function bounce() {
    const base = at(J, .3, .4, 1), N = 7, T = .62;
    go(at(J, -.85, 0, 1.1), () => {
      dog.jump(); sit(base.clone());
      let t = -.35, n = -1;
      bouncing = (dt) => {
        t += dt;
        if (t < 0) return;
        const i = Math.floor(t / T), k = t / T - i, h = [.5, .8, 1.1, 1.4, 1.5, 1.1, .6][i] || 0;
        if (i !== n) { n = i; sfx.boing(); if (i === 4) { emojis(head(), '⭐', 2); hearts(head()); } }
        if (i >= N) { stop(); less('fun', .5); dog.happy(1); sfx.bark(); return; }
        const y = Math.sin(k * Math.PI) * h;
        dog.root.position.set(base.x, base.y + y, base.z); sit(dog.root.position.clone());
        tramp.bed.position.y = .36 - Math.max(0, .12 - y) * .9;
        dog.faceLock = i >= 2 && i < 6 ? k * Math.PI * 2 : 0; // giros en el aire
      };
      atEnd(() => { bouncing = null; tramp.bed.position.y = .36; });
    });
  }
  let bouncing = null;

  // ---------- Aspersor ----------
  const nozzle = new THREE.Group();
  nozzle.add(mesh(G.cyl(.16, .2, .08), mat('#35b88f'), 0, .04, 0), mesh(G.cyl(.04, .04, .22), mat('#cfd6dd', { metalness: .8, roughness: .3 }), 0, .18, 0), mesh(G.box(.34, .05, .07, .02), mat('#ffb020'), 0, .3, 0));
  place(nozzle, J, -1.3, 0, -1.5);
  let sprayT = 0, soak = 0;
  function tapSprinkler() {
    go(at(J, -1.3, 0, -1), () => {
      dog.faceLock = Math.PI; dog.jump(); sfx.tap();
      wait(.35, () => { sprayT = sprayT > 0 ? 0 : 12; if (sprayT) sfx.water(); dog.faceLock = null; });
      wait(1, () => dog.happy(1)); wait(2, () => dog.happy(1));
      wait(3, () => { dog.setPose('shake', 1.2); less('dirt', .5); less('fun', .2); for (let i = 0; i < 24; i++) drops.add(head(), V(rand(-3, 3), rand(0, 2.5), rand(-3, 3)), rand(.6, 1.2), 1); });
      wait(4.2, stop);
    });
  }
  function stepSpray(dt) {
    if (sprayT <= 0) return;
    sprayT -= dt; nozzle.children[2].rotation.y += dt * 5;
    const a = nozzle.children[2].rotation.y, from = nozzle.position.clone().add(V(0, .32, 0));
    for (const s of [0, Math.PI]) for (const r of [1, 1.9]) drops.add(from.clone(), V(Math.cos(a + s) * r, rand(3, 3.6), -Math.sin(a + s) * r), rand(.7, 1.2), 1.3);
    if ((soak -= dt) <= 0) { soak = 1.6; sfx.spray(); }
  }

  // ---------- Pájaros: si se acerca, salen volando ----------
  const NESTS = [[.3, -1.7], [-2.7, 1.9], [2.3, 2.1]];
  let nest = 0, away = 0;
  const birds = ['#6ea8ff', '#ff9ec3', '#ffd23f', '#ffffff'].map((c, i) => {
    const b = makeBird(c); scene.add(b.g);
    return { ...b, off: V((i % 2 ? .3 : -.3) + rand(-.1, .1), 0, (i > 1 ? .28 : -.2) + rand(-.1, .1)), yaw: rand(-2, 2), v: V() };
  });
  const flock = () => at(J, NESTS[nest][0], 0, NESTS[nest][1]);
  function land() { away = 0; birds.forEach(b => { b.g.visible = true; b.g.position.copy(flock()).add(b.off); b.g.rotation.set(0, b.yaw, 0); }); }
  land();
  function scare() {
    away = .001; sfx.chirp(); setTimeout(sfx.chirp, 220); sfx.bark(); emit('birds');
    birds.forEach((b, i) => { const a = Math.atan2(b.off.x, b.off.z); b.v.set(Math.sin(a) * 1.6 + rand(-.5, .5), rand(2.2, 3), -1.4 - i * .2); b.g.rotation.y = Math.atan2(b.v.x, b.v.z); });
  }
  function stepBirds(dt) {
    const t = performance.now() / 1000;
    if (!away) {
      birds.forEach((b, i) => {
        const peck = Math.sin(t * 1.7 + i * 2.1) > .55;
        b.head.rotation.x = peck ? .9 + Math.sin(t * 18) * .3 : 0;
        b.wings.forEach((w, j) => { w.rotation.z = (j ? -1 : 1) * 1.3; });
      });
      if (dogRoom() === J && dog.root.position.distanceTo(flock()) < .95) scare();
      return;
    }
    away += dt;
    if (away < 5) birds.forEach((b, i) => { b.g.position.addScaledVector(b.v, dt); b.wings.forEach((w, j) => { w.rotation.z = (j ? 1 : -1) * Math.sin(t * 30 + i) * .9; }); });
    else birds.forEach(b => { b.g.visible = false; });
    if (away > 11) { // vuelven a otro sitio, lejos de Bizcocho
      const next = (nest + 1) % NESTS.length, p = at(J, NESTS[next][0], 0, NESTS[next][1]);
      nest = next;
      if (p.distanceTo(dog.root.position) > 1.6) { land(); sfx.chirp(); }
    }
  }

  // ---------- Caseta: se esconde dentro y asoma ----------
  function tapHouse() {
    go(at(J, 3.6, 0, -1.5), () => {
      dog.faceLock = Math.PI; sit(at(J, 3.6, .02, -2.75));
      wait(.7, () => { dog.faceLock = 0; emojis(at(J, 3.6, 1.4, -2), '❓', 1); });
      wait(1.8, () => { sit(at(J, 3.6, .02, -2.1)); sfx.bark(); });
      wait(3, () => { sit(at(J, 3.6, .02, -2.75)); sfx.giggle(); });
      wait(4, () => { sit(at(J, 3.6, 0, -1.5)); });
      wait(4.5, () => { stop(); dog.happy(1.2); sfx.bark(); hearts(head()); });
    });
  }

  function update(dt) {
    if (bouncing) bouncing(dt);
    piano.keys.forEach((k, i) => { press[i] = Math.max(0, press[i] - dt * 4); k.position.y = .82 - press[i] * .05; });
    fridge.door.rotation.y += ((fridgeOpen ? -1.85 : 0) - fridge.door.rotation.y) * Math.min(1, dt * 7);
    stepFoam(dt); stepSpray(dt); stepWater(dt); stepBirds(dt);
  }

  function pickables(ri) {
    const list = [], add = (c, r, tap, bias = 0) => list.push({ c, r, tap, bias });
    if (ri === B) [-.6, 0, .6].forEach(x => add(at(B, -3.1 + x, .8, -3.2), .55, playPiano, -.1));
    if (ri === K) {
      [.6, 1.5, 2.1].forEach(y => add(at(K, -4, y, -3.1), .65, tapFridge, -.3));
      add(washAt.clone(), .5, tapWasher);
    }
    if (ri === W) { add(at(W, -1.6, 1.05, -3.4), .5, tapSink); add(at(W, -3.7, .7, -3.2), .7, tapToilet, .2); }
    if (ri === J) {
      [-.45, 0, .45].forEach(x => add(at(J, .3 + x, .3, 1), .42, bounce)); // baja, para poder tocar lo que hay detrás
      add(nozzle.position.clone().add(V(0, .2, 0)), .42, tapSprinkler, .3);
      add(at(J, 3.6, .45, -2.4), .62, tapHouse); // por encima está el tejado, que se sube
      if (!away) add(flock().add(V(0, .2, 0)), .55, () => go(flock(), () => { dog.happy(.8); }), .4);
    }
    return list;
  }

  return {
    update, pickables,
    spot: (k) => ({ piano: () => at(B, -3.1, 1.9, -3), fridge: () => at(K, -4, 2, -2.6), washer: () => washAt.clone().add(V(0, .7, .2)), birds: () => flock().add(V(0, .8, 0)) })[k](),
    ready: (k) => { if (k === 'fridge') fridgeOpen = false; if (k === 'washer') washT = 0; if (k === 'birds' && away) land(); },
    tidy: (ri) => {
      if (ri === K) { fridgeOpen = false; washT = 0; foam.items.forEach(b => { b.life = Math.min(b.life, b.t + Math.random() * .5); }); }
      if (ri === W) { tapOn = false; flooded = Math.min(flooded, .2); }
      if (ri === J) sprayT = 0;
    },
  };
}
