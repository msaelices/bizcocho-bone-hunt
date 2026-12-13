// Modelos 3D hechos con formas básicas: muebles, objetos para tirar y huesos.
import * as THREE from '../vendor/three.min.js';
import { RoundedBoxGeometry } from '../vendor/three.min.js';
import { tex } from './textures.js';
import { weave, woodGrain, RUGS } from './surfaces.js';

const V2 = THREE.Vector2;

// ---------- Utilidades ----------
const matCache = new Map();
export function mat(color, o = {}) {
  const key = (color.isColor ? color.getHexString() : color) + JSON.stringify(o, (k, v) => (v && v.isTexture ? v.uuid : v));
  if (!matCache.has(key)) {
    const M = o.physical ? THREE.MeshPhysicalMaterial : THREE.MeshStandardMaterial;
    const opts = { color, roughness: .55, metalness: 0, ...o };
    delete opts.physical;
    matCache.set(key, new M(opts));
  }
  return matCache.get(key);
}
export function mesh(geo, material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}
export const G = {
  sphere: (r, w = 28, h = 20) => new THREE.SphereGeometry(r, w, h),
  box: (w, h, d, r = .05) => new RoundedBoxGeometry(w, h, d, r < .035 ? 1 : r < .08 ? 2 : 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)),
  cyl: (rt, rb, h, s = 28, open = false) => new THREE.CylinderGeometry(rt, rb, h, s, 1, open),
  cone: (r, h, s = 28) => new THREE.ConeGeometry(r, h, s),
  torus: (r, t, arc = Math.PI * 2, rs = 14, ts = 40) => new THREE.TorusGeometry(r, t, rs, ts, arc),
  capsule: (r, l) => new THREE.CapsuleGeometry(r, l, 8, 20),
  lathe: (pts, seg = 36) => new THREE.LatheGeometry(pts.map(([x, y]) => new V2(x, y)), seg),
};
const group = (...children) => { const g = new THREE.Group(); children.forEach(c => g.add(c)); return g; };
const rot = (o, x = 0, y = 0, z = 0) => { o.rotation.set(x, y, z); return o; };
const scl = (o, x, y = x, z = x) => { o.scale.set(x, y, z); return o; };

export const shiny = (c) => mat(c, { physical: true, roughness: .25, clearcoat: 1, clearcoatRoughness: .2 });
// tela y madera con trama y veta (van con las UV en metros; ver surfaces.js)
const METRIC = { metric: true }, finish = new Map();
const finished = (kind, c, make) => { const k = kind + new THREE.Color(c).getHexString(); if (!finish.has(k)) finish.set(k, make()); return finish.get(k); };
export const plush = (c) => finished('tela', c, () => new THREE.MeshPhysicalMaterial({ color: c, ...weave(), roughness: .95, sheen: .7, sheenColor: new THREE.Color('#ffffff'), sheenRoughness: .6, userData: METRIC }));
export const wood = (c, roughness = .55) => finished('madera' + roughness, c, () => new THREE.MeshStandardMaterial({ color: c, ...woodGrain(), roughness, userData: METRIC }));
export const gold = mat('#ffc83d', { metalness: .85, roughness: .25 });
export const metal = mat('#cfd6dd', { metalness: .8, roughness: .3 });
const black = mat('#2b1d14', { roughness: .3 });
const white = mat('#ffffff');

// ---------- Hueso ----------
export function makeBone() {
  const m = mat('#fff6e2', { emissive: '#ffe9a8', emissiveIntensity: .35, roughness: .5 });
  const g = group(
    rot(mesh(G.capsule(.075, .42), m), 0, 0, Math.PI / 2),
    mesh(G.sphere(.1), m, -.27, .055, 0), mesh(G.sphere(.1), m, -.27, -.055, 0),
    mesh(G.sphere(.1), m, .27, .055, 0), mesh(G.sphere(.1), m, .27, -.055, 0),
  );
  return g;
}

