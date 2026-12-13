// Labos du chapitre 1 « Comprendre le Lean » : frise, iceberg, 5 principes, construire la maison, autres maisons.
import { esc, shuffle } from "../util.js";

/* =====================================================================
   1. Frise : remettre l'histoire du Lean dans l'ordre
   ===================================================================== */
const EVENTS = [
  { y: "1896", t: "Sakichi Toyoda invente le métier à tisser automatique", n: "Il s'arrête seul quand un fil casse : l'idée du jidoka est née.", h: "On remonte à la fin du XIXᵉ siècle, avant l'automobile : tout commence dans le textile." },
  { y: "1914", t: "Henry Ford met en place des chaînes en flux continu à Highland Park (modèle T)", n: "La production de masse : le modèle tayloriste-fordien.", h: "Juste avant la Première Guerre mondiale, l'automobile américaine invente la production de masse." },
  { y: "1937", t: "Kiichiro Toyoda crée Toyota Motor Corporation", n: "Le constructeur qui donnera son nom au système de production Toyota (TPS).", h: "Entre les deux guerres, une entreprise de métiers à tisser se lance dans l'automobile." },
  { y: "1945", t: "L'industrie japonaise est en faillite", n: "Tout est à reconstruire, avec peu de moyens : impossible de copier la production de masse.", h: "Fin de la Seconde Guerre mondiale : le Japon sort ruiné du conflit." },
  { y: "Années 50", t: "Deming et Juran enseignent la qualité au Japon ; Eiji Toyoda et Ohno visitent les États-Unis", n: "Le TPS se construit à partir de ces apprentissages.", h: "Pour se reconstruire, le Japon apprend : des experts américains viennent, des dirigeants japonais partent observer." },
  { y: "1973", t: "Premier choc pétrolier : les constructeurs japonais abordent l'Occident", n: "Leur efficacité attire l'attention du monde entier.", h: "Une crise mondiale de l'énergie rend précieuses les voitures sobres et fiables." },
  { y: "1990", t: "Le MIT (Womack, Jones, Roos) théorise le modèle : naissance du Lean", n: "Le mot « lean » vient de leur livre « The Machine That Changed the World ».", h: "Des chercheurs américains étudient pourquoi l'automobile japonaise réussit, et lui donnent un nom." },
  { y: "1996", t: "Le livre « Lean Thinking » formule les 5 principes du Lean", n: "Womack et Jones : de la valeur à la perfection.", h: "Dernière étape : les mêmes auteurs transforment le modèle en une démarche applicable partout." },
];
const EXTRA = [
  { y: "1940–1945", t: "Programme TWI (Training Within Industry) aux États-Unis", after: "1937" },
  { y: "Années 70", t: "Le TPS se structure ; Shigeo Shingo développe le SMED et le poka-yoke", after: "Années 50" },
  { y: "Aujourd'hui", t: "Le Lean n'a plus de frontières : tous les secteurs l'appliquent", after: "1996" },
];

const TL_END = `En gris, trois repères de plus.
      Le Lean naît d'un système industriel japonais (le TPS), construit en réponse à une contrainte forte et nourri par des idées venues d'ailleurs (Ford, Deming, TWI),
      puis théorisé par le MIT. Aujourd'hui, il s'applique partout : <strong>produire, c'est créer</strong> un produit, un service ou une information.`;
