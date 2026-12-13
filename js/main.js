// Bizcocho busca sus huesos 3D — motor del juego.
import * as THREE from '../vendor/three.min.js';
import { RoomEnvironment } from '../vendor/three.min.js';
import { OBJECTS, FURNITURE, makeBone, mat, mesh, G } from './models.js';
import { ROOM_W, ROOM_H, BACK, FRONT, GAP, STEP, WALK, DIVIDER, PASS } from './house.js';
import { WALLS, FLOORS, roomMat, plane, contact, fitTextures, bake } from './surfaces.js';
import { decorate, trims, createDaylight } from './decor.js';
import { tex, emojiTex } from './textures.js';
import { Dog, WARDROBE, SLOTS, DOG_SCALE } from './dog.js';
import { createNav } from './nav.js';
import { sfx, audio, setMuted } from './audio.js';
import { createCare, DEFAULT_NEEDS } from './care.js';
import { createMischief } from './mischief.js';
import { createParrot } from './parrot.js';
import { createTasks } from './tasks.js';
import { createGarden } from './garden.js';
import { createClimb } from './climb.js';
import { createToys } from './toys.js';
import { createBallPit } from './ballpit.js';
import { createRobot } from './robot.js';
import { createBadges, validBadges } from './badges.js';

const TOTAL_BONES = 10;
const SAVE_KEY = 'bizcocho3d-v1';
const $ = (s) => document.querySelector(s);
const rand = (a, b) => a + Math.random() * (b - a);

// ---------- Estado guardado ----------
const DEFAULT_OUTFIT = { hat: 'none', glasses: 'none', neck: 'collar', body: 'none' };
const state = (() => {
  try {
    const s = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (s && Array.isArray(s.found)) return { found: s.found, outfit: { ...DEFAULT_OUTFIT, ...s.outfit }, muted: !!s.muted, needs: { ...DEFAULT_NEEDS, ...s.needs }, badges: validBadges(s.badges), garden: !!s.garden };
  } catch (e) {}
  return { found: [], outfit: { ...DEFAULT_OUTFIT }, muted: false, needs: { ...DEFAULT_NEEDS }, badges: validBadges(), garden: false };
})();
let wiped = false; // partida borrada: no volver a guardar la vieja antes de recargar
const save = () => { if (wiped) return; try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch (e) {} };
setMuted(state.muted);

// ---------- Render ----------
const holder = $('#scene');
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
let pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
renderer.setPixelRatio(pixelRatio);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = .95;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
holder.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color('#ffe3ee');
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture;
scene.environmentIntensity = .4;

const camera = new THREE.PerspectiveCamera(40, 1, .1, 120);
const hemi = new THREE.HemisphereLight('#fff6ea', '#e6c9ff', 1.1);
scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff1dc', 2.4);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -9.5, right: 9.5, top: 9, bottom: -9, near: 1, far: 30 });
sun.shadow.bias = -.0004;
sun.shadow.normalBias = .03;
scene.add(sun, sun.target);

// ---------- Casa de muñecas ----------
const ROOMS = [
  {
    id: 'salon', color: '#ff8fb1',
    wall: () => WALLS.stripes('#eab4ae', '#e2a39f', '#7c9a76', '#fff0e2'), floor: () => FLOORS.planks('#9c6248'), low: ['panel', 1.15, '#fff1de'],
    furniture: [
      ['shelf', [.5, 2.3, -3.72], [2.8]], ['sofa', [2.3, 0, -3.1]],
    ],
    objs: [
      { k: 'frame', p: [2.3, 2.2, -3.94], bone: 's1' },
      { k: 'books', p: [-.5, 2.35, -3.7] },
      { k: 'vase', p: [.5, 2.35, -3.7], bone: 's2' },
      { k: 'clock', p: [1.4, 2.35, -3.7] },
      { k: 'teddy', p: [1.5, .77, -2.95], bone: 's3' },
      { k: 'yarn', p: [3.1, .77, -2.9] },
      { k: 'cushion', p: [2.3, .77, -3.0], c: '#ffd23f' },
      { k: 'plant', p: [4.3, 0, -1.6] },
      { k: 'radio', p: [-4.0, 0, -2.4], ry: .4 },
      { k: 'balloon', p: [.5, 0, -3.4] },
      { k: 'tv', p: [5.7, .77, -3.5] },
      { k: 'cushion', p: [6.05, .78, -.85], ry: -1.25, c: '#5f6ea8' },
    ],
  },
  {
    id: 'cocina', color: '#ffd84a',
    wall: () => WALLS.citrus('#f7dd9a', '#eeb34a', '#8fae6a'), floor: () => FLOORS.tiles('#f7ead2', '#7fb5ad'), low: ['tiles', 1.95, '#fdf3e0', '#f3dcb4'],
    furniture: [
      ['fridge', [-4.0, 0, -3.3]], ['window', [-1.2, 2.75, -3.95], [1.6, 1.4, '#e07a5f']],
      ['table', [-.1, 0, -.4]], ['chair', [-1.75, 0, -.4], [], Math.PI / 2], ['chair', [1.55, 0, -.4], ['#ff9fbf'], -Math.PI / 2],
      ['counter', [3.0, 0, -3.4]],
    ],
    objs: [
      { k: 'magnet', p: [-3.7, 1.6, -2.74] },
      { k: 'honey', p: [-4.0, 2.7, -3.3], bone: 'c1' },
      { k: 'cake', p: [-.7, 1.12, -.5], bone: 'c2' },
      { k: 'apple', p: [-.05, 1.12, -.25] },
      { k: 'milk', p: [.45, 1.12, -.75] },
      { k: 'banana', p: [.85, 1.12, -.3], ry: .5 },
      { k: 'pan', p: [2.1, 1.3, -3.4], ry: .3 },
      { k: 'teapot', p: [3.1, 1.3, -3.45] },
      { k: 'can', p: [4.0, 1.3, -3.4], bone: 'c3' },
      { k: 'basket', p: [3.6, 0, .4] },
      { k: 'vase', p: [-6.55, 1.2, -.85] },
      { k: 'can', p: [6.3, 1.35, -3.3] },
    ],
  },
  {
    id: 'cuarto', color: '#7cc8ff',
    wall: () => WALLS.night('#5f7fb8', '#ffe3a1'), floor: () => FLOORS.planks('#d9ab78'), low: ['panel', 1.05, '#fbeee0'],
    furniture: [
      ['bed', [2.3, 0, -2.85]], ['nightstand', [-.2, 0, -3.4]], ['shelf', [-2.9, 2.3, -3.72], [2.4]],
      ['window', [2.3, 2.9, -3.95], [1.6, 1.2, '#f2a9c1']], ['bulbs', [-2.5, 4.6, -3.85], [6]],
    ],
    objs: [
      { k: 'gift', p: [-3.7, 2.35, -3.7], bone: 'r1' },
      { k: 'duck', p: [-2.9, 2.35, -3.7], ry: .5 },
      { k: 'trophy', p: [-2.1, 2.35, -3.7] },
      { k: 'lamp', p: [-.2, .8, -3.45] },
      { k: 'cloud', p: [1.15, .98, -2.85] },
      { k: 'unicorn', p: [2.7, .9, -2.7], ry: -.4, bone: 'r2' },
      { k: 'openbook', p: [3.5, .9, -2.4], ry: .3 },
      { k: 'ball', p: [-3.1, 0, .9], bone: 'r3' },
      { k: 'train', p: [.7, 0, .3], ry: .4 },
      { k: 'cushion', p: [1.9, .9, -2.75], c: '#7fdcc8' },
      { k: 'teddy', p: [5.75, .62, 1.15], ry: -.8 },
      { k: 'books', p: [5.8, 1.4, -3.4] },
    ],
  },
  {
    id: 'bano', color: '#7fdcc8',
    wall: () => WALLS.plain('#f6e5cf'), floor: () => FLOORS.hexes('#f4faf7', '#4fa8a3'), low: ['tiles', 2.35, '#8fd0c8', '#7cc4bc'],
    furniture: [
      ['sink', [-1.6, 0, -3.5]], ['mirror', [-1.6, 2.4, -3.92]], ['towels', [-.1, 2.0, -3.88]],
      ['window', [.2, 3.5, -3.95], [1.0, .8, '#79c7c0']], ['bathmat', [2.2, 0, -.9]],
    ],
    objs: [
      { k: 'shampoo', p: [1.0, 1.0, -3.0] },
      { k: 'shampoo2', p: [1.35, 1.0, -3.0] },
      { k: 'duck', p: [3.2, 1.0, -1.7], ry: .6 },
      { k: 'cup', p: [-2.2, 1.12, -3.6] },
      { k: 'paper', p: [-4.4, 0, -2.4], bone: 's4' },
      { k: 'paper', p: [4.6, 0, -3.2] },
      { k: 'ball', p: [4.9, 0, -.2] },
    ],
  },
  {
    id: 'juegos', color: '#ff9f6b',
    wall: () => WALLS.confetti('#ffe3c2', ['#f2a07b', '#8cc7c2', '#f3c65b', '#9db4ea']), floor: () => FLOORS.planks('#dcae7c'), low: ['panel', 1.0, '#7fc0bb'],
    furniture: [],
    objs: [
      { k: 'tower', p: [-3.4, 0, .1] },
      { k: 'train', p: [-1.6, 0, 1.5], ry: .5 },
      { k: 'balloon', p: [.6, 0, -3.4] },
      { k: 'ball', p: [-.6, 0, -1.6] },
      { k: 'teddy', p: [-5.1, .1, .1], ry: .7 },
      { k: 'unicorn', p: [5.85, 1.56, -3.6], ry: -.4 },
      { k: 'duck', p: [-5.6, 2.27, -3.6], ry: .5 },
      { k: 'gift', p: [-4.9, 2.27, -3.6] },
      { k: 'cushion', p: [5.9, .7, -1.1], ry: -1, c: '#f3c65b' },
      { k: 'openbook', p: [4.4, 0, .9], ry: -.5 },
    ],
  },
  {
    id: 'armario', color: '#c99a6b',
    wall: () => WALLS.hearts('#f3c3d0', '#df8fa8'), floor: () => FLOORS.parquet('#c98f5c'), low: ['panel', 1.15, '#fff3ec'],
    furniture: [
      ['wardrobe', [0, 0, -3.3]], ['mirror', [-3.6, 2.2, -3.92]], ['mirror', [3.6, 2.2, -3.92]],
      ['bulbs', [0, 4.75, -3.85], [9]],
    ],
    objs: [
      { k: 'plant', p: [-4.3, 0, -3.3] },
      { k: 'balloon', p: [4.3, 0, -3.3] },
    ],
  },
  {
    id: 'jardin', color: '#8fd16a', outdoor: true, furniture: [], // el decorado está en garden.js
    objs: [
      { k: 'gnome', p: [1.1, 0, -2.6], ry: -.2 },
      { k: 'gnome', p: [-4.3, 0, -1.2], ry: .4, c: '#ffb020' },
      { k: 'flowers', p: [-1.2, 0, -3.3] },
      { k: 'flowers', p: [-.2, 0, -3.3], c: '#9b5de5' },
      { k: 'flowers', p: [4.4, 0, -.5], c: '#ff8a5c' },
      { k: 'watercan', p: [-4.2, 0, -2.7], ry: -.4 },
      { k: 'ball', p: [2.3, 0, .6] },
    ],
  },
];
const roomIndex = Object.fromEntries(ROOMS.map((r, i) => [r.id, i]));
const SALON = 0, GARDEN = ROOMS.length - 1, HOUSE = GARDEN; // dentro de casa: de 0 a HOUSE - 1
const cxOf = (i) => (i === GARDEN ? 9 : i) * STEP; // el jardín va aparte; se llega por la puerta de cristal
const nav = createNav({ cxOf, count: ROOMS.length, width: ROOM_W, zMin: -3.55, zMax: WALK.front });
const SOLID = ['sofa', 'fridge', 'chair', 'counter', 'bed', 'nightstand', 'sink', 'wardrobe']; // por debajo de la mesa sí se pasa
const SUPPORT = [...SOLID, 'table', 'shelf'];

