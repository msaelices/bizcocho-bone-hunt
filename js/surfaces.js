// Superficies con color y relieve pintadas en canvas: tarimas, baldosas, papel pintado, telas, madera, césped.
// Todas miden en metros: las mallas llevan las UV en metros (metricUV, plane) y cada textura sabe cuánto ocupa.
import * as THREE from '../vendor/three.min.js';

const rnd = (a, b) => a + Math.random() * (b - a);
const TAU = Math.PI * 2;
const CPU = { willReadFrequently: true }; // pintados sin la GPU: leerlos para sacar el relieve es mucho más rápido
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const hsl = (c, dl = 0, ds = 0, dh = 0) => '#' + new THREE.Color(c).offsetHSL(dh, ds, dl).getHexString();

// grano fino que quita el aspecto de plástico liso
let grainC = null;
function grain(g, w, h, alpha) {
  if (!grainC) {
    grainC = canvas(256, 256);
    const x = grainC.getContext('2d'), d = x.createImageData(256, 256);
    for (let i = 0; i < d.data.length; i += 4) { d.data[i] = d.data[i + 1] = d.data[i + 2] = Math.random() * 255; d.data[i + 3] = 255; }
    x.putImageData(d, 0, 0);
  }
  g.save(); g.globalAlpha = alpha; g.globalCompositeOperation = 'overlay';
  g.fillStyle = g.createPattern(grainC, 'repeat'); g.fillRect(0, 0, w, h); g.restore();
}
// manchas suaves, como de pintura a mano (se repiten por los bordes)
function blotches(g, w, h, color, n, r, alpha) {
  for (let i = 0; i < n; i++) {
    const x = rnd(0, w), y = rnd(0, h), q = rnd(r * .5, r);
    for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) {
      if (x + dx < -q || x + dx > w + q || y + dy < -q || y + dy > h + q) continue;
      const gr = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, q);
      gr.addColorStop(0, color); gr.addColorStop(1, color + '00');
      g.globalAlpha = alpha; g.fillStyle = gr; g.fillRect(x + dx - q, y + dy - q, q * 2, q * 2);
    }
  }
  g.globalAlpha = 1;
}
// mapa de normales a partir de un mapa de alturas en grises
function normals(src, strength) {
  const w = src.width >> 1, h = src.height >> 1, c = canvas(w, h), g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(src, 0, 0, w, h);
  const s = g.getImageData(0, 0, w, h).data, out = g.createImageData(w, h), o = out.data;
  for (let y = 0; y < h; y++) {
    const up = (y ? y - 1 : h - 1) * w, dn = (y < h - 1 ? y + 1 : 0) * w, row = y * w;
    for (let x = 0; x < w; x++) {
      const l = x ? x - 1 : w - 1, r = x < w - 1 ? x + 1 : 0;
      const nx = (s[(row + l) * 4] - s[(row + r) * 4]) / 255 * strength, ny = (s[(dn + x) * 4] - s[(up + x) * 4]) / 255 * strength;
      const k = 127 / Math.sqrt(nx * nx + ny * ny + 1), i = (row + x) * 4;
      o[i] = 128 + nx * k; o[i + 1] = 128 + ny * k; o[i + 2] = 128 + k; o[i + 3] = 255;
    }
  }
  g.putImageData(out, 0, 0);
  return c;
}
function texture(c, metres, srgb) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  t.repeat.set(1 / metres, 1 / (metres * c.height / c.width));
  return t;
}
// draw(color, altura, w, h). Devuelve { map, normalMap }
function surface(w, h, metres, strength, draw) {
  const c = canvas(w, h), b = canvas(w, h), g = c.getContext('2d', CPU), k = b.getContext('2d', CPU);
  k.fillStyle = '#808080'; k.fillRect(0, 0, w, h);
  draw(g, k, w, h);
  return { map: texture(c, metres, true), normalMap: strength ? texture(normals(b, strength), metres) : null };
}