export function mountTimeline(root, { events = EVENTS, extra = EXTRA, title = "Une histoire de plus d'un siècle", end = TL_END } = {}) {
  const EVENTS = events, EXTRA = extra;
  const pool = shuffle(EVENTS.map((e, i) => ({ ...e, i })));
  let next = 0, errs = 0, stepErrs = 0, showHint = false, fb = "";
  const wrong = new Set();
  root.innerHTML = `
    <div class="lab-head"><span class="tag">Exercice</span><h3>${esc(title)}</h3></div>
    <p class="muted">Touche les événements <strong>dans l'ordre chronologique</strong>, du plus ancien au plus récent. Chacun rejoint la frise avec sa date.</p>
    <div class="tl-wrap">
      <ol class="tl-line" data-line></ol>
      <div><div class="tl-askrow"><p class="tl-ask" data-ask></p><button class="btn btn-ghost btn-sm" data-hint>💡 Indice</button></div>
        <p class="tl-hint" data-hinttxt hidden></p><div data-fb></div><div class="tl-pool" data-pool></div></div>
    </div>
    <div data-end></div>`;
  function render() {
    const placed = EVENTS.slice(0, next);
    const all = next === EVENTS.length;
    const rows = all
      ? [...EVENTS].flatMap((e) => [e, ...EXTRA.filter((x) => x.after === e.y).map((x) => ({ ...x, extra: true }))])
      : placed;
    root.querySelector("[data-line]").innerHTML = rows.map((e, k) => `<li class="${e.extra ? "extra" : ""}${!all && k === placed.length - 1 ? " reveal" : ""}">
      <span class="tl-year mono">${e.y}</span><span class="tl-txt">${esc(e.t)}${e.n ? `<small>${esc(e.n)}</small>` : ""}</span></li>`).join("")
      || `<li class="tl-empty"><span class="tl-txt muted">La frise est vide : quel événement vient en premier ?</span></li>`;
    root.querySelector("[data-ask]").textContent = all ? "" : next === 0 ? "Quel est le plus ancien ?" : "Et ensuite ?";
    const help = stepErrs >= 2;
    root.querySelector("[data-hint]").hidden = all || showHint || help;
    const ht = root.querySelector("[data-hinttxt]");
    ht.hidden = all || !(showHint || help);
    if (!all) ht.innerHTML = `<strong>Indice :</strong> ${esc(EVENTS[next].h)}`
      + (help ? `<br><strong>Indication :</strong> la bonne réponse est entourée en orange.` : "");
    root.querySelector("[data-pool]").innerHTML = pool.filter((e) => e.i >= next).map((e) =>
      `<button class="iw-opt${wrong.has(e.i) ? " shake" : ""}${help && e.i === next ? " tl-good" : ""}" data-ev="${e.i}">${esc(e.t)}</button>`).join("");
    root.querySelector("[data-fb]").innerHTML = fb;
    root.querySelector(".tl-wrap").classList.toggle("done", all);
    root.querySelector("[data-end]").innerHTML = all ? `
      <div class="callout reveal"><p><strong>Frise complète${errs ? ` (${errs} erreur${errs > 1 ? "s" : ""})` : ", sans erreur"}.</strong> ${end}</p></div>` : "";
  }
  root.querySelector("[data-hint]").addEventListener("click", () => { showHint = true; render(); });
  root.querySelector("[data-pool]").addEventListener("click", (e) => {
    const b = e.target.closest("[data-ev]"); if (!b) return;
    const i = +b.dataset.ev;
    wrong.clear();
    if (i === next) { next++; fb = ""; stepErrs = 0; showHint = false; }
    else { errs++; stepErrs++; wrong.add(i); fb = `<span class="yama-feedback ko" style="display:block;margin:0 0 10px;min-height:0">✗ Pas encore : « ${esc(EVENTS[i].t)} » vient plus tard.</span>`; }
    render();
  });
  render();
}

/* =====================================================================
   2. L'iceberg : outils versus management
   ===================================================================== */
const ICE = [
  { t: "Un tableau kanban dans l'atelier", a: "top" },
  { t: "Des étiquettes 5S sur les armoires", a: "top" },
  { t: "Un tableau d'indicateurs affiché", a: "top" },
  { t: "Une cartographie VSM", a: "top" },
  { t: "La façon dont le manager donne un feedback", a: "bot" },
  { t: "Ce que l'on récompense, ou sanctionne", a: "bot" },
  { t: "Les principes partagés par l'équipe", a: "bot" },
  { t: "La manière de piloter la performance du service", a: "bot" },
];
const ICE_END = `<strong>On voit les outils ; on ne voit pas le management.</strong> Les équipes copient facilement les outils, mais
      en comprennent-elles les principes ? Le problème a-t-il été défini et mesuré avant de choisir l'outil ? Sous la surface : comment les managers managent
      leurs équipes et la performance, ce qu'ils récompensent ou sanctionnent, comment ils donnent un feedback. <strong>Sans principes ni management,
      les outils échouent</strong> : c'est le management Lean qui fait durer les gains.`;