const fixtures = {}; // muebles que funcionan: 'habitación.mueble'
const DEPTH = FRONT - BACK, MID = (FRONT + BACK) / 2, WALL_D = DIVIDER - BACK;
const daylight = []; // ventanas de los lados por donde entra el sol: [x, z, hacia dónde, ancho]
// Sombra de contacto bajo todo lo que se apoya en el suelo
const floorBox = new THREE.Box3(), vtx = new THREE.Vector3();
function solidBox(o) { // hueco que ocupa a la altura del perrito (las hojas y pantallas de arriba no estorban)
  o.updateMatrixWorld(true);
  const b = new THREE.Box3(), top = floorBox.setFromObject(o).max.y;
  o.traverse(m => { if (!m.isMesh || m.isInstancedMesh) return; const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) if (vtx.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld).y < .4) b.expandByPoint(vtx); });
  b.max.y = top; return b;
}
function addFurniture(room, i) {
  const cx = cxOf(i), put = (o, x, y, z, ry = 0) => { o.position.set(cx + x, y, z); o.rotation.y = ry; scene.add(o); return o; };
  const flat = (w, h, m, x, y, z, ry = 0) => { const o = put(new THREE.Mesh(plane(w, h), m), x, y, z, ry); o.receiveShadow = true; return o; };
  const W = ROOM_W + GAP, H2 = ROOM_H / 2, zs = (BACK + DIVIDER) / 2, half = ROOM_W / 2;
  const floor = flat(W, DEPTH, roomMat(room.floor(), W, DEPTH, [1, 1, 0, 1], { roughness: .62, open: MID - DIVIDER, reach: .8 }), 0, 0, MID);
  floor.rotation.x = -Math.PI / 2;
  const ceiling = flat(W, DEPTH, roomMat({ color: '#fff4e6' }, W, DEPTH, [.7, .7, 1, 0], { reach: 1.4 }), 0, ROOM_H, MID); ceiling.rotation.x = Math.PI / 2;
  // paredes: la del fondo y los dos lados, con su papel
  const paper = room.wall(), len = (s) => i === 0 && s < 0 || i === HOUSE - 1 && s > 0 ? DEPTH : WALL_D;
  flat(ROOM_W, ROOM_H, roomMat(paper, ROOM_W, ROOM_H, [1, 1, .8, 1]), 0, H2, BACK);
  for (const s of [-1, 1]) { const L = len(s); flat(L, ROOM_H, roomMat(paper, L, ROOM_H, s < 0 ? [0, 1, .8, 1] : [1, 0, .8, 1]), s * (half - .005), H2, BACK + L / 2, -s * Math.PI / 2); }
  // zócalo alto (panelado o azulejo) y moldura del techo
  const [kind, h, c, c2] = room.low, T = new THREE.Group();
  const along = (f) => { // el mismo adorno por el fondo y los lados, saltándose la puerta de cristal
    const runs = room.id === 'salon' ? [[-half, garden0 - .98], [garden0 + .98, half]] : [[-half, half]];
    runs.forEach(([a, b]) => { const o = f(b - a); o.position.set((a + b) / 2, 0, BACK); T.add(o); });
    [-1, 1].forEach(s => { const o = f(len(s)); o.position.set(s * half, 0, BACK + len(s) / 2); o.rotation.y = -s * Math.PI / 2; T.add(o); });
  };
  const line = '#fff6ea';
  if (kind === 'panel') along(L => trims.wainscot(L, h, c));
  else {
    const t = FLOORS.tiles(c, c2, 1.2, 4);
    along(L => { const g = new THREE.Group(), p = new THREE.Mesh(plane(L, h), roomMat(t, L, h, [.6, .6, 1, 0], { roughness: .22, reach: .6 })); p.position.set(0, h / 2, .02); p.receiveShadow = true; p.userData.live = true; g.add(p, mesh(G.box(L, .09, .07, .025), mat(line, { roughness: .3 }), 0, h + .02, .03), trims.skirting(L, line)); return g; });
  }
  const top = (L, x, z, ry) => { const o = trims.crown(L, line); o.position.set(x, ROOM_H, z); o.rotation.y = ry; T.add(o); };
  top(ROOM_W, 0, BACK, 0); [-1, 1].forEach(s => top(len(s), s * half, BACK + len(s) / 2, -s * Math.PI / 2));
  T.traverse(o => { if (o.isMesh) o.castShadow = false; });
  put(bake(T), 0, 0, 0);
  for (const [name, p, args = [], ry = 0] of room.furniture) {
    let f = FURNITURE[name](...args);
    f.traverse(o => { if (o.isMesh) o.receiveShadow = true; });
    if (Object.keys(f.userData).length) fitTextures(f); else f = bake(f);
    put(f, p[0], p[1], p[2], ry);
    fixtures[`${room.id}.${name}`] = f;
    if (SUPPORT.includes(name)) nav.add(i, f, SOLID.includes(name));
    if (name === 'table') { const s = contact(2.6, 1.5, .4); s.position.x = cx + p[0]; s.position.z = p[2]; scene.add(s); }
  }
  for (const { o, solid } of decorate(room.id)) {
    put(o, o.position.x, o.position.y, o.position.z, o.rotation.y);
    if (o.userData.live) flames.push(o);
    if (solid) nav.addBox(i, solidBox(o), true);
  }
  SUNNY[room.id].forEach(([s, z]) => daylight.push([cx + s * half, z, -s, 1.8]));
}
const garden0 = -2.75;  // la puerta de cristal del salón
const SUNNY = { salon: [[1, -.4]], cocina: [[1, -.4]], cuarto: [[-1, -.4]], bano: [[1, -.4], [-1, -.4]], juegos: [[1, -.4]], armario: [[-1, -.4]] };
const flames = [];

