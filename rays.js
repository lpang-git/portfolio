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

  document.addEventListener("DOMContentLoaded", () => layoutAll());
  return { layoutAll };
})();