// ---------- Objetos para tirar (origen en la base) ----------
export const OBJECTS = {
  vase() {
    const m = shiny('#ff8a5c');
    const v = mesh(G.lathe([[0, 0], [.14, 0], [.22, .12], [.2, .3], [.1, .42], [.11, .5], [.14, .54], [0, .54]]), m);
    const band = mesh(G.torus(.205, .02), mat('#ffd23f'), 0, .2, 0); band.rotation.x = Math.PI / 2;
    return group(v, band);
  },
  books() {
    const cols = ['#ff4f7b', '#3d8bfd', '#66d17a', '#ffd23f'];
    const g = new THREE.Group();
    let y = 0;
    cols.forEach((c, i) => {
      const h = .08 + (i % 2) * .02;
      const b = mesh(G.box(.42 - i * .03, h, .3, .015), mat(c), 0, y + h / 2, 0);
      b.rotation.y = (i - 1.5) * .15;
      const pages = mesh(G.box(.4 - i * .03, h * .7, .26, .01), mat('#fffaf0'), .015, y + h / 2, 0);
      pages.rotation.y = b.rotation.y;
      g.add(b, pages); y += h;
    });
    return g;
  },
  clock() {
    const red = shiny('#ff4f7b');
    const body = mesh(G.cyl(.2, .2, .12), red, 0, .28, 0); body.rotation.x = Math.PI / 2;
    const face = mesh(G.cyl(.17, .17, .02), white, 0, .28, .065); face.rotation.x = Math.PI / 2;
    const h1 = mesh(G.box(.02, .12, .01, .004), black, 0, .33, .08);
    const h2 = mesh(G.box(.09, .02, .01, .004), black, .04, .28, .08);
    return group(body, face, h1, h2,
      mesh(G.sphere(.07), gold, -.13, .47, 0), mesh(G.sphere(.07), gold, .13, .47, 0),
      rot(mesh(G.cyl(.02, .02, .14), black, -.12, .06, 0), 0, 0, .5), rot(mesh(G.cyl(.02, .02, .14), black, .12, .06, 0), 0, 0, -.5));
  },
  cushion(color = '#ffd23f') {
    const c = mesh(G.sphere(.34), plush(color), 0, .33, 0);
    // esfera aplastada con esquinas: un cojín mullido
    const p = c.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i) / .34, y = p.getY(i) / .34, z = p.getZ(i);
      const k = .34 / Math.max(.55, Math.pow(Math.abs(x) ** 3.5 + Math.abs(y) ** 3.5 + .02, 1 / 3.5)) * Math.min(1, Math.hypot(x, y) * 1.15);
      p.setXYZ(i, x * k, y * k, z * .5);
    }
    c.geometry.computeVertexNormals();
    const button = mesh(G.sphere(.035), white, 0, .33, .165);
    const g = group(c, button);
    g.children.forEach(o => { o.position.y -= .33; o.position.applyAxisAngle(new THREE.Vector3(1, 0, 0), -.3); o.rotation.x = -.3; o.position.y += .33; });
    return g;
  },
  teddy() {
    const fur = plush('#b9773f'), light = plush('#e8c39a');
    const g = group(
      scl(mesh(G.sphere(.24), fur, 0, .24, 0), 1, 1.05, .9),
      scl(mesh(G.sphere(.15), light, 0, .22, .14), 1, 1.1, .5),
      mesh(G.sphere(.19), fur, 0, .58, 0),
      mesh(G.sphere(.07), fur, -.14, .74, 0), mesh(G.sphere(.07), fur, .14, .74, 0),
      scl(mesh(G.sphere(.08), light, 0, .54, .15), 1, .8, .7),
      mesh(G.sphere(.03), black, 0, .57, .21),
      mesh(G.sphere(.025), black, -.07, .64, .16), mesh(G.sphere(.025), black, .07, .64, .16),
      scl(mesh(G.sphere(.08), fur, -.22, .3, .05), 1, 1.4, 1), scl(mesh(G.sphere(.08), fur, .22, .3, .05), 1, 1.4, 1),
      scl(mesh(G.sphere(.09), fur, -.12, .06, .12), 1, .8, 1.3), scl(mesh(G.sphere(.09), fur, .12, .06, .12), 1, .8, 1.3),
    );
    const bow = group(rot(mesh(G.cone(.06, .1), mat('#ffd23f')), 0, 0, Math.PI / 2), rot(mesh(G.cone(.06, .1), mat('#ffd23f')), 0, 0, -Math.PI / 2));
    bow.children[0].position.x = .05; bow.children[1].position.x = -.05;
    bow.position.set(0, .42, .14);
    g.add(bow);
    return g;
  },
  yarn() {
    const m = plush('#ff5fa2');
    const g = group(mesh(G.sphere(.2), m, 0, .2, 0));
    for (let i = 0; i < 4; i++) {
      const t = mesh(G.torus(.2, .012), mat('#e8418a'), 0, .2, 0);
      t.rotation.set(Math.random() * 3, Math.random() * 3, 0);
      g.add(t);
    }
    return g;
  },
  plant() {
    const pot = mesh(G.lathe([[0, 0], [.17, 0], [.22, .32], [.25, .34], [.25, .4], [0, .4]]), shiny('#ff8a5c'));
    const soil = mesh(G.cyl(.22, .22, .02), mat('#6b4423'), 0, .38, 0);
    const g = group(pot, soil);
    const leaf = mat('#4fb86a', { roughness: .4 });
    for (let i = 0; i < 9; i++) {
      const a = i / 9 * Math.PI * 2;
      const l = scl(mesh(G.sphere(.12, 12, 8), leaf), .45, 1.6, .2);
      const holder = new THREE.Group();
      holder.position.set(0, .4, 0);
      holder.rotation.set(Math.cos(a) * .7, a, 0);
      l.position.y = .2;
      l.rotation.y = Math.PI / 2;
      holder.add(l);
      holder.rotation.order = 'YXZ';
      holder.rotation.set(-.6 - Math.random() * .3, a, 0);
      g.add(holder);
    }
    return g;
  },
  radio() {
    const body = mesh(G.box(.56, .36, .22, .06), shiny('#ffc83d'), 0, .2, 0);
    const spk = mesh(G.cyl(.12, .12, .02), mat('#5b4a3a', { roughness: .9 }), -.1, .2, .11); spk.rotation.x = Math.PI / 2;
    const k1 = mesh(G.cyl(.04, .04, .04), mat('#ff4f7b'), .14, .25, .12); k1.rotation.x = Math.PI / 2;
    const k2 = mesh(G.cyl(.04, .04, .04), mat('#3d8bfd'), .14, .13, .12); k2.rotation.x = Math.PI / 2;
    const ant = rot(mesh(G.cyl(.012, .012, .45), metal, .18, .55, -.04), 0, 0, -.4);
    return group(body, spk, k1, k2, ant, mesh(G.sphere(.025), metal, .27, .76, -.04));
  },
  frame() {
    const f = mesh(G.box(.9, .7, .06, .03), gold, 0, .35, 0);
    const p = new THREE.Mesh(new THREE.PlaneGeometry(.76, .56), new THREE.MeshStandardMaterial({ map: tex.painting(), roughness: .8 }));
    p.position.set(0, .35, .032);
    return group(f, p);
  },
  balloon() {
    const b = scl(mesh(G.sphere(.28), mat('#ff3d6e', { physical: true, roughness: .15, clearcoat: 1 }), 0, 1.25, 0), 1, 1.15, 1);
    const knot = mesh(G.cone(.05, .08), mat('#ff3d6e'), 0, .92, 0);
    const str = mesh(G.cyl(.006, .006, .9, 6), mat('#ffffff'), 0, .46, 0);
    return group(b, knot, str);
  },
  honey() {
    const jar = mesh(G.lathe([[0, 0], [.15, 0], [.17, .05], [.17, .28], [.13, .32], [0, .32]]), mat('#ffb627', { physical: true, roughness: .15, clearcoat: 1, transparent: true, opacity: .9 }));
    const lid = mesh(G.cyl(.14, .14, .07), mat('#e53950'), 0, .35, 0);
    const cloth = scl(mesh(G.cyl(.18, .2, .04, 10), mat('#ffffff'), 0, .37, 0), 1, 1, 1);
    return group(jar, lid, cloth);
  },
  cake() {
    const pink = mat('#ffb3d9', { roughness: .7 }), cream = mat('#fff4e0', { roughness: .7 });
    const g = group(
      mesh(G.cyl(.34, .34, .03), white, 0, .015, 0),
      mesh(G.cyl(.27, .27, .16), pink, 0, .11, 0),
      mesh(G.cyl(.275, .275, .04), cream, 0, .2, 0),
      mesh(G.cyl(.2, .2, .13), pink, 0, .28, 0),
      mesh(G.cyl(.205, .205, .03), cream, 0, .355, 0),
      mesh(G.sphere(.06), shiny('#e53950'), 0, .42, 0),
    );
    for (let i = 0; i < 10; i++) {
      const a = i / 10 * Math.PI * 2;
      g.add(mesh(G.sphere(.035, 10, 8), cream, Math.cos(a) * .25, .2, Math.sin(a) * .25));
    }
    return g;
  },
  apple() {
    const a = scl(mesh(G.sphere(.15), shiny('#e53950'), 0, .14, 0), 1, .92, 1);
    const stem = rot(mesh(G.cyl(.012, .015, .08, 6), mat('#6b4423'), 0, .3, 0), 0, 0, .2);
    const leaf = rot(scl(mesh(G.sphere(.05, 10, 8), mat('#4fb86a'), .05, .31, 0), 1, .3, .5), 0, 0, -.5);
    return group(a, stem, leaf);
  },
  milk() {
    const glass = mesh(G.cyl(.12, .1, .36, 24, true), mat('#dff4ff', { physical: true, transparent: true, opacity: .35, roughness: .05, side: THREE.DoubleSide }), 0, .18, 0);
    const milk = mesh(G.cyl(.11, .095, .3), mat('#ffffff', { roughness: .3 }), 0, .155, 0);
    return group(glass, milk);
  },
  banana() {
    const b = mesh(G.torus(.2, .055, Math.PI * .75, 10, 24), mat('#ffd84a', { roughness: .5 }), 0, .24, 0);
    b.rotation.z = Math.PI + Math.PI * .125;
    const tip = mesh(G.sphere(.035), mat('#6b4423'), -.19, .22, 0);
    return group(b, tip);
  },
  pan() {
    const p = mesh(G.lathe([[0, 0], [.26, 0], [.3, .07], [.28, .07], [.24, .02], [0, .02]]), mat('#333', { metalness: .4, roughness: .4 }));
    const h = mesh(G.box(.35, .04, .06, .02), mat('#6b4423'), .45, .05, 0);
    const egg = scl(mesh(G.sphere(.15), white, 0, .03, 0), 1, .15, .85);
    const yolk = scl(mesh(G.sphere(.06), shiny('#ffb000'), 0, .045, .02), 1, .55, 1);
    return group(p, h, egg, yolk);
  },
  teapot() {
    const m = shiny('#6ed3c5');
    const body = scl(mesh(G.sphere(.2), m, 0, .2, 0), 1, .85, 1);
    const spout = rot(mesh(G.cyl(.03, .05, .22), m, .24, .25, 0), 0, 0, -.8);
    const handle = rot(mesh(G.torus(.09, .025), m, -.21, .22, 0), 0, 0, 0);
    const lid = mesh(G.cyl(.1, .12, .05), m, 0, .37, 0);
    const knob = mesh(G.sphere(.04), gold, 0, .42, 0);
    const dots = new THREE.Group();
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; dots.add(mesh(G.sphere(.025, 8, 6), white, Math.cos(a) * .2, .2, Math.sin(a) * .2)); }
    return group(body, spout, handle, lid, knob, dots);
  },
  can() {
    const labelMat = new THREE.MeshStandardMaterial({ map: tex.label('#e53950', '#ff8a5c', '🍅'), roughness: .5 });
    const c = mesh(G.cyl(.12, .12, .3, 28, true), labelMat, 0, .15, 0);
    return group(c, mesh(G.cyl(.12, .12, .02), metal, 0, .01, 0), mesh(G.cyl(.12, .12, .02), metal, 0, .30, 0));
  },
  basket() {
    const w = new THREE.MeshStandardMaterial({ map: tex.woven(), roughness: .9, side: THREE.DoubleSide });
    const b = mesh(G.cyl(.3, .24, .3, 28, true), w, 0, .15, 0);
    const bottom = mesh(G.cyl(.24, .24, .02), w, 0, .01, 0);
    const handle = rot(mesh(G.torus(.27, .025, Math.PI), mat('#b5763a'), 0, .3, 0), 0, 0, 0);
    const g = group(b, bottom, handle);
    [['#e53950', -.1], ['#ffd84a', .1], ['#66d17a', 0]].forEach(([c, x], i) => g.add(mesh(G.sphere(.1), shiny(c), x, .3, (i - 1) * .08)));
    return g;
  },
  magnet() {
    const m = mesh(G.torus(.1, .04, Math.PI), shiny('#e53950'), 0, .14, 0);
    m.rotation.z = Math.PI;
    return group(m, mesh(G.cyl(.04, .04, .06), metal, -.1, .11, 0), mesh(G.cyl(.04, .04, .06), metal, .1, .11, 0));
  },
  gift() {
    const box = mesh(G.box(.4, .34, .4, .03), shiny('#9b5de5'), 0, .17, 0);
    const r1 = mesh(G.box(.42, .345, .08, .01), mat('#ffd23f'), 0, .17, 0);
    const r2 = mesh(G.box(.08, .345, .42, .01), mat('#ffd23f'), 0, .17, 0);
    const b1 = rot(mesh(G.torus(.07, .025), mat('#ffd23f'), -.06, .39, 0), 0, 0, .6);
    const b2 = rot(mesh(G.torus(.07, .025), mat('#ffd23f'), .06, .39, 0), 0, 0, -.6);
    return group(box, r1, r2, b1, b2);
  },
  duck() {
    const y = shiny('#ffd84a'), o = mat('#ff9f43');
    return group(
      scl(mesh(G.sphere(.18), y, 0, .15, 0), 1.2, .9, 1),
      mesh(G.sphere(.12), y, .12, .33, 0),
      scl(mesh(G.sphere(.06), o, .24, .32, 0), 1.3, .5, 1),
      mesh(G.sphere(.022), black, .19, .37, .07), mesh(G.sphere(.022), black, .19, .37, -.07),
      rot(scl(mesh(G.sphere(.08), y, -.22, .22, 0), 1, .5, .8), 0, 0, .6),
    );
  },
  trophy() {
    const cup = mesh(G.lathe([[0, 0], [.14, 0], [.14, .04], [.04, .08], [.04, .2], [.16, .28], [.18, .48], [0, .48]]), gold);
    const h1 = rot(mesh(G.torus(.08, .02), gold, -.18, .38, 0), 0, 0, 0);
    const h2 = rot(mesh(G.torus(.08, .02), gold, .18, .38, 0), 0, 0, 0);
    const star = mesh(G.sphere(.04), shiny('#ff4f7b'), 0, .36, .16);
    return group(cup, h1, h2, star);
  },
  lamp() {
    const base = mesh(G.cyl(.13, .16, .06), shiny('#ffffff'), 0, .03, 0);
    const stem = mesh(G.cyl(.025, .025, .45), gold, 0, .28, 0);
    const shade = mesh(G.cyl(.14, .24, .26, 28, true), mat('#ffe08a', { emissive: '#ffd36b', emissiveIntensity: .8, side: THREE.DoubleSide }), 0, .55, 0);
    return group(base, stem, shade);
  },
  cloud() {
    const m = plush('#ffffff');
    return group(
      mesh(G.sphere(.2), m, 0, .2, 0), mesh(G.sphere(.16), m, -.22, .15, 0), mesh(G.sphere(.16), m, .22, .15, 0),
      mesh(G.sphere(.13), m, -.1, .32, 0), mesh(G.sphere(.12), m, .12, .3, 0),
      mesh(G.sphere(.02), black, -.07, .22, .19), mesh(G.sphere(.02), black, .07, .22, .19),
    );
  },
  unicorn() {
    const w = plush('#ffffff');
    const g = group(
      scl(mesh(G.sphere(.22), w, 0, .3, 0), 1.3, .9, 1),
      mesh(G.sphere(.17), w, .28, .5, 0),
      scl(mesh(G.sphere(.08), plush('#ffd1e8'), .42, .46, 0), 1, .8, .9),
      rot(mesh(G.cone(.04, .2), gold, .3, .72, 0), 0, 0, -.2),
      mesh(G.sphere(.022), black, .36, .55, .1), mesh(G.sphere(.022), black, .36, .55, -.1),
    );
    [[-.17, .17], [-.17, -.17], [.17, .17], [.17, -.17]].forEach(([x, z]) => g.add(mesh(G.cyl(.05, .05, .2), w, x, .1, z)));
    ['#ff5fa2', '#ffd23f', '#66d17a', '#3d8bfd', '#9b5de5'].forEach((c, i) => g.add(mesh(G.sphere(.06), plush(c), .2 - i * .08, .58 - i * .06, 0)));
    return g;
  },
  openbook() {
    const p1 = rot(mesh(G.box(.26, .02, .34, .01), mat('#fffaf0'), -.13, .06, 0), 0, 0, .18);
    const p2 = rot(mesh(G.box(.26, .02, .34, .01), mat('#fffaf0'), .13, .06, 0), 0, 0, -.18);
    const c1 = rot(mesh(G.box(.28, .02, .36, .01), mat('#3d8bfd'), -.13, .04, 0), 0, 0, .18);
    const c2 = rot(mesh(G.box(.28, .02, .36, .01), mat('#3d8bfd'), .13, .04, 0), 0, 0, -.18);
    return group(c1, c2, p1, p2);
  },
  ball() {
    const b = mesh(G.sphere(.22), new THREE.MeshPhysicalMaterial({ map: tex.beachball(), roughness: .3, clearcoat: 1 }), 0, .22, 0);
    return group(b);
  },
  gnome(color = '#e5484d') {
    const skin = mat('#ffd0ae', { roughness: .7 }), beard = mat('#ffffff', { roughness: .9 });
    return group(
      mesh(G.cyl(.15, .2, .3), shiny('#3d8bfd'), 0, .17, 0),
      mesh(G.sphere(.08), mat('#7d4f2a'), -.09, .05, .12), mesh(G.sphere(.08), mat('#7d4f2a'), .09, .05, .12),
      mesh(G.sphere(.15), skin, 0, .42, 0),
      rot(scl(mesh(G.cone(.14, .3), beard, 0, .3, .08), 1, 1, .7), Math.PI - .15, 0, 0),
      mesh(G.sphere(.04), mat('#ff9f7a'), 0, .42, .15),
      mesh(G.sphere(.018), black, -.055, .47, .13), mesh(G.sphere(.018), black, .055, .47, .13),
      mesh(G.cone(.17, .42), shiny(color), 0, .71, 0),
    );
  },
  flowers(color = '#ff6fa3') {
    const g = group(scl(mesh(G.sphere(.24, 20, 12), mat('#6b4423', { roughness: 1 }), 0, 0, 0), 1, .3, 1));
    const stem = mat('#3fa556'), petal = mat(color), core = mat('#ffd23f');
    [[-.13, .42, .04], [.02, .55, -.06], [.15, .38, .07]].forEach(([x, h, z]) => {
      g.add(mesh(G.cyl(.016, .016, h, 8), stem, x, h / 2, z), mesh(G.sphere(.055, 12, 8), core, x, h, z + .04));
      for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; g.add(scl(mesh(G.sphere(.065, 12, 8), petal, x + Math.cos(a) * .085, h + Math.sin(a) * .085, z), 1, 1, .5)); }
      g.add(rot(scl(mesh(G.sphere(.09, 12, 8), stem, x + .06, h * .4, z), 1, .35, .5), 0, 0, .6));
    });
    return g;
  },
  watercan() {
    const m = shiny('#35b88f');
    return group(
      mesh(G.cyl(.18, .2, .32), m, 0, .16, 0),
      rot(mesh(G.cyl(.03, .05, .38), m, .28, .24, 0), 0, 0, -.9), rot(mesh(G.cyl(.09, .04, .07), m, .44, .37, 0), 0, 0, -.9),
      rot(mesh(G.torus(.15, .025, Math.PI), m, -.16, .22, 0), 0, 0, Math.PI / 2),
    );
  },
  train() {
    const red = shiny('#e53950'), blue = shiny('#3d8bfd'), y = shiny('#ffd23f');
    const g = group(
      mesh(G.box(.6, .1, .26, .03), blue, 0, .12, 0),
      rot(mesh(G.cyl(.11, .11, .32), red, .1, .27, 0), 0, 0, Math.PI / 2),
      mesh(G.box(.2, .3, .26, .03), red, -.18, .32, 0),
      mesh(G.box(.26, .04, .3, .02), y, -.18, .49, 0),
      mesh(G.cyl(.05, .04, .14), black, .18, .44, 0),
    );
    [[-.18, .14], [-.18, -.14], [.18, .14], [.18, -.14]].forEach(([x, z]) => g.add(rot(mesh(G.cyl(.07, .07, .04), y, x, .07, z), Math.PI / 2, 0, 0)));
    return g;
  },
};

