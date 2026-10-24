// Renders project cards from data/projects.json.
// Note: fetch() needs the site to be served over http(s) — open it via a local server, not file://.

const list = document.getElementById("project-list");

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function renderMedia(media, title) {
  if (!media || !media.src) {
    const ph = el("div", "media placeholder ratio-16x9");
    ph.innerHTML = `<span>${media && media.type === "video" ? "Video" : "GIF / screenshot"}<br><small>${title}</small></span>`;
    return ph;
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

fetch("data/projects.json")
  .then((res) => res.json())
  .then((projects) => {
    list.replaceChildren(...projects.filter((p) => p.published !== false).map(renderCard));
  })
  .catch((err) => {
    console.error("Could not load projects:", err);
  });

document.getElementById("year").textContent = new Date().getFullYear();
