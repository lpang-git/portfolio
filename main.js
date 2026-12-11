// Renders the data-driven sections: music, projects, games, inspiration and the world map (data/*.json).
// Note: fetch() needs the site to be served over http(s) — open it via a local server, not file://.

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function placeholder(label, sub, extraClass = "") {
  const ph = el("div", `media placeholder ${extraClass}`.trim());
  const span = el("span", null, label);
  if (sub) span.append(document.createElement("br"), el("small", null, sub));
  ph.append(span);
  return ph;
}

function renderMedia(media, title) {
  if (!media || !media.src) {
    return placeholder(media && media.type === "video" ? "Video" : "GIF / screenshot", title, "ratio-16x9");
  }
  if (media.type === "video") {
    const v = el("video", "media ratio-16x9");
    Object.assign(v, { src: media.src, muted: true, loop: true, autoplay: true, playsInline: true });
    v.setAttribute("aria-label", media.alt || title);
    return v;
  }
  const img = el("img", "media ratio-16x9");
  Object.assign(img, { src: media.src, alt: media.alt || title, loading: "lazy", decoding: "async" });
  return img;
}

function renderCard(p) {
  const card = el("article", "card");
  card.id = `project-${p.id}`;
  card.append(renderMedia(p.media, p.title));

  const body = el("div", "card__body");
  body.append(el("p", "card__genre", p.genre));
  body.append(el("h3", "card__title", p.title));
  body.append(el("p", "card__context", p.context));

  const role = el("p", "card__role");
  role.append(el("strong", null, "Role: "), p.role);
  body.append(role);

  const ul = el("ul", "card__built");
  p.built.forEach((item) => ul.append(el("li", null, item)));
  body.append(ul);

  if (p.links && p.links.length) {
    const buttons = el("div", "buttons");
    p.links.forEach((link, i) => {
      const a = el("a", i === 0 ? "btn btn--primary" : "btn", link.label);
      a.href = link.url;
      if (!link.url.startsWith("#")) {
        a.target = "_blank";
        a.rel = "noopener";
      }
      buttons.append(a);
    });
    body.append(buttons);
  }

  card.append(body);
  return card;
}

function renderPassionGroup(group) {
  const section = el("div", "passion-group");
  const heading = el("h3", "passion-group__title");
  heading.append(el("span", "passion-group__icon", group.icon || ""), group.category);
  section.append(heading);

  const row = el("div", "passion-row");
  group.items.forEach((item) => {
    const tile = el("article", item.placeholder ? "passion is-placeholder" : "passion");
    if (item.image) {
      const img = el("img", "passion__img");
      Object.assign(img, { src: item.image, alt: item.title, loading: "lazy", decoding: "async" });
      tile.append(img);
    } else {
      const initials = item.title.split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
      tile.append(el("div", "passion__img passion__img--empty", item.placeholder ? group.icon || "" : initials));
    }
    tile.append(el("p", "passion__title", item.title));
    if (item.note) tile.append(el("p", "passion__note", item.note));
    row.append(tile);
  });
  section.append(row);
  return section;
}

function renderListening(music) {
  const cur = music.current;
  if (!cur) return;
  document.getElementById("listening-title").textContent = cur.title;
  document.getElementById("listening-artist").textContent = cur.artist;
  if (cur.cover) {
    const img = el("img", "listening__cover");
    Object.assign(img, { src: cur.cover, alt: "" });
    document.getElementById("listening-cover").replaceWith(img);
  }
  if (cur.url) {
    const title = document.getElementById("listening-title");
    const a = el("a", null, cur.title);
    Object.assign(a, { href: cur.url, target: "_blank", rel: "noopener" });
    title.replaceChildren(a);
  }
}

function renderGame(game) {
  const card = el("article", "game");
  const body = el("div", "game__body");
  body.append(el("h3", "game__title", game.title));
  body.append(el("p", "game__date", `Released ${game.released}`));
  const chips = el("ul", "chips");
  game.genres.forEach((g) => chips.append(el("li", null, g)));
  body.append(chips);
  body.append(el("p", "game__text", game.text));
  card.append(body);
  return card;
}