function buildHouse() {
  ROOMS.forEach((r, i) => { if (!r.outdoor) addFurniture(r, i); });
  const total = STEP * HOUSE, left = -STEP / 2, right = left + total, shell = new THREE.Group();
  const core = mat('#fff1de', { roughness: .7 }), trim = mat('#fff6ea', { roughness: .4 });
  shell.add(mesh(G.box(total + .8, .5, DEPTH + .4, .1), core, left + total / 2, -.27, MID));
  // tabiques, con su pilar en el canto: se pasa de una habitación a otra por delante
  for (let i = 0; i < HOUSE - 1; i++) {
    const x = cxOf(i) + STEP / 2;
    shell.add(mesh(G.box(GAP - .01, ROOM_H, WALL_D, .01), core, x, ROOM_H / 2, BACK + WALL_D / 2), mesh(G.box(.46, ROOM_H, .22, .04), trim, x, ROOM_H / 2, DIVIDER), mesh(G.box(.58, .34, .34, .04), trim, x, .17, DIVIDER), mesh(G.box(.6, .26, .36, .05), trim, x, ROOM_H - .13, DIVIDER));
  }
  [left - .15, right + .15].forEach(x => shell.add(mesh(G.box(.3, ROOM_H, DEPTH, .02), core, x, ROOM_H / 2, MID)));
  const o = bake(shell); scene.add(o);
}
buildHouse();

// ---------- Objetos que se pueden tirar ----------
const things = [];
const box3 = new THREE.Box3(), v3 = new THREE.Vector3(), q = new THREE.Quaternion(), e3 = new THREE.Euler();

function spawnThings() {
  ROOMS.forEach((room, ri) => {
    room.objs.forEach(def => {
      const g = fitTextures(OBJECTS[def.k](def.c));
      g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      g.position.set(cxOf(ri) + def.p[0], def.p[1], def.p[2]);
      g.rotation.y = def.ry || 0;
      scene.add(g);
      g.updateMatrixWorld(true);
      box3.setFromObject(g);
      const center = box3.getCenter(new THREE.Vector3());
      const size = box3.getSize(new THREE.Vector3());
      things.push({
        g, def, room: ri, roomId: room.id,
        home: { pos: g.position.clone(), quat: g.quaternion.clone() },
        centerOff: center.sub(g.position),
        radius: Math.max(.42, Math.max(size.x, size.y, size.z) * .62),
        state: 'rest', vel: new THREE.Vector3(), ang: new THREE.Vector3(), t: 0, wiggle: 0, hits: 0,
      });
    });
  });
}
spawnThings();

function thingCenter(t, out) { return out.copy(t.centerOff).applyQuaternion(q.copy(t.g.quaternion).multiply(t.home.quat.clone().invert())).add(t.g.position); }

function knock(t) {
  if (t.def.k === 'balloon' && t.state === 'rest') {
    t.state = 'float'; t.t = 0;
    t.vel.set(rand(-.3, .3), 1.4, .6);
    sfx.boing();
    return;
  }
  if (t.state === 'gone' || t.state === 'float') return;
  const first = t.state === 'rest';
  t.state = 'fly'; t.t = 0; t.wiggle = 0;
  if (first) {
    t.vel.set(rand(.4, 1.2) * (Math.random() < .5 ? -1 : 1), rand(2, 3), rand(1.2, 1.9)); // cae cerca, sin salirse de plano
    if (t.def.p[2] < -3.85) t.vel.set(rand(-.6, .6), 1.2, 1.7); // cuadro de la pared
    sfx.whoosh();
  } else {
    t.vel.set(rand(-1.5, 1.5), rand(3, 4), rand(-.5, 1.5));
    sfx.boing();
  }
  t.ang.set(rand(-7, 7), rand(-5, 5), rand(-7, 7));
  t.impacts = 0;
  if (first) emit('knock', t.def.k);
  if (first && t.def.bone && !state.found.includes(t.def.bone)) revealBone(t);
}

function stepThing(t, dt) {
  if (t.state === 'float') {
    t.t += dt;
    t.g.position.addScaledVector(t.vel, dt);
    t.g.rotation.z = Math.sin(t.t * 5) * .15;
    if (t.t > 1.3) {
      thingCenter(t, v3); burst(v3, 22, ['#ff3d6e', '#ffd23f', '#ffffff']);
      sfx.balloon(); emit('pop', t.def.k);
      t.g.visible = false; t.state = 'gone';
    }
    return;
  }
  if (t.state === 'rest' && t.wiggle > 0) {
    t.wiggle -= dt;
    e3.set(0, 0, Math.sin(t.wiggle * 22) * .18 * Math.min(1, t.wiggle));
    t.g.quaternion.copy(t.home.quat).multiply(q.setFromEuler(e3));
    t.g.position.y = t.home.pos.y + Math.abs(Math.sin(t.wiggle * 11)) * .06;
    if (t.wiggle <= 0) { t.g.quaternion.copy(t.home.quat); t.g.position.copy(t.home.pos); }
    return;
  }
  if (t.state !== 'fly') return;
  t.t += dt;
  t.vel.y -= 14 * dt;
  t.g.position.addScaledVector(t.vel, dt);
  const a = t.ang.length();
  if (a > 1e-4) { q.setFromAxisAngle(v3.copy(t.ang).divideScalar(a), a * dt); t.g.quaternion.premultiply(q); }
  t.g.updateMatrixWorld(true);
  box3.setFromObject(t.g);
  // suelo
  if (box3.min.y < 0) {
    t.g.position.y -= box3.min.y;
    if (t.vel.y < 0) {
      const impact = -t.vel.y;
      if (impact > 1.2) { sfx.crash(Math.min(1, impact / 6)); if (t.impacts++ === 0) puff(t.g.position); }
      else if (impact > .5) sfx.tap(.6);
      t.vel.y = impact * .38;
      t.vel.x *= .62; t.vel.z *= .62;
      t.ang.multiplyScalar(.5);
    }
  }
  // paredes de la habitación
  const cx = cxOf(t.room), lim = ROOM_W / 2 - .2;
  if (box3.min.x < cx - lim) { t.g.position.x += cx - lim - box3.min.x; t.vel.x = Math.abs(t.vel.x) * .5; }
  if (box3.max.x > cx + lim) { t.g.position.x -= box3.max.x - (cx + lim); t.vel.x = -Math.abs(t.vel.x) * .5; }
  if (box3.min.z < BACK + .15) { t.g.position.z += BACK + .15 - box3.min.z; t.vel.z = Math.abs(t.vel.z) * .5; }
  if (box3.max.z > 3) { t.g.position.z -= box3.max.z - 3; t.vel.z = -Math.abs(t.vel.z) * .5; }
  const onFloor = box3.min.y < .02;
  if ((onFloor && t.vel.lengthSq() < .08) || t.t > 5) {
    t.state = 'down'; t.vel.set(0, 0, 0); t.ang.set(0, 0, 0);
  } else if (onFloor) {
    t.ang.multiplyScalar(1 - Math.min(1, dt * 3));
  }
}

function tidy(ri) {
  things.filter(t => t.room === ri && (t.state !== 'rest' || !t.g.visible)).forEach(restore);
}
function restore(t) {
  thingCenter(t, v3); if (t.g.visible) burst(v3, 6, ['#ffffff']);
  t.g.position.copy(t.home.pos); t.g.quaternion.copy(t.home.quat); t.g.visible = true;
  t.state = 'rest'; t.vel.set(0, 0, 0); t.ang.set(0, 0, 0);
  thingCenter(t, v3); burst(v3, 8, ['#ffffff', '#fff59d']);
}

