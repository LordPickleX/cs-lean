// Examen blanc : configuration, session (entraînement / examen chronométré / révision des erreurs), résultats.
import { questions, themes } from "./data/questions.js";
import { findModule } from "./data/course.js";
import { questionCard } from "./quiz.js";
import { store } from "./storage.js";
import { esc, shuffle } from "./util.js";

const SEC_PER_Q = 54; // examen réel : 100 questions en 1 h 30

const countFor = (tid) => questions.filter((q) => q.theme === tid).length;
const themeLabel = (tid) => themes.find((t) => t.id === tid)?.label || tid;

export function renderExam(app, params) {
  let timer = null;
  const preModule = params.get("module");
  const available = themes.filter((t) => countFor(t.id) > 0);
  const selected = new Set(available.filter((t) => !preModule || t.module === preModule).map((t) => t.id));
  let mode = "train";
  let count = 20;

  function config() {
    clearInterval(timer);
    const wrong = store.wrongIds().filter((id) => questions.some((q) => q.id === id));
    const history = store.exams();
    app.innerHTML = `
      <span class="eyebrow">Examen blanc</span>
      <h1>S'entraîner au QCM final</h1>
      <p class="muted" style="max-width:46em">Le QCM final compte <strong>100 questions en 1 h 30</strong>. Une ou plusieurs bonnes réponses par question :
      <strong>1 point seulement si toutes les réponses attendues sont cochées</strong>, et elles seules. Une réponse partielle vaut 0.</p>

      <h2 style="margin-top:28px;font-size:1.25rem">1. Choisis le mode</h2>
      <div class="mode-cards">
        <button class="mode-card" data-mode="train" aria-pressed="${mode === "train"}">
          <h3>Entraînement</h3><p class="muted" style="margin:0">Correction et explication après chaque question. Sans chrono.</p></button>
        <button class="mode-card" data-mode="exam" aria-pressed="${mode === "exam"}">
          <h3>Examen blanc</h3><p class="muted" style="margin:0">Conditions réelles : ${SEC_PER_Q} s par question, correction à la fin.</p></button>
        <button class="mode-card" data-mode="wrong" aria-pressed="${mode === "wrong"}" ${wrong.length ? "" : "disabled style='opacity:.5;cursor:not-allowed'"}>
          <h3>Mes erreurs <span class="chip waste">${wrong.length}</span></h3><p class="muted" style="margin:0">Repasse les questions ratées jusqu'à les réussir.</p></button>
      </div>

      <div data-themes-block ${mode === "wrong" ? "hidden" : ""}>
        <h2 style="margin-top:28px;font-size:1.25rem">2. Choisis les thèmes</h2>
        <div class="lab-controls" style="margin-top:0">
          <button class="btn btn-ghost btn-sm" data-all>Tout sélectionner</button>
          <button class="btn btn-ghost btn-sm" data-none>Tout désélectionner</button>
        </div>
        <div class="filters">
          ${themes.map((t) => {
            const n = countFor(t.id);
            const m = findModule(t.module);
            const dis = n === 0;
            return `<button class="filter-chip" data-theme="${t.id}" aria-pressed="${selected.has(t.id)}" ${dis ? "disabled" : ""}
              title="${dis ? (t.locked ? "Partie du cours pas encore disponible" : "Module en préparation") : esc(m?.title || "")}">
              ${esc(t.label)} <span class="n">${dis ? (t.locked ? "à venir" : "bientôt") : n}</span></button>`;
          }).join("")}
        </div>

        <h2 style="margin-top:28px;font-size:1.25rem">3. Nombre de questions</h2>
        <div class="seg" data-count>
          ${[10, 20, 40, 100].map((n) => `<button data-n="${n}" aria-pressed="${count === n}">${n}</button>`).join("")}
        </div>
      </div>

      <div class="lab-controls" style="margin-top:28px">
        <button class="btn btn-primary" data-start>Commencer</button>
        <span class="muted" data-pool></span>
      </div>

      ${history.length ? `
        <h2 style="margin-top:40px;font-size:1.25rem">Historique</h2>
        <div class="table-wrap"><table class="data">
          <thead><tr><th>Date</th><th>Mode</th><th>Questions</th><th>Score</th><th>Note /20</th></tr></thead>
          <tbody>${history.map((h) => `<tr><td>${new Date(h.at).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" })}</td>
            <td>${{ train: "Entraînement", exam: "Examen blanc", wrong: "Erreurs" }[h.mode]}</td><td class="num">${h.total}</td>
            <td class="num">${h.score} / ${h.total}</td><td class="num">${((h.score / h.total) * 20).toFixed(1).replace(".", ",")}</td></tr>`).join("")}</tbody>
        </table></div>` : ""}`;

    const pool = () => mode === "wrong"
      ? questions.filter((q) => wrong.includes(q.id))
      : questions.filter((q) => selected.has(q.theme));
    const refresh = () => {
      const p = pool().length;
      app.querySelector("[data-pool]").textContent = mode === "wrong"
        ? `${p} question(s) à retravailler`
        : `${p} question(s) disponibles dans ces thèmes${p < count ? ` : la série en comptera ${p}` : ""}`;
      app.querySelector("[data-start]").disabled = p === 0;
    };

    app.querySelectorAll("[data-mode]").forEach((b) => b.addEventListener("click", () => {
      if (b.disabled) return;
      mode = b.dataset.mode;
      app.querySelectorAll("[data-mode]").forEach((x) => x.setAttribute("aria-pressed", x === b));
      app.querySelector("[data-themes-block]").hidden = mode === "wrong";
      refresh();
    }));
    app.querySelectorAll("[data-theme]").forEach((b) => b.addEventListener("click", () => {
      const id = b.dataset.theme;
      selected.has(id) ? selected.delete(id) : selected.add(id);
      b.setAttribute("aria-pressed", selected.has(id));
      refresh();
    }));
    app.querySelector("[data-all]").addEventListener("click", () => { available.forEach((t) => selected.add(t.id)); config(); });
    app.querySelector("[data-none]").addEventListener("click", () => { selected.clear(); config(); });
    app.querySelectorAll("[data-n]").forEach((b) => b.addEventListener("click", () => {
      count = +b.dataset.n;
      app.querySelectorAll("[data-n]").forEach((x) => x.setAttribute("aria-pressed", x === b));
      refresh();
    }));
    app.querySelector("[data-start]").addEventListener("click", () => {
      const list = shuffle(pool()).slice(0, mode === "wrong" ? undefined : count);
      session(list);
    });
    refresh();
  }

  function session(list) {
    const timed = mode === "exam";
    let idx = 0;
    let remaining = list.length * SEC_PER_Q;
    const cards = list.map((q, i) => questionCard(q, {
      index: i, total: list.length, immediate: !timed,
      onAnswer: (ok) => store.recordAnswer(q.id, ok),
    }));

    app.innerHTML = `
      <div class="exam-bar">
        <span class="mono" data-pos></span>
        <div class="progress"><span data-bar style="width:0"></span></div>
        ${timed ? `<span class="timer" data-timer></span>` : ""}
        <button class="btn btn-ghost btn-sm" data-quit>Abandonner</button>
      </div>
      <div data-q></div>
      <div class="q-actions" style="justify-content:space-between;margin-top:18px">
        <button class="btn btn-ghost" data-prev>← Précédente</button>
        <button class="btn btn-primary" data-next>Suivante →</button>
      </div>`;
    const qBox = app.querySelector("[data-q]");
    const show = () => {
      qBox.replaceChildren(cards[idx].el);
      cards[idx].el.classList.remove("reveal"); void cards[idx].el.offsetWidth; cards[idx].el.classList.add("reveal");
      app.querySelector("[data-pos]").textContent = `${idx + 1} / ${list.length}`;
      app.querySelector("[data-bar]").style.width = `${((idx + 1) / list.length) * 100}%`;
      app.querySelector("[data-prev]").disabled = idx === 0;
      app.querySelector("[data-next]").textContent = idx === list.length - 1 ? (timed ? "Terminer et corriger" : "Voir le résultat") : "Suivante →";
    };
    app.querySelector("[data-prev]").addEventListener("click", () => { if (idx > 0) { idx--; show(); } });
    app.querySelector("[data-next]").addEventListener("click", () => {
      if (idx < list.length - 1) { idx++; show(); window.scrollTo({ top: 0 }); }
      else finish();
    });
    app.querySelector("[data-quit]").addEventListener("click", () => { if (confirm("Abandonner la série en cours ?")) config(); });

    if (timed) {
      const tEl = app.querySelector("[data-timer]");
      const tick = () => {
        const m = Math.floor(remaining / 60), s = remaining % 60;
        tEl.textContent = `${m}:${String(s).padStart(2, "0")}`;
        tEl.classList.toggle("low", remaining <= 60);
        if (remaining <= 0) finish();
        remaining--;
      };
      tick();
      timer = setInterval(tick, 1000);
    }

    function finish() {
      clearInterval(timer);
      if (timed) cards.forEach((c, i) => { c.reveal(); store.recordAnswer(list[i].id, c.isCorrect()); });
      else cards.forEach((c) => c.reveal());
      const score = cards.filter((c) => c.isCorrect()).length;
      store.saveExam({ at: Date.now(), mode, total: list.length, score });
      results(list, cards, score);
    }
    show();
  }

  function results(list, cards, score) {
    const pct = score / list.length;
    const byTheme = {};
    list.forEach((q, i) => {
      const t = (byTheme[q.theme] ||= { ok: 0, n: 0 });
      t.n++; t.ok += cards[i].isCorrect();
    });
    const R = 64, C = 2 * Math.PI * R;
    app.innerHTML = `
      <span class="eyebrow">Résultat</span>
      <div class="card" style="display:flex;gap:28px;align-items:center;flex-wrap:wrap">
        <svg class="score-ring" viewBox="0 0 150 150" aria-label="Score ${score} sur ${list.length}">
          <circle cx="75" cy="75" r="${R}" fill="none" stroke="var(--surface-2)" stroke-width="14"/>
          <circle cx="75" cy="75" r="${R}" fill="none" stroke="${pct >= 0.6 ? "var(--va)" : "var(--waste)"}" stroke-width="14" stroke-linecap="round"
            stroke-dasharray="${C}" stroke-dashoffset="${C}" transform="rotate(-90 75 75)" style="transition:stroke-dashoffset 1.2s cubic-bezier(.2,.8,.2,1)" data-ring/>
          <text x="75" y="72" text-anchor="middle" font-family="Poppins" font-weight="700" font-size="30" fill="var(--heading)">${score}/${list.length}</text>
          <text x="75" y="96" text-anchor="middle" font-family="Inter" font-size="13" fill="var(--text-2)">${((score / list.length) * 20).toFixed(1).replace(".", ",")} / 20</text>
        </svg>
        <div style="flex:1;min-width:240px">
          <h2 style="margin-bottom:6px">${pct >= 0.8 ? "Excellent !" : pct >= 0.6 ? "Objectif atteint" : "Encore un effort"}</h2>
          <p class="muted">Repère : la certification Green Belt exige au moins 60 % au QCM. Les questions ratées sont ajoutées à « Mes erreurs ».</p>
          <div class="grid" style="gap:8px">
            ${Object.entries(byTheme).map(([t, v]) => `
              <div><div style="display:flex;justify-content:space-between;font-size:.88rem"><span>${esc(themeLabel(t))}</span><span class="mono">${v.ok}/${v.n}</span></div>
              <div class="progress"><span style="width:${(v.ok / v.n) * 100}%;background:${v.ok / v.n >= 0.6 ? "var(--va)" : "var(--waste)"}"></span></div></div>`).join("")}
          </div>
        </div>
      </div>
      <div class="lab-controls" style="margin:20px 0">
        <button class="btn btn-primary" data-again>Nouvelle série</button>
        <button class="btn btn-ghost" data-toggle>Revoir les questions ratées uniquement</button>
      </div>
      <div class="quiz" data-review></div>`;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const ring = app.querySelector("[data-ring]");
      if (ring) ring.style.strokeDashoffset = C * (1 - pct);
    }));
    const review = app.querySelector("[data-review]");
    let onlyWrong = false;
    const drawReview = () => {
      review.replaceChildren(...cards.filter((c) => !onlyWrong || !c.isCorrect()).map((c) => c.el));
    };
    drawReview();
    app.querySelector("[data-again]").addEventListener("click", config);
    app.querySelector("[data-toggle]").addEventListener("click", (e) => {
      onlyWrong = !onlyWrong;
      e.target.textContent = onlyWrong ? "Revoir toutes les questions" : "Revoir les questions ratées uniquement";
      drawReview();
    });
  }

  config();
  return () => clearInterval(timer);
}
