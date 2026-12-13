// El decorado de la casa: lo que viste cada habitación y no se toca. Se une en pocas mallas al montarlo.
import * as THREE from '../vendor/three.min.js';
import { mat, mesh, G, FURNITURE, plush, wood, shiny, gold, metal } from './models.js';
import { tex } from './textures.js';
import { RUGS, bake, leaves } from './surfaces.js';

const rand = (a, b) => a + Math.random() * (b - a);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const group = (...c) => { const g = new THREE.Group(); c.forEach(o => o && g.add(o)); return g; };
const at = (o, x, y, z, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; return o; };
const tilt = (o, x = 0, y = 0, z = 0) => { o.rotation.set(x, y, z); return o; };
const size = (o, x, y, z) => { o.scale.set(x, y, z); return o; };
const cream = mat('#fff3df', { roughness: .55 }), ink = mat('#2d2436', { roughness: .4 });
const glowMat = (c) => new THREE.MeshBasicMaterial({ color: c });

// ---------- Piezas ----------
function rug(s, w, d, round) {
  const m = new THREE.MeshStandardMaterial({ ...s, roughness: 1 });
  const geo = round ? new THREE.CircleGeometry(w / 2, 56) : new THREE.PlaneGeometry(w, d);
  const top = new THREE.Mesh(geo, m); top.rotation.x = -Math.PI / 2; top.position.y = .008; top.receiveShadow = true;
  const g = group(top);
  if (!round) { // flecos
    const f = new THREE.InstancedMesh(G.box(.11, .008, .03, .003), mat('#fff1d8', { roughness: 1 }), Math.floor(d / .07) * 2), o = new THREE.Object3D(); let n = 0;
    for (let i = 0; i < Math.floor(d / .07); i++) for (const s of [-1, 1]) { o.position.set(s * (w / 2 + .05), .005, -d / 2 + .04 + i * .07); o.rotation.y = rand(-.3, .3); o.updateMatrix(); f.setMatrixAt(n++, o.matrix); }
    f.receiveShadow = true; g.add(f);
  }
  return g;
}
function books(w, h = .42) { // una fila de libros
  const g = new THREE.Group(), cols = ['#b8404f', '#2f5f8f', '#e0a13a', '#4c8c6b', '#7a4f93', '#d9713f', '#f0e2c4', '#3f4a6b']; let x = -w / 2 + .03, i = rand(0, 8) | 0;
  while (x < w / 2 - .08) {
    const t = rand(.05, .11), q = h * rand(.7, 1), lean = Math.random() < .12 ? .16 : 0, c = cols[i++ % cols.length];
    const b = mesh(G.box(t, q, .26, .012), mat(c, { roughness: .7 }), x + t / 2 + lean * .2, q / 2, 0); b.rotation.z = -lean; g.add(b);
    if (t > .07) { const l = mesh(G.box(t + .004, .03, .262, .004), gold, x + t / 2, q * .75, 0); if (!lean) g.add(l); }
    x += t + .008 + lean * .5;
  }
  return g;
}
function bookcase(w, h, color, rows = 4, fill = 'books') {
  const m = wood(color), back = wood(new THREE.Color(color).offsetHSL(0, 0, -.14)), g = group(mesh(G.box(w, h, .05, .02), back, 0, h / 2, -.2), mesh(G.box(w + .14, .12, .56, .03), m, 0, h, 0), mesh(G.box(w + .06, .16, .5, .03), m, 0, .08, 0));
  [-1, 1].forEach(s => g.add(mesh(G.box(.09, h, .48, .02), m, s * (w / 2 - .04), h / 2, 0)));
  const step = (h - .2) / rows;
  for (let i = 0; i < rows; i++) {
    const y = .18 + i * step; if (i) g.add(mesh(G.box(w - .1, .06, .46, .015), m, 0, y - .03, 0));
    const H = Math.min(.46, step - .14), k = (i + (fill === 'toys' ? 1 : 0)) % 3;
    if (fill === 'jars') { for (let j = 0; j < Math.floor(w / .3); j++) g.add(at(jar(['#e9c46a', '#e07a5f', '#b5c99a', '#f2e8cf', '#a47148'][(i * 2 + j) % 5], rand(.8, 1.1)), -w / 2 + .24 + j * .3, y, .04)); }
    else if (k === 0) g.add(at(books(w - .22, H), 0, y, 0));
    else if (k === 1) { g.add(at(books(w * .45, H), -w * .22, y, 0), at(basket(w * .34, H * .8, fill === 'toys' ? ['#7cc8ff', '#ffb347', '#ff8fb1'][i % 3] : '#d6a56a'), w * .24, y, .02)); }
    else { g.add(at(books(w * .38, H), w * .25, y, 0), at(pot('#f4e3cf', .16, .62), -w * .28, y, 0)); if (w > 1.3) g.add(at(globe(), -.02, y, .02)); }
  }
  return g;
}
const jar = (c, s = 1) => { const g = group(mesh(G.cyl(.1, .1, .24, 20), mat(c, { roughness: .35 }), 0, .12, 0), mesh(G.cyl(.105, .105, .05, 20), wood('#c08a55'), 0, .26, 0), mesh(G.box(.11, .08, .01, .003), cream, 0, .12, .1)); g.scale.setScalar(s); return g; };
const globe = () => group(mesh(G.sphere(.15, 24, 18), mat('#5aa9d6', { roughness: .3 }), 0, .24, 0), size(mesh(G.sphere(.153, 12, 8), mat('#8cc17a'), .01, .25, .01), .7, .8, 1), tilt(mesh(G.torus(.18, .012), gold, 0, .24, 0), 0, 0, .4), mesh(G.cyl(.08, .1, .04), gold, 0, .02, 0));
const basket = (w, h, c) => group(mesh(G.box(w, h, .36, .06), mat(c, { map: tex.woven(), roughness: .9 }), 0, h / 2, 0), mesh(G.box(w + .03, .05, .39, .02), wood('#a06a3a'), 0, h, 0));
export function pot(color, r = .3, leafy = 1, kind = 'round') {
  const g = group(mesh(G.lathe([[0, 0], [r * .7, 0], [r, r * 1.5], [r * 1.08, r * 1.5], [r * 1.08, r * 1.75], [r * .92, r * 1.75], [r * .9, r * 1.55], [0, r * 1.55]]), mat(color, { roughness: .45 })), mesh(G.cyl(r * .9, r * .9, .02, 24), mat('#4a3020', { roughness: 1 }), 0, r * 1.56, 0));
  const greens = [mat('#3f8f56', { roughness: .6, side: THREE.DoubleSide }), mat('#5fae68', { roughness: .6, side: THREE.DoubleSide }), mat('#2f7650', { roughness: .6, side: THREE.DoubleSide })];
  const n = Math.round(11 * Math.min(1.4, leafy + .3)), L = r * 3.1 * leafy;
  for (let i = 0; i < n; i++) {
    const a = i * 2.4, up = kind === 'tall' ? rand(1.1, 1.45) : rand(.35, 1.35), leaf = mesh(leafGeo(kind), greens[i % 3], 0, r * 1.5, 0);
    leaf.scale.setScalar(L * rand(.75, 1.1)); leaf.rotation.set(0, a, 0); leaf.rotateX(-up); g.add(leaf);
  }
  return g;
}
// hoja curvada que crece hacia +z
const leafCache = {};
function leafGeo(kind) {
  if (leafCache[kind]) return leafCache[kind];
  const W = kind === 'tall' ? .1 : .24, g = new THREE.PlaneGeometry(1, 1, 4, 10), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) * 2, t = p.getY(i) + .5, w = W * Math.sin(Math.PI * Math.min(1, t * .92 + .05)) ** .7 * (t > .9 ? .5 : 1);
    p.setXYZ(i, u * w, -t * t * .38 + Math.abs(u) * w * .35, t);
  }
  g.computeVertexNormals(); return leafCache[kind] = g;
}
function frame(art, w, h, color = '#e8b04a') {
  const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: art, roughness: .7 })); p.position.z = .035; p.receiveShadow = true;
  const m = wood(color), t = .09;
  return group(mesh(G.box(w + t, h + t, .03, .01), cream, 0, 0, .01), p, mesh(G.box(w + t * 2, t, .1, .025), m, 0, h / 2 + t / 2, .04), mesh(G.box(w + t * 2, t, .1, .025), m, 0, -h / 2 - t / 2, .04), mesh(G.box(t, h + t * 2, .1, .025), m, w / 2 + t / 2, 0, .04), mesh(G.box(t, h + t * 2, .1, .025), m, -w / 2 - t / 2, 0, .04));
}
function art(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
const dot = (g, c, x, y, rx, ry = rx, a = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, 7); g.fill(); };
export const ART = {
  dog: (bg = '#2f6f8f') => art(384, 480, (g, w, h) => { // retrato de Bizcocho
    g.fillStyle = bg; g.fillRect(0, 0, w, h); for (let i = 0; i < 12; i++) { g.save(); g.translate(w / 2, h * .5); g.rotate(i * Math.PI / 6); g.fillStyle = 'rgba(255,255,255,.09)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(-40, -420); g.lineTo(40, -420); g.fill(); g.restore(); }
    dot(g, '#f3d9a4', w / 2, h * .98, 120, 130); dot(g, '#e53950', w / 2, h * .74, 92, 26); dot(g, '#8b5a2b', 86, 230, 36, 82, .3); dot(g, '#e2b878', w - 86, 230, 36, 82, -.3); dot(g, '#f3d9a4', w / 2, 220, 112, 106); dot(g, '#8b5a2b', 240, 200, 38, 42, .3);
    dot(g, '#fff4e0', w / 2, 264, 60, 46); dot(g, '#21140c', 148, 206, 17, 20); dot(g, '#21140c', 236, 206, 17, 20); dot(g, '#fff', 154, 199, 6); dot(g, '#fff', 242, 199, 6); dot(g, '#2b1d14', w / 2, 246, 21, 15); dot(g, '#ff7b9c', w / 2, 300, 18, 22);
    g.strokeStyle = '#2b1d14'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(w / 2, 260); g.lineTo(w / 2, 276); g.arc(w / 2 - 20, 276, 20, 0, Math.PI * .8); g.moveTo(w / 2, 276); g.arc(w / 2 + 20, 276, 20, Math.PI, Math.PI * .2, true); g.stroke();
  }),
  shapes: (bg, cols) => art(384, 480, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); dot(g, cols[0], 130, 170, 92); g.fillStyle = cols[1]; g.beginPath(); g.arc(250, 330, 100, Math.PI, 0); g.fill(); g.fillStyle = cols[2]; g.fillRect(60, 336, 250, 34); g.strokeStyle = cols[3]; g.lineWidth = 10; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(270, 120, 18 + i * 17, 0, 7); g.stroke(); } }),
  mountain: () => art(512, 384, (g, w, h) => { const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#f7a072'); s.addColorStop(1, '#ffe3b0'); g.fillStyle = s; g.fillRect(0, 0, w, h); dot(g, '#fff1c9', 360, 110, 44); [['#b56576', 200, [0, 130, 250, 390, 512]], ['#6d597a', 250, [0, 90, 210, 350, 512]], ['#355070', 310, [0, 160, 300, 430, 512]]].forEach(([c, y, xs], k) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, h); xs.forEach((x, i) => g.lineTo(x, y + (i % 2 ? -70 : 24) + k * 4)); g.lineTo(w, h); g.fill(); }); }),
  bone: () => art(384, 384, (g, w) => { g.fillStyle = '#f2c14e'; g.fillRect(0, 0, w, w); g.save(); g.translate(w / 2, w / 2); g.rotate(-.6); g.fillStyle = '#fffaf0'; g.beginPath(); g.roundRect(-100, -24, 200, 48, 20); g.fill(); [[-104, -26], [-104, 26], [104, -26], [104, 26]].forEach(([x, y]) => dot(g, '#fffaf0', x, y, 36)); g.restore(); }),
  abc: () => art(640, 400, (g, w, h) => { g.fillStyle = '#2e5a50'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 40; i++) g.fillRect(rand(0, w), rand(0, h), rand(40, 160), rand(4, 14)); g.font = 'bold 92px "Comic Sans MS","Chalkboard SE",cursive,sans-serif'; g.textAlign = 'center'; [['A', '#ffd6e0', 110], ['B', '#fff3b0', 230], ['C', '#bde0fe', 350]].forEach(([t, c, x]) => { g.fillStyle = c; g.fillText(t, x, 130); }); g.strokeStyle = '#fff'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.arc(520, 100, 44, 0, 7); g.stroke(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.beginPath(); g.moveTo(520 + Math.cos(a) * 58, 100 + Math.sin(a) * 58); g.lineTo(520 + Math.cos(a) * 76, 100 + Math.sin(a) * 76); g.stroke(); } g.beginPath(); g.moveTo(80, 340); g.lineTo(80, 260); g.lineTo(140, 210); g.lineTo(200, 260); g.lineTo(200, 340); g.closePath(); g.stroke(); g.beginPath(); g.ellipse(390, 300, 70, 34, 0, 0, 7); g.stroke(); g.beginPath(); g.arc(470, 262, 28, 0, 7); g.stroke(); [350, 372, 412, 432].forEach(x => { g.beginPath(); g.moveTo(x, 328); g.lineTo(x, 356); g.stroke(); }); }),
};
function floorLamp(c) { return group(mesh(G.cyl(.22, .25, .05), ink, 0, .025, 0), mesh(G.cyl(.022, .022, 2.1, 12), gold, 0, 1.05, 0), mesh(G.cyl(.24, .38, .46, 36, true), mat(c, { roughness: .9, side: THREE.DoubleSide, emissive: c, emissiveIntensity: .45 }), 0, 2.2, 0), mesh(G.sphere(.09), glowMat('#fff3c4'), 0, 2.14, 0)); }
function pendant(c, drop = 1.5) { return group(mesh(G.cyl(.012, .012, drop, 6), ink, 0, -drop / 2, 0), mesh(G.lathe([[.06, .3], [.12, .27], [.32, .06], [.36, 0], [.34, 0], [.1, .24], [.05, .27]]), mat(c, { roughness: .35, side: THREE.DoubleSide }), 0, -drop - .25, 0), mesh(G.sphere(.1), glowMat('#fff0b8'), 0, -drop - .18, 0)); }
function armchair(c, c2) {
  const m = plush(c), w = wood('#8a5a33');
  return group(mesh(G.box(1.25, .36, 1.1, .12), m, 0, .42, 0), mesh(G.box(1.3, 1.05, .3, .14), m, 0, .95, -.45), mesh(G.box(.26, .62, 1.05, .12), m, -.6, .65, 0), mesh(G.box(.26, .62, 1.05, .12), m, .6, .65, 0), mesh(G.box(.9, .2, .85, .09), plush(c2), 0, .66, .08),
    ...[[-.5, -.42], [.5, -.42], [-.5, .42], [.5, .42]].map(([x, z]) => mesh(G.cyl(.05, .03, .26), w, x, .13, z)));
}
function console_(w, color, doors = 3) {
  const m = wood(color), g = group(mesh(G.box(w, .56, .6, .04), m, 0, .44, 0), mesh(G.box(w + .08, .06, .66, .02), wood(new THREE.Color(color).offsetHSL(0, 0, .06)), 0, .74, 0));
  for (let i = 0; i < doors; i++) { const x = -w / 2 + (i + .5) * w / doors; g.add(mesh(G.box(w / doors - .07, .46, .03, .015), wood(new THREE.Color(color).offsetHSL(0, .02, i % 2 ? .04 : .08)), x, .44, .3), mesh(G.sphere(.03, 12, 8), gold, x + w / doors * .3, .46, .33)); }
  [-1, 1].forEach(s => [-.2, .2].forEach(z => g.add(mesh(G.cyl(.035, .025, .18), ink, s * (w / 2 - .15), .09, z))));
  return g;
}
function cabinet(w, h, color, rows, cols, top = '#f4ead8') { // cómodas y armarios de cocina
  const m = mat(color, { roughness: .5 }), front = mat(new THREE.Color(color).offsetHSL(0, 0, .035), { roughness: .45 }), g = group(mesh(G.box(w, h - .1, .7, .04), m, 0, h / 2 + .03, 0), mesh(G.box(w + .08, .08, .78, .025), wood(top), 0, h, 0), mesh(G.box(w - .1, .1, .6, .02), ink, 0, .05, 0)), cw = w / cols, rh = (h - .22) / rows;
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    const x = -w / 2 + (i + .5) * cw, y = .14 + (j + .5) * rh;
    g.add(mesh(G.box(cw - .07, rh - .06, .04, .02), front, x, y, .35), mesh(G.box(cw - .22, rh - .2, .02, .01), m, x, y, .37), tilt(mesh(G.capsule(.018, .14), gold, x, y + rh * .3, .41), 0, 0, Math.PI / 2));
  }
  return g;
}
function fireplace() {
  const brick = new THREE.MeshStandardMaterial({ map: brickTex(), roughness: .95 }), stone = mat('#f3e6d3', { roughness: .7 });
  const g = group(mesh(G.box(2.4, 5.2, .45, .02), brick, 0, 2.6, -.2), mesh(G.box(.5, 1.5, .7, .04), stone, -.95, .75, .05), mesh(G.box(.5, 1.5, .7, .04), stone, .95, .75, .05), mesh(G.box(2.4, .4, .7, .04), stone, 0, 1.4, .05), mesh(G.box(2.75, .14, .95, .04), wood('#8a5a33'), 0, 1.68, .08), mesh(G.box(2.6, .08, 1.1, .03), stone, 0, .04, .3), mesh(G.box(1.42, 1.16, .1, .01), mat('#2a1a1c', { roughness: 1 }), 0, .62, .04));
  [[-.2, .14, .12, .3], [.2, .14, .12, -.25], [0, .26, .1, .05]].forEach(([x, y, r, a]) => g.add(tilt(mesh(G.cyl(r * .8, r * .8, .8, 14), wood('#6b4423'), x * .6, y + .05, .26), Math.PI / 2 * 0, a, Math.PI / 2)));
  return g;
}
let brickT = null;
function brickTex() {
  if (brickT) return brickT;
  brickT = art(512, 512, (g, w, h) => { g.fillStyle = '#d9c3b0'; g.fillRect(0, 0, w, h); for (let j = 0; j < 16; j++) for (let i = -1; i < 6; i++) { const x = i * 96 + (j % 2) * 48, l = 46 + rand(-5, 6); g.fillStyle = `hsl(${12 + rand(-4, 6)},38%,${l}%)`; g.beginPath(); g.roundRect(x + 3, j * 32 + 3, 90, 26, 5); g.fill(); g.fillStyle = 'rgba(255,255,255,.13)'; g.fillRect(x + 7, j * 32 + 5, 82, 4); } });
  brickT.wrapS = brickT.wrapT = THREE.RepeatWrapping; brickT.repeat.set(1.2, 2.6); return brickT;
}
function flames() {
  const g = new THREE.Group(), cols = ['#ff7a1a', '#ffae2b', '#fff0a0'];
  for (let i = 0; i < 7; i++) { const c = new THREE.Mesh(G.cone(.15 - (i % 3) * .035, .62 - (i % 3) * .14, 10), new THREE.MeshBasicMaterial({ color: cols[i % 3], transparent: true, opacity: .9 })); c.position.set(-.33 + i * .11, .5 - (i % 3) * .04, .24 + (i % 3) * .05); g.add(c); }
  g.userData.live = true; return g;
}
function teepee(c, c2) {
  const g = new THREE.Group(), cloth = plush(c), h = 2.5, r = 1.05; cloth.side = THREE.DoubleSide;
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + Math.PI / 6, p = mesh(G.cyl(.028, .028, h + .6, 8), wood('#c9965c'), Math.sin(a) * r * .44, h / 2 + .1, Math.cos(a) * r * .44); p.lookAt(0, h * 1.9, 0); p.rotation.set(0, 0, 0); const d = V(-Math.sin(a) * r * 1.12, h + .3, -Math.cos(a) * r * 1.12).normalize(); p.quaternion.setFromUnitVectors(V(0, 1, 0), d); g.add(p); }
  const shell = new THREE.Mesh(new THREE.ConeGeometry(r, h, 6, 1, true, Math.PI * 1 / 3 - Math.PI / 6 + Math.PI / 6, Math.PI * 5 / 3), cloth); shell.position.y = h / 2; shell.castShadow = shell.receiveShadow = true; g.add(shell);
  g.add(mesh(G.cyl(.95, .95, .08, 6), plush(c2), 0, .05, 0)); [['#ffd166', -.3], ['#8ecae6', .3]].forEach(([q, x]) => g.add(size(mesh(G.sphere(.26, 20, 14), plush(q), x, .26, -.2), 1.1, .7, .8)));
  return g;
}
function bunting(w, cols, n = 11) {
  const g = new THREE.Group(), tri = new THREE.Shape([new THREE.Vector2(-.17, 0), new THREE.Vector2(.17, 0), new THREE.Vector2(0, -.36)]), geo = new THREE.ShapeGeometry(tri);
  for (let i = 0; i < n; i++) { const t = (i + .5) / n, c = cols[i % cols.length], m = new THREE.Mesh(geo, mat(c, { roughness: .9, side: THREE.DoubleSide })); m.position.set((t - .5) * w, -Math.sin(t * Math.PI) * .42, .04); m.rotation.z = -Math.cos(t * Math.PI) * .16; m.castShadow = true; g.add(m); }
  for (let i = 0; i < 20; i++) { const a = i / 20, b = (i + 1) / 20, y = (t) => -Math.sin(t * Math.PI) * .42, s = mesh(G.box(w / 20 + .02, .02, .02, .005), cream, (a + b - 1) / 2 * w, (y(a) + y(b)) / 2, .04); s.rotation.z = Math.atan2(y(b) - y(a), w / 20); g.add(s); }
  return g;
}
function beanbag(c) { return group(size(mesh(G.sphere(.55), plush(c), 0, .34, 0), 1.1, .66, 1.1), size(mesh(G.sphere(.38), plush(c), 0, .62, -.2), 1.1, .8, .7)); }
function towelRack() { const g = group(...[0, .5].map(y => tilt(mesh(G.cyl(.022, .022, 1.1, 10), metal, 0, y, .12), 0, 0, Math.PI / 2))); [['#ff9aa2', -.25, 0], ['#ffdac1', .25, 0], ['#9ad1d4', 0, .5]].forEach(([c, x, y]) => g.add(mesh(G.box(.42, .56, .07, .03), plush(c), x, y - .24, .13))); return g; }
function dressForm(c, c2) { return group(mesh(G.cyl(.24, .28, .05), wood('#8a5a33'), 0, .025, 0), mesh(G.cyl(.03, .03, 1), wood('#8a5a33'), 0, .5, 0), mesh(G.lathe([[0, .95], [.3, 1], [.24, 1.3], [.3, 1.62], [.2, 1.82], [.09, 1.86], [.08, 1.98], [0, 1.98]]), plush(c)), mesh(G.lathe([[.22, 1.28], [.25, 1.26], [.62, .55], [.6, .55]]), plush(c2)), mesh(G.torus(.235, .025), gold, 0, 1.29, 0)).rotateY(0); }
function rail() { const g = group(tilt(mesh(G.cyl(.025, .025, 2, 10), gold, 0, 1.9, 0), 0, 0, Math.PI / 2)); [-1, 1].forEach(s => g.add(mesh(G.cyl(.025, .025, 1.9, 10), gold, s, .95, 0), mesh(G.box(.06, .05, .7, .02), gold, s, .05, 0))); ['#f08a9d', '#7aa7e0', '#f3c65b', '#84c59a', '#b18ad6', '#f29b62', '#f7e6d0'].forEach((c, i) => g.add(tilt(mesh(G.box(.5, rand(.75, 1.1), .1, .045), plush(c), -.78 + i * .26, 1.35, 0), 0, Math.PI / 2 + rand(-.2, .2), 0), mesh(G.torus(.05, .009), metal, -.78 + i * .26, 1.91, 0))); return g; }
function shoes() { const g = new THREE.Group(); ['#e85d75', '#4f86d9', '#f3c65b'].forEach((c, i) => [-.08, .08].forEach(d => g.add(size(mesh(G.sphere(.1, 16, 12), shiny(c), i * .42 - .42 + d, .07, .05), .7, .65, 1.4)))); return g; }

