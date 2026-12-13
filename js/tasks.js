// Lo que Bizcocho está haciendo con algo de la casa: va hasta allí y sigue unos pasos con tiempo.
// Si le mandan a otra cosa a medias, se corta y se deja todo en orden.
export function createTasks({ dog, walkDog, care, mischief }) {
  let path = null, seat = null, cleanup = null;
  const waits = [];

  function wait(t, f) { waits.push({ t, f }); }
  function go(p, then) {
    stop();
    if (mischief.busy()) mischief.stop();
    care.interrupt();
    if (care.busy()) return; // haciendo pipí: no se puede cortar
    walkDog(p, 5, () => { path = null; then(); });
    path = dog.path;
  }
  // subirse a algo (o meterse dentro): se queda en ese punto hasta el final
  function sit(p) { seat = p; }
  function stop() {
    if (waits.length || seat) dog.faceLock = null;
    path = null; seat = null; waits.length = 0;
    const f = cleanup; cleanup = null;
    if (f) f();
  }

  function update(dt) {
    if (path && dog.path !== path) path = null; // le han mandado a otro sitio
    if ((waits.length || seat) && (dog.path.length || care.busy() || mischief.busy() || mischief.momHere())) { stop(); return; }
    for (const w of [...waits]) if ((w.t -= dt) <= 0 && waits.includes(w)) { waits.splice(waits.indexOf(w), 1); w.f(); }
    if (seat) dog.root.position.lerp(seat, 1 - Math.exp(-dt * 14));
  }

  return { go, wait, sit, stop, update, atEnd: (f) => { cleanup = f; }, busy: () => !!path || waits.length > 0 || !!seat };
}
