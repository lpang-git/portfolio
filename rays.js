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

  // A tile that flickers behind a ray's text on hover (desktop; see "ray
  // shards" in styles.css). data-shards="kind" picks its shape: a gold piece
  // under a cyan one under a cream one, each shaken on its own beat. The roles'
  // pieces were drawn for the site, one shape per colour, with sharp corners; a
  // menu tile is a single shape drawn in all three colours, shaken by CSS.
  // Coordinates: x runs along the text from its outer end (0) to the end at the
  // circle (100), y across it (50 is the middle line, the outer letters fill
  // about 30 to 70). A piece may reach past the text.
  const SHARDS = {
    singer: {
      au: "-18.7,44.6 41.8,82.5 119.9,49.7 53.7,23.5",
      cy: "-20.9,64.8 71.4,64.6 89.8,74.7 113.5,35.9 77,43.5 60.4,45.2 7.2,14.8",
      cr: "19.8,79.5 36.6,55.8 60.8,59.2 64.3,43.8 115.2,30.4 104,26.6 62.7,37.8 51.4,28.1 33.6,43.3 6.8,32.5 -4.1,60.7",
    },
    production: {
      au: "-8.2,47.3 24.3,78.4 44.1,62.5 71.5,81.5 114.1,52.3 29.1,27.3",
      cy: "-2.4,73.9 8.2,86.9 9.8,70.8 23.9,70.7 31.2,88.2 44.8,70.4 52.3,70.7 52.2,91.2 70.1,66.6 79.1,90.2 90.7,70.6 102.7,74.1 101.8,45.7 85,56.8 78.4,53.7 80.8,29 65.1,35.6 54.1,42.8 47.8,39.5 48.2,15.8 24.9,29.3 14.6,1.8 -2.7,51.1 -17.3,59.2",
      cr: "-5.8,80.9 26.8,57.3 28,80.1 58.9,63.5 59.6,83.7 97.3,56.8 57.1,23.9 57.9,42.6 25,16.4 26.6,38.3 5,16.8",
    },
    pm: {
      au: "-4.2,53.8 21.7,84 104.2,61.4 10,23",
      cy: "84.3,58.4 31.2,18.3 28.4,23.9 17.2,52.6 -26,70.1 37.6,82.8 47.6,87 71.2,60.5",
      cr: "1.9,72.3 8.2,83.2 48.2,58.8 97.7,68 66.9,31.7 58,52.5 50.5,26.5 38,49.7 27.7,12.4 15,48 1.3,29",
    },
    gamedev: {
      au: "13.8,89.1 105.7,58 96.1,53.1 108,46.4 -7.1,11.5",
      cy: "-7.2,79.3 105.8,80.9 74.9,26.9 -20,34.6",
      cr: "-4.5,48.5 2.5,77.4 13.4,60.1 22.1,72.8 22,93.1 43,95.5 43.7,64 45.3,71.8 59.1,58 58.4,75.5 80.6,83.7 81.6,66.4 83.1,74.5 93.6,62.1 89.4,34.9 82.9,40.5 83.7,25.5 61.6,17.2 60.7,33.8 56.1,5.9 37.7,24.7 41.2,39.4 31.7,38.2 32.8,29.5 15.9,5.7 8.7,38.6 6.4,29.3",
    },
    blade1: "-5,20 100,35 116,50 100,65 -5,80 6,50",
    blade2: "-4,18 58,26 100,36 114,50 100,64 -4,82 8,52",
    blade3: "-6,22 100,34 112,50 100,66 -6,78 4,48",
  };
  function addShards(root = document) {
    root.querySelectorAll(".ray[data-shards]").forEach((ray) => {
      const shape = SHARDS[ray.dataset.shards];
      if (!shape || ray.querySelector(".rs")) return;
      ray.insertAdjacentHTML("afterbegin", ["au", "cy", "cr"].map((c) =>
        `<svg class="rs rs--${c}" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false"><polygon points="${shape[c] || shape}"/></svg>`).join(""));
      if (ray.classList.contains("ray--role")) jumps(ray);
    });
  }

  // A hovered role's pieces twitch: all at once when the hover starts, then
  // each on its own, now and then. A twitch is one to three quick jumps to a
  // random spot, sideways and down on the screen (--un and --re in styles.css
  // undo the ray's slant), with a slight tilt; then the piece snaps back to
  // where it was drawn and rests for a while (CALM, ms). This is done here
  // rather than with a CSS animation so that the browser draws the shapes
  // afresh at every jump: an animated transform is moved around as a picture,
  // and its edges come out soft. Per piece, gold, cyan, cream: furthest
  // sideways and down (sketch units) and how long a jump holds (ms).
  const JUMP = [[14, 16, 80], [12, 13, 70], [8, 9, 60]];
  const CALM = [900, 2600];
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  function jumps(ray) {
    const pieces = [...ray.querySelectorAll(":scope > .rs")];
    const timers = new Map();
    let hover = false, focus = false;
    const start = () => {
      if (timers.size || still.matches || getComputedStyle(pieces[0]).display === "none") return;
      pieces.forEach((svg, i) => {
        const [side, down, ms] = JUMP[i];
        const twitch = (jumps) => {
          const x = (Math.random() * 2 - 1) * side, y = Math.random() * down, r = Math.random() * 4 - 2;
          svg.style.transform = `rotate(var(--un)) translate(calc(${x.toFixed(1)} * var(--k)), calc(${y.toFixed(1)} * var(--k))) rotate(var(--re)) rotate(${r.toFixed(1)}deg)`;
          timers.set(svg, setTimeout(() => (jumps > 1 ? twitch(jumps - 1) : rest()), ms * (0.8 + Math.random() * 0.4)));
        };
        const rest = () => {
          svg.style.removeProperty("transform");
          timers.set(svg, setTimeout(() => twitch(1 + Math.floor(Math.random() * 3)), CALM[0] + Math.random() * (CALM[1] - CALM[0])));
        };
        twitch(2);
      });
    };
    const stop = () => {
      timers.forEach(clearTimeout);
      timers.clear();
      pieces.forEach((svg) => svg.style.removeProperty("transform"));
    };
    const update = () => (hover || focus ? start() : stop());
    const focusVisible = () => { try { return ray.matches(":focus-visible"); } catch { return true; } };
    ray.addEventListener("mouseenter", () => { hover = true; update(); });
    ray.addEventListener("mouseleave", () => { hover = false; update(); });
    ray.addEventListener("focus", () => { focus = focusVisible(); update(); });
    ray.addEventListener("blur", () => { focus = false; update(); });
  }

  document.addEventListener("DOMContentLoaded", () => { addShards(); layoutAll(); });
  return { layoutAll };
})();
