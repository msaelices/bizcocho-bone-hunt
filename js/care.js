// Cuidados de Bizcocho: necesidades, comer, beber, pipí, dormir, baño, caricias y pelota.
import * as THREE from '../vendor/three.min.js';
import { LIM_X } from './house.js';
import { PROPS } from './models.js';
import { tex, emojiTex } from './textures.js';
import { sfx } from './audio.js';
import { DOG_SCALE } from './dog.js';

// Cada necesidad sube poco a poco (por segundo de juego). A partir de ALERT aparece su bocadillo.
export const NEEDS = {
  food: { icon: '🍖', rate: .0035 },
  water: { icon: '💧', rate: .0045 },
  pee: { icon: '💦', rate: .003 },
  sleep: { icon: '💤', rate: .002 },
  dirt: { icon: '🛁', rate: .0018 },
  fun: { icon: '🎾', rate: .0035 },
};
export const DEFAULT_NEEDS = { food: .35, water: .4, pee: .3, sleep: .15, dirt: .3, fun: .45 };
const ALERT = .75;
const rand = (a, b) => a + Math.random() * (b - a);
const DAY_BG = new THREE.Color('#ffe3ee'), NIGHT_BG = new THREE.Color('#3d3566');

export function createCare(ctx) {
  const { scene, dog, state, save, burst, hearts, walkDog, cxOf, roomIndex, goRoom, getMode, getCurrent, hemi, sun, camera, renderer, nav, focus, emit } = ctx;
  const n = state.needs;
  const RK = roomIndex.cocina, RB = roomIndex.cuarto, RW = roomIndex.bano;
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  // punto relativo a Bizcocho, en las medidas de su modelo
  const dogAt = (x, y, z) => dog.root.position.clone().add(V(x, y, z).multiplyScalar(DOG_SCALE));
  const place = (obj, ri, x, y, z) => { obj.position.set(cxOf(ri) + x, y, z); scene.add(obj); obj.traverse(o => { if (o.isMesh) { o.receiveShadow = true; if (o.castShadow !== false) o.castShadow = true; } }); return obj; };

  // ---------- Elementos de la casa ----------
  const food = place(PROPS.bowl('#ff6f91'), RK, -3.9, 0, -1.7);
  const water = place(PROPS.bowl('#3d8bfd'), RK, -2.95, 0, -1.7);
  food.userData.water.visible = false; food.userData.kibble.visible = false;
  water.userData.kibble.visible = false; water.userData.water.visible = false;
  const bed = place(PROPS.dogbed(), RB, -1.6, 0, .9);
  const tub = place(PROPS.tub(), RW, 2.2, 0, -2.4);
  const shower = place(PROPS.shower(), RW, 2.2, 3.6, -3.92);
  const showerHead = V(cxOf(RW) + 2.2, 3.5, -3.38);
  const toilet = place(PROPS.toilet(), RW, -3.7, 0, -3.25);
  nav.add(RW, tub, true); nav.add(RW, toilet, true);
  const pad = place(PROPS.pad(), RW, -3.2, 0, -1.2);
  const padSpot = new THREE.Mesh(new THREE.CircleGeometry(.3, 24), new THREE.MeshBasicMaterial({ color: '#ffe14d', transparent: true, opacity: 0 }));
  padSpot.rotation.x = -Math.PI / 2; padSpot.position.set(pad.position.x + .3, .04, pad.position.z + .1);
  scene.add(padSpot);
  const ball = PROPS.tennis();
  ball.traverse(o => { if (o.isMesh) o.castShadow = true; });
  ball.visible = false; scene.add(ball);
  const ballS = { vel: V(0, 0, 0), held: false, room: -1, active: false };
  const puddles = [];

  // ---------- Partículas propias ----------
  const sparkTex = tex.sparkle();
  const zTex = emojiTex('💤'), pointTex = emojiTex('👇'), spongeTex = emojiTex('🧽');
  const parts = [];
  function drop(pos, vel, color, size = .12, life = .8, g = 9, map = sparkTex, additive = false) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, color, transparent: true, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending }));
    s.position.copy(pos); s.scale.set(size, size, 1);
    scene.add(s);
    parts.push({ s, v: vel.clone(), life, max: life, g });
    return s;
  }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.life -= dt; p.v.y -= p.g * dt;
      p.s.position.addScaledVector(p.v, dt);
      if (p.s.position.y < .02 && p.g > 0) { p.s.position.y = .02; p.v.set(0, 0, 0); }
      p.s.material.opacity = Math.min(1, p.life / p.max * 2);
      if (p.life <= 0) { scene.remove(p.s); p.s.material.dispose(); parts.splice(i, 1); }
    }
  }
  const bubbleBurst = (pos, k = 6) => { for (let i = 0; i < k; i++) drop(pos.clone().add(V(rand(-.4, .4), rand(-.2, .3), rand(-.3, .3))), V(rand(-.3, .3), rand(.4, 1.2), rand(-.3, .3)), '#ffffff', rand(.12, .25), rand(.8, 1.4), -.3, sparkTex); };

  // Flecha que señala qué tocar
  const pointer = new THREE.Sprite(new THREE.SpriteMaterial({ map: pointTex, transparent: true, depthWrite: false, depthTest: false }));
  pointer.scale.set(.8, .8, 1); pointer.visible = false; pointer.renderOrder = 10;
  scene.add(pointer);
  let pointerT = 0, pointerAt = null;
  function pointAt(pos, sec = 2.2) { pointerAt = pos.clone(); pointerT = 8; focus(pos, sec); pointer.visible = true; }

  // Bocadillo con la necesidad más urgente
  const bubble = document.createElement('button');
  bubble.id = 'need'; bubble.hidden = true;
  document.querySelector('#scene').appendChild(bubble);
  let bubbleNeed = null;
  bubble.addEventListener('pointerdown', (ev) => { ev.stopPropagation(); if (bubbleNeed) solve(bubbleNeed); });

  // ---------- Actividad en curso ----------
  let act = null;            // { type, t, ... }
  let rubAcc = 0, rubTotal = 0;
  const busy = () => !!act;
  const tmp = V(0, 0, 0);

  function finish() { act = null; dog.faceLock = null; save(); }

  function interrupt() {
    if (!act) return;
    if (act.type === 'bath') { exitBath(); return; }
    if (act.type === 'sleep') { wake(); return; }
    if (act.type === 'fetch' && ballS.held) dropBall();
    if (act.type === 'pee') return; // no se puede parar a mitad
    dog.setPose('stand');
    finish();
  }

  // ---------- Comer y beber ----------
  function tapBowl(kind) {
    if (act && act.type === 'pee') return;
    interrupt();
    const bowl = kind === 'food' ? food : water;
    if (kind === 'food') { bowl.userData.kibble.visible = true; bowl.userData.kibble.scale.set(1, 1, 1); sfx.pour(); }
    else { bowl.userData.water.visible = true; bowl.userData.water.scale.set(1, 1, 1); sfx.fill(); }
    burst(bowl.position.clone().add(V(0, .3, 0)), 8);
    pointer.visible = false;
    act = { type: 'goto' };
    walkDog(V(bowl.position.x, 0, bowl.position.z + .6), 4.5, () => {
      dog.faceLock = Math.PI;
      dog.setPose('eat', 3.4);
      act = { type: 'eat', kind, t: 0, tick: 0, bowl };
    });
  }

  // ---------- Pipí ----------
  function peeOnPad() {
    if (act && act.type === 'pee') return;
    interrupt();
    pointer.visible = false;
    act = { type: 'goto' };
    walkDog(V(pad.position.x, 0, pad.position.z), 4.5, () => {
      if (n.pee < .25) { dog.setPose('sit', 1.2); sfx.step(); finish(); return; } // no tiene ganas
      startPee(true);
    });
  }
  // Trastada: pipí donde no toca
  function peeAt(p) {
    if (act && act.type === 'pee') return;
    interrupt();
    pointer.visible = false;
    act = { type: 'goto' };
    walkDog(V(p.x, 0, p.z), 4.5, () => startPee(false));
  }
  function startPee(onPad) {
    dog.stop();
    dog.faceLock = onPad ? -Math.PI / 2 : null;
    dog.setPose('pee', 2.6);
    act = { type: 'pee', t: 0, onPad, puddle: null };
    setTimeout(() => sfx.trickle(), 450);
  }
  function stepPee(dt) {
    act.t += dt;
    if (act.t > .5 && act.t < 2.2) {
      const origin = dog.root.localToWorld(V(.32, .42, -.34));
      const dir = V(1, -.2, -.2).transformDirection(dog.root.matrixWorld);
      for (let i = 0; i < 2; i++) drop(origin, dir.clone().multiplyScalar(rand(1.2, 1.8)).add(V(0, rand(-.2, .3), 0)), '#ffe14d', .09, .5, 9);
      if (!act.onPad) {
        if (!act.puddle) {
          const p = PROPS.puddle();
          const at = dog.root.localToWorld(V(.75, 0, -.35)); at.y = 0;
          p.position.copy(at); p.scale.setScalar(.05);
          scene.add(p);
          act.puddle = { g: p, room: getCurrent(), cleaning: 0 };
          puddles.push(act.puddle);
        }
        act.puddle.g.scale.setScalar(Math.min(1, act.puddle.g.scale.x + dt * .7));
      } else {
        padSpot.material.opacity = Math.min(.6, padSpot.material.opacity + dt * .5);
      }
    }
    if (act.t > 2.6) {
      n.pee = 0;
      if (act.onPad) {
        sfx.praise(); dog.happy(1.5);
        burst(dogAt(0, 1.5, 0), 24, ['#ffd23f', '#ffffff', '#66d17a']);
        hearts(dogAt(0, 2, 0));
      } else {
        sfx.oops(); dog.setPose('sit', 1.5); emit('puddle');
        pointAt(act.puddle.g.position.clone().add(V(0, .9, 0)));
      }
      finish();
    }
  }
  function cleanPuddle(p) {
    if (p.cleaning) return;
    p.cleaning = .001;
    const s = drop(p.g.position.clone().add(V(0, .4, 0)), V(0, 0, 0), '#ffffff', .6, 1.1, 0, spongeTex);
    p.sponge = s;
    sfx.squeak(); setTimeout(sfx.squeak, 200); setTimeout(sfx.squeak, 420);
    pointer.visible = false;
  }

  // ---------- Dormir ----------
  function goSleep() {
    interrupt();
    pointer.visible = false;
    act = { type: 'goto' };
    walkDog(V(bed.position.x, 0, bed.position.z), 4, () => {
      dog.jump();
      dog.faceLock = .6;
      setTimeout(() => { if (act && act.type === 'sleep') dog.setPose('sleep'); }, 450);
      act = { type: 'sleep', t: 0, z: 0, snore: 1.5 };
    });
  }
  function wake() {
    if (!act || act.type !== 'sleep') return;
    sfx.yawn();
    dog.setPose('sit', 1);
    finish();
  }
  function stepSleep(dt) {
    act.t += dt;
    dog.root.position.y = Math.min(.18, dog.root.position.y + dt);
    n.sleep = Math.max(0, n.sleep - dt * .12);
    act.z -= dt;
    if (act.z <= 0) {
      act.z = .9;
      const h = dog.head.getWorldPosition(V(0, 0, 0)).add(V(.2, .4, 0));
      drop(h, V(rand(.1, .4), .6, 0), '#ffffff', .35, 2, 0, zTex);
    }
    act.snore -= dt;
    if (act.snore <= 0) { act.snore = 2.2; sfx.snore(); }
    if (n.sleep <= 0 && act.t > 7) wake();
  }

  // ---------- Baño ----------
  const tubSpot = () => V(tub.position.x, .62, tub.position.z - .1);
  function goBath() {
    interrupt();
    pointer.visible = false;
    act = { type: 'goto' };
    walkDog(V(tub.position.x, 0, tub.position.z + 1.3), 4.5, () => {
      dog.jump(); sfx.boing();
      setTimeout(() => {
        dog.stop();
        dog.root.position.copy(tubSpot());
        dog.faceLock = 0;
        act = { type: 'bath', t: 0, scrub: 0, rinse: 0 };
        bubbleBurst(dogAt(0, .9, 0), 10);
        sfx.water();
        pointAt(dogAt(0, 2.5, 0));
      }, 300);
    });
  }
  function scrub(amount = 1) {
    if (!act || act.type !== 'bath') return false;
    act.scrub += .08 * amount;
    dog.setFoam(dog.foamAmt + .1 * amount);
    n.dirt = Math.max(0, n.dirt - .04 * amount);
    bubbleBurst(dogAt(0, 1.1, .2), 3);
    sfx.squeak();
    if (act.scrub > .6 && !act.pointedShower) { act.pointedShower = true; pointAt(showerHead.clone().add(V(0, .6, .3))); }
    return true;
  }
  function rinse() {
    if (!act || act.type !== 'bath') { sfx.water(); for (let i = 0; i < 30; i++) drop(showerHead.clone(), V(rand(-.3, .3), -2, rand(.3, .8)), '#7cc8ff', .1, .9, 6); return; }
    act.rinse = 2.4;
    sfx.water();
    pointer.visible = false;
  }
  function exitBath() {
    if (!act || act.type !== 'bath') return;
    const clean = act.scrub > .5;
    dog.jump(); sfx.boing();
    dog.root.position.set(tub.position.x - .5, 0, tub.position.z + 1.4);
    dog.setFoam(0);
    if (clean) { n.dirt = 0; sfx.praise(); }
    finish();
    dog.setPose('shake', 1.4);
    for (let i = 0; i < 40; i++) drop(dogAt(0, 1, 0), V(rand(-3, 3), rand(.5, 2.5), rand(-3, 3)), '#7cc8ff', .1, 1, 9);
    setTimeout(() => { dog.happy(1); hearts(dogAt(0, 2, 0)); }, 1300);
  }
  function stepBath(dt) {
    act.t += dt;
    dog.root.position.copy(tubSpot());
    if (act.rinse > 0) {
      act.rinse -= dt;
      for (let i = 0; i < 4; i++) {
        const target = dogAt(rand(-.5, .5), 1.2, rand(-.4, .4));
        const v = target.sub(showerHead).multiplyScalar(1 / .5);
        drop(showerHead.clone().add(V(rand(-.15, .15), 0, rand(-.1, .1))), v, '#7cc8ff', .09, .55, 2);
      }
      dog.setFoam(dog.foamAmt - dt * .6);
      if (act.rinse <= 0) setTimeout(exitBath, 300);
    }
  }

  // ---------- Pelota ----------
  function throwBall() {
    if (getMode() !== 'room') return;
    if (act && (act.type === 'pee')) return;
    interrupt();
    const cx = cxOf(getCurrent());
    ball.visible = true; ballS.held = false; ballS.room = getCurrent();
    if (ball.parent !== scene) scene.add(ball);
    ball.position.set(cx + rand(-1, 1), 2.8, 3.4);
    const T = .9, g = 14;
    const tx = cx + rand(-5, 5), tz = rand(-1.8, 1.2);
    ballS.vel.set((tx - ball.position.x) / T, (.16 - ball.position.y + .5 * g * T * T) / T, (tz - ball.position.z) / T);
    ballS.active = true;
    sfx.throwBall();
    act = { type: 'fetch', t: 0, phase: 'chase', repath: 0 };
    pointer.visible = false;
  }
  function kickBall() {
    ballS.vel.set(rand(-2, 2), 3, rand(-2.5, -1));
    ballS.active = true;
    sfx.tap ? sfx.tap() : null;
    if (!act) act = { type: 'fetch', t: 0, phase: 'chase', repath: 0 };
  }
  function dropBall() {
    if (!ballS.held) return;
    const p = ball.getWorldPosition(V(0, 0, 0));
    scene.add(ball); ball.position.copy(p);
    ballS.held = false; ballS.vel.set(0, 1, 1.2); ballS.active = true;
  }
  function stepBall(dt) {
    if (!ball.visible || ballS.held || !ballS.active) return;
    ballS.vel.y -= 14 * dt;
    ball.position.addScaledVector(ballS.vel, dt);
    ball.rotation.x += ballS.vel.z * dt * 4; ball.rotation.z -= ballS.vel.x * dt * 4;
    if (ball.position.y < .16) {
      ball.position.y = .16;
      if (ballS.vel.y < -1) sfx.tap(Math.min(1, -ballS.vel.y / 6));
      ballS.vel.y = -ballS.vel.y * .55;
      ballS.vel.x *= .85; ballS.vel.z *= .85;
      if (Math.abs(ballS.vel.y) < .4) ballS.vel.y = 0;
    }
    const cx = cxOf(ballS.room), lim = LIM_X - .2;
    if (ball.position.x < cx - lim) { ball.position.x = cx - lim; ballS.vel.x = Math.abs(ballS.vel.x) * .6; }
    if (ball.position.x > cx + lim) { ball.position.x = cx + lim; ballS.vel.x = -Math.abs(ballS.vel.x) * .6; }
    if (ball.position.z < -3.6) { ball.position.z = -3.6; ballS.vel.z = Math.abs(ballS.vel.z) * .6; }
    if (ball.position.z > 3.5) { ball.position.z = 3.5; ballS.vel.z = -Math.abs(ballS.vel.z) * .6; }
    if (ball.position.y <= .161) { ballS.vel.x *= 1 - dt * 1.2; ballS.vel.z *= 1 - dt * 1.2; }
    if (ballS.vel.lengthSq() < .01 && ball.position.y <= .161) ballS.active = false;
  }
  function stepFetch(dt) {
    act.t += dt;
    if (act.phase === 'chase') {
      act.repath -= dt;
      if (act.repath <= 0 && act.t > .35) {
        act.repath = .25;
        const bp = ball.position;
        walkDog(V(bp.x, 0, bp.z), 5.5);
      }
      const mouth = dog.root.localToWorld(V(0, 0, .9));
      mouth.y = 0;
      tmp.set(ball.position.x, 0, ball.position.z);
      if (act.t > .5 && tmp.distanceTo(mouth) < .75 && ball.position.y < .9 && ballS.vel.length() < 4) {
        // la coge con la boca
        ballS.held = true; ballS.active = false;
        dog.mouth.add(ball); ball.position.set(0, 0, 0);
        sfx.squeak();
        act.phase = 'return';
        const cx = cxOf(getCurrent());
        walkDog(V(cx + rand(-1.5, 1.5), 0, 2.6), 4.2, () => {
          dog.faceLock = 0;
          setTimeout(() => {
            dropBall();
            dog.happy(1.3); sfx.bark();
            n.fun = Math.max(0, n.fun - .4);
            n.dirt = Math.min(1, n.dirt + .05);
            burst(dogAt(0, 1.6, 0), 12);
            finish();
          }, 350);
        });
        act.phase = 'return';
      }
      if (act.t > 12) { dog.stop(); finish(); }
    }
  }

  // ---------- Caricias ----------
  function rub(dist) {
    if (act && act.type === 'bath') { rubAcc += dist; while (rubAcc > 40) { rubAcc -= 40; scrub(); } return; }
    if (act && act.type === 'sleep') return;
    if (act && act.type !== 'fetch') return;
    rubAcc += dist; rubTotal += dist;
    while (rubAcc > 55) {
      rubAcc -= 55;
      const h = dogAt(rand(-.4, .4), 1.6, rand(-.2, .3));
      drop(h, V(0, 1.2, 0), '#ffffff', .3, 1, -.5, ctx.heartTex);
      sfx.giggle();
      n.fun = Math.max(0, n.fun - .02);
    }
    if (rubTotal > 650 && dog.pose === 'stand' && !act) {
      rubTotal = 0;
      dog.setPose('side', 3.2);
      dog.happyT = 3;
      sfx.giggle(); setTimeout(sfx.giggle, 250);
      hearts(dogAt(0, 1.4, 0));
    }
  }
  function rubEnd() { rubAcc = 0; rubTotal = Math.min(rubTotal, 300); }

  // ---------- Bocadillo: llevar a resolver la necesidad ----------
  function solve(need) {
    sfx.pop();
    if (need === 'food' || need === 'water') {
      goRoom('cocina');
      const b = need === 'food' ? food : water;
      pointAt(b.position.clone().add(V(0, 1, 0)));
    } else if (need === 'pee') {
      goRoom('bano');
      peeOnPad();
    } else if (need === 'sleep') {
      goRoom('cuarto');
      pointAt(bed.position.clone().add(V(0, 1.1, 0)));
    } else if (need === 'dirt') {
      goRoom('bano');
      pointAt(tub.position.clone().add(V(0, 1.8, 0)));
    } else if (need === 'fun') {
      throwBall();
    }
  }

  // ---------- Qué se puede tocar ----------
  function pickables(ri) {
    const list = [];
    if (ri === RK) {
      list.push({ c: food.position.clone().add(V(0, .15, 0)), r: .6, tap: () => tapBowl('food') });
      list.push({ c: water.position.clone().add(V(0, .15, 0)), r: .6, tap: () => tapBowl('water') });
    }
    if (ri === RB) list.push({ c: bed.position.clone().add(V(0, .2, 0)), r: 1.0, tap: goSleep });
    if (ri === RW) {
      list.push({ c: pad.position.clone().add(V(0, .1, 0)), r: .8, tap: peeOnPad });
      list.push({ c: showerHead.clone(), r: .6, tap: rinse });
      list.push({ c: tub.position.clone().add(V(0, .6, .2)), r: .95, tap: () => { if (act && act.type === 'bath') scrub(2); else goBath(); } });
    }
    puddles.filter(p => p.room === ri && !p.cleaning).forEach(p => list.push({ c: p.g.position.clone().add(V(0, .1, 0)), r: .75, tap: () => cleanPuddle(p) }));
    if (ball.visible && !ballS.held && ballS.room === ri) list.push({ c: ball.position.clone(), r: .5, tap: kickBall });
    return list;
  }

  function onRoomChange(ri) {
    if (act && act.type !== 'goto') interrupt();
    else if (act) finish();
    pointer.visible = false;
    if (ballS.room !== ri && !ballS.held) ball.visible = false;
  }

  // ---------- Bucle ----------
  let saveT = 0;
  const v = V(0, 0, 0);
  function update(dt) {
    const mode = getMode();
    const playing = mode === 'room' || mode === 'wardrobe';
    if (playing) {
      for (const k in NEEDS) n[k] = Math.min(1, n[k] + NEEDS[k].rate * dt * (act && act.type === 'sleep' && k === 'sleep' ? 0 : 1));
      if (act && act.type === 'fetch') n.dirt = Math.min(1, n.dirt + dt * .003);
      saveT += dt; if (saveT > 5) { saveT = 0; save(); }
    }
    dog.setDirty(act && act.type === 'bath' ? Math.min(n.dirt, 1 - dog.foamAmt) : n.dirt);
    dog.sad = Object.keys(NEEDS).some(k => n[k] >= .95);

    if (act) {
      if (act.type === 'eat') {
        act.t += dt; act.tick -= dt;
        if (act.tick <= 0) { act.tick = act.kind === 'food' ? .28 : .22; act.kind === 'food' ? sfx.crunch() : sfx.lap(); }
        const left = Math.max(0, 1 - act.t / 3.2);
        const part = act.kind === 'food' ? act.bowl.userData.kibble : act.bowl.userData.water;
        part.scale.set(left < .05 ? .001 : 1, Math.max(.001, left), left < .05 ? .001 : 1);
        if (act.t > 3.3) {
          part.visible = false;
          n[act.kind] = 0;
          n.pee = Math.min(1, n.pee + (act.kind === 'water' ? .35 : .15));
          dog.happy(1.2); sfx.bark();
          hearts(dogAt(0, 1.8, 0));
          finish();
        }
      } else if (act.type === 'pee') stepPee(dt);
      else if (act.type === 'sleep') stepSleep(dt);
      else if (act.type === 'bath') stepBath(dt);
      else if (act.type === 'fetch') stepFetch(dt);
    }
    if (!act || act.type !== 'sleep') dog.root.position.y = act && act.type === 'bath' ? dog.root.position.y : Math.max(0, dog.root.position.y - dt * 2);

    // pipí a destiempo si nadie le ayuda
    if (mode === 'room' && n.pee >= 1 && !act && !dog.moving && dog.root.position.y < .05) startPee(false);

    // limpiar charcos
    for (let i = puddles.length - 1; i >= 0; i--) {
      const p = puddles[i];
      if (!p.cleaning) continue;
      p.cleaning += dt;
      if (p.sponge) p.sponge.position.set(p.g.position.x + Math.sin(p.cleaning * 14) * .35, .35, p.g.position.z + Math.cos(p.cleaning * 9) * .15);
      p.g.scale.setScalar(Math.max(.001, 1 - p.cleaning / .9));
      if (Math.random() < .5) bubbleBurst(p.g.position.clone().add(V(0, .15, 0)), 1);
      if (p.cleaning > .9) {
        scene.remove(p.g); puddles.splice(i, 1);
        burst(p.g.position.clone().add(V(0, .3, 0)), 16);
        sfx.praise();
      }
    }
    padSpot.material.opacity = Math.max(0, padSpot.material.opacity - dt * .03);

    stepBall(dt);
    stepParts(dt);

    // noche mientras duerme
    const night = act && act.type === 'sleep' && act.t > .8 ? 1 : 0;
    ctx.nightK = (ctx.nightK || 0) + (night - (ctx.nightK || 0)) * Math.min(1, dt * 1.5);
    const nk = ctx.nightK;
    hemi.intensity = 1.1 - nk * .8; sun.intensity = 2.4 - nk * 2.1; scene.environmentIntensity = .4 - nk * .3;
    scene.background.copy(ctx.sky() || DAY_BG).lerp(NIGHT_BG, nk);

    // flecha
    if (pointer.visible) {
      pointerT -= dt;
      pointer.position.copy(pointerAt).add(V(0, Math.abs(Math.sin(performance.now() / 250)) * .25, 0));
      if (pointerT <= 0) pointer.visible = false;
    }

    // bocadillo
    let top = null, topV = ALERT;
    if (mode === 'room' && !act) for (const k in NEEDS) if (n[k] >= topV) { topV = n[k]; top = k; }
    if (top) {
      if (bubbleNeed !== top) { bubbleNeed = top; bubble.textContent = NEEDS[top].icon; }
      v.copy(dog.root.position).add(V(0, 2.3 * DOG_SCALE, 0)).project(camera);
      const r = renderer.domElement.getBoundingClientRect();
      bubble.style.left = Math.max(50, Math.min(r.width - 50, (v.x + 1) / 2 * r.width)) + 'px';
      bubble.style.top = Math.max(r.height * .3, Math.min(r.height - 20, (1 - v.y) / 2 * r.height)) + 'px';
      bubble.hidden = false;
    } else { bubble.hidden = true; bubbleNeed = null; }
  }

  function reset() {
    Object.assign(n, DEFAULT_NEEDS);
    puddles.splice(0).forEach(p => scene.remove(p.g));
    if (act) interrupt();
    ball.visible = false;
  }

  function puddleCount(ri) { return puddles.filter(p => ri == null || p.room === ri).length; }
  function clearPuddles(ri) {
    for (let i = puddles.length - 1; i >= 0; i--) if (ri == null || puddles[i].room === ri) { scene.remove(puddles[i].g); puddles.splice(i, 1); }
  }

  // la aspiradora friega los charcos por los que pasa
  function mop(p, r) { puddles.forEach(q => { if (!q.cleaning && q !== (act && act.puddle) && Math.hypot(q.g.position.x - p.x, q.g.position.z - p.z) < r) q.cleaning = .01; }); }

  return { mop, get night() { return ctx.nightK || 0; }, peeAt, pointAt, puddleCount, clearPuddles, update, pickables, interrupt, busy, rub, rubEnd, throwBall, wake, scrub, onRoomChange, reset, get activity() { return act; } };
}
