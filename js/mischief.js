// Trastadas y la vuelta de mamá.
// Bizcocho puede romper cosas, morder el sofá, desenrollar el papel y dejar huellas de barro.
// Un cochecito avanza hacia casa: cuando llega, entra mamá y reacciona al desastre.
import * as THREE from '../vendor/three.min.js';
import { LIM_X, LIM_Z, FRONT } from './house.js';
import { mat, mesh, G } from './models.js';
import { sfx, say as speak } from './audio.js';
import { DOG_SCALE } from './dog.js';
import { createFluff } from './fluff.js';

const rand = (a, b) => a + Math.random() * (b - a);
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const MOM_TIME = 300; // segundos hasta que vuelve mamá

// Cómo se rompe cada cosa
const BREAK = {
  teddy: 'stuffing', cloud: 'stuffing', unicorn: 'stuffing', yarn: 'stuffing', duck: 'stuffing', cushion: 'stuffing',
  cake: 'eat', apple: 'eat', banana: 'eat', honey: 'eat',
  paper: 'paper', books: 'pages', openbook: 'pages',
  plant: 'plant', flowers: 'plant',
};

// ---------- Mamá: diseño propio con formas básicas ----------
function makeMom() {
  const skin = mat('#f1c7a5', { roughness: .7 });
  const hair = mat('#5a3825', { roughness: .6 });
  const dress = new THREE.MeshPhysicalMaterial({ color: '#2bb5a0', roughness: .8, sheen: .8, sheenColor: new THREE.Color('#ffffff') });
  const shoe = mat('#e53950', { roughness: .3 });
  const ink = mat('#2b1d14', { roughness: .3 });
  const root = new THREE.Group();
  const body = new THREE.Group(); root.add(body);
  const legs = [-.17, .17].map(x => {
    const hip = new THREE.Group(); hip.position.set(x, 1.3, 0);
    hip.add(mesh(G.capsule(.1, .85), skin, 0, -.55, 0));
    const s = mesh(G.sphere(.15), shoe, 0, -1.08, .08); s.scale.set(1, .6, 1.5);
    hip.add(s); body.add(hip); return hip;
  });
  body.add(mesh(G.cyl(.32, .72, 1.15, 40), dress, 0, 1.45, 0));
  body.add(mesh(G.capsule(.3, .4), dress, 0, 2.2, 0));
  // botones y bolsillo con corazón
  [2.35, 2.15].forEach(y => body.add(mesh(G.sphere(.035), mat('#ffd23f'), 0, y, .3)));
  const arms = [-1, 1].map(sd => {
    const sh = new THREE.Group(); sh.position.set(sd * .4, 2.42, 0);
    sh.add(mesh(G.capsule(.085, .7), dress, 0, -.38, 0));
    sh.add(mesh(G.sphere(.1), skin, 0, -.82, 0));
    sh.rotation.z = sd * .12;
    body.add(sh); return sh;
  });
  body.add(mesh(G.cyl(.09, .1, .2), skin, 0, 2.6, 0));
  const head = new THREE.Group(); head.position.set(0, 2.98, 0); body.add(head);
  head.add(mesh(G.sphere(.34), skin));
  const cap = mesh(new THREE.SphereGeometry(.37, 32, 16, 0, Math.PI * 2, 0, Math.PI * .55), hair, 0, .02, -.03);
  head.add(cap);
  head.add(mesh(G.sphere(.16), hair, 0, .32, -.22)); // moño
  head.add(mesh(G.torus(.09, .03), mat('#ff6fa3'), 0, .27, -.2)); // goma del pelo
  const eyes = [-.12, .12].map(x => { const e = mesh(G.sphere(.045), ink, x, .03, .31); e.scale.set(1, 1.2, .6); head.add(e); return e; });
  const smile = mesh(G.torus(.09, .018, Math.PI), mat('#c0392b'), 0, -.1, .31); smile.rotation.z = Math.PI; head.add(smile);
  const oh = mesh(G.sphere(.06), mat('#8a2b2b'), 0, -.12, .31); oh.scale.set(1, 1.3, .5); oh.visible = false; head.add(oh);
  [-.2, .2].forEach(x => { const c = mesh(G.sphere(.06), mat('#ffa8a8', { transparent: true, opacity: .6 }), x, -.06, .27); c.scale.set(1, .7, .4); head.add(c); });
  // bolso
  const bag = mesh(G.box(.36, .28, .12, .05), mat('#ff9f43', { roughness: .4 }), .5, 1.75, .05); body.add(bag);
  const strap = mesh(G.torus(.42, .015, Math.PI), mat('#e07f22'), .3, 2.05, .05); strap.rotation.z = -.5; body.add(strap);
  root.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return { root, body, legs, arms, head, eyes, smile, oh, heading: 0, pose: 'idle', t: 0, path: [], speed: 2.4 };
}

