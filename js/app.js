import { chapters, allModules, findModule } from "./data/course.js";
import { glossary } from "./data/glossary.js";
import { questions } from "./data/questions.js";
import { tools } from "./data/tools.js";
import { formulas } from "./data/formulas.js";
import { store } from "./storage.js";
import { esc, reducedMotion } from "./util.js";
import { renderExam } from "./exam.js";
import { houseSVG, bindHouse, houseLegend } from "./house.js";
import { renderTools } from "./views/tools.js";
import { renderFormulas } from "./views/formulas.js";
import { renderFlashcards, buildCards } from "./views/flashcards.js";
import { startFrenchTypo } from "./typo.js";

const app = document.getElementById("app");
startFrenchTypo(document.body);
const moduleLoaders = {
  origines: () => import("./modules/origines.js"),
  maison: () => import("./modules/maison.js"),
  "flux-gaspillages": () => import("./modules/flux-gaspillages.js"),
  "juste-a-temps": () => import("./modules/juste-a-temps.js"),
  jidoka: () => import("./modules/jidoka.js"),
  "trs-tpm": () => import("./modules/trs-tpm.js"),
  "5s": () => import("./modules/5s.js"),
  standard: () => import("./modules/standard.js"),
  routines: () => import("./modules/routines.js"),
  pdca: () => import("./modules/pdca.js"),
  a3: () => import("./modules/a3.js"),
  smed: () => import("./modules/smed.js"),
  sipoc: () => import("./modules/sipoc.js"),
  vsm: () => import("./modules/vsm.js"),
  "takt-goulot": () => import("./modules/takt-goulot.js"),
  "cas-vsm": () => import("./modules/cas-vsm.js"),
  stats: () => import("./modules/stats.js"),
  "six-sigma-intro": () => import("./modules/six-sigma-intro.js"),
  donnees: () => import("./modules/donnees.js"),
  catapulte: () => import("./modules/catapulte.js"),
  "dmaic-intro": () => import("./modules/dmaic-intro.js"),
  "fresque-dmaic": () => import("./modules/fresque-dmaic.js"),
  posture: () => import("./modules/posture.js"),
};

/* ---------------- Thème ---------------- */
document.getElementById("theme-toggle").addEventListener("click", toggleTheme);
function toggleTheme() {
  const t = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = t;
  localStorage.setItem("lss-theme", t);
}