// ---------- Suelos ----------
function board(g, k, x, y, w, h, color, vertical) {
  const c = hsl(color, rnd(-.055, .045), rnd(-.04, .04), rnd(-.008, .008)), dark = hsl(color, -.2), light = hsl(color, .13);
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  g.fillStyle = c; g.fillRect(x, y, w, h);
  k.save(); k.beginPath(); k.rect(x, y, w, h); k.clip();
  const tone = 150 + rnd(-14, 14); k.fillStyle = `rgb(${tone},${tone},${tone})`; k.fillRect(x, y, w, h);
  const L = vertical ? h : w, W = vertical ? w : h, P = (a, b) => vertical ? [x + b, y + a] : [x + a, y + b];
  // vetas que ondulan juntas
  const f = rnd(1.5, 3), ph = rnd(0, 6), amp = rnd(2, 7);
  for (let i = 0; i < W / 4; i++) {
    const b = rnd(0, W), s = Math.random() < .7 ? dark : light;
    g.strokeStyle = s; g.globalAlpha = rnd(.05, .2); g.lineWidth = rnd(.7, 2.6);
    g.beginPath(); for (let a = 0; a <= L + 8; a += 16) g.lineTo(...P(a, b + Math.sin(a / L * f * 3 + ph) * amp)); g.stroke();
    if (s === dark) { k.strokeStyle = '#555'; k.globalAlpha = .25; k.lineWidth = 1.5; k.beginPath(); for (let a = 0; a <= L + 8; a += 16) k.lineTo(...P(a, b + Math.sin(a / L * f * 3 + ph) * amp)); k.stroke(); }
  }
  if (Math.random() < .3) { // nudo
    const [nx, ny] = P(rnd(L * .2, L * .8), rnd(W * .3, W * .7));
    for (let r = 13; r > 2; r -= 3) { g.globalAlpha = .16; g.strokeStyle = dark; g.lineWidth = 2; g.beginPath(); g.ellipse(nx, ny, vertical ? r * .6 : r * 1.6, vertical ? r * 1.6 : r * .6, 0, 0, TAU); g.stroke(); }
  }
  // canto: luz arriba y sombra abajo
  g.globalAlpha = .5; g.strokeStyle = light; g.lineWidth = 3; g.beginPath(); g.moveTo(x + 3, y + h - 4); g.lineTo(x + 3, y + 3); g.lineTo(x + w - 4, y + 3); g.stroke();
  g.globalAlpha = .75; g.strokeStyle = hsl(color, -.26); g.lineWidth = 4; g.strokeRect(x, y, w, h);
  k.globalAlpha = 1; k.strokeStyle = '#222'; k.lineWidth = 6; k.strokeRect(x, y, w, h);
  g.restore(); k.restore();
}
function planks(color, rows = 8, metres = 4) {
  return surface(1024, 1024, metres, 2.2, (g, k, w, h) => {
    const H = h / rows;
    for (let i = 0; i < rows; i++) {
      const cuts = [(i * 397 + rnd(0, 60)) % w]; cuts.push((cuts[0] + w * rnd(.42, .58)) % w); cuts.sort((a, b) => a - b);
      board(g, k, cuts[0], i * H, cuts[1] - cuts[0], H, color);
      const L = w - cuts[1] + cuts[0], tmp = canvas(L, H), tk = canvas(L, H);
      board(tmp.getContext('2d', CPU), tk.getContext('2d', CPU), 0, 0, L, H, color);
      [cuts[1], cuts[1] - w].forEach(x => { g.drawImage(tmp, x, i * H); k.drawImage(tk, x, i * H); });
    }
    grain(g, w, h, .16);
  });
}
function parquet(color) { // en cuadros cruzados
  return surface(1024, 1024, 3.2, 2, (g, k, w) => {
    const n = 4, S = w / n, m = 4;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (let b = 0; b < m; b++) {
      const v = (i + j) % 2 === 0;
      board(g, k, i * S + (v ? b * S / m : 0), j * S + (v ? 0 : b * S / m), v ? S / m : S, v ? S : S / m, color, v);
    }
    grain(g, w, w, .14);
  });
}
function tiles(a, b, metres = 2.8, n = 4) {
  return surface(1024, 1024, metres, 3, (g, k, w) => {
    const S = w / n, p = 5;
    g.fillStyle = hsl(a, -.2, -.1); g.fillRect(0, 0, w, w); k.fillStyle = '#333'; k.fillRect(0, 0, w, w);
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const c = hsl((i + j) % 2 ? a : b, rnd(-.025, .02)), x = i * S + p, y = j * S + p, s = S - p * 2;
      g.save(); g.beginPath(); g.roundRect(x, y, s, s, 12); g.clip();
      g.fillStyle = c; g.fillRect(x, y, s, s);
      // vetas de piedra
      for (let v = 0; v < 5; v++) {
        g.globalAlpha = rnd(.06, .2); g.strokeStyle = Math.random() < .5 ? hsl(c, -.16) : hsl(c, .12); g.lineWidth = rnd(1, 7);
        let vx = x + rnd(-20, s), vy = y; g.beginPath(); g.moveTo(vx, vy);
        while (vy < y + s) { vx += rnd(-12, 30); vy += rnd(14, 40); g.lineTo(vx, vy); } g.stroke();
      }
      g.globalAlpha = .55; g.strokeStyle = hsl(c, .1); g.lineWidth = 5; g.beginPath(); g.moveTo(x + 4, y + s - 8); g.lineTo(x + 4, y + 4); g.lineTo(x + s - 8, y + 4); g.stroke();
      g.globalAlpha = .3; g.strokeStyle = hsl(c, -.22); g.beginPath(); g.moveTo(x + s - 3, y + 8); g.lineTo(x + s - 3, y + s - 3); g.lineTo(x + 8, y + s - 3); g.stroke();
      g.restore();
      const t = 190 + rnd(-8, 8) | 0; k.fillStyle = `rgb(${t},${t},${t})`; k.beginPath(); k.roundRect(x, y, s, s, 12); k.fill();
    }
    grain(g, w, w, .1);
  });
}
function hexes(a, b) {
  const R = 1024 / 8;
  return surface(1024, Math.round(R * .866 * 8), 2.6, 3, (g, k, w, h) => {
    g.fillStyle = hsl(a, -.22, -.1); g.fillRect(0, 0, w, h); k.fillStyle = '#333'; k.fillRect(0, 0, w, h);
    const hex = (c, x, y, r) => { c.beginPath(); for (let i = 0; i < 6; i++) c.lineTo(x + Math.sin(i * Math.PI / 3) * r, y + Math.cos(i * Math.PI / 3) * r); c.closePath(); c.fill(); };
    for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) {
      const accent = (i + (j >> 1)) % 4 === 0 && j % 2 === 0, c = hsl(accent ? b : a, rnd(-.03, .02));
      for (const dx of [-w, 0]) for (const dy of [0, -h]) {
        const x = (i + (j % 2) / 2) * R + dx + R / 2, y = j * h / 8 + dy + h / 16;
        for (const ox of [0, w]) for (const oy of [0, h]) {
          if (ox && dx || oy && dy) continue;
          const X = x + ox, Y = y + oy;
          if (X < -R || X > w + R || Y < -R || Y > h + R) continue;
          g.fillStyle = hsl(c, .05); hex(g, X, Y, R * .53); g.fillStyle = c; hex(g, X + 2, Y + 3, R * .49);
          k.fillStyle = '#bbb'; hex(k, X, Y, R * .52);
        }
      }
    }
    grain(g, w, h, .1);
  });
}
function plushFloor(color) { // moqueta
  return surface(512, 512, 1.6, 3, (g, k, w, h) => {
    g.fillStyle = color; g.fillRect(0, 0, w, h);
    blotches(g, w, h, hsl(color, .07), 14, 110, .5); blotches(g, w, h, hsl(color, -.08), 14, 110, .5);
    for (let i = 0; i < 9000; i++) {
      const x = rnd(0, w), y = rnd(0, h), a = rnd(0, TAU), l = rnd(4, 10), up = Math.random() < .5;
      g.globalAlpha = .28; g.strokeStyle = hsl(color, up ? .09 : -.1); g.lineWidth = 2;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
      k.globalAlpha = .4; k.strokeStyle = up ? '#fff' : '#000'; k.lineWidth = 2; k.beginPath(); k.moveTo(x, y); k.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); k.stroke();
    }
  });
}
function lawn() {
  return surface(1024, 1024, 5, 2.4, (g, k, w, h) => {
    g.fillStyle = '#6fb84f'; g.fillRect(0, 0, w, h);
    blotches(g, w, h, '#93cf62', 22, 210, .5); blotches(g, w, h, '#4d9a3f', 22, 190, .45); blotches(g, w, h, '#b7d96a', 8, 130, .35);
    for (let i = 0; i < 15000; i++) {
      const x = rnd(0, w), y = rnd(0, h), l = rnd(9, 26), s = rnd(-7, 7), v = i % 4;
      g.globalAlpha = rnd(.25, .6); g.strokeStyle = ['#4f9c3d', '#86cb5a', '#5fae48', '#a5da6c'][v]; g.lineWidth = rnd(1.5, 3.5); g.lineCap = 'round';
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + s * .2, y - l * .6, x + s, y - l); g.stroke();
      if (i % 2) { k.globalAlpha = .35; k.strokeStyle = v === 1 ? '#fff' : '#111'; k.lineWidth = 3; k.beginPath(); k.moveTo(x, y); k.lineTo(x + s, y - l); k.stroke(); }
    }
    g.globalAlpha = 1;
  });
}