// ---------- Huesos ----------
const bones = [];
const glowTex = tex.glow();
function revealBone(t) {
  if (bones.some(b => b.id === t.def.bone)) return;
  const g = makeBone();
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
  glow.scale.set(1.5, 1.5, 1);
  const holder = new THREE.Group();
  holder.add(glow, g);
  const base = t.home.pos.clone();
  thingCenter({ ...t, g: { position: t.home.pos, quaternion: t.home.quat } }, v3);
  // sale de donde estaba la cosa y cae delante, al alcance de Bizcocho
  holder.position.set(v3.x, Math.max(base.y + .35, .45), Math.max(base.z, -3.5) + .15);
  const land = nav.standBefore(t.room, v3); land.x += rand(-.3, .3); land.y = .42;
  holder.scale.setScalar(.001);
  scene.add(holder);
  const b = { id: t.def.bone, room: t.room, holder, bone: g, glow, t: 0, from: holder.position.clone(), land };
  bones.push(b);
  setTimeout(() => { sfx.pop(); burst(holder.position, 16); }, 200);
}
function stepBones(dt) {
  bones.forEach(b => {
    b.t += dt;
    const s = b.t < .5 ? elasticOut(Math.min(1, b.t / .5)) : 1;
    b.holder.scale.setScalar(Math.max(.001, s));
    b.bone.rotation.y += dt * 2;
    b.bone.rotation.z = Math.sin(b.t * 3) * .2;
    const f = Math.max(0, Math.min(1, (b.t - .3) / .6));
    b.holder.position.lerpVectors(b.from, b.land, f);
    b.holder.position.y += Math.sin(f * Math.PI) * .5 + Math.sin(b.t * 3) * .05;
    b.glow.material.opacity = .65 + Math.sin(b.t * 5) * .3;
  });
}
const elasticOut = (x) => x === 1 ? 1 : 2 ** (-10 * x) * Math.sin((x * 10 - .75) * (2 * Math.PI) / 3) + 1;

function collectBone(b) {
  bones.splice(bones.indexOf(b), 1);
  if (!state.found.includes(b.id)) state.found.push(b.id);
  save();
  sfx.found();
  dog.happy(2);
  walkDogNear(b.holder.position, .3, 5);
  burst(b.holder.position, 24);
  // el hueso vuela al marcador de arriba
  const p = b.holder.position.clone().project(camera);
  const rect = renderer.domElement.getBoundingClientRect();
  const sx = rect.left + (p.x + 1) / 2 * rect.width, sy = rect.top + (1 - p.y) / 2 * rect.height;
  scene.remove(b.holder);
  const slot = document.querySelector('#paw .bones');
  const fly = document.createElement('div');
  fly.className = 'flybone'; fly.innerHTML = BONE_SVG;
  const w = 90;
  Object.assign(fly.style, { left: sx - w / 2 + 'px', top: sy - w / 4 + 'px', width: w + 'px', height: w / 2 + 'px' });
  document.body.appendChild(fly);
  requestAnimationFrame(() => requestAnimationFrame(() => {
    const to = slot.getBoundingClientRect();
    Object.assign(fly.style, { left: to.left + 'px', top: to.top + 'px', width: to.width + 'px', height: to.height + 'px' });
  }));
  setTimeout(() => {
    fly.remove(); renderBones(); sfx.pop();
    if (state.found.length >= TOTAL_BONES) setTimeout(win, 700);
  }, 850);
}

// ---------- Partículas ----------
const sparkTex = tex.sparkle();
const particles = [];
function burst(pos, n = 14, colors = ['#fff59d', '#ffffff', '#ffd23f', '#ff9ec3']) {
  for (let i = 0; i < n; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: sparkTex, color: colors[i % colors.length], blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
    s.position.copy(pos);
    const sz = rand(.15, .32); s.scale.set(sz, sz, 1);
    const a = rand(0, Math.PI * 2), up = rand(.5, 3.2);
    particles.push({ s, v: new THREE.Vector3(Math.cos(a) * rand(.8, 2.4), up, Math.sin(a) * rand(.8, 2.4)), life: rand(.6, 1.1), max: 1, g: 4 });
    scene.add(s);
  }
}
const puffTex = tex.puff();
function puff(pos) {
  for (let i = 0; i < 8; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: '#ffffff', depthWrite: false, transparent: true, opacity: .7 }));
    s.position.set(pos.x, .1, pos.z);
    s.scale.set(.4, .4, 1);
    const a = i / 8 * Math.PI * 2;
    particles.push({ s, v: new THREE.Vector3(Math.cos(a) * 1.2, .3, Math.sin(a) * 1.2), life: .6, max: .6, g: 0, grow: 1.5 });
    scene.add(s);
  }
}
const heartTex = emojiTex('💗'), emojiTexs = { '💗': heartTex };
function emojis(pos, e, n = 4) {
  const map = emojiTexs[e] ||= emojiTex(e);
  for (let i = 0; i < n; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, depthWrite: false, transparent: true }));
    s.position.set(pos.x + rand(-.4, .4), pos.y + rand(0, .3), pos.z + rand(-.2, .2));
    s.scale.set(.4, .4, 1);
    particles.push({ s, v: new THREE.Vector3(rand(-.3, .3), rand(1.2, 1.8), 0), life: 1.3 + i * .1, max: 1.3, g: -.3 });
    scene.add(s);
  }
}
const hearts = (pos) => emojis(pos, '💗');
function stepParticles(dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life -= dt;
    p.v.y -= p.g * dt;
    p.s.position.addScaledVector(p.v, dt);
    if (p.grow) p.s.scale.multiplyScalar(1 + p.grow * dt);
    p.s.material.opacity = Math.max(0, Math.min(1, p.life / p.max * 1.4));
    if (p.life <= 0) { scene.remove(p.s); p.s.material.dispose(); particles.splice(i, 1); }
  }
}

// Confeti 3D para la fiesta final
let confetti = null;
function startConfetti() {
  if (confetti) scene.remove(confetti.mesh);
  const n = 260;
  const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(.12, .2), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: .5 }), n);
  const cols = ['#ff5fa2', '#ffd23f', '#66d17a', '#3d8bfd', '#9b5de5', '#ff9f43'].map(c => new THREE.Color(c));
  const data = [];
  const c = camTarget;
  for (let i = 0; i < n; i++) {
    m.setColorAt(i, cols[i % cols.length]);
    data.push({ p: new THREE.Vector3(c.x + rand(-6, 6), rand(4, 9), c.z + rand(-3, 4)), r: new THREE.Euler(rand(0, 6), rand(0, 6), rand(0, 6)), s: rand(1, 2.2), w: rand(2, 6) });
  }
  scene.add(m);
  confetti = { mesh: m, data, t: 0 };
}
const dummy = new THREE.Object3D();
function stepConfetti(dt) {
  if (!confetti) return;
  confetti.t += dt;
  confetti.data.forEach((d, i) => {
    d.p.y -= d.s * dt;
    d.p.x += Math.sin(confetti.t * 2 + i) * dt * .4;
    d.r.x += d.w * dt; d.r.y += d.w * .7 * dt;
    if (d.p.y < 0 && confetti.t < 6) d.p.y += 8;
    dummy.position.copy(d.p); dummy.rotation.copy(d.r); dummy.updateMatrix();
    confetti.mesh.setMatrixAt(i, dummy.matrix);
  });
  confetti.mesh.instanceMatrix.needsUpdate = true;
  if (confetti.t > 10) { scene.remove(confetti.mesh); confetti = null; }
}

// ---------- Perrito ----------
const dog = new Dog();
dog.wear(state.outfit);
dog.root.traverse(o => { if (o.isMesh && o.material && !o.material.transparent) o.castShadow = true; });
dog.root.position.set(-1.5, 0, 1.2);
scene.add(dog.root);

function roomAt(x) { return x > HOUSE * STEP ? GARDEN : clampN(Math.round(x / STEP), 0, HOUSE - 1); }
function dogRoom() { return roomAt(dog.root.position.x); }
function legs(from, a, b, target) {
  if (a === b) return nav.route(b, from, target);
  // cruza por la parte de delante, por donde están los pasos
  const z = PASS, side = Math.sign(cxOf(b) - from.x), pts = [];
  const out = new THREE.Vector3(from.x, 0, z), entry = new THREE.Vector3(cxOf(b) - side * (ROOM_W / 2 - .8), 0, z);
  if (from.z < z - .05) pts.push(...nav.route(a, from, out));
  return [...pts, entry, ...nav.route(b, entry, target)];
}
function walkDog(target, speed = 3.2, onArrive = null) {
  const ri = current, here = dogRoom(), at = dog.root.position;
  const down = climb.wayDown(), from = down || at, first = down ? [down] : []; // si está subido a algo, antes baja
  nav.clamp(target, ri);
  const fast = (to) => Math.max(speed, Math.abs(to.x - from.x) / 1.6);
  if ((here === GARDEN) !== (ri === GARDEN)) {
    // por la puerta de cristal
    const inside = here === GARDEN ? GARDEN : SALON, door = garden.doorSpot(inside);
    dog.goTo([...first, ...legs(from, here, inside, door)], Math.max(4.5, fast(door)), () => {
      at.copy(garden.doorSpot(inside === GARDEN ? SALON : GARDEN));
      lookYaw = 0; snapCamera();
      const f = $('#flash'); f.classList.remove('on'); void f.offsetWidth; f.classList.add('on');
      walkDog(target, speed, onArrive);
    });
    return;
  }
  dog.goTo([...first, ...legs(from, here, ri, target)], here === ri ? speed : fast(target), onArrive);
}
function walkDogNear(p, off = .5, speed = 4.2) {
  const t = new THREE.Vector3(p.x, 0, p.z + off);
  if (t.x > dog.root.position.x) t.x -= .3; else t.x += .3;
  walkDog(t, speed);
}