// ---------- Muebles y habitaciones ----------
export const FURNITURE = {
  sofa(color = '#6f74c9') {
    const m = plush(color), d = plush('#565aa8');
    return group(
      mesh(G.box(3.2, .45, 1.2, .15), d, 0, .35, 0),
      mesh(G.box(3.2, 1.0, .35, .15), m, 0, .95, -.45),
      mesh(G.box(.35, .8, 1.2, .15), m, -1.6, .55, 0), mesh(G.box(.35, .8, 1.2, .15), m, 1.6, .55, 0),
      mesh(G.box(1.38, .22, 1.0, .1), m, -.72, .66, .08), mesh(G.box(1.38, .22, 1.0, .1), m, .72, .66, .08),
      ...[-.72, .72].map(x => mesh(G.box(1.36, .62, .2, .09), m, x, 1.06, -.26)),
      mesh(G.box(.4, .05, .74, .02), plush('#f3c65b'), -1.6, .965, .1), mesh(G.box(.04, .46, .74, .015), plush('#f3c65b'), -1.79, .75, .1),
      ...[-1.4, 1.4].flatMap(x => [mesh(G.cyl(.06, .04, .14), wood('#6b4423'), x, .07, .45), mesh(G.cyl(.06, .04, .14), wood('#6b4423'), x, .07, -.45)]),
    );
  },
  shelf(w = 2.2, color = '#b5763a') {
    const m = wood(color);
    return group(mesh(G.box(w, .1, .5, .03), m, 0, 0, 0),
      rot(mesh(G.cone(.12, .25, 4), m, -w / 2 + .3, -.16, -.12), Math.PI, Math.PI / 4, 0),
      rot(mesh(G.cone(.12, .25, 4), m, w / 2 - .3, -.16, -.12), Math.PI, Math.PI / 4, 0));
  },
  rug(r = 1.4, color = '#ff6f91') {
    const g = group(mesh(G.cyl(r, r, .03, 48), plush(color), 0, .015, 0), mesh(G.cyl(r * .7, r * .7, .035, 48), plush('#ffd1dc'), 0, .018, 0));
    g.children.forEach(c => c.castShadow = false);
    return g;
  },
  window(w = 1.8, h = 1.6, curtain = '#ffffff') {
    const frame = mat('#ffffff', { roughness: .4 });
    const sky = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex.sky() }));
    const g = group(sky,
      mesh(G.box(w + .2, .14, .14, .04), frame, 0, h / 2, .05), mesh(G.box(w + .2, .14, .14, .04), frame, 0, -h / 2, .05),
      mesh(G.box(.14, h + .2, .14, .04), frame, -w / 2, 0, .05), mesh(G.box(.14, h + .2, .14, .04), frame, w / 2, 0, .05),
      mesh(G.box(.08, h, .08, .02), frame, 0, 0, .05), mesh(G.box(w, .08, .08, .02), frame, 0, 0, .05),
      mesh(G.box(w + .4, .1, .35, .04), frame, 0, -h / 2 - .08, .15));
    // cortinas
    const cur = plush(curtain);
    [-1, 1].forEach(s => {
      for (let i = 0; i < 4; i++) g.add(scl(mesh(G.cyl(.07, .12, h + .45, 12), cur, s * (w / 2 + .1 + i * .11), -.05, .2 + (i % 2) * .04), 1, 1, .7));
      g.add(mesh(G.box(.5, .07, .22, .03), gold, s * (w / 2 + .26), -h * .2, .22));
    });
    g.add(rot(mesh(G.cyl(.03, .03, w + 1.3, 12), wood('#8a5a33'), 0, h / 2 + .2, .22), 0, 0, Math.PI / 2), mesh(G.sphere(.06), gold, -w / 2 - .66, h / 2 + .2, .22), mesh(G.sphere(.06), gold, w / 2 + .66, h / 2 + .2, .22));
    return g;
  },
  table(w = 2.4, d = 1.3, h = 1.05, color = '#d98a45') {
    const m = wood(color, .45);
    const g = group(mesh(G.box(w, .1, d, .04), m, 0, h, 0));
    [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([a, b]) => g.add(mesh(G.cyl(.06, .05, h), wood('#b9692f'), a * (w / 2 - .15), h / 2, b * (d / 2 - .15))));
    // mantel
    g.add(mesh(G.box(w * .7, .02, d * .7, .01), mat('#ffffff'), 0, h + .06, 0));
    return g;
  },
  chair(color = '#66d17a') {
    const m = shiny(color);
    const g = group(mesh(G.box(.55, .08, .55, .03), m, 0, .6, 0), mesh(G.box(.55, .6, .08, .03), m, 0, .95, -.24));
    [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([a, b]) => g.add(mesh(G.cyl(.035, .03, .6), m, a * .22, .3, b * .22)));
    return g;
  },
  fridge() {
    const m = shiny('#e9fbff');
    // por dentro, con luz, baldas y comida; la puerta gira por la izquierda
    const inside = new THREE.Mesh(new THREE.PlaneGeometry(1.12, 2.45), new THREE.MeshBasicMaterial({ color: '#fff3c4' })); inside.position.set(0, 1.35, .41);
    const door = group(mesh(G.box(1.3, 2.68, .1, .04), m, .65, 1.35, .05), mesh(G.box(1.28, .03, .02, .01), mat('#b8dce8'), .65, 1.75, .1),
      mesh(G.box(.06, .5, .08, .03), metal, 1.15, 2.15, .13), mesh(G.box(.06, .5, .08, .03), metal, 1.15, 1.35, .13));
    door.position.set(-.65, 0, .42);
    const g = group(mesh(G.box(1.3, 2.7, .9, .06), m, 0, 1.35, -.05), inside, door);
    [.75, 1.35, 1.95].forEach((y, r) => {
      g.add(mesh(G.box(1.1, .03, .08, .01), mat('#cfe9f5'), 0, y, .42));
      ['#f0433a', '#66d17a', '#ffa63d'].forEach((c, i) => g.add(scl(mesh(G.sphere(.1, 16, 12), mat(c), -.32 + i * .32, y + .12, .42), 1, (i + r) % 2 ? 1.3 : .9, .3)));
    });
    g.userData = { door };
    return g;
  },
  counter(w = 3.2) {
    const g = group(mesh(G.box(w, 1.2, 1.0, .05), shiny('#3f8f8a'), 0, .6, 0), mesh(G.box(w + .1, .1, 1.1, .03), mat('#f4e4c8', { roughness: .25 }), 0, 1.25, 0));
    for (let i = 0; i < 3; i++) {
      const x = -w / 2 + w / 6 + i * w / 3;
      if (!i) { // la lavadora
        const drum = new THREE.Group(); drum.position.set(x, .55, .54);
        drum.add(rot(mesh(G.cyl(.27, .27, .02, 32), mat('#4a6a8a', { roughness: .3 })), Math.PI / 2, 0, 0));
        ['#ff6fa3', '#ffd23f', '#66d17a'].forEach((c, k) => drum.add(scl(mesh(G.sphere(.1, 14, 10), plush(c), Math.cos(k * 2.1) * .13, Math.sin(k * 2.1) * .13, .02), 1.3, .8, .3)));
        g.add(mesh(G.box(w / 3 - .08, 1.05, .05, .04), shiny('#f4f8fb'), x, .62, .5), drum, mesh(G.torus(.29, .045), metal, x, .55, .55),
          mesh(G.sphere(.045), mat('#ff6fa3'), x - .3, 1.03, .54), mesh(G.sphere(.045), mat('#66d17a'), x - .17, 1.03, .54), mesh(G.box(.3, .08, .03, .01), mat('#2b3a55'), x + .22, 1.03, .53));
        g.userData = { drum };
        continue;
      }
      g.add(mesh(G.box(w / 3 - .12, .95, .04, .03), mat('#55aaa4', { roughness: .45 }), x, .58, .5), mesh(G.sphere(.05), gold, x + .3, .8, .55));
    }
    return g;
  },
  bed() {
    const frame = wood('#e98aa6');
    const g = group(
      mesh(G.box(3.0, .45, 1.8, .08), frame, 0, .3, 0),
      mesh(G.box(2.9, .3, 1.7, .14), plush('#ffffff'), 0, .66, 0),
      mesh(G.box(2.1, .1, 1.76, .05), plush('#ff9ec3'), .45, .84, 0),
      mesh(G.box(.18, 1.6, 1.9, .08), frame, -1.55, .8, 0),
      mesh(G.box(.18, .9, 1.9, .08), frame, 1.55, .45, 0),
      scl(mesh(G.box(.55, .22, .8, .1), plush('#fff4e0'), -1.1, .9, 0), 1, 1, 1),
      mesh(G.box(2.12, .07, .3, .03), plush('#fff3e6'), .45, .88, .0),
    );
    for (let i = 0; i < 7; i++) g.add(mesh(G.box(.3, .5, .03, .012), plush(i % 2 ? '#f6c6d6' : '#fff3e6'), -.45 + i * .3, .62, .89)); // colcha de retales
    return g;
  },
  nightstand() {
    return group(mesh(G.box(.8, .8, .7, .06), wood('#e3a86b'), 0, .4, 0), mesh(G.box(.66, .28, .03, .02), wood('#f0c08a'), 0, .5, .35), mesh(G.sphere(.04), gold, 0, .5, .38));
  },
  wardrobe() {
    const m = wood('#c98a4b'), inside = wood('#8a5a2b');
    const g = group(
      mesh(G.box(3.2, 3.4, .25, .08), m, 0, 1.7, -.55),
      mesh(G.box(.2, 3.4, 1.2, .06), m, -1.5, 1.7, 0), mesh(G.box(.2, 3.4, 1.2, .06), m, 1.5, 1.7, 0),
      mesh(G.box(3.2, .2, 1.2, .06), m, 0, 3.3, 0), mesh(G.box(3.2, .2, 1.2, .06), m, 0, .1, 0),
      mesh(G.box(2.8, 3.0, .05, .02), inside, 0, 1.7, -.42),
      rot(mesh(G.box(1.5, 3.2, .1, .05), m, -2.2, 1.7, .55), 0, -.9, 0),
      rot(mesh(G.box(1.5, 3.2, .1, .05), m, 2.2, 1.7, .55), 0, .9, 0),
      rot(mesh(G.cyl(.03, .03, 2.8), metal, 0, 2.75, 0), 0, 0, Math.PI / 2),
    );
    // ropa colgada
    ['#ff5fa2', '#ffd23f', '#3d8bfd', '#66d17a', '#9b5de5', '#ff9f43'].forEach((c, i) => {
      const x = -1.1 + i * .44;
      const shirt = group(mesh(G.box(.38, .7, .1, .05), plush(c), 0, -.45, 0), rot(mesh(G.torus(.06, .01, Math.PI), metal, 0, -.06, 0), 0, 0, 0));
      shirt.position.set(x, 2.75, 0);
      shirt.rotation.y = (i % 2 ? .3 : -.3);
      g.add(shirt);
    });
    // estante con zapatos
    g.add(mesh(G.box(2.8, .08, .9, .02), m, 0, .9, 0));
    ['#e53950', '#3d8bfd', '#ffd23f'].forEach((c, i) => g.add(scl(mesh(G.sphere(.15), shiny(c), -.8 + i * .8, 1.05, .1), 1.4, .6, 1)));
    return g;
  },
  mirror() {
    const frame = mesh(G.torus(.75, .08), gold, 0, 0, 0);
    const glass = new THREE.Mesh(new THREE.CircleGeometry(.75, 48), mat('#d6efff', { metalness: .2, roughness: .08, emissive: '#bfe3ff', emissiveIntensity: .35 }));
    glass.position.z = -.01;
    const g = group(glass, frame);
    g.scale.set(1, 1.35, 1);
    return g;
  },
  stool(color = '#ff6fa3') {
    return group(mesh(G.cyl(.45, .45, .2, 32), plush(color), 0, .3, 0), mesh(G.cyl(.06, .08, .2), gold, 0, .1, 0), mesh(G.cyl(.3, .3, .03), gold, 0, .01, 0));
  },
  bulbs(w = 6) {
    const g = new THREE.Group();
    const cols = ['#ff5fa2', '#ffd23f', '#66d17a', '#3d8bfd', '#9b5de5'];
    for (let i = 0; i <= 12; i++) {
      const x = -w / 2 + i * w / 12;
      const y = -Math.sin(i / 12 * Math.PI) * .4;
      const c = cols[i % cols.length];
      const b = new THREE.Mesh(G.sphere(.07, 12, 8), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: .9 }));
      b.position.set(x, y, 0);
      g.add(b);
    }
    return g;
  },
};

