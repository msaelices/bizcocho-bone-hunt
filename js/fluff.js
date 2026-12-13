// Pelusa: el relleno de cojines y peluches se queda por el suelo y vuela cuando Bizcocho pasa.
import * as THREE from '../vendor/three.min.js';
import { LIM_X, LIM_Z } from './house.js';

const MAX = 450, R = .07;
const rand = (a, b) => a + Math.random() * (b - a);

// copo: tres bolitas con caras marcadas, unidas en una sola geometría
function flakeGeometry() {
  const pos = [];
  [[0, 0, 0, .085], [.08, .015, .03, .065], [-.045, .02, .07, .06]].forEach(([x, y, z, r]) => {
    const p = new THREE.IcosahedronGeometry(r, 1).attributes.position;
    for (let i = 0; i < p.count; i++) pos.push(p.getX(i) + x, p.getY(i) + y, p.getZ(i) + z);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}

export function createFluff({ scene, dog, cxOf }) {
  const m = new THREE.InstancedMesh(flakeGeometry(), new THREE.MeshStandardMaterial({ color: '#fffdf8', roughness: 1, emissive: '#fff4f8', emissiveIntensity: .12 }), MAX);
  m.count = 0; m.frustumCulled = false; m.receiveShadow = true;
  scene.add(m);
  const flakes = []; // { room, p, v, r, s, rest }
  let next = 0, dirty = false;
  const d = new THREE.Object3D();

  function burst(pos, room, n, power = 1) {
    for (let i = 0; i < n; i++) {
      const f = {
        room, rest: false, s: rand(.6, 1.35),
        p: new THREE.Vector3(pos.x + rand(-.2, .2), pos.y + rand(0, .35), pos.z + rand(-.2, .2)),
        v: new THREE.Vector3(rand(-2, 2) * power, rand(1, 3.6), rand(-1.3, 2.2) * power),
        r: new THREE.Euler(rand(0, 6), rand(0, 6), rand(0, 6)),
      };
      // al llenarse, se reutilizan los copos más viejos
      if (flakes.length < MAX) flakes.push(f); else { flakes[next] = f; next = (next + 1) % MAX; }
    }
    dirty = true;
  }
  function clear(room) {
    const keep = room == null ? [] : flakes.filter(f => f.room !== room);
    flakes.length = 0; flakes.push(...keep); next = 0; dirty = true;
  }

  // la aspiradora se traga los copos que tiene debajo; devuelve cuántos
  function suck(p, r) {
    let n = 0;
    for (let i = flakes.length - 1; i >= 0; i--) { const f = flakes[i]; if (f.p.y < .4 && Math.hypot(f.p.x - p.x, f.p.z - p.z) < r) { flakes.splice(i, 1); n++; } }
    if (n) { next = 0; dirty = true; }
    return n;
  }
  const find = (room) => flakes.filter(f => f.room === room && f.rest);

  function update(dt) {
    const dp = dog.root.position;
    for (const f of flakes) {
      if (f.rest) {
        if (!dog.moving) continue;
        const dx = f.p.x - dp.x, dz = f.p.z - dp.z, q = dx * dx + dz * dz;
        if (q > .16) continue;
        const l = Math.sqrt(q) || 1;
        f.v.set(dx / l * rand(.6, 1.6), rand(.8, 1.9), dz / l * rand(.6, 1.6)); f.rest = false;
      }
      dirty = true;
      // cae despacio, como el algodón
      f.v.y = Math.max(-1.6, f.v.y - 7 * dt);
      const drag = 1 - Math.min(1, dt * 1.6);
      f.v.x *= drag; f.v.z *= drag;
      f.p.addScaledVector(f.v, dt);
      f.r.x += f.v.z * dt * 3; f.r.z -= f.v.x * dt * 3;
      const cx = cxOf(f.room), y = R * f.s;
      f.p.x = Math.max(cx - LIM_X, Math.min(cx + LIM_X, f.p.x));
      f.p.z = Math.max(LIM_Z[0], Math.min(LIM_Z[1], f.p.z));
      if (f.p.y < y) { f.p.y = y; f.v.set(0, 0, 0); f.rest = true; }
    }
    if (!dirty) return;
    dirty = false;
    m.count = flakes.length;
    flakes.forEach((f, i) => { d.position.copy(f.p); d.rotation.copy(f.r); d.scale.setScalar(f.s); d.updateMatrix(); m.setMatrixAt(i, d.matrix); });
    m.instanceMatrix.needsUpdate = true;
  }
  return { burst, clear, suck, find, update, get count() { return flakes.length; } };
}