// ---------- Encargos: Bizcocho va hasta cada cosa tocada y la tira al llegar ----------
const PAUSE = .16;    // se gira hacia la cosa antes de saltar
const errands = [];   // cosas tocadas que esperan su turno
let sniff = null;     // lo último que ha tirado: se acerca a olerlo
let errand = null;    // { t, path, hitT }: a por la que va ahora (hitT: ya ha llegado y está saltando)
function askKnock(t) {
  if (t.state !== 'rest' && t.state !== 'down') return;
  if (garden.holding()) { // con la bola en la boca, se la lanza
    garden.throwAt(thingCenter(t, new THREE.Vector3()), t.room, () => {
      if (t.state !== 'rest' && t.state !== 'down') return;
      knock(t); setTimeout(() => { if (t.state !== 'float') mischief.smash(t); }, 180);
    });
    return;
  }
  if (t.state === 'rest') t.wiggle = .5; // se nota el toque aunque el perrito aún no haya llegado
  sfx.step();
  if ((errand && errand.t === t) || errands.includes(t)) return;
  errands.push(t);
}
function clearErrands() {
  errands.length = 0; sniff = null;
  if (errand && errand.hitT != null) dog.faceLock = null;
  errand = null;
}
function stepErrands(dt) {
  if (mode !== 'room' || mischief.momHere()) { clearErrands(); return; }
  if (errand && errand.hitT != null) {
    const { t } = errand;
    errand.hitT -= dt;
    if (errand.hitT > 0) return;
    if (!errand.leapt) {
      const p = thingCenter(t, v3);
      errand.leapt = true;
      errand.hitT = dog.leap(p.y - dog.root.position.y - .5, Math.hypot(p.x - dog.root.position.x, p.z - dog.root.position.z) - .4);
      return;
    }
    errand = null;
    if (!care.busy()) dog.faceLock = null;
    if (t.state === 'rest') { knock(t); sniff = climb.on ? null : t; setTimeout(sfx.bark, 150); }
    return;
  }
  // otra cosa le ha cambiado el camino (un hueso, la comida...): lo retoma después
  if (errand && dog.path !== errand.path) { errands.unshift(errand.t); errand = null; }
  if (errand || care.busy() || mischief.busy() || busyHere() || dog.jumpT > 0) return;
  if (!errands.length) {
    if (!sniff || sniff.state === 'fly') return;
    if (sniff.state === 'down' && sniff.g.position.z > dog.root.position.z + .5) {
      const p = sniff.g.position, side = p.x > dog.root.position.x ? -1 : 1;
      walkDog(new THREE.Vector3(p.x + side * .85, 0, p.z + .1), 3.5);
    }
    sniff = null;
    return;
  }
  const t = errands.shift();
  if (t.state === 'down') { mischief.chew(t); return; }
  if (t.state !== 'rest') return;
  const arrived = () => {
    if (!errand || errand.t !== t) return;
    if (t.state !== 'rest') { errand = null; return; } // se la ha llevado por delante
    dog.faceLock = Math.atan2(t.g.position.x - dog.root.position.x, t.g.position.z - dog.root.position.z);
    errand.hitT = PAUSE;
  };
  const beside = climb.beside(t);
  if (beside) dog.goTo([beside], 4, arrived);
  else walkDog(nav.standBefore(t.room, thingCenter(t, new THREE.Vector3())), 5, arrived);
  errand = { t, path: dog.path, hitT: null };
}
// Si Bizcocho está quieto delante de algo que se puede tocar, se aparta para que se vea
let asideT = 0;
const ASIDE = [0, .8, 1.6].flatMap(z => [0, .9, -.9, 1.5, -1.5, 2.2, -2.2].map(x => [x, z])).sort((a, b) => Math.hypot(...a) - Math.hypot(...b));
function stepAside(dt) {
  if (mode !== 'room' || errand || errands.length || dog.path.length || rubbing || drag || dog.jumpT > 0 || dog.pose !== 'stand'
    || care.busy() || mischief.busy() || busyHere() || mischief.momHere() || climb.on) { asideT = 0; return; }
  if ((asideT += dt) < .6) return;
  asideT = -1.5;
  const spots = [...bones.filter(b => b.room === current).map(b => b.holder.position),
    ...things.filter(t => t.room === current && (t.state === 'down' || t.state === 'rest' && t.home.pos.y < .1)).map(t => thingCenter(t, new THREE.Vector3())),
    ...care.pickables(current).map(c => c.c).filter(p => p.y < .5)]; // cuencos, camita, empapador...
  const here = dog.root.position, depth = camera.position.z - here.z;
  // ¿la línea de la cámara a la cosa pasa por el perrito si se pone en (x, z)?
  const hidden = (x, z) => spots.reduce((sum, p) => {
    const camX = clampN(x, ...lookLimits(current, z)), camZ = z + depth;
    if (Math.hypot(p.x - x, p.z - z) < .5) return sum + 2; // justo encima
    if (p.z > z) return sum;
    const k = (camZ - z) / (camZ - p.z);
    return sum + (Math.abs(camX + (p.x - camX) * k - x) < .45 && p.z > z - 3.5 ? 1 : 0);
  }, 0);
  let best = null, score = hidden(here.x, here.z);
  if (!score) return;
  for (const [dx, dz] of ASIDE) {
    const p = nav.clamp(new THREE.Vector3(here.x + dx, 0, here.z + dz), current);
    if (Math.hypot(p.x - here.x, p.z - here.z) < .4 || !nav.isFree(current, p.x, p.z)) continue;
    const n = hidden(p.x, p.z);
    if (n < score) { score = n; best = p; }
  }
  if (best) walkDog(best, 2.6);
}
function petDog() {
  sfx.bark(); dog.happy(1.6);
  hearts(v3.copy(dog.root.position).add(new THREE.Vector3(0, 2 * DOG_SCALE, 0)));
}

// ---------- Cámara ----------
let care = null, mischief = null, badges = null, garden = null, tasks = null, toys = null, climb = null, pit = null, robot = null;
const busyHere = () => tasks.busy() || garden.busy() || climb.busy();
function emit(on, arg) { if (badges) badges.emit(on, arg); }
let current = 0;
let mode = 'intro'; // intro | room | wardrobe | win
const camPos = new THREE.Vector3(), camTarget = new THREE.Vector3();
const wantPos = new THREE.Vector3(), wantTarget = new THREE.Vector3();
function viewport() { const r = holder.getBoundingClientRect(); return { w: r.width || 1, h: r.height || 1 }; }
let lookYaw = 0;       // giro al arrastrar el dedo
let focusAt = null, focusT = 0;
// la cámara se va un momento a mirar algo (pistas, flecha)
function focus(pos, sec = 1.8) { focusAt = pos.clone(); focusT = sec; }
let wantFov = 40;
const clampN = (v, a, b) => Math.max(a, Math.min(b, v));
// Hasta dónde se mueve la cámara a los lados: en el paso de delante se asoma a la habitación vecina
const SIDE = ROOM_W / 2 - 1.6;
function lookLimits(ri, z) {
  const out = THREE.MathUtils.smoothstep(z, DIVIDER - .8, DIVIDER + .4) * (STEP / 2 - SIDE), cx = cxOf(ri);
  return [cx - SIDE - (ri > 0 && ri < HOUSE ? out : 0), cx + SIDE + (ri < HOUSE - 1 ? out : 0)];
}
function computeView() {
  const { w, h } = viewport();
  const aspect = w / h;
  const cx = cxOf(current), p = dog.root.position;
  wantFov = mode === 'room' ? 50 : 40;
  const tanV = Math.tan(THREE.MathUtils.degToRad(wantFov / 2));
  const bathing = care && care.activity && care.activity.type === 'bath';
  if (mode === 'room' && mischief && mischief.momHere()) {
    // mamá es muy alta: se ve la habitación entera
    const d = Math.max(2.6 / tanV, 4.2 / (tanV * aspect)) * 1.25;
    wantTarget.set(cx + clampN(p.x - cx, -4, 4), 1.35, .2);
    wantPos.copy(wantTarget).addScaledVector(new THREE.Vector3(0, .25, 1).normalize(), d);
  } else if (mode === 'room') {
    // detrás de Bizcocho, a poca altura
    const d = Math.max(bathing ? 5.4 : 4.5, 2.3 / (tanV * aspect));
    const [left, right] = lookLimits(dogRoom(), p.z);
    wantTarget.set(clampN(p.x, left, right), bathing ? 1.7 : .95, p.z - .3);
    wantTarget.y += dog.body.position.y * DOG_SCALE * .4 + Math.max(0, p.y - .65) * .6; // acompaña los saltos altos
    if (focusT > 0) { wantTarget.x += (clampN(focusAt.x, left, right) - wantTarget.x) * .75; wantTarget.z += (Math.max(-2.4, focusAt.z) - wantTarget.z) * .5; }
    wantPos.set(Math.sin(lookYaw) * d, d * .24, Math.cos(lookYaw) * d).add(wantTarget);
    wantPos.x = clampN(wantPos.x, left - 1.2, right + 1.2); // sin atravesar las paredes
  } else {
    // primer plano del perrito (intro, armario, fiesta)
    const portrait = aspect < 1;
    const d = (portrait ? 5.2 / Math.max(.6, aspect) * .75 : 4.6) * (mode === 'win' ? 1.35 : 1);
    wantTarget.set((mode === 'wardrobe' && !portrait ? 1.15 : 0), 1.05 - (portrait && mode === 'wardrobe' ? .7 : 0), 0).multiplyScalar(DOG_SCALE).add(p);
    wantTarget.y += (mode === 'win' ? .2 : 0) - p.y; // sitio para el «¡Bravo!»
    wantPos.copy(wantTarget).addScaledVector(new THREE.Vector3(0, .32, 1).normalize(), d * DOG_SCALE);
  }
}
function snapCamera() { computeView(); camPos.copy(wantPos); camTarget.copy(wantTarget); }

