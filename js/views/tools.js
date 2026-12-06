// Onglet « Outils » : tous les outils du cours, leur place dans la Maison du Lean et leurs principes.
import { tools, zones, principles } from "../data/tools.js";
import { findModule } from "../data/course.js";
import { houseSVG, bindHouse } from "../house.js";
import { esc } from "../util.js";

export function renderTools(app, params) {
  let zone = params.get("z") || null;
  let principle = null;
  let query = "";
  const openId = params.get("t");
  if (openId && !zone) zone = null;

  app.innerHTML = `
    <span class="eyebrow">Boîte à outils</span>
    <h1>Les outils du Lean</h1>
    <p class="muted" style="max-width:46em">${tools.length} outils et méthodes vus en formation. Pour chacun : sa place dans la Maison du Lean,
    les principes du Lean auxquels il se rattache, et son fonctionnement en bref.</p>
    <div class="tools-layout">
      <aside class="tools-side">
        <div class="card" style="padding:14px" data-house></div>
        <p class="muted" style="font-size:.82rem;text-align:center;margin:8px 0 16px">Clique sur une zone de la maison pour filtrer.</p>
        <div class="card info" style="padding:16px">
          <span class="eyebrow" style="margin-bottom:8px">Les 5 principes du Lean</span>
          <div class="grid" style="gap:6px" data-principles></div>
        </div>
      </aside>
      <div>
        <input class="search" type="search" placeholder="Rechercher un outil : kanban, A3, SMED…" aria-label="Rechercher un outil">
        <div class="lab-controls" data-active-filters></div>
        <div class="tool-list" data-list></div>
      </div>
    </div>`;

  const houseBox = app.querySelector("[data-house]");
  const list = app.querySelector("[data-list]");

  function drawHouse() {
    houseBox.innerHTML = houseSVG({ highlight: zone });
    bindHouse(houseBox, {
      onZone: (z) => { zone = zone === z ? null : z; draw(); },
      onTool: (id) => { zone = tools.find((t) => t.id === id)?.zone || null; draw(id); },
    });
  }

  function drawPrinciples() {
    app.querySelector("[data-principles]").innerHTML = principles.map((p) => `
      <button class="filter-chip" data-p="${p.n}" aria-pressed="${principle === p.n}" style="justify-content:flex-start;text-align:left">
        <span class="mono" style="font-weight:600">${p.n}</span> ${esc(p.t)}</button>`).join("");
    app.querySelectorAll("[data-p]").forEach((b) => b.addEventListener("click", () => {
      principle = principle === +b.dataset.p ? null : +b.dataset.p;
      draw();
    }));
  }

  function draw(openTool) {
    drawHouse(); drawPrinciples();
    const n = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
    const items = tools.filter((t) => (!zone || t.zone === zone) && (!principle || t.p.includes(principle)) && (!query || n(t.name + t.what + t.how).includes(n(query))));
    const af = app.querySelector("[data-active-filters]");
    af.innerHTML = [
      zone ? `<button class="chip va" data-clear="z">${esc(zones[zone].label)} ✕</button>` : "",
      principle ? `<button class="chip va" data-clear="p">Principe ${principle} ✕</button>` : "",
      `<span class="muted" style="font-size:.9rem">${items.length} outil${items.length > 1 ? "s" : ""}</span>`,
    ].join("");
    af.querySelectorAll("[data-clear]").forEach((b) => b.addEventListener("click", () => { if (b.dataset.clear === "z") zone = null; else principle = null; draw(); }));

    if (zone === "toit") {
      list.innerHTML = `<div class="card info"><h3>Le toit : la performance attendue</h3><p style="margin:0">Qualité, coût, délai, mais aussi sécurité et environnement :
        c'est ce que la maison doit délivrer au client. Les piliers (juste-à-temps et jidoka), le cœur et les bases (heijunka, kaizen, standardisation)
        sont les moyens d'y parvenir.</p></div>`;
      return;
    }
    list.innerHTML = items.map((t) => {
      const m = findModule(t.m);
      const link = m?.status === "available" ? `<a class="btn btn-ghost btn-sm" href="#/module/${m.id}">Ouvrir le module « ${esc(m.title)} » →</a>` : "";
      return `
        <details class="tool" id="tool-${t.id}" ${t.id === openTool ? "open" : ""}>
          <summary>
            <span class="zone-dot" style="background:${zones[t.zone].color}" title="${esc(zones[t.zone].label)}"></span>
            <h3>${esc(t.name)}</h3>
            <span class="chip">${esc(zones[t.zone].short)}</span>
            <span class="principles" aria-label="Principes ${t.p.join(", ")}">${[1, 2, 3, 4, 5].map((k) => `<span class="${t.p.includes(k) ? "on" : ""}">${k}</span>`).join("")}</span>
          </summary>
          <div class="body">
            <p style="margin:0">${esc(t.what)}</p>
            <dl>
              <dt>Fonctionnement</dt><dd>${esc(t.how)}</dd>
              <dt>Dans la maison</dt><dd>${esc(zones[t.zone].label)}</dd>
              <dt>Principes</dt><dd>${t.p.map((k) => `${k}. ${esc(principles[k - 1].t)}`).join(" · ")}</dd>
              <dt>Dans le cours</dt><dd>${t.day === "J1" ? "Jour 1" : t.day === "J2" ? "Jour 2" : "Jour 3"}${m ? ` · ${esc(m.title)}` : ""}</dd>
            </dl>
            ${link ? `<div style="margin-top:12px">${link}</div>` : ""}
          </div>
        </details>`;
    }).join("") || `<p class="muted">Aucun outil ne correspond.</p>`;
    if (openTool) document.getElementById(`tool-${openTool}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  app.querySelector(".search").addEventListener("input", (e) => { query = e.target.value; draw(); });
  draw(openId);
}