// ---------- Objetos del baño para tirar ----------
Object.assign(OBJECTS, {
  shampoo() {
    const g = group(
      mesh(G.lathe([[0, 0], [.1, 0], [.11, .05], [.11, .3], [.06, .36], [0, .36]]), shiny('#ff8fc8')),
      mesh(G.cyl(.045, .045, .08), shiny('#ffffff'), 0, .4, 0),
    );
    return g;
  },
  shampoo2() {
    return group(
      mesh(G.box(.2, .32, .12, .05), shiny('#6ed3c5'), 0, .16, 0),
      mesh(G.cyl(.04, .04, .07), shiny('#ffd23f'), 0, .35, 0),
    );
  },
  paper() {
    const r = mesh(G.cyl(.14, .14, .22, 28), mat('#ffffff', { roughness: .9 }), 0, .14, 0);
    r.rotation.z = Math.PI / 2;
    const hole = mesh(G.cyl(.05, .05, .23, 16), mat('#c9a77c'), 0, .14, 0);
    hole.rotation.z = Math.PI / 2;
    return group(r, hole);
  },
  cup() {
    const c = mesh(G.lathe([[0, 0], [.09, 0], [.11, .22], [.1, .22], [0, .02]]), shiny('#7cc8ff'));
    const b1 = mesh(G.cyl(.012, .012, .3, 6), shiny('#ff4f7b'), -.03, .26, 0); b1.rotation.z = .2;
    const b2 = mesh(G.cyl(.012, .012, .3, 6), shiny('#66d17a'), .03, .26, 0); b2.rotation.z = -.2;
    return group(c, b1, b2, mesh(G.box(.04, .06, .03, .01), white, -.06, .4, 0), mesh(G.box(.04, .06, .03, .01), white, .06, .4, 0));
  },
});