// ---------- Paredes ----------
function paper(base, metres, draw) {
  return surface(1024, 1024, metres, .9, (g, k, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    blotches(g, w, h, hsl(base, .05), 10, 300, .5); blotches(g, w, h, hsl(base, -.05), 10, 300, .4);
    draw(g, k, w, h);
    // trama del papel
    for (let i = 0; i < 2600; i++) { k.globalAlpha = .16; k.fillStyle = i % 2 ? '#fff' : '#000'; k.fillRect(rnd(0, w), rnd(0, h), rnd(2, 5), rnd(2, 9)); }
    grain(g, w, h, .13);
  });
}
const sprig = (g, x, y, s, leaf, petal) => {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.strokeStyle = leaf; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 46); g.quadraticCurveTo(-6, 14, 0, -8); g.stroke();
  g.fillStyle = leaf; [[-1, 26], [1, 14]].forEach(([d, yy]) => { g.beginPath(); g.ellipse(d * 14, yy, 14, 6, d * -.6, 0, TAU); g.fill(); });
  g.fillStyle = petal; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - Math.PI / 2; g.beginPath(); g.ellipse(Math.cos(a) * 12, -18 + Math.sin(a) * 12, 10, 8, a, 0, TAU); g.fill(); }
  g.fillStyle = '#fff3c9'; g.beginPath(); g.arc(0, -18, 6, 0, TAU); g.fill(); g.restore();
};
const star = (g, x, y, r) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * .46 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); };
const heart = (g, x, y, s) => { g.beginPath(); g.moveTo(x, y + s * .9); g.bezierCurveTo(x - s * 1.4, y, x - s * .6, y - s * .9, x, y - s * .2); g.bezierCurveTo(x + s * .6, y - s * .9, x + s * 1.4, y, x, y + s * .9); g.fill(); };