// ---------- UI ----------
const BONE_SVG = `<svg viewBox="0 0 100 50" xmlns="http://www.w3.org/2000/svg">
  <path d="M22 14 C14 0 -4 6 4 20 C-4 32 12 44 22 34 L78 34 C88 44 104 32 96 20 C104 6 86 0 78 14 Z"
    fill="#fffaf0" stroke="#d9c7a3" stroke-width="4" stroke-linejoin="round"/></svg>`;
function renderBones() {
  const n = Math.min(state.found.length, TOTAL_BONES), el = $('#paw');
  $('#paw .num').textContent = `${n}/${TOTAL_BONES}`;
  el.setAttribute('aria-label', `${n} de ${TOTAL_BONES} huesos`);
  el.classList.remove('bump'); void el.getBoundingClientRect(); if (n) el.classList.add('bump');
}

function setRoom(ri, m) {
  current = ri; mode = m;
  document.querySelectorAll('.room-btn').forEach(b => b.classList.toggle('active', b.dataset.room === ROOMS[ri].id));
  $('#wpanel').hidden = mode !== 'wardrobe';
  $('#tidy').hidden = mode === 'wardrobe';
  $('#ball').hidden = $('#jump').hidden = mode === 'wardrobe';
}
// Pasar a otra habitación a pie: Bizcocho sigue su camino y la cámara va con él
function enterRoom(ri) {
  if (ri === current && mode === 'room') return;
  if (ri !== current) care.onRoomChange(ri);
  clearErrands(); focusT = 0;
  setRoom(ri, 'room');
  resetIdle();
}
function walkTo(p, speed) { enterRoom(roomAt(p.x)); walkDog(p.clone(), speed); }

function showRoom(id) {
  if (id === 'jardin' && !garden.isOpen()) { showRoom('salon'); care.pointAt(garden.hintSpot(), 5); return; } // antes hay que romper la puerta
  const ri = roomIndex[id];
  const changed = ri !== current || mode !== 'room' && mode !== 'wardrobe';
  if (care) care.onRoomChange(ri);
  clearErrands();
  lookYaw = 0; focusT = 0;
  setRoom(ri, id === 'armario' ? 'wardrobe' : 'room');
  if (mode === 'wardrobe') {
    renderWardrobe();
    walkDog(new THREE.Vector3(cxOf(ri), 0, .7), 4);
  } else if (changed && dogRoom() !== ri) {
    walkDog(new THREE.Vector3(cxOf(ri) + (id === 'cuarto' ? -.1 : -1.5), 0, id === 'cuarto' ? 1.5 : 1.2), 4); // sin pisar la camita
  }
  sfx.whoosh();
  resetIdle();
}

let wardrobeTab = 'hat';
function renderWardrobe() {
  const tabs = $('#tabs');
  tabs.innerHTML = '';
  SLOTS.forEach(slot => {
    const b = document.createElement('button');
    b.textContent = WARDROBE[slot].icon;
    b.classList.toggle('active', slot === wardrobeTab);
    b.addEventListener('pointerdown', () => { wardrobeTab = slot; sfx.step(); renderWardrobe(); });
    tabs.appendChild(b);
  });
  const dice = document.createElement('button');
  dice.textContent = '🎲';
  dice.addEventListener('pointerdown', () => {
    SLOTS.forEach(slot => { const it = WARDROBE[slot].items; state.outfit[slot] = it[Math.floor(Math.random() * it.length)].id; });
    dressed();
    SLOTS.forEach(slot => { if (state.outfit[slot] !== 'none') emit('wear', slot); });
  });
  tabs.appendChild(dice);
  const items = $('#items');
  items.innerHTML = '';
  WARDROBE[wardrobeTab].items.forEach(it => {
    const b = document.createElement('button');
    b.textContent = it.icon;
    b.classList.toggle('on', state.outfit[wardrobeTab] === it.id);
    b.addEventListener('pointerdown', () => { state.outfit[wardrobeTab] = it.id; dressed(it.id !== 'none'); if (it.id !== 'none') emit('wear', wardrobeTab); });
    items.appendChild(b);
  });
}
function dressed(bark = true) {
  save(); dog.wear(state.outfit); renderWardrobe();
  sfx.pop(); if (bark) setTimeout(sfx.bark, 160);
  dog.happy(1.2);
  burst(v3.copy(dog.root.position).add(new THREE.Vector3(0, .7, .15)), 18);
}

// Pistas si pasa un rato sin encontrar nada
let idleT = 0, wanderT = 0;
function resetIdle() { idleT = 0; wanderT = 0; }
function hint() {
  if (state.found.length >= TOTAL_BONES) return;
  if (mode === 'room') {
    const vis = bones.find(b => b.room === current);
    if (vis) { focus(vis.holder.position); burst(vis.holder.position, 10); return; }
    const hidden = things.filter(t => t.room === current && t.state === 'rest' && t.def.bone && !state.found.includes(t.def.bone));
    if (hidden.length) {
      const t = hidden[Math.floor(Math.random() * hidden.length)];
      t.wiggle = 2.2; sfx.step(); focus(t.g.position, 2.2);
      thingCenter(t, v3); burst(v3, 6);
      return;
    }
  }
  const next = ROOMS.findIndex(r => r.objs.some(o => o.bone && !state.found.includes(o.bone)));
  if (next >= 0) {
    const btn = document.querySelector(`.room-btn[data-room="${ROOMS[next].id}"]`);
    btn.classList.remove('hint'); void btn.offsetWidth; btn.classList.add('hint');
  }
}

// ---------- Cuidados ----------
const SKY = new THREE.Color('#a9dfff');
care = createCare({
  scene, dog, state, save, burst, hearts, walkDog, cxOf, roomIndex, hemi, sun, camera, renderer, heartTex, nav, focus, emit,
  sky: () => dogRoom() === GARDEN && SKY,
  goRoom: (id) => { if (ROOMS[current].id !== id || mode !== 'room') showRoom(id); },
  getMode: () => mode, getCurrent: () => current,
});

mischief = createMischief({
  scene, dog, things, cxOf, walkDog, roomAt, burst, hearts, camera, renderer, care, state, ROOMS,
  getMode: () => mode, getCurrent: () => current, showRoom, tidyRoom: (i) => { tidy(i); garden.tidy(i); toys.tidy(i); pit.tidy(i); }, emit, climb: () => climb,
});

tasks = createTasks({ dog, walkDog, care, mischief });
garden = createGarden({
  scene, dog, nav, cxOf, SALON, GARDEN, walkDog, burst, state, save, emit, care, mischief, showRoom, dogRoom, pointAt: care.pointAt,
  getRoom: () => current, talk: (text) => badges.talk(text), tasks,
});

toys = createToys({
  scene, dog, nav, cxOf, roomIndex, fixtures, tasks, burst, emojis, hearts, emit, state, mischief, things, knock, dogRoom,
});

