// Tears in the page background: thin, straight white lines that rip slowly
// across the whole screen, from the top or the bottom, led by a glowing tip.
// Once the tip has gone off the far edge the line stays for good, so the longer
// someone is on the site, the more lines there are (they are kept for the visit,
// across pages, until there is one for every few pixels of width). At most five
// rip at once, at random places. Inspired by the white lines in a painting Leon
// likes; the backdrop they run over is in styles.css ("Backdrop").
//
// A ripping tear is drawn once and only moved: a window slides over it with the
// tip (both moved with transforms, which the graphics card does on its own), so
// the page is not redrawn while it runs. A finished line joins one still drawing
// of all the lines, which is drawn again only when a line is added.
(function tears() {
  const MAX = 5;                 // tears ripping at once
  const SPEED = [70, 130];       // px a second, on average
  const GAP = [500, 4000];       // ms before a slot starts the next one
  const WIDTH = [0.9, 2];        // px
  const TIP = [70, 130];         // px of glowing tip
  const PAD = 12;                // room beside the line for its glow
  const SPACING = 5;             // no new lines once there is one per this many px of width
  const KEY = "tears";           // where the visit's lines are kept (sessionStorage)
  const NS = "http://www.w3.org/2000/svg";
  const between = ([a, b]) => a + Math.random() * (b - a);

  const layer = document.createElement("div");
  layer.className = "currents";
  layer.setAttribute("aria-hidden", "true");
  const still = document.createElementNS(NS, "svg");
  still.setAttribute("class", "currents__lines");
  layer.append(still);
  const open = new Set(); // x of the tears now ripping

  // The visit's finished lines: [share of the width, px wide]
  let lines = [];
  try { lines = JSON.parse(sessionStorage.getItem(KEY)) || []; } catch { lines = []; }
  if (!Array.isArray(lines)) lines = [];
  const draw = ([f, w]) => {
    const l = document.createElementNS(NS, "line");
    const x = `${(f * 100).toFixed(4)}%`;
    l.setAttribute("x1", x);
    l.setAttribute("x2", x);
    l.setAttribute("y1", "0");
    l.setAttribute("y2", "100%");
    l.setAttribute("stroke-width", w);
    still.append(l);
  };
  const keep = (f, w) => {
    const line = [+f.toFixed(6), +w.toFixed(2)];
    lines.push(line);
    draw(line);
    try { sessionStorage.setItem(KEY, JSON.stringify(lines)); } catch { /* kept for this page only */ }
  };
  const full = () => lines.length + open.size >= layer.clientWidth / SPACING;

  // The line, straight down from above the screen's edge
  const svg = (len, w, tip) => {
    const s = document.createElementNS(NS, "svg");
    s.setAttribute("width", 2 * PAD);
    s.setAttribute("height", len);
    s.setAttribute("viewBox", `0 0 ${2 * PAD} ${len}`);
    // The tip glows: the same line drawn wider and fainter under a bright core
    const strokes = tip ? [[w + 9, 0.1], [w + 4, 0.25], [w + 0.6, 1]] : [[w, 0.3]];
    s.innerHTML = strokes.map(([sw, o]) => `<path d="M${PAD} -6V${len}" stroke-width="${sw}" stroke-opacity="${o}"/>`).join("");
    return s;
  };
  // A window over the line and the line inside it, moved against each other so
  // the line stays put while the window's lower edge (at p) travels along it
  const pane = (cls, art, height) => {
    const win = document.createElement("div");
    win.className = cls;
    win.style.height = `${height}px`;
    win.append(art);
    return win;
  };

  const placeX = (W) => {
    for (let i = 0; i < 20; i++) {
      const x = Math.round(between([0.02, 0.98]) * W);
      if ([...open].every((o) => Math.abs(o - x) > 80)) return x;
    }
    return null;
  };

  const tear = () => new Promise((done) => {
    const W = layer.clientWidth, H = layer.clientHeight;
    const x = placeX(W);
    if (x === null) return done();
    open.add(x);
    const len = H + 6, w = between(WIDTH), tip = Math.round(between(TIP));
    const travel = len + tip; // until the tip is off the far edge
    const el = document.createElement("div");
    el.className = `tear${Math.random() < 0.5 ? " tear--up" : ""}`;
    el.style.left = `${x - PAD}px`;
    el.style.height = `${H}px`;
    const line = pane("tear__win", svg(len, w, false), travel);
    const head = pane("tear__win tear__tip", svg(len, w, true), tip + 3);
    el.append(line, head);
    layer.append(el);

    // p is how far along the screen the tip is: it starts gently, then rips on
    const timing = { duration: (travel / between(SPEED)) * 1000, easing: "cubic-bezier(0.35, 0, 0.6, 1)", fill: "forwards" };
    const ty = (v) => `translateY(${v}px)`;
    const move = (win, h) => [
      win.animate([{ transform: ty(-h) }, { transform: ty(travel - h) }], timing),
      win.firstChild.animate([{ transform: ty(h) }, { transform: ty(h - travel) }], timing),
    ];
    const runs = [...move(line, travel), ...move(head, tip)];
    const end = () => { open.delete(x); done(); };
    runs[0].finished.then(() => { keep(x / W, w); el.remove(); end(); }, () => { el.remove(); end(); });
  });

  // Each slot starts a tear, waits a while, and starts the next
  const slot = async (first) => {
    await new Promise((r) => setTimeout(r, first));
    while (!full()) {
      await tear();
      await new Promise((r) => setTimeout(r, between(GAP)));
    }
  };

  // With reduced motion: the lines just appear, one now and then, without moving
  const calm = async () => {
    while (!full()) {
      await new Promise((r) => setTimeout(r, between([1500, 4000])));
      keep(between([0.02, 0.98]), between(WIDTH));
    }
  };

  const start = () => {
    document.body.prepend(layer);
    lines.forEach(draw);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !Element.prototype.animate) return calm();
    for (let i = 0; i < MAX; i++) slot(i === 0 ? 300 : between([800, 9000]));
  };
  if (document.body) start();
  else document.addEventListener("DOMContentLoaded", start);
})();
