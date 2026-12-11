// Floating menu on every page: a ball with the character 福 (luck) in the
// bottom-right corner. Opening it fans the site's pages out as shards (not the
// sections of the homepage). Styles: "Menu" in styles.css.

const PAGES = [
  { href: "music.html", label: "Music Library" },
  { href: "manifest.html", label: "Manifest" },
  { href: "index.html", label: "Home" },
];

// 福 as a round seal: orange strokes on the navy ball.
const SEAL = `
<svg class="fu" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
  <defs>
    <clipPath id="fu-outer"><circle cx="50" cy="50" r="48"/></clipPath>
    <clipPath id="fu-inner"><circle cx="50" cy="50" r="41.5"/></clipPath>
  </defs>
  <g class="fu__ink" clip-path="url(#fu-outer)">
    <path d="M30.5 2 L38 2 L11 35 L3.5 35 Z"/>
    <path d="M33 9 L38.5 3.5 L45 27 L39.5 31 Z"/>
    <rect x="0" y="37.5" width="44" height="7"/>
    <rect x="7.5" y="48" width="7.5" height="36"/>
    <rect x="29" y="48" width="9" height="54"/>
    <rect x="50.5" y="0" width="52" height="11"/>
    <rect x="50.5" y="15.5" width="52" height="18.5"/>
    <rect x="50.5" y="39.5" width="52" height="62"/>
  </g>
  <g class="fu__hole" clip-path="url(#fu-inner)">
    <rect x="57.5" y="21" width="30" height="7.5"/>
    <rect x="57.5" y="46" width="13" height="16"/>
    <rect x="76" y="46" width="20" height="16"/>
    <rect x="57.5" y="67.5" width="13" height="30"/>
    <rect x="76" y="67.5" width="20" height="30"/>
  </g>
</svg>`;

(function buildMenu() {
  const file = location.pathname.split("/").pop() || "index.html";
  const NS = "http://www.w3.org/2000/svg";
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)");

  const root = document.createElement("div");
  root.className = "shards";

  const scrim = document.createElement("div");
  scrim.className = "shards__scrim";

  const toggle = document.createElement("button");
  toggle.className = "shards__toggle";
  toggle.type = "button";
  toggle.setAttribute("aria-expanded", "false");
  toggle.setAttribute("aria-controls", "shards-nav");
  toggle.innerHTML = `${SEAL}<span class="sr-only">Menu</span>`;
  const label = toggle.querySelector(".sr-only");

  const nav = document.createElement("nav");
  nav.className = "shards__nav";
  nav.id = "shards-nav";
  nav.setAttribute("aria-label", "Pages");
  PAGES.forEach((page) => {
    const a = document.createElement("a");
    a.className = "shard";
    a.href = page.href;
    a.textContent = page.label;
    if (page.href === file) a.setAttribute("aria-current", "page");
    nav.append(a);
  });

  // Lightning that runs out along each shard when the menu opens
  const zap = document.createElementNS(NS, "svg");
  zap.setAttribute("class", "shards__zap");
  zap.setAttribute("aria-hidden", "true");
  PAGES.forEach(() => zap.append(document.createElementNS(NS, "path")));
  nav.append(zap);

  for (let i = 0; i < 6; i++) {
    const spark = document.createElement("i");
    spark.className = "spark";
    spark.setAttribute("aria-hidden", "true");
    nav.append(spark);
  }

  root.append(scrim, toggle, nav);
  document.body.append(root);

  const shards = [...nav.querySelectorAll(".shard")];

  // A jagged line from the ball outwards, in the direction of a shard.
  function bolt(angleDeg, length) {
    const a = (angleDeg * Math.PI) / 180;
    const dx = -Math.cos(a), dy = -Math.sin(a); // shards point left, rotated by --a
    const px = -dy, py = dx;
    const start = toggle.offsetWidth / 2;
    let d = "";
    for (let i = 0; i <= 9; i++) {
      const r = start + (length * i) / 9;
      const off = i === 0 ? 0 : (Math.random() - 0.5) * 26;
      d += `${i ? "L" : "M"}${(dx * r + px * off).toFixed(1)} ${(dy * r + py * off).toFixed(1)}`;
    }
    return d;
  }

  const setOpen = (open) => {
    if (open && !calm.matches) {
      zap.querySelectorAll("path").forEach((path, i) => {
        const style = getComputedStyle(shards[i]);
        path.setAttribute("d", bolt(parseFloat(style.getPropertyValue("--a")), shards[i].offsetWidth * 0.95));
      });
    }
    root.classList.toggle("is-open", open);
    document.body.classList.toggle("shards-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    label.textContent = open ? "Close menu" : "Menu";
    if (open) shards[0].focus({ preventScroll: true });
  };

  toggle.addEventListener("click", () => setOpen(!root.classList.contains("is-open")));
  scrim.addEventListener("click", () => setOpen(false));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && root.classList.contains("is-open")) {
      setOpen(false);
      toggle.focus();
    }
  });
})();