export function mountIceberg(root, { items: list = ICE, end = ICE_END } = {}) {
  const ICE = list;
  const items = shuffle(ICE.map((x, i) => ({ ...x, i })));
  const placed = {};
  let fb = "";
  root.innerHTML = `
    <div class="lab-head"><span class="tag">Exercice</span><h3>L'iceberg : ce que l'on voit, ce que l'on ne voit pas</h3></div>
    <p class="muted">Où se trouve chaque élément : <strong>au-dessus de la surface</strong> (on le voit en visitant l'entreprise) ou <strong>dessous</strong> ?</p>
    <div class="ice-grid">
      <div class="ice">
        <div class="ice-top"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M30 100 L44 30 L52 8 L60 34 L72 100Z" fill="#fff" stroke="#A9CBE0" stroke-width=".8"/></svg>
          <span class="ice-label">Outils et méthodes</span><ul data-top></ul></div>
        <div class="ice-bot"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M30 0 L72 0 L90 40 L80 82 L50 100 L16 78 L8 36Z" fill="#E8F4FB" opacity=".9"/></svg>
          <span class="ice-label">Management · système · principes</span><ul data-bot></ul></div>
      </div>
      <div>
        <div class="ice-items" data-items></div>
        <p data-fb></p>
      </div>
    </div>
    <div data-end></div>`;
  function render() {
    const left = items.filter((x) => !(x.i in placed));
    root.querySelector("[data-items]").innerHTML = left.map((x) => `
      <div class="ice-item"><span>${esc(x.t)}</span>
        <div class="seg" role="group" aria-label="Position"><button data-i="${x.i}" data-v="top">Au-dessus</button><button data-i="${x.i}" data-v="bot">Dessous</button></div></div>`).join("")
      || `<p class="result-ok">Les ${ICE.length} éléments sont placés.</p>`;
    ["top", "bot"].forEach((z) => {
      root.querySelector(`[data-${z}]`).innerHTML = ICE.map((x, i) => ({ ...x, i })).filter((x) => placed[x.i] === z)
        .map((x) => `<li class="reveal${x.a === z ? "" : " ko"}">${esc(x.t)}</li>`).join("");
    });
    root.querySelector("[data-fb]").innerHTML = fb;
    root.querySelector("[data-end]").innerHTML = left.length ? "" : `
      <div class="callout reveal"><p>${end}</p></div>`;
  }
  root.querySelector("[data-items]").addEventListener("click", (e) => {
    const b = e.target.closest("[data-i]"); if (!b) return;
    const it = ICE[+b.dataset.i], v = b.dataset.v;
    placed[b.dataset.i] = it.a; // on place toujours au bon endroit, après avoir signalé l'erreur
    fb = v === it.a ? `<span class="yama-feedback ok" style="display:block">✓ ${v === "top" ? "Visible : c'est un outil, une méthode." : "Invisible : cela relève du management et des principes."}</span>`
      : `<span class="yama-feedback ko" style="display:block">✗ « ${esc(it.t)} » est ${it.a === "top" ? "<strong>visible</strong> : un visiteur le remarque tout de suite, c'est un outil" : "<strong>sous la surface</strong> : on ne le voit pas en visitant, c'est le management"}.</span>`;
    render();
  });
  render();
}

/* =====================================================================
   3. Les 5 principes du Lean (Lean Thinking, 1996)
   ===================================================================== */
