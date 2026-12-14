// Chapitre 4 « Améliorer » : labos des modules PDCA, A3 et SMED.
import { esc, shuffle } from "../util.js";

const fr = (n, d = 0) => Number(n).toLocaleString("fr-FR", { maximumFractionDigits: d });

/* =====================================================================
   Commun · un chemin d'étapes cliquables (PDCA en 7 étapes, SMED en 7 étapes)
   steps : [{ tag, t, s, body (HTML) }]
   ===================================================================== */
export function mountStepPath(root, { title, intro, steps, first = "Commence par l'étape 1.", loop = "" }) {
  let cur = null; const seen = new Set();
  root.innerHTML = `
    <div class="lab-head"><span class="tag">Schéma</span><h3>${esc(title)}</h3></div>
    ${intro ? `<p class="muted">${intro}</p>` : ""}
    <div class="step-path" data-path></div>
    ${loop ? `<p class="pr-loop" aria-hidden="true">${loop}</p>` : ""}`;
  const path = root.querySelector("[data-path]");
  function render() {
    path.innerHTML = steps.map((p, i) => `
      <button class="pr-step${cur === i ? " on" : ""}${seen.has(i) ? " seen" : ""}" data-p="${i}" aria-pressed="${cur === i}" aria-expanded="${cur === i}">
        <span class="pr-n">${i + 1}</span><span>${p.tag ? `<em class="sp-tag sp-${p.tag.toLowerCase()}">${p.tag}</em>` : ""}<strong>${esc(p.t)}</strong>${p.s ? `<br><small>${esc(p.s)}</small>` : ""}</span></button>`).join("");
    const p = steps[cur];
    const detail = document.createElement("div");
    detail.className = "step-detail";
    detail.innerHTML = p
      ? `<div class="card pr-detail reveal"><span class="eyebrow">Étape ${cur + 1}${p.tag ? ` · ${p.tag}` : ""}</span><h4 style="margin:4px 0 6px">${esc(p.t)}</h4>${p.body}</div>`
      : `<p class="muted" style="margin:0">${first}</p>`;
    if (!p) { path.appendChild(detail); return; }
    // Le détail s'ouvre juste sous la ligne de l'étape touchée (sous l'étape elle-même sur mobile).
    const cols = getComputedStyle(path).gridTemplateColumns.split(" ").filter(Boolean).length || 1;
    const after = Math.min(steps.length - 1, (Math.floor(cur / cols) + 1) * cols - 1);
    path.children[after].after(detail);
  }
  path.addEventListener("click", (e) => {
    const b = e.target.closest("[data-p]"); if (!b) return;
    const i = +b.dataset.p;
    cur = cur === i ? null : i; if (cur !== null) seen.add(cur);
    render();
    if (cur !== null) {
      const d = path.querySelector(".step-detail"), r = d.getBoundingClientRect();
      if (r.bottom > innerHeight) d.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  });
  let w = innerWidth;
  addEventListener("resize", () => { if (cur !== null && innerWidth !== w && root.isConnected) { w = innerWidth; render(); } });
  render();
}

/* =====================================================================
   PDCA · 1. Le mode pompier : quelles phases manquent ?
   ===================================================================== */
const POMPIER = [
  { n: "P seul", on: [1, 0, 0, 0], d: "On planifie, on en parle… et rien ne se passe. Il manque le passage à l'acte : c'est de l'<strong>incantation</strong>.", ko: true },
  { n: "P + D", on: [1, 1, 0, 0], d: "On enchaîne les solutions sans jamais vérifier leur effet. L'équipe <strong>s'épuise</strong> et les mêmes problèmes reviennent.", ko: true },
  { n: "P + D + C", on: [1, 1, 1, 0], d: "On mesure, on constate… mais on n'en tire <strong>aucune conséquence</strong> : pas de standard, pas de partage, le gain s'évapore.", ko: true },
  { n: "PDCA complet", on: [1, 1, 1, 1], d: "Les quatre phases sont équilibrées. L'Act <strong>capitalise</strong> : chaque tour construit le référentiel de progrès et prépare le suivant.", ko: false },
];
export function mountPompier(root) {
  let cur = null;
  root.innerHTML = `
    <div class="lab-head"><span class="tag">Schéma</span><h3>Le mode pompier : ne pas sauter d'étapes</h3></div>
    <p class="muted">Le « mode pompier », c'est se précipiter sur les actions. Touche chaque ligne pour voir ce qui se passe quand une phase manque.</p>
    <div class="pomp" data-rows></div><div data-detail></div>`;
  function render() {
    root.querySelector("[data-rows]").innerHTML = POMPIER.map((r, i) => `
      <button class="pomp-row${cur === i ? " on" : ""}" data-i="${i}" aria-pressed="${cur === i}">
        <span class="pomp-n">${r.n.replace(/ \+ /g, "\u00A0+\u00A0")}</span>
        <span class="pomp-letters">${"PDCA".split("").map((l, k) => `<i class="${r.on[k] ? "lit" : ""}">${l}</i>`).join("")}</span>
        <span class="pomp-go" aria-hidden="true">›</span>
      </button>`).join("");
    const r = POMPIER[cur];
    root.querySelector("[data-detail]").innerHTML = r
      ? `<p class="yama-feedback ${r.ko ? "ko" : "ok"} reveal" style="margin-top:12px">${r.d}</p>`
      : `<p class="muted" style="margin:10px 0 0">Vision cible : l'équilibre des 4 phases.</p>`;
  }
  root.querySelector("[data-rows]").addEventListener("click", (e) => {
    const b = e.target.closest("[data-i]"); if (!b) return;
    cur = +b.dataset.i; render();
  });
  render();
}

/* =====================================================================
   PDCA · 2. La matrice de cause à effet (cellules modifiables)
   ===================================================================== */
const MX_CRIT = [{ n: "Erreurs", w: 9 }, { n: "Coût", w: 3 }, { n: "Satisfaction", w: 9 }];
const MX_CAUSES = [
  { n: "Étiquettes d'emplacement illisibles", c: [9, 1, 9] },
  { n: "Références qui se ressemblent, rangées côte à côte", c: [9, 3, 3] },
  { n: "Intérimaires non formés au poste", c: [3, 1, 3] },
  { n: "Lecteur de codes-barres en panne", c: [3, 3, 1] },
  { n: "Client prévenu tard des erreurs", c: [1, 0, 9] },
];
const CYCLE_C = [0, 1, 3, 9], CYCLE_W = [1, 3, 9];
export function mountCauseMatrix(root) {
  const crit = MX_CRIT.map((x) => ({ ...x })), causes = MX_CAUSES.map((x) => ({ ...x, c: [...x.c] }));
  let shown = false;
  root.innerHTML = `
    <div class="lab-head"><span class="tag">Labo</span><h3>Prioriser avec la matrice de cause à effet</h3></div>
    <p class="muted">Problème : des erreurs de préparation de commandes dans un entrepôt. Total d'une cause = somme des <strong>pondération × corrélation</strong>.
    Avant d'afficher les totaux, calcule celui de la première ligne de tête. Ensuite, touche une note pour la changer (0, 1, 3, 9) et observe le classement.</p>
    <div class="table-wrap mx-wrap"><table class="mx" data-mx></table></div>
    <div class="lab-controls"><button class="btn btn-primary" data-show>Afficher les totaux</button><span class="muted" data-hint>Exemple fictif.</span></div>
    <p class="yama-feedback" data-fb>Pondération : 1 peu important, 3 important, 9 très important. Corrélation : 0 aucune, 1 lointaine, 3 moyenne, 9 forte.</p>`;
  const total = (c) => c.c.reduce((s, v, k) => s + v * crit[k].w, 0);
  function render() {
    const tots = causes.map(total), top = [...tots].sort((a, b) => b - a).slice(0, 2);
    root.querySelector("[data-mx]").innerHTML = `
      <thead><tr><th>Cause</th>${crit.map((k, j) => `<th><span class="mx-crit">${esc(k.n)}</span><button class="mx-cell mx-w" data-w="${j}" aria-label="Pondération ${esc(k.n)}">×${k.w}</button></th>`).join("")}<th>Total</th></tr></thead>
      <tbody>${causes.map((c, i) => `<tr class="${shown && top.includes(tots[i]) ? "mx-top" : ""}"><td>${esc(c.n)}</td>${c.c.map((v, j) => `<td><button class="mx-cell" data-i="${i}" data-j="${j}" aria-label="Corrélation">${v}</button></td>`).join("")}
        <td class="mx-tot">${shown ? tots[i] : "?"}</td></tr>`).join("")}</tbody>`;
  }
  root.querySelector("[data-mx]").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.w != null) { const k = crit[+b.dataset.w]; k.w = CYCLE_W[(CYCLE_W.indexOf(k.w) + 1) % CYCLE_W.length]; }
    else { const c = causes[+b.dataset.i]; const j = +b.dataset.j; c.c[j] = CYCLE_C[(CYCLE_C.indexOf(c.c[j]) + 1) % CYCLE_C.length]; }
    render();
    if (shown) {
      const tots = causes.map(total), best = causes.map((c, i) => [c.n, tots[i]]).sort((a, b) => b[1] - a[1]).slice(0, 2);
      root.querySelector("[data-fb]").className = "yama-feedback";
      root.querySelector("[data-fb]").innerHTML = `Avec ces notes, on retient : <strong>${esc(best[0][0])}</strong> (${best[0][1]}) et <strong>${esc(best[1][0])}</strong> (${best[1][1]}).`;
    }
  });
  root.querySelector("[data-show]").addEventListener("click", (e) => {
    shown = true; e.target.remove(); render();
    const c = causes[0], t = total(c);
    root.querySelector("[data-fb]").className = "yama-feedback ok";
    root.querySelector("[data-fb]").innerHTML = `Première ligne : ${c.c.map((v, k) => `${v} × ${crit[k].w}`).join(" + ")} = <strong>${t}</strong>.
      On retient les <strong>deux totaux les plus élevés</strong> (surlignés). Change maintenant une note ou une pondération pour voir le classement bouger.`;
  });
  render();
}

