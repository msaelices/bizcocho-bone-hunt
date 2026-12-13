// Bizcocho en 3D: perrito color crema, oreja izquierda marrón, mancha en el ojo derecho.
// Se construye con esferas y cápsulas y se anima por código (andar, cola, orejas, saltos).
import * as THREE from '../vendor/three.min.js';
import { mat, mesh, G } from './models.js';
import { tex } from './textures.js';
import { fur } from './surfaces.js';

const furMat = (c) => new THREE.MeshPhysicalMaterial({ color: c, ...fur(), roughness: .9, sheen: 1, sheenColor: new THREE.Color('#fff3d6'), sheenRoughness: .45 });
const FUR = furMat('#f3d9a4');
const CREAM = furMat('#fff4e0');
const SPOT = furMat('#8b5a2b');
const EAR2 = furMat('#e2b878');
const EYE = mat('#21140c', { physical: true, roughness: .1, clearcoat: 1 });
const NOSE = mat('#2b1d14', { physical: true, roughness: .25, clearcoat: 1 });
const PINK = mat('#ff7b9c', { roughness: .4 });
const WHITE = mat('#ffffff', { roughness: .2 });

const scl = (o, x, y = x, z = x) => { o.scale.set(x, y, z); return o; };

// ---------- Armario: prendas 3D ----------
const shiny = (c) => mat(c, { physical: true, roughness: .3, clearcoat: 1, clearcoatRoughness: .2 });
const cloth = (c, map) => new THREE.MeshPhysicalMaterial({ color: map ? '#ffffff' : c, map, roughness: .85, sheen: .8, sheenColor: new THREE.Color('#ffffff') });
const gold = mat('#ffc83d', { metalness: .85, roughness: .25 });

function heartShape(s) {
  const p = new THREE.Shape();
  p.moveTo(0, -s * .9);
  p.bezierCurveTo(-s * 1.5, 0, -s * .6, s * 1, 0, s * .3);
  p.bezierCurveTo(s * .6, s * 1, s * 1.5, 0, 0, -s * .9);
  return p;
}
function starShape(r) {
  const p = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const a = i * Math.PI / 5 + Math.PI / 2, rr = i % 2 ? r * .45 : r;
    i ? p.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : p.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  return p;
}
const extrude = (shape, depth, m) => {
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: .01, bevelThickness: .01, bevelSegments: 2 });
  g.center();
  return mesh(g, m);
};

