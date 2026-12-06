// Onglet « Formules » : fiches + exercices générés (avec données pièges).
import { formulas, formulaThemes, generate } from "../data/formulas.js";
import { esc } from "../util.js";

const parseNum = (s) => parseFloat(String(s).replace(/\s/g, "").replace(",", "."));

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
    const ex = generate(exId);
    exBox.innerHTML = `
      <section class="lab exercise reveal">
        <div class="lab-head"><span class="tag">Exercice</span><h3>${esc(name)}</h3></div>
        <div class="context">${ex.context}</div>
        ${ex.table ? `<div class="table-wrap"><table class="data"><thead><tr>${ex.table.head.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead>
          <tbody>${ex.table.rows.map((r) => `<tr>${r.map((c, i) => `<td class="${i ? "num" : ""}">${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>` : ""}
        ${ex.questions.map((q, i) => `
          <div class="card" data-q="${i}" style="padding:16px 18px">
            <div style="font-weight:600;margin-bottom:8px">${i + 1}. ${esc(q.q)}</div>
            <div class="answer-row">
              <input type="text" inputmode="decimal" placeholder="Ta réponse" aria-label="Réponse ${i + 1}">
              <span class="muted">${esc(q.unit)}</span>
              <button class="btn btn-primary btn-sm" data-check>Vérifier</button>
              <button class="btn btn-ghost btn-sm" data-show>Voir la correction</button>
              <span data-res></span>
            </div>
            <div data-steps></div>
          </div>`).join("")}
        <div class="lab-controls"><button class="btn btn-ghost" data-again>↻ Nouvel énoncé</button><button class="btn btn-ghost" data-close>Fermer</button></div>
      </section>`;
    exBox.querySelectorAll("[data-q]").forEach((card) => {
      const q = ex.questions[+card.dataset.q];
      const input = card.querySelector("input");
      const res = card.querySelector("[data-res]");
      const show = () => {
        card.querySelector("[data-steps]").innerHTML = `<ol class="steps reveal" style="margin-top:10px">${q.steps.map((s) => `<li>${s}</li>`).join("")}</ol>`;
      };
      const check = () => {
        const v = parseNum(input.value);
        if (Number.isNaN(v)) { res.innerHTML = `<span class="muted">Entre un nombre.</span>`; return; }
        const ok = q.tol === 0 ? Math.round(v) === Math.round(q.answer) : Math.abs(v - q.answer) <= Math.max(Math.abs(q.answer) * q.tol, 10 ** -q.decimals / 2);
        res.innerHTML = ok ? `<span class="result-ok pop">✓ Juste</span>` : `<span class="result-ko pop">✗ Attendu : ${Number(q.answer).toLocaleString("fr-FR", { maximumFractionDigits: q.decimals })} ${esc(q.unit)}</span>`;
        show();
      };
      card.querySelector("[data-check]").addEventListener("click", check);
      input.addEventListener("keydown", (e) => { if (e.key === "Enter") check(); });
      card.querySelector("[data-show]").addEventListener("click", show);
    });
    exBox.querySelector("[data-again]").addEventListener("click", () => openExercise(exId, name));
    exBox.querySelector("[data-close]").addEventListener("click", () => (exBox.innerHTML = ""));
    exBox.scrollIntoView({ behavior: "smooth", block: "start" });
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