/* =====================================================================
   PDCA · 3. La matrice efficacité-faisabilité (nuage de points)
   ===================================================================== */
export const EF_IDEAS = [
  { n: 1, t: "Refaire les étiquettes d'emplacement, en grand", e: 4, f: 4 },
  { n: 2, t: "Séparer les références qui se ressemblent", e: 4, f: 3 },
  { n: 3, t: "Changer de logiciel de gestion d'entrepôt", e: 3, f: 1 },
  { n: 4, t: "Afficher un rappel « vérifier la référence » au poste", e: 2, f: 4 },
  { n: 5, t: "Recruter deux préparateurs de plus", e: 2, f: 1 },
];
export function efMatrixSVG() {
  const S = 46, X0 = 56, Y0 = 22;
  const px = (f) => X0 + (f - 0.5) * S, py = (e) => Y0 + (4.5 - e) * S;
  return `<svg viewBox="0 0 300 286" class="ef-svg" role="img" aria-label="Matrice efficacité-faisabilité : cinq idées placées sur une grille 4 × 4">
    <rect x="${X0 + 2 * S}" y="${Y0}" width="${2 * S}" height="${2 * S}" fill="var(--va-soft)"/>
    ${[0, 1, 2, 3, 4].map((k) => `<path d="M${X0 + k * S} ${Y0} V${Y0 + 4 * S} M${X0} ${Y0 + k * S} H${X0 + 4 * S}" stroke="var(--border)" stroke-width="1"/>`).join("")}
    ${[1, 2, 3, 4].map((k) => `<text x="${px(k)}" y="${Y0 + 4 * S + 18}" text-anchor="middle" font-size="12" fill="var(--text-2)">${k}</text><text x="${X0 - 10}" y="${py(k) + 4}" text-anchor="end" font-size="12" fill="var(--text-2)">${k}</text>`).join("")}
    <text x="${X0 + 2 * S}" y="${Y0 + 4 * S + 38}" text-anchor="middle" font-size="13" font-weight="700" fill="var(--heading)">Faisabilité →</text>
    <text transform="translate(16 ${Y0 + 2 * S}) rotate(-90)" text-anchor="middle" font-size="13" font-weight="700" fill="var(--heading)">Efficacité →</text>
    <text x="${X0 + 3 * S}" y="${Y0 - 4}" text-anchor="middle" font-size="11" font-weight="700" fill="var(--va)">à lancer</text>
    ${EF_IDEAS.map((i) => `<circle cx="${px(i.f)}" cy="${py(i.e)}" r="14" fill="var(--slate)"/><text x="${px(i.f)}" y="${py(i.e) + 5}" text-anchor="middle" font-family="Poppins" font-weight="700" font-size="14" fill="#fff">${i.n}</text>`).join("")}
  </svg>`;
}

