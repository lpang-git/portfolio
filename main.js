// Renders project cards from data/projects.json and passions from data/passions.json.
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
      tile.append(el("div", "passion__img passion__img--empty", group.icon || ""));
    }
    tile.append(el("p", "passion__title", item.title));
    if (item.note) tile.append(el("p", "passion__note", item.note));
    row.append(tile);
  });
  section.append(row);
  return section;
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
          setTimeout(() => t.classList.remove("reveal", "is-visible"), 700);
        }
      });
    }, { rootMargin: "0px 0px -10% 0px" })
  : null;

function watch(nodes) {
  nodes.forEach((n) => {
    n.classList.add("reveal");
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

load("data/projects.json", document.getElementById("project-list"), renderCard);
load("data/passions.json", document.getElementById("passion-list"), renderPassionGroup);
watch(document.querySelectorAll(".section > h2, .pillar, .case__step, .timeline li"));

document.getElementById("year").textContent = new Date().getFullYear();
