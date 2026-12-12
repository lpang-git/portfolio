// Tears in the page background: thin, straight white lines that rip slowly
// across the whole screen, from the top or the bottom, led by a glowing tip.
// Once the tip has gone off the far edge the line stays for good, so over a
// long visit lines slowly build up (they are kept for the visit, across pages,
// until there is one for every few pixels of width). A new tear starts only now
// and then, at a random place. Inspired by the white lines in a painting Leon
// likes; the backdrop they run over is in styles.css ("Backdrop").
//
// A ripping tear is one drawing (the line with its tip at the front) that only
// slides along: a single transform, which the graphics card runs on its own, so
// scrolling cannot shake it and the page is not redrawn while it runs. Finished
// lines join one still drawing of all the lines, redrawn only when one is added.
(function tears() {
  const MAX = 5;                 // tears ripping at once, at most
  const FIRST = [1500, 4000];    // ms before the first tear on a page
  const GAP = [15000, 45000];    // ms between the starts of two tears
  const SPEED = [28, 50];        // px a second
  const WIDTH = [0.9, 2];        // px
  const TIP = [70, 130];         // px of glowing tip
  const PAD = 12;                // room beside the line for its glow
  const SPACING = 5;             // no new lines once there is one per this many px of width
  const KEY = "tears";           // where the visit's lines are kept (sessionStorage)
  const NS = "http://www.w3.org/2000/svg";
  const between = ([a, b]) => a + Math.random() * (b - a);
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  const layer = document.createElement("div");
  layer.className = "currents";
  layer.setAttribute("aria-hidden", "true");
  const still = document.createElementNS(NS, "svg");
  still.setAttribute("class", "currents__lines");
  layer.append(still);
  const open = new Set(); // x of the tears now ripping
  let made = 0;           // tears made on this page, for their tip's gradient id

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
    const w = between(WIDTH), tip = Math.round(between(TIP));
    const S = H + tip; // the line as long as the screen, then the tip below it
    const id = `tear-tip-${++made}`;
    const art = document.createElementNS(NS, "svg");
    art.setAttribute("width", 2 * PAD);
    art.setAttribute("height", S);
    art.setAttribute("viewBox", `0 0 ${2 * PAD} ${S}`);
    // The tip glows: the line drawn wider and fainter under a bright core,
    // fading in from behind so it flows out of the line
    art.innerHTML =
      `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${S - tip}" x2="0" y2="${S}">` +
      `<stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.8" stop-color="#fff"/></linearGradient>` +
      `<path d="M${PAD} -6V${S}" stroke-width="${w}" stroke-opacity="0.3"/>` +
      [[w + 9, 0.1], [w + 4, 0.25], [w + 0.6, 1]].map(([sw, o]) =>
        `<path d="M${PAD} ${S - tip}V${S}" stroke="url(#${id})" stroke-width="${sw}" stroke-opacity="${o}"/>`).join("");
    const el = document.createElement("div");
    el.className = `tear${Math.random() < 0.5 ? " tear--up" : ""}`;
    el.style.left = `${x - PAD}px`;
    el.style.height = `${H}px`;
    el.append(art);
    layer.append(el);

    // From just above the screen (tip first) until the line fills it and the
    // tip has gone off the far edge, at an even pace
    const run = art.animate(
      [{ transform: `translateY(${-S}px)` }, { transform: "translateY(0)" }],
      { duration: (S / between(SPEED)) * 1000, fill: "forwards" },
    );
    const end = () => { open.delete(x); done(); };
    run.finished.then(() => { keep(x / W, w); el.remove(); end(); }, () => { el.remove(); end(); });
  });

  // Start a tear now and then, while fewer than MAX rip and the screen isn't full
  const loop = async () => {
    await wait(between(FIRST));
    while (!full()) {
      if (open.size < MAX) tear();
      await wait(between(GAP));
    }
  };

  // With reduced motion: the lines just appear, one now and then, without moving
  const calm = async () => {
    await wait(between(FIRST));
    while (!full()) {
      keep(between([0.02, 0.98]), between(WIDTH));
      await wait(between(GAP));
    }
  };

  const start = () => {
    document.body.prepend(layer);
    lines.forEach(draw);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !Element.prototype.animate) return calm();
    loop();
  };
  if (document.body) start();
  else document.addEventListener("DOMContentLoaded", start);
})();