// ---------- Elementos de obra: zócalo, molduras, vigas ----------
function wainscot(len, h, color, pw = .95) { // panelado bajo de la pared, mirando a +z
  const m = mat(color, { roughness: .5 }), n = Math.max(1, Math.round(len / pw)), g = group(mesh(G.box(len, h, .05, .01), m, 0, h / 2, 0), mesh(G.box(len, .07, .13, .025), m, 0, h + .02, .03), mesh(G.box(len, .2, .1, .03), m, 0, .1, .03));
  for (let i = 0; i < n; i++) { const x = -len / 2 + (i + .5) * len / n, w = len / n - .22, q = h - .46; [[0, q / 2, w, .035], [0, -q / 2, w, .035], [-w / 2, 0, .035, q], [w / 2, 0, .035, q]].forEach(([a, b, c, d]) => g.add(mesh(G.box(c + .02, d + .02, .03, .01), m, x + a, h / 2 + .09 + b, .035))); }
  return g;
}
function skirting(len, color) { const m = mat(color, { roughness: .5 }); return group(mesh(G.box(len, .24, .08, .025), m, 0, .12, .03)); }
const crown = (len, color) => { const m = mat(color, { roughness: .5 }); return group(mesh(G.box(len, .16, .12, .04), m, 0, -.08, .05), mesh(G.box(len, .08, .2, .03), m, 0, -.02, .09)); };
export const trims = { wainscot, skirting, crown };