/* ---------------- Routeur ---------------- */
let cleanup = null;
async function route() {
  cleanup?.(); cleanup = null;
  const [path, query] = location.hash.replace(/^#/, "").split("?");
  const params = new URLSearchParams(query || "");
  const parts = (path || "/").split("/").filter(Boolean);
  const nav = parts[0] || "home";
  const navKey = nav === "module" ? "parcours" : nav;
  const inMore = ["outils", "formules", "lexique"].includes(navKey);
  document.querySelectorAll("[data-nav]").forEach((a) => {
    const on = a.dataset.nav === navKey || (inMore && a.dataset.nav === "plus" && a.closest(".tabbar"));
    on ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current");
  });

  window.scrollTo(0, 0);
  app.classList.toggle("is-home", nav === "home");
  if (nav === "home") renderHome();
  else if (nav === "parcours") renderParcours();
  else if (nav === "module") await renderModule(parts[1], params);
  else if (nav === "examen") cleanup = renderExam(app, params);
  else if (nav === "outils") renderTools(app, params);
  else if (nav === "formules") renderFormulas(app, params);
  else if (nav === "flashcards") renderFlashcards(app);
  else if (nav === "lexique") renderLexique();
  else if (nav === "plus") renderMore();
  else renderNotFound();
  app.focus({ preventScroll: true });
}
window.addEventListener("hashchange", route);
route();

function goTool(id) {
  const t = tools.find((x) => x.id === id);
  const m = findModule(t?.m);
  location.hash = m?.status === "available" ? `#/module/${m.id}` : `#/outils?t=${id}`;
}

/* ---------------- Accueil ---------------- */
// Notion du jour : une notion du lexique ou de la boîte à outils, qui change chaque jour (la même pour toute la journée).
function notionTile() {
  const pool = [
    ...glossary.map((g) => ({ name: g.t, d: g.d, m: g.m })),
    ...tools.map((t) => ({ name: t.name, d: t.what, m: t.m, tool: t.id })),
  ];
  const now = new Date();
  const day = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 864e5);
  const n = pool[(day * 7919) % pool.length];
  const mod = findModule(n.m);
  const open = mod?.status === "available";
  const href = open ? `#/module/${mod.id}` : n.tool ? `#/outils?t=${n.tool}` : "#/flashcards";
  const cta = open ? `Revoir dans « ${esc(mod.title)} »` : n.tool ? "Voir dans la boîte à outils" : "Réviser avec les flashcards";
  return `<a class="tile notion" href="${href}">
    <span class="eyebrow">💡 Notion du jour · ${now.toLocaleDateString("fr-FR", { day: "numeric", month: "long" })}</span>
    <strong class="notion-t">${esc(n.name)}</strong>
    <span class="notion-d">${esc(n.d)}</span>
    <span class="notion-cta">${cta}</span></a>`;
}
function renderHome() {
  const avail = allModules.filter((m) => m.status === "available");
  const totalLean = allModules.filter((m) => m.status !== "locked").length;
  const last = store.last();
  const lastMod = last && avail.find((m) => m.id === last.m);
  const resume = lastMod ? { id: lastMod.id, title: lastMod.title, s: last.s || "", sTitle: last.t || "" } : null;
  app.innerHTML = `
    <section class="hero reveal">
      <div>
        <span class="eyebrow">Lean Six Sigma · cours interactif</span>
        <h1>Comprendre le Lean en le voyant fonctionner.</h1>
        <p class="lead">Des concepts clés expliqués simplement, des simulations pour les manipuler, et des outils de révision pour le QCM final.</p>
        <div class="hero-actions">
          ${resume ? `<a class="btn btn-primary" href="#/module/${resume.id}?s=${resume.s}">Continuer le parcours →</a>` : `<a class="btn btn-primary" href="#/module/${avail[0].id}">Commencer le parcours →</a>`}
          <a class="btn btn-ghost" href="#/examen">Examen blanc</a>
        </div>
        ${resume ? `<p class="resume-hint muted">Reprendre : <strong>${esc(resume.title)}</strong>${resume.sTitle ? ` · ${esc(resume.sTitle)}` : ""}</p>` : ""}
        <a class="btn btn-ghost btn-sm hero-list" href="#/parcours">📚 Voir la liste des ${allModules.filter((m) => !m.chapter.locked && m.status === "available").length} modules du parcours</a>
      </div>
      <div class="card house" style="padding:14px">
        ${houseSVG()}
        ${houseLegend}
      </div>
    </section>

    <section class="stats">
      <div class="card info stat"><div class="v">${avail.length} / ${totalLean}</div><div class="muted">modules disponibles</div></div>
      <div class="card info stat"><div class="v">${questions.length}</div><div class="muted">questions de QCM pour l'examen</div></div>
      <div class="card info stat"><div class="v">${buildCards().length}</div><div class="muted">flashcards pour réviser</div></div>
      ${notionTile()}
    </section>

    <section style="margin-bottom:48px">
      <span class="eyebrow">Réviser</span>
      <h2>Quatre façons de s'entraîner</h2>
      <div class="grid grid-2" style="margin-top:16px">
        <a class="tile" href="#/examen"><h3>Examen blanc</h3><span class="muted">QCM au format de l'examen, filtrés par thème, avec ou sans chrono.</span></a>
        <a class="tile" href="#/flashcards"><h3>Flashcards</h3><span class="muted">Définitions, outils, muda et formules en cartes recto/verso.</span></a>
        <a class="tile" href="#/formules"><h3>Formules et exercices</h3><span class="muted">${formulas.length} formules, et des énoncés générés avec des données pièges.</span></a>
        <a class="tile" href="#/outils"><h3>Boîte à outils</h3><span class="muted">${tools.length} outils placés dans la Maison du Lean et reliés aux 5 principes.</span></a>
      </div>
    </section>

    <section style="margin-bottom:48px">
      <span class="eyebrow">Le parcours</span>
      <h2>Du Lean au projet DMAIC</h2>
      <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr));margin-top:16px">
        ${chapters.map((c) => c.locked
          ? `<div class="tile disabled" aria-disabled="true"><span class="chip nvne" style="align-self:flex-start">Bientôt</span><h3 style="font-size:1rem">${c.num}. ${esc(c.title)}</h3></div>`
          : `<a href="#/parcours#ch-${c.id}" class="tile"><span class="chip va" style="align-self:flex-start">${c.days}</span><h3 style="font-size:1rem">${c.num}. ${esc(c.title)}</h3></a>`).join("")}
      </div>
    </section>

    <section>
      <span class="eyebrow">Comment ça marche</span>
      <h2>Chaque module suit le même rythme</h2>
      <div class="grid grid-3" style="margin-top:16px">
        ${[
          ["Accroche", "Une situation concrète pour poser le problème."],
          ["Concept", "Les définitions et formulations clés du cours, en clair."],
          ["Labo", "Une simulation ou un jeu pour manipuler l'idée."],
          ["Cas", "Un exemple réel, illustré en dessins stylisés."],
          ["Quiz", "Des questions au format de l'examen."],
          ["À retenir", "L'essentiel en quelques phrases."],
        ].map(([t, d], i) => `<div class="card info" style="padding:18px"><span class="mono muted">${String(i + 1).padStart(2, "0")}</span><h3 style="margin:6px 0 4px">${t}</h3><p class="muted" style="margin:0;font-size:.92rem">${d}</p></div>`).join("")}
      </div>
    </section>

    <section class="thanks reveal">
      <svg class="thanks-art" viewBox="0 0 120 120" aria-hidden="true">
        <defs>
          <filter id="thx-ink"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="1.8"/></filter>
          <filter id="thx-wash" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="3" seed="9"/><feDisplacementMap in="SourceGraphic" scale="6"/><feGaussianBlur stdDeviation=".7"/></filter>
        </defs>
        <g filter="url(#thx-wash)" opacity=".55">
          <circle cx="62" cy="46" r="40" fill="#cfe0ee"/>
          <circle cx="60" cy="94" r="21" fill="#e8c98f"/>
          <circle cx="97" cy="22" r="5" fill="#f4d27a"/><circle cx="28" cy="26" r="4" fill="#f4d27a"/><circle cx="82" cy="46" r="3" fill="#f4d27a"/>
          <path d="M55 59h9l2 11h-13z" fill="#7aa6c9"/>
          <circle cx="58" cy="54" r="4.6" fill="#f3dcc6"/>
        </g>
        <g filter="url(#thx-ink)" fill="none" stroke="#4a4a4a" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="60" cy="94" r="21"/>
          <path d="M48 96a3 3 0 1 0 5 1M66 104a2.4 2.4 0 1 0 4 0M70 86a2 2 0 1 0 3 1"/>
          <circle cx="58" cy="54" r="4.6"/>
          <path d="M54 51c1-3 6-4 8-1"/>
          <path d="M55 59h9l2 11h-13z"/>
          <path d="M57 70v3M62 70v3"/>
          <path d="M64 61l6-6"/>
          <path d="M97 16l1.6 4.2 4.4.3-3.4 2.8 1.1 4.3-3.7-2.4-3.7 2.4 1.1-4.3-3.4-2.8 4.4-.3z"/>
          <path d="M28 21l1.2 3.2 3.3.2-2.6 2.1.9 3.2-2.8-1.8-2.8 1.8.9-3.2-2.6-2.1 3.3-.2z"/>
          <path d="M82 43v6M79 46h6"/>
          <path d="M14 52v3M12.5 53.5h3M44 14v3M42.5 15.5h3M106 50v3M104.5 51.5h3"/>
        </g>
      </svg>
      <div>
        <p class="thanks-msg">Un grand merci à <strong>Augustin, Léon, Sofia, Laura et Laurie</strong>. Merci d'illuminer mes journées et de me donner l'énergie d'avancer simplement en étant là.</p>
        <blockquote class="thanks-quote">«&nbsp;Shoot for the moon. Even if you miss, you'll land among the&nbsp;stars.&nbsp;»<cite>Norman Vincent Peale</cite></blockquote>
      </div>
    </section>`;
  bindHouse(app.querySelector(".house"), {
    onZone: (z) => (location.hash = z === "jat" ? "#/module/juste-a-temps" : `#/outils?z=${z}`),
    onTool: goTool,
  });
}

