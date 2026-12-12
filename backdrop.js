// Tears in the page background: thin, straight white lines that rip in slowly
// from the top or the bottom of the screen, led by a glowing tip, hold a moment, draw
// back the way they came and are gone; then another opens somewhere else. At
// most five at a time, at random places. Inspired by the white lines in a
// painting Leon likes; the backdrop they run over is in styles.css ("Backdrop").
//
// Each tear is drawn once and only moved: a window slides over it with the tip
// (both moved with transforms, which the graphics card does on its own), so the
// page is never redrawn while they run.
(function tears() {
  const MAX = 5;                 // tears on screen at once
  const SPEED = [70, 130];       // px a second while ripping in
  const BACK = 1.6;              // drawing back is this much faster
  const HOLD = [1000, 3000];     // ms a tear stays open
  const GAP = [500, 4000];       // ms before a slot opens the next one
  const LENGTH = [0.3, 1];       // share of the screen's height a tear reaches
  const WIDTH = [0.9, 2];        // px
  const TIP = [70, 130];         // px of glowing tip
  const PAD = 12;                // room beside the line for its glow
  const NS = "http://www.w3.org/2000/svg";
  const between = ([a, b]) => a + Math.random() * (b - a);

  const layer = document.createElement("div");
  layer.className = "currents";
  layer.setAttribute("aria-hidden", "true");
  const open = new Set(); // x of the tears now on screen

  // The line, straight down from its end at the screen's edge
  const path = (len) => `M${PAD} -6V${len}`;
  const svg = (d, len, w, tip) => {
    const s = document.createElementNS(NS, "svg");
    s.setAttribute("width", 2 * PAD);
    s.setAttribute("height", len);
    s.setAttribute("viewBox", `0 0 ${2 * PAD} ${len}`);
    // The tip glows: the same line drawn wider and fainter under a bright core
    const strokes = tip ? [[w + 9, 0.1], [w + 4, 0.25], [w + 0.6, 1]] : [[w, 0.3]];
    s.innerHTML = strokes.map(([sw, o]) => `<path d="${d}" stroke-width="${sw}" stroke-opacity="${o}"/>`).join("");
    return s;
  };
  // A window over the line and the line inside it, moved against each other so
  // the line stays put while the window's edge (at p) travels along it
  const pane = (cls, art, height) => {
    const win = document.createElement("div");
    win.className = cls;
    win.style.height = `${height}px`;
    win.append(art);
    return win;
  };

  const placeX = (W) => {
    for (let i = 0; i < 20; i++) {
      const x = between([0.02, 0.98]) * W;
      if ([...open].every((o) => Math.abs(o - x) > 80)) return x;
    }
    return null;
  };

  const tear = () => new Promise((done) => {
    const W = layer.clientWidth, H = layer.clientHeight;
    const x = placeX(W);
    if (x === null) return done();
    open.add(x);
    const len = Math.round(between(LENGTH) * H) + 6, w = between(WIDTH), tip = Math.round(between(TIP));
    const d = path(len);
    const el = document.createElement("div");
    el.className = `tear${Math.random() < 0.5 ? " tear--up" : ""}`;
    el.style.left = `${(x - PAD).toFixed(0)}px`;
    el.style.height = `${len}px`;
    const line = pane("tear__win", svg(d, len, w, false), len);
    const head = pane("tear__win tear__tip", svg(d, len, w, true), tip + 3);
    el.append(line, head);
    layer.append(el);

    const grow = (len / between(SPEED)) * 1000, hold = between(HOLD), back = grow / BACK;
    const total = grow + hold + back, g = grow / total, h = (grow + hold) / total;
    const timing = { duration: total, fill: "both" };
    // Rip in (slowing towards the end), hold, draw back, gone: p is how far
    // along the line the tip is
    const frames = (f) => [
      { offset: 0, easing: "cubic-bezier(0.2, 0.6, 0.35, 1)", ...f(0, 0) },
      { offset: g, easing: "linear", ...f(len, 1) },
      { offset: h, easing: "cubic-bezier(0.6, 0, 0.4, 1)", ...f(len, 2) },
      { offset: 1, ...f(0, 3) },
    ];
    const ty = (v) => `translateY(${v.toFixed(1)}px)`;
    const runs = [
      line.animate(frames((p) => ({ transform: ty(p - len) })), timing),
      line.firstChild.animate(frames((p) => ({ transform: ty(len - p) })), timing),
      head.animate(frames((p, i) => ({ transform: ty(p - tip), opacity: i === 3 ? 0 : 1 })), timing), // the tip fades as it draws back
      head.firstChild.animate(frames((p) => ({ transform: ty(tip - p) })), timing),
    ];
    runs[0].finished.then(() => { el.remove(); open.delete(x); done(); }, () => { el.remove(); open.delete(x); done(); });
  });

  // Each slot opens a tear, waits a while, and opens the next
  const slot = async (first) => {
    await new Promise((r) => setTimeout(r, first));
    for (;;) {
      await tear();
      await new Promise((r) => setTimeout(r, between(GAP)));
    }
  };

  // With reduced motion: a few still lines, nothing moving
  const still = () => {
    const W = layer.clientWidth, H = layer.clientHeight;
    for (let i = 0; i < 4; i++) {
      const x = placeX(W);
      if (x === null) continue;
      open.add(x);
      const len = Math.round(between([0.5, 1]) * H) + 6;
      const el = document.createElement("div");
      el.className = `tear${i % 2 ? " tear--up" : ""}`;
      el.style.left = `${(x - PAD).toFixed(0)}px`;
      el.style.height = `${len}px`;
      el.append(pane("tear__win", svg(path(len), len, between(WIDTH), false), len));
      layer.append(el);
    }
  };

  const start = () => {
    document.body.prepend(layer);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !Element.prototype.animate) return still();
    for (let i = 0; i < MAX; i++) slot(i === 0 ? 300 : between([800, 9000]));
  };
  if (document.body) start();
  else document.addEventListener("DOMContentLoaded", start);
})();
