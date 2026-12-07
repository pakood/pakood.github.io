// Portafolio — Francisco Rodríguez Quiñónez
const $ = (s, el = document) => el.querySelector(s);

// ---------- Videos ----------
const videoGrid = $("#videoGrid");
(window.VIDEOS || []).filter(v => v.slug !== "showreel").forEach(v => {
  const card = document.createElement("div");
  card.className = "vcard reveal " + (v.vertical ? "v" : "h");
  card.innerHTML = `<video src="${v.src}" poster="${v.poster}" controls preload="none" playsinline></video><p>${v.title}</p>`;
  videoGrid.appendChild(card);
});

const reel = $("#heroReel"), soundBtn = $("#soundBtn");
soundBtn.addEventListener("click", () => {
  reel.muted = !reel.muted;
  if (!reel.muted) { reel.currentTime = 0; reel.play(); }
  soundBtn.textContent = reel.muted ? "🔇 Sonido" : "🔊 Sonido";
});

// ---------- Proyectos ----------
const grid = $("#grid");
const projects = window.PROJECTS || [];
function renderGrid(filter = "all") {
  grid.innerHTML = "";
  if (filter === "all" || filter === "fitness" || filter === "foto") {
    const c = document.createElement("a");
    c.className = "card case-link reveal"; c.href = "#armando";
    c.innerHTML = `<img src="assets/img/armando/02_t.jpg" alt="Armando Félix — IFBB Pro" loading="lazy">
      <span class="count">Caso de estudio</span>
      <div class="info"><span>Fotografía y video · Preparación de competencia</span><h3>Armando Félix — IFBB Pro</h3></div>`;
    grid.appendChild(c);
  }
  projects.filter(p => filter === "all" || p.cat === filter).forEach(p => {
    const c = document.createElement("article");
    c.className = "card reveal";
    c.innerHTML = `<img src="${p.items[0].thumb.replace(/\d+_t\.jpg$/, 'cover.jpg')}" alt="${p.title}" loading="lazy">
      <span class="count">${p.items.length} piezas</span>
      <div class="info"><span>${p.client}</span><h3>${p.title}</h3></div>`;
    c.addEventListener("click", () => openProject(p));
    grid.appendChild(c);
  });
  observe();
}
$("#filters").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  document.querySelectorAll("#filters button").forEach(x => x.classList.toggle("on", x === b));
  renderGrid(b.dataset.f);
});

// ---------- Visor ----------
const modal = $("#modal"), lb = $("#lightbox"), lbImg = $("#lbImg");
let current = null, idx = 0;
function openProject(p) {
  current = p;
  $("#mClient").textContent = p.client;
  $("#mTitle").textContent = p.title;
  $("#mText").textContent = p.text;
  $("#mTags").innerHTML = p.tags.map(t => `<span>${t}</span>`).join("");
  $("#mGallery").innerHTML = p.items.map((it, i) =>
    `<img src="${it.thumb}" data-i="${i}" width="${it.w}" height="${it.h}" alt="${p.title} ${i + 1}" loading="lazy">`).join("");
  modal.classList.add("open"); modal.scrollTop = 0;
  document.body.style.overflow = "hidden";
}
function closeModal() { modal.classList.remove("open"); document.body.style.overflow = ""; }
$("#closeModal").addEventListener("click", closeModal);
modal.addEventListener("click", e => { if (e.target === modal) closeModal(); });
$("#mGallery").addEventListener("click", e => { const i = e.target.dataset.i; if (i !== undefined) showLb(+i); });
function showLb(i) { idx = (i + current.items.length) % current.items.length; lbImg.src = current.items[idx].src; lb.classList.add("open"); }
$("#lbPrev").addEventListener("click", e => { e.stopPropagation(); showLb(idx - 1); });
$("#lbNext").addEventListener("click", e => { e.stopPropagation(); showLb(idx + 1); });
lb.addEventListener("click", () => lb.classList.remove("open"));
document.addEventListener("keydown", e => {
  if (lb.classList.contains("open")) {
    if (e.key === "ArrowLeft") showLb(idx - 1);
    if (e.key === "ArrowRight") showLb(idx + 1);
    if (e.key === "Escape") lb.classList.remove("open");
  } else if (e.key === "Escape") closeModal();
});

// ---------- Caso de estudio: Armando Félix ----------
const aItems = window.ARMANDO || [];
const aGal = $("#armandoGallery");
if (aGal) {
  aItems.forEach((it, i) => {
    const img = document.createElement("img");
    img.src = it.thumb; img.loading = "lazy"; img.className = "reveal";
    img.alt = `Armando Félix — fotografía ${i + 1}`;
    img.addEventListener("click", () => { current = { items: aItems }; showLb(i); });
    aGal.appendChild(img);
  });
  $("#armando .case-hero-img img").style.cursor = "zoom-in";
  $("#armando .case-hero-img img").addEventListener("click", () => { current = { items: aItems }; showLb(0); });
}

// ---------- Animación al hacer scroll ----------
const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }), { threshold: .12 });
function observe() { document.querySelectorAll(".reveal:not(.in)").forEach(el => io.observe(el)); }

renderGrid();
