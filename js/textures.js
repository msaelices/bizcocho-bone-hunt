// Texturas generadas con canvas: no hace falta descargar imágenes.
import * as THREE from '../vendor/three.min.js';

function canvasTex(w, h, draw, repeat = [1, 1]) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (repeat[0] !== 1 || repeat[1] !== 1) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat[0], repeat[1]);
  }
  return t;
}

const rnd = (a, b) => a + Math.random() * (b - a);

export const tex = {
  painting: () => canvasTex(256, 200, (g, w, h) => {
    const sky = g.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#7cc8ff'); sky.addColorStop(1, '#d8f1ff');
    g.fillStyle = sky; g.fillRect(0, 0, w, h);
    g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(200, 50, 26, 0, 7); g.fill();
    g.fillStyle = '#7bd389'; g.beginPath(); g.ellipse(70, h, 140, 80, 0, 0, 7); g.fill();
    g.fillStyle = '#4fb86a'; g.beginPath(); g.ellipse(210, h + 10, 130, 70, 0, 0, 7); g.fill();
    g.fillStyle = '#fff';
    [[60, 50], [90, 42], [115, 52]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 16, 0, 7); g.fill(); });
    g.fillStyle = '#ff6fa3';
    [[40, 170], [80, 160], [150, 178], [190, 165]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); });
  }),

  label: (bg, fg, text) => canvasTex(256, 128, (g, w, h) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.fillStyle = fg; g.beginPath(); g.arc(w / 2, h / 2, 34, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.font = 'bold 30px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    if (text) g.fillText(text, w / 2, h / 2 + 2);
  }),

  stripes: (a, b, n = 6, vertical = false) => canvasTex(128, 128, (g, w, h) => {
    g.fillStyle = a; g.fillRect(0, 0, w, h);
    g.fillStyle = b;
    for (let i = 0; i < n; i++) {
      if (vertical) g.fillRect(i * w / n, 0, w / n / 2, h);
      else g.fillRect(0, i * h / n, w, h / n / 2);
    }
  }),

  tvShow: () => (tex._tv ||= canvasTex(512, 288, (g, w, h) => {
    const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#59b6e8'); s.addColorStop(1, '#d9f2ff'); g.fillStyle = s; g.fillRect(0, 0, w, h);
    g.fillStyle = '#7bc96f'; g.fillRect(0, 170, w, 118); g.fillStyle = '#d98a5b'; g.beginPath(); g.ellipse(256, 238, 250, 46, 0, 0, 7); g.fill();
    [[110, 220, '#f3d9a4'], [235, 236, '#8b5a2b'], [370, 222, '#fff']].forEach(([x, y, c]) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, 36, 20, 0, 0, 7); g.fill(); g.beginPath(); g.arc(x + 36, y - 20, 18, 0, 7); g.fill(); [-24, -10, 12, 26].forEach(d => g.fillRect(x + d - 4, y + 10, 8, 22)); g.fillStyle = '#21140c'; g.beginPath(); g.arc(x + 42, y - 24, 3.5, 0, 7); g.fill(); });
    g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(440, 56, 28, 0, 7); g.fill();
  })),

  beachball: () => canvasTex(256, 128, (g, w, h) => {
    const cols = ['#ff4f7b', '#ffd23f', '#3d8bfd', '#66d17a', '#ff9f43', '#ffffff'];
    cols.forEach((c, i) => { g.fillStyle = c; g.fillRect(i * w / 6, 0, w / 6 + 1, h); });
  }),

  knit: (a) => canvasTex(128, 128, (g, w, h) => {
    g.fillStyle = a; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 3;
    for (let y = 0; y < h; y += 12) for (let x = 0; x < w; x += 12) {
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + 6, y + 10); g.lineTo(x + 12, y); g.stroke();
    }
  }, [3, 2]),

  woven: () => canvasTex(128, 128, (g, w, h) => {
    g.fillStyle = '#c98a4b'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 16) for (let x = 0; x < w; x += 16) {
      g.fillStyle = ((x + y) / 16) % 2 ? '#e0a465' : '#b5763a';
      g.fillRect(x + 2, y + 2, 12, 12);
    }
  }, [4, 2]),

  sky: () => canvasTex(256, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#5fb8ff'); gr.addColorStop(1, '#c9ecff');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,.95)';
    [[60, 90, 26], [90, 80, 32], [124, 92, 24], [170, 170, 20], [196, 162, 26], [220, 172, 18]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); });
    g.fillStyle = '#7bd389'; g.beginPath(); g.ellipse(128, h + 20, 200, 70, 0, 0, 7); g.fill();
  }),

  crack: () => canvasTex(256, 384, (g, w, h) => {
    const cx = w * .5, cy = h * .5, rays = 13;
    g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 3;
    const pts = Array.from({ length: rays }, (_, i) => {
      const a = i / rays * Math.PI * 2 + rnd(-.15, .15), line = [[cx, cy]];
      for (let r = 34; r < 300; r += 34) line.push([cx + Math.cos(a + rnd(-.09, .09)) * r, cy + Math.sin(a + rnd(-.09, .09)) * r]);
      return line;
    });
    pts.forEach(l => { g.beginPath(); l.slice(0, 5 + Math.floor(rnd(0, 4))).forEach(([x, y]) => g.lineTo(x, y)); g.stroke(); });
    g.lineWidth = 2;
    [1, 2, 4].forEach(k => pts.forEach((l, i) => { if (Math.random() < .75) { const n = pts[(i + 1) % rays]; g.beginPath(); g.moveTo(...l[k]); g.lineTo(...n[k]); g.stroke(); } }));
  }),
  glow: () => canvasTex(128, 128, (g, w, h) => {
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,250,200,1)'); gr.addColorStop(.35, 'rgba(255,220,90,.55)'); gr.addColorStop(1, 'rgba(255,200,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  }),

  sparkle: () => canvasTex(64, 64, (g, w, h) => {
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.25, 'rgba(255,240,150,.9)'); gr.addColorStop(1, 'rgba(255,220,80,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#fff';
    g.beginPath(); g.moveTo(32, 0); g.lineTo(36, 28); g.lineTo(64, 32); g.lineTo(36, 36); g.lineTo(32, 64); g.lineTo(28, 36); g.lineTo(0, 32); g.lineTo(28, 28); g.fill();
  }),

  puff: () => canvasTex(128, 128, (g) => {
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  }),

  shadowBlob: () => canvasTex(128, 128, (g) => {
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(60,30,20,.45)'); gr.addColorStop(1, 'rgba(60,30,20,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  }),
};

export function emojiTex(ch) {
  return canvasTex(128, 128, (g) => {
    g.font = '100px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(ch, 64, 72);
  });
}
