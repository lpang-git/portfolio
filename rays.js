// Text that fans out of a circle like rays: the roles and name around the
// homepage photo, and the menu labels around the ball. Each .ray is one line.
// It points at the circle's centre, and its letters shrink towards the circle,
// as if they were coming out of it.
//
// The font, colour and sizes all come from CSS (see "Ray text" in styles.css),
// so they can be changed there: this script only measures the letters in
// whatever font is set and places them. --size-out is the first letter's size
// and --size-in the last one's (next to the circle), in sketch units.
// --stretch widens the big letters and narrows the small ones, as in Leon's
// sketch, where the lettering is drawn in perspective.
// Without this script the text still shows, at one size.

const Rays = (() => {
  const ctx = document.createElement("canvas").getContext("2d");

  function layout(ray) {
    const source = ray.querySelector(".ray__text");
    if (!source) return;
    const cs = getComputedStyle(ray);
    const upper = cs.textTransform === "uppercase";
    const chars = [...source.textContent.trim()].map((c) => (upper ? c.toUpperCase() : c));
    const sizeOut = parseFloat(cs.getPropertyValue("--size-out")) || 40;
    const sizeIn = parseFloat(cs.getPropertyValue("--size-in")) || sizeOut;
    const stretch = parseFloat(cs.getPropertyValue("--stretch")) || 0;
    const n = chars.length;

    ctx.font = `${cs.fontStyle} ${cs.fontWeight} 100px ${cs.fontFamily}`;
    const em = (s) => ctx.measureText(s).width / 100;
    // Where the middle of a capital sits in a line box of height 1em, so the
    // letters centre on the ray whatever the font (fonts differ a lot here)
    const H = ctx.measureText("H");
    const asc = H.fontBoundingBoxAscent / 100, desc = H.fontBoundingBoxDescent / 100, cap = H.actualBoundingBoxAscent / 100;
    if (asc > 0 && cap > 0) {
      ray.style.setProperty("--cy", ((1 + asc - (desc || 0)) / 2 - cap / 2).toFixed(3));
      ray.style.setProperty("--cap", cap.toFixed(3));
    }
    // letter-spacing set in CSS, as a share of the font size ("normal" is 0)
    const track = (parseFloat(cs.letterSpacing) || 0) / (parseFloat(cs.fontSize) || 16);
    // Size of each letter, shrinking evenly from the first to the last
    const sizes = chars.map((_, i) => sizeOut * (sizeIn / sizeOut) ** (n > 1 ? i / (n - 1) : 0));
    // Width factor of each letter: letters bigger than the middle size get wider
    const middle = Math.sqrt(sizeOut * sizeIn);
    const sx = sizes.map((s) => (s / middle) ** stretch);
    // Width of each letter, with the font's kerning towards the next one
    const widths = chars.map((c, i) => {
      const kern = i < n - 1 ? em(c + chars[i + 1]) - em(c) - em(chars[i + 1]) : 0;
      return (em(c) + kern + track) * sizes[i] * sx[i];
    });

    // Place the letters from the circle end outwards (x is negative: away from the circle)
    ray.querySelectorAll(".ray__l").forEach((l) => l.remove());
    const letters = [];
    let x = 0;
    for (let i = n - 1; i >= 0; i--) {
      x += widths[i];
      if (chars[i] === " ") continue;
      const l = document.createElement("span");
      l.className = "ray__l";
      l.setAttribute("aria-hidden", "true");
      l.textContent = chars[i];
      l.style.cssText = `--x:${(-x).toFixed(2)};--s:${sizes[i].toFixed(2)};--sx:${sx[i].toFixed(3)}`;
      letters.unshift(l);
    }
    ray.append(...letters);
    ray.style.setProperty("--len", x.toFixed(1));
    ray.classList.add("is-split");
  }

  // Lay out once the ray's font has loaded, so the letters are measured in it
  function layoutAll(root = document) {
    root.querySelectorAll(".ray").forEach((ray) => {
      const cs = getComputedStyle(ray);
      const font = `${cs.fontStyle} ${cs.fontWeight} 100px ${cs.fontFamily}`;
      const run = () => layout(ray);
      if (document.fonts && document.fonts.load) document.fonts.load(font).then(run, run);
      else run();
    });
  }

  // A role's tile, behind its text on hover (desktop; see "ray shards" in
  // styles.css). data-shards="kind" picks its shape: a gold piece under a cyan
  // one under a cream one, drawn for the site with sharp corners.
  // Coordinates: x runs along the text from its outer end (0) to the end at the
  // circle (100), y across it (50 is the middle line, the outer letters fill
  // about 30 to 70). A piece may reach past the text.
  const SHARDS = {
    singer: {
      au: "-15,42.3 63.8,73.8 123.3,46.4 39.7,26.9",
      cy: "-20.9,64.8 71.4,64.6 89.8,74.7 113.5,35.9 77,43.5 60.4,45.2 7.2,14.8",
      cr: "19.8,79.5 36.6,55.8 60.8,59.2 64.3,43.8 115.2,30.4 104,26.6 62.7,37.8 51.4,28.1 33.6,43.3 6.8,32.5 -4.1,60.7",
    },
    production: {
      au: "27.7,74.1 47.5,60.2 77.8,72.7 113,49.9 23,28.4 -25.8,47.9",
      cy: "-10.9,67.9 23.6,84.2 21.9,70.8 37.3,68.2 48.7,79.8 57.7,64.8 64.8,62.9 70.1,76.6 80.2,57.7 92.7,70.9 97.1,57.3 106.2,56.8 100,41.4 89.5,49.5 84.1,48.5 80.1,33.3 69,38.4 60.7,44.3 54.8,43.1 49.6,27.9 30,38.6 14.5,19.5 3.6,58.4 -4.8,62.9",
      cr: "-5.8,80.9 26.8,57.3 28,80.1 58.9,63.5 59.6,83.7 97.3,56.8 57.1,23.9 57.9,42.6 25,16.4 26.6,38.3 5,16.8",
    },
    pm: {
      au: "-7.8,55 3.5,73.2 11,71.6 21.7,84 104.2,61.4 8.7,22.2",
      cy: "-21.3,67.5 15.9,79.1 34.5,82.6 47.6,73.1 52.4,81.6 71.2,60.5 78.4,60 80.1,58.6 98.3,59.7 102.4,41.6 95.2,47 90.8,38.6 83.3,47.6 80.6,36.4 70.4,48.1 31.2,18.3 28.4,23.9 17.2,52.6",
      cr: "-2.5,57.8 0.5,71.6 12.6,56.9 34.3,92.7 37.7,56.8 46.9,70.4 56.3,60.3 66.7,69.7 72.7,65.2 104.4,50.9 101.1,42 85.2,47.9 52.2,44.8 39.9,41.1 36.5,38 24.1,39.5 1.7,29.5",
    },
    gamedev: {
      au: "-11.3,17.3 14.6,93 91,60.7 114.1,52.6 108.9,50 90.9,45.2 89.3,39 83.6,44.6 80.4,44.3 78.3,21 71,31.1",
      cy: "-18.9,35 6.9,77.7 109.7,74.3 69.9,26.1",
      cr: "-4.5,48.5 2.5,77.4 13.4,60.1 22.1,72.8 22,93.1 43,95.5 43.7,64 45.3,71.8 59.1,58 58.4,75.5 80.6,83.7 81.6,66.4 83.1,74.5 93.6,62.1 89.4,34.9 82.9,40.5 83.7,25.5 61.6,17.2 60.7,33.8 56.1,5.9 37.7,24.7 41.2,39.4 31.7,38.2 32.8,29.5 15.9,5.7 8.7,38.6 6.4,29.3",
    },
  };
  function addShards(root = document) {
    root.querySelectorAll(".ray[data-shards]").forEach((ray) => {
      const shape = SHARDS[ray.dataset.shards];
      if (!shape || ray.querySelector(".rs")) return;
      ray.insertAdjacentHTML("afterbegin", ["au", "cy", "cr"].map((c) =>
        `<svg class="rs rs--${c}" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false"><polygon points="${shape[c]}"/></svg>`).join(""));
      twitch(ray, [...ray.querySelectorAll(":scope > .rs")],
        (x, y, r) => `rotate(var(--un)) translate(calc(${x} * var(--k)), calc(${y} * var(--k))) rotate(var(--re)) rotate(${r}deg)`,
        () => getComputedStyle(ray.querySelector(".rs")).display !== "none");
    });
  }

  // Pieces that twitch while their host is hovered or keyboard-focused: the
  // role tiles here, and the menu shards' gold and cyan copies (nav.js). All
  // twitch at once when the hover starts, then each on its own, now and then.
  // A twitch is one to three quick jumps to a random spot, sideways and down on
  // the screen, with a slight tilt; then the piece snaps back to its place and
  // rests for a while (CALM, ms). place(x, y, r) gives a piece's transform for
  // a jump of x sideways and y down (sketch units) and r degrees of tilt.
  // This is done here rather than with a CSS animation so that the browser
  // draws the shapes afresh at every jump: an animated transform is moved
  // around as a picture, and its edges come out soft. Per piece, gold, cyan,
  // cream: furthest sideways and down (sketch units) and how long a jump holds (ms).
  const JUMP = [[14, 16, 80], [12, 13, 70], [8, 9, 60]];
  const CALM = [900, 2600];
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  function twitch(host, pieces, place, shown) {
    const timers = new Map();
    let hover = false, focus = false;
    const start = () => {
      if (timers.size || still.matches || !shown()) return;
      pieces.forEach((el, i) => {
        const [side, down, ms] = JUMP[i];
        const jump = (n) => {
          const x = (Math.random() * 2 - 1) * side, y = Math.random() * down, r = Math.random() * 4 - 2;
          el.style.transform = place(x.toFixed(1), y.toFixed(1), r.toFixed(1));
          timers.set(el, setTimeout(() => (n > 1 ? jump(n - 1) : rest()), ms * (0.8 + Math.random() * 0.4)));
        };
        const rest = () => {
          el.style.removeProperty("transform");
          timers.set(el, setTimeout(() => jump(1 + Math.floor(Math.random() * 3)), CALM[0] + Math.random() * (CALM[1] - CALM[0])));
        };
        jump(2);
      });
    };
    const stop = () => {
      timers.forEach(clearTimeout);
      timers.clear();
      pieces.forEach((el) => el.style.removeProperty("transform"));
    };
    const update = () => (hover || focus ? start() : stop());
    const focusVisible = () => { try { return host.matches(":focus-visible"); } catch { return true; } };
    host.addEventListener("mouseenter", () => { hover = true; update(); });
    host.addEventListener("mouseleave", () => { hover = false; update(); });
    host.addEventListener("focus", () => { focus = focusVisible(); update(); });
    host.addEventListener("blur", () => { focus = false; update(); });
  }

  document.addEventListener("DOMContentLoaded", () => { addShards(); layoutAll(); });
  return { layoutAll, twitch };
})();