// Cada prenda: dónde va (head | neck | body) y cómo se construye.
export const WARDROBE = {
  hat: {
    icon: '🎩',
    items: [
      { id: 'none', icon: '🚫' },
      { id: 'party', icon: '🥳', at: 'head', make() {
        const c = mesh(G.cone(.2, .5, 32), cloth('#fff', tex.stripes('#ff5fa2', '#ffe066', 5)), 0, .25, 0);
        const p = mesh(G.sphere(.07), cloth('#7cc8ff'), 0, .52, 0);
        const g = new THREE.Group(); g.add(c, p); g.position.set(.08, .36, 0); g.rotation.z = -.25; return g;
      } },
      { id: 'crown', icon: '👑', at: 'head', make() {
        const g = new THREE.Group();
        g.add(mesh(G.cyl(.24, .22, .12, 32, true), gold, 0, .06, 0));
        for (let i = 0; i < 7; i++) {
          const a = i / 7 * Math.PI * 2;
          g.add(mesh(G.cone(.06, .16, 12), gold, Math.cos(a) * .23, .19, Math.sin(a) * .23));
          g.add(mesh(G.sphere(.03), shiny(['#ff4f7b', '#4fc3f7', '#66d17a'][i % 3]), Math.cos(a) * .24, .06, Math.sin(a) * .24));
        }
        g.position.set(0, .34, 0); g.rotation.z = .12; return g;
      } },
      { id: 'cap', icon: '🧢', at: 'head', make() {
        const g = new THREE.Group();
        const dome = mesh(new THREE.SphereGeometry(.38, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), cloth('#3d8bfd'));
        const visor = scl(mesh(G.cyl(.26, .26, .03, 32), cloth('#2563c9'), 0, .02, .3), 1, 1, .8);
        g.add(dome, visor, mesh(G.sphere(.05), cloth('#2563c9'), 0, .38, 0));
        g.position.set(0, .14, -.02); g.rotation.x = -.12; return g;
      } },
      { id: 'bow', icon: '🎀', at: 'head', make() {
        const m = shiny('#ff6fae');
        const g = new THREE.Group();
        const l = scl(mesh(G.sphere(.12), m, -.12, 0, 0), 1.2, .8, .5), r = scl(mesh(G.sphere(.12), m, .12, 0, 0), 1.2, .8, .5);
        g.add(l, r, mesh(G.sphere(.06), shiny('#ff3d8b')));
        g.position.set(-.22, .33, .08); g.rotation.set(0, .3, .4); return g;
      } },
      { id: 'tophat', icon: '🎩', at: 'head', make() {
        const m = mat('#2a2a2e', { roughness: .4 });
        const g = new THREE.Group();
        g.add(mesh(G.cyl(.36, .36, .03, 32), m), mesh(G.cyl(.2, .21, .38, 32), m, 0, .2, 0), mesh(G.cyl(.215, .215, .07, 32), shiny('#e53950'), 0, .06, 0));
        g.position.set(0, .36, 0); g.rotation.z = -.15; return g;
      } },
      { id: 'flower', icon: '🌼', at: 'head', make() {
        const g = new THREE.Group();
        for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; g.add(scl(mesh(G.sphere(.07), shiny('#ffffff'), Math.cos(a) * .08, Math.sin(a) * .08, 0), 1, 1, .4)); }
        g.add(mesh(G.sphere(.055), shiny('#ffc93c')));
        g.position.set(.25, .3, .14); g.rotation.y = .5; return g;
      } },
    ],
  },
  glasses: {
    icon: '🕶️',
    items: [
      { id: 'none', icon: '🚫' },
      { id: 'sun', icon: '🕶️', at: 'face', make() {
        const m = mat('#151515', { physical: true, roughness: .05, clearcoat: 1, metalness: .3 });
        const g = new THREE.Group();
        g.add(scl(mesh(G.box(.2, .14, .03, .05), m, -.15, 0, 0), 1), mesh(G.box(.2, .14, .03, .05), m, .15, 0, 0), mesh(G.box(.12, .025, .02, .01), m, 0, .03, 0));
        return g;
      } },
      { id: 'heart', icon: '😍', at: 'face', make() {
        const m = shiny('#ff3d6e');
        const g = new THREE.Group();
        const a = extrude(heartShape(.1), .03, m), b = extrude(heartShape(.1), .03, m);
        a.position.x = -.15; b.position.x = .15;
        g.add(a, b, mesh(G.box(.12, .025, .02, .01), m, 0, .02, 0));
        return g;
      } },
      { id: 'round', icon: '👓', at: 'face', make() {
        const m = shiny('#9b5de5');
        const lens = mat('#bfe6ff', { transparent: true, opacity: .3, roughness: .05 });
        const g = new THREE.Group();
        [-.15, .15].forEach(x => { g.add(mesh(G.torus(.1, .018), m, x, 0, 0)); g.add(mesh(new THREE.CircleGeometry(.1, 24), lens, x, 0, 0)); });
        g.add(mesh(G.torus(.05, .015, Math.PI), m, 0, .01, 0));
        return g;
      } },
      { id: 'star', icon: '⭐', at: 'face', make() {
        const m = shiny('#ffd23f');
        const g = new THREE.Group();
        const a = extrude(starShape(.13), .03, m), b = extrude(starShape(.13), .03, m);
        a.position.x = -.15; b.position.x = .15;
        g.add(a, b);
        return g;
      } },
    ],
  },
  neck: {
    icon: '🎀',
    items: [
      { id: 'none', icon: '🚫' },
      { id: 'collar', icon: '🔴', at: 'neck', make() {
        const g = new THREE.Group();
        const c = mesh(G.torus(.3, .045, Math.PI * 2, 12, 40), shiny('#e53950')); c.rotation.x = Math.PI / 2;
        const tag = mesh(G.cyl(.07, .07, .02, 24), gold, 0, -.1, .3); tag.rotation.x = Math.PI / 2;
        g.add(c, tag); return g;
      } },
      { id: 'bowtie', icon: '🦋', at: 'neck', make() {
        const m = cloth('#3d8bfd');
        const g = new THREE.Group();
        const l = mesh(G.cone(.1, .18, 4), m, -.09, 0, 0); l.rotation.z = -Math.PI / 2;
        const r = mesh(G.cone(.1, .18, 4), m, .09, 0, 0); r.rotation.z = Math.PI / 2;
        g.add(l, r, mesh(G.sphere(.055), cloth('#2563c9')));
        g.position.set(0, -.04, .3); return g;
      } },
      { id: 'scarf', icon: '🧣', at: 'neck', make() {
        const m = cloth('#29b6f6', tex.stripes('#29b6f6', '#ffffff', 8, true));
        const g = new THREE.Group();
        const c = mesh(G.torus(.3, .08, Math.PI * 2, 12, 40), m); c.rotation.x = Math.PI / 2;
        const tail = mesh(G.box(.14, .4, .05, .03), m, .12, -.2, .3); tail.rotation.z = .25;
        g.add(c, tail); return g;
      } },
      { id: 'flowers', icon: '🌸', at: 'neck', make() {
        const g = new THREE.Group();
        const cols = ['#ff8fc8', '#ffd84a', '#9be564', '#7cc8ff', '#ffffff'];
        for (let i = 0; i < 14; i++) {
          const a = i / 14 * Math.PI * 2;
          g.add(mesh(G.sphere(.065), shiny(cols[i % cols.length]), Math.cos(a) * .31, 0, Math.sin(a) * .31));
        }
        return g;
      } },
    ],
  },
  body: {
    icon: '👕',
    items: [
      { id: 'none', icon: '🚫' },
      { id: 'stripes', icon: '👕', at: 'body', make() {
        const t = tex.stripes('#ff7a59', '#ffffff', 6, true); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 1);
        const m = mesh(G.capsule(.455, .45), cloth('#fff', t)); m.rotation.x = Math.PI / 2; m.scale.set(1, 1, 1);
        return m;
      } },
      { id: 'sweater', icon: '🧶', at: 'body', make() {
        const g = new THREE.Group();
        const m = mesh(G.capsule(.46, .45), cloth('#fff', tex.knit('#4caf50'))); m.rotation.x = Math.PI / 2;
        const h = extrude(heartShape(.1), .02, shiny('#ffffff')); h.position.set(.47, .05, 0); h.rotation.y = Math.PI / 2; h.rotation.z = Math.PI;
        const h2 = h.clone(); h2.position.x = -.47; h2.rotation.y = -Math.PI / 2;
        g.add(m, h, h2); return g;
      } },
      { id: 'tutu', icon: '👗', at: 'body', make() {
        const g = new THREE.Group();
        const top = mesh(G.capsule(.455, .4), cloth('#ffb3d9')); top.rotation.x = Math.PI / 2;
        const geo = new THREE.CylinderGeometry(.5, .78, .22, 48, 1, true);
        const pos = geo.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          const a = Math.atan2(pos.getZ(i), pos.getX(i));
          const k = 1 + Math.sin(a * 16) * .06;
          pos.setX(i, pos.getX(i) * k); pos.setZ(i, pos.getZ(i) * k);
        }
        geo.computeVertexNormals();
        const skirt = mesh(geo, new THREE.MeshPhysicalMaterial({ color: '#ff8fc8', roughness: .6, side: THREE.DoubleSide, sheen: 1, sheenColor: new THREE.Color('#fff') }), 0, -.2, 0);
        skirt.scale.set(1, 1, 1.4);
        g.add(top, skirt); return g;
      } },
      { id: 'cape', icon: '🦸', at: 'body', make() {
        const geo = new THREE.PlaneGeometry(1.0, 1.1, 10, 10);
        const pos = geo.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          const x = pos.getX(i), y = pos.getY(i);
          const t = (.55 - y) / 1.1;
          pos.setX(i, x * (.65 + t * .5));
          pos.setZ(i, -Math.cos(x * 2.2) * .25 * (1 - t * .3));
        }
        geo.computeVertexNormals();
        const cape = mesh(geo, new THREE.MeshPhysicalMaterial({ color: '#e53950', roughness: .5, side: THREE.DoubleSide, sheen: 1, sheenColor: new THREE.Color('#ff9aa8') }));
        cape.rotation.x = -Math.PI / 2 + .35;
        cape.position.set(0, .45, -.1);
        cape.name = 'cape';
        const star = extrude(starShape(.14), .02, shiny('#ffcc33'));
        star.position.set(0, .82, -.32); star.rotation.x = -Math.PI / 2 + .35;
        const g = new THREE.Group(); g.add(cape, star); return g;
      } },
    ],
  },
};
export const SLOTS = ['hat', 'glasses', 'neck', 'body'];

