// Portafolio — Francisco Rodríguez Quiñónez
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  // Modo revisión: muestra los datos pendientes (?revision)
  if (new URLSearchParams(location.search).has("revision")) document.body.classList.add("revision");

  // Sonido del showreel
  const reel = $("#heroReel"), soundBtn = $("#soundBtn");
  if (reel && soundBtn) {
    soundBtn.addEventListener("click", () => {
      reel.muted = !reel.muted;
      if (!reel.muted) { reel.currentTime = 0; reel.play(); }
      soundBtn.textContent = reel.muted ? "Activar sonido" : "Silenciar";
      soundBtn.setAttribute("aria-pressed", String(!reel.muted));
    });
  }

  // Un solo video sonando a la vez
  document.addEventListener("play", e => {
    $$("video").forEach(v => { if (v !== e.target && v !== reel) v.pause(); });
  }, true);

  // Filtros del índice
  const filters = $(".filters");
  if (filters) {
    filters.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      $$("button", filters).forEach(x => x.setAttribute("aria-pressed", String(x === b)));
      const f = b.dataset.f;
      $$("#rows li").forEach(li => { li.hidden = !(f === "all" || li.dataset.cats.split(" ").includes(f)); });
    });
  }

  // Visor de imágenes
  const lb = $("#lightbox"), lbImg = $("#lbImg");
  const links = $$("a[data-lb]");
  let idx = 0, lastFocus = null;
  const show = i => {
    idx = (i + links.length) % links.length;
    lbImg.src = links[idx].href;
    lbImg.alt = links[idx].querySelector("img")?.alt || "";
  };
  const open = i => { lastFocus = document.activeElement; show(i); lb.hidden = false; document.body.style.overflow = "hidden"; $("#lbClose").focus(); };
  const close = () => { lb.hidden = true; document.body.style.overflow = ""; lbImg.removeAttribute("src"); lastFocus?.focus(); };
  links.forEach((a, i) => a.addEventListener("click", e => { e.preventDefault(); open(i); }));
  if (lb) {
    $("#lbClose").addEventListener("click", close);
    $("#lbPrev").addEventListener("click", e => { e.stopPropagation(); show(idx - 1); });
    $("#lbNext").addEventListener("click", e => { e.stopPropagation(); show(idx + 1); });
    lb.addEventListener("click", e => { if (e.target === lb) close(); });
    document.addEventListener("keydown", e => {
      if (lb.hidden) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") show(idx - 1);
      if (e.key === "ArrowRight") show(idx + 1);
    });
  }

  // Entrada sutil de los casos destacados
  if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }), { rootMargin: "0px 0px -8% 0px" });
    $$(".feat, .c-gal figure").forEach(el => { el.classList.add("fade"); io.observe(el); });
    $$(".rv").forEach(el => io.observe(el));
  } else {
    $$(".rv").forEach(el => el.classList.add("in"));
  }
})();