/* =====================================================================
   PDCA · 4. Cinq pièges classiques (cartes à retourner)
   ===================================================================== */
const PITFALLS = [
  ["Sauter à la solution", "Partir d'une solution préférée plutôt que d'un problème défini.", "Décrire le problème, puis chercher les causes, avant de proposer des actions."],
  ["Agir sans cible", "Aucune valeur cible écrite avant d'agir : on réinterprète le résultat après coup.", "Fixer un objectif SMART et la cible de chaque indicateur avant d'agir."],
  ["Tout déployer d'un coup", "Confondre le Do avec le déploiement complet.", "Tester à petite échelle quand c'est possible, puis étendre."],
  ["Un Check réduit à « objectif atteint ? »", "Constater le résultat sans expliquer l'écart.", "Comparer au prévu, et chercher pourquoi quand l'écart persiste."],
  ["Oublier l'Act", "Aucun standard, aucun partage : le gain se perd.", "Standardiser, partager, et décider : adopter, adapter ou abandonner."],
];
// items : [titre, description, réflexe, étiquette ?] (HTML autorisé dans la description et le réflexe).
export function mountPitfalls(root, { title = "Cinq pièges classiques du PDCA", intro = "Touche un piège pour découvrir le bon réflexe.", items = PITFALLS } = {}) {
  root.innerHTML = `
    <div class="lab-head"><span class="tag">Cartes</span><h3>${esc(title)}</h3></div>
    <p class="muted">${intro}</p>
    <div class="pit-grid">${items.map(([t, d, r, lab], i) => `
      <button class="pit" data-i="${i}" aria-pressed="false">
        <span class="pit-face pit-front"><span class="eyebrow" style="color:var(--waste)">${lab || `Piège ${i + 1}`}</span><strong>${t}</strong><small>${d}</small><span class="pit-tap">Le réflexe ↻</span></span>
        <span class="pit-face pit-back"><span class="eyebrow">Le réflexe</span><strong>${r}</strong></span>
      </button>`).join("")}</div>`;
  root.querySelector(".pit-grid").addEventListener("click", (e) => {
    const b = e.target.closest(".pit"); if (!b) return;
    b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") !== "true");
  });
}

/* =====================================================================
   A3 · La feuille A3 : chaque case et sa place dans le PDCA
   ===================================================================== */