pit = createBallPit({ scene, dog, nav, cxOf, roomIndex, tasks, burst, hearts, emit, state });
robot = createRobot({ scene, dog, cxOf, nav, HOUSE, roomAt, dogRoom, legs, things, tasks, care, mischief, burst, emojis, hearts, emit, bones });

climb = createClimb({
  dog, nav, cxOf, roomIndex, dogRoom, things, knock, tasks, care, burst, clearErrands,
  onTop: (s) => { if (s.rip && badges.wants('rip', s.rip)) care.pointAt(furnitureSpot(), 7); },
});
// Punto del sofá o de la cama que no tapa Bizcocho
const furnitureSpot = () => new THREE.Vector3(cxOf(current) + (dog.root.position.x - cxOf(current) > 2.3 ? 1.5 : 3.1), 1.2, -2.6);

const parrot = createParrot({ scene, nav, cxOf, rooms: ROOMS, dog });
badges = createBadges({
  state, save, things, restore, showRoom, mischief, care, garden, toys, parrot, focus, pointAt: care.pointAt,
  getRoom: () => ROOMS[current] && ROOMS[current].id, getMode: () => mode,
  openTab: (slot) => { wardrobeTab = slot; showRoom('armario'); },
  spot: (k) => k === 'rug' ? new THREE.Vector3(-1.3, 0, .8) : k === 'glass' ? garden.hintSpot() : k === 'dig' ? garden.digSpot()
    : ['piano', 'fridge', 'washer', 'birds'].includes(k) ? toys.spot(k)
    : k === 'pit' ? pit.spot() : k === 'robot' ? (robot.come(current), robot.spot())
    : furnitureSpot(),
  floorAhead: () => { const cx = cxOf(current); return new THREE.Vector3(cx + (dog.root.position.x > cx ? -2.5 : 2.5), .3, 1.5); },
  celebrate: () => { sfx.fanfare(); startConfetti(); dog.happy(3); },
});

// sombras de contacto y luz de las ventanas, cuando ya está todo colocado
ROOMS.forEach((r, i) => nav.boxes(i).forEach(b => {
  if (b.min.y > .2) return;
  const s = contact(b.max.x - b.min.x, b.max.z - b.min.z); s.position.x = (b.min.x + b.max.x) / 2; s.position.z = (b.min.z + b.max.z) / 2; scene.add(s);
}));
const sunbeams = createDaylight(scene, daylight);

// ---------- Toques ----------
const ray = new THREE.Raycaster();
const ndc = new THREE.Vector2();
const sphere = new THREE.Sphere();
const hitPt = new THREE.Vector3();
const floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const backPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 3.5);
function aim(x, y) {
  const r = renderer.domElement.getBoundingClientRect();
  ndc.set((x - r.left) / r.width * 2 - 1, -(y - r.top) / r.height * 2 + 1);
  ray.setFromCamera(ndc, camera);
}
// Punto del suelo bajo el dedo; si apunta a la pared, el pie de la pared
function floorUnder() {
  if ((ray.ray.intersectPlane(floorPlane, hitPt) && hitPt.z > -3.5) || ray.ray.intersectPlane(backPlane, hitPt)) return hitPt.clone().setY(0);
  return null;
}
// ¿Un tabique tapa esta cosa de la habitación de al lado?
function behindWall(p, ri) {
  const c = camera.position, wall = cxOf(ri) + (p.x > c.x ? -1 : 1) * STEP / 2, k = (wall - c.x) / (p.x - c.x);
  return k > 0 && k < 1 && c.z + (p.z - c.z) * k < DIVIDER;
}
// Un toque actúa al levantar el dedo; si se arrastra, gira la cámara; si se deja el dedo en el suelo, Bizcocho corre hacia él.
const HOLD = .3;
let drag = null; // { id, x, y, yaw, moved, tap, floor, held, run }
function leaveForWalk() {
  const act = care.activity;
  if (act && act.type === 'pee') return false;
  clearErrands(); focusT = 0;
  if (mischief.busy()) mischief.stop();
  tasks.stop();
  if (act) care.interrupt();
  return true;
}
function stepRun(dt) {
  if (!drag || !drag.floor || drag.moved || mischief.momHere()) return;
  drag.held += dt;
  if (!drag.run) { if (drag.held < HOLD || !leaveForWalk()) return; drag.run = true; drag.next = 0; }
  resetIdle();
  if ((drag.next -= dt) > 0) return;
  drag.next = .15;
  aim(drag.x, drag.y);
  const p = floorUnder();
  if (p && Math.hypot(p.x - dog.root.position.x, p.z - dog.root.position.z) > .4) walkTo(p, 5);
}
renderer.domElement.addEventListener('pointerdown', (ev) => {
  if (drag) return;
  if (mode !== 'room' && mode !== 'wardrobe') return;
  audio(); resetIdle();
  aim(ev.clientX, ev.clientY);
  let best = null, bestD = Infinity;
  const consider = (center, radius, kind, ref, bias = 0) => {
    sphere.set(center, radius);
    if (ray.ray.intersectSphere(sphere, hitPt)) {
      const d = hitPt.distanceTo(ray.ray.origin) - bias;
      if (d < bestD) { bestD = d; best = { kind, ref }; }
    }
  };
  const momHere = mischief.momHere();
  if (mode === 'room' && !momHere) {
    // la habitación de ahora y las de al lado, si se ven
    const here = dogRoom();
    for (const ri of new Set([current, here, here - 1, here + 1])) {
      if (!ROOMS[ri] || (ri === GARDEN) !== (here === GARDEN)) continue;
      const see = (p) => ri === here || !behindWall(p, ri);
      const add = (c, bias = 0) => see(c.c) && consider(c.c, c.r, 'care', { tap: () => { enterRoom(ri); c.tap(); } }, c.bias ?? bias);
      garden.pickables(ri).forEach(c => add(c));
      toys.pickables(ri).forEach(c => add(c));
      pit.pickables(ri).forEach(c => add(c));
      robot.pickables(ri).forEach(c => add(c));
      bones.filter(b => b.room === ri && see(b.holder.position)).forEach(b => consider(b.holder.position, .6, 'bone', b, 1.5));
      things.filter(t => t.room === ri && t.g.visible && t.state !== 'gone').forEach(t => { const c = thingCenter(t, new THREE.Vector3()); if (see(c)) consider(c, t.radius, 'thing', t, .9); }); // por delante de la bañera y los muebles grandes
      care.pickables(ri).forEach(c => add(c, .2));
      badges.pickables(ROOMS[ri].id).forEach(c => add(c));
      const top = climb.pick(ray.ray, ri);
      // el primer toque lo sube; ya arriba, al sofá y a la cama les da un mordisco
      if (top && top.d < bestD && see(top.at)) {
        const { s } = top;
        bestD = top.d;
        best = { kind: 'care', ref: { tap: () => { enterRoom(ri); if (climb.on === s && s.rip && mischief.canRip(s.rip)) { clearErrands(); mischief.rip(s.rip); } else top.tap(); } } };
      }
      if (ROOMS[ri].id === 'armario') add({ c: new THREE.Vector3(cxOf(ri), 1.3, -2.9), r: 1.3, bias: -1, tap: () => showRoom('armario') });
    }
  }
  [.32, .72].forEach(y => consider(v3.copy(dog.root.position).add(new THREE.Vector3(0, y, .05)), .36, 'dog', dog, 1)); // ajustado, para no quitarle el toque a lo que tiene al lado
  const act = care.activity;
  if (best) {
    if (best.kind === 'bone') onTap(ev, () => { if (bones.includes(best.ref)) { enterRoom(best.ref.room); collectBone(best.ref); } });
    else if (best.kind === 'thing') onTap(ev, () => {
      // Bizcocho va hasta allí: la tira o, si ya está en el suelo, la destroza
      if (care.activity && ['sleep', 'bath'].includes(care.activity.type)) care.interrupt();
      enterRoom(best.ref.room);
      askKnock(best.ref);
    });
    else if (best.kind === 'care') onTap(ev, () => best.ref.tap());
    else {
      // tocar al perrito: despierta, se enjabona o ladra; arrastrar el dedo = caricias
      rubbing = { x: ev.clientX, y: ev.clientY };
      if (act && act.type === 'sleep') care.wake();
      else if (act && act.type === 'bath') care.scrub(1);
      else if (!act || act.type === 'fetch') petDog();
    }
    return;
  }
  if (momHere) return;
  const p = floorUnder();
  onTap(ev, () => {
    if (!p || !leaveForWalk()) return;
    walkTo(p, 3.4);
    sfx.step();
  });
  drag.floor = true;
});
function onTap(ev, tap) { drag = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, yaw: lookYaw, moved: false, held: 0, tap }; }
let rubbing = null;
renderer.domElement.addEventListener('pointermove', (ev) => {
  if (drag && ev.pointerId === drag.id) {
    if (drag.run) { drag.x = ev.clientX; drag.y = ev.clientY; return; }
    const dx = ev.clientX - drag.x;
    if (Math.hypot(dx, ev.clientY - drag.y) > 24) drag.moved = true;
    if (drag.moved && mode === 'room') lookYaw = clampN(drag.yaw - dx / viewport().w * 2.4, -1.1, 1.1);
  }
  if (!rubbing) return;
  const d = Math.hypot(ev.clientX - rubbing.x, ev.clientY - rubbing.y);
  rubbing = { x: ev.clientX, y: ev.clientY };
  care.rub(d);
});
const endRub = (ev) => {
  if (drag && ev.pointerId === drag.id) { const d = drag; drag = null; if (!d.moved && !d.run && ev.type === 'pointerup' && (mode === 'room' || mode === 'wardrobe') && !mischief.momHere()) d.tap(); }
  if (rubbing) care.rubEnd(); rubbing = null;
};
renderer.domElement.addEventListener('pointerup', endRub);
renderer.domElement.addEventListener('pointercancel', endRub);
renderer.domElement.addEventListener('pointerleave', endRub);

