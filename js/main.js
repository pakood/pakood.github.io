// Francisco Rodríguez — Estudio creativo. Interacciones sin librerías externas.
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(pointer: fine)").matches;
  const mobile = () => innerWidth <= 900;

  if (new URLSearchParams(location.search).has("revision")) document.body.classList.add("revision");

  // ---------- Transición entre páginas (cortina) ----------
  addEventListener("pageshow", e => { if (e.persisted) root.classList.remove("leaving"); });
  document.addEventListener("click", e => {
    const a = e.target.closest("a[href]");
    if (!a || reduce || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target === "_blank" || a.hasAttribute("download") || a.hasAttribute("data-lb")) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || !url.pathname.endsWith(".html") && !url.pathname.endsWith("/")) return;
    if (url.pathname === location.pathname) return; // anclas de la misma página
    e.preventDefault();
    root.classList.add("leaving");
    setTimeout(() => { location.href = url.href; }, 420);
  });

  // ---------- Texto dividido (letras) ----------
  $$("[data-split]").forEach(el => {
    const txt = el.textContent.trim();
    el.setAttribute("aria-label", txt);
    let i = 0;
    el.innerHTML = txt.split(" ").map(w => `<span class="ln" aria-hidden="true">${[...w].map(c => `<span class="ch" style="--d:${i++}">${c}</span>`).join("")}</span>`).join(" ");
  });
  // ---------- Palabras que se encienden con el scroll ----------
  $$("[data-words]").forEach(el => {
    const txt = el.textContent.trim();
    el.setAttribute("aria-label", txt);
    el.innerHTML = txt.split(/\s+/).map(w => `<span class="w" aria-hidden="true">${w}</span>`).join(" ");
  });

  // ---------- Revelado al entrar en pantalla ----------
  $$(".why article, .stats li, .steps4 li, .ac, .part li, .proc li, .timeline li, .fq, .cl-wall li, .sv").forEach((el, k, all) => {
    el.classList.add("up");
    const sib = [...el.parentElement.children].indexOf(el);
    el.style.setProperty("--d", String(Math.min(sib, 6)));
  });
  $$(".g-frames figure, .filmstrip figure, .m-img:not(.hero)").forEach(el => { if (!el.closest(".browser") && !el.closest(".g-row")) el.classList.add("rv"); });
  const io = "IntersectionObserver" in window && !reduce
    ? new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }), { rootMargin: "0px 0px -10% 0px" })
    : null;
  $$("[data-split], .rv, .up").forEach(el => io ? io.observe(el) : el.classList.add("in"));

  // ---------- Contadores ----------
  const counters = $$("[data-count]");
  if (counters.length && io && !reduce && root.classList.contains("js")) {
    const co = new IntersectionObserver(es => es.forEach(en => {
      if (!en.isIntersecting) return;
      const el = en.target, end = parseFloat(el.dataset.count), dec = (el.dataset.count.split(".")[1] || "").length, suf = el.dataset.suffix || "";
      const t0 = performance.now();
      const step = t => { const p = Math.min(1, Math.max(0, (t - t0) / 1400)), v = end * (1 - Math.pow(1 - p, 3)); el.textContent = v.toFixed(dec) + suf; if (p < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step); co.unobserve(el);
    }), { threshold: .6 });
    counters.forEach(c => co.observe(c));
  }

  // ---------- Navegación: fondo, ocultar al bajar, progreso ----------
  const nav = $(".nav"), bar = $(".progress span");
  let lastY = scrollY;
  const words = $$("[data-words]");
  const par = reduce ? [] : $$("[data-speed]");
  const zooms = reduce ? [] : $$("[data-zoom]");
  const aboutImg = $(".about-photo img");
  const onScroll = () => {
    const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
    if (bar) bar.style.transform = `scaleX(${h > 0 ? y / h : 0})`;
    if (nav) {
      nav.classList.toggle("solid", y > 40);
      const menuOpen = $(".nav-burger")?.getAttribute("aria-expanded") === "true";
      nav.classList.toggle("hide", !menuOpen && y > lastY && y > innerHeight * .9);
    }
    lastY = y;
    words.forEach(el => {
      const r = el.getBoundingClientRect(), ws = el.querySelectorAll(".w");
      const p = Math.min(1, Math.max(0, (innerHeight * .85 - r.top) / (r.height + innerHeight * .35)));
      const n = Math.round(p * ws.length);
      ws.forEach((w, i) => w.classList.toggle("on", i < n || reduce));
    });
    par.forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > innerHeight + 200) return;
      const c = r.top + r.height / 2 - innerHeight / 2;
      el.style.transform = `translate3d(0, ${(c * parseFloat(el.dataset.speed)).toFixed(1)}px, 0)` + (el === aboutImg ? " scale(1.12)" : "");
    });
    zooms.forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const p = Math.min(1, Math.max(0, 1 - r.top / innerHeight));
      el.style.transform = `scale(${(1.12 - p * .12).toFixed(4)})`;
    });
  };
  let ticking = false;
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { onScroll(); ticking = false; }); } }, { passive: true });
  addEventListener("resize", onScroll);
  onScroll();
  if (reduce) words.forEach(el => el.querySelectorAll(".w").forEach(w => w.classList.add("on")));

  // ---------- Menú móvil ----------
  const burger = $(".nav-burger"), menu = $("#menu");
  if (burger && menu) {
    const set = open => { burger.setAttribute("aria-expanded", String(open)); menu.hidden = !open; document.body.style.overflow = open ? "hidden" : ""; };
    burger.addEventListener("click", () => set(burger.getAttribute("aria-expanded") !== "true"));
    $$("a", menu).forEach(a => a.addEventListener("click", () => set(false)));
    document.addEventListener("keydown", e => { if (e.key === "Escape" && !menu.hidden) { set(false); burger.focus(); } });
  }

  // ---------- Código de tiempo (24 fps) ----------
  const tcs = $$("[data-tc]");
  if (tcs.length) {
    const t0 = performance.now(), pad = n => String(n).padStart(2, "0");
    const tick = () => {
      const f = Math.floor((performance.now() - t0) / (1000 / 24));
      const s = Math.floor(f / 24);
      const txt = `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}:${pad(f % 24)}`;
      tcs.forEach(el => { el.textContent = txt; });
      if (!reduce) requestAnimationFrame(tick);
    };
    tick();
  }

  // ---------- Videos ----------
  const reel = $("#heroReel"), soundBtn = $("#soundBtn");
  if (reel && reduce) { reel.removeAttribute("autoplay"); reel.pause(); reel.setAttribute("controls", ""); }
  if (reel && soundBtn) {
    soundBtn.addEventListener("click", () => {
      reel.muted = !reel.muted;
      if (!reel.muted) { reel.currentTime = 0; reel.play(); }
      soundBtn.textContent = reel.muted ? "Sonido off" : "Sonido on";
      soundBtn.setAttribute("aria-pressed", String(!reel.muted));
    });
  }
  document.addEventListener("play", e => { $$("video[controls]").forEach(v => { if (v !== e.target) v.pause(); }); }, true);
  // Videos que se reproducen solos mientras están en pantalla (paneles destacados)
  const autos = $$("video[data-auto]");
  if (autos.length && "IntersectionObserver" in window && !reduce) {
    const vo = new IntersectionObserver(es => es.forEach(en => { const v = en.target; if (en.isIntersecting) { v.preload = "auto"; v.play().catch(() => {}); } else v.pause(); }), { threshold: .35 });
    autos.forEach(v => vo.observe(v));
  }
  // Vista previa al pasar el cursor (reels y archivo) o al tocar en pantallas táctiles
  const hoverPlay = (host, v) => {
    const start = () => { if (v.dataset.src && !v.src) v.src = v.dataset.src; v.play().then(() => v.classList.add("on")).catch(() => {}); };
    const stop = () => { v.pause(); v.classList.remove("on"); };
    host.addEventListener("mouseenter", start); host.addEventListener("mouseleave", stop);
    host.addEventListener("focus", start); host.addEventListener("blur", stop);
  };
  if (!reduce) {
    $$(".reel").forEach(a => { const v = $("video", a); if (v) hoverPlay(a, v); });
    $$(".ac > a").forEach(a => { const v = $("video", a); if (v) hoverPlay(a, v); });
    if (!fine && "IntersectionObserver" in window) {
      const to = new IntersectionObserver(es => es.forEach(en => { const v = en.target; if (en.intersectionRatio > .7) v.play().catch(() => {}); else v.pause(); }), { threshold: [0, .7] });
      $$(".reel video").forEach(v => to.observe(v));
    }
  }

  // ---------- Carrusel de reels ----------
  const reels = $(".reels");
  if (reels) {
    const by = d => reels.scrollBy({ left: d * (reels.querySelector("li")?.offsetWidth + 16 || 300) * 2, behavior: reduce ? "auto" : "smooth" });
    $(".rc-prev")?.addEventListener("click", () => by(-1));
    $(".rc-next")?.addEventListener("click", () => by(1));
    reels.addEventListener("keydown", e => { if (e.key === "ArrowRight") by(1); if (e.key === "ArrowLeft") by(-1); });
  }

  // ---------- Servicios (acordeón) ----------
  const svs = $$(".sv");
  svs.forEach(sv => {
    const btn = $(".sv-head", sv), body = $(".sv-body", sv);
    btn.addEventListener("click", () => {
      const open = btn.getAttribute("aria-expanded") !== "true";
      svs.forEach(o => { $(".sv-head", o).setAttribute("aria-expanded", "false"); $(".sv-body", o).hidden = true; $("video", o)?.pause(); });
      btn.setAttribute("aria-expanded", String(open)); body.hidden = !open;
      const v = $("video", body); if (open && v && !reduce) v.play().catch(() => {});
    });
    if (fine && !reduce) btn.addEventListener("mouseenter", () => { if (btn.getAttribute("aria-expanded") !== "true") btn.click(); });
  });
  if (svs[0] && !reduce && "IntersectionObserver" in window) {
    const so = new IntersectionObserver(es => es.forEach(en => { const v = $(".sv-head[aria-expanded=true] + .sv-body video"); if (v) en.isIntersecting ? v.play().catch(() => {}) : v.pause(); }));
    so.observe($(".sv-list"));
  }

  // ---------- Filtros del archivo ----------
  const filters = $(".filters"), cards = $$(".ac"), count = $("#archN");
  if (filters) {
    filters.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      $$("button", filters).forEach(x => x.setAttribute("aria-pressed", String(x === b)));
      const f = b.dataset.f;
      const show = c => f === "all" || c.dataset.f.split(" ").includes(f);
      let n = 0;
      cards.forEach(c => { if (!show(c)) c.classList.add("out"); });
      setTimeout(() => {
        cards.forEach(c => {
          const s = show(c); c.hidden = !s;
          if (s) { n++; c.classList.add("out", "in"); requestAnimationFrame(() => requestAnimationFrame(() => c.classList.remove("out"))); }
        });
        if (count) count.textContent = n;
      }, reduce ? 0 : 280);
    });
  }

  // ---------- Clientes: vista previa que sigue al cursor ----------
  const peek = $(".cl-peek"), peekImg = $(".cl-peek img");
  if (peek && fine && !reduce) {
    let px = 0, py = 0, cx = 0, cy = 0, run = false;
    const loop = () => { cx += (px - cx) * .15; cy += (py - cy) * .15; peek.style.transform = `translate3d(${cx + 24}px, ${cy - 150}px, 0) scale(${peek.classList.contains("on") ? 1 : .85})`; if (run) requestAnimationFrame(loop); };
    $$(".cl-wall a[data-img]").forEach(a => {
      a.addEventListener("mouseenter", () => { peekImg.src = a.getAttribute("data-img"); peek.classList.add("on"); if (!run) { run = true; loop(); } });
      a.addEventListener("mouseleave", () => { peek.classList.remove("on"); setTimeout(() => { if (!peek.classList.contains("on")) run = false; }, 400); });
      a.addEventListener("mousemove", e => { px = e.clientX; py = e.clientY; });
    });
  }

  // ---------- Cursor con etiqueta ----------
  const cur = $(".cursor");
  if (cur && fine && !reduce) {
    let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y;
    const label = $("span", cur);
    addEventListener("mousemove", e => { x = e.clientX; y = e.clientY; }, { passive: true });
    const loop = () => { cx += (x - cx) * .2; cy += (y - cy) * .2; cur.style.left = cx + "px"; cur.style.top = cy + "px"; requestAnimationFrame(loop); };
    loop();
    document.addEventListener("mouseover", e => {
      const t = e.target.closest("[data-cursor]");
      cur.classList.toggle("on", !!t);
      if (t) label.textContent = t.dataset.cursor;
    });
  }

  // ---------- Formulario → WhatsApp o correo ----------
  const form = $("#ctForm"), note = $("#formNote");
  if (form) {
    const compose = () => {
      const d = new FormData(form);
      const nombre = (d.get("nombre") || "").trim(), msg = (d.get("mensaje") || "").trim(), marca = (d.get("marca") || "").trim();
      let ok = true;
      [["nombre", nombre], ["mensaje", msg]].forEach(([k, v]) => { const f = form.elements[k].closest(".fld"); f.classList.toggle("err", !v); if (!v) ok = false; });
      if (!ok) { note.textContent = "Completa tu nombre y cuéntame un poco del proyecto."; note.classList.add("bad"); form.querySelector(".err input, .err textarea").focus(); return null; }
      note.classList.remove("bad");
      const tipos = d.getAll("tipo");
      return `Hola Francisco, soy ${nombre}${marca ? ` (${marca})` : ""}.\n${tipos.length ? `Me interesa: ${tipos.join(", ")}.\n` : ""}\n${msg}`;
    };
    form.addEventListener("submit", e => {
      e.preventDefault();
      const t = compose(); if (!t) return;
      window.open(`https://wa.me/${form.dataset.wa}?text=${encodeURIComponent(t)}`, "_blank", "noopener");
      note.textContent = "Se abrió WhatsApp con tu mensaje. Si no se abrió, escríbeme al botón de WhatsApp.";
    });
    $("[data-send=mail]", form)?.addEventListener("click", () => {
      const t = compose(); if (!t) return;
      location.href = `mailto:${form.dataset.mail}?subject=${encodeURIComponent("Proyecto — cotización")}&body=${encodeURIComponent(t)}`;
    });
  }

  // ---------- Visor de imágenes ----------
  const lb = $("#lightbox"), lbImg = $("#lbImg"), lbCount = $("#lbCount");
  const all = $$("a[data-lb]");
  let links = all, idx = 0, lastFocus = null;
  const show = i => {
    idx = (i + links.length) % links.length;
    lbImg.src = links[idx].href;
    lbImg.alt = links[idx].querySelector("img")?.alt || "";
    if (lbCount) lbCount.textContent = `${String(idx + 1).padStart(2, "0")} / ${String(links.length).padStart(2, "0")}`;
  };
  const open = i => { lastFocus = document.activeElement; show(i); lb.hidden = false; document.body.style.overflow = "hidden"; $("#lbClose").focus(); };
  const close = () => { lb.hidden = true; document.body.style.overflow = ""; lbImg.removeAttribute("src"); lastFocus?.focus(); };
  // Cada grupo (data-lb="manual", etc.) se recorre por separado
  all.forEach(a => a.addEventListener("click", e => {
    e.preventDefault();
    const g = a.dataset.lb || "";
    links = all.filter(x => (x.dataset.lb || "") === g);
    open(links.indexOf(a));
  }));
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
      if (e.key === "Tab") { const f = $$("button", lb); const k = f.indexOf(document.activeElement); e.preventDefault(); f[(k + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); }
    });
  }

  // Enlace profundo a una sección cuando la página ya cargó del todo (?to=archivo)
  const to = new URLSearchParams(location.search).get("to");
  if (to) addEventListener("load", () => setTimeout(() => document.getElementById(to)?.scrollIntoView(), 300));

  // Revelado inmediato del título del hero (ya está en pantalla)
  requestAnimationFrame(() => $$(".hero [data-split], .cv [data-split]").forEach(el => el.classList.add("in")));
})();