export const A3_BOXES = [
  { id: "contexte", n: 1, t: "Contexte", ph: "P", side: "l", d: "Pourquoi ce sujet compte : l'enjeu pour le client, l'équipe ou l'entreprise. Deux ou trois lignes suffisent." },
  { id: "actuel", n: 2, t: "Situation actuelle", ph: "P", side: "l", d: "Le problème décrit avec des faits et des chiffres (QQOQCCP), si possible avec un graphique. Il se résume en une ou deux phrases." },
  { id: "objectif", n: 3, t: "Objectif", ph: "P", side: "l", d: "La cible, chiffrée et datée : un objectif SMART." },
  { id: "causes", n: 4, t: "Analyse des causes", ph: "P", side: "l", d: "Les causes racines : Ishikawa, 5 pourquoi, puis les causes retenues (matrice de cause à effet)." },
  { id: "actions", n: 5, t: "Contre-mesures et plan d'actions", ph: "D", side: "r", d: "Les actions contre chaque cause retenue : quoi, qui, pour quand. On parle de contre-mesures : leur effet reste à vérifier." },
  { id: "suivi", n: 6, t: "Suivi des résultats", ph: "C", side: "r", d: "Les indicateurs : situation initiale, cible, résultat obtenu. Si l'écart persiste, on cherche pourquoi." },
  { id: "standard", n: 7, t: "Standardiser et partager", ph: "A", side: "r", d: "Ce qui devient le nouveau standard, et à qui on le transmet (yokoten). Les points encore ouverts." },
];
export function mountA3Sheet(root) {
  let cur = null; const seen = new Set();
  root.innerHTML = `
    <div class="lab-head"><span class="tag">Schéma</span><h3>Une feuille A3, case par case</h3></div>
    <p class="muted">Une version courante de l'A3, qui suit le PDCA : on lit à gauche, puis à droite. Touche chaque case.</p>
    <div class="a3-sheet">
      <div class="a3-title"><strong>Titre : le problème en quelques mots</strong><span>Auteur · équipe · date</span></div>
      <div class="a3-cols" data-cols></div>
    </div>
    <div data-detail></div>`;
  function render() {
    const box = (b) => `<button class="a3-box${cur === b.n ? " on" : ""}${seen.has(b.n) ? " seen" : ""}" data-n="${b.n}" aria-pressed="${cur === b.n}">
      <span class="a3-ph sp-${b.ph.toLowerCase()}">${b.ph}</span><span class="pr-n">${b.n}</span><strong>${b.t}</strong></button>`;
    root.querySelector("[data-cols]").innerHTML = `
      <div class="a3-col"><span class="a3-col-h">Plan · comprendre</span>${A3_BOXES.filter((b) => b.side === "l").map(box).join("")}</div>
      <div class="a3-col"><span class="a3-col-h">Do · Check · Act · agir</span>${A3_BOXES.filter((b) => b.side === "r").map(box).join("")}</div>`;
    const b = A3_BOXES.find((x) => x.n === cur);
    const html = b
      ? `<div class="card pr-detail reveal"><span class="eyebrow">Case ${b.n} · ${b.ph === "P" ? "Plan" : b.ph === "D" ? "Do" : b.ph === "C" ? "Check" : "Act"}</span><h4 style="margin:4px 0 6px">${b.t}</h4><p style="margin:0">${b.d}</p></div>`
      : `<p class="muted" style="margin:10px 0 0">${seen.size === A3_BOXES.length ? "Tu as fait le tour de la feuille." : "Commence par la case 1."}</p>`;
    // Sur mobile (une seule colonne), l'explication s'ouvre juste sous la case touchée ; sinon sous la feuille.
    const cols = root.querySelector("[data-cols]");
    const oneCol = getComputedStyle(cols).gridTemplateColumns.split(" ").filter(Boolean).length < 2;
    root.querySelector("[data-detail]").innerHTML = b && oneCol ? "" : html;
    if (b && oneCol) cols.querySelector(`[data-n="${b.n}"]`).insertAdjacentHTML("afterend", `<div class="a3-inline">${html}</div>`);
  }
  root.querySelector("[data-cols]").addEventListener("click", (e) => {
    const b = e.target.closest("[data-n]"); if (!b) return;
    const n = +b.dataset.n;
    cur = cur === n ? null : n; if (cur !== null) seen.add(cur);
    render();
    const d = root.querySelector(".a3-inline, [data-detail] .pr-detail");
    if (d && d.getBoundingClientRect().bottom > innerHeight) d.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });
  let w = innerWidth;
  addEventListener("resize", () => { if (cur !== null && innerWidth !== w && root.isConnected) { w = innerWidth; render(); } });
  render();
}

/* =====================================================================
   SMED · 1. Le dilemme des séries : capacité ou stock ?
   ===================================================================== */