// ---------- Fin y reinicio ----------
function win() {
  mode = 'win';
  $('#wpanel').hidden = true;
  sfx.fanfare(); setTimeout(sfx.bark, 900); setTimeout(sfx.bark, 1500);
  startConfetti();
  dog.goTo([]);
  $('#win').hidden = false;
  $('#bar').hidden = true;
}
function restart() {
  state.found = []; save();
  bones.splice(0).forEach(b => scene.remove(b.holder));
  ROOMS.forEach((r, i) => { tidy(i); toys.tidy(i); pit.tidy(i); });
  mischief.reset(); garden.reset(); care.clearPuddles(null);
  $('#win').hidden = true;
  $('#bar').hidden = false;
  renderBones();
  showRoom('salon');
}

// ---------- Bucle principal ----------
let last = performance.now();
let frameAcc = 0, frames = 0;
function resize() {
  const { w, h } = viewport();
  renderer.setSize(w, h, false);
  renderer.domElement.style.width = w + 'px'; renderer.domElement.style.height = h + 'px';
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
resize();
snapCamera();

function loop() {
  const now = performance.now(); const dt = Math.min(.05, (now - last) / 1000); last = now;
  computeView();
  const k = 1 - Math.exp(-dt * 3.2);
  camPos.lerp(wantPos, k); camTarget.lerp(wantTarget, k);
  camera.position.copy(camPos); camera.lookAt(camTarget);
  if (Math.abs(camera.fov - wantFov) > .01) { camera.fov += (wantFov - camera.fov) * k; camera.updateProjectionMatrix(); }
  if (focusT > 0) focusT -= dt;
  if (dog.path.length && (!drag || drag.run)) lookYaw *= 1 - Math.min(1, dt * 1.2); // al andar, vuelve a mirar de frente

  const sx = mode === 'room' ? camTarget.x : dog.root.position.x;
  sun.position.set(sx + 4, 10, 7); sun.target.position.set(sx, 0, -1);

  dog.update(dt, camera.position);
  if (mode === 'win') { if (dog.jumpT <= 0) dog.jump(); dog.happyT = 1; }
  things.forEach(t => stepThing(t, dt));
  stepBones(dt);
  stepParticles(dt);
  stepConfetti(dt);
  care.update(dt);
  mischief.update(dt);
  garden.update(dt);
  tasks.update(dt);
  toys.update(dt);
  pit.update(dt);
  robot.update(dt);
  climb.update(dt);
  sunbeams.update(dt, dog.root.position.x, dogRoom() === GARDEN ? 0 : 1 - (care.night || 0));
  flames.forEach((f, j) => f.children.forEach((c, i) => { const w = Math.sin(now / 90 + i * 2.1 + j) * .5 + Math.sin(now / 53 + i) * .5; c.scale.set(1 + w * .12, 1 + w * .28, 1); c.position.x += (-.33 + i * .11 + w * .02 - c.position.x) * .5; }));
  parrot.goTo(Math.max(0, current)); parrot.update(dt);
  badges.update(dt);
  stepRun(dt);
  stepErrands(dt);
  stepAside(dt);

  if (mode === 'room') {
    idleT += dt; wanderT += dt;
    if (idleT > 12) { idleT = 0; hint(); }
    if (care.busy() || mischief.busy() || busyHere() || mischief.momHere() || errand || errands.length) wanderT = 0;
    if (wanderT > 7 && !dog.path.length) {
      wanderT = 0;
      if (climb.on) dog.setPose('sit', 4); // arriba se queda sentado
      else if (Math.random() < .6) walkDog(dog.root.position.clone().add(new THREE.Vector3(rand(-1.6, 1.6), 0, rand(-1.2, 1.2))), 1.6);
    }
  }

  renderer.render(scene, camera);

  // calidad adaptable: si va lento, baja la resolución
  frameAcc += dt; frames++;
  if (frameAcc > 2) {
    const avg = frameAcc / frames;
    if (avg > 1 / 40 && pixelRatio > 1) { pixelRatio = Math.max(1, pixelRatio - .25); renderer.setPixelRatio(pixelRatio); resize(); }
    frameAcc = 0; frames = 0;
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

// ---------- Botones ----------
function start() {
  audio(); sfx.bark();
  const el = document.documentElement;
  try { if (el.requestFullscreen && !document.fullscreenElement) el.requestFullscreen().catch(() => {}); } catch (e) {}
  $('#intro').hidden = true;
  $('#bar').hidden = false;
  renderBones();
  current = -1;
  showRoom('salon');
  badges.start();
}
$('#play').disabled = false;
$('#play').classList.add('ready');
$('#loading').hidden = true;
$('#play').addEventListener('click', start);
// Partida nueva: un toque pregunta y otro confirma, para que no la borren sin querer. Solo se conserva el sonido.
$('#reset').addEventListener('click', () => { $('#sure').hidden = false; });
$('#sure-no').addEventListener('click', () => { $('#sure').hidden = true; });
$('#sure-yes').addEventListener('click', () => {
  wiped = true;
  try { localStorage.setItem(SAVE_KEY, JSON.stringify({ found: [], muted: state.muted })); } catch (e) {}
  location.reload();
});
$('#again').addEventListener('click', restart);
document.querySelectorAll('.room-btn').forEach(b => b.addEventListener('pointerdown', () => {
  audio();
  if (mode === 'win') return;
  if (roomIndex[b.dataset.room] !== current || mode !== (b.dataset.room === 'armario' ? 'wardrobe' : 'room')) showRoom(b.dataset.room);
}));
$('#tidy').addEventListener('pointerdown', () => { audio(); sfx.boing(); clearErrands(); tidy(current); garden.tidy(current); toys.tidy(current); pit.tidy(current); mischief.tidy(current); care.clearPuddles(current); });
// Salto: corriendo, hacia delante; otra vez en el aire, doble; junto a un mueble, se sube
$('#jump').addEventListener('pointerdown', () => {
  audio(); resetIdle();
  if (mode !== 'room' || mischief.momHere()) return;
  const act = care.activity;
  if (act && act.type === 'sleep') { care.wake(); return; }
  if (act && ['pee', 'bath', 'eat'].includes(act.type) || climb.busy()) return;
  const s = !act && !errand && !busyHere() && !mischief.busy() && dog.jumpT <= 0 && climb.near();
  if (s) { dog.stop(); if (drag) drag.floor = false; climb.jumpOn(s); return; }
  const n = dog.bounce();
  if (n) sfx.boing();
  if (n === 2) { sfx.whoosh(); emojis(v3.copy(dog.root.position).setY(dog.root.position.y + 1), '⭐', 2); }
});
$('#ball').addEventListener('pointerdown', () => { audio(); care.throwBall(); });
const muteBtn = $('#mute');
muteBtn.textContent = state.muted ? '🔇' : '🔊';
muteBtn.addEventListener('pointerdown', () => {
  state.muted = !state.muted; setMuted(state.muted); save();
  muteBtn.textContent = state.muted ? '🔇' : '🔊';
  if (!state.muted) sfx.pop();
});
document.addEventListener('gesturestart', e => e.preventDefault());
document.addEventListener('contextmenu', e => e.preventDefault());

// Para pruebas automáticas
window.__bizcocho = { mischief, care, state, things, bones, dog, ROOMS, knock, collectBone, showRoom, get mode() { return mode; } };
