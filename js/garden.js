// El jardín y su puerta de cristal: Bizcocho coge la bola pesada, la lanza contra el cristal y sale.
import * as THREE from '../vendor/three.min.js';
import { LIM_X, ROOM_W } from './house.js';
import { mat, mesh, G, wood as woodOf } from './models.js';
import { FLOORS, plane, metricUV, leaves, bake } from './surfaces.js';
import { pot } from './decor.js';
import { tex } from './textures.js';
import { sfx } from './audio.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const rand = (a, b) => a + Math.random() * (b - a);
const DOOR_X = -2.75, DOOR_W = 1.7, DOOR_H = 2.5;   // igual en el salón y en la fachada
const BALL_R = .2, BALL_HOME = [-.2, -1.9], THROWS = 2; // golpes que aguanta el cristal
const DIG = [[1.3, -.7], [-3.4, .5], [3.2, 1.2]];

function makeDoor(back) {
  const g = new THREE.Group(), white = mat('#ffffff', { roughness: .4 });
  const view = new THREE.Mesh(new THREE.PlaneGeometry(DOOR_W, DOOR_H), back); view.position.y = DOOR_H / 2; g.add(view);
  [-1, 1].forEach(s => g.add(mesh(G.box(.16, DOOR_H + .16, .2, .04), white, s * (DOOR_W / 2 + .05), DOOR_H / 2 + .05, .08)));
  g.add(mesh(G.box(DOOR_W + .28, .16, .2, .04), white, 0, DOOR_H + .08, .08), mesh(G.box(DOOR_W + .2, .06, .3, .02), mat('#c9a27a'), 0, .03, .12));
  const pane = new THREE.Group(); g.add(pane);
  const glass = new THREE.MeshPhysicalMaterial({ color: '#d8f3ff', roughness: .04, transparent: true, opacity: .38, clearcoat: 1 });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(DOOR_W, DOOR_H), glass); p.position.set(0, DOOR_H / 2, .1); pane.add(p);
  // brillos y tirador, para que se note que es cristal
  const shine = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .5, depthWrite: false });
  [[-.35, .16], [-.05, .07]].forEach(([x, w]) => { const s = new THREE.Mesh(new THREE.PlaneGeometry(w, 1.5), shine); s.position.set(x, 1.5, .12); s.rotation.z = -.5; pane.add(s); });
  pane.add(mesh(G.box(.07, .5, .1, .03), mat('#ffc83d', { metalness: .7, roughness: .3 }), DOOR_W / 2 - .16, 1.1, .16));
  const crack = new THREE.Mesh(new THREE.PlaneGeometry(DOOR_W, DOOR_H), new THREE.MeshBasicMaterial({ map: tex.crack(), transparent: true, depthWrite: false }));
  crack.position.set(0, DOOR_H / 2, .13); pane.add(crack);
  // picos que quedan en el marco
  const jags = new THREE.Group(); g.add(jags);
  for (let i = 0; i < 13; i++) {
    const side = i % 4, h = rand(.16, .38), j = new THREE.Mesh(new THREE.ConeGeometry(.12, h, 3), glass);
    if (side < 2) { j.position.set((side ? 1 : -1) * (DOOR_W / 2 - h / 2), rand(.6, DOOR_H - .2), .1); j.rotation.z = side ? Math.PI / 2 : -Math.PI / 2; }
    else { j.position.set(rand(-.7, .7), DOOR_H - h / 2, .1); j.rotation.z = Math.PI; }
    j.scale.z = .15; jags.add(j);
  }
  g.traverse(o => { if (o.isMesh) o.castShadow = false; });
  return { g, set(hits) { pane.visible = hits < THROWS; crack.visible = hits > 0; jags.visible = hits >= THROWS; } };
}