function renderGames(groups) {
  const tabs = document.getElementById("game-tabs");
  const panels = document.getElementById("game-panels");

  const select = (i) => {
    tabs.querySelectorAll("[role=tab]").forEach((t, j) => {
      t.setAttribute("aria-selected", String(i === j));
      t.tabIndex = i === j ? 0 : -1;
    });
    panels.querySelectorAll("[role=tabpanel]").forEach((p, j) => (p.hidden = i !== j));
  };

  groups.forEach((group, i) => {
    const id = group.category.toLowerCase();
    const tab = el("button", "tab", group.category);
    Object.assign(tab, { type: "button", id: `tab-${id}` });
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-controls", `panel-${id}`);
    tab.addEventListener("click", () => select(i));
    tab.addEventListener("keydown", (e) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!step) return;
      const next = (i + step + groups.length) % groups.length;
      select(next);
      tabs.children[next].focus();
    });
    tabs.append(tab);

    const panel = el("div", "games");
    Object.assign(panel, { id: `panel-${id}` });
    panel.setAttribute("role", "tabpanel");
    panel.setAttribute("aria-labelledby", tab.id);
    group.games.forEach((g) => panel.append(renderGame(g)));
    panels.append(panel);
  });
  select(0);
}

// The map library (~150 KB) only loads once the map is about to scroll into view.
function loadAsset(tag, attrs) {
  return new Promise((resolve, reject) => {
    const node = Object.assign(document.createElement(tag), attrs, { onload: resolve, onerror: reject });
    document.head.append(node);
  });
}

const KIND_LABELS = { home: "Home", lived: "Lived", studied: "Studied", worked: "Worked", visited: "Visited" };

// One place as a card: what Leon did there. Shown when its dot on the map is
// picked, or in a list under the map if the map can't load.
function placeCard(p, tag = "div") {
  const card = el(tag, `place-card place-card--${p.kind}`);
  card.append(el("span", "place-card__kind", KIND_LABELS[p.kind] || p.kind));
  card.append(el("strong", "place-card__city", p.city));
  card.append(el("span", "place-card__country", p.country));
  if (p.note) card.append(el("p", "place-card__note", p.note));
  return card;
}

// The map is plain country outlines (data/world.json, from Natural Earth), so it
// needs no map service or key. Countries Leon has been to are lit up.
function renderWorld(places) {
  const countries = new Set(places.map((p) => p.country));
  const stats = document.getElementById("world-stats");
  stats.textContent =
    `${places.length} ${places.length === 1 ? "city" : "cities"} in ${countries.size} ${countries.size === 1 ? "country" : "countries"} so far: places I've lived, studied and worked.`;

  const mapEl = document.getElementById("world-map");
  const showList = () => {
    mapEl.hidden = true;
    const list = document.getElementById("world-list");
    places.forEach((p) => list.append(placeCard(p, "li")));
  };

  const init = () =>
    Promise.all([
      loadAsset("link", { rel: "stylesheet", href: "assets/vendor/leaflet/leaflet.css" }),
      loadAsset("script", { src: "assets/vendor/leaflet/leaflet.js" }),
      fetch("data/world.json").then((res) => res.json()),
    ]).then(([, , world]) => {
      // Phones: one finger scrolls the page until the map is zoomed in.
      const touch = matchMedia("(pointer: coarse)").matches;
      const map = L.map(mapEl, {
        attributionControl: false,
        zoomSnap: 0.5,
        maxZoom: 5.5,
        maxBounds: [[-62, -185], [85, 185]],
        maxBoundsViscosity: 1,
        scrollWheelZoom: false,
        dragging: !touch,
      });

      // Start on the places; never zoom out past the world filling the map's width.
      map.setMinZoom(Math.max(0, Math.ceil(2 * Math.log2(mapEl.clientWidth / 256)) / 2));
      map.fitBounds(places.map((p) => [p.lat, p.lng]), { padding: [60, 60], maxZoom: 4 });
      const home = map.getZoom();

      L.geoJSON(world, {
        style: (f) => ({ className: countries.has(f.properties.name) ? "land land--been" : "land" }),
        interactive: false,
      }).addTo(map);

      // Cards stay clear of the zoom buttons and inside the map, even on phones.
      const cardWidth = Math.min(260, mapEl.clientWidth - 124);
      places.forEach((p) => {
        const marker = L.marker([p.lat, p.lng], {
          icon: L.divIcon({ className: `pin pin--${p.kind}`, html: "<span></span>", iconSize: [30, 30], popupAnchor: [0, -12] }),
          riseOnHover: true,
        })
          .bindTooltip(p.city, { permanent: true, direction: "right", offset: [6, 0], className: "pin-label" })
          .bindPopup(placeCard(p), { className: `place-popup place-popup--${p.kind}`, minWidth: Math.min(200, cardWidth), maxWidth: cardWidth, autoPanPaddingTopLeft: [56, 16], autoPanPaddingBottomRight: [16, 16] })
          .addTo(map);
        const dot = marker.getElement();
        dot.setAttribute("aria-label", `${p.city}, ${p.country}: what I did there`);
        marker.on("popupopen", () => dot.classList.add("is-open"));
        marker.on("popupclose", () => dot.classList.remove("is-open"));
      });

      stats.textContent += " Pick a dot to see what I did there.";

      // City names only once they have room.
      const update = () => {
        mapEl.classList.toggle("world-map--far", map.getZoom() < 3);
        if (touch) map.getZoom() > home ? map.dragging.enable() : map.dragging.disable();
      };
      map.on("zoomend", update);
      update();

      // The mouse wheel zooms only after the map is clicked, so it doesn't
      // catch the page while scrolling past.
      map.on("focus", () => map.scrollWheelZoom.enable());
      map.on("blur", () => map.scrollWheelZoom.disable());
      mapEl.addEventListener("mouseleave", () => map.scrollWheelZoom.disable());
    }).catch((err) => {
      console.error("Could not load the map:", err);
      showList();
    });

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        io.disconnect();
        init();
      }
    }, { rootMargin: "400px 0px" });
    io.observe(mapEl);
  } else {
    init();
  }
}