// ---------- Muebles del baño ----------
Object.assign(FURNITURE, {
  sink() {
    const g = group(
      mesh(G.cyl(.12, .16, .9, 24), shiny('#ffffff'), 0, .45, 0),
      mesh(G.lathe([[0, 0], [.42, .0], [.48, .18], [.44, .2], [.38, .06], [0, .06]]), shiny('#ffffff'), 0, .9, 0),
      mesh(G.cyl(.03, .03, .25), metal, 0, 1.22, -.32),
      rot(mesh(G.cyl(.025, .025, .18), metal, 0, 1.32, -.24), Math.PI / 2, 0, 0),
    );
    return g;
  },
  towels() {
    const g = group(rot(mesh(G.cyl(.025, .025, 1.4), metal, 0, 0, 0), 0, 0, Math.PI / 2));
    ['#ff8fc8', '#7cc8ff', '#ffd23f'].forEach((c, i) => g.add(mesh(G.box(.38, .8, .06, .03), plush(c), -.45 + i * .45, -.38, .03)));
    return g;
  },
  bathmat(color = '#7fdcc8') {
    const m = mesh(G.box(1.6, .03, 1.0, .015), plush(color), 0, .015, 0);
    m.castShadow = false;
    return group(m);
  },
});

Object.assign(OBJECTS, {
  tv() { // está puesta la carrera de perritos
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.66, .94), new THREE.MeshStandardMaterial({ map: tex.tvShow(), emissiveMap: tex.tvShow(), emissive: '#ffffff', emissiveIntensity: .75, roughness: .25 })); scr.position.set(0, .72, .045);
    return group(mesh(G.box(1.8, 1.08, .08, .03), mat('#262230', { roughness: .3 }), 0, .72, 0), scr, mesh(G.box(.16, .2, .06, .02), black, 0, .12, -.01), mesh(G.box(.8, .04, .34, .015), black, 0, .02, 0));
  },
  tower() {
    const g = new THREE.Group(), cols = ['#e76f6f', '#f3c65b', '#58a6a6', '#6f86d6', '#f29b62', '#8cbf6f'];
    [[-.17, .15], [.17, .15], [0, .45], [0, .75], [0, 1.05]].forEach(([x, y], i) => { const b = mesh(G.box(.3, .3, .3, .035), wood(cols[i]), x, y, 0); b.rotation.y = (i % 3 - 1) * .18; g.add(b); });
    const roof = mesh(G.cone(.25, .3, 4), wood(cols[5]), 0, 1.35, 0); roof.rotation.y = Math.PI / 4; g.add(roof);
    return g;
  },
});

