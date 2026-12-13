// Sonidos sintetizados con Web Audio: no hay archivos de audio.
let ac = null;
let muted = false;
export function setMuted(m) { muted = m; if (m) try { speechSynthesis.cancel(); } catch (e) {} }
// Voz del navegador, en español
export function say(text, { pitch = 1.3, rate = .95 } = {}) {
  if (muted) return;
  try {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'es-ES'; u.pitch = pitch; u.rate = rate;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  } catch (e) {}
}
export function audio() {
  if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} }
  if (ac && ac.state === 'suspended') ac.resume();
  return muted ? null : ac;
}
function tone(freq, dur, type = 'sine', vol = .25, slideTo = null, delay = 0) {
  const a = audio(); if (!a) return;
  const t = a.currentTime + delay;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + .02);
}
function noise(dur, vol = .3, delay = 0, freq = 900) {
  const a = audio(); if (!a) return;
  const t = a.currentTime + delay;
  const buf = a.createBuffer(1, Math.max(1, a.sampleRate * dur), a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 2;
  const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
  f.type = 'bandpass'; f.frequency.value = freq; g.gain.value = vol;
  src.buffer = buf; src.connect(f).connect(g).connect(a.destination); src.start(t);
}
export const sfx = {
  bark() { tone(520, .12, 'square', .1, 260); tone(600, .14, 'square', .1, 280, .18); noise(.08, .15, 0, 1400); noise(.08, .15, .18, 1400); },
  crash(v = 1) { noise(.3, .45 * v, 0, 600 + Math.random() * 500); tone(160 + Math.random() * 60, .18, 'triangle', .18 * v, 70); },
  tap(v = 1) { tone(300 + Math.random() * 200, .08, 'triangle', .12 * v, 150); },
  boing() { tone(220, .3, 'sine', .25, 660); },
  pop() { tone(500, .12, 'sine', .3, 1100); },
  balloon() { noise(.15, .6, 0, 2000); tone(900, .1, 'square', .1, 200); },
  found() { [660, 880, 1100, 1320].forEach((f, i) => tone(f, .2, 'triangle', .2, null, i * .09)); },
  step() { tone(140, .05, 'sine', .08); },
  whoosh() { noise(.35, .2, 0, 500); },
  crunch() { noise(.07, .35, 0, 2500 + Math.random() * 1500); noise(.05, .2, .06, 1800); },
  lap() { tone(700 + Math.random() * 200, .06, 'sine', .12, 300); },
  pour() { for (let i = 0; i < 10; i++) noise(.05, .25, i * .05, 2000 + Math.random() * 2000); },
  fill() { tone(300, .6, 'sine', .12, 900); noise(.6, .12, 0, 1200); },
  trickle() { noise(1.8, .18, 0, 3200); tone(1200, 1.6, 'sine', .03, 1500); },
  water() { noise(2.2, .3, 0, 4000); noise(2.2, .15, 0, 1500); },
  squeak() { tone(900 + Math.random() * 500, .08, 'sine', .15, 1600); },
  giggle() { [0, .09, .18].forEach((d, i) => tone(700 + i * 120, .07, 'triangle', .1, 900 + i * 120, d)); },
  yawn() { tone(400, .8, 'sawtooth', .05, 200); tone(800, .8, 'sine', .05, 300); },
  snore() { noise(.6, .08, 0, 300); },
  flush() { noise(1.4, .35, 0, 700); tone(200, 1.2, 'sine', .1, 80); },
  oops() { tone(500, .15, 'triangle', .18, 300); tone(400, .3, 'triangle', .18, 200, .16); },
  praise() { [784, 988, 1175, 1568].forEach((f, i) => tone(f, .22, 'sine', .18, null, i * .08)); },
  throwBall() { tone(300, .25, 'sine', .15, 900); },
  shatter() { noise(.25, .5, 0, 5000); for (let i = 0; i < 6; i++) tone(2000 + Math.random() * 3000, .08, 'triangle', .06, null, .02 + i * .04); },
  note(f) { tone(f, .55, 'triangle', .22); tone(f * 2, .3, 'sine', .06); },
  door() { noise(.18, .25, 0, 500); tone(180, .2, 'triangle', .12, 120); },
  washer() { for (let i = 0; i < 14; i++) { tone(95, .2, 'triangle', .1, 70, i * .4); noise(.22, .12, i * .4 + .1, 900); } },
  bubble() { tone(700 + Math.random() * 900, .07, 'sine', .07, 1700); },
  spray() { for (let i = 0; i < 6; i++) noise(.1, .07, i * .25, 5200); },
  chirp() { for (let i = 0; i < 4; i++) tone(2300 + Math.random() * 900, .07, 'sine', .07, 3200, i * .09); },
  crack() { noise(.12, .5, 0, 4200); for (let i = 0; i < 4; i++) tone(2600 + Math.random() * 2000, .05, 'triangle', .07, null, i * .05); },
  dig() { noise(.12, .3, 0, 700 + Math.random() * 400); noise(.08, .18, .1, 1400); },
  rip() { noise(.45, .4, 0, 1800); noise(.2, .25, .2, 3000); },
  growl() { tone(110, .5, 'sawtooth', .07, 90); tone(140, .3, 'square', .04, 100, .15); },
  honk() { tone(440, .18, 'square', .09); tone(370, .25, 'square', .09, null, .22); },
  keys() { for (let i = 0; i < 7; i++) tone(3000 + Math.random() * 2500, .06, 'triangle', .05, null, i * .05); },
  magic() { [523, 659, 784, 1047, 1319, 1568, 2093].forEach((f, i) => tone(f, .25, 'sine', .12, null, i * .06)); },
  tear() { for (let i = 0; i < 5; i++) noise(.08, .25, i * .09, 2500 + Math.random() * 1500); },
  squawk() { tone(1100, .12, 'sawtooth', .06, 1900); tone(1700, .2, 'sawtooth', .06, 800, .13); noise(.12, .12, .1, 2600); },
  fanfare() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, .3, 'triangle', .22, null, i * .16)); },
};
