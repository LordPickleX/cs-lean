// Rendu d'un exercice généré : énoncé, tableau éventuel, questions à réponse numérique et correction pas à pas.
// Partagé par l'onglet « Formules » et l'entraînement aux statistiques de base.
import { esc } from "../util.js";

const parseNum = (s) => parseFloat(String(s).replace(/\s/g, "").replace(",", "."));

/**
 * @param {HTMLElement} box  conteneur à remplir
 * @param {object} ex        { context, table?, questions: [{ q, answer, unit, tol, decimals, steps }] }
 * @param {string} name      titre de l'exercice
 * @param {object} opts      { onAgain, onClose, tag, scroll }
 */
export function renderExercise(box, ex, name, { onAgain, onClose, tag = "Exercice", scroll = true } = {}) {
  box.innerHTML = `
    <section class="lab exercise reveal">
      <div class="lab-head"><span class="tag">${esc(tag)}</span><h3>${esc(name)}</h3></div>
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
      <div class="lab-controls">${onAgain ? `<button class="btn btn-ghost" data-again>↻ Nouvel énoncé</button>` : ""}${onClose ? `<button class="btn btn-ghost" data-close>Fermer</button>` : ""}</div>
    </section>`;
  box.querySelectorAll("[data-q]").forEach((card) => {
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
  box.querySelector("[data-again]")?.addEventListener("click", onAgain);
  box.querySelector("[data-close]")?.addEventListener("click", onClose);
  if (scroll) box.scrollIntoView({ behavior: "smooth", block: "start" });
}
