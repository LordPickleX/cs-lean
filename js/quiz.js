// Composant question à choix multiples (format de l'examen).
import { esc, shuffle } from "./util.js";

/**
 * Crée une carte question.
 * opts.immediate : affiche la correction après « Valider ».
 * opts.onAnswer(correct, selected) : rappel après validation.
 * Retourne { el, isCorrect(), selected(), reveal(), answered }.
 */
export function questionCard(q, { index, total, immediate = true, onAnswer, shuffleOptions = true } = {}) {
  const order = shuffleOptions ? shuffle(q.o.map((_, i) => i)) : q.o.map((_, i) => i);
  const selected = new Set();
  let answered = false;

  const el = document.createElement("article");
  el.className = "card q-card";
  el.innerHTML = `
    <div class="q-head">
      <span class="chip">${index != null ? `Question ${index + 1}${total ? ` / ${total}` : ""}` : "Question"}</span>
      <span class="chip ${q.a.length > 1 ? "amber" : ""}">${q.a.length} réponse${q.a.length > 1 ? "s" : ""} attendue${q.a.length > 1 ? "s" : ""}</span>
    </div>
    <div class="q-text">${esc(q.q)}</div>
    <div class="q-hint">Coche toutes les bonnes réponses : 1 point seulement si tout est juste.</div>
    <div class="options" role="group" aria-label="Réponses">
      ${order.map((i, k) => `
        <button type="button" class="option" role="checkbox" aria-checked="false" data-i="${i}">
          <span class="box" aria-hidden="true"></span><span>${String.fromCharCode(65 + k)}. ${esc(q.o[i])}</span>
        </button>`).join("")}
    </div>
    <div class="q-actions"></div>
    <div class="explain"></div>`;

  const actions = el.querySelector(".q-actions");
  el.querySelectorAll(".option").forEach((b) => {
    b.addEventListener("click", () => {
      if (answered) return;
      const i = +b.dataset.i;
      selected.has(i) ? selected.delete(i) : selected.add(i);
      b.setAttribute("aria-checked", selected.has(i));
      if (validateBtn) validateBtn.disabled = selected.size === 0;
    });
  });

  let validateBtn = null;
  if (immediate) {
    validateBtn = document.createElement("button");
    validateBtn.className = "btn btn-primary btn-sm";
    validateBtn.textContent = "Valider";
    validateBtn.disabled = true;
    validateBtn.addEventListener("click", () => { reveal(); onAnswer?.(isCorrect(), [...selected]); });
    actions.append(validateBtn);
  }

  function isCorrect() {
    return selected.size === q.a.length && q.a.every((i) => selected.has(i));
  }

  function reveal() {
    if (answered) return;
    answered = true;
    el.querySelectorAll(".option").forEach((b) => {
      const i = +b.dataset.i;
      b.disabled = true;
      const good = q.a.includes(i);
      if (good && selected.has(i)) b.classList.add("correct");
      else if (!good && selected.has(i)) b.classList.add("wrong");
      else if (good) b.classList.add("missed");
    });
    const ok = isCorrect();
    if (validateBtn) validateBtn.remove();
    actions.insertAdjacentHTML("afterbegin", ok
      ? `<span class="result-ok pop">✓ Bonne réponse · 1 point</span>`
      : `<span class="result-ko pop">✗ ${selected.size ? "Réponse incomplète ou fausse" : "Sans réponse"} · 0 point</span>`);
    el.querySelector(".explain").innerHTML = `<div class="callout ${ok ? "" : "waste"} reveal"><p>${esc(q.e)}</p></div>`;
  }

  return { el, isCorrect, selected: () => [...selected], reveal, get answered() { return answered; } };
}