export const WALLS = {
  stripes: (a, b, leaf, petal) => paper(a, 2.4, (g, k, w, h) => {
    for (let i = 0; i < 4; i++) {
      const x = i * w / 4; g.fillStyle = b; g.globalAlpha = .75; g.fillRect(x, 0, w / 8, h);
      g.globalAlpha = .5; g.fillStyle = hsl(a, .09); g.fillRect(x + w / 8 + 6, 0, 4, h); g.fillRect(x - 10, 0, 4, h); g.globalAlpha = 1;
      for (let j = 0; j < 4; j++) sprig(g, x + w * 3 / 16, (j + (i % 2) / 2) * h / 4 + 60, .95, leaf, petal);
    }
  }),
  citrus: (a, b, leaf) => paper(a, 2.4, (g, k, w) => {
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      const S = w / 4, x = i * S + (j % 2) * S / 2 + 64, y = j * S + S / 2; if (x > w - 20) continue;
      g.fillStyle = leaf; [-1, 1].forEach(d => { g.beginPath(); g.ellipse(x + d * 26, y - 34, 24, 10, d * .5, 0, TAU); g.fill(); });
      g.fillStyle = b; g.beginPath(); g.arc(x, y, 34, 0, TAU); g.fill();
      g.fillStyle = hsl(b, .17); g.beginPath(); g.arc(x, y, 27, 0, TAU); g.fill();
      g.strokeStyle = b; g.lineWidth = 4; for (let q = 0; q < 4; q++) { const t = q * Math.PI / 4; g.beginPath(); g.moveTo(x - Math.cos(t) * 26, y - Math.sin(t) * 26); g.lineTo(x + Math.cos(t) * 26, y + Math.sin(t) * 26); g.stroke(); }
    }
  }),
  night: (a, gold) => paper(a, 3, (g, k, w, h) => {
    g.fillStyle = gold;
    [[110, 120, 34], [420, 250, 20], [760, 110, 26], [930, 420, 16], [600, 520, 36], [180, 600, 22], [350, 840, 30], [860, 800, 34], [660, 930, 15], [60, 900, 14], [500, 60, 12]].forEach(([x, y, r]) => star(g, x, y, r));
    g.fillStyle = hsl(a, .16); for (let i = 0; i < 60; i++) { g.beginPath(); g.arc(rnd(8, w - 8), rnd(8, h - 8), rnd(2, 5), 0, TAU); g.fill(); }
    [[250, 380], [800, 600]].forEach(([x, y]) => { g.fillStyle = gold; g.beginPath(); g.arc(x, y, 52, 0, TAU); g.fill(); g.fillStyle = a; g.beginPath(); g.arc(x + 24, y - 10, 46, 0, TAU); g.fill(); });
  }),
  hearts: (a, b) => paper(a, 2.2, (g, k, w) => {
    const S = w / 4;
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      const x = i * S + S / 2, y = j * S + S / 2; g.strokeStyle = hsl(b, .02); g.lineWidth = 5; g.globalAlpha = .8;
      g.beginPath(); g.moveTo(x, y - S / 2); g.quadraticCurveTo(x + S * .1, y - S * .1, x + S / 2, y); g.quadraticCurveTo(x + S * .1, y + S * .1, x, y + S / 2); g.quadraticCurveTo(x - S * .1, y + S * .1, x - S / 2, y); g.quadraticCurveTo(x - S * .1, y - S * .1, x, y - S / 2); g.stroke();
      g.globalAlpha = 1; g.fillStyle = b; heart(g, x, y, 30);
    }
  }),
  confetti: (a, cols) => paper(a, 3, (g, k, w, h) => {
    for (let i = 0; i < 64; i++) {
      const x = (i % 8 + .5) * w / 8 + rnd(-24, 24), y = ((i >> 3) + .5) * h / 8 + rnd(-24, 24); g.fillStyle = cols[i % cols.length];
      g.save(); g.translate(x, y); g.rotate(rnd(0, 6));
      if (i % 3 === 0) { g.beginPath(); g.arc(0, 0, 15, 0, TAU); g.fill(); } else if (i % 3 === 1) { g.beginPath(); g.moveTo(0, -18); g.lineTo(16, 12); g.lineTo(-16, 12); g.fill(); } else { g.beginPath(); g.roundRect(-20, -6, 40, 12, 6); g.fill(); }
      g.restore();
    }
  }),
  plain: (a) => paper(a, 3, () => {}),
};
export const FLOORS = {
  planks: (c, rows, m) => planks(c, rows, m), parquet, tiles, hexes, carpet: plushFloor, lawn,
};

