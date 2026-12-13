// Kiko, el loro: tiene una percha en cada habitación y vuela hasta donde esté Bizcocho.
import * as THREE from '../vendor/three.min.js';
import { mat, mesh, G } from './models.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const FLIGHT = 1.5; // segundos de una percha a otra

// Percha de cada habitación: [x, z, altura]
const PERCHES = { salon: [-1.35, -3.1, 1.25], cocina: [-2.3, -3.1, 1.25], cuarto: [-1.4, -3.1, 1.25], bano: [0, -3, 1.25], juegos: [-.9, -3.1, 1.25], armario: [.1, -1.5, .5], jardin: [2.1, -3.1, 1.25] };

function makePerch(h) {
  const wood = mat('#a8703f', { roughness: .8 }), dark = mat('#7d4f2a', { roughness: .8 });
  const g = new THREE.Group();
  g.add(mesh(G.cyl(.26, .3, .08), dark, 0, .04, 0), mesh(G.cyl(.05, .06, h), wood, 0, h / 2, 0));
  const bar = mesh(G.capsule(.045, .75), wood, 0, h, 0); bar.rotation.z = Math.PI / 2; g.add(bar);
  [-.42, .42].forEach(x => g.add(mesh(G.sphere(.075), mat('#ffd23f', { roughness: .4 }), x, h, 0)));
  return g;
}

function makeParrot() {
  const green = mat('#35c46a', { roughness: .7 }), dark = mat('#1f9a56', { roughness: .7 }), blue = mat('#2f7df0', { roughness: .7 });
  const yellow = mat('#ffd23f', { roughness: .7 }), red = mat('#ff4d5e', { roughness: .7 });
  const beak = mat('#ff9f2e', { roughness: .35 }), white = mat('#ffffff', { roughness: .4 }), ink = mat('#2b1d14', { roughness: .3 });
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const part = (parent, geo, m, p, s = [1, 1, 1], r = [0, 0, 0]) => { const o = mesh(geo, m, ...p); o.scale.set(...s); o.rotation.set(...r); parent.add(o); return o; };
  part(body, G.sphere(.25), green, [0, .34, 0], [1, 1.3, .95]);
  part(body, G.sphere(.2), yellow, [0, .32, .085], [.85, 1.2, .85]);
  [[-.07, blue], [.07, red], [0, dark]].forEach(([x, m], i) => part(body, G.capsule(.05, .42), m, [x, -.12 - i * .04, -.2], [1, 1, .4], [.3, 0, x * 1.5]));
  [-.1, .1].forEach(x => { for (let i = -1; i <= 1; i++) part(body, G.capsule(.018, .07), beak, [x + i * .035, .04, .05], [1, 1, 1], [Math.PI / 2.4, 0, 0]); });
  const wings = [-1, 1].map(s => {
    const w = new THREE.Group(); w.position.set(s * .22, .52, -.02); body.add(w);
    part(w, G.sphere(.17), dark, [s * .03, -.2, 0], [.35, 1.4, .95]);
    part(w, G.sphere(.12), blue, [s * .045, -.32, -.03], [.35, 1.4, .95]);
    return w;
  });
  const head = new THREE.Group(); head.position.set(0, .74, .02); body.add(head);
  part(head, G.sphere(.21), green, [0, 0, 0]);
  [-1, 1].forEach(s => {
    part(head, G.sphere(.095), white, [s * .115, .045, .125], [1, 1.1, .7]);
    part(head, G.sphere(.2), green, [s * .02, .012, -.02]);
  });
  const pupils = [-1, 1].map(s => part(head, G.sphere(.04), ink, [s * .115, .045, .185], [1, 1.2, .5]));
  part(head, G.sphere(.095), beak, [0, -.035, .19], [.8, 1, 1]);
  part(head, G.cone(.05, .12), beak, [0, -.12, .25], [1, 1, 1], [Math.PI + .25, 0, 0]);
  const jaw = new THREE.Group(); jaw.position.set(0, -.09, .15); head.add(jaw);
  part(jaw, G.sphere(.055), mat('#d9761a', { roughness: .4 }), [0, -.02, .04], [.9, .5, 1.1]);
  // penacho despeinado: es un gamberro
  [[-.5, yellow], [0, red], [.5, yellow]].forEach(([a, m]) => part(head, G.capsule(.028, .13), m, [-Math.sin(a) * .09, .24, -.03], [1, 1, 1], [-.35, 0, a]));
  return { root, body, wings, head, jaw, pupils };
}

