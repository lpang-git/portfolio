// Currents in the page background: a few thin white lines running down the
// screen, each with a slow pulse of light moving along it like electric
// current. Inspired by the white lines in a painting Leon likes; the photo and
// the grain behind and over them are in styles.css ("Backdrop").
// The lines are drawn for the screen's size, so their kinks and widths stay the
// same everywhere, and drawn again when the screen changes shape.
(function currents() {
  // x: where the line runs (share of the screen's width); from, to: its ends
  // (share of the height); w: width in px; dur: seconds per pulse; delay: where
  // the pulse starts (negative seconds); up: the pulse runs upwards; seed: the
  // line's kinks; split: share of the height where the line runs double.
  const LINES = [
    { x: 0.064, from: -0.02, to: 1.02, w: 1.1, dur: 11, delay: -3, seed: 3 },
    { x: 0.183, from: -0.02, to: 0.57, w: 2.2, dur: 8, delay: -6.5, seed: 11, gap: [0.31, 0.36] },
    { x: 0.571, from: 0.23, to: 1.02, w: 1, dur: 13.5, delay: -1, up: true, seed: 7 },
    { x: 0.713, from: -0.02, to: 1.02, w: 1.6, dur: 9.5, delay: -8, seed: 5, split: [0.34, 0.52] },
    { x: 0.944, from: 0.07, to: 0.83, w: 1.4, dur: 12, delay: -4.5, seed: 2 },
  ];
  const NS = "http://www.w3.org/2000/svg";

  // Small seeded random numbers, so each line keeps its shape
  const random = (seed) => () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  // A line from top to bottom that wanders a little and now and then jumps
  // sideways, like a crack or a spark
  const points = (line, W, H) => {
    const r = random(line.seed);
    const base = line.x * W, end = line.to * H;
    let x = base, y = line.from * H;
    const pts = [[x, y]];
    while (y < end) {
      y = Math.min(end, y + 26 + r() * 90);
      x += (r() - 0.5) * 5;
      if (r() < 0.3) { // a jump: a short step sideways
        const step = (r() < 0.5 ? -1 : 1) * (4 + r() * 9);
        pts.push([x, y]);
        y = Math.min(end, y + 2 + r() * 4);
        x += step;
      }
      x = Math.max(base - 18, Math.min(base + 18, x));
      pts.push([x, y]);
    }
    return pts;
  };
  const d = (pts) => "M" + pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L");
  const el = (name, attrs) => {
    const e = document.createElementNS(NS, name);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    return e;
  };

  const svg = el("svg", { class: "currents", "aria-hidden": "true", focusable: "false", preserveAspectRatio: "none" });
  let size = [0, 0];
  const draw = () => {
    const W = innerWidth, H = innerHeight;
    size = [W, H];
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.textContent = "";
    const glow = el("filter", { id: "current-glow", filterUnits: "userSpaceOnUse", x: -40, y: -40, width: W + 80, height: H + 80 });
    glow.innerHTML = '<feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>';
    svg.append(glow);
    LINES.forEach((line) => {
      const pts = points(line, W, H);
      const g = el("g", { class: "current", style: `--w:${line.w};--dur:${line.dur}s;--delay:${line.delay}s` });
      const base = el("path", { class: "current__line", d: d(pts) });
      if (line.gap) { // a break in the line
        const len = (line.to - line.from) * H, a = (line.gap[0] - line.from) * H, b = (line.gap[1] - line.from) * H;
        base.setAttribute("stroke-dasharray", `${a.toFixed(0)} ${(b - a).toFixed(0)} ${len.toFixed(0)}`);
      }
      g.append(base);
      if (line.split) { // a second strand beside it for a stretch
        const [a, b] = line.split.map((s) => s * H);
        const twin = pts.filter(([, y]) => y >= a && y <= b).map(([x, y], i, all) => [x + 6 * Math.sin((Math.PI * i) / (all.length - 1 || 1)), y]);
        if (twin.length > 1) g.append(el("path", { class: "current__line current__line--twin", d: d(twin) }));
      }
      const pulse = el("path", { class: "current__pulse", d: d(line.up ? pts.slice().reverse() : pts), pathLength: 100, filter: "url(#current-glow)" });
      g.append(pulse);
      svg.append(g);
    });
  };

  const start = () => {
    draw();
    document.body.prepend(svg);
    // Redraw when the screen changes shape, not for the small height changes
    // of a phone's address bar while scrolling
    let timer;
    addEventListener("resize", () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (Math.abs(innerWidth / size[0] - 1) > 0.05 || Math.abs(innerHeight / size[1] - 1) > 0.2) draw();
      }, 150);
    });
  };
  if (document.body) start();
  else document.addEventListener("DOMContentLoaded", start);
})();