function buildScenery(scene, nav, ri, cx) {
  const add = (o, x, y, z) => { o.position.set(cx + x, y, z); scene.add(o); return o; };
  const lawn = new THREE.Mesh(metricUV(new THREE.CircleGeometry(26, 56)), new THREE.MeshStandardMaterial({ ...FLOORS.lawn(), roughness: 1 }));
  lawn.rotation.x = -Math.PI / 2; lawn.receiveShadow = true; add(lawn, 0, 0, 0);
  // fachada de la casa, con su tejado y una ventana
  const HALF = ROOM_W / 2 + .25;
  const siding = new THREE.Mesh(plane(14, 4.6), new THREE.MeshStandardMaterial({ ...FLOORS.planks('#f0b4ba', 10, 4), roughness: .8 })); siding.receiveShadow = true; add(siding, -6.2, 2.3, -4.02);
  add(mesh(G.box(14, 4.6, .28, .02), mat('#f0b4ba', { roughness: .9 }), 0, 0, 0), -6.2, 2.3, -4.18); add(mesh(G.box(.22, 4.6, .34, .04), mat('#fff6ea'), 0, 0, 0), .82, 2.3, -4.14);
  add(mesh(G.box(14, .34, .14, .03), mat('#cdb9a5', { roughness: 1 }), 0, 0, 0), -6.2, .16, -3.98);
  const tiles = new THREE.Mesh(metricUV(new THREE.BoxGeometry(14.8, .25, 3)), new THREE.MeshStandardMaterial({ ...FLOORS.tiles('#cc5a4e', '#c04f45', 2, 6), roughness: .8 })); tiles.castShadow = true;
  const roof = add(tiles, -6.2, 5.1, -4.9); roof.rotation.x = .65;
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: '#ffe9a8' })); add(win, -.45, 2.5, -4);
  [[0, .55, 1.25, .12], [0, -.55, 1.25, .12], [-.55, 0, .12, 1.2], [.55, 0, .12, 1.2], [0, 0, .07, 1]].forEach(([x, y, w, h]) => add(mesh(G.box(w, h, .1, .02), mat('#ffffff', { roughness: .4 }), 0, 0, 0), -.45 + x, 2.5 + y, -3.97));
  // valla blanca
  const picket = new THREE.InstancedMesh(G.box(.22, 1.15, .07, .03), mat('#fffaf0', { roughness: .6 }), 120), d = new THREE.Object3D();
  let n = 0;
  const post = (x, z, ry) => { d.position.set(cx + x, .57, z); d.rotation.y = ry; d.updateMatrix(); picket.setMatrixAt(n++, d.matrix); };
  for (let x = 1.05; x < HALF; x += .36) post(x, -3.95, 0);
  for (let z = -3.8; z < 6.4; z += .36) { post(-HALF, z, Math.PI / 2); post(HALF, z, Math.PI / 2); }
  picket.count = n; picket.castShadow = true; picket.frustumCulled = false; scene.add(picket);
  [.35, .85].forEach(y => {
    add(mesh(G.box(HALF - .9, .09, .05, .02), mat('#f1ece4'), 0, 0, 0), .9 + (HALF - .9) / 2, y, -3.99);
    [-HALF - .04, HALF + .04].forEach(x => add(mesh(G.box(.05, .09, 10.3, .02), mat('#f1ece4'), 0, 0, 0), x, y, 1.2));
  });
  // árboles, colinas, nubes y sol
  const L = leaves(), leaf = ['#6cc05c', '#8ed46a', '#57ab55'].map(c => new THREE.MeshStandardMaterial({ color: c, ...L, roughness: .9 })), bark = woodOf('#9a6a42');
  const fluffy = (r, m, x, y, z, sy = 1) => { const g = metricUV(new THREE.IcosahedronGeometry(r, 4)), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + .07 * Math.sin(p.getX(i) * 7 / r) * Math.sin(p.getY(i) * 6 / r + 1) * Math.sin(p.getZ(i) * 7 / r + 2); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * sy, p.getZ(i) * k); } g.computeVertexNormals(); return mesh(g, m, x, y, z); };
  const still = new THREE.Group();
  [[2.8, -6.8, 1.05], [7.6, -6.2, 1.3], [10.4, .5, 1.15], [-10, 2, 1.25], [11, -4, 1.2], [5.2, -8.6, 1.1]].forEach(([x, z, s], n) => {
    const t = new THREE.Group();
    t.add(mesh(G.cyl(.17, .3, 2, 14), bark, 0, .95, 0)); [-1, 1].forEach(d => { const b = mesh(G.cyl(.07, .12, .9, 10), bark, d * .32, 1.75, 0); b.rotation.z = -d * .7; t.add(b); });
    [[0, 2.7, 0, 1], [-.8, 2.3, .1, .72], [.82, 2.35, 0, .76], [.1, 3.45, 0, .72], [.35, 2.5, .6, .62], [-.35, 2.95, .55, .58]].forEach(([a, b, c, r], i) => t.add(fluffy(r, leaf[(i + n) % 3], a, b, c)));
    t.scale.setScalar(s); t.position.set(x, 0, z); t.rotation.y = n; still.add(t);
  });
  // seto, arbustos y arriate con flores junto a la valla
  for (let x = 1.5; x < HALF; x += .95) still.add(fluffy(.62, leaf[2], x, .62, -4.75, 1.1));
  [[6.5, -3.2, .5], [-6.6, -2.9, .55], [-6.5, 2.6, .42], [6.6, 2.4, .46]].forEach(([x, z, r], i) => still.add(fluffy(r, leaf[i % 3], x, r * .6, z, .85)));
  const petals = ['#ff7d9c', '#ffd166', '#fff4f0', '#b48be0', '#ff9b63'].map(c => mat(c, { roughness: .6 })), stem = mat('#4f9c3d'), eye = mat('#f6b73c');
  const flower = (x, z, i) => { const h = rand(.22, .42); still.add(mesh(G.cyl(.01, .013, h, 5), stem, x, h / 2, z)); for (let k = 0; k < 5; k++) { const a = k / 5 * 6.28, p = mesh(new THREE.SphereGeometry(.038, 8, 6), petals[i % 5], x + Math.cos(a) * .045, h + Math.sin(a) * .04, z + .01); still.add(p); } still.add(mesh(new THREE.SphereGeometry(.026, 8, 6), eye, x, h, z + .035)); };
  for (let i = 0; i < 46; i++) { const side = i % 3; side === 0 ? flower(rand(-7, -5.8), rand(-3.2, 4.5), i) : side === 1 ? flower(rand(5.9, 7), rand(-3, 4.5), i) : flower(rand(1.4, 6.8), rand(-3.8, -3.6), i); }
  // camino de piedras desde la puerta, estanque y huerto
  const stone = mat('#d9cfc2', { roughness: .95 });
  [[DOOR_X, -2.9, .42], [DOOR_X + .3, -2.1, .36], [DOOR_X - .05, -1.3, .4], [DOOR_X + .4, -.5, .34], [DOOR_X + .2, .35, .38], [DOOR_X + .75, 1.1, .35], [DOOR_X + 1.3, 1.8, .38]].forEach(([x, z, r], i) => { const o = mesh(G.cyl(r, r + .03, .05, 9), stone, x, .006, z); o.rotation.y = i; o.scale.z = .8; o.castShadow = false; still.add(o); });
  const pond = new THREE.Mesh(new THREE.CircleGeometry(.95, 40), new THREE.MeshPhysicalMaterial({ color: '#5bb9dd', roughness: .06, clearcoat: 1 })); pond.rotation.x = -Math.PI / 2; pond.scale.y = .72; pond.receiveShadow = true; add(pond, 5.4, .03, 3);
  for (let i = 0; i < 17; i++) { const a = i / 17 * 6.28, r = rand(.12, .2), o = mesh(G.sphere(r, 10, 8), i % 3 ? stone : mat('#b9aea2', { roughness: 1 }), 5.4 + Math.sin(a) * 1.02, .03, 3 + Math.cos(a) * .76); o.scale.y = .6; still.add(o); }
  [[5.1, 2.85, .2], [5.75, 3.2, .16]].forEach(([x, z, r]) => { const o = mesh(new THREE.CylinderGeometry(r, r, .015, 20, 1, false, .3, 5.6), mat('#4fa860', { roughness: .5 }), x, .045, z); still.add(o); });
  const bedW = woodOf('#a8703f'), soil = mat('#5a3a24', { roughness: 1 });
  still.add(mesh(G.box(1.5, .24, 2.3, .03), bedW, -6.3, .12, -.5), mesh(G.box(1.36, .05, 2.16, .02), soil, -6.3, .235, -.5));
  for (let i = 0; i < 8; i++) { const x = -6.6 + (i % 2) * .6, z = -1.3 + (i >> 1) * .54; if (i % 3) { const c = mesh(G.cone(.06, .16, 12), mat('#ff8a3d'), x, .27, z); c.rotation.x = Math.PI; still.add(c); for (let k = 0; k < 4; k++) { const f = mesh(G.cone(.018, .24, 5), stem, x + (k - 1.5) * .025, .44, z); f.rotation.z = (1.5 - k) * .25; still.add(f); } } else still.add(fluffy(.2, leaf[1], x, .33, z, .75)); }
  still.add(...[[-.2, -3.75, '#e07a5f'], [-4.6, -3.65, '#5f9ea0']].map(([x, z, c]) => { const p = pot(c, .2, 1.1); p.position.set(x, 0, z); return p; }));
  add(bake(still), 0, 0, 0);
  // matas de hierba
  const tuft = new THREE.BufferGeometry(), tp = [], tn = [];
  for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28, l = rand(.06, .12), h = rand(.1, .2), c = Math.cos(a), q = Math.sin(a); tp.push(c * .03 - q * .014, 0, q * .03 + c * .014, c * .03 + q * .014, 0, q * .03 - c * .014, c * l, h, q * l); for (let k = 0; k < 3; k++) tn.push(0, 1, .25); }
  tuft.setAttribute('position', new THREE.Float32BufferAttribute(tp, 3)); tuft.setAttribute('normal', new THREE.Float32BufferAttribute(tn, 3));
  const herb = new THREE.InstancedMesh(tuft, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, side: THREE.DoubleSide }), 900), hc = ['#6db64c', '#8fce5e', '#58a444', '#a9da6f'].map(c => new THREE.Color(c));
  for (let i = 0; i < 900; i++) { d.position.set(cx + rand(-7.1, 7.1), 0, rand(-3.8, 6)); d.rotation.set(0, rand(0, 6), 0); d.scale.setScalar(rand(.6, 1.5)); d.updateMatrix(); herb.setMatrixAt(i, d.matrix); herb.setColorAt(i, hc[i % 4]); }
  herb.receiveShadow = true; herb.frustumCulled = false; scene.add(herb);
  d.scale.setScalar(1);
  // cielo en degradado
  const dome = new THREE.Mesh(new THREE.SphereGeometry(60, 24, 16, 0, Math.PI * 2, 0, Math.PI * .55), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, toneMapped: false, vertexShader: 'varying float h; void main(){ h = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying float h; void main(){ vec3 c = mix(vec3(.93, .97, .98), vec3(.36, .7, .96), smoothstep(-.02, .42, h)); gl_FragColor = vec4(c, 1.); }' }));
  dome.renderOrder = -5; add(dome, 0, 0, 0);
  [[4, -17, 7], [12, -15, 6], [-2, -19, 8]].forEach(([x, z, r]) => { const h = mesh(metricUV(G.sphere(r)), leaf[1], 0, 0, 0); h.scale.y = .42; h.castShadow = false; add(h, x, -.6, z); });
  const cloudMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  [[2, 6.6, -15, 1], [7.5, 7.8, -16, 1.3], [12, 5.8, -14, .9]].forEach(([x, y, z, s]) => {
    const c = new THREE.Group();
    [[0, 0, .8], [-.8, -.15, .55], [.85, -.12, .6]].forEach(([a, b, r]) => { const m = new THREE.Mesh(G.sphere(r, 16, 12), cloudMat); m.position.set(a, b, 0); c.add(m); });
    c.scale.setScalar(s); add(c, x, y, z);
  });
  add(new THREE.Mesh(G.sphere(.9), new THREE.MeshBasicMaterial({ color: '#ffe066' })), 4.6, 9, -17);
  // caseta
  const house = new THREE.Group(), wood = woodOf('#5aa9e6');
  house.add(mesh(G.box(1.5, 1.05, 1.3, .05), wood, 0, .53, 0));
  const hole = new THREE.Mesh(new THREE.CircleGeometry(.34, 28), mat('#2b3a55')); hole.position.set(0, .5, .66); house.add(hole);
  const low = new THREE.Mesh(new THREE.PlaneGeometry(.68, .46), mat('#2b3a55')); low.position.set(0, .27, .66); house.add(low);
  const gable = new THREE.Shape([new THREE.Vector2(-.75, 0), new THREE.Vector2(.75, 0), new THREE.Vector2(0, .62)]);
  const tri = mesh(new THREE.ExtrudeGeometry(gable, { depth: 1.3, bevelEnabled: false }), wood, 0, 1.04, -.65); house.add(tri);
  [-1, 1].forEach(s => { const r = mesh(G.box(1.15, .1, 1.6, .03), woodOf('#d9564f'), s * .42, 1.4, 0); r.rotation.z = -s * .69; house.add(r); });
  add(bake(house), 3.6, 0, -2.7);
  const hb = new THREE.Box3(V(cx + 2.75, 0, -3.5), V(cx + 4.45, 1.8, -1.9)); nav.addBox(ri, hb, true);
  nav.addBox(ri, new THREE.Box3(V(cx - 7.05, 0, -1.65), V(cx - 5.55, .26, .65)), true); nav.addBox(ri, new THREE.Box3(V(cx + 4.4, -1, 2.3), V(cx + 6.4, .05, 3.7)), true);
  scene.updateMatrixWorld(true);
}