/* ---------------- Parcours ---------------- */
function renderParcours() {
  app.innerHTML = `
    <span class="eyebrow">Parcours</span>
    <h1>Le cours, module par module</h1>
    <p class="muted" style="max-width:44em">Les chapitres 1 à 5 couvrent le Lean (jours 1 à 4). Les chapitres Six Sigma et DMAIC (jours 5 à 8)
    apparaîtront dès que leur contenu sera disponible.</p>
    <div class="legend" style="margin:6px 0 24px"><span><i style="background:var(--va)"></i>Module disponible : cliquable</span><span><i style="background:var(--amber)"></i>Bêta test : module récent, en cours de test</span><span><i style="background:var(--nvne)"></i>En préparation</span></div>
    ${chapters.map((c) => `
      <section class="chapter ${c.locked ? "locked" : ""}" id="ch-${c.id}">
        <div class="chapter-head">
          <span class="chapter-num">${c.num}</span>
          <h2 style="margin:0">${esc(c.title)}</h2>
          <span class="chip">${c.days}</span>
          ${c.locked ? `<span class="chip nvne">Contenu à venir</span>` : ""}
        </div>
        <p class="muted" style="margin:-4px 0 14px">${esc(c.pitch)}</p>
        ${c.modules.some((m) => m.status === "available") ? `<div class="prog ch-prog" data-chprog="${c.id}"><span class="prog-label">Progression du chapitre</span><div class="prog-bar"><i></i></div><span class="prog-txt"></span></div>` : ""}
        <div class="modules">
          ${c.modules.map((m) => {
            const q = store.moduleQuiz(m.id);
            const seen = store.seenSections(m.id).length;
            if (m.status === "available") return `
              <a class="module-card" href="#/module/${m.id}">
                ${m.beta ? `<span class="chip beta" style="align-self:flex-start" title="Module récent, en cours de test">Bêta test</span>` : `<span class="chip va" style="align-self:flex-start">Disponible</span>`}
                <h3>${esc(m.title)}</h3>
                <p class="muted" style="margin:0;font-size:.9rem">${esc(m.summary || "")}</p>
                <div class="prog" data-prog="${m.id}"><div class="prog-bar"><i></i></div><span class="prog-txt">${seen ? `${seen} section${seen > 1 ? "s" : ""} vue${seen > 1 ? "s" : ""}` : "Pas encore commencé"}</span></div>
                <div class="meta"><span class="chip">⏱ ${m.duration}</span>${q ? `<span class="chip va">Quiz ${q.score}/${q.total}</span>` : ""}</div>
              </a>`;
            return `
              <div class="module-card soon" aria-disabled="true">
                <span class="chip nvne" style="align-self:flex-start">${m.status === "locked" ? "Indisponible" : "En préparation"}</span>
                <h3>${esc(m.title)}</h3>
                ${m.summary ? `<p class="muted" style="margin:0;font-size:.9rem">${esc(m.summary)}</p>` : ""}
              </div>`;
          }).join("")}
        </div>
      </section>`).join("")}`;
  const anchor = location.hash.split("#")[2];
  if (anchor) setTimeout(() => document.getElementById(anchor)?.scrollIntoView({ behavior: "smooth" }), 50);
  fillProgress();
}