// ---------- Telas, madera y pelo (se comparten; el color lo pone el material) ----------
const once = (f) => { let v; return () => v ||= f(); };
export const weave = once(() => surface(256, 256, .34, 1.7, (g, k, w, h) => {
  g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); k.fillStyle = '#444'; k.fillRect(0, 0, w, h);
  const n = 16, s = w / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const hz = (i + j) % 2, t = rnd(150, 215) | 0; k.fillStyle = `rgb(${t},${t},${t})`;
    k.beginPath(); k.roundRect(i * s + (hz ? 0 : 2), j * s + (hz ? 2 : 0), s - (hz ? 0 : 4), s - (hz ? 4 : 0), 5); k.fill();
    const c = rnd(222, 255) | 0; g.fillStyle = `rgb(${c},${c},${c})`; g.fillRect(i * s, j * s, s, s);
  }
}));
export const woodGrain = once(() => surface(512, 512, 1.5, .6, (g, k, w, h) => {
  g.fillStyle = '#eee'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 150; i++) {
    const y = rnd(0, h), a = rnd(2, 12), p = rnd(0, 6), l = Math.random() < .65, f = 1 + (i % 2);
    for (const dy of [-h, 0, h]) {
      g.globalAlpha = rnd(.05, .22); g.strokeStyle = l ? '#8f8478' : '#fff'; g.lineWidth = rnd(1, 5);
      g.beginPath(); for (let x = 0; x <= w; x += 16) g.lineTo(x, y + dy + Math.sin(x / w * TAU * f + p) * a); g.stroke();
      k.globalAlpha = .22; k.strokeStyle = l ? '#333' : '#ccc'; k.lineWidth = 2; k.beginPath(); for (let x = 0; x <= w; x += 16) k.lineTo(x, y + dy + Math.sin(x / w * TAU * f + p) * a); k.stroke();
    }
  }
  g.globalAlpha = 1;
}));
export const fur = once(() => {
  const s = surface(512, 512, 1, 1.5, (g, k, w, h) => {
    g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 5200; i++) {
      const x = rnd(0, w), y = rnd(0, h), l = rnd(10, 24), d = rnd(-5, 5), up = Math.random() < .5;
      for (const dy of [0, -h]) {
        k.globalAlpha = .3; k.strokeStyle = up ? '#fff' : '#111'; k.lineWidth = 2.5; k.beginPath(); k.moveTo(x, y + dy); k.lineTo(x + d, y + dy + l); k.stroke();
        if (!up) { g.globalAlpha = .13; g.strokeStyle = '#b08d5a'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y + dy); g.lineTo(x + d, y + dy + l); g.stroke(); }
      }
    }
  });
  [s.map, s.normalMap].forEach(t => t.repeat.set(4, 2));
  return s;
});
export const leaves = once(() => surface(512, 512, 1.6, 3, (g, k, w, h) => {
  g.fillStyle = '#9a9a9a'; g.fillRect(0, 0, w, h); k.fillStyle = '#222'; k.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) {
    const X = rnd(0, w), Y = rnd(0, h), a = rnd(0, TAU), s = rnd(10, 20), q = i / 900;
    for (const dx of [0, w, -w]) for (const dy of [0, h, -h]) {
      const x = X + dx, y = Y + dy; if (x < -24 || x > w + 24 || y < -24 || y > h + 24) continue;
      const c = 150 + q * 90 + rnd(-12, 12) | 0; g.fillStyle = `rgb(${c},${c},${c})`; g.beginPath(); g.ellipse(x, y, s, s * .5, a, 0, TAU); g.fill();
      const t = 60 + q * 180 | 0; k.fillStyle = `rgb(${t},${t},${t})`; k.beginPath(); k.ellipse(x, y, s, s * .5, a, 0, TAU); k.fill();
    }
  }
}));

