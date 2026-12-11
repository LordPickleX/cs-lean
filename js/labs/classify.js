// Exercice générique : classer des éléments dans des catégories, puis vérifier avec explications.
import { esc, shuffle } from "../util.js";

/**
 * @param {HTMLElement} root
 * @param {{tag?: string, title: string, intro?: string, options: {v: string, label: string, color?: string}[],
 *          items: {t: string, a: string, why?: string}[], onCheck?: (answers: object, items: object[]) => void}} cfg
 */
export function mountClassifier(root, cfg) {
  const items = shuffle(cfg.items);
  const answers = {};
  const maxLen = Math.max(...cfg.options.map((o) => o.label.length));
  const cols = cfg.options.length === 3 && maxLen <= 12 ? 3 : Math.min(2, cfg.options.length);   // grille des choix sur mobile
  root.innerHTML = `
    <div class="lab-head"><span class="tag">${esc(cfg.tag || "Exercice")}</span><h3>${esc(cfg.title)}</h3></div>
    ${cfg.intro ? `<p class="muted">${cfg.intro}</p>` : ""}
    <div class="sorter">
      ${items.map((it, i) => `
        <div class="sort-item" data-i="${i}">
          <span class="txt">${esc(it.t)}</span>
          <div class="seg" role="group" aria-label="Catégorie" style="--cols:${cols}">
            ${cfg.options.map((o) => `<button data-v="${esc(o.v)}" aria-pressed="false" ${o.color ? `style="--on:${o.color}"` : ""}>${esc(o.label)}</button>`).join("")}
          </div>
          <span class="fb"></span>
        </div>`).join("")}
    </div>
    <div class="lab-controls">
      <button class="btn btn-primary" data-act="check" disabled>Vérifier</button>
      <button class="btn btn-ghost btn-sm" data-act="reset">Recommencer</button>
      <span data-score class="mono"></span>
    </div>`;
  const checkBtn = root.querySelector('[data-act="check"]');
  root.querySelectorAll(".sort-item").forEach((row) => {
    row.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      row.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
      answers[row.dataset.i] = b.dataset.v;
      row.classList.remove("ok", "ko");
      checkBtn.disabled = Object.keys(answers).length < items.length;
    });
  });
  checkBtn.addEventListener("click", () => {
    let ok = 0;
    root.querySelectorAll(".sort-item").forEach((row) => {
      const it = items[row.dataset.i];
      const good = answers[row.dataset.i] === it.a;
      ok += good;
      row.classList.toggle("ok", good); row.classList.toggle("ko", !good);
      const label = cfg.options.find((o) => o.v === it.a)?.label || it.a;
      row.querySelector(".fb").innerHTML = `${good ? "✓" : `✗ Réponse : <strong>${esc(label)}</strong>.`} ${esc(it.why || "")}`;
    });
    root.querySelector("[data-score]").innerHTML = `<span class="${ok === items.length ? "result-ok" : ""}">${ok} / ${items.length} bonnes réponses</span>`;
    cfg.onCheck?.(answers, items);
  });
  root.querySelector('[data-act="reset"]').addEventListener("click", () => mountClassifier(root, cfg));
}
