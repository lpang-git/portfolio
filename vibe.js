// Record player on the homepage ("Record player" in styles.css). Hovering or
// focusing the vinyl brings out the cloud with the song; the cloud links to
// YouTube Music, and while the pointer is on it a small YouTube Music icon
// follows above the pointer. A tap on the vinyl shows or hides the cloud, a
// tap anywhere else or Escape hides it. The vinyl stops turning off screen.
(() => {
  const vibe = document.querySelector(".vibe");
  if (!vibe) return;
  const disc = vibe.querySelector(".vibe__disc");
  const cloud = vibe.querySelector(".vibe__cloud");
  const icon = vibe.querySelector(".vibe__yt");
  const LINGER = 350; // ms the cloud waits for the pointer to cross from the vinyl
  let timer = 0;
  let byMouse = false; // the vinyl was last pressed with a mouse

  const isOn = () => vibe.classList.contains("is-on");
  const set = (on) => {
    clearTimeout(timer);
    vibe.classList.toggle("is-on", on);
    disc.setAttribute("aria-expanded", String(on));
  };
  const hideSoon = () => {
    clearTimeout(timer);
    timer = setTimeout(() => set(false), LINGER);
  };
  const mouse = (e) => e.pointerType === "mouse";

  for (const el of [disc, cloud]) {
    el.addEventListener("pointerenter", (e) => { if (mouse(e)) set(true); });
    el.addEventListener("pointerleave", (e) => { if (mouse(e)) hideSoon(); });
  }
  cloud.addEventListener("pointermove", (e) => {
    if (!mouse(e)) return;
    icon.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
    icon.classList.add("is-near");
  });
  cloud.addEventListener("pointerleave", () => icon.classList.remove("is-near"));

  disc.addEventListener("pointerdown", (e) => { byMouse = mouse(e); });
  disc.addEventListener("click", () => {
    set(byMouse || !isOn());
    byMouse = false;
  });
  vibe.addEventListener("focusin", (e) => { if (e.target.matches(":focus-visible")) set(true); });
  vibe.addEventListener("focusout", (e) => { if (!vibe.contains(e.relatedTarget)) hideSoon(); });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || !isOn()) return;
    if (cloud.contains(document.activeElement)) disc.focus();
    set(false);
  });
  document.addEventListener("pointerdown", (e) => {
    if (!mouse(e) && isOn() && !disc.contains(e.target) && !cloud.contains(e.target)) set(false);
  });

  new IntersectionObserver(([entry]) => {
    vibe.classList.toggle("is-away", !entry.isIntersecting);
  }).observe(vibe);
})();