// Alfombras: un dibujo entero, sin repetir. draw(g, w, h)
function rugTex(w, h, draw) {
  const s = surface(w, h, 1, 2.2, (g, k) => {
    draw(g, w, h);
    for (let i = 0; i < w * h / 60; i++) { const x = rnd(0, w), y = rnd(0, h), up = i % 2; g.globalAlpha = .09; g.fillStyle = up ? '#fff' : '#3a2030'; g.fillRect(x, y, 3, 6); k.globalAlpha = .45; k.fillStyle = up ? '#fff' : '#000'; k.fillRect(x, y, 3, 7); }
  });
  [s.map, s.normalMap].forEach(t => t.repeat.set(1, 1));
  return s;
}
export const RUGS = {
  trellis: (bg, line, edge) => rugTex(1024, 712, (g, w, h) => {
    g.fillStyle = edge; g.fillRect(0, 0, w, h); g.fillStyle = bg; g.fillRect(26, 26, w - 52, h - 52);
    g.strokeStyle = line; g.lineWidth = 8; g.strokeRect(50, 50, w - 100, h - 100); g.lineWidth = 3; g.strokeRect(66, 66, w - 132, h - 132);
    g.save(); g.beginPath(); g.rect(74, 74, w - 148, h - 148); g.clip(); g.lineWidth = 7;
    for (let i = 0; i < 13; i++) for (let j = 0; j < 9; j++) {
      const x = 74 + i * 80, y = 74 + j * 84; g.globalAlpha = .75; g.beginPath(); g.moveTo(x, y - 42); g.bezierCurveTo(x + 12, y - 18, x + 40, y - 24, x + 40, y); g.bezierCurveTo(x + 40, y + 24, x + 12, y + 18, x, y + 42); g.bezierCurveTo(x - 12, y + 18, x - 40, y + 24, x - 40, y); g.bezierCurveTo(x - 40, y - 24, x - 12, y - 18, x, y - 42); g.stroke();
    }
    g.restore(); g.globalAlpha = 1;
  }),
  rings: (cols) => rugTex(1024, 1024, (g, w) => { cols.forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(w / 2, w / 2, w / 2 * (1 - i / cols.length), 0, TAU); g.fill(); }); }),
  roads: () => rugTex(1024, 700, (g, w, h) => {
    g.fillStyle = '#7fc37a'; g.fillRect(0, 0, w, h); blotches(g, w, h, '#9fd68a', 12, 150, .6);
    const road = (f) => { g.lineJoin = g.lineCap = 'round'; g.strokeStyle = '#f5ead0'; g.lineWidth = 104; f(); g.stroke(); g.strokeStyle = '#69707d'; g.lineWidth = 88; g.stroke(); g.setLineDash([34, 30]); g.strokeStyle = '#ffe28a'; g.lineWidth = 7; g.stroke(); g.setLineDash([]); };
    road(() => { g.beginPath(); g.roundRect(110, 110, w - 220, h - 220, 120); }); road(() => { g.beginPath(); g.moveTo(w / 2, 120); g.lineTo(w / 2, h - 120); });
    [[290, 350, '#e76f6f'], [400, 270, '#f2b84b'], [640, 300, '#6ea8e6'], [760, 400, '#b48be0']].forEach(([x, y, c]) => { g.fillStyle = c; g.fillRect(x - 38, y - 26, 76, 62); g.fillStyle = '#8a4a3a'; g.beginPath(); g.moveTo(x - 50, y - 24); g.lineTo(x, y - 70); g.lineTo(x + 50, y - 24); g.fill(); g.fillStyle = '#fff6cf'; g.fillRect(x - 12, y - 4, 24, 24); });
    g.fillStyle = '#62b5e5'; g.beginPath(); g.ellipse(300, 480, 70, 34, 0, 0, TAU); g.fill();
  }),
};