export function mountSeries(root) {
  const DAY = 480;                                   // minutes de production possibles par jour, cadence 1 pièce / min
  let n = 2, t = 60;
  root.innerHTML = `
    <div class="lab-head"><span class="tag">Labo</span><h3>Séries longues ou séries courtes ?</h3></div>
    <p class="muted">Une machine tourne 480 minutes par jour, à une pièce par minute, et fabrique plusieurs produits. Chaque changement de produit l'arrête.
    Choisis le nombre de séries par jour et la durée d'un changement.</p>
    <div class="ser-ctl">
      <div><span class="ser-l">Séries par jour</span><div class="seg" data-n>${[1, 2, 4, 8].map((x) => `<button data-v="${x}" aria-pressed="${x === n}">${x}</button>`).join("")}</div></div>
      <div><span class="ser-l">Durée d'un changement</span><div class="seg" data-t>${[60, 30, 9].map((x) => `<button data-v="${x}" aria-pressed="${x === t}">${x} min</button>`).join("")}</div></div>
    </div>
    <div class="ser-bar" data-bar aria-hidden="true"></div>
    <div class="ser-legend"><span><i style="background:var(--va)"></i>Production</span><span><i style="background:var(--amber)"></i>Changement de série (machine arrêtée)</span></div>
    <div class="ser-kpis" data-kpis></div>
    <p class="yama-feedback" data-fb></p>`;
  function render() {
    const ch = Math.min(DAY, n * t), prod = DAY - ch, lot = prod / n;
    root.querySelector("[data-bar]").innerHTML = Array.from({ length: n }, () =>
      `<span class="ser-ch" style="flex:${t}"></span><span class="ser-pr" style="flex:${Math.max(0, prod / n)}"></span>`).join("");
    root.querySelector("[data-kpis]").innerHTML = `
      <div><span class="mono">${fr(prod)} min</span><small>de production (${fr(prod / DAY * 100)} %)</small></div>
      <div><span class="mono">${fr(lot)}</span><small>pièces par série</small></div>
      <div><span class="mono">≈ ${fr(lot / 2)}</span><small>pièces en stock en moyenne</small></div>`;
    const fb = root.querySelector("[data-fb]");
    if (t === 9) { fb.className = "yama-feedback ok"; fb.innerHTML = n >= 4
      ? `Avec un changement de moins de 10 minutes, on enchaîne <strong>${n} petites séries</strong> en gardant ${fr(prod / DAY * 100)} % de capacité : c'est le but du SMED, produire en juste-à-temps.`
      : `Le changement est court : tu peux multiplier les séries pour réduire les stocks sans perdre beaucoup de capacité. Essaie 8 séries.`; }
    else if (n * t >= DAY / 2) { fb.className = "yama-feedback ko"; fb.innerHTML = `Des séries courtes avec des changements longs : la machine passe ${fr(ch / DAY * 100)} % de la journée à l'arrêt. <strong>La capacité s'effondre.</strong>`; }
    else if (n <= 2) { fb.className = "yama-feedback"; fb.innerHTML = `Peu de changements : la capacité est préservée, mais chaque série fait ${fr(lot)} pièces. <strong>Les stocks gonflent</strong>, et le client attend son produit.`; }
    else { fb.className = "yama-feedback"; fb.innerHTML = `Compromis : plus de séries réduisent le stock, mais chaque changement coûte ${t} minutes de production. Que se passe-t-il avec un changement de 9 minutes ?`; }
  }
  root.querySelector("[data-n]").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; n = +b.dataset.v; root.querySelectorAll("[data-n] button").forEach((x) => x.setAttribute("aria-pressed", x === b)); render(); });
  root.querySelector("[data-t]").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; t = +b.dataset.v; root.querySelectorAll("[data-t] button").forEach((x) => x.setAttribute("aria-pressed", x === b)); render(); });
  render();
}

/* =====================================================================
   SMED · 2. Le simulateur de changement de série (presse à injecter)
   ext : "avant" ou "après" si l'opération peut devenir externe ; lever : levier de réduction.
   ===================================================================== */