export const PRINCIPLES = [
  { n: 1, t: "Spécifier la valeur", d: "Ce pour quoi le client est prêt à payer, et le profit que l'entreprise peut tirer de sa relation avec lui.", tools: "VA, NVA, NVNE · questionnaires · interviews" },
  { n: 2, t: "Identifier le flux de valeur", d: "Adopter une vision globale, une vision processus : la suite d'activités qui amène le produit à sa valeur maximale.", tools: "VSM · lead time · PCE" },
  { n: 3, t: "Favoriser l'écoulement", d: "Faire s'enchaîner rapidement les opérations créatrices de valeur, sans interruption et sans gaspillage.", tools: "Muda, muri, mura · flux pièce à pièce · SMED" },
  { n: 4, t: "Tirer les flux", d: "Fabriquer seulement ce qui a été commandé : la production ne démarre qu'à la demande du client (pull).", tools: "Kanban" },
  { n: 5, t: "Viser la perfection", d: "Un objectif inatteignable, mais à viser : changer, s'adapter, entrer dans le cercle vertueux du progrès permanent.", tools: "Kaizen · PDCA" },
];
export function mountPrinciples(root) {
  let cur = null;
  const seen = new Set();
  root.innerHTML = `
    <div class="lab-head"><span class="tag">Schéma</span><h3>Les 5 principes, de la valeur à la perfection</h3></div>
    <p class="muted">Touche chaque principe pour l'ouvrir. Ils s'enchaînent, et le cinquième relance le premier.</p>
    <div class="pr-path" data-path></div>
    <div data-detail></div>`;
  function render() {
    root.querySelector("[data-path]").innerHTML = PRINCIPLES.map((p, i) => `
      <button class="pr-step${cur === i ? " on" : ""}${seen.has(i) ? " seen" : ""}" data-p="${i}" aria-pressed="${cur === i}">
        <span class="pr-n">${p.n}</span><span class="pr-t">${p.t}</span></button>${i < 4 ? `<span class="pr-arrow" aria-hidden="true">→</span>` : ""}`).join("")
      + `<span class="pr-loop" aria-hidden="true">↺ puis on recommence : le progrès permanent</span>`;
    const p = PRINCIPLES[cur];
    root.querySelector("[data-detail]").innerHTML = p ? `
      <div class="card pr-detail reveal"><span class="eyebrow">Principe ${p.n} / 5</span><h4 style="margin:4px 0 6px">${p.t}</h4><p style="margin:0">${p.d}</p>
      <p class="muted" style="margin:8px 0 0"><strong>Outils associés :</strong> ${p.tools}</p></div>`
      : `<p class="muted" style="margin:10px 0 0">${seen.size ? "" : "Commence par le principe 1."}</p>`;
  }
  root.querySelector("[data-path]").addEventListener("click", (e) => {
    const b = e.target.closest("[data-p]"); if (!b) return;
    cur = +b.dataset.p; seen.add(cur); render();
  });
  render();
}

/* =====================================================================
   4. Construire la Maison du Lean (structure, puis outils)
   ===================================================================== */