// ---------- Geometría con UV en metros ----------
export function metricUV(geo) {
  const p = geo.attributes.position, n = geo.attributes.normal, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
    if (ay >= ax && ay >= az) { uv[i * 2] = x; uv[i * 2 + 1] = z; } else if (ax > az) { uv[i * 2] = z; uv[i * 2 + 1] = y; } else { uv[i * 2] = x; uv[i * 2 + 1] = y; }
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return geo;
}
// UV en metros para todo lo que lleve una tela o madera de las de arriba
export function fitTextures(obj) {
  obj.traverse(o => { if (o.isMesh && o.material.userData && o.material.userData.metric && !o.geometry.userData.metric) { metricUV(o.geometry); o.geometry.userData.metric = true; } });
  return obj;
}
export function plane(w, h) {
  const g = new THREE.PlaneGeometry(w, h), uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w, uv.getY(i) * h);
  return g;
}

// Pared o suelo que se oscurece al acercarse a sus bordes, como en un rincón de verdad.
// edges: [izquierda, derecha, abajo, arriba] de 0 a 1; w, h: medidas del plano; open: a partir de esa y los lados no tienen pared
export function roomMat(s, w, h, edges, { roughness = .8, open = -1e3, reach = .9, bump = 1 } = {}) {
  const m = new THREE.MeshStandardMaterial({ ...s, roughness }); m.normalScale.setScalar(bump);
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uHalf: { value: new THREE.Vector2(w / 2, h / 2) }, uEdge: { value: new THREE.Vector4(...edges) }, uOpen: { value: open }, uReach: { value: reach } });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vFlat;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvFlat = position.xy;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vFlat; uniform vec2 uHalf; uniform vec4 uEdge; uniform float uOpen; uniform float uReach;')
      .replace('#include <map_fragment>', `#include <map_fragment>
      { vec4 d = vec4(vFlat.x + uHalf.x, uHalf.x - vFlat.x, vFlat.y + uHalf.y, uHalf.y - vFlat.y);
        vec4 k = uEdge * (exp(-d / uReach) * .42 + exp(-d / (uReach * .18)) * .3);
        k.xy *= smoothstep(uOpen - .5, uOpen + .3, vFlat.y);
        diffuseColor.rgb *= mix(vec3(1.), vec3(.42, .27, .38), 1. - (1. - k.x) * (1. - k.y) * (1. - k.z) * (1. - k.w)); }`);
  };
  m.customProgramCacheKey = () => 'rincon';
  return m;
}