const OPS = [
  { t: "Aller chercher le nouveau moule au magasin", d: 8, ext: "avant", q: "Aurait-on pu le faire avant la fin de la série précédente ? Oui.", lever: "prep", d2: 3 },
  { t: "Rassembler les outils de serrage", d: 5, ext: "avant", q: "Aurait-on pu le faire avant ? Oui : les outils se préparent machine en marche.", lever: "prep", d2: 1 },
  { t: "Préchauffer le nouveau moule", d: 15, ext: "avant", q: "Peut-on le faire machine en route ? Oui, sur un poste de préchauffage à côté de la presse." },
  { t: "Desserrer et sortir l'ancien moule (12 vis)", d: 10, lever: "serrage", d2: 2, why: "La presse doit être arrêtée pour sortir le moule." },
  { t: "Mettre en place et serrer le nouveau moule (12 vis)", d: 12, lever: "serrage", d2: 3, why: "On ne monte pas un moule dans une presse en marche." },
  { t: "Régler la position du moule par tâtonnements", d: 12, lever: "reglage", d2: 3, why: "Le réglage se fait moule en place, machine arrêtée." },
  { t: "Faire des pièces d'essai et ajuster", d: 10, lever: "reglage", d2: 3, why: "Les essais se font sur la presse : la nouvelle série n'a pas encore démarré." },
  { t: "Ramener l'ancien moule au magasin", d: 6, ext: "après", q: "Pourrait-on le faire après le démarrage de la nouvelle série ? Oui.", lever: "prep", d2: 3 },
  { t: "Remplir la fiche de changement", d: 3, ext: "après", q: "Pourrait-on le faire après le démarrage ? Oui." },
];
const LEVERS = [
  { id: "serrage", step: 5, t: "Serrages rapides", d: "Brides à came au lieu de 12 vis : un ou deux mouvements, sans outil." },
  { id: "reglage", step: 5, t: "Réduire les réglages", d: "Positions standard figées par crans et butées : le moule tombe juste du premier coup." },
  { id: "duo", step: 5, t: "Travailler à deux", d: "Deux opérateurs synchronisés, un de chaque côté de la presse." },
  { id: "prep", step: 6, t: "Chariot de changement", d: "Moule, outils et pièces préparés sur un chariot rangé à côté de la presse." },
];
export function mountChangeover(root) {
  let ext, on, fbAt = null;     // fbAt : où afficher la remarque (sous l'opération touchée, ou sous les leviers)
  const reset = () => { ext = OPS.map(() => false); on = new Set(); fbAt = null; };
  reset();
  root.innerHTML = `
    <div class="lab-head"><span class="tag">Simulateur</span><h3>À toi de jouer : un changement de moule en moins de 10 minutes</h3></div>
    <p class="muted">Une presse à injecter change de moule. Aujourd'hui, <strong>tout se fait machine arrêtée</strong>.
    Étape 4 : bascule en externe ce qui peut l'être. Étapes 5 et 6 : active ensuite les leviers de réduction.</p>
    <div class="co-gauge" data-gauge></div>
    <div class="ser-legend co-legend"><span><i style="background:var(--slate-2)"></i>Externe, avant l'arrêt</span><span><i style="background:var(--waste)"></i>Interne, machine arrêtée</span><span><i style="background:var(--nvne)"></i>Externe, après le redémarrage</span></div>
    <h4 class="co-h">Étape 4 · Interne ou externe ?</h4>
    <div class="co-ops" data-ops></div>
    <h4 class="co-h">Étapes 5 et 6 · Réduire</h4>
    <div class="co-levers" data-levers></div>
    <p class="yama-feedback" data-fb>Pour chaque opération, pose les trois questions : peut-on le faire machine en route ? Avant la fin de la série précédente ? Après le démarrage de la suivante ?</p>
    <div class="lab-controls"><button class="btn btn-ghost btn-sm" data-reset>Recommencer</button></div>`;
  const fb = root.querySelector("[data-fb]");
  const dur = (o) => (o.lever && on.has(o.lever) ? o.d2 : o.d);
  function times() {
    let inner = 0, before = 0, after = 0;
    OPS.forEach((o, i) => { const d = dur(o); if (!ext[i]) inner += d; else if (o.ext === "avant") before += d; else after += d; });
    if (on.has("duo")) inner = inner * 0.6;
    return { inner, before, after };
  }
  function render() {
    const { inner, before, after } = times(), max = 81;
    const ok = inner < 10;
    root.querySelector("[data-gauge]").innerHTML = `
      <div class="co-big ${ok ? "ok" : ""}"><span class="mono">${fr(inner, 1)} min</span><small>de machine arrêtée : le temps de changement</small></div>
      <div class="co-track">
        <span class="co-seg co-before" style="width:${before / max * 100}%" title="Externe avant"></span>
        <span class="co-seg co-inner" style="width:${inner / max * 100}%"></span>
        <span class="co-seg co-after" style="width:${after / max * 100}%" title="Externe après"></span>
        <span class="co-target" style="left:${before / max * 100 + 10 / max * 100}%"><em>10 min</em></span>
      </div>`;
    fb.remove();
    root.querySelector("[data-ops]").innerHTML = OPS.map((o, i) => `
      <div class="co-op${ext[i] ? " is-ext" : ""}" data-i="${i}">
        <span class="co-t">${esc(o.t)}</span><span class="mono co-d">${dur(o)} min</span>
        <div class="seg" role="group" aria-label="Type d'opération"><button data-v="int" aria-pressed="${!ext[i]}">Interne</button><button data-v="ext" aria-pressed="${ext[i]}">Externe</button></div>
      </div>`).join("");
    root.querySelector("[data-levers]").innerHTML = LEVERS.map((l) => `
      <button class="co-lever" data-l="${l.id}" aria-pressed="${on.has(l.id)}"><span class="eyebrow">Étape ${l.step}</span><strong>${l.t}</strong><small>${l.d}</small></button>`).join("");
    // La remarque s'affiche juste sous ce qu'on vient de toucher, pour qu'on la voie sans défiler.
    if (fbAt === null) root.querySelector("[data-ops]").before(fb);
    else if (fbAt >= 0) root.querySelector(`[data-ops] [data-i="${fbAt}"]`).after(fb);
    else root.querySelector("[data-levers]").after(fb);
  }
  // La jauge reste visible sous l'en-tête (et la barre de sections sur mobile) pendant qu'on fait défiler l'exercice.
  function stickTop() {
    const bars = matchMedia("(max-width: 960px)").matches ? ".topbar, header, .toc" : ".topbar, header";   // sur PC, le sommaire est une colonne latérale
    const top = [...document.querySelectorAll(bars)].filter((e) => getComputedStyle(e).position === "sticky")
      .reduce((m, e) => Math.max(m, e.getBoundingClientRect().height + (parseFloat(getComputedStyle(e).top) || 0)), 0);
    root.querySelector("[data-gauge]").style.top = `${top + 6}px`;
  }
  addEventListener("resize", () => { if (root.isConnected) stickTop(); });
  root.querySelector("[data-ops]").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    const i = +b.closest("[data-i]").dataset.i, o = OPS[i];
    fbAt = i;
    if (b.dataset.v === "ext") {
      if (!o.ext) { fb.className = "yama-feedback ko"; fb.innerHTML = `<strong>Impossible :</strong> ${o.why} C'est une opération interne : on la <strong>réduira</strong> à l'étape 5.`; render(); return; }
      ext[i] = true; fb.className = "yama-feedback ok"; fb.innerHTML = `✓ ${o.q} L'opération passe en externe, <strong>${o.ext} l'arrêt</strong> : elle ne pèse plus sur le temps de changement.`;
    } else { ext[i] = false; fb.className = "yama-feedback"; fb.innerHTML = "L'opération repasse en interne."; }
    render(); done();
  });
  root.querySelector("[data-levers]").addEventListener("click", (e) => {
    const b = e.target.closest("[data-l]"); if (!b) return;
    const id = b.dataset.l;
    fbAt = -1;
    on.has(id) ? on.delete(id) : on.add(id);
    const l = LEVERS.find((x) => x.id === id);
    fb.className = "yama-feedback"; fb.innerHTML = on.has(id)
      ? `<strong>${l.t}</strong> activé. ${id === "prep" ? "Il raccourcit les opérations externes : elles restent hors de l'arrêt, mais la préparation est plus rapide." : "Il réduit le temps machine arrêtée."}`
      : `<strong>${l.t}</strong> désactivé.`;
    render(); done();
  });
  function done() {
    const { inner } = times();
    if (inner < 10) { fb.className = "yama-feedback ok"; fb.innerHTML = `🎉 <strong>Changement en ${fr(inner, 1)} minutes</strong>, contre 81 au départ : moins de 10 minutes, c'est un SMED.
      Il reste à écrire le <strong>standard</strong> du nouveau changement, et à le mesurer de la même façon.`; }
  }
  root.querySelector("[data-reset]").addEventListener("click", () => { reset(); fb.className = "yama-feedback"; fb.innerHTML = "Tout est revenu en interne."; render(); });
  render(); stickTop();
}