export function createGarden(ctx) {
  const { scene, dog, nav, cxOf, SALON, GARDEN, walkDog, burst, state, save, emit, care, mischief, pointAt, showRoom, dogRoom, getRoom, talk, tasks } = ctx;
  const { go, wait, stop } = tasks;
  const gx = cxOf(GARDEN), sx = cxOf(SALON);
  buildScenery(scene, nav, GARDEN, gx);

  // ---------- Puerta ----------
  let hits = state.garden ? THROWS : 0;
  const doors = [makeDoor(new THREE.MeshBasicMaterial({ map: tex.sky() })), makeDoor(mat('#8c5a6e', { roughness: 1 }))];
  doors[0].g.position.set(sx + DOOR_X, 0, -3.97); doors[1].g.position.set(gx + DOOR_X, 0, -3.97);
  doors.forEach(d => scene.add(d.g));
  const button = document.querySelector('.room-btn[data-room="jardin"]');
  const isOpen = () => hits >= THROWS;
  function refresh() { doors.forEach(d => d.set(hits)); button.classList.toggle('locked', !isOpen()); }
  refresh();
  const doorSpot = (ri) => V(cxOf(ri) + DOOR_X, 0, -3.4);
  const doorMid = () => V(sx + DOOR_X, 1.2, -3.85);

  function hitDoor() {
    if (isOpen()) return;
    hits++;
    const at = doorMid();
    if (!isOpen()) { sfx.crack(); burst(at, 10, ['#ffffff', '#d8f3ff']); refresh(); talk('¡Casi, casi! ¡Otra vez!'); return; }
    sfx.shatter(); sfx.crash(1);
    mischief.shards(at, SALON, 34, glassBit, 3);
    burst(at, 26, ['#ffffff', '#d8f3ff', '#9be2ff']);
    state.garden = true; save(); refresh();
    emit('glass');
    setTimeout(() => { button.classList.remove('hint'); void button.offsetWidth; button.classList.add('hint'); }, 600);
  }
  const glassBit = new THREE.MeshPhysicalMaterial({ color: '#bfeaff', roughness: .05, transparent: true, opacity: .7, clearcoat: 1, side: THREE.DoubleSide });
  const soilBit = mat('#6b4423', { roughness: 1 });
  function mend() { if (!hits) return; hits = 0; state.garden = false; save(); refresh(); }

  function tapDoor() {
    if (isOpen()) { showRoom(getRoom() === GARDEN ? 'salon' : 'jardin'); return; }
    if (held) { throwAt(doorMid(), SALON, hitDoor); return; }
    // sin bola no se rompe: da con la pata y busca la bola
    go(doorSpot(SALON), () => { dog.faceLock = Math.PI; wait(.5, () => { dog.faceLock = null; pointAt(hintSpot(), 5); }); dog.jump(); sfx.tap(); });
  }

  // ---------- Bola pesada ----------
  const ball = new THREE.Group();
  ball.add(mesh(G.sphere(BALL_R), mat('#3b4fd8', { physical: true, roughness: .12, clearcoat: 1 })));
  [[-.05, .05], [.05, .05], [0, -.04]].forEach(([x, y]) => { const h = mesh(G.sphere(.026, 12, 8), mat('#141a4a')); h.position.set(x, y, 0).setZ(Math.sqrt(BALL_R ** 2 - x * x - y * y)); ball.add(h); });
  scene.add(ball);
  let held = false, ballRoom = SALON, vel = null, fly = null;
  function ballHome() { ballRoom = SALON; vel = null; fly = null; scene.add(ball); ball.scale.setScalar(1); ball.position.set(sx + BALL_HOME[0], BALL_R, BALL_HOME[1]); held = false; }
  ballHome();
  function release() {
    const p = ball.getWorldPosition(V());
    scene.add(ball); ball.scale.setScalar(1); ball.position.copy(p);
    held = false; ballRoom = dogRoom();
  }
  function drop() { if (held) { release(); vel = V(0, .5, .8); } }
  function tapBall() {
    if (held) { drop(); return; }
    go(V(ball.position.x, 0, ball.position.z + .3), () => {
      if (fly || ball.position.distanceTo(dog.root.position) > 1.2) return;
      held = true; vel = null;
      dog.mouth.add(ball); ball.position.set(0, -.02, .16); ball.rotation.set(0, 0, 0);
      ball.scale.setScalar(1 / dog.mouth.getWorldScale(V()).x);
      sfx.pop(); dog.happy(.8);
      if (!isOpen() && getRoom() === SALON) pointAt(doorMid(), 4);
    });
  }
  function throwAt(p, ri, onHit) {
    const s = nav.standBefore(ri, p); s.z += 1.1;
    while (!nav.isFree(ri, s.x, s.z) && s.z < 3.2) s.z += .1;
    s.z = Math.min(3.2, s.z);
    go(s, () => {
      dog.faceLock = Math.atan2(p.x - dog.root.position.x, p.z - dog.root.position.z);
      wait(.3, () => {
        if (!held) { dog.faceLock = null; return; }
        release(); dog.jump(); sfx.throwBall(); setTimeout(sfx.whoosh, 80);
        fly = { from: ball.position.clone(), to: p.clone(), t: 0, d: .5, onHit };
      });
    });
  }
  function stepBall(dt) {
    if (held) { if (care.busy() || mischief.busy() || mischief.momHere()) drop(); return; }
    if (fly) {
      fly.t += dt;
      const k = Math.min(1, fly.t / fly.d);
      ball.position.lerpVectors(fly.from, fly.to, k); ball.position.y += Math.sin(k * Math.PI) * .45;
      ball.rotation.x -= dt * 9;
      if (k < 1) return;
      const f = fly; fly = null; dog.faceLock = null;
      vel = V((Math.random() < .5 ? -1 : 1) * rand(1, 1.7), 1.2, rand(2, 2.8)); // rebota hacia un lado, sin quedar detrás de Bizcocho
      f.onHit();
      return;
    }
    if (!vel) return;
    vel.y -= 14 * dt;
    ball.position.addScaledVector(vel, dt);
    ball.rotation.x += vel.z * dt / BALL_R; ball.rotation.z -= vel.x * dt / BALL_R;
    const c = cxOf(ballRoom), p = ball.position;
    if (p.y < BALL_R) { p.y = BALL_R; if (vel.y < -1.5) sfx.crash(.35); vel.y = -vel.y * .3; if (Math.abs(vel.y) < .5) vel.y = 0; vel.x *= 1 - dt * 2; vel.z *= 1 - dt * 2; }
    p.x = Math.max(c - LIM_X, Math.min(c + LIM_X, p.x)); p.z = Math.max(-3.5, Math.min(2.4, p.z));
    // no se queda dentro de un mueble
    if (p.y <= BALL_R && !nav.isFree(ballRoom, p.x, p.z)) vel.z = Math.max(vel.z, 1);
    else if (p.y <= BALL_R && vel.lengthSq() < .04) vel = null;
  }

  // ---------- Cavar ----------
  const digs = DIG.map(([x, z]) => {
    const mound = mesh(G.sphere(.42, 24, 14), soilBit, gx + x, 0, z); mound.scale.y = .42;
    const hole = new THREE.Group(); hole.position.set(gx + x, 0, z);
    const dark = new THREE.Mesh(new THREE.CircleGeometry(.4, 28), new THREE.MeshBasicMaterial({ color: '#2a180d' })); dark.rotation.x = -Math.PI / 2; dark.position.y = .015;
    const rim = mesh(G.torus(.42, .1), soilBit); rim.rotation.x = Math.PI / 2; rim.scale.z = .6; hole.add(dark, rim);
    hole.visible = false;
    scene.add(mound, hole);
    return { mound, hole, at: V(gx + x, .2, z), done: false };
  });
  function setDug(d, v) { d.done = v; d.mound.visible = !v; d.hole.visible = v; }
  function dig(d) {
    go(V(d.at.x, 0, d.at.z + .5), () => {
      dog.faceLock = Math.PI; dog.setPose('chew', 1.5);
      for (let i = 0; i < 4; i++) wait(.25 + i * .3, () => { sfx.dig(); mischief.shards(d.at, GARDEN, 5, soilBit, .5); });
      wait(1.5, () => {
        dog.faceLock = null; setDug(d, true);
        state.needs.dirt = Math.min(1, state.needs.dirt + .2);
        dog.happy(1); sfx.bark(); emit('dig');
      });
    });
  }

  function update(dt) {
    stepBall(dt);
  }

  function pickables(ri) {
    const list = [];
    if (ri === SALON || ri === GARDEN) [.55, 1.45, 2.2].forEach(y => list.push({ c: V(cxOf(ri) + DOOR_X, y, -3.8), r: .75, bias: -.3, tap: tapDoor }));
    if (!held && !fly && ballRoom === ri) list.push({ c: ball.position.clone(), r: .45, bias: 1.7, tap: tapBall });
    if (ri === GARDEN) digs.filter(d => !d.done).forEach(d => list.push({ c: d.at, r: .55, bias: .3, tap: () => dig(d) }));
    return list;
  }
  // qué hay que tocar para romper la puerta
  function hintSpot() {
    if (held) return doorMid();
    if (ballRoom !== SALON) { ballHome(); burst(ball.position, 12); }
    return ball.position.clone().add(V(0, .6, 0));
  }

  return {
    update, pickables, isOpen, mend, doorSpot, hintSpot,
    busy: () => !!fly,
    holding: () => held,
    throwAt,
    digSpot: () => (digs.find(d => !d.done) || digs[0]).at.clone().add(V(0, .6, 0)),
    tidy: (ri) => { if (ri === GARDEN) digs.forEach(d => setDug(d, false)); if (ri === SALON && !held && !fly) ballHome(); },
    refill: () => { if (digs.every(d => d.done)) digs.forEach(d => setDug(d, false)); },
    reset: () => { stop(); ballHome(); mend(); digs.forEach(d => setDug(d, false)); },
  };
}