// Barres de progression du parcours : sections vues / sections du module (modules chargés à la demande).
async function fillProgress() {
  const counts = {};
  await Promise.all(allModules.filter((m) => m.status === "available" && moduleLoaders[m.id]).map(async (m) => {
    try {
      const ids = (await moduleLoaders[m.id]()).module.sections.map((x) => x.id);
      counts[m.id] = { total: ids.length, seen: store.seenSections(m.id).filter((x) => ids.includes(x)).length };
    } catch { /* module indisponible */ }
  }));
  const set = (el, seen, total, txt) => {
    if (!el) return;
    const pct = total ? Math.round((seen / total) * 100) : 0;
    el.querySelector(".prog-bar i").style.width = pct + "%";
    el.classList.toggle("done", total > 0 && seen === total);
    el.querySelector(".prog-txt").textContent = txt(pct);
  };
  Object.entries(counts).forEach(([id, { seen, total }]) =>
    set(app.querySelector(`[data-prog="${id}"]`), seen, total, (pct) =>
      seen === total ? `✓ Terminé · ${total} / ${total} sections` : seen ? `${seen} / ${total} sections · ${pct} %` : `Pas encore commencé · ${total} sections`));
  chapters.forEach((c) => {
    const ms = c.modules.filter((m) => counts[m.id]);
    if (!ms.length) return;
    const seen = ms.reduce((a, m) => a + counts[m.id].seen, 0), total = ms.reduce((a, m) => a + counts[m.id].total, 0);
    set(app.querySelector(`[data-chprog="${c.id}"]`), seen, total, (pct) => `${pct} % · ${seen} / ${total} sections`);
  });
}