export function createParrot({ scene, nav, cxOf, rooms, dog }) {
  const spots = rooms.map((r, i) => {
    const [x, z, h] = PERCHES[r.id];
    const g = makePerch(h);
    g.position.set(cxOf(i) + x, 0, z);
    scene.add(g);
    nav.add(i, g.children[0], true); // solo estorba la peana
    return V(cxOf(i) + x, h + .02, z);
  });
  const p = makeParrot();
  scene.add(p.root);
  let room = 0, t = 0, talkT = 0, danceT = 0, flyT = 0;
  const from = V(), mid = V();
  p.root.position.copy(spots[0]);

  function goTo(i) {
    if (i === room) return;
    room = i; flyT = FLIGHT;
    from.copy(p.root.position);
    if (from.distanceTo(spots[i]) > 25) from.copy(spots[i]).add(V(-5, 3, 5)); // al jardín llega volando desde la casa
    // pasa por delante de los tabiques
    mid.copy(from).add(spots[i]).multiplyScalar(.5); mid.y = 2.6; mid.z = 4.5;
  }

  function update(dt) {
    t += dt;
    talkT = Math.max(0, talkT - dt); danceT = Math.max(0, danceT - dt);
    const to = spots[room];
    let flap = 0, yaw;
    if (flyT > 0) {
      flyT = Math.max(0, flyT - dt);
      const k = 1 - flyT / FLIGHT, e = k * k * (3 - 2 * k), a = (1 - e) ** 2, b = 2 * e * (1 - e), c = e * e;
      p.root.position.set(0, 0, 0).addScaledVector(from, a).addScaledVector(mid, b).addScaledVector(to, c);
      flap = 1; yaw = Math.sign(to.x - from.x) * 1.2 * (1 - e);
    } else {
      p.root.position.copy(to);
      if (danceT > 0) { p.root.position.y += Math.abs(Math.sin(t * 9)) * .16; flap = 1; }
      yaw = Math.max(-1, Math.min(1, Math.atan2(dog.root.position.x - to.x, dog.root.position.z - to.z)));
    }
    p.root.rotation.y += (yaw - p.root.rotation.y) * Math.min(1, dt * 6);
    const w = flap ? .9 + Math.sin(t * 26) * .8 : talkT > 0 ? .25 + Math.sin(t * 13) * .2 : .04 + Math.sin(t * 2) * .03;
    p.wings[0].rotation.z = -w; p.wings[1].rotation.z = w;
    p.body.rotation.z = danceT > 0 ? Math.sin(t * 9) * .2 : 0;
    p.body.rotation.x = flyT > 0 ? .5 : 0;
    p.body.scale.y = 1 + Math.sin(t * 2.4) * .015;
    p.head.rotation.z = talkT > 0 ? Math.sin(t * 7) * .12 : Math.sin(t * .9) > .75 ? .35 : 0;
    p.jaw.rotation.x = talkT > 0 ? .25 + Math.sin(t * 22) * .3 : 0;
    const blink = t % 3.7 < .12 ? .15 : 1;
    p.pupils.forEach(e => { e.scale.y = 1.2 * blink; });
  }

  return {
    update, goTo,
    talk: (sec) => { talkT = sec; },
    dance: (sec) => { danceT = sec; },
    center: () => p.root.position.clone().add(V(0, .5, 0)),
  };
}