// Fade sections in as they scroll into view.
const observer = "IntersectionObserver" in window
  ? new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          const t = e.target;
          t.classList.add("is-visible");
          observer.unobserve(t);
          // Drop the reveal classes afterwards so hover transforms work again.
          setTimeout(() => {
            t.classList.remove("reveal", "is-visible");
            t.style.transitionDelay = "";
          }, 900);
        }
      });
    }, { rootMargin: "0px 0px -10% 0px" })
  : null;

function watch(nodes) {
  nodes.forEach((n, i) => {
    n.classList.add("reveal");
    n.style.transitionDelay = `${(i % 3) * 90}ms`; // cards in a row slide in one after another
    observer ? observer.observe(n) : n.classList.add("is-visible");
  });
}

function load(url, target, render) {
  return fetch(url)
    .then((res) => res.json())
    .then((items) => {
      const nodes = items.filter((x) => x.published !== false).map(render);
      target.replaceChildren(...nodes);
      watch(nodes);
    })
    .catch((err) => console.error(`Could not load ${url}:`, err));
}

function getJSON(url) {
  return fetch(url).then((res) => res.json()).catch((err) => console.error(`Could not load ${url}:`, err));
}

getJSON("data/music.json").then((m) => m && renderListening(m));
getJSON("data/games.json").then((g) => g && renderGames(g));
getJSON("data/places.json").then((p) => p && renderWorld(p));
load("data/projects.json", document.getElementById("project-list"), renderCard);
load("data/passions.json", document.getElementById("passion-list"), renderPassionGroup);
watch(document.querySelectorAll(".pillar, .timeline li, .listening__card"));

// Cut-in shapes behind each section heading (styled in styles.css).
document.querySelectorAll(".section").forEach((section) => {
  const cutin = el("div", "cutin");
  cutin.setAttribute("aria-hidden", "true");
  cutin.append(el("i"), el("i"), el("i"));
  section.prepend(cutin);
});

// The section crossing the middle of the screen becomes the focus: its cut-in
// plays, its heading lights up, and the other sections step back.
const targets = [document.querySelector(".stage, .hero"), ...document.querySelectorAll(".section")];

function focusOn(target) {
  targets.forEach((t) => t.classList.toggle("is-active", t === target));
}

if ("IntersectionObserver" in window) {
  document.documentElement.classList.add("js-focus");
  const focusObserver = new IntersectionObserver((entries) => {
    entries.forEach((e) => e.isIntersecting && focusOn(e.target));
  }, { rootMargin: "-45% 0px -50% 0px" });
  targets.forEach((t) => focusObserver.observe(t));
  focusOn(targets[0]);
}

