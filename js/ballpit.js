// Piscina de bolas de la sala de juegos: Bizcocho se tira de cabeza, bucea y salen bolas volando.
import * as THREE from '../vendor/three.min.js';
import { mat, mesh, G, plush } from './models.js';
import { fitTextures } from './surfaces.js';
import { sfx } from './audio.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const rand = (a, b) => a + Math.random() * (b - a);
const X = 2.7, Z = -1.9, R = 1.35, H = .55, BR = .115, N = 230, LOOSE = 40;
const COLORS = ['#ef5d60', '#f6c445', '#4db6ac', '#5c86e0', '#f2955a', '#8ccf6b'].map(c => new THREE.Color(c));

export function createBallPit({ scene, dog, nav, cxOf, roomIndex, tasks, burst, hearts, emit, state }) {
  const ri = roomIndex.juegos, cx = cxOf(ri) + X, { go, wait, sit, atEnd, stop } = tasks;
  const g = new THREE.Group(), cols = ['#f6a5b4', '#ffe1a6', '#9fd8d2', '#b6c6f5'];
  // borde acolchado por gajos
  for (let i = 0; i < 16; i++) {
    const a = (i + .5) / 16 * Math.PI * 2, s = mesh(G.box(.62, H, .3, .12), plush(cols[i % 4]), Math.sin(a) * (R + .12), H / 2, Math.cos(a) * (R + .12)); s.rotation.y = a; g.add(s);
  }
  g.add(mesh(G.cyl(R, R, .1, 40), mat('#5c86e0', { roughness: .9 }), 0, .05, 0));
  fitTextures(g); g.position.set(cx, 0, Z); scene.add(g);
  nav.add(ri, g, true);

  const balls = new THREE.InstancedMesh(new THREE.SphereGeometry(BR, 14, 10), new THREE.MeshStandardMaterial({ roughness: .28 }), N);
  balls.castShadow = balls.receiveShadow = true; balls.frustumCulled = false; scene.add(balls);
  const list = Array.from({ length: N }, (_, i) => {
    // capa de abajo, relleno y capa de arriba
    const a = i * 2.39996, r = Math.sqrt((i % 116 + .5) / 116) * (R - .16), y = i < 116 ? .24 : .41;
    const home = V(cx + Math.sin(a) * r, y + rand(-.03, .03), Z + Math.cos(a) * r);
    balls.setColorAt(i, COLORS[Math.random() * 6 | 0]);
    return { home, p: home.clone(), v: V(), out: false, rest: true };
  });
  const d = new THREE.Object3D();
  let dirty = true, inside = false, t = 0;
  const floor = cxOf(ri);

  function splash(n) {
    const free = list.filter(b => !b.out && b.home.y > .35).sort((a, b) => a.p.distanceTo(dog.root.position) - b.p.distanceTo(dog.root.position)).slice(0, n);
    const outN = list.filter(b => b.out).length;
    free.forEach((b, i) => { const a = rand(0, 6.28), far = outN + i < LOOSE && i % 3 === 0; b.v.set(Math.sin(a) * (far ? rand(1.5, 2.8) : .7), rand(2.5, far ? 4.6 : 3.6), Math.abs(Math.cos(a)) * (far ? rand(1, 2.6) : .5) * (far ? 1 : Math.sign(Math.cos(a)))); b.out = far; b.rest = false; });
    dirty = true; for (let i = 0; i < 4; i++) setTimeout(sfx.bubble, i * 60);
  }
  function dive() {
    go(V(cx - .1, 0, Z + R + .75), () => {
      dog.faceLock = Math.PI; dog.jump(); sfx.boing(); sit(V(cx, .12, Z)); inside = true;
      atEnd(() => { inside = false; });
      wait(.35, () => { splash(40); emit('pit'); });
      [[.5, .1], [-.45, -.4], [.1, .5]].forEach(([x, z], i) => {
        wait(1 + i * .85, () => { dog.faceLock = Math.atan2(x, z); sit(V(cx + x, i === 1 ? -.28 : .1, Z + z)); splash(16); if (i === 1) sfx.giggle(); });
      });
      wait(3.6, () => { dog.jump(); splash(34); hearts(V(cx, 1.1, Z)); });
      wait(4.3, () => { stop(); state.needs.fun = Math.max(0, state.needs.fun - .5); dog.happy(1.2); sfx.bark(); });
    });
  }

  function update(dt) {
    t += dt;
    const p = dog.root.position, near = Math.abs(p.x - cx) < 9;
    if (!near && !dirty) return;
    for (const b of list) {
      const dx = b.p.x - p.x, dz = b.p.z - p.z, q = dx * dx + dz * dz;
      if (b.rest) {
        if (inside && !b.out && q < .2) { const l = Math.sqrt(q) || 1; b.p.x += (b.home.x + dx / l * .22 - b.p.x) * .2; b.p.z += (b.home.z + dz / l * .22 - b.p.z) * .2; b.p.y += (b.home.y + .12 - b.p.y) * .2; dirty = true; }
        else if (!b.out && b.p.distanceToSquared(b.home) > 1e-4) { b.p.lerp(b.home, Math.min(1, dt * 4)); dirty = true; }
        else if (b.out && dog.moving && q < .1 && p.y < .3) { const l = Math.sqrt(q) || 1; b.v.set(dx / l * 2.2, 1, dz / l * 2.2); b.rest = false; }
        continue;
      }
      dirty = true; b.v.y -= 12 * dt; b.p.addScaledVector(b.v, dt);
      if (b.out) {
        if (b.p.y < BR) { b.p.y = BR; b.v.y = Math.abs(b.v.y) > .7 ? -b.v.y * .55 : 0; b.v.x *= .96; b.v.z *= .96; if (b.v.lengthSq() < .03) b.rest = true; }
        b.p.x = Math.max(floor - 6.6, Math.min(floor + 6.6, b.p.x)); b.p.z = Math.max(-3.7, Math.min(4.2, b.p.z));
        const ex = b.p.x - cx, ez = b.p.z - Z, e = Math.hypot(ex, ez); if (e < R + .4 && b.p.y < H) { b.p.x = cx + ex / e * (R + .4); b.p.z = Z + ez / e * (R + .4); }
      } else if (b.v.y < 0 && b.p.y < b.home.y) b.rest = true;
    }
    if (!dirty) return;
    dirty = false;
    list.forEach((b, i) => { d.position.copy(b.p); d.updateMatrix(); balls.setMatrixAt(i, d.matrix); });
    balls.instanceMatrix.needsUpdate = true;
  }
  const spot = () => V(cx, 1.3, Z);
  return {
    update, spot,
    pickables: (r) => r === ri ? [[0, .4], [-.8, .2], [.8, .2]].map(([x, z]) => ({ c: V(cx + x, .35, Z + z), r: .72, bias: -.2, tap: dive })) : [],
    tidy: (r) => { if (r === ri) list.forEach(b => { if (b.out) { b.out = false; b.rest = true; } }); dirty = true; },
  };
}