// Une las mallas que comparten material: muchos adornos, pocas llamadas de dibujo
export function bake(obj) {
  fitTextures(obj); obj.updateMatrixWorld(true);
  const inv = obj.matrixWorld.clone().invert(), lists = new Map(), out = new THREE.Group(), keep = [];
  (function walk(o) {
    if (o !== obj && o.userData.live) { keep.push(o); return; }
    if (o.isMesh && !o.isInstancedMesh) { const k = o.material.uuid + o.castShadow; if (!lists.has(k)) lists.set(k, []); lists.get(k).push(o); } else if (o.isInstancedMesh || o.isSprite) { keep.push(o); return; }
    o.children.forEach(walk);
  })(obj);
  const M = new THREE.Matrix4(), N = new THREE.Matrix3(), v = new THREE.Vector3();
  for (const list of lists.values()) {
    let nv = 0, ni = 0; list.forEach(o => { const g = o.geometry; nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; });
    const P = new Float32Array(nv * 3), Q = new Float32Array(nv * 3), U = new Float32Array(nv * 2), I = new Uint32Array(ni); let a = 0, b = 0;
    for (const o of list) {
      const g = o.geometry, p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv;
      M.multiplyMatrices(inv, o.matrixWorld); N.getNormalMatrix(M);
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i).applyMatrix4(M).toArray(P, (a + i) * 3); v.fromBufferAttribute(n, i).applyMatrix3(N).normalize().toArray(Q, (a + i) * 3);
        if (u) { U[(a + i) * 2] = u.getX(i); U[(a + i) * 2 + 1] = u.getY(i); }
      }
      const c = g.index ? g.index.count : p.count; for (let i = 0; i < c; i++) I[b + i] = a + (g.index ? g.index.getX(i) : i);
      a += p.count; b += c;
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(Q, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(U, 2)); geo.setIndex(new THREE.BufferAttribute(I, 1));
    const m = new THREE.Mesh(geo, list[0].material); m.castShadow = list[0].castShadow; m.receiveShadow = true; m.renderOrder = list[0].renderOrder; out.add(m);
  }
  keep.forEach(o => { M.multiplyMatrices(inv, o.matrixWorld); o.removeFromParent(); M.decompose(o.position, o.quaternion, o.scale); out.add(o); });
  out.position.copy(obj.position); out.quaternion.copy(obj.quaternion); out.scale.copy(obj.scale); out.userData = obj.userData;
  return out;
}

// Sombra de contacto bajo los muebles
let contactT = null;
export function contact(w, d, strength = .62) {
  if (!contactT) {
    const c = canvas(128, 128), g = c.getContext('2d'), im = g.createImageData(128, 128);
    for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) {
      const q = (v) => { const t = Math.min(1, Math.min(v, 127 - v) / 34); return t * t * (3 - 2 * t); };
      im.data[(y * 128 + x) * 4] = 45; im.data[(y * 128 + x) * 4 + 1] = 18; im.data[(y * 128 + x) * 4 + 2] = 38; im.data[(y * 128 + x) * 4 + 3] = q(x) * q(y) * 255;
    }
    g.putImageData(im, 0, 0); contactT = new THREE.CanvasTexture(c); contactT.colorSpace = THREE.SRGBColorSpace;
  }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w + .7, d + .7), new THREE.MeshBasicMaterial({ map: contactT, transparent: true, opacity: strength, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  m.rotation.x = -Math.PI / 2; m.position.y = .01; m.renderOrder = -1;
  return m;
}
