// Onglet « Flashcards » : cartes recto/verso, filtre par thème, répétition espacée (boîtes de Leitner).
import { glossary } from "../data/glossary.js";
import { mudas } from "../data/muda.js";
import { tools, zones, principles } from "../data/tools.js";
import { formulas } from "../data/formulas.js";
import { extraCards } from "../data/cards.js";
import { chapters } from "../data/course.js";
import { esc, shuffle } from "../util.js";

const KEY = "lss-flash-v1";
const loadBoxes = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const saveBoxes = (b) => { try { localStorage.setItem(KEY, JSON.stringify(b)); } catch { /* ignore */ } };

// Thèmes = modules du cours (hors parties verrouillées) + formules.
const themeList = [
  ...chapters.filter((c) => !c.locked).flatMap((c) => c.modules.filter((m) => m.status === "available").map((m) => ({ id: m.id, label: m.title, chapter: c.num }))),
  { id: "formules", label: "Formules et métriques", chapter: 0 },
];

// Termes du lexique déjà couverts par une carte « Outil » (même nom) : on ne garde que la carte outil, plus complète.
const toolKey = (name) => name.split(/ \(| \/ | · /)[0].trim().toLowerCase();
const COVERED_EXTRA = ["ishikawa", "kaizen blitz", "yokoten"];
// Modules disponibles : les cartes « Où se place… » ne portent que sur des outils déjà vus.
const availableModules = new Set(chapters.flatMap((c) => c.modules).filter((m) => m.status === "available").map((m) => m.id));

export function buildCards() {
  const cards = [];
  const covered = new Set([...tools.map((t) => toolKey(t.name)), ...COVERED_EXTRA]);
  glossary.forEach((g, i) => {
    if (covered.has(g.t.toLowerCase())) return;
    cards.push({ id: `g${i}-${g.t}`, theme: g.m, kind: "Définition", front: g.t, back: g.d });
  });
  mudas.forEach((m) => {
    cards.push({ id: `muda-${m.en}`, theme: "flux-gaspillages", kind: "Muda", front: `${m.fr} (${m.en})`, back: `${m.short} ${m.key}` });
    cards.push({ id: `muda-scene-${m.en}`, theme: "flux-gaspillages", kind: "Quel muda ?", front: m.scene, back: `${m.fr} (${m.en})` });
  });
  tools.forEach((t) => {
    cards.push({ id: `tool-${t.id}`, theme: t.m, kind: "Outil", front: t.name, back: `${t.what} ${t.how}` });
    if (t.zone !== "pilotage" && availableModules.has(t.m)) cards.push({ id: `zone-${t.id}`, theme: "maison", kind: "Maison du Lean", front: `Où se place « ${t.name} » dans la Maison du Lean ?`, back: zones[t.zone].label });
  });
  principles.forEach((p) => cards.push({ id: `pr-${p.n}`, theme: "origines", kind: "Principe", front: `Principe n° ${p.n} du Lean ?`, back: `${p.t} : ${p.d}` }));
  formulas.forEach((x) => cards.push({ id: `f-${x.id}`, theme: "formules", kind: "Formule", front: x.name, back: `${x.formula}. ${x.vars}` }));
  cards.push(...extraCards);
  return cards;
}

export function renderFlashcards(app) {
  const all = buildCards();
  const count = (t) => all.filter((c) => c.theme === t).length;
  const selected = new Set(themeList.filter((t) => count(t.id) > 0).map((t) => t.id));
  let size = 20, onlyWeak = false, reverse = false;

  function config() {
    const boxes = loadBoxes();
    const known = Object.values(boxes).filter((b) => b >= 3).length;
    app.innerHTML = `
      <span class="eyebrow">Flashcards</span>
      <h1>Réviser avec des cartes</h1>
      <p class="muted" style="max-width:46em">${all.length} cartes : définitions, notions clés, outils, muda, Maison du Lean, pièges, situations, formules et calculs.
      Retourne la carte, puis dis honnêtement si tu savais : les cartes ratées reviennent plus souvent (boîtes de Leitner).</p>
      <div class="card info" style="display:flex;gap:16px;flex-wrap:wrap;align-items:center;margin:16px 0">
        <strong>Ta progression :</strong>
        <div class="boxes">${[1, 2, 3, 4, 5].map((b) => `<span>Boîte ${b} : ${Object.values(boxes).filter((x) => x === b).length}</span>`).join("")}</div>
        <span class="muted">${known} carte(s) bien maîtrisée(s)</span>
      </div>
      <h2 style="font-size:1.25rem">1. Choisis les thèmes</h2>
      <div class="lab-controls" style="margin-top:0">
        <button class="btn btn-ghost btn-sm" data-all>Tout sélectionner</button>
        <button class="btn btn-ghost btn-sm" data-none>Tout désélectionner</button>
      </div>
      <div class="filters">
        ${themeList.map((t) => {
          const n = count(t.id);
          return `<button class="filter-chip" data-theme="${t.id}" aria-pressed="${selected.has(t.id)}" ${n ? "" : "disabled"}>${esc(t.label)} <span class="n">${n || "bientôt"}</span></button>`;
        }).join("")}
      </div>
      <h2 style="margin-top:28px;font-size:1.25rem">2. Options</h2>
      <div class="lab-controls">
        <div class="seg" data-size>${[10, 20, 40, 0].map((n) => `<button data-n="${n}" aria-pressed="${size === n}">${n || "Toutes"}</button>`).join("")}</div>
        <label><input type="checkbox" data-weak ${onlyWeak ? "checked" : ""}> Seulement les cartes à revoir (boîtes 1 et 2)</label>
        <label><input type="checkbox" data-rev ${reverse ? "checked" : ""}> Afficher la réponse d'abord (sens inverse)</label>
      </div>
      <div class="lab-controls" style="margin-top:20px">
        <button class="btn btn-primary" data-start>Commencer</button>
        <span class="muted" data-pool></span>
      </div>`;

    const pool = () => all.filter((c) => selected.has(c.theme) && (!onlyWeak || (boxes[c.id] || 1) <= 2));
    const refresh = () => {
      const n = pool().length;
      app.querySelector("[data-pool]").textContent = `${n} carte(s) disponible(s)`;
      app.querySelector("[data-start]").disabled = n === 0;
    };
    app.querySelectorAll("[data-theme]").forEach((b) => b.addEventListener("click", () => {
      const id = b.dataset.theme;
      selected.has(id) ? selected.delete(id) : selected.add(id);
      b.setAttribute("aria-pressed", selected.has(id));
      refresh();
    }));
    app.querySelector("[data-all]").addEventListener("click", () => { themeList.forEach((t) => count(t.id) && selected.add(t.id)); config(); });
    app.querySelector("[data-none]").addEventListener("click", () => { selected.clear(); config(); });
    app.querySelectorAll("[data-n]").forEach((b) => b.addEventListener("click", () => {
      size = +b.dataset.n;
      app.querySelectorAll("[data-n]").forEach((x) => x.setAttribute("aria-pressed", x === b));
    }));
    app.querySelector("[data-weak]").addEventListener("change", (e) => { onlyWeak = e.target.checked; refresh(); });
    app.querySelector("[data-rev]").addEventListener("change", (e) => { reverse = e.target.checked; });
    app.querySelector("[data-start]").addEventListener("click", () => {
      // Priorité aux boîtes basses, puis hasard.
      const p = shuffle(pool()).sort((a, b) => (boxes[a.id] || 1) - (boxes[b.id] || 1));
      session(size ? p.slice(0, size) : p);
    });
    refresh();
  }

  function session(deck) {
    const boxes = loadBoxes();
    let i = 0, ok = 0;
    const again = [];
    app.innerHTML = `
      <div class="exam-bar"><span class="mono" data-pos></span><div class="progress"><span data-bar></span></div>
        <button class="btn btn-ghost btn-sm" data-quit>Terminer</button></div>
      <div class="flash-stage" data-stage></div>
      <div class="flash-actions">
        <button class="btn btn-ko" data-ko disabled>✗ À revoir</button>
        <button class="btn btn-ok" data-ok disabled>✓ Je savais</button>
      </div>
      <p class="muted" style="text-align:center;font-size:.82rem;margin-top:10px">Raccourcis : Espace pour retourner · ← à revoir · → je savais</p>`;
    const stage = app.querySelector("[data-stage]");
    const koBtn = app.querySelector("[data-ko]"), okBtn = app.querySelector("[data-ok]");

    function show() {
      if (i >= deck.length) return end();
      const c = deck[i];
      const front = reverse ? c.back : c.front, back = reverse ? c.front : c.back;
      stage.innerHTML = `
        <button class="flash reveal" aria-pressed="false" aria-label="Retourner la carte">
          <div class="inner">
            <div class="face front"><span class="chip">${esc(c.kind)} · ${esc(themeList.find((t) => t.id === c.theme)?.label || "")}</span>
              <div class="q">${esc(front)}</div><span class="tap">Toucher pour retourner ↻</span></div>
            <div class="face back"><span class="chip va">Réponse</span><div class="a">${esc(back)}</div></div>
          </div>
        </button>`;
      const card = stage.querySelector(".flash");
      card.addEventListener("click", flip);
      koBtn.disabled = okBtn.disabled = true;
      app.querySelector("[data-pos]").textContent = `${i + 1} / ${deck.length}`;
      app.querySelector("[data-bar]").style.width = `${(i / deck.length) * 100}%`;
    }
    function flip() {
      const card = stage.querySelector(".flash");
      card.setAttribute("aria-pressed", card.getAttribute("aria-pressed") !== "true");
      koBtn.disabled = okBtn.disabled = false;
    }
    function answer(knew) {
      if (koBtn.disabled) return;
      const c = deck[i];
      boxes[c.id] = knew ? Math.min(5, (boxes[c.id] || 1) + 1) : 1;
      saveBoxes(boxes);
      if (knew) ok++; else again.push(c);
      i++; show();
    }
    function end() {
      document.removeEventListener("keydown", onKey);
      app.innerHTML = `
        <span class="eyebrow">Série terminée</span>
        <div class="card" style="text-align:center;padding:32px">
          <h2>${ok} / ${deck.length} cartes sues</h2>
          <div class="progress" style="max-width:420px;margin:16px auto"><span style="width:${deck.length ? (ok / deck.length) * 100 : 0}%"></span></div>
          <p class="muted">Les cartes ratées sont repassées en boîte 1 : elles reviendront en priorité.</p>
          <div class="lab-controls" style="justify-content:center">
            ${again.length ? `<button class="btn btn-primary" data-again>Revoir les ${again.length} carte(s) ratée(s)</button>` : ""}
            <button class="btn btn-ghost" data-back>Nouvelle série</button>
          </div>
        </div>`;
      app.querySelector("[data-again]")?.addEventListener("click", () => session(shuffle(again)));
      app.querySelector("[data-back]").addEventListener("click", config);
    }
    const onKey = (e) => {
      if (!document.body.contains(stage)) { document.removeEventListener("keydown", onKey); return; }
      if (e.key === " ") { e.preventDefault(); flip(); }
      if (e.key === "ArrowLeft") answer(false);
      if (e.key === "ArrowRight") answer(true);
    };
    document.addEventListener("keydown", onKey);
    koBtn.addEventListener("click", () => answer(false));
    okBtn.addEventListener("click", () => answer(true));
    app.querySelector("[data-quit]").addEventListener("click", end);
    show();
  }

  config();
}