const HZ = {
  toit: { l: "le toit" }, jat: { l: "le pilier de gauche" }, coeur: { l: "le cœur" }, jidoka: { l: "le pilier de droite" },
  heijunka: { l: "la base de gauche" }, kaizen: { l: "la base du centre" }, standard: { l: "la base de droite" },
};
const PHASES = [
  { title: "La structure", intro: "Place d'abord les grandes pièces de la maison : le toit, les deux piliers et les trois bases.", items: [
    { t: "Qualité · Coût · Délai", z: "toit", why: "Le toit : la performance attendue, ce que toute la maison doit produire.", hint: "C'est le résultat visé, pas un moyen : il couvre toute la maison." },
    { t: "Juste-à-temps", z: "jat", why: "Premier pilier : la bonne quantité, au bon moment.", hint: "C'est l'un des deux piliers : celui du flux, à gauche." },
    { t: "Jidoka", z: "jidoka", why: "Second pilier : ne jamais transmettre un défaut.", hint: "C'est l'un des deux piliers : celui de la qualité, à droite." },
    { t: "Heijunka", z: "heijunka", why: "Sous le juste-à-temps : impossible de tirer un flux qui varie sans cesse, on commence par lisser.", hint: "C'est une base : celle qui permet de tirer le flux. Sous quel pilier ?" },
    { t: "Kaizen", z: "kaizen", why: "Au centre de la base : l'amélioration continue porte toute la maison.", hint: "C'est une base, celle qui soutient tout le reste : au milieu." },
    { t: "Standardisation", z: "standard", why: "Sous le jidoka : sans standard, impossible de savoir ce qu'est un défaut.", hint: "C'est une base : celle qui définit le « bon » travail. Sous quel pilier ?" },
  ] },
  { title: "Les outils", intro: "La structure tient. Range maintenant les outils : chacun a sa place dans un pilier, au cœur ou sous le toit.", items: [
    { t: "Sécurité · Environnement", z: "toit", why: "Avec qualité, coût et délai : la performance attendue.", hint: "C'est un résultat attendu, comme qualité, coût et délai." },
    { t: "Muda · Muri · Mura", z: "jat", why: "Éliminer les 3M : la première étape du juste-à-temps.", hint: "Éliminer les gaspillages sert à faire couler le flux." },
    { t: "Takt time", z: "jat", why: "Synchroniser la production avec le rythme du client.", hint: "Le rythme de la demande client : il règle le flux." },
    { t: "Kanban", z: "jat", why: "Tirer le flux : un signal visuel déclenche la production.", hint: "Il déclenche la production à la demande : quel pilier ?" },
    { t: "Genchi genbutsu", z: "jidoka", why: "Aller à la source, sur le terrain, pour résoudre les causes racines.", hint: "Aller voir sur le terrain pour traiter un problème à sa source." },
    { t: "Andon", z: "jidoka", why: "Alerter : un signal visuel ou sonore montre l'état de la ligne et l'endroit du problème.", hint: "Un signal d'alerte quand un problème survient." },
    { t: "Poka-yoke", z: "jidoka", why: "Prévenir l'erreur : un détrompeur la rend impossible.", hint: "Un détrompeur : il empêche de transmettre un défaut." },
    { t: "Thinking People System", z: "coeur", why: "Impliquer et responsabiliser chaque employé : le respect des personnes est au cœur.", hint: "Il s'agit des personnes : où sont-elles dans la maison ?" },
    { t: "5 pourquoi", z: "coeur", why: "Remonter à la cause racine : une pratique de tous, au cœur de la maison.", hint: "Une méthode de résolution que chacun pratique : elle nourrit le kaizen depuis le centre." },
    { t: "5S", z: "coeur", why: "Organiser le lieu de travail pour gagner en efficacité et en sécurité.", hint: "L'organisation du poste par l'équipe elle-même : au centre." },
  ] },
];
const COLS = { jat: { x: 40, w: 190, fill: "#1ABC9C", ink: "#fff" }, coeur: { x: 240, w: 160, fill: "#E3F7F2", ink: "#2F4858" }, jidoka: { x: 410, w: 190, fill: "#2F4858", ink: "#fff" } };
const BASES = { heijunka: { x: 40, w: 190, fill: "#1ABC9C", sub: "lisser la production" }, kaizen: { x: 240, w: 160, fill: "#2F4858", sub: "amélioration continue" }, standard: { x: 410, w: 190, fill: "#1ABC9C", sub: "des tâches et des processus" } };

