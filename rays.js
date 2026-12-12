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
  // under a cyan one under a cream one, which CSS shakes out of step. The roles'
  // pieces were drawn for the site, one shape per colour; a menu tile is a
  // single shape drawn in all three colours.
  // Coordinates: x runs along the text from its outer end (0) to the end at the
  // circle (100), y across it (50 is the middle line, the outer letters fill
  // about 30 to 70). A piece may reach past the text.
  const SHARDS = {
    singer: {
      au: "-18.7,44.6 41.8,82.5 113.9,52.2 118,49 53.7,23.5",
      cy: "-19.7,62.5 -16.5,64.9 71.4,64.6 89.8,74.7 112,38.3 109.1,36.2 77,43.5 60.4,45.2 7.2,14.8",
      cr: "-3.1,61.5 20.5,78.5 36.6,55.8 60.8,59.2 64.3,43.8 111.8,31.3 112.7,29.6 104,26.6 62.7,37.8 51.4,28.1 33.6,43.3 6.4,33.5",
    },
    production: {
      au: "-7.1,46.7 -4.9,50.4 24.3,78.4 44.1,62.5 71.5,81.5 111.4,53 110.1,51.1 29.1,27.3",
      cy: "-15.6,59.7 7.1,85.5 8.5,83.9 9.8,70.8 23.9,70.7 31.2,88.2 44.8,70.4 52.3,70.7 52.9,90.3 67.4,70.3 71.7,70.8 79.6,89.3 90.7,70.6 101,73.6 102.6,71.7 101.9,46.8 85,56.8 78.4,53.7 80.1,29.3 65.1,35.6 54.1,42.8 47.8,39.5 48.2,18.1 47.3,16.3 24.9,29.3 14.6,1.8 -2.7,51.1",
      cr: "-5.5,78.9 -3.2,79 26.8,57.3 28.7,79.8 58.1,64 59,64.7 59.5,82.3 60.7,82.9 96.4,57.3 58.2,24.8 57.2,25.6 57.9,42.6 26.4,17.5 25.1,18.6 25.8,37.5 5.8,17.6 4.7,19",
    },
    pm: {
      au: "-3.9,53 21.7,84 103.1,63.5 104.5,61.9 103.2,59.7 10,23",
      cy: "82.2,58.7 81.4,56.1 31.2,18.3 17.2,52.6 -25.8,69.8 -25,72 37.6,82.8 47.6,87 71.2,60.5",
      cr: "1.3,30.7 1.9,72.3 8.2,83.2 48.2,58.8 97.7,68 66.9,31.7 58,52.5 50.2,27 38,49.7 27.9,13.2 15,48 2.5,30.6",
    },
    gamedev: {
      au: "-6.6,13.4 13.8,89.1 105.9,58.9 105.6,57.2 96.1,53.1 105.4,47.9 104.6,45.4 -6,11.9",
      cy: "-19.6,36.1 -7.2,79.3 98.6,80.9 105,79.6 74.9,26.9 -19,34.6",
      cr: "-4,47.8 2,78.2 13.4,63.4 21.6,78.1 20.9,98.3 41.7,105.4 43.5,74.3 44.9,82.3 59,71.8 58.2,89.3 78.9,101.9 79.9,99.8 81.1,85.2 82.8,93.2 93.3,83.7 90,55.7 83.3,59.7 84.3,44.8 63.7,32.2 62.7,33 61.5,48 57.8,19.2 39.5,33.1 39.3,36.3 40.8,48.8 32.4,45.8 33.7,37.4 17.7,9.8 9.5,41 7.8,32.5 6.3,33",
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
    });
  }

  document.addEventListener("DOMContentLoaded", () => { addShards(); layoutAll(); });
  return { layoutAll };
})();