export function createMischief(ctx) {
  const { scene, dog, things, cxOf, walkDog, roomAt, burst, hearts, camera, renderer, care, state, getMode, getCurrent, showRoom, ROOMS, tidyRoom, emit, climb } = ctx;

  // punto relativo a Bizcocho, en las medidas de su modelo
  const dogAt = (x, y, z) => dog.root.position.clone().add(V(x, y, z).multiplyScalar(DOG_SCALE));

  const fluff = createFluff({ scene, dog, cxOf });
  const mess = [];      // { room, pts, objs: [mesh], parts?: [] }
  const pieces = [];    // trozos con física
  let busyT = 0;        // Bizcocho está haciendo una trastada
  let going = null;     // camino hacia lo que va a morder
  let sofaRips = 0, bedRips = 0;

  const soilMat = mat('#6b4423', { roughness: 1 });
  const pawMat = new THREE.MeshBasicMaterial({ color: '#7a5233', transparent: true, opacity: .75, depthWrite: false });
  const ripMat = mat('#5b3fa8', { roughness: 1 });

  function addMess(room, pts, objs = []) { const m = { room, pts, objs }; mess.push(m); return m; }

  // ---------- Trozos ----------
  function addPiece(m, room, vel, ang) {
    m.castShadow = true;
    let r;
    if (m.geometry) { if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere(); r = m.geometry.boundingSphere.radius * m.scale.x * .5; }
    else { const b = new THREE.Box3().setFromObject(m); r = b.getSize(V()).length() * .25; }
    scene.add(m);
    const p = { m, v: vel, a: ang, r: Math.max(.03, r), rest: false, room };
    pieces.push(p);
    return p;
  }
  function stepPieces(dt) {
    for (const p of pieces) {
      if (p.rest) {
        // Bizcocho aparta los trozos al pasar
        const dx = p.m.position.x - dog.root.position.x, dz = p.m.position.z - dog.root.position.z, q = dx * dx + dz * dz;
        if (!dog.moving || q > .12) continue;
        const l = Math.sqrt(q) || 1;
        p.v.set(dx / l * 1.4, 1.2, dz / l * 1.4); p.a.set(rand(-6, 6), rand(-6, 6), rand(-6, 6)); p.rest = false;
      }
      p.v.y -= 14 * dt;
      p.m.position.addScaledVector(p.v, dt);
      p.m.rotation.x += p.a.x * dt; p.m.rotation.y += p.a.y * dt; p.m.rotation.z += p.a.z * dt;
      if (p.m.position.y < p.r) {
        p.m.position.y = p.r;
        p.v.y = -p.v.y * .3; p.v.x *= .6; p.v.z *= .6; p.a.multiplyScalar(.5);
        if (p.v.lengthSq() < .05) p.rest = true;
      }
      const cx = cxOf(p.room);
      p.m.position.x = Math.max(cx - LIM_X, Math.min(cx + LIM_X, p.m.position.x));
      p.m.position.z = Math.max(LIM_Z[0], Math.min(LIM_Z[1], p.m.position.z));
    }
  }
  function tufts(pos, room, n = 40, power = 1) {
    fluff.burst(pos, room, n, power);
    burst(pos, 12, ['#ffffff', '#fff4e0']);
  }

  // ---------- Romper un objeto ----------
  function breakThing(t) {
    const kind = BREAK[t.def.k] || 'shatter';
    emit('break', t.def.k);
    const center = t.g.position.clone().add(V(0, .2, 0));
    const objs = [];
    t.g.updateMatrixWorld(true);
    if (kind === 'eat') {
      t.g.visible = false; t.state = 'broken';
      for (let i = 0; i < 10; i++) burst(center, 1, ['#e0a465', '#ffb3d9', '#ffd84a']);
      sfx.crunch(); setTimeout(sfx.crunch, 200); setTimeout(sfx.crunch, 400);
      state.needs.food = Math.max(0, state.needs.food - .3);
      dog.happy(1);
      addMess(t.room, 2, objs);
      return;
    }
    if (kind === 'paper') { startPaper(t); return; }
    // trozos: cada pieza del objeto sale volando
    t.g.traverse(o => {
      if (!o.isMesh || !o.visible) return;
      const m = o.clone();
      o.getWorldPosition(m.position); o.getWorldQuaternion(m.quaternion); o.getWorldScale(m.scale);
      m.scale.multiplyScalar(.75);
      objs.push(addPiece(m, t.room, V(rand(-2, 2), rand(2, 4), rand(-1, 2.5)), V(rand(-9, 9), rand(-9, 9), rand(-9, 9))).m);
    });
    // esquirlas del color principal
    let firstMat = null; t.g.traverse(o => { if (!firstMat && o.isMesh) firstMat = o.material; });
    const shardN = kind === 'shatter' ? 12 : 5;
    for (let i = 0; i < shardN; i++) {
      const m = new THREE.Mesh(new THREE.TetrahedronGeometry(rand(.05, .11)), firstMat);
      m.position.copy(center);
      objs.push(addPiece(m, t.room, V(rand(-2.5, 2.5), rand(2, 4.5), rand(-1.5, 2.5)), V(rand(-12, 12), rand(-12, 12), rand(-12, 12))).m);
    }
    t.g.visible = false; t.state = 'broken';
    if (kind === 'stuffing') { tufts(center, t.room, t.def.k === 'cushion' ? 80 : 55); sfx.rip(); }
    else if (kind === 'pages') {
      for (let i = 0; i < 8; i++) {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(.22, .3), mat('#fffaf0', { side: THREE.DoubleSide }));
        m.position.copy(center);
        objs.push(addPiece(m, t.room, V(rand(-1.5, 1.5), rand(2.5, 4), rand(-1, 2)), V(rand(-6, 6), rand(-6, 6), rand(-6, 6))).m);
      }
      sfx.tear();
    } else if (kind === 'plant') {
      const pile = mesh(G.sphere(.45, 20, 12), soilMat, center.x + .3, 0, center.z + .4);
      pile.scale.set(1.3, .35, 1);
      scene.add(pile); objs.push(pile);
      burst(center, 16, ['#6b4423', '#4fb86a', '#8a6240']);
      sfx.crash(1);
    } else sfx.shatter();
    addMess(t.room, 3, objs);
  }

  // Esquirlas de algo que no es un objeto de la casa (cristal, tierra)
  function shards(pos, room, n, material, pts) {
    const objs = [];
    for (let i = 0; i < n; i++) {
      const m = new THREE.Mesh(new THREE.TetrahedronGeometry(rand(.05, .15)), material);
      m.position.copy(pos).add(V(rand(-.4, .4), rand(-.2, .6), 0)); m.scale.set(1, rand(.6, 1.3), .5);
      objs.push(addPiece(m, room, V(rand(-2, 2), rand(1.5, 4), rand(.3, 2.6)), V(rand(-12, 12), rand(-12, 12), rand(-12, 12))).m);
    }
    addMess(room, pts, objs);
  }
  // Cosas sueltas que caen al suelo (lo que sale de la nevera)
  function toss(objs, pos, room, pts, power = 1) {
    objs.forEach(m => { m.position.copy(pos); addPiece(m, room, V(rand(-1, 1.4) * power, rand(1, 2), rand(1.2, 2.2) * power), V(rand(-5, 5), rand(-5, 5), rand(-5, 5))); });
    addMess(room, pts, objs);
  }
  // La bola pesada hace añicos lo que es duro
  function smash(t) { if (t.state !== 'broken' && t.state !== 'gone' && !BREAK[t.def.k]) breakThing(t); }

  // ---------- Papel higiénico desenrollado por la habitación ----------
  let paper = null;
  function startPaper(t) {
    t.g.visible = false; t.state = 'broken';
    sfx.tear();
    const roll = t.g.clone(); roll.visible = true; roll.position.set(0, 0, 0); roll.rotation.set(0, 0, 0); roll.scale.setScalar(.7);
    dog.mouth.add(roll);
    const pts = [dog.root.position.clone()];
    const ribbon = new THREE.Mesh(new THREE.BufferGeometry(), mat('#ffffff', { roughness: .9, side: THREE.DoubleSide }));
    ribbon.receiveShadow = true; ribbon.position.y = .015;
    scene.add(ribbon);
    const cx = cxOf(t.room);
    const route = [];
    for (let i = 0; i < 5; i++) route.push(V(cx + rand(-5.4, 5.4), 0, rand(-1.8, 3.6)));
    paper = { t, roll, pts, ribbon, room: t.room, entry: addMess(t.room, 4, [ribbon]) };
    walkDog(route[0].clone(), 5, function next() {
      route.shift();
      if (route.length && paper) walkDog(route[0].clone(), 5, next);
      else endPaper();
    });
    // el camino entero sigue el orden, sin cruzar por la puerta: route[0] ya está en la habitación
  }
  function endPaper() {
    if (!paper) return;
    const p = paper; paper = null;
    p.roll.removeFromParent();
    const w = p.roll; w.scale.setScalar(.7);
    const at = dog.mouth.getWorldPosition(V());
    w.position.copy(at); scene.add(w); p.entry.objs.push(addPiece(w, p.room, V(0, 1, 1), V(2, 0, 2)).m);
    dog.happy(1); sfx.bark();
  }
  function stepPaper() {
    if (!paper) return;
    if (!dog.path.length) { endPaper(); busyT = 0; return; } // otra cosa le ha cortado la carrera
    const last = paper.pts[paper.pts.length - 1];
    const now = dog.mouth.getWorldPosition(V()); now.y = 0;
    if (now.distanceTo(last) > .15) {
      paper.pts.push(now);
      // cinta plana sobre el suelo
      const P = paper.pts, pos = [], idx = [];
      for (let i = 0; i < P.length; i++) {
        const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)];
        const d = V(b.x - a.x, 0, b.z - a.z).normalize();
        const n = V(-d.z, 0, d.x).multiplyScalar(.12 + Math.sin(i * 1.7) * .02);
        pos.push(P[i].x + n.x, 0, P[i].z + n.z, P[i].x - n.x, 0, P[i].z - n.z);
        if (i) { const k = i * 2; idx.push(k - 2, k - 1, k, k - 1, k + 1, k); }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setIndex(idx); g.computeVertexNormals();
      paper.ribbon.geometry.dispose(); paper.ribbon.geometry = g;
      if (P.length % 6 === 0) sfx.tear();
    }
  }

  // ---------- Morder: Bizcocho va hasta la cosa y la destroza ----------
  function chew(t) {
    if (busyT > 0 || mom.state !== 'away' || care.busy()) return false;
    busyT = 6;
    const target = V(t.g.position.x, 0, t.g.position.z + .5);
    walkDog(target, 5, () => {
      going = null;
      dog.faceLock = Math.atan2(t.g.position.x - dog.root.position.x, t.g.position.z - dog.root.position.z);
      dog.setPose('chew', 1.1);
      sfx.growl(); setTimeout(sfx.growl, 450);
      setTimeout(() => {
        dog.faceLock = null;
        if (t.state === 'broken') { busyT = 0; return; }
        breakThing(t);
        busyT = paper ? 30 : 0;
        if (!paper) { dog.happy(1); setTimeout(sfx.bark, 200); }
      }, 1050);
    });
    going = dog.path;
    return true;
  }

  // Sofá y cama: arrancar relleno, desde delante o subido encima
  function ripFurniture(kind) {
    if (busyT > 0 || mom.state !== 'away' || care.busy()) return;
    const ri = kind === 'sofa' ? ROOMS.findIndex(r => r.id === 'salon') : ROOMS.findIndex(r => r.id === 'cuarto');
    const cx = cxOf(ri);
    const spot = kind === 'sofa' ? V(cx + rand(1.2, 3.4), .8, -2.65) : V(cx + rand(1.6, 3.2), .95, -2.0);
    busyT = 5; going = null;
    const top = climb().on;
    const bite = () => {
      dog.faceLock = top ? 0 : Math.PI;
      dog.setPose('chew', 1.2);
      sfx.growl();
      setTimeout(() => {
        dog.faceLock = null; busyT = 0;
        sfx.rip();
        tufts(spot, ri, 45, .8);
        const objs = [];
        const tear = mesh(new THREE.CircleGeometry(rand(.16, .24), 7), ripMat, spot.x, spot.y + .02, spot.z);
        tear.rotation.x = -Math.PI / 2 + .2; tear.castShadow = false;
        scene.add(tear); objs.push(tear);
        addMess(ri, 3, objs);
        if (kind === 'sofa') sofaRips++; else bedRips++;
        emit('rip', kind);
        dog.happy(1);
      }, 1200);
    };
    if (top) dog.goTo([climb().within(V(spot.x, 0, spot.z - .45))], 4, bite);
    else walkDog(V(spot.x, 0, spot.z + .6), 5, bite);
  }

  // ---------- Huellas de barro ----------
  let pawT = 0, pawSide = 1;
  function stepPaws(dt) {
    if (!dog.moving || state.needs.dirt < .6 || dog.root.position.y > .05) return;
    pawT -= dt;
    if (pawT > 0) return;
    pawT = .28; pawSide = -pawSide;
    const p = dog.root.localToWorld(V(pawSide * .16, 0, 0)); p.y = .013;
    const g = new THREE.Group();
    g.add(mesh(new THREE.CircleGeometry(.07, 14), pawMat, 0, 0, 0));
    [[-.07, .08], [0, .11], [.07, .08]].forEach(([x, z]) => g.add(mesh(new THREE.CircleGeometry(.03, 10), pawMat, x, 0, z)));
    g.children.forEach(c => { c.rotation.x = -Math.PI / 2; c.castShadow = false; });
    g.position.copy(p); g.rotation.y = dog.heading;
    scene.add(g);
    const ri = roomAt(p.x);
    addMess(ri, .25, [g]);
    emit('mud');
  }

  // ---------- Recoger ----------
  function tidy(ri) {
    if (paper && (ri == null || paper.room === ri)) endPaper();
    fluff.clear(ri);
    const salon = ROOMS.findIndex(r => r.id === 'salon'), cuarto = ROOMS.findIndex(r => r.id === 'cuarto');
    if (ri == null || ri === salon) sofaRips = 0;
    if (ri == null || ri === cuarto) bedRips = 0;
    for (let i = mess.length - 1; i >= 0; i--) {
      if (ri != null && mess[i].room !== ri) continue;
      mess[i].objs.forEach(o => o.removeFromParent());
      mess.splice(i, 1);
    }
    for (let i = pieces.length - 1; i >= 0; i--) if (ri == null || pieces[i].room === ri) { pieces[i].m.removeFromParent(); pieces.splice(i, 1); }
  }
  // ---------- La aspiradora: se lleva pelusa, migas y huellas, pero la trastada ya está hecha ----------
  const crumb = (p) => p.rest && p.r < .16;
  function vacuum(p, r) {
    let n = fluff.suck(p, r);
    for (let i = pieces.length - 1; i >= 0; i--) { const q = pieces[i]; if (crumb(q) && Math.hypot(q.m.position.x - p.x, q.m.position.z - p.z) < r) { q.m.removeFromParent(); pieces.splice(i, 1); n++; } }
    for (let i = mess.length - 1; i >= 0; i--) { const m = mess[i], g = m.pts < 1 && m.objs[0]; if (g && Math.hypot(g.position.x - p.x, g.position.z - p.z) < r) { g.removeFromParent(); mess.splice(i, 1); n++; } }
    return n;
  }
  const dirtAt = (room) => [...fluff.find(room).map(f => f.p), ...pieces.filter(p => p.room === room && crumb(p)).map(p => p.m.position), ...mess.filter(m => m.room === room && m.pts < 1 && m.objs[0]).map(m => m.objs[0].position)];

  function messScore() {
    let s = mess.reduce((a, m) => a + m.pts, 0);
    s += things.filter(t => t.state === 'down' || t.state === 'fly').length;
    s += care.puddleCount() * 2;
    return Math.round(s);
  }

  // ---------- Mamá ----------
  const mom = makeMom();
  mom.root.visible = false;
  mom.state = 'away';
  mom.timeLeft = MOM_TIME;
  scene.add(mom.root);

  // Interfaz: cochecito que va hacia casa, bocadillo de mamá y tarjeta final
  const holder = document.querySelector('#scene');
  const track = document.createElement('button');
  track.id = 'momtrack';
  track.innerHTML = '<span class="road"></span><span class="car">🚗</span><span class="home">🏠</span>';
  holder.appendChild(track);
  const car = track.querySelector('.car');
  track.addEventListener('pointerdown', (ev) => { ev.stopPropagation(); sfx.honk(); if (mom.state === 'away' && mom.timeLeft > 4) mom.timeLeft = 4; });
  const say = document.createElement('div'); say.id = 'momsay'; say.hidden = true; holder.appendChild(say);
  const card = document.createElement('div'); card.id = 'momcard'; card.hidden = true;
  card.innerHTML = '<div class="face"></div><div class="stars"></div><button class="bigbtn ready" aria-label="Recoger y seguir">🔄</button>';
  document.body.appendChild(card);
  card.querySelector('button').addEventListener('click', () => { card.hidden = true; magicTidy(); });

  let sayT = 0;
  function bubble(emoji, text, sec = 2.4) { say.textContent = emoji; say.hidden = false; sayT = sec; if (text) speak(text); }

  const script = [];  // pasos con tiempo
  let scriptT = 0;
  function run(steps) { script.length = 0; steps.forEach(s => script.push(s)); scriptT = 0; }

  function arrive() {
    // mamá llega a la habitación donde está Bizcocho
    if (getMode() === 'wardrobe') showRoom('salon');
    care.interrupt();
    if (paper) endPaper();
    busyT = 0;
    const ri = getCurrent();
    const cx = cxOf(ri);
    mom.state = 'arriving';
    mom.root.visible = true;
    mom.root.position.set(cx + LIM_X - .6, 0, FRONT);
    mom.goal = V(Math.max(cx - 4.4, Math.min(cx + 5, dog.root.position.x + 1.4)), 0, 1.5);
    mom.pose = 'walk';
    sfx.keys();
    setTimeout(() => bubble('👋', 'Bizcocho, ¡ya estoy en casa!'), 300);
    // Bizcocho corre a recibirla
    setTimeout(() => walkDog(V(mom.goal.x - 1.2, 0, 1.9), 5), 600);
  }

  function react() {
    const score = messScore();
    mom.state = 'react';
    mom.lastScore = score;
    if (score >= 4) {
      emit('caught');
      run([
        { at: 0, f: () => { mom.pose = 'shocked'; bubble('😱', '¡Bizcocho! ¿Qué has hecho?'); dog.setPose('sad', 5); } },
        { at: 2.4, f: () => { mom.pose = 'hips'; bubble('😤', null); } },
        { at: 4.2, f: () => { dog.setPose('side', 2.5); dog.happyT = 2.5; sfx.giggle(); hearts(dogAt(0, 1.5, 0)); } },
        { at: 5.4, f: () => { mom.pose = 'laugh'; bubble('😂', '¡Ay, qué perrito más travieso!'); } },
        { at: 7.6, f: () => showCard(score) },
      ]);
    } else {
      run([
        { at: 0, f: () => { mom.pose = 'wave'; bubble('🥰', '¡Qué bueno eres, Bizcocho!'); dog.happy(2); hearts(dogAt(0, 2, 0)); } },
        { at: 1.8, f: () => { mom.pose = 'pet'; hearts(mom.root.position.clone().add(V(0, 3, 0))); sfx.giggle(); } },
        { at: 4.0, f: () => showCard(score) },
      ]);
    }
  }
  function showCard(score) {
    mom.pose = 'idle';
    const stars = score < 4 ? 0 : score < 12 ? 1 : score < 24 ? 2 : 3;
    card.querySelector('.face').textContent = stars ? '💥' : '😇';
    card.querySelector('.stars').textContent = stars ? '⭐'.repeat(stars) : '💖💖💖';
    card.hidden = false;
    stars ? sfx.fanfare() : sfx.praise();
    mom.state = 'card';
  }
  function magicTidy() {
    mom.pose = 'wave';
    sfx.magic();
    bubble('✨', null, 1.5);
    ROOMS.forEach((r, i) => { tidyRoom(i); });
    tidy(null);
    care.clearPuddles(null);
    for (let i = 0; i < 6; i++) setTimeout(() => burst(V(cxOf(getCurrent()) + rand(-4, 4), rand(.5, 3), rand(-3, 2)), 14), i * 120);
    setTimeout(() => {
      mom.state = 'leaving'; mom.pose = 'walk';
      mom.goal = V(mom.root.position.x + 3, 0, 7);
      bubble('👋', '¡Adiós! Vuelvo enseguida.', 2);
    }, 1400);
  }

  function stepMom(dt) {
    mom.t += dt;
    if (mom.state === 'away') {
      const playing = getMode() === 'room' || getMode() === 'wardrobe';
      if (playing) {
        const before = mom.timeLeft;
        mom.timeLeft -= dt;
        if (mom.timeLeft < 20 && Math.floor(before / 6) !== Math.floor(mom.timeLeft / 6)) sfx.honk();
        if (mom.timeLeft <= 0) arrive();
      }
    }
    // caminar
    if ((mom.state === 'arriving' || mom.state === 'leaving') && mom.goal) {
      const p = mom.root.position;
      const d = V(mom.goal.x - p.x, 0, mom.goal.z - p.z);
      const len = d.length();
      if (len > .05) {
        d.normalize();
        p.addScaledVector(d, Math.min(len, mom.speed * dt));
        mom.heading = Math.atan2(d.x, d.z);
      } else if (mom.state === 'arriving') {
        mom.heading = Math.atan2(dog.root.position.x - p.x, dog.root.position.z - p.z);
        mom.pose = 'look'; mom.lookT = 0;
        mom.state = 'looking';
      } else {
        mom.root.visible = false; mom.state = 'away'; mom.timeLeft = MOM_TIME; mom.pose = 'idle';
      }
    }
    if (mom.state === 'looking') {
      mom.lookT += dt;
      mom.heading = Math.sin(mom.lookT * 2.5) * 1.1;
      if (mom.lookT > 1.6) { mom.heading = Math.atan2(dog.root.position.x - mom.root.position.x, dog.root.position.z - mom.root.position.z) * .5; react(); }
    }
    if (script.length) {
      scriptT += dt;
      while (script.length && scriptT >= script[0].at) script.shift().f();
    }
    mom.root.rotation.y += (mom.heading - mom.root.rotation.y) * Math.min(1, dt * 6);
    animateMom(dt);

    // interfaz del cochecito
    track.hidden = !(getMode() === 'room' || getMode() === 'wardrobe');
    const k = mom.state === 'away' ? 1 - Math.max(0, mom.timeLeft) / MOM_TIME : 1;
    car.style.left = `calc(${(k * 100).toFixed(2)}% - ${k * 2.4}em)`;
    track.classList.toggle('near', mom.state === 'away' && mom.timeLeft < 20);
    if (sayT > 0) {
      sayT -= dt;
      const v = mom.head.getWorldPosition(V()).add(V(0, .9, 0)).project(camera);
      const r = renderer.domElement.getBoundingClientRect();
      say.style.left = ((v.x + 1) / 2 * r.width) + 'px';
      say.style.top = ((1 - v.y) / 2 * r.height) + 'px';
      if (sayT <= 0 || !mom.root.visible) say.hidden = true;
    }
  }

  function animateMom(dt) {
    const k = Math.min(1, dt * 8);
    const L = (o, prop, v) => { o[prop] += (v - o[prop]) * k; };
    let la = 0, lb = 0, a0z = -.12, a1z = .12, a0x = 0, a1x = 0, bodyX = 0, bodyY = 0, mouthO = false, headX = 0;
    const t = mom.t;
    switch (mom.pose) {
      case 'walk': la = Math.sin(t * 8) * .5; lb = -la; a0x = -la * .8; a1x = la * .8; bodyY = Math.abs(Math.sin(t * 8)) * .05; break;
      case 'look': headX = .1; break;
      case 'shocked': a0z = -2.7; a1z = 2.7; mouthO = true; bodyY = Math.sin(t * 20) * .02; break;
      case 'hips': a0z = -.9; a1z = .9; a0x = .5; a1x = .5; headX = .15; break;
      case 'laugh': a0z = -.4; a1z = .4; bodyY = Math.abs(Math.sin(t * 12)) * .07; headX = -.2; break;
      case 'wave': a1z = 2.6 + Math.sin(t * 10) * .35; break;
      case 'pet': bodyX = .45; a0x = -1.2; a1x = -1.2; headX = .3; break;
    }
    L(mom.legs[0].rotation, 'x', la); L(mom.legs[1].rotation, 'x', lb);
    L(mom.arms[0].rotation, 'z', a0z); L(mom.arms[1].rotation, 'z', a1z);
    L(mom.arms[0].rotation, 'x', a0x); L(mom.arms[1].rotation, 'x', a1x);
    L(mom.body.rotation, 'x', bodyX); mom.body.position.y = bodyY;
    L(mom.head.rotation, 'x', headX);
    mom.smile.visible = !mouthO; mom.oh.visible = mouthO;
    const blink = (t % 3.3) < .12 ? .15 : 1;
    mom.eyes.forEach(e => e.scale.y = 1.2 * blink);
  }

  function update(dt) {
    if (busyT > 0 && !paper) busyT -= dt;
    if (going && dog.path !== going) { going = null; if (!paper) busyT = 0; } // le han mandado a otro sitio
    stepPieces(dt);
    fluff.update(dt);
    stepPaper();
    stepPaws(dt);
    stepMom(dt);
  }

  function reset() { tidy(null); sofaRips = bedRips = 0; mom.timeLeft = MOM_TIME; }

  return {
    update, vacuum, dirtAt, chew, shards, toss, mess: addMess, smash, tidy, reset, messScore,
    mend: () => { if (sofaRips >= 4) sofaRips = 0; if (bedRips >= 4) bedRips = 0; },
    busy: () => busyT > 0 || !!paper,
    rip: ripFurniture, canRip: (kind) => (kind === 'sofa' ? sofaRips : bedRips) < 4,
    stop: () => { if (paper) endPaper(); busyT = 0; dog.faceLock = null; },
    momHere: () => mom.state !== 'away',
    callMom: () => { if (mom.state === 'away') mom.timeLeft = Math.min(mom.timeLeft, .1); },
    get mom() { return mom; },
  };
}