// ---------- Cada habitación: [pieza, x, y, z, giro, obstáculo, alto que tapa] ----------
const WINDOW = (w, h, c) => FURNITURE.window(w, h, c);
export function decorate(id) {
  const L = []; // { o, solid }
  const put = (o, x, y, z, ry = 0, solid = false) => L.push({ o: at(o, x, y, z, ry), solid });
  if (id === 'salon') {
    put(rug(RUGS.trellis('#f3e3c8', '#5f6ea8', '#38406f'), 5, 3.5), -1.3, 0, .8);
    put(bookcase(2, 3.1, '#8f5d3b', 5), -5.75, 0, -3.65, 0, true);
    put(fireplace(), -6.72, 0, -.6, Math.PI / 2, true); put(flames(), -6.72, 0, -.6, Math.PI / 2);
    put(frame(ART.dog(), 1, 1.25), -6.4, 2.9, -.6, Math.PI / 2);
    put(jar('#e07a5f', 1.2), -6.55, 1.75, .3); put(globe(), -6.55, 1.75, -1.5);
    put(console_(2.5, '#a5673f'), 5.7, 0, -3.5, 0, true);
    put(armchair('#e9a23b', '#f6c979'), 6.1, 0, -.9, -1.25, true); put(floorLamp('#ffd9a0'), 6.5, 0, -2.2, 0, true);
    put(pot('#f6efe4', .3, .95), -4.25, 0, -3.5);
    put(WINDOW(1.9, 1.9, '#5f6ea8'), 6.97, 2.5, -.4, -Math.PI / 2);
    put(frame(ART.mountain(), 1.1, .8), 1.15, 3.35, -3.97); put(frame(ART.shapes('#f7e7ce', ['#e76f51', '#2a9d8f', '#264653', '#e9c46a']), .75, .95, '#8a5a33'), 3.6, 3.3, -3.97); put(frame(ART.bone(), .7, .7), 4.65, 2.75, -3.97);
    put(pendant('#38406f', 1), 2.2, 5.2, -1.4);
  }
  if (id === 'cocina') {
    put(rug(RUGS.rings(['#e07a5f', '#f6e7cb', '#e9b44c', '#f6e7cb']), 4, 4, true), -.1, 0, -.1);
    put(bookcase(1.8, 2.9, '#f2e2c6', 5, 'jars'), -5.8, 0, -3.65, 0, true);
    put(cabinet(1.9, 1.3, '#3f8f8a', 1, 2, '#f1dfc2'), 5.75, 0, -3.55, 0, true);
    put(group(...[-.55, 0, .55].map((x, i) => at(jar(['#e07a5f', '#f2e8cf', '#e9c46a'][i], 1.15), x, 0, 0))), 5.75, 1.35, -3.6);
    put(group(...[0, 1, 2, 3].map(i => mesh(G.box(.95, .95, .5, .04), mat(i % 2 ? '#47a09a' : '#3f8f8a', { roughness: .45 }), -1.5 + i, 0, 0)), ...[0, 1, 2, 3].flatMap(i => [mesh(G.box(.75, .75, .03, .015), mat('#55aaa4', { roughness: .45 }), -1.5 + i, 0, .25), mesh(G.sphere(.035, 12, 8), gold, -1.2 + i, -.3, .28)])), 4.9, 3.45, -3.72);
    put(group(tilt(mesh(G.cyl(.02, .02, 2.2, 10), gold), 0, 0, Math.PI / 2), ...['#cfd6dd', '#b87333', '#cfd6dd', '#b87333'].flatMap((c, i) => [mesh(G.cyl(.012, .012, .3, 6), metal, -.8 + i * .5, -.18, .05), tilt(mesh(G.cyl(.15, .13, .07, 24), mat(c, { metalness: .8, roughness: .3 }), -.8 + i * .5, -.45, .05), Math.PI / 2, 0, 0)])), 2.7, 2.55, -3.85);
    put(cabinet(2.6, 1.15, '#e9a23b', 2, 3), -6.6, 0, -.8, Math.PI / 2, true);
    put(basket(.7, .4, '#e8c48a'), -6.6, 1.2, -.2, Math.PI / 2); put(pot('#e07a5f', .17, 1), -6.6, 1.2, -1.5);
    put(frame(ART.shapes('#fff4dc', ['#f2a65a', '#e76f6f', '#4c8c6b', '#e9c46a']), .8, 1, '#8a5a33'), -6.97, 2.5, -.8, Math.PI / 2);
    put(WINDOW(1.9, 1.7, '#e07a5f'), 6.97, 2.6, -.4, -Math.PI / 2); put(pot('#fdf3e0', .34, 1.2), 6.3, 0, -1.9, 0, true);
    put(pendant('#e07a5f', 1.15), -.8, 5.2, -.8); put(pendant('#e07a5f', 1.15), .7, 5.2, -.8);
  }
  if (id === 'cuarto') {
    put(rug(RUGS.rings(['#f6c6d6', '#fff3e6', '#f2a9c1', '#fff3e6', '#f6c6d6']), 4.4, 4.4, true), -1.2, 0, .9);
    put(teepee('#fff1dc', '#f6b8c8'), -5.5, 0, -1.9, .55, true);
    put(cabinet(1.7, 1.35, '#f2a9c1', 3, 2), 5.7, 0, -3.5, 0, true); put(FURNITURE.mirror(), 5.7, 2.7, -3.9); put(jar('#f2c14e', .9), 5.2, 1.4, -3.5); put(pot('#fff6ec', .13, .9), 6.2, 1.4, -3.5);
    put(bookcase(1.9, 2.1, '#fff0da', 3, 'toys'), 6.65, 0, -.9, -Math.PI / 2, true);
    put(frame(ART.dog('#e98aa6'), .8, 1), 6.97, 3.2, -.9, -Math.PI / 2);
    put(beanbag('#f3c65b'), 5.9, 0, 1.0, -.8, true);
    put(WINDOW(1.8, 1.7, '#f2a9c1'), -6.97, 2.5, -.4, Math.PI / 2);
    put(frame(ART.bone(), .6, .6, '#fff0da'), -1.35, 3.3, -3.97); put(frame(ART.shapes('#fff4e6', ['#f2a9c1', '#8ecae6', '#ffd166', '#b48be0']), .6, .75, '#fff0da'), -.4, 3.3, -3.97);
    put(pendant('#fff0da', .9), 2.2, 5.2, -1.2);
  }
  if (id === 'bano') {
    put(rug(RUGS.rings(['#79c7c0', '#f7fffd', '#a5dcd6', '#f7fffd']), 2.4, 2.4, true), 0, 0, .6);
    put(bookcase(1.5, 2.5, '#d8a46c', 4, 'jars'), 5.9, 0, -3.65, 0, true); put(towelRack(), 4.55, 2.05, -3.95);
    put(basket(.95, .85, '#f0d4a0'), -5.7, 0, -3.4, 0, true); put(size(mesh(G.sphere(.4), plush('#9ad1d4'), 0, 0, 0), 1, .4, .5), -5.7, .9, -3.4);
    put(pot('#f7fffd', .4, 1.35), -6.2, 0, -1.4, 0, true); put(pot('#e9a23b', .32, 1.15, 'tall'), 6.3, 0, -1.6, 0, true);
    put(frame(ART.shapes('#f7fffd', ['#7cc8ff', '#f2a65a', '#3f8f8a', '#ffd166']), .75, .95, '#d8a46c'), -3.7, 2.75, -3.97); put(frame(ART.bone(), .75, .75, '#d8a46c'), -5.5, 2.6, -3.97);
    put(WINDOW(1.7, 1.4, '#79c7c0'), 6.97, 2.8, -.4, -Math.PI / 2); put(WINDOW(1.7, 1.4, '#79c7c0'), -6.97, 2.8, -.4, Math.PI / 2);
    put(pendant('#f3c65b', .8), -1.6, 5.2, -2.6); put(pendant('#f3c65b', .8), 2.2, 5.2, -2);
  }
  if (id === 'juegos') {
    put(rug(RUGS.roads(), 4.8, 3.3), -2.4, 0, .9);
    put(bookcase(2.4, 2.2, '#f3c65b', 3, 'toys'), -5.6, 0, -3.65, 0, true); put(WINDOW(2.1, 1.7, '#e76f6f'), .3, 2.65, -3.95);
    put(frame(ART.abc(), 2, 1.25, '#b5763a'), -2.7, 2.6, -3.97);
    put(teepee('#ffe8b8', '#8ecae6'), -5.6, 0, -.5, .7, true);
    put(beanbag('#e76f6f'), 6, 0, .4, -1, true); put(beanbag('#58a6a6'), 6.1, 0, -1.2, -1, true);
    put(bookcase(1.7, 1.5, '#8ecae6', 2, 'toys'), 5.85, 0, -3.65, 0, true);
    put(bunting(9, ['#e76f6f', '#f3c65b', '#58a6a6', '#6f86d6', '#f29b62']), -2, 4.6, -3.9); put(bunting(5, ['#58a6a6', '#f29b62', '#6f86d6', '#f3c65b'], 7), 4.4, 4.6, -3.9);
    put(frame(ART.dog('#6f86d6'), .9, 1.1, '#b5763a'), 4.9, 2.9, -3.97); put(WINDOW(1.9, 1.8, '#6f86d6'), 6.97, 2.6, -.4, -Math.PI / 2);
    put(pendant('#e76f6f', 1), -2.4, 5.2, -.8); put(pendant('#6f86d6', 1), 2.4, 5.2, -.8);
  }
  if (id === 'armario') {
    put(rug(RUGS.trellis('#f9dbe4', '#c9688c', '#a84a70'), 5.4, 3.6), 0, 0, .7);
    put(rail(), 5.7, 0, -2.6, -.5, true); put(dressForm('#f7e2cf', '#e77a9b'), -5.6, 0, -2.5, .3, true);
    put(shoes(), 5.4, 0, -1.7, -.4); put(armchair('#c9688c', '#f2b8cb'), -6, 0, -.1, 1.3, true); put(armchair('#c9688c', '#f2b8cb'), 6.1, 0, .2, -1.3, true);
    put(WINDOW(1.9, 1.8, '#c9688c'), -6.97, 2.6, -.4, Math.PI / 2); put(frame(ART.dog('#c9688c'), .9, 1.1), 6.97, 2.7, -.8, -Math.PI / 2);
    put(pot('#fff3df', .3, 1.1, 'tall'), -6.4, 0, -1.4); put(floorLamp('#ffc9d8'), 6.5, 0, -1.2, 0, true); put(pendant('#e8b04a', .9), 0, 5.2, -1);
  }
  return L.map(({ o, solid }) => { const b = o.userData.live ? o : bake(o); return { o: b, solid }; });
}