// ---------- El perrito ----------
// Tamaño respecto al modelo: pequeño, para que la casa se vea enorme
export const DOG_SCALE = .5;
export class Dog {
  constructor() {
    const root = this.root = new THREE.Group();
    root.scale.setScalar(DOG_SCALE);
    const body = this.body = new THREE.Group();      // todo lo que sube y baja al andar
    root.add(body);

    // sombra suave bajo el perrito (además de la sombra real)
    const blob = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.9), new THREE.MeshBasicMaterial({ map: tex.shadowBlob(), transparent: true, depthWrite: false }));
    blob.rotation.x = -Math.PI / 2; blob.position.y = .01;
    root.add(blob);

    // Tronco
    const torso = this.torso = new THREE.Group();
    torso.position.set(0, .78, 0);
    body.add(torso);
    const trunk = mesh(G.capsule(.42, .45), FUR); trunk.rotation.x = Math.PI / 2;
    torso.add(trunk);
    torso.add(scl(mesh(G.sphere(.34), CREAM, 0, -.12, .1), 1, .8, 1.3));
    torso.add(scl(mesh(G.sphere(.17), SPOT, .3, .2, -.15), .6, 1, 1.2));
    torso.add(scl(mesh(G.sphere(.12), SPOT, -.32, .12, .2), .5, 1, 1));
    this.bodyAnchor = new THREE.Group(); torso.add(this.bodyAnchor);

    // Patas
    this.legs = [];
    [[-.22, .32], [.22, .32], [-.22, -.32], [.22, -.32]].forEach(([x, z], i) => {
      const hip = new THREE.Group();
      hip.position.set(x, .62, z);
      const leg = mesh(G.capsule(.12, .3), FUR, 0, -.25, 0);
      const paw = scl(mesh(G.sphere(.14), i === 1 ? SPOT : CREAM, 0, -.48, .05), 1, .7, 1.25);
      hip.add(leg, paw);
      body.add(hip);
      this.legs.push(hip);
    });

    // Cola
    this.tail = new THREE.Group();
    this.tail.position.set(0, .98, -.6);
    const tailMesh = mesh(G.capsule(.075, .32), FUR, 0, .2, -.06); tailMesh.rotation.x = -.4;
    const tip = mesh(G.sphere(.09), SPOT, 0, .4, -.14);
    this.tail.add(tailMesh, tip);
    this.tail.rotation.x = -.5;
    body.add(this.tail);

    // Cuello y cabeza
    body.add(mesh(G.sphere(.3), FUR, 0, 1.08, .42));
    this.neckAnchor = new THREE.Group(); this.neckAnchor.position.set(0, 1.12, .44); this.neckAnchor.rotation.x = -.5;
    body.add(this.neckAnchor);

    const head = this.head = new THREE.Group();
    head.position.set(0, 1.42, .6);
    body.add(head);
    head.add(scl(mesh(G.sphere(.42), FUR), 1.05, .95, 1));
    head.add(scl(mesh(G.sphere(.12), SPOT, -.1, .33, .18), 1.2, .5, 1));      // mancha en la frente
    head.add(scl(mesh(G.sphere(.15), SPOT, .17, .08, .3), 1, .9, .55));        // mancha del ojo
    // hocico
    head.add(scl(mesh(G.sphere(.22), CREAM, 0, -.13, .33), 1.1, .78, .9));
    head.add(scl(mesh(G.sphere(.07), NOSE, 0, -.04, .53), 1.3, .9, 1));
    head.add(mesh(G.sphere(.02), WHITE, -.03, -.01, .6));
    this.tongue = scl(mesh(G.sphere(.07), PINK, 0, -.26, .45), 1, 1.3, .5);
    head.add(this.tongue);
    // mejillas
    const cheek = mat('#ffa8a8', { transparent: true, opacity: .6, roughness: .9 });
    head.add(scl(mesh(G.sphere(.06), cheek, -.26, -.1, .3), 1, .7, .4));
    head.add(scl(mesh(G.sphere(.06), cheek, .26, -.1, .3), 1, .7, .4));
    // ojos
    this.eyes = [];
    [-.15, .15].forEach(x => {
      const e = new THREE.Group();
      e.position.set(x, .07, .36);
      e.add(scl(mesh(G.sphere(.075), EYE), 1, 1.1, .7), mesh(G.sphere(.025), WHITE, .025, .035, .05));
      head.add(e); this.eyes.push(e);
    });
    // cejitas
    [-.15, .15].forEach((x, i) => {
      const b = mesh(G.capsule(.015, .07), mat('#6b4423'), x, .2, .37);
      b.rotation.z = Math.PI / 2 + (i ? -.2 : .2);
      head.add(b);
    });
    // orejas
    this.ears = [];
    [[-1, SPOT], [1, EAR2]].forEach(([s, m]) => {
      const pivot = new THREE.Group();
      pivot.position.set(s * .36, .22, -.02);
      const ear = scl(mesh(G.sphere(.2), m, s * .06, -.22, 0), .55, 1.25, .95);
      pivot.add(ear);
      pivot.rotation.z = s * .25;
      head.add(pivot);
      this.ears.push(pivot);
    });
    this.headAnchor = new THREE.Group(); head.add(this.headAnchor);
    this.faceAnchor = new THREE.Group(); this.faceAnchor.position.set(0, .08, .43); head.add(this.faceAnchor);

    // Estado de animación
    this.pos = root.position;
    this.heading = 0;
    this.targetHeading = 0;
    this.path = [];
    this.speed = 3.2;
    this.moving = false;
    this.t = 0;
    this.jumpT = 0; this.jumpD = .55; this.jumpH = .7; this.lunge = 0;
    this.jumpFrom = 0; this.spin = false; // doble salto: desde qué altura, y con giro
    this.happyT = 0;
    this.blinkT = 2;
    this.lookAt = null;
    this.items = {};
    this.pose = 'stand';
    this.poseT = 0;
    this.onArrive = null;
    this.sad = false;

    // boca (para llevar la pelota)
    this.mouth = new THREE.Group(); this.mouth.position.set(0, -.24, .5); head.add(this.mouth);

    // espuma del baño
    this.foam = new THREE.Group();
    const foamMat = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: .3, transmission: 0, transparent: true, opacity: .95, clearcoat: 1 });
    const foamSpots = [[0, 1.2, 0], [.3, 1.0, .25], [-.3, 1.05, -.2], [.25, 1.1, -.35], [-.28, .95, .3], [0, 1.15, .45], [0, 1.2, -.45], [.1, 1.85, .55], [-.25, 1.75, .5], [.28, 1.78, .55]];
    foamSpots.forEach(([x, y, z], i) => {
      const b = new THREE.Mesh(G.sphere(.11 + (i % 3) * .04, 14, 10), foamMat);
      b.position.set(x, y, z); b.userData.base = b.scale.x;
      this.foam.add(b);
    });
    this.foam.scale.setScalar(.001); this.foam.visible = false;
    body.add(this.foam);
    this.foamAmt = 0;

    // manchas de barro cuando está sucio
    this.dirt = new THREE.Group();
    const mud = mat('#8a6240', { roughness: 1 });
    [[.1, .95, .5], [.36, .9, .1], [-.3, 1.32, .86], [-.38, .82, -.2], [.2, .55, .4], [.22, 1.62, .9]].forEach(([x, y, z], i) => {
      const m = new THREE.Mesh(G.sphere(.09 + (i % 2) * .04, 10, 8), mud);
      m.position.set(x, y, z); m.scale.set(1, .6, 1);
      this.dirt.add(m);
    });
    this.dirt.visible = false;
    body.add(this.dirt);
  }

  wear(outfit) {
    const anchors = { head: this.headAnchor, face: this.faceAnchor, neck: this.neckAnchor, body: this.bodyAnchor };
    for (const slot of SLOTS) {
      const want = outfit[slot] || 'none';
      if (this.items[slot] && this.items[slot].id === want) continue;
      if (this.items[slot]) { this.items[slot].obj.removeFromParent(); this.items[slot] = null; }
      const def = WARDROBE[slot].items.find(i => i.id === want);
      if (def && def.make) {
        const obj = def.make();
        obj.traverse(o => { if (o.isMesh) { o.castShadow = true; } });
        anchors[def.at].add(obj);
        this.items[slot] = { id: want, obj };
      }
    }
  }

  goTo(points, speed = 3.2, onArrive = null) {
    this.path = points.map(p => p.clone());
    this.speed = speed;
    this.onArrive = onArrive;
    if (this.pose !== 'stand') this.setPose('stand');
  }
  stop() { this.path = []; this.onArrive = null; }

  // stand | sit | sleep | side | pee | eat | shake
  setPose(p, seconds = 0) { this.pose = p; this.poseT = seconds; }

  jump() { if (this.jumpT <= 0) { this.jumpT = this.jumpD = .55; this.jumpH = .7; this.lunge = this.jumpFrom = 0; this.spin = false; } }
  // Botón de salto: en el aire, otra vez, da un segundo salto con giro. Devuelve 1, 2 o 0 si no puede.
  bounce() {
    if (this.jumpT > 0 && this.spin) return 0;
    const second = this.jumpT > 0;
    this.jumpFrom = second ? this.body.position.y : 0; this.spin = second;
    this.jumpT = this.jumpD = second ? .75 : .6; this.jumpH = second ? 1.5 : 1.2; this.lunge = 0;
    return second ? 2 : 1;
  }
  // salto hasta algo: `up` y `forward` en unidades de la casa. Devuelve lo que tarda en tocarlo.
  leap(up, forward) {
    this.jumpT = this.jumpD = .5 + Math.max(0, up) * .12;
    this.jumpH = Math.max(.35, up) / DOG_SCALE; this.lunge = Math.max(0, forward) / DOG_SCALE;
    this.jumpFrom = 0; this.spin = false;
    return this.jumpD / 2;
  }
  happy(sec = 1.5) { this.happyT = sec; this.jump(); }

  setFoam(a) { this.foamAmt = Math.max(0, Math.min(1, a)); }
  setDirty(d) { this.dirt.visible = d > .6; this.dirt.children.forEach((m, i) => m.visible = d > .6 + i * .08); }

  update(dt, cameraPos) {
    this.t += dt;
    const k = 1 - Math.exp(-dt * 10);
    // movimiento a lo largo del camino
    let moving = false;
    if (this.path.length) {
      const target = this.path[0];
      const dx = target.x - this.pos.x, dz = target.z - this.pos.z;
      const d = Math.hypot(dx, dz);
      if (d < .05) {
        this.path.shift();
        if (!this.path.length && this.onArrive) { const f = this.onArrive; this.onArrive = null; f(); }
      } else {
        const step = Math.min(d, this.speed * dt);
        this.pos.x += dx / d * step; this.pos.z += dz / d * step;
        this.targetHeading = Math.atan2(dx, dz);
        moving = true;
      }
    } else if (cameraPos && this.pose === 'stand' && !this.faceLock) {
      // quieto: mira hacia la cámara
      this.targetHeading = Math.atan2(cameraPos.x - this.pos.x, cameraPos.z - this.pos.z) * .85;
    }
    if (this.faceLock != null && !moving) this.targetHeading = this.faceLock;
    this.moving = moving;
    let dh = this.targetHeading - this.heading;
    while (dh > Math.PI) dh -= Math.PI * 2;
    while (dh < -Math.PI) dh += Math.PI * 2;
    this.heading += dh * Math.min(1, dt * (moving || this.faceLock != null ? 10 : 4));
    this.root.rotation.y = this.heading;

    // pose temporal
    if (this.poseT > 0) { this.poseT -= dt; if (this.poseT <= 0) this.pose = 'stand'; }
    const P = moving ? 'stand' : this.pose;

    // valores objetivo de la pose
    const run = moving ? Math.min(1.6, this.speed / 3.2) : 0;
    const ph = this.t * (moving ? 11 + run * 4 : 0);
    let bRX = 0, bRY = 0, bRZ = 0, bPX = 0, bPY = 0, bPZ = 0, hRX = 0, hRZ = 0, closed = false, tailUp = 0;
    const legX = [0, 0, 0, 0], legZ = [0, 0, 0, 0];
    if (moving) {
      this.legs.forEach((l, i) => legX[i] = Math.sin(ph) * .7 * ((i === 0 || i === 3) ? 1 : -1));
      bPY = Math.abs(Math.sin(ph)) * .08; hRX = .08;
    } else if (P === 'sit') {
      bRX = -.5; bPY = -.2; legX[0] = legX[1] = .5; legX[2] = legX[3] = -1.1; hRX = .3;
    } else if (P === 'sleep') {
      bPY = -.4; legX[0] = legX[1] = -1.45; legX[2] = legX[3] = 1.45; hRX = .35; hRZ = .25; closed = true;
      bPY += Math.sin(this.t * 1.6) * .015;
    } else if (P === 'side') {
      bRZ = 1.5; bPX = .74; bPY = .02; hRX = -.1; closed = true;
      this.legs.forEach((l, i) => legX[i] = Math.sin(this.t * 9 + i * 1.7) * .6);
    } else if (P === 'pee') {
      legZ[3] = 1.25; bRZ = -.14; tailUp = .5; hRX = -.1;
    } else if (P === 'chew') {
      bRX = .2; legX[0] = legX[1] = -.3; legX[2] = legX[3] = .3; hRX = .6; hRZ = Math.sin(this.t * 26) * .45; tailUp = .4;
    } else if (P === 'sad') {
      bRX = -.5; bPY = -.2; legX[0] = legX[1] = .5; legX[2] = legX[3] = -1.1; hRX = .45; hRZ = .2;
    } else if (P === 'eat') {
      bRX = .2; legX[0] = legX[1] = -.2; legX[2] = legX[3] = -.2; hRX = .85 + Math.sin(this.t * 14) * .1;
    } else if (P === 'shake') {
      bRY = Math.sin(this.t * 45) * .35; bRZ = Math.sin(this.t * 45 + 1) * .12; closed = true;
    } else {
      bPY = Math.sin(this.t * 2.2) * .01;
      hRX = Math.sin(this.t * .7) * .04; hRZ = Math.sin(this.t * .9) * .08;
    }
    if (this.jumpT > 0) {
      this.jumpT -= dt;
      const u = Math.max(0, Math.min(1, 1 - this.jumpT / this.jumpD)), arc = Math.sin(u * Math.PI);
      bPY += arc * this.jumpH + this.jumpFrom * (1 - u); bPZ = arc * this.lunge;
      if (this.spin) bRY = u * Math.PI * 2;
    }
    const L = (a, b, f = k) => a + (b - a) * f;
    const b = this.body;
    b.rotation.x = L(b.rotation.x, bRX); b.rotation.z = L(b.rotation.z, bRZ);
    if (this.spin && this.jumpT <= 0) { this.spin = false; b.rotation.y = 0; }
    b.rotation.y = P === 'shake' || this.spin ? bRY : L(b.rotation.y, bRY);
    b.position.x = L(b.position.x, bPX);
    b.position.z = bPZ;
    b.position.y = this.jumpT > 0 || moving ? bPY : L(b.position.y, bPY);
    this.legs.forEach((l, i) => {
      l.rotation.x = L(l.rotation.x, legX[i], Math.min(1, dt * 14));
      l.rotation.z = L(l.rotation.z, legZ[i]);
    });
    this.head.rotation.x = L(this.head.rotation.x, hRX);
    this.head.rotation.z = L(this.head.rotation.z, hRZ);
    this.torso.scale.set(1, 1 + Math.sin(this.t * (P === 'sleep' ? 1.6 : 2.2)) * (P === 'sleep' ? .04 : .015), 1);

    const excited = this.happyT > 0 || moving || P === 'side';
    if (this.happyT > 0) this.happyT -= dt;
    const wagSpeed = P === 'sleep' ? 0 : excited ? 22 : this.sad ? 4 : 9;
    this.tail.rotation.z = Math.sin(this.t * wagSpeed) * (excited ? .7 : .4);
    this.tail.rotation.x = L(this.tail.rotation.x, -.5 - tailUp + (this.sad ? .5 : 0));
    this.ears.forEach((e, i) => {
      const s = i ? 1 : -1;
      const flap = moving ? Math.sin(ph * 2 + i) * .25 : P === 'shake' ? Math.sin(this.t * 45) * .6 : Math.sin(this.t * 1.5 + i) * .04;
      const jumpFlap = this.jumpT > 0 ? .5 : 0;
      e.rotation.z = s * ((this.sad ? .05 : .25) + flap + jumpFlap);
    });
    this.tongue.scale.y = P === 'sleep' ? .2 : 1.3 + Math.sin(this.t * 9) * (excited ? .25 : .08);

    // parpadeo
    this.blinkT -= dt;
    const blink = this.blinkT < .12 ? .1 : 1;
    if (this.blinkT < 0) this.blinkT = 2 + Math.random() * 3;
    this.eyes.forEach(e => e.scale.y = closed ? .1 : blink);

    // espuma
    const fs = this.foam.scale.x + ((this.foamAmt > .02 ? .4 + this.foamAmt * .6 : .001) - this.foam.scale.x) * k;
    this.foam.scale.setScalar(Math.max(.001, fs));
    this.foam.visible = fs > .01;
    this.foam.children.forEach((m, i) => { const w = 1 + Math.sin(this.t * 3 + i) * .08; m.scale.setScalar(w); });
    this.foam.position.y = -this.body.position.y * 0;

    // capa al viento
    const cape = this.items.body && this.items.body.obj.getObjectByName('cape');
    if (cape) cape.rotation.x = -Math.PI / 2 + .35 + (moving ? .5 : Math.sin(this.t * 2) * .05);
  }
}