/* ---------------- Module ---------------- */
async function renderModule(id, params = new URLSearchParams()) {
  const meta = findModule(id);
  if (!meta || meta.status !== "available" || !moduleLoaders[id]) return renderNotFound();
  app.innerHTML = `<p class="muted">Chargement…</p>`;
  const { module } = await moduleLoaders[id]();
  const seen = new Set(store.seenSections(id));
  const S = module.sections;
  const i = allModules.filter((m) => m.status === "available").findIndex((m) => m.id === id);
  const next = allModules.filter((m) => m.status === "available")[i + 1];

  app.innerHTML = `
    <header class="module-hero reveal">
      <div class="chips"><span class="chip">Chapitre ${meta.chapter.num} · ${esc(meta.chapter.title)}</span><span class="chip">${meta.chapter.days}</span><span class="chip">⏱ ${meta.duration}</span></div>
      <h1>${esc(meta.title)}</h1>
      <p class="muted" style="font-size:1.1rem;max-width:40em">${esc(meta.summary)}</p>
    </header>
    <div class="module-layout">
      <nav class="toc" aria-label="Sections du module">
        <div class="toc-bar">
          <button class="toc-current" type="button" aria-expanded="false" aria-controls="toc-list">
            <span class="toc-num mono">01/${String(S.length).padStart(2, "0")}</span><span class="toc-name">${esc(S[0].title)}</span><span class="toc-caret" aria-hidden="true">▾</span>
          </button>
          <button class="toc-step" type="button" data-step="-1" aria-label="Section précédente">‹</button>
          <button class="toc-step" type="button" data-step="1" aria-label="Section suivante">›</button>
        </div>
        <div class="toc-title eyebrow" style="padding-left:10px">Sommaire</div>
        <ol id="toc-list">${S.map((s) => `<li><a href="#/module/${id}" data-sec="${s.id}" class="${seen.has(s.id) ? "seen" : ""}">${esc(s.title)}</a></li>`).join("")}</ol>
        <div class="progress"><span style="width:${(seen.size / S.length) * 100}%"></span></div>
      </nav>
      <div>
        ${S.map((s, k) => `
          <section class="section" id="sec-${s.id}" data-sec="${s.id}">
            <div class="step-label">${String(k + 1).padStart(2, "0")} / ${String(S.length).padStart(2, "0")}</div>
            <h2>${esc(s.title)}</h2>
            ${s.html}
          </section>`).join("")}
        ${next ? `<a class="tile" href="#/module/${next.id}" style="margin-top:8px"><span class="eyebrow" style="margin:0">Module suivant</span><h3>${esc(next.title)}</h3><span class="muted">${esc(next.summary)}</span></a>` : ""}
      </div>
    </div>`;

  const toc = app.querySelector(".toc");
  let current = S[0].id;
  // Défilement manuel : on tient compte de l'en-tête et, sur mobile, de la barre de sections collante.
  const goTo = (sid, smooth = true) => {
    const el = document.getElementById(`sec-${sid}`);
    if (!el) return;
    const headerH = document.querySelector(".site-header")?.offsetHeight || 0;
    const bar = toc.querySelector(".toc-bar");
    const barH = bar && getComputedStyle(bar).display !== "none" ? toc.offsetHeight : 0;
    const top = el.getBoundingClientRect().top + window.scrollY - headerH - barH - 8;
    window.scrollTo({ top: Math.max(0, top), behavior: smooth && !reducedMotion() ? "smooth" : "auto" });
  };
  const setOpen = (open) => { toc.classList.toggle("open", open); toc.querySelector(".toc-current").setAttribute("aria-expanded", open); };
  app.querySelectorAll(".toc a").forEach((a) => a.addEventListener("click", (e) => {
    e.preventDefault(); setOpen(false); goTo(a.dataset.sec);
  }));
  toc.querySelector(".toc-current").addEventListener("click", () => setOpen(!toc.classList.contains("open")));
  toc.querySelectorAll(".toc-step").forEach((b) => b.addEventListener("click", () => {
    const k = S.findIndex((x) => x.id === current) + +b.dataset.step;
    if (k >= 0 && k < S.length) { setOpen(false); goTo(S[k].id); }
  }));
  const closeOutside = (e) => { if (!toc.contains(e.target)) setOpen(false); };
  document.addEventListener("click", closeOutside);

  S.forEach((s) => s.mount?.(document.getElementById(`sec-${s.id}`)));

  const bar = app.querySelector(".toc .progress span");
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const sid = e.target.dataset.sec;
      if (sid === current && store.last()?.s === sid && seen.has(sid)) return;
      current = sid;
      const k = S.findIndex((x) => x.id === sid);
      store.setLast(id, sid, S[k]?.title);
      app.querySelectorAll(".toc a").forEach((a) => a.classList.toggle("active", a.dataset.sec === sid));
      toc.querySelector(".toc-num").textContent = `${String(k + 1).padStart(2, "0")}/${String(S.length).padStart(2, "0")}`;
      toc.querySelector(".toc-name").textContent = S[k].title;
      toc.querySelector('[data-step="-1"]').disabled = k === 0;
      toc.querySelector('[data-step="1"]').disabled = k === S.length - 1;
      if (!seen.has(sid)) {
        seen.add(sid);
        store.markSection(id, sid);
        app.querySelector(`.toc a[data-sec="${sid}"]`)?.classList.add("seen");
        bar.style.width = `${(seen.size / S.length) * 100}%`;
      }
    });
  }, { rootMargin: "-35% 0px -55% 0px" });
  app.querySelectorAll("section.section").forEach((s) => io.observe(s));
  if (store.last()?.m !== id) store.setLast(id, S[0].id, S[0].title);
  const target = params.get("s");
  if (target && document.getElementById(`sec-${target}`)) setTimeout(() => goTo(target), 60);
  toc.querySelector('[data-step="-1"]').disabled = true;
  cleanup = () => { io.disconnect(); document.removeEventListener("click", closeOutside); };
}