// ---------- Luz que entra por las ventanas de los lados: rayo y mancha en el suelo ----------
const beamT = () => art(64, 256, (g, w, h) => { const a = g.createLinearGradient(0, 0, 0, h); a.addColorStop(0, 'rgba(255,255,255,.85)'); a.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = a; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'destination-in'; const b = g.createLinearGradient(0, 0, w, 0); b.addColorStop(0, 'rgba(0,0,0,0)'); b.addColorStop(.25, '#000'); b.addColorStop(.75, '#000'); b.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = b; g.fillRect(0, 0, w, h); });
const patchT = () => art(256, 256, (g) => { g.filter = 'blur(7px)'; g.fillStyle = '#fff'; [[34, 34], [134, 34], [34, 134], [134, 134]].forEach(([x, y]) => g.fillRect(x, y, 88, 88)); });
export function createDaylight(scene, windows) {
  const beam = new THREE.MeshBasicMaterial({ map: beamT(), color: '#fff0c8', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const patch = new THREE.MeshBasicMaterial({ map: patchT(), color: '#ffe2a0', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
  windows.forEach(([x, z, s, w]) => { // s: hacia dónde entra la luz
    const g = new THREE.PlaneGeometry(1, 1), p = g.attributes.position, far = 3.5;
    [[0, 3.4, -w / 2], [0, 3.4, w / 2], [far, .05, -w / 2 + .6], [far, .05, w / 2 + .6]].forEach(([a, b, c], i) => p.setXYZ(i, x + s * a, b, z + c));
    scene.add(new THREE.Mesh(g, beam));
    const f = new THREE.Mesh(new THREE.PlaneGeometry(2.2, w), patch); f.rotation.x = -Math.PI / 2; f.position.set(x + s * 2.6, .011, z + .6); scene.add(f);
  });
  // polvo que flota al trasluz
  const n = 70, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) pos.set([rand(-5, 5), rand(.3, 4), rand(-3.5, 2.5)], i * 3);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const dust = new THREE.Points(geo, new THREE.PointsMaterial({ map: tex.puff(), color: '#fff2cf', size: .05, transparent: true, opacity: .55, depthWrite: false, blending: THREE.AdditiveBlending })); dust.frustumCulled = false; scene.add(dust);
  let t = 0;
  return { update(dt, x, light) {
    t += dt; beam.opacity = .2 * light; patch.opacity = .13 * light; dust.material.opacity = .55 * light;
    dust.position.set(x, 0, 0); for (let i = 0; i < n; i++) { const j = i * 3; pos[j] += Math.sin(t * .3 + i) * dt * .06; pos[j + 1] += Math.cos(t * .4 + i * 2) * dt * .05; } geo.attributes.position.needsUpdate = true;
  } };
}
export { rug, frame, beanbag, leaves };