/* =====================================================================
   PDCA · Associer chaque outil à son étape (glisser-déposer ou toucher)
   ===================================================================== */
/**
 * @param {HTMLElement} root
 * @param {{title: string, intro?: string, steps: {tag: string, t: string}[], tools: {t: string, a: number, why?: string}[]}} cfg
 *   `a` est l'index (0…) de l'étape attendue ; une seule case par étape.
 */
export function mountToolMatch(root, cfg) {
  const tools = shuffle(cfg.tools.map((x, i) => ({ ...x, id: i })));
  const nSlots = cfg.slots ?? cfg.steps.length;
  const place = Array.from({ length: nSlots }, () => null);   // place[case] = id de l'élément
  const N = { pool: "Outils à placer", all: "Tous les outils sont placés", drop: "Glisser un outil ici", ...cfg.nouns };
  let sel = null, checked = false;
  const fits = (t, i) => (Array.isArray(t.a) ? t.a.includes(i) : t.a === i);

  root.innerHTML = `
    <div class="lab-head"><span class="tag">Exercice</span><h3>${esc(cfg.title)}</h3></div>
    ${cfg.intro ? `<p class="muted">${cfg.intro}</p>` : ""}
    ${cfg.before || ""}
    <div class="tm-pool" data-pool aria-label="${esc(N.pool)}"></div>
    ${cfg.board || `<div class="tm-grid">
      <div class="tm-h">Étape</div><div class="tm-h">Outil</div>
      ${cfg.steps.map((s, i) => `<div class="tm-step"><span class="tm-id"><span class="sp-tag sp-${s.tag.toLowerCase()}">${s.tag}</span><b>${i + 1}</b></span><span>${esc(s.t)}</span></div>
        <div class="tm-slot" data-slot="${i}" role="button" tabindex="0" aria-label="Étape ${i + 1} : déposer un outil ici"></div>`).join("")}
    </div>`}
    <div class="lab-controls">
      <button class="btn btn-primary" data-act="check" disabled>Vérifier</button>
      <button class="btn btn-ghost btn-sm" data-act="reset">Recommencer</button>
      <span data-score class="mono"></span>
    </div>`;
  const pool = root.querySelector("[data-pool]");
  const chip = (t) => `<button type="button" class="tm-chip${sel === t.id ? " sel" : ""}" data-id="${t.id}">${esc(t.t)}</button>`;

  function render() {
    const placed = new Set(place.filter((x) => x !== null));
    const left = tools.filter((t) => !placed.has(t.id));
    pool.innerHTML = left.length ? left.map(chip).join("")
      : `<span class="tm-empty">${N.all}${checked ? "" : " : vérifie"}.</span>`;
    root.querySelectorAll("[data-slot]").forEach((el) => {
      const i = +el.dataset.slot, id = place[i];
      const t = tools.find((x) => x.id === id);
      el.innerHTML = t ? chip(t) : `<span class="tm-ph">${sel !== null ? "Toucher pour déposer" : N.drop}</span>`;
      el.classList.toggle("filled", !!t);
      el.classList.toggle("ready", sel !== null && !checked);
      el.classList.remove("ok", "ko");
      el.parentNode.querySelector(`[data-fb="${i}"]`)?.remove();
    });
    root.querySelector('[data-act="check"]').disabled = place.some((x) => x === null) || checked;
    if (checked) showResult();
  }

  function drop(id, slot) {          // slot = index d'étape, ou null pour le réservoir
    if (checked) return;
    const from = place.indexOf(id);
    if (from >= 0) place[from] = null;
    if (slot !== null) {
      if (place[slot] !== null && from >= 0) place[from] = place[slot];   // échange entre deux cases
      place[slot] = id;
    }
    sel = null; render();
  }

  function showResult() {
    let ok = 0;
    root.querySelectorAll("[data-slot]").forEach((el) => {
      const i = +el.dataset.slot, t = tools.find((x) => x.id === place[i]);
      const good = t && fits(t, i); ok += !!good;
      el.classList.add(good ? "ok" : "ko");
      // Plusieurs cases peuvent accepter le même élément (a = liste de cases) : on propose un élément encore mal placé.
      const cands = tools.filter((x) => fits(x, i));
      const want = good ? t : cands.find((x) => { const at = place.indexOf(x.id); return !(at >= 0 && fits(x, at)); }) || cands[0];
      el.insertAdjacentHTML("afterend", `<div class="tm-fb ${good ? "ok" : "ko"}" data-fb="${i}">${good ? "✓" : `✗ Ici : <strong>${esc(want.t)}</strong>.`} ${esc(want.why || "")}</div>`);
    });
    root.querySelector("[data-score]").innerHTML = `<span class="${ok === tools.length ? "result-ok" : ""}">${ok} / ${tools.length} bien placés</span>`;
  }

  // Toucher : sélectionner un outil, puis toucher une case (ou le réservoir pour le reprendre).
  root.addEventListener("click", (e) => {
    if (checked || dragged) { dragged = false; return; }
    const c = e.target.closest(".tm-chip"), slot = e.target.closest("[data-slot]");
    if (c && !slot) { sel = sel === +c.dataset.id ? null : +c.dataset.id; render(); return; }
    if (slot) {
      const i = +slot.dataset.slot;
      if (sel !== null) drop(sel, i);
      else if (c) drop(+c.dataset.id, null);          // toucher un outil placé le renvoie dans le réservoir
      return;
    }
    if (e.target.closest("[data-pool]") && sel !== null) { sel = null; render(); }
  });
  root.addEventListener("keydown", (e) => {
    const slot = e.target.closest?.("[data-slot]");
    if (slot && (e.key === "Enter" || e.key === " ") && sel !== null) { e.preventDefault(); drop(sel, +slot.dataset.slot); }
  });

  // Glisser-déposer (souris et doigt) avec les Pointer Events.
  let drag = null, dragged = false;
  root.addEventListener("pointerdown", (e) => {
    const c = e.target.closest(".tm-chip");
    if (!c || checked || e.button > 0) return;
    drag = { id: +c.dataset.id, el: c, x: e.clientX, y: e.clientY, ghost: null, over: null };
    window.addEventListener("pointermove", move, { passive: false });
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
  });
  function move(e) {
    if (!drag) return;
    if (!drag.ghost) {
      if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return;
      const r = drag.el.getBoundingClientRect();
      drag.ghost = drag.el.cloneNode(true);
      drag.ghost.classList.add("tm-ghost");
      Object.assign(drag.ghost.style, { width: `${r.width}px`, left: `${r.left}px`, top: `${r.top}px` });
      drag.dx = e.clientX - r.left; drag.dy = e.clientY - r.top;
      document.body.appendChild(drag.ghost);
      drag.el.classList.add("dragging");
    }
    e.preventDefault();
    drag.cx = e.clientX; drag.cy = e.clientY;
    drag.ghost.style.left = `${e.clientX - drag.dx}px`; drag.ghost.style.top = `${e.clientY - drag.dy}px`;
    hover();
    if (!drag.raf) drag.raf = requestAnimationFrame(autoScroll);
  }
  function hover() {
    const under = document.elementFromPoint(drag.cx, drag.cy);
    const target = under?.closest("[data-slot], [data-pool]");
    const over = target && root.contains(target) ? target : null;
    if (over !== drag.over) { drag.over?.classList.remove("over"); over?.classList.add("over"); drag.over = over; }
  }
  // Près du haut ou du bas de l'écran, la page défile toute seule pour atteindre les cases hors champ.
  function autoScroll() {
    if (!drag?.ghost) return;
    const edge = 80, y = drag.cy;
    const v = y < edge ? -(edge - y) / 3 : y > innerHeight - edge ? (y - (innerHeight - edge)) / 3 : 0;
    if (v) { scrollBy(0, v); hover(); }
    drag.raf = requestAnimationFrame(autoScroll);
  }
  function end() {
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerup", end);
    window.removeEventListener("pointercancel", end);
    if (!drag) return;
    if (drag.ghost) {
      cancelAnimationFrame(drag.raf);
      drag.ghost.remove(); drag.el.classList.remove("dragging"); drag.over?.classList.remove("over");
      dragged = true;
      if (drag.over) drop(drag.id, drag.over.dataset.slot !== undefined ? +drag.over.dataset.slot : null);
      setTimeout(() => { dragged = false; }, 0);
    }
    drag = null;
  }

  root.querySelector('[data-act="check"]').addEventListener("click", () => { checked = true; sel = null; render(); });
  root.querySelector('[data-act="reset"]').addEventListener("click", () => {
    place.fill(null); sel = null; checked = false; root.querySelector("[data-score]").textContent = ""; render();
  });
  render();
}