export function mountBuildHouse(root) {
  let phase = 0, sel = null, errs = 0, fb = "";
  const placed = new Set();            // textes placés
  const pools = PHASES.map((p) => shuffle(p.items));
  root.innerHTML = `
    <div class="lab-head"><span class="tag">Exercice</span><h3>Construis la Maison du Lean</h3></div>
    <p class="muted"><strong>1.</strong> Touche une étiquette, sous la maison. <strong>2.</strong> Touche l'endroit de la maison où elle va : les zones possibles s'entourent en orange.</p>
    <div class="bh-grid">
      <div class="bh-house" data-house></div>
      <div><h4 class="bh-phase" data-ph></h4><p class="muted" data-intro style="margin-top:0"></p><div class="bh-chips" data-chips></div><p data-fb></p></div>
    </div>
    <div data-end></div>`;
  const isPlaced = (t) => placed.has(t);
  const inZone = (z) => PHASES.flatMap((p) => p.items).filter((x) => x.z === z && isPlaced(x.t)).map((x) => x.t);
  const filled = (z) => inZone(z).length > 0;
  function svg() {
    const armed = sel !== null ? " armed" : "";
    const zoneAttr = (z, label) => `data-z="${z}" class="bh-zone${armed}" tabindex="${sel !== null ? 0 : -1}" role="button" aria-label="Placer ici : ${label}"`;
    const roof = inZone("toit");
    let s = `<svg viewBox="0 0 640 430" role="group" aria-label="Maison du Lean à construire">
      <g ${zoneAttr("toit", HZ.toit.l)}>
        <rect x="486" y="14" width="44" height="8" fill="${roof.length ? "#2F4858" : "var(--border)"}"/><rect x="494" y="20" width="28" height="30" fill="${roof.length ? "#2F4858" : "var(--border)"}"/>
        <path d="M70 48 H570 L600 122 H40 Z" fill="${roof.length ? "#2F4858" : "var(--surface-2)"}" stroke="${roof.length ? "none" : "var(--text-2)"}" stroke-dasharray="6 5" class="bh-shape"/>
        ${roof.includes("Qualité · Coût · Délai") ? `<text x="320" y="84" text-anchor="middle" font-family="Poppins" font-weight="700" font-size="19" fill="#fff">Qualité · Coût · Délai</text>` : `<text x="320" y="92" text-anchor="middle" font-size="22" fill="var(--text-2)">?</text>`}
        ${roof.includes("Sécurité · Environnement") ? `<text x="320" y="108" text-anchor="middle" font-size="15" fill="#fff" opacity=".92">Sécurité · Environnement</text>` : ""}
      </g>`;
    Object.entries(COLS).forEach(([z, c]) => {
      const cx = c.x + c.w / 2, titled = z === "coeur" || isPlaced(z === "jat" ? "Juste-à-temps" : "Jidoka");
      const tools = inZone(z).filter((t) => t !== "Juste-à-temps" && t !== "Jidoka");
      const on = z === "coeur" ? tools.length > 0 : titled;
      s += `<g ${zoneAttr(z, HZ[z].l)}>
        <rect x="${c.x}" y="132" width="${c.w}" height="196" rx="3" fill="${on ? c.fill : "var(--surface-2)"}" stroke="${on ? (z === "coeur" ? "#2F4858" : "none") : "var(--text-2)"}" stroke-width="1.5" ${on ? "" : 'stroke-dasharray="6 5"'} class="bh-shape"/>
        <text x="${cx}" y="176" text-anchor="middle" font-family="Poppins" font-weight="700" font-size="17" fill="${on ? c.ink : "var(--text-2)"}">${z === "coeur" ? "CŒUR" : titled ? (z === "jat" ? "JUSTE-À-TEMPS" : "JIDOKA") : "?"}</text>
        ${(() => { let y = 214; return tools.map((t) => { const ls = wrapLines(t, c.w > 170 ? 19 : 15); const out = ls.map((l, k) => `<text x="${cx}" y="${y + k * 18}" text-anchor="middle" font-size="16.5" font-weight="600" fill="${on ? c.ink : "var(--heading)"}">${esc(l)}</text>`).join(""); y += ls.length * 18 + 14; return out; }).join(""); })()}
      </g>`;
    });
    Object.entries(BASES).forEach(([z, b]) => {
      const cx = b.x + b.w / 2, on = filled(z);
      const name = { heijunka: "HEIJUNKA", kaizen: "KAIZEN", standard: "STANDARDISATION" }[z];
      s += `<g ${zoneAttr(z, HZ[z].l)}>
        <rect x="${b.x}" y="338" width="${b.w}" height="70" rx="3" fill="${on ? b.fill : "var(--surface-2)"}" stroke="${on ? "none" : "var(--text-2)"}" stroke-width="1.5" ${on ? "" : 'stroke-dasharray="6 5"'} class="bh-shape"/>
        ${on ? `<text x="${cx}" y="368" text-anchor="middle" font-family="Poppins" font-weight="700" font-size="15" fill="#fff">${name}</text>
          <text x="${cx}" y="390" text-anchor="middle" font-size="12" fill="#fff" opacity=".92">${b.sub}</text>` : `<text x="${cx}" y="380" text-anchor="middle" font-size="22" fill="var(--text-2)">?</text>`}
      </g>`;
    });
    return s + "</svg>";
  }
  function render() {
    const P = PHASES[phase];
    const left = pools[phase].filter((x) => !isPlaced(x.t));
    root.querySelector("[data-house]").innerHTML = svg();
    root.querySelector("[data-ph]").textContent = `Étape ${phase + 1} / 2 · ${P.title}`;
    root.querySelector("[data-intro]").textContent = P.intro;
    root.querySelector("[data-chips]").innerHTML = left.map((x) => `<button class="bh-chip" data-t="${esc(x.t)}" aria-pressed="${sel === x.t}">${esc(x.t)}</button>`).join("");
    root.querySelector("[data-fb]").innerHTML = fb;
    const done = phase === 1 && !left.length;
    root.querySelector("[data-end]").innerHTML = done ? `
      <div class="callout reveal"><p><strong>Maison construite${errs ? ` (${errs} erreur${errs > 1 ? "s" : ""})` : ", sans erreur"} !</strong> Le toit, c'est la performance visée.
      Elle repose sur <strong>deux piliers</strong>, juste-à-temps et jidoka, posés sur <strong>trois bases</strong> : heijunka, kaizen et standardisation.
      Au <strong>cœur</strong>, les personnes : le Thinking People System, les 5 pourquoi et les 5S nourrissent le kaizen. Sans bases, les piliers s'effondrent ;
      sans les personnes, la maison est vide.</p></div>` : "";
    root.querySelectorAll(".bh-zone").forEach((g) => {
      g.addEventListener("click", () => place(g.dataset.z));
      g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); place(g.dataset.z); } });
    });
  }
  function place(z) {
    if (sel === null) { fb = `<span class="yama-feedback" style="display:block">Touche d'abord une étiquette, sous la maison.</span>`; return render(); }
    const it = PHASES[phase].items.find((x) => x.t === sel);
    if (it.z === z) {
      placed.add(it.t); sel = null;
      fb = `<span class="yama-feedback ok" style="display:block">✓ <strong>${esc(it.t)}</strong> : ${esc(it.why)}</span>`;
      if (phase === 0 && PHASES[0].items.every((x) => isPlaced(x.t))) { phase = 1; fb += `<span class="yama-feedback" style="display:block;margin-top:6px">La structure est en place : passons aux outils.</span>`; }
    } else {
      errs++;
      fb = `<span class="yama-feedback ko" style="display:block">✗ Pas dans ${HZ[z].l}. ${esc(it.hint)}</span>`;
    }
    render();
  }
  root.querySelector("[data-chips]").addEventListener("click", (e) => {
    const b = e.target.closest("[data-t]"); if (!b) return;
    sel = sel === b.dataset.t ? null : b.dataset.t; fb = ""; render();
  });
  render();
}