// Phones and portrait screens: the name and roles end just short of the band's
// cyan edge, so the lines step right as the edge runs down the screen. The edge
// is the long side of the cyan band in the stage art (sketch units), which is
// turned with the art on these screens. Near the bottom the edge meets the menu
// ball: on the first screen the name stops short of the ball, and a role that
// would sit behind it moves down past it, with the roles after it. Wide screens
// fan the lines out instead.
const stage = document.querySelector(".stage");
if (stage && "ResizeObserver" in window && "DOMMatrix" in window) {
  const board = stage.querySelector(".stage__board");
  const EDGE = [[-309.4, -1800], [1792.5, 1034]];

  const alignToBand = () => {
    const rays = [...stage.querySelectorAll(".stage__name .ray, .stage__roles .ray")];
    const cs = getComputedStyle(board);
    if (cs.transform === "none") {
      rays.forEach((ray) => {
        ray.style.removeProperty("--mr");
        ray.style.removeProperty("--push");
      });
      return;
    }
    // Sketch point -> position in the stage, with the art's turn applied
    const u = board.offsetWidth / 1920;
    const turn = new DOMMatrix(cs.transform);
    const [ox, oy] = cs.transformOrigin.split(" ").map(parseFloat);
    const place = ([x, y]) => {
      const p = turn.transformPoint(new DOMPoint(x * u - ox, y * u - oy));
      return [board.offsetLeft + ox + p.x, board.offsetTop + oy + p.y];
    };
    const [a, b] = EDGE.map(place);
    const edgeAt = (y) => a[0] + ((y - a[1]) * (b[0] - a[0])) / (b[1] - a[1]);
    const gap = parseFloat(getComputedStyle(stage).getPropertyValue("--band-gap")) || 14;
    const s = stage.getBoundingClientRect();
    // The ball is fixed to the screen; where it sits over the stage on the first screen
    const toggle = document.querySelector(".shards__toggle");
    const ball = toggle && toggle.getBoundingClientRect();
    const ballTop = ball ? ball.top - (s.top + scrollY) - gap : Infinity;
    const ballBottom = ball ? ball.bottom - (s.top + scrollY) + gap : Infinity;

    let pushed = 0; // how far the lines measured so far have been moved down
    let moved = 0; // how far they will be moved now
    const lines = [];
    rays.forEach((ray) => {
      const letters = ray.querySelectorAll(".ray__l");
      if (!letters.length) return;
      const box = ray.getBoundingClientRect();
      pushed += parseFloat(ray.style.getPropertyValue("--push")) || 0;
      const top = box.top - s.top - pushed + moved;
      const right = ray.parentElement.getBoundingClientRect().right - s.left;
      const isName = !!ray.closest(".stage__name");
      // The line's last letter is nearest the edge: keep the top of it clear
      const size = parseFloat(getComputedStyle(letters[letters.length - 1]).fontSize);
      const cap = parseFloat(ray.style.getPropertyValue("--cap")) || 0.7;
      const end = (t) => edgeAt(t + box.height / 2 - (size * cap) / 2) - gap;
      const behindBall = (t) => ball && t < ballBottom && t + box.height > ballTop && Math.min(right, end(t)) > ball.left - s.left - gap;
      let push = 0;
      let stop = end(top);
      if (behindBall(top)) {
        if (isName) stop = ball.left - s.left - gap;
        else {
          push = ballBottom - top;
          moved += push;
          stop = end(top + push);
        }
      }
      lines.push({ ray, push, stop, right, isName });
    });
    // Further down, the edge runs off the screen: those lines keep its slant,
    // moved left together just enough for the lowest one to fit
    [true, false].forEach((isName) => {
      const group = lines.filter((l) => l.isName === isName);
      const over = Math.max(0, ...group.map((l) => l.stop - l.right));
      group.forEach((l) => {
        l.ray.style.setProperty("--push", `${l.push.toFixed(1)}px`);
        l.ray.style.setProperty("--mr", `${(l.right - l.stop + over).toFixed(1)}px`);
      });
    });
  };

  // Runs again whenever the screen changes size or the lines are laid out
  const resize = new ResizeObserver(alignToBand);
  [stage, ...stage.querySelectorAll(".stage__name, .stage__roles")].forEach((n) => resize.observe(n));
}

document.getElementById("year").textContent = new Date().getFullYear();
