// Floating shard menu (bottom right) on every page. Lists the site's pages,
// not the sections of the homepage. Styles: "Shard menu" in styles.css.

const PAGES = [
  { href: "index.html", label: "Home" },
  { href: "music.html", label: "Music" },
  { href: "manifest.html", label: "Manifest" },
];

(function buildShardMenu() {
  const file = location.pathname.split("/").pop() || "index.html";

  const root = document.createElement("div");
  root.className = "shards";

  const scrim = document.createElement("div");
  scrim.className = "shards__scrim";

  const toggle = document.createElement("button");
  toggle.className = "shards__toggle";
  toggle.type = "button";
  toggle.setAttribute("aria-expanded", "false");
  toggle.setAttribute("aria-controls", "shards-nav");
  toggle.innerHTML = "<span>Menu</span>";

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
  for (let i = 0; i < 6; i++) {
    const spark = document.createElement("i");
    spark.className = "spark";
    spark.setAttribute("aria-hidden", "true");
    nav.append(spark);
  }

  root.append(scrim, toggle, nav);
  document.body.append(root);

  const shards = [...nav.querySelectorAll(".shard")];
  const setOpen = (open) => {
    root.classList.toggle("is-open", open);
    document.body.classList.toggle("shards-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.firstElementChild.textContent = open ? "Close" : "Menu";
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