/* =====================================================================
   5. D'autres maisons : où retrouve-t-on jidoka, heijunka, kaizen ?
   ===================================================================== */
export function miniHouse({ name, roof, pillars, heart, bases }) {
  const W = 360;
  return `<figure class="mini-house"><svg viewBox="0 0 ${W} 300" role="img" aria-label="Maison du Lean de ${esc(name)}">
    <path d="M40 18 H320 L344 74 H16 Z" fill="var(--slate)"/>
    <text x="180" y="52" text-anchor="middle" font-family="Poppins" font-weight="700" font-size="14" fill="#fff">${esc(roof)}</text>
    ${pillars.map((p, i) => `<rect x="${i ? 260 : 16}" y="84" width="84" height="132" rx="3" fill="${i ? "var(--slate)" : "var(--va)"}"/>
      ${wrapLines(p, 11).map((l, k) => `<text x="${i ? 302 : 58}" y="${140 + k * 17}" text-anchor="middle" font-weight="600" font-size="13" fill="#fff">${esc(l)}</text>`).join("")}`).join("")}
    <rect x="106" y="84" width="148" height="132" rx="3" fill="var(--surface)" stroke="var(--slate)" stroke-width="1.5"/>
    ${heart.map((h, k) => `<text x="180" y="${122 + k * 30}" text-anchor="middle" font-size="12.5" fill="var(--heading)">${esc(h)}</text>`).join("")}
    ${bases.map((b, k) => `<rect x="16" y="${224 + k * 25}" width="328" height="21" rx="3" fill="${k % 2 ? "var(--va)" : "var(--slate)"}" opacity="${k % 2 ? 1 : .85}"/>
      <text x="180" y="${239 + k * 25}" text-anchor="middle" font-size="12" font-weight="600" fill="#fff">${esc(b)}</text>`).join("")}
  </svg><figcaption>${esc(name)}</figcaption></figure>`;
}
function wrapLines(str, n) {
  const lines = [""];
  str.split(" ").forEach((w) => { const l = lines[lines.length - 1]; if (l && (l + " " + w).length > n) lines.push(w); else lines[lines.length - 1] = l ? l + " " + w : w; });
  return lines;
}
