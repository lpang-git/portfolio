// Neon on the Present Day block (index.html): magenta and yellow stripes that
// run round its edges at an even pace. Where the top face's outline meets the
// block's 3D sides (the lower right corner), each stripe takes one way, round
// the rest of the face or down along the sides, and both ways meet again at the
// top left corner. A stripe never splits. It picks its way at random, but not a
// way that would bring it into that top left corner right next to another one.
(function neon() {
  const group = document.querySelector(".now__neon");
  if (!group) return;
  const NS = "http://www.w3.org/2000/svg";
  const SPEED = 150;                       // block units a second
  const COUNT = 8;                         // stripes, magenta and yellow by turns
  const DASH = { m: [80, 110], y: [60, 85] }; // stripe lengths, units
  const GAP = 130;                         // units kept between stripes where the ways meet

  // Corners in the block's units: the top face A B C D E F, the sides E G H I
  const P = { A: [0, -1], B: [310, -1], C: [310, 33], D: [521, 33], E: [521, 210], F: [0, 210], G: [495, 236], H: [-26, 236], I: [-26, 25] };
  const WAYS = { face: ["A", "B", "C", "D", "E", "F", "A"], side: ["A", "B", "C", "D", "E", "G", "H", "I", "A"] };
  // The end of the way just run, drawn before the next lap so a stripe's tail
  // still shows behind it as it passes the top left corner
  const TAIL = { face: ["F", "A"], side: ["H", "I", "A"] };
  const length = (pts) => pts.slice(1).reduce((s, p, i) => s + Math.hypot(P[p][0] - P[pts[i]][0], P[p][1] - P[pts[i]][1]), 0);
  const LAP = { face: length(WAYS.face), side: length(WAYS.side) };
  const BACK = { face: length(TAIL.face), side: length(TAIL.side) };
  const ms = (units) => (units / SPEED) * 1000;
  const between = ([a, b]) => a + Math.random() * (b - a);
  const coin = () => (Math.random() < 0.5 ? "face" : "side");

  const stripes = [];
  // The way for the lap starting now: one at random from those that arrive back
  // at A at least GAP behind or ahead of every other stripe, else the roomier one
  const pick = (s, now) => {
    const room = (way) => Math.min(...stripes.filter((o) => o !== s).map((o) => Math.abs(o.arrive - (now + ms(LAP[way])))));
    const ok = ["face", "side"].filter((way) => room(way) >= ms(GAP));
    if (ok.length) return ok[Math.floor(Math.random() * ok.length)];
    return room("face") >= room("side") ? "face" : "side";
  };

  // One lap: the path is the last way's tail and then this lap's way; the
  // stripe's head runs from A (after the tail) round to A again
  const lap = (s, start, still) => {
    const back = BACK[s.prev];
    const pts = [...TAIL[s.prev], ...WAYS[s.way].slice(1)];
    s.el.setAttribute("d", `M${pts.map((p) => P[p].join(" ")).join("L")}`);
    s.arrive = start + ms(LAP[s.way]);
    const at = (head) => `${(s.dash - back - head).toFixed(1)}px`;
    if (still) { s.el.style.strokeDashoffset = at(still); return; }
    s.run = s.el.animate([{ strokeDashoffset: at(0) }, { strokeDashoffset: at(LAP[s.way]) }], { duration: ms(LAP[s.way]), fill: "forwards" });
    s.run.startTime = start; // laps follow on exactly, however late this runs
    s.run.finished.then(() => {
      s.prev = s.way;
      s.way = pick(s, s.arrive);
      lap(s, s.arrive);
    }, () => {});
  };

  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches || !Element.prototype.animate;
  const now = document.timeline ? document.timeline.currentTime || 0 : 0;
  const spacing = LAP.face / COUNT;
  for (let i = 0; i < COUNT; i++) {
    const color = i % 2 ? "y" : "m";
    const el = document.createElementNS(NS, "path");
    el.setAttribute("class", `now__run now__run--${color}`);
    const dash = Math.round(between(DASH[color]));
    el.style.strokeDasharray = `${dash} 4000`;
    group.append(el);
    // Spread round the block: stripe i is next back at A after (i + 1) spacings
    const way = coin(), toGo = (i + 1) * spacing;
    stripes.push({ el, dash, prev: coin(), way, head: LAP[way] - toGo, arrive: now + ms(toGo) });
  }
  for (const s of stripes) lap(s, now - ms(s.head), calm ? Math.max(s.head, 0.01) : 0);
})();
