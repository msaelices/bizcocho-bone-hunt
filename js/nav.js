// Por dónde puede andar Bizcocho: rejilla por habitación con los muebles como obstáculos.
import * as THREE from '../vendor/three.min.js';

const CELL = .25, PAD = .26;

export function createNav({ cxOf, count, width, zMin, zMax }) {
  const half = width / 2 - .5;
  const cols = Math.round(half * 2 / CELL) + 1, rows = Math.round((zMax - zMin) / CELL) + 1;
  const boxes = Array.from({ length: count }, () => []);    // obstáculos
  const supports = Array.from({ length: count }, () => []); // muebles sobre los que puede haber cosas

  const X = (ri, c) => cxOf(ri) - half + c * CELL, Z = (r) => zMin + r * CELL;
  const free = (ri, x, z) => !boxes[ri].some(b => x > b.min.x - PAD && x < b.max.x + PAD && z > b.min.z - PAD && z < b.max.z + PAD);

  function add(ri, obj, solid) {
    obj.updateWorldMatrix(true, true);
    const b = new THREE.Box3().setFromObject(obj);
    supports[ri].push(b);
    if (solid) boxes[ri].push(b);
  }

  function addBox(ri, b, solid) { supports[ri].push(b); if (solid) boxes[ri].push(b); }

  function clamp(p, ri) {
    const cx = cxOf(ri);
    p.x = Math.max(cx - half, Math.min(cx + half, p.x));
    p.z = Math.max(zMin, Math.min(zMax, p.z));
    p.y = 0;
    return p;
  }

  // celda libre más cercana
  function nearest(ri, x, z) {
    let best = null, bd = Infinity;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const d = (X(ri, c) - x) ** 2 + (Z(r) - z) ** 2;
      if (d < bd && free(ri, X(ri, c), Z(r))) { bd = d; best = r * cols + c; }
    }
    return best;
  }

  function clear(ri, a, b) {
    const n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / .1);
    for (let i = 1; i < n; i++) if (!free(ri, a.x + (b.x - a.x) * i / n, a.z + (b.z - a.z) * i / n)) return false;
    return true;
  }

  // Camino de `from` a `to` dentro de la habitación `ri` (sin incluir el punto de partida)
  function route(ri, from, to) {
    const goal = clamp(to.clone(), ri);
    if (!free(ri, goal.x, goal.z)) { const g = nearest(ri, goal.x, goal.z); goal.set(X(ri, g % cols), 0, Z(Math.floor(g / cols))); }
    if (clear(ri, from, goal)) return [goal];
    const start = nearest(ri, from.x, from.z), end = nearest(ri, goal.x, goal.z);
    const dist = new Float32Array(cols * rows).fill(Infinity), prev = new Int32Array(cols * rows).fill(-1);
    const done = new Uint8Array(cols * rows), open = [start];
    const h = (i) => Math.hypot(i % cols - end % cols, Math.floor(i / cols) - Math.floor(end / cols));
    dist[start] = 0;
    while (open.length) {
      let k = 0;
      for (let i = 1; i < open.length; i++) if (dist[open[i]] + h(open[i]) < dist[open[k]] + h(open[k])) k = i;
      const cur = open.splice(k, 1)[0];
      if (cur === end) break;
      if (done[cur]) continue;
      done[cur] = 1;
      const c = cur % cols, r = Math.floor(cur / cols);
      for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
        const nc = c + dc, nr = r + dr, ni = nr * cols + nc;
        if ((!dr && !dc) || nc < 0 || nr < 0 || nc >= cols || nr >= rows || done[ni] || !free(ri, X(ri, nc), Z(nr))) continue;
        const d = dist[cur] + Math.hypot(dr, dc);
        if (d < dist[ni]) { dist[ni] = d; prev[ni] = cur; open.push(ni); }
      }
    }
    if (prev[end] < 0 && end !== start) return [goal];
    const pts = [goal];
    for (let i = end; i >= 0; i = prev[i]) pts.unshift(new THREE.Vector3(X(ri, i % cols), 0, Z(Math.floor(i / cols))));
    // quita los puntos intermedios que no hacen falta
    const out = [];
    let a = from, i = 0;
    while (i < pts.length) {
      let j = pts.length - 1;
      while (j > i && !clear(ri, a, pts[j])) j--;
      out.push(pts[j]); a = pts[j]; i = j + 1;
    }
    return out;
  }

  // Dónde se pone Bizcocho para alcanzar algo: delante del mueble que lo sostiene
  function standBefore(ri, p) {
    const s = supports[ri].find(b => b.max.y > .3 && b.max.y < p.y + .3 && p.x > b.min.x && p.x < b.max.x && p.z > b.min.z - .1 && p.z < b.max.z + .1);
    const out = clamp(new THREE.Vector3(p.x, 0, s ? s.max.z + .36 : p.z + .5), ri);
    while (!free(ri, out.x, out.z) && out.z < zMax) out.z += .1;
    return out;
  }

  return { add, addBox, clamp, route, standBefore, isFree: free, boxes: (ri) => boxes[ri] };
}
