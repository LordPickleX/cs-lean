// Onglet « Formules » : fiches + exercices générés (avec données pièges).
import { formulas, formulaThemes, generate } from "../data/formulas.js";
import { esc } from "../util.js";
import { renderExercise } from "../labs/exercise.js";

export function renderFormulas(app, params) {
  const active = new Set(formulaThemes.map((t) => t.id));
  app.innerHTML = `
    <span class="eyebrow">Formules et métriques</span>
    <h1>Les formules du cours</h1>
    <p class="muted" style="max-width:46em">Toutes les métriques à connaître, avec un exemple et le piège classique.
    Chaque fiche propose un <strong>exercice généré au hasard</strong> : attention, les énoncés contiennent des données inutiles.</p>
    <div class="lab-controls">
      <div class="filters" data-filters>
        ${formulaThemes.map((t) => `<button class="filter-chip" data-t="${t.id}" aria-pressed="true">${esc(t.label)}</button>`).join("")}
      </div>
    </div>
    <div class="lab-controls"><button class="btn btn-primary" data-random>🎲 Exercice au hasard dans ces thèmes</button></div>
    <div data-exercise></div>
    <div class="grid grid-2" data-list style="margin-top:12px"></div>`;

  const list = app.querySelector("[data-list]");
  const exBox = app.querySelector("[data-exercise]");

  function drawList() {
    list.innerHTML = formulas.filter((x) => active.has(x.theme)).map((x) => `
      <article class="card formula-card" id="f-${x.id}">
        <div style="display:flex;justify-content:space-between;gap:8px;align-items:center;flex-wrap:wrap">
          <h3 style="margin:0">${esc(x.name)}</h3><span class="chip">${esc(formulaThemes.find((t) => t.id === x.theme).label)}</span>
        </div>
        <div class="formula">${esc(x.formula)}</div>
        <div class="vars">${esc(x.vars)}</div>
        <div style="font-size:.9rem"><strong>Exemple :</strong> ${esc(x.example)}</div>
        <div class="trap"><strong>Attention :</strong> ${esc(x.trap)}</div>
        <div><button class="btn btn-ghost btn-sm" data-ex="${x.ex}" data-name="${esc(x.name)}">✎ M'entraîner sur cette formule</button></div>
      </article>`).join("");
    list.querySelectorAll("[data-ex]").forEach((b) => b.addEventListener("click", () => openExercise(b.dataset.ex, b.dataset.name)));
  }

  function openExercise(exId, name) {
    renderExercise(exBox, generate(exId), name, {
      onAgain: () => openExercise(exId, name),
      onClose: () => (exBox.innerHTML = ""),
    });
  }

  app.querySelectorAll("[data-t]").forEach((b) => b.addEventListener("click", () => {
    const t = b.dataset.t;
    active.has(t) ? active.delete(t) : active.add(t);
    b.setAttribute("aria-pressed", active.has(t));
    drawList();
  }));
  app.querySelector("[data-random]").addEventListener("click", () => {
    const pool = formulas.filter((x) => active.has(x.theme));
    if (!pool.length) return;
    const x = pool[Math.floor(Math.random() * pool.length)];
    openExercise(x.ex, x.name);
  });
  drawList();
  if (params.get("ex")) {
    const x = formulas.find((y) => y.ex === params.get("ex"));
    if (x) openExercise(x.ex, x.name);
  }
}