// ---------- Elementos con los que se cuida a Bizcocho ----------
export const PROPS = {
  bowl(color) {
    const b = mesh(G.lathe([[0, 0], [.32, 0], [.4, .18], [.36, .2], [.3, .06], [0, .06]]), shiny(color));
    const g = group(b);
    const kibble = new THREE.Group();
    const km = mat('#a0612f', { roughness: .8 });
    for (let i = 0; i < 22; i++) {
      const a = Math.random() * Math.PI * 2, r = Math.random() * .25;
      kibble.add(mesh(G.sphere(.045, 8, 6), km, Math.cos(a) * r, .1 + Math.random() * .06, Math.sin(a) * r));
    }
    const water = new THREE.Mesh(new THREE.CircleGeometry(.33, 32), new THREE.MeshPhysicalMaterial({ color: '#6cc6ff', roughness: .05, transparent: true, opacity: .8, clearcoat: 1 }));
    water.rotation.x = -Math.PI / 2; water.position.y = .16;
    g.add(kibble, water);
    g.userData = { kibble, water };
    return g;
  },
  dogbed() {
    const g = group(
      mesh(G.cyl(.9, .95, .14, 40), plush('#ffb3d9'), 0, .07, 0),
      mesh(G.torus(.82, .2, Math.PI * 2, 16, 48), plush('#ff7fb8'), 0, .24, 0),
      mesh(G.cyl(.72, .72, .1, 40), plush('#fff0f7'), 0, .17, 0),
    );
    g.children[1].rotation.x = Math.PI / 2;
    // huellita
    const paw = mat('#ff7fb8');
    [[0, .23, .1, .1], [-.13, .23, -.06, .05], [0, .23, -.11, .05], [.13, .23, -.06, .05]].forEach(([x, y, z, r]) => g.add(mesh(G.cyl(r, r, .01, 16), paw, x, y, z)));
    return g;
  },
  tub() {
    const w = shiny('#ffffff');
    const g = group(
      mesh(G.box(3.0, .9, 1.6, .3), w, 0, .55, 0),
      mesh(G.box(2.6, .1, 1.2, .04), mat('#7cc8ff', { physical: true, roughness: .05, transparent: true, opacity: .75, clearcoat: 1 }), 0, .86, 0),
    );
    [[-1.3, -.6], [-1.3, .6], [1.3, -.6], [1.3, .6]].forEach(([x, z]) => g.add(mesh(G.sphere(.12), gold, x, .1, z)));
    // pompas encima del agua
    const bubbles = new THREE.Group();
    const bm = mat('#ffffff', { physical: true, roughness: .2, transparent: true, opacity: .9, clearcoat: 1 });
    for (let i = 0; i < 26; i++) bubbles.add(mesh(G.sphere(.08 + Math.random() * .09, 12, 8), bm, rand(-1.2, 1.2), .92, rand(-.5, .5)));
    g.add(bubbles);
    return g;
  },
  shower() {
    const g = group(
      mesh(G.cyl(.035, .035, 1.4), metal, 0, -.7, 0),
      rot(mesh(G.cyl(.035, .035, .5), metal, 0, 0, .25), Math.PI / 2, 0, 0),
      rot(mesh(G.cyl(.22, .12, .14, 28), metal, 0, -.06, .52), .5, 0, 0),
    );
    return g;
  },
  toilet() {
    const w = shiny('#ffffff');
    const g = group(
      mesh(G.lathe([[0, 0], [.28, 0], [.22, .2], [.36, .45], [.38, .5], [0, .5]]), w),
      scl(mesh(G.cyl(.38, .38, .06, 32), shiny('#7fdcc8'), 0, .53, .05), 1, 1, 1.2),
      mesh(G.box(.8, .6, .3, .08), w, 0, .85, -.42),
      mesh(G.box(.18, .05, .08, .02), metal, .25, 1.05, -.3),
    );
    return g;
  },
  pad() {
    const g = group(
      mesh(G.box(1.4, .03, 1.1, .015), mat('#e9f5ff', { roughness: .9 }), 0, .015, 0),
      mesh(G.box(1.2, .035, .9, .015), mat('#bfe3ff', { roughness: .9 }), 0, .02, 0),
    );
    // huella en el centro
    const paw = mat('#7cc8ff');
    [[0, .04, .08, .14], [-.18, .04, -.14, .07], [0, .04, -.2, .07], [.18, .04, -.14, .07]].forEach(([x, y, z, r]) => g.add(mesh(G.cyl(r, r, .01, 16), paw, x, y, z)));
    g.children.forEach(c => c.castShadow = false);
    return g;
  },
  tennis() {
    const m = new THREE.MeshPhysicalMaterial({ color: '#d7f24a', roughness: .9, sheen: 1, sheenColor: new THREE.Color('#ffffff') });
    const b = mesh(G.sphere(.16), m);
    const seam = mesh(G.torus(.16, .012, Math.PI * 2, 8, 40), mat('#ffffff'));
    seam.rotation.set(.6, 0, .4);
    return group(b, seam);
  },
  puddle() {
    const shape = new THREE.Shape();
    for (let i = 0; i <= 24; i++) {
      const a = i / 24 * Math.PI * 2, r = .45 + Math.sin(a * 3) * .07 + Math.cos(a * 5) * .05;
      i ? shape.lineTo(Math.cos(a) * r, Math.sin(a) * r) : shape.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    const m = new THREE.Mesh(new THREE.ShapeGeometry(shape), new THREE.MeshPhysicalMaterial({ color: '#ffe14d', roughness: .05, transparent: true, opacity: .75, clearcoat: 1 }));
    m.rotation.x = -Math.PI / 2; m.position.y = .012;
    m.receiveShadow = true;
    return group(m);
  },
};
function rand(a, b) { return a + Math.random() * (b - a); }