/* ---------------- Lexique ---------------- */
function renderLexique() {
  const sorted = [...glossary].sort((a, b) => a.t.localeCompare(b.t, "fr"));
  app.innerHTML = `
    <span class="eyebrow">Lexique</span>
    <h1>Le vocabulaire du Lean</h1>
    <p class="muted">${sorted.length} termes clés, du japonais aux indicateurs.</p>
    <input class="search" type="search" placeholder="Rechercher un terme : takt, muda, kanban…" aria-label="Rechercher dans le lexique">
    <div class="glossary"></div>`;
  const list = app.querySelector(".glossary");
  const norm = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const draw = (q = "") => {
    const n = norm(q);
    const items = sorted.filter((g) => !n || norm(g.t + " " + g.d).includes(n));
    list.innerHTML = items.map((g) => {
      const m = findModule(g.m);
      const link = m?.status === "available" ? `<a class="btn btn-ghost btn-sm" href="#/module/${m.id}" style="margin-top:10px">Voir le module →</a>` : "";
      return `<article class="card term"><h3>${esc(g.t)}</h3>${g.jp ? `<span class="jp">${g.jp}</span>` : ""}<p>${esc(g.d)}</p>${link}</article>`;
    }).join("") || `<p class="muted">Aucun terme ne correspond.</p>`;
  };
  app.querySelector(".search").addEventListener("input", (e) => draw(e.target.value));
  draw();
}

/* ---------------- Plus (mobile) ---------------- */
function renderMore() {
  app.innerHTML = `
    <span class="eyebrow">Plus</span>
    <h1>Toutes les rubriques</h1>
    <div class="more-grid">
      <a class="tile" href="#/outils"><h3>Outils</h3><span class="muted">Les outils du Lean dans la Maison du Lean.</span></a>
      <a class="tile" href="#/formules"><h3>Formules</h3><span class="muted">Métriques, formules et exercices.</span></a>
      <a class="tile" href="#/lexique"><h3>Lexique</h3><span class="muted">Le vocabulaire du cours.</span></a>
      <button class="tile" data-theme-btn><h3>Changer de thème</h3><span class="muted">Clair ou sombre.</span></button>
    </div>`;
  app.querySelector("[data-theme-btn]").addEventListener("click", toggleTheme);
}

function renderNotFound() {
  app.innerHTML = `<h1>Page introuvable</h1><p class="muted">Ce module n'est pas encore disponible.</p><a class="btn btn-primary" href="#/parcours">Voir le parcours</a>`;
}
