// Chapitre 5 « Cartographier » : SIPOC, VSM (générateur de carte), indicateurs (lead time, PCE, takt, goulot, Yamazumi).
import { esc } from "../util.js";
import { mountToolMatch } from "./ameliorer.js";

export const fr = (n, d = 0) => Number(n).toLocaleString("fr-FR", { maximumFractionDigits: d });
const narrowMQ = () => matchMedia("(max-width: 640px)");

/* =====================================================================
   Commun · exercice de calcul : on saisit, on vérifie, on voit la correction.
   rows : [{ label, unit, ans, tol, sol (HTML) }]
   ===================================================================== */
export function mountCalcCheck(root, { tag = "Calcul", title, intro = "", rows, after = "" }) {
  root.innerHTML = `
    <div class="lab-head"><span class="tag">${esc(tag)}</span><h3>${esc(title)}</h3></div>
    ${intro ? `<div class="cc-intro">${intro}</div>` : ""}
    <div class="cc-rows">${rows.map((r, i) => `
      <div class="cc-row" data-i="${i}">
        <label class="cc-q" for="cc-${title.length}-${i}"><span class="pr-n">${i + 1}</span><span>${r.label}</span></label>
        <span class="cc-in"><input id="cc-${title.length}-${i}" type="text" inputmode="decimal" autocomplete="off" aria-label="${esc(r.label.replace(/<[^>]+>/g, ""))}"><em>${esc(r.unit || "")}</em></span>
        <div class="cc-fb" data-fb></div>
      </div>`).join("")}</div>
    <div class="lab-controls">
      <button class="btn btn-primary" data-act="check">Vérifier</button>
      <button class="btn btn-ghost btn-sm" data-act="sol">Voir la correction</button>
      <span data-score class="mono"></span>
    </div>
    ${after}`;
  const parse = (v) => parseFloat(String(v).replace(/\s/g, "").replace(",", "."));
  const show = (force) => {
    let ok = 0;
    root.querySelectorAll(".cc-row").forEach((row) => {
      const r = rows[+row.dataset.i], v = parse(row.querySelector("input").value);
      const good = Number.isFinite(v) && Math.abs(v - r.ans) <= (r.tol ?? 0);
      ok += good;
      row.classList.toggle("ok", good); row.classList.toggle("ko", !good && (force || row.querySelector("input").value !== ""));
      row.querySelector("[data-fb]").innerHTML = good || force ? `${good ? "✓ " : ""}${r.sol}` : row.querySelector("input").value ? "✗ Pas tout à fait : vérifie les unités et réessaie." : "";
    });
    root.querySelector("[data-score]").innerHTML = `<span class="${ok === rows.length ? "result-ok" : ""}">${ok} / ${rows.length} justes</span>`;
  };
  root.querySelector('[data-act="check"]').addEventListener("click", () => show(false));
  root.querySelector('[data-act="sol"]').addEventListener("click", () => show(true));
  root.querySelectorAll("input").forEach((inp) => inp.addEventListener("keydown", (e) => { if (e.key === "Enter") show(false); }));
}

/* =====================================================================
   SIPOC
   ===================================================================== */
export const SIPOC = [["S", "Supplier", "Fournisseurs"], ["I", "Input", "Entrées"], ["P", "Process", "Processus"], ["O", "Output", "Sorties"], ["C", "Customer", "Clients"]];

export const sipocStrip = () => `<div class="sipoc-strip">${SIPOC.map(([l, en, f], i) => `<div class="${i === 2 ? "p" : ""}"><b>${l}</b><span>${en}</span><small>${f}</small></div>`).join("")}</div>`;

// Le SIPOC du raccord rapide (exemple fil rouge du chapitre), reformulé.
const RACCORD = [
  { p: "Réceptionner la marchandise", s: ["Fournisseur de matières"], i: ["Palettes : plaques d'élastomère, plaques de polyamide, clips", "Bon de réception"],
    o: ["Plaques d'élastomère", "Plaques de polyamide", "Clips", "Classeur de suivi à jour"], c: ["Contrôleur", "Atelier moulage", "Atelier assemblage"] },
  { p: "Contrôler la matière", s: ["Opérateur réception / expédition"], i: ["Plaques d'élastomère à analyser"],
    o: ["Plaques analysées", "Rapport de contrôle"], c: ["Chef d'équipe", "Classeur de suivi"] },
  { p: "Préparer la commande", s: ["Contrôleur", "Responsable de production"], i: ["Plaques analysées", "Bon de travail"],
    o: ["Bon de travail transmis", "Plaques réparties en bacs"], c: ["Opérateur de l'atelier moulage"] },
  { p: "Mouler le joint", s: ["Chef d'équipe"], i: ["Plaques d'élastomère contrôlées"], o: ["Joints"], c: ["Atelier assemblage"] },
  { p: "Mouler le corps", s: ["Opérateur réception / expédition", "Chef d'équipe"], i: ["Plaques de polyamide", "Feu vert pour démarrer"], o: ["Corps"], c: ["Atelier assemblage"] },
  { p: "Assembler le raccord", s: ["Atelier moulage", "Opérateur réception / expédition"], i: ["Joints", "Corps", "Clips"], o: ["Raccords assemblés"], c: ["Contrôleur"] },
  { p: "Contrôler le raccord", s: ["Atelier assemblage"], i: ["Raccords à contrôler"], o: ["Raccords contrôlés"], c: ["Service emballage"] },
  { p: "Emballer", s: ["Contrôleur"], i: ["Raccords contrôlés"], o: ["Raccords emballés par 10"], c: ["Service réception / expédition"] },
  { p: "Expédier la commande", s: ["Service emballage"], i: ["Raccords emballés"], o: ["Raccords chargés", "Bordereau d'envoi signé"], c: ["Transporteur", "Classeur de suivi"] },
];

export function mountSipocExplorer(root) {
  let cur = 0;
  root.innerHTML = `
    <div class="lab-head"><span class="tag">Schéma</span><h3>Le SIPOC du raccord, ligne par ligne</h3></div>
    <p class="muted">Un raccord rapide en trois pièces (joint, corps, clip), du fournisseur de matières au transporteur. Touche une étape du processus.</p>
    <div class="sx-steps" data-steps>${RACCORD.map((r, i) => `<button class="sx-step" data-i="${i}" aria-pressed="false"><span class="pr-n">${i + 1}</span><span>${esc(r.p)}</span></button>`).join("")}</div>
    <div class="sx-row" data-row aria-live="polite"></div>`;
  const row = root.querySelector("[data-row]");
  const cell = ([l, , f], list, cls = "") => `<div class="sx-cell ${cls}"><span class="sx-h"><b>${l}</b>${f}</span><ul>${list.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>`;
  function render() {
    root.querySelectorAll(".sx-step").forEach((b) => b.setAttribute("aria-pressed", +b.dataset.i === cur));
    const r = RACCORD[cur];
    row.innerHTML = [cell(SIPOC[0], r.s), cell(SIPOC[1], r.i), cell(SIPOC[2], [`${cur + 1}. ${r.p}`], "p"), cell(SIPOC[3], r.o), cell(SIPOC[4], r.c)].join("");
  }
  root.querySelector("[data-steps]").addEventListener("click", (e) => {
    const b = e.target.closest("[data-i]"); if (!b) return;
    cur = +b.dataset.i; render();
  });
  render();
}

// Exercice : remplir un SIPOC (atelier de réparation de vélos). Deux cases par colonne.
const VELO = [
  { t: "Le cycliste qui dépose son vélo", a: [0, 1], why: "Il fournit l'entrée principale : le vélo à réparer. Un client peut aussi être fournisseur." },
  { t: "Le grossiste en pièces détachées", a: [0, 1], why: "Il fournit les pièces." },
  { t: "Le vélo en panne", a: [2, 3], why: "L'entrée que le processus transforme." },
  { t: "Les pièces détachées", a: [2, 3], why: "Une entrée consommée par la réparation." },
  { t: "Diagnostiquer et chiffrer", a: 4, why: "Première étape du processus : on décrit le processus en moins de 10 étapes." },
  { t: "Réparer, régler et tester", a: 5, why: "Deuxième étape : elle produit la sortie." },
  { t: "Le vélo réparé", a: [6, 7], why: "La sortie attendue par le client." },
  { t: "La facture", a: [6, 7], why: "Une sortie aussi : elle part vers le client et la comptabilité." },
  { t: "Le cycliste qui récupère son vélo", a: [8, 9], why: "Le destinataire du vélo réparé." },
  { t: "Le service comptable", a: [8, 9], why: "Il reçoit une copie de la facture : un client interne." },
];

export function mountSipocBuild(root) {
  const board = `<div class="sipoc-board">${SIPOC.map(([l, en, f], c) => `
    <div class="sb-col${c === 2 ? " p" : ""}"><div class="sb-h"><b>${l}</b><span>${f}</span></div>
      ${[0, 1].map((k) => `${c === 2 ? `<span class="sb-n">Étape ${k + 1}</span>` : ""}<div class="tm-slot" data-slot="${c * 2 + k}" role="button" tabindex="0" aria-label="${f} : déposer ici"></div>`).join("")}
    </div>`).join("")}</div>`;
  mountToolMatch(root, {
    title: "Remplis le SIPOC de l'atelier vélo",
    before: `<div class="card info a3-case"><span class="eyebrow">Le processus</span><p style="margin:0">Un atelier répare les vélos de ses clients. Le cycliste dépose son vélo ;
      le mécanicien établit un diagnostic et un devis, commande les pièces chez un grossiste, répare, règle et teste. Le cycliste récupère son vélo avec la facture,
      dont une copie part au service comptable.</p></div>
      <p class="muted">Méthode : commence par le <strong>P</strong>, puis les sorties et les clients (<strong>O</strong>, <strong>C</strong>), enfin les entrées et les fournisseurs (<strong>I</strong>, <strong>S</strong>).
      Glisse chaque étiquette dans sa colonne, ou touche-la puis touche une case.</p>`,
    board, slots: 10, tools: VELO,
    nouns: { pool: "Étiquettes à placer", all: "Toutes les étiquettes sont placées", drop: "Déposer ici" },
  });
}

/* =====================================================================
   VSM · schéma d'introduction et symboles
   ===================================================================== */
export const vsmIntroSVG = () => `
<svg viewBox="0 0 360 214" class="cg-svg" role="img" aria-label="Le fournisseur, l'usine et le client, reliés par un flux d'informations en pointillés et un flux de matières en traits pleins">
  <defs><marker id="viA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--text-2)"/></marker>
  <marker id="viM" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--va)"/></marker></defs>
  ${factoryPath(8, 70, 92, 56)}<text x="54" y="114" text-anchor="middle" class="vsm-t b">Fournisseur</text>
  ${factoryPath(260, 70, 92, 56)}<text x="306" y="114" text-anchor="middle" class="vsm-t b">Client</text>
  <rect x="128" y="8" width="104" height="34" rx="6" class="vsm-box"/><text x="180" y="30" text-anchor="middle" class="vsm-t b">Planification</text>
  <path d="M306 68V25H236" class="vsm-info" marker-end="url(#viA)"/><path d="M128 25H54V66" class="vsm-info" marker-end="url(#viA)"/>
  <text x="270" y="18" text-anchor="middle" class="vsm-t s">commandes</text><text x="90" y="18" text-anchor="middle" class="vsm-t s">commandes</text>
  <rect x="122" y="76" width="116" height="48" rx="6" class="vsm-box"/><text x="180" y="98" text-anchor="middle" class="vsm-t b">Processus de</text><text x="180" y="114" text-anchor="middle" class="vsm-t b">production</text>
  <path d="M180 42V72" class="vsm-info" marker-end="url(#viA)"/>
  <path d="M100 100H118" class="vsm-mat" marker-end="url(#viM)"/><path d="M238 100H256" class="vsm-mat" marker-end="url(#viM)"/>
  <path d="M20 160H120" class="vsm-info"/><text x="128" y="164" class="vsm-t s">Flux d'informations</text>
  <path d="M20 186H120" class="vsm-mat"/><text x="128" y="190" class="vsm-t s">Flux de matières</text>
</svg>`;

function factoryPath(x, y, w, h) {
  const t = w / 3;
  return `<path d="M${x} ${y + h}V${y + 16}l${t} -14v14l${t} -14v14l${t} -14V${y + h}Z" class="vsm-box"/>`;
}

const SYM = [
  ["Fournisseur, client", "L'entreprise extérieure, avec sa demande ou sa fréquence de livraison.", `${factoryPath(8, 6, 54, 34)}`],
  ["Processus", "Une étape : son intitulé. Une boîte par étape.", `<rect x="8" y="8" width="54" height="30" rx="4" class="vsm-box"/><path d="M8 18H62" class="vsm-line"/>`],
  ["Boîte de données", "Sous l'étape : temps de cycle, disponibilité, opérateurs…", `<rect x="10" y="4" width="50" height="38" rx="3" class="vsm-box"/><path d="M16 15H46M16 24H52M16 33H40" class="vsm-line"/>`],
  ["Stock", "Un triangle : la quantité en attente et le temps qu'elle représente.", `<path d="M35 6L52 38H18Z" class="vsm-tri"/><text x="35" y="33" text-anchor="middle" class="vsm-t b">I</text>`],
  ["Camion", "Une livraison, avec sa fréquence.", `<path d="M8 14H40V34H8ZM40 20H52L60 28V34H40Z" class="vsm-box"/><circle cx="18" cy="36" r="4" class="vsm-wheel"/><circle cx="50" cy="36" r="4" class="vsm-wheel"/>`],
  ["Flux poussé", "La matière est poussée vers l'étape suivante, qu'elle en ait besoin ou non.", `<path d="M6 16H50V9L64 23L50 37V30H6Z" class="vsm-box"/><path d="M14 16V30M22 16V30M30 16V30M38 16V30" class="vsm-line"/>`],
  ["Flux de matière externe", "Une expédition ou une réception de matière.", `<path d="M6 17H48V9L64 23L48 37V29H6Z" class="vsm-box"/>`],
  ["Information manuelle", "Un document ou une commande papier, un fax.", `<path d="M6 23H60" class="vsm-info-s" marker-end="url(#syA)"/>`],
  ["Information électronique", "Un mail, un message, une transmission informatique.", `<path d="M6 30L24 14L38 30L56 14" class="vsm-info-s" marker-end="url(#syA)"/>`],
  ["Supermarché", "Un petit stock maîtrisé où l'étape aval vient se servir (flux tiré).", `<path d="M14 6H54V40H14M14 17H54M14 28H54" class="vsm-line" style="stroke-width:2.5"/>`],
  ["Kanban", "Une carte qui signale le besoin et déclenche la production.", `<path d="M18 6H46L52 12V40H18Z" class="vsm-box"/><path d="M46 6V12H52" class="vsm-line"/>`],
  ["Opérateur", "Une personne au poste.", `<circle cx="35" cy="14" r="7" class="vsm-box"/><path d="M20 40C20 28 50 28 50 40" class="vsm-box"/>`],
  ["Frise des temps", "En haut les attentes (stocks), en bas les temps de cycle : leur somme donne le lead time.", `<path d="M4 10H22V34H44V10H66" class="vsm-line" style="stroke-width:2.5"/>`],
  ["Chantier kaizen", "Sur l'état futur : un gaspillage à traiter, une amélioration à mener.", `<path d="M35 4L41 16L54 12L48 24L60 32L46 33L44 44L35 36L26 44L24 33L10 32L22 24L16 12L29 16Z" class="vsm-burst"/>`],
];

export const vsmSymbolsHTML = () => `
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><marker id="syA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--text-2)"/></marker></defs></svg>
<div class="sym-grid">${SYM.map(([t, d, g]) => `<div class="sym"><svg viewBox="0 0 70 46" aria-hidden="true">${g}</svg><div><strong>${t}</strong><span>${d}</span></div></div>`).join("")}</div>`;

/* =====================================================================
   VSM · générateur de carte (large : en lignes ; étroit : en colonne)
   d : { supplier, supSub, client, cliSub, plan, infoIn, infoOut, planTo, planLabel, inTruck, outTruck,
         steps: [{ n, ct, dispo }], stocks: [{ q, t }] (entre l'étape i et i+1), rows: [nb d'étapes par ligne],
         cut: [k] (pas de flèche de l'étape k vers le stock k), feeds: [{ from, to, label }] (flux en dérivation : étape → stock),
         laneLabel (texte du couloir de gauche, pour les dérivations depuis l'étape 1) }
   show : { steps, stocks, flux, time, dots } · dots : { steps: ["va"|"nvne"|"nva"], stocks: [...] }
   ===================================================================== */
const DOT = { va: "var(--va)", nvne: "var(--amber)", nva: "var(--waste)" };
let uid = 0;
function wrap(t, max) {
  const lines = [""];
  t.split(" ").forEach((w) => {
    const l = lines[lines.length - 1];
    if (l && (l + " " + w).length > max) lines.push(w); else lines[lines.length - 1] = l ? `${l} ${w}` : w;
  });
  return lines;
}
const hot = (k, inner) => `<g class="vsm-hot" data-k="${k}" tabindex="0" role="button">${inner}</g>`;
const tri = (cx, ty) => `<path d="M${cx} ${ty}L${cx + 15} ${ty + 27}H${cx - 15}Z" class="vsm-tri"/><text x="${cx}" y="${ty + 23}" text-anchor="middle" class="vsm-t b">I</text>`;
const tm = (min) => (min >= 60 && min % 60 === 0 ? `${min / 60} h` : `${fr(min, 1)} min`);

export function vsmSVG(d, opt = {}) {
  const show = { steps: true, stocks: true, flux: true, time: true, dots: false, ...opt.show };
  return opt.narrow ? vsmNarrow(d, show, opt.dots) : vsmWide(d, show, opt.dots);
}

function defs(id) {
  return `<defs><marker id="i${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--text-2)"/></marker>
    <marker id="m${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--va)"/></marker></defs>`;
}

function vsmWide(d, show, dots) {
  const feeds = d.feeds || [], cut = new Set(d.cut || []), OX = feeds.length ? 18 : 0;
  const BW = 118, G = 70, RH = feeds.length ? 248 : 212, TOP = 138, id = ++uid;
  const rows = d.rows || [d.steps.length];
  const pos = [], sp = [];
  let i = 0, maxX = 0;
  rows.forEach((cnt, r) => {
    const y = TOP + r * RH;
    let x = 20;
    if (r > 0) { sp[i - 1] = { x0: 20, x1: 20 + G, y, lead: true }; x += G; }
    for (let c = 0; c < cnt; c++, i++) {
      pos[i] = { x, y }; x += BW;
      if (c < cnt - 1) { sp[i] = { x0: x, x1: x + G, y }; x += G; }
    }
    maxX = Math.max(maxX, x);
  });
  const W = maxX + 20, H = TOP + rows.length * RH - 20, n = d.steps.length;
  const last = pos[n - 1], lastC = last.x + BW / 2;
  const cliX = Math.min(W - 170, lastC - 75), PW = Math.max(130, String(d.plan).length * 7 + 28), px = (170 + cliX) / 2 - PW / 2;
  let s = `<svg viewBox="${-OX} 0 ${W + OX} ${H}" class="cg-svg vsm-svg" role="img" aria-label="Cartographie VSM : ${esc(d.supplier)}, ${n} étapes, ${esc(d.client)}">${defs(id)}`;
  // Le décor : fournisseur, client, planification.
  s += hot("supplier", `${factoryPath(20, 14, 150, 62)}<text x="95" y="56" text-anchor="middle" class="vsm-t b">${esc(d.supplier)}</text>${d.supSub ? `<text x="95" y="71" text-anchor="middle" class="vsm-t s">${esc(d.supSub)}</text>` : ""}`);
  s += hot("client", `${factoryPath(cliX, 14, 150, 62)}<text x="${cliX + 75}" y="56" text-anchor="middle" class="vsm-t b">${esc(d.client)}</text>${d.cliSub ? `<text x="${cliX + 75}" y="71" text-anchor="middle" class="vsm-t s">${esc(d.cliSub)}</text>` : ""}`);
  s += hot("plan", `<rect x="${px}" y="16" width="${PW}" height="40" rx="6" class="vsm-box"/><text x="${px + PW / 2}" y="41" text-anchor="middle" class="vsm-t b">${esc(d.plan)}</text>`);
  if (show.flux) {
    s += hot("info", `<path d="M${cliX} 36H${px + PW + 4}" class="vsm-info" marker-end="url(#i${id})"/><text x="${(cliX + px + PW) / 2}" y="29" text-anchor="middle" class="vsm-t s">${esc(d.infoIn || "")}</text>
      <path d="M${px} 36H174" class="vsm-info" marker-end="url(#i${id})"/><text x="${(px + 170) / 2}" y="29" text-anchor="middle" class="vsm-t s">${esc(d.infoOut || "")}</text>
      ${d.planTo != null ? `<path d="M${px + PW / 2} 56V${TOP - 22}H${pos[d.planTo].x + BW / 2}V${TOP - 4}" class="vsm-info" marker-end="url(#i${id})"/>${d.planLabel ? `<text x="${px + PW / 2 + 8}" y="${TOP - 30}" class="vsm-t s">${esc(d.planLabel)}</text>` : ""}` : ""}`);
    s += hot("truckIn", `<path d="M95 78V${TOP - 4}" class="vsm-mat" marker-end="url(#m${id})"/><text x="105" y="${TOP - 34}" class="vsm-t s">${esc(d.inTruck || "")}</text>`);
    s += hot("truckOut", `<path d="M${lastC} ${last.y - 2}V80" class="vsm-mat" marker-end="url(#m${id})"/><text x="${lastC - 8}" y="${TOP - 34}" text-anchor="end" class="vsm-t s">${esc(d.outTruck || "")}</text>`);
  }
  // Les étapes.
  d.steps.forEach((st, k) => {
    const { x, y } = pos[k];
    if (show.steps) {
      const lines = wrap(`${k + 1}. ${st.n}`, 15);
      s += hot(`step-${k}`, `<rect x="${x}" y="${y}" width="${BW}" height="92" rx="6" class="vsm-box"/>
        ${lines.slice(0, 2).map((l, j) => `<text x="${x + BW / 2}" y="${y + (lines.length > 1 ? 18 : 25) + j * 15}" text-anchor="middle" class="vsm-t b">${esc(l)}</text>`).join("")}
        <path d="M${x} ${y + 44}H${x + BW}" class="vsm-line"/>
        <text x="${x + 10}" y="${y + 63}" class="vsm-t">C/T : ${fr(st.ct, 1)} s</text><text x="${x + 10}" y="${y + 81}" class="vsm-t">Dispo : ${st.dispo} %</text>`);
      if (show.time) s += hot("time", `<path d="M${x} ${y + 160}H${x + BW}" class="vsm-ladder"/><text x="${x + BW / 2}" y="${y + 177}" text-anchor="middle" class="vsm-t s">${fr(st.ct, 1)} s</text>`);
      if (show.dots && dots) s += `<circle cx="${x + BW / 2}" cy="${y + 103}" r="7.5" fill="${DOT[dots.steps[k]]}" class="vsm-dot"/>`;
    }
    const g = sp[k];
    if (!g) return;
    const cx = (g.x0 + g.x1) / 2, st2 = d.stocks[k];
    if ((show.flux || show.stocks) && cut.has(k)) {
      if (!g.lead) s += `<path d="M${cx + 18} ${g.y + 84}H${g.x1 - 3}" class="vsm-mat vsm-push" marker-end="url(#m${id})"/>`;
    } else if (show.flux || show.stocks) {
      if (g.lead) {
        const p = pos[k];
        s += `<path d="M${p.x + BW} ${p.y + 84}H${p.x + BW + 20}V${p.y + 190}H8V${g.y + 84}H${g.x1 - 3}" class="vsm-mat vsm-push" marker-end="url(#m${id})"/>`;
      } else s += `<path d="M${g.x0 + 2} ${g.y + 84}H${g.x1 - 3}" class="vsm-mat vsm-push" marker-end="url(#m${id})"/>`;
    }
    if (show.stocks && st2) {
      s += hot(`stock-${k}`, `${tri(cx, g.y + 4)}<text x="${cx}" y="${g.y + 48}" text-anchor="middle" class="vsm-t s">${esc(st2.q)}</text><text x="${cx}" y="${g.y + 63}" text-anchor="middle" class="vsm-t sb">${tm(st2.t)}</text>`);
      if (show.time) s += hot("time", `<path d="M${g.x0} ${g.y + 160}V${g.y + 134}H${g.x1}V${g.y + 160}" class="vsm-ladder"/><text x="${cx}" y="${g.y + 128}" text-anchor="middle" class="vsm-t s">${tm(st2.t)}</text>`);
      if (show.dots && dots) s += `<circle cx="${cx}" cy="${g.y + 103}" r="7.5" fill="${DOT[dots.stocks[k]]}" class="vsm-dot"/>`;
    }
  });
  if (feeds.length && (show.flux || show.stocks)) {
    const LX = 4, p0 = pos[0], mk = `class="vsm-mat vsm-push" marker-end="url(#m${id})"`;
    let f = "", lo = 0;
    feeds.forEach(({ from, to, label }) => {
      const g = sp[to], cx = (g.x0 + g.x1) / 2;
      if (from === 0) {
        f += g.lead ? `<path d="M${p0.x} ${p0.y + 70}H${LX}V${g.y + 84}H${g.x1 - 3}" ${mk}/>`
          : `<path d="M${p0.x} ${p0.y + 70}H${LX}V${g.y - 40}H${cx - 8}V${g.y + 2}" ${mk}/>`;
        lo = Math.max(lo, g.lead ? g.y + 84 : g.y - 40);
        if (label) f += `<text x="${cx - 14}" y="${g.y - 46}" text-anchor="end" class="vsm-t s">${esc(label)}</text>`;
      } else {
        const p = pos[from];
        f += `<path d="M${p.x + BW} ${p.y + 84}H${p.x + BW + 20}V${g.y - 16}H${cx + 8}V${g.y + 2}" ${mk}/>`;
        if (label) f += `<text x="${p.x + BW + 14}" y="${g.y - 22}" text-anchor="end" class="vsm-t s">${esc(label)}</text>`;
      }
    });
    if (d.laneLabel) f += `<text transform="translate(-4 ${(p0.y + 70 + lo) / 2}) rotate(-90)" text-anchor="middle" class="vsm-t s">${esc(d.laneLabel)}</text>`;
    s += hot("feeds", f);
  }
  return `${s}</svg>`;
}

function vsmNarrow(d, show, dots) {
  const W = 360, id = ++uid, feeds = d.feeds || [], cut = new Set(d.cut || []);
  const L = feeds.length ? 30 : 10, R = feeds.length ? 186 : 200, PX = R - 30, sy = [], gy = [];
  let y = 108, s = "";
  s += hot("supplier", `${factoryPath(10, 12, 150, 62)}<text x="85" y="54" text-anchor="middle" class="vsm-t b">${esc(d.supplier)}</text>${d.supSub ? `<text x="85" y="69" text-anchor="middle" class="vsm-t s">${esc(d.supSub)}</text>` : ""}`);
  s += hot("plan", `<rect x="196" y="14" width="154" height="40" rx="6" class="vsm-box"/><text x="273" y="39" text-anchor="middle" class="vsm-t b">${esc(d.plan)}</text>`);
  if (show.flux) {
    s += hot("info", `<path d="M196 34H164" class="vsm-info" marker-end="url(#i${id})"/>`);
    s += hot("truckIn", `<path d="M85 76V${y - 4}" class="vsm-mat" marker-end="url(#m${id})"/><text x="100" y="96" class="vsm-t s">${esc(d.inTruck || "")}</text>`);
  }
  if (show.time) s += `<text x="300" y="${y - 12}" text-anchor="middle" class="vsm-t s">frise des temps</text>`;
  d.steps.forEach((st, k) => {
    const lines = wrap(`${k + 1}. ${st.n}`, feeds.length ? 19 : 24), h = 46 + 15 * lines.length;
    sy[k] = { y, h };
    if (show.steps) {
      s += hot(`step-${k}`, `<rect x="${L}" y="${y}" width="${R - L}" height="${h}" rx="6" class="vsm-box"/>
        ${lines.map((l, j) => `<text x="${L + 12}" y="${y + 20 + j * 15}" class="vsm-t b">${esc(l)}</text>`).join("")}
        <path d="M${L} ${y + h - 30}H${R}" class="vsm-line"/><text x="${L + 12}" y="${y + h - 10}" class="vsm-t">C/T ${fr(st.ct, 1)} s · Dispo ${st.dispo} %</text>`);
      if (show.time) s += hot("time", `<path d="M250 ${y}V${y + h}" class="vsm-ladder"/><text x="258" y="${y + h / 2 + 4}" class="vsm-t s">${fr(st.ct, 1)} s</text>`);
      if (show.dots && dots) s += `<circle cx="214" cy="${y + 16}" r="7" fill="${DOT[dots.steps[k]]}" class="vsm-dot"/>`;
    }
    y += h;
    if (k === d.steps.length - 1) return;
    const st2 = d.stocks[k], gh = st2 && show.stocks ? 64 : 28;
    gy[k] = y;
    if (show.flux || show.stocks) s += `<path d="M${PX} ${y + (cut.has(k) ? 26 : 2)}V${y + gh - 3}" class="vsm-mat vsm-push" marker-end="url(#m${id})"/>`;
    if (show.stocks && st2) {
      s += hot(`stock-${k}`, `${tri(L + 30, y + 18)}<text x="${L + 56}" y="${y + 30}" class="vsm-t s">${esc(st2.q)}</text><text x="${L + 56}" y="${y + 46}" class="vsm-t sb">${tm(st2.t)}</text>`);
      if (show.time) s += hot("time", `<path d="M250 ${y}H300V${y + gh}H250" class="vsm-ladder"/><text x="306" y="${y + gh / 2 + 4}" class="vsm-t s">${tm(st2.t)}</text>`);
      if (show.dots && dots) s += `<circle cx="214" cy="${y + 32}" r="7" fill="${DOT[dots.stocks[k]]}" class="vsm-dot"/>`;
    } else if (show.time && show.steps) s += `<path d="M250 ${y}V${y + gh}" class="vsm-ladder"/>`;
    y += gh;
  });
  if (feeds.length && (show.flux || show.stocks)) {
    const LX = 20, s0 = sy[0], mk = `class="vsm-mat vsm-push" marker-end="url(#m${id})"`;
    let f = "", lo = 0;
    feeds.forEach(({ from, to, label }) => {
      const t = gy[to];
      if (from === 0) { f += `<path d="M${L} ${s0.y + s0.h / 2}H${LX}V${t + 36}H${L + 18}" ${mk}/>`; lo = Math.max(lo, t + 36); }
      else {
        const p = sy[from];
        f += `<path d="M${R} ${p.y + p.h - 16}H${R + 10}V${t + 20}H${PX + 4}" ${mk}/>`;
        if (label) f += `<text x="${PX + 8}" y="${t + 40}" class="vsm-t s">${esc(label)}</text>`;
      }
    });
    if (d.laneLabel) f += `<text transform="translate(13 ${(s0.y + s0.h / 2 + lo) / 2}) rotate(-90)" text-anchor="middle" class="vsm-t s">${esc(d.laneLabel)}</text>`;
    s += hot("feeds", f);
  }
  y += 34;
  if (show.flux) s += hot("truckOut", `<path d="M85 ${y - 32}V${y - 4}" class="vsm-mat" marker-end="url(#m${id})"/><text x="100" y="${y - 14}" class="vsm-t s">${esc(d.outTruck || "")}</text>`);
  s += hot("client", `${factoryPath(10, y, 150, 62)}<text x="85" y="${y + 42}" text-anchor="middle" class="vsm-t b">${esc(d.client)}</text>${d.cliSub ? `<text x="85" y="${y + 57}" text-anchor="middle" class="vsm-t s">${esc(d.cliSub)}</text>` : ""}`);
  if (show.flux) s += hot("info", `<path d="M160 ${y + 32}H228V58" class="vsm-info" marker-end="url(#i${id})"/>`);
  return `<svg viewBox="0 0 ${W} ${y + 72}" class="cg-svg vsm-svg narrow" role="img" aria-label="Cartographie VSM : ${esc(d.supplier)}, ${d.steps.length} étapes, ${esc(d.client)}">${defs(id)}${s}</svg>`;
}

/* Une carte VSM interactive : on touche un élément pour le lire ; option « calques » pour la construire pas à pas. */
export function mountVsmMap(root, { title, intro = "", data, notes, layers = null, dots = null, foot = "" }) {
  const mq = narrowMQ();
  let lay = layers ? 0 : null, note = null, showDots = false;
  root.innerHTML = `
    <div class="lab-head"><span class="tag">${layers ? "Construire" : "Lire la carte"}</span><h3>${esc(title)}</h3></div>
    ${intro ? `<p class="muted">${intro}</p>` : ""}
    ${layers ? `<div class="seg vsm-layers" role="group" aria-label="Étapes de construction" style="--cols:2">${layers.map((l, i) => `<button data-l="${i}" aria-pressed="false">${i + 1} · ${esc(l.t)}</button>`).join("")}</div>` : ""}
    ${dots ? `<label class="vsm-dots-toggle"><input type="checkbox" data-dots> Afficher les pastilles VA, NVNE et NVA</label>` : ""}
    <div class="vsm-wrap" data-map></div>
    <div class="vsm-note" data-note aria-live="polite"></div>
    ${foot}`;
  const map = root.querySelector("[data-map]"), noteEl = root.querySelector("[data-note]");
  function render() {
    const show = layers ? layers[lay].show : {};
    map.innerHTML = vsmSVG(data, { narrow: mq.matches, show: { ...show, dots: showDots }, dots });
    map.querySelectorAll(`[data-k="${note}"]`).forEach((g) => g.classList.add("on"));
    if (layers) root.querySelectorAll("[data-l]").forEach((b) => b.setAttribute("aria-pressed", +b.dataset.l === lay));
    noteEl.innerHTML = note ? `<div class="card pr-detail reveal">${notes(note)}</div>`
      : `<p class="muted" style="margin:0">${layers ? `${layers[lay].d} ` : ""}Touche un élément de la carte pour le lire.</p>`;
  }
  const pick = (g) => { note = note === g.dataset.k ? null : g.dataset.k; render(); };
  map.addEventListener("click", (e) => { const g = e.target.closest(".vsm-hot"); if (g) pick(g); });
  map.addEventListener("keydown", (e) => { const g = e.target.closest(".vsm-hot"); if (g && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); pick(g); } });
  root.querySelector(".vsm-layers")?.addEventListener("click", (e) => { const b = e.target.closest("[data-l]"); if (b) { lay = +b.dataset.l; note = null; render(); } });
  root.querySelector("[data-dots]")?.addEventListener("change", (e) => { showDots = e.target.checked; render(); });
  const onMq = () => { if (root.isConnected) render(); };
  mq.addEventListener?.("change", onMq);
  render();
}

/* Exemple fictif : un atelier de tabourets. */
export const TABOURETS = {
  supplier: "Scierie", supSub: "panneaux de hêtre", client: "Magasin", cliSub: "240 tabourets / jour", plan: "Planification",
  infoIn: "commande / jour", infoOut: "commande hebdo", inTruck: "1 livraison / semaine", outTruck: "1 livraison / jour",
  steps: [{ n: "Découper", ct: 20, dispo: 95 }, { n: "Percer", ct: 15, dispo: 90 }, { n: "Assembler", ct: 40, dispo: 95 }, { n: "Contrôler", ct: 10, dispo: 98 }],
  stocks: [{ q: "120 pièces", t: 60 }, { q: "80 pièces", t: 40 }, { q: "60 pièces", t: 30 }],
};
export const TAB_DOTS = { steps: ["va", "va", "va", "nvne"], stocks: ["nva", "nva", "nva"] };

export function tabouretNotes(k) {
  const d = TABOURETS;
  if (k.startsWith("step-")) {
    const i = +k.slice(5), st = d.steps[i];
    return `<span class="eyebrow">Une étape (un post-it)</span><p style="margin:4px 0 0"><strong>${i + 1}. ${st.n}</strong> : temps de cycle (C/T) de ${st.ct} s par tabouret ;
      l'étape est disponible ${st.dispo} % du temps (pannes, réglages, absences). La boîte de données porte ce qui servira aux calculs.</p>`;
  }
  if (k.startsWith("stock-")) {
    const i = +k.slice(6), st = d.stocks[i];
    return `<span class="eyebrow">Un stock (triangle)</span><p style="margin:4px 0 0"><strong>${st.q}</strong> attendent entre « ${d.steps[i].n} » et « ${d.steps[i + 1].n} » :
      environ <strong>${tm(st.t)}</strong> d'attente pour une pièce qui arrive. Un stock est toujours de la non-valeur ajoutée.</p>`;
  }
  return {
    supplier: `<span class="eyebrow">Le fournisseur</span><p style="margin:4px 0 0">En haut à gauche, avec ce qu'il livre et à quelle fréquence (le camion : une livraison par semaine).</p>`,
    client: `<span class="eyebrow">Le client</span><p style="margin:4px 0 0">En haut à droite, avec sa demande : <strong>240 tabourets par jour</strong>. On démarre la carte par lui : c'est sa demande qui fixe le rythme (takt time).</p>`,
    plan: `<span class="eyebrow">La planification</span><p style="margin:4px 0 0">Elle reçoit les commandes du client et passe celles du fournisseur : le centre du flux d'informations.</p>`,
    info: `<span class="eyebrow">Le flux d'informations</span><p style="margin:4px 0 0">En pointillés : commandes, prévisions, bons de travail. Ici, le client commande chaque jour ; la planification commande chaque semaine au fournisseur.</p>`,
    truckIn: `<span class="eyebrow">Le flux de matières, à l'entrée</span><p style="margin:4px 0 0">Une livraison par semaine : de quoi expliquer un gros stock d'entrée.</p>`,
    truckOut: `<span class="eyebrow">Le flux de matières, à la sortie</span><p style="margin:4px 0 0">Une livraison par jour vers le magasin.</p>`,
    time: `<span class="eyebrow">La frise des temps</span><p style="margin:4px 0 0">En haut, les attentes : 60 + 40 + 30 = <strong>130 min</strong>. En bas, les temps de cycle : 20 + 15 + 40 + 10 = <strong>85 s</strong>.
      Le lead time vaut environ 131 min, dont 75 s de valeur ajoutée (découper, percer, assembler) : un PCE inférieur à 1 %.</p>`,
  }[k] || "";
}

/* =====================================================================
   Indicateurs · le lead time par deux méthodes (exemple du cours)
   ===================================================================== */
const LT = [["Stock d'entrée", 8, 1000, "s"], ["Étape 1", 1, 125, "e"], ["Stock A", 16, 2000, "s"], ["Étape 2", 2, 250, "e"], ["Stock B", 24, 2800, "s"], ["Étape 3", 1, 125, "e"], ["Stock de sortie", 12, 1400, "s"]];

export function mountLeadMethods(root) {
  let mode = null;
  root.innerHTML = `
    <div class="lab-head"><span class="tag">Calcul</span><h3>Un lead time, deux méthodes</h3></div>
    <p class="muted">Un atelier produit <strong>1 000 unités par jour</strong> (journées de 8 h), soit 125 par heure : c'est la capacité fixée par le goulot, l'étape 3.
    On a relevé le temps de chaque étape et de chaque stock, et compté les en-cours.</p>
    <div class="table-wrap table-fit"><table class="data lt-table"><thead><tr><th>Élément</th><th>Temps</th><th>En-cours</th></tr></thead>
      <tbody>${LT.map(([n, h, q, k]) => `<tr class="${k === "s" ? "lt-s" : "lt-e"}"><td>${n}</td><td class="mono">${h} h</td><td class="mono">${fr(q)}</td></tr>`).join("")}</tbody></table></div>
    <div class="lt-frise" aria-hidden="true">${LT.map(([n, h, , k]) => `<i class="${k}" style="flex:${h}" title="${n}"></i>`).join("")}</div>
    <p class="muted" style="font-size:.85rem;margin-top:4px">Frise à l'échelle : <span class="lt-key s"></span> stocks · <span class="lt-key e"></span> étapes.</p>
    <div class="seg" role="group" aria-label="Méthode" style="--cols:3">
      <button data-m="td" aria-pressed="false">Top-Down</button><button data-m="li" aria-pressed="false">Loi de Little</button><button data-m="cmp" aria-pressed="false">Comparer</button>
    </div>
    <div data-out style="margin-top:12px"></div>`;
  const out = root.querySelector("[data-out]");
  const T = {
    td: `<div class="card pr-detail reveal"><span class="eyebrow">Top-Down : on additionne les temps</span>
      <p class="mono" style="margin:6px 0">Σ temps de cycle = 1 + 2 + 1 = 4 h<br>Σ temps de stock = 8 + 16 + 24 + 12 = 60 h<br><strong>Lead time = 4 + 60 = 64 h</strong>, soit 8 jours de 8 h</p>
      <p style="margin:0">On suit une unité de bout en bout, comme sur la frise. <strong>60 h sur 64 se passent en stock : 94 %.</strong></p></div>`,
    li: `<div class="card pr-detail reveal"><span class="eyebrow">Loi de Little : on divise les en-cours</span>
      <p class="mono" style="margin:6px 0">En-cours dans les stocks = 1 000 + 2 000 + 2 800 + 1 400 = 7 200<br>En-cours dans les étapes = 125 + 250 + 125 = 500<br>
      <strong>Lead time = 7 700 ÷ 1 000 = 7,7 jours</strong>, soit 61,6 h</p>
      <p style="margin:0">Le volume produit est la <strong>capacité maximale</strong>, fixée par le goulot. Un comptage suffit : c'est rapide.</p></div>`,
    cmp: `<div class="card pr-detail reveal"><span class="eyebrow">Les deux résultats</span>
      <div class="table-wrap table-fit"><table class="data"><thead><tr><th>Méthode</th><th>Lead time</th><th>Précision</th></tr></thead><tbody>
      <tr><td>Top-Down</td><td class="mono">64 h · 8 j</td><td>Plus précise, plus longue</td></tr>
      <tr><td>Loi de Little</td><td class="mono">61,6 h · 7,7 j</td><td>Moins précise, plus rapide</td></tr></tbody></table></div>
      <ul style="margin:8px 0 0"><li>Même ordre de grandeur : environ 8 jours, 4 % d'écart.</li>
      <li>Top-Down suit une unité ; Little repose sur un comptage d'en-cours qui change d'un jour à l'autre.</li>
      <li>Dans les deux cas, presque tout le temps se passe en stock : <strong>pour réduire le lead time, on réduit les en-cours.</strong></li></ul></div>`,
  };
  root.querySelector(".seg").addEventListener("click", (e) => {
    const b = e.target.closest("[data-m]"); if (!b) return;
    mode = b.dataset.m;
    root.querySelectorAll("[data-m]").forEach((x) => x.setAttribute("aria-pressed", x === b));
    out.innerHTML = T[mode];
  });
  out.innerHTML = `<p class="muted" style="margin:0">Choisis une méthode : calcule d'abord de tête, puis vérifie.</p>`;
}

/* =====================================================================
   Indicateurs · le self (loi de Little sur une file d'attente)
   ===================================================================== */
export function mountSelf(root) {
  let n = 6, cooks = 1;
  root.innerHTML = `
    <div class="lab-head"><span class="tag">Exercice</span><h3>Le self : combien de temps pour être servi ?</h3></div>
    <p class="muted">Le cuisinier sert <strong>un plat toutes les 30 secondes</strong>. Lundi, 6 personnes sont devant toi ; mardi, 15.
    Calcule de tête, puis vérifie avec la file.</p>
    <div class="lab-controls" style="margin-top:0">
      <div class="seg" role="group" aria-label="Jour" style="--cols:2"><button data-d="6" aria-pressed="true">Lundi · 6 devant</button><button data-d="15" aria-pressed="false">Mardi · 15 devant</button></div>
      <label>Personnes devant toi <input type="range" min="0" max="20" value="6" data-n> <span class="mono" data-nv>6</span></label>
      <label><input type="checkbox" data-c> Ouvrir un second point de service</label>
    </div>
    <div class="self-q" data-q aria-hidden="true"></div>
    <div class="calc"><div class="fields" data-f></div><div class="out" data-out></div></div>`;
  const q = root.querySelector("[data-q]"), out = root.querySelector("[data-out]"), f = root.querySelector("[data-f]");
  function render() {
    const lt = ((n + 1) * 0.5) / cooks;
    root.querySelector("[data-n]").value = n; root.querySelector("[data-nv]").textContent = n;
    root.querySelectorAll("[data-d]").forEach((b) => b.setAttribute("aria-pressed", +b.dataset.d === n));
    const lines = cooks === 2 ? [Math.ceil(n / 2), Math.floor(n / 2)] : [n];
    q.innerHTML = lines.map((m, j) => `<div class="self-line"><span class="self-cook">🍲</span>${Array.from({ length: m }, () => `<i></i>`).join("")}${j === 0 ? `<b>toi</b>` : ""}</div>`).join("");
    f.innerHTML = `<p style="margin:0">En-cours : ${n} + toi = <strong>${n + 1}</strong> personnes<br>Débit : ${cooks === 2 ? "2 plats" : "1 plat"} par 30 s = <strong>${cooks * 2} par minute</strong></p>`;
    out.innerHTML = `${fr(lt, 2)} min<small>lead time = en-cours ÷ débit</small>`;
  }
  root.querySelector("[data-n]").addEventListener("input", (e) => { n = +e.target.value; render(); });
  root.querySelector("[data-c]").addEventListener("change", (e) => { cooks = e.target.checked ? 2 : 1; render(); });
  root.querySelector(".seg").addEventListener("click", (e) => { const b = e.target.closest("[data-d]"); if (b) { n = +b.dataset.d; render(); } });
  render();
}

/* =====================================================================
   Indicateurs · PCE : repères et calcul avec les unités
   ===================================================================== */
const PCE_REF = [["Usinage", 1, 20], ["Fabrication", 10, 25], ["Assemblage", 15, 35], ["Process continu", 30, 80], ["Transactionnel", 10, 50], ["Créatif", 5, 25]];
export const pceChartSVG = () => {
  const x0 = 116, sc = 2.6;
  return `<svg viewBox="0 0 360 ${PCE_REF.length * 44 + 40}" class="cg-svg" role="img" aria-label="PCE typique et de classe mondiale par type de processus">
  ${PCE_REF.map(([n, a, b], i) => { const y = 10 + i * 44; return `<text x="${x0 - 8}" y="${y + 20}" text-anchor="end" class="vsm-t b">${n}</text>
    <rect x="${x0}" y="${y + 4}" width="${a * sc}" height="14" rx="3" fill="var(--nvne)"/><text x="${x0 + a * sc + 5}" y="${y + 16}" class="vsm-t s">${a} %</text>
    <rect x="${x0}" y="${y + 21}" width="${b * sc}" height="14" rx="3" fill="var(--va)"/><text x="${x0 + b * sc + 5}" y="${y + 33}" class="vsm-t s">${b} %</text>`; }).join("")}
  <rect x="${x0}" y="${PCE_REF.length * 44 + 18}" width="12" height="10" rx="2" fill="var(--nvne)"/><text x="${x0 + 17}" y="${PCE_REF.length * 44 + 27}" class="vsm-t s">typique</text>
  <rect x="${x0 + 80}" y="${PCE_REF.length * 44 + 18}" width="12" height="10" rx="2" fill="var(--va)"/><text x="${x0 + 97}" y="${PCE_REF.length * 44 + 27}" class="vsm-t s">classe mondiale</text>
</svg>`;
};

export function mountPceCalc(root) {
  const U = [["s", 1, "secondes"], ["min", 60, "minutes"], ["h", 3600, "heures"], ["j7", 7 * 3600, "jours de 7 h"], ["j8", 8 * 3600, "jours de 8 h"], ["j24", 86400, "jours calendaires (24 h)"]];
  root.innerHTML = `
    <div class="lab-head"><span class="tag">Calcul</span><h3>PCE : attention aux échelles</h3></div>
    <p class="muted">Le temps à valeur ajoutée se compte souvent en secondes, le lead time en jours. On convertit <strong>avant</strong> de diviser.</p>
    <div class="calc">
      <div class="fields">
        <label>Σ temps VA (s)<input type="number" min="0" step="1" value="188" data-va></label>
        <label>Lead time<input type="number" min="0.01" step="0.1" value="23.6" data-lt></label>
        <label>Unité du lead time<select data-u>${U.map(([v, , l]) => `<option value="${v}"${v === "j8" ? " selected" : ""}>${l}</option>`).join("")}</select></label>
      </div>
      <div class="out" data-out></div>
    </div>
    <p data-note class="muted" style="margin:8px 0 0;font-size:.92rem"></p>`;
  const va = root.querySelector("[data-va]"), lt = root.querySelector("[data-lt]"), u = root.querySelector("[data-u]");
  const upd = () => {
    const k = U.find((x) => x[0] === u.value)[1], ltS = +lt.value * k, p = (100 * +va.value) / Math.max(1, ltS);
    root.querySelector("[data-out]").innerHTML = `${fr(p, p < 0.1 ? 3 : 2)} %<small>PCE = Σ VA ÷ lead time</small>`;
    const raw = (100 * +va.value) / Math.max(0.01, +lt.value), unit = U.find((x) => x[0] === u.value)[2];
    const over = p > 100 ? ` <strong>Attention : ${fr(p, 0)} % est impossible.</strong> Le lead time ne peut pas être plus court que le temps VA qu'il contient : vérifie les valeurs.` : "";
    root.querySelector("[data-note]").innerHTML = k === 1
      ? `Lead time déjà en secondes, comme le temps VA : aucune conversion, on divise directement.${over}`
      : `Lead time converti : ${fr(+lt.value, 2)} × ${fr(k)} = <strong>${fr(ltS)} s</strong>.
        Sans conversion (en divisant par ${fr(+lt.value, 2)} ${unit}), on obtiendrait ${fr(raw, raw < 1 ? 2 : 0)} % : un résultat ${fr(k)} fois trop grand${raw > 100 ? ", et absurde puisqu'il dépasse 100 %" : ""}.${over}`;
  };
  [va, lt, u].forEach((x) => { x.addEventListener("input", upd); x.addEventListener("change", upd); }); upd();
}

/* =====================================================================
   Takt, goulot, contraintes · repérer, puis faire varier la demande
   ===================================================================== */
const GO = [45, 75, 40, 100, 55];
export function mountGoulot(root) {
  const OPEN = 25200;    // 7 h utiles par jour, en secondes
  let picks = new Set(), phase = "pick", demand = 420, first = "";
  root.innerHTML = `
    <div class="lab-head"><span class="tag">Exercice</span><h3>Contraintes et goulot</h3></div>
    <p class="muted" data-intro></p>
    <div class="go-chart" data-chart></div>
    <div class="lab-controls" data-ctrl></div>
    <div data-fb aria-live="polite"></div>`;
  const chart = root.querySelector("[data-chart]"), ctrl = root.querySelector("[data-ctrl]"), fb = root.querySelector("[data-fb]");
  const takt = () => OPEN / demand;
  function draw() {
    const tk = phase === "pick" ? 60 : takt(), max = 130, H = 180, y0 = 200, w = 50, gap = 18, x0 = 40;
    const bars = GO.map((v, i) => {
      const x = x0 + i * (w + gap), h = (v / max) * H, over = v > tk, isG = v === Math.max(...GO);
      const fill = phase === "pick" ? (picks.has(i) ? "var(--amber)" : "var(--nvne)") : isG ? "var(--waste)" : over ? "var(--amber)" : "var(--va)";
      return `<g class="go-bar${phase === "pick" ? " pick" : ""}" data-i="${i}" ${phase === "pick" ? `tabindex="0" role="button" aria-pressed="${picks.has(i)}" aria-label="Étape ${i + 1}, ${v} secondes"` : ""}>
        <rect x="${x}" y="${y0 - h}" width="${w}" height="${h}" rx="5" fill="${fill}"/>
        <text x="${x + w / 2}" y="${y0 - h - 6}" text-anchor="middle" class="vsm-t b">${v} s</text>
        <text x="${x + w / 2}" y="${y0 + 16}" text-anchor="middle" class="vsm-t s">Étape ${i + 1}</text>
        ${phase !== "pick" && isG ? `<text x="${x + w / 2}" y="${y0 - h - 22}" text-anchor="middle" class="vsm-t b" fill="var(--waste)">goulot</text>` : ""}</g>`;
    }).join("");
    const ty = y0 - (tk / max) * H;
    // Le libellé du takt se place à droite des barres, pour ne jamais chevaucher l'étape 5.
    chart.innerHTML = `<svg viewBox="0 0 420 222" class="cg-svg" role="img" aria-label="Durée de chaque étape face au takt time">
      <path d="M30 ${y0}H370" stroke="var(--border)" stroke-width="1.5"/>
      <path d="M30 ${ty}H370" stroke="var(--heading)" stroke-width="2" stroke-dasharray="7 5"/>${bars}
      <text x="376" y="${ty - 3}" class="vsm-t b">takt</text><text x="376" y="${ty + 12}" class="vsm-t b">${fr(tk, 1)} s</text></svg>`;
  }
  function render() {
    root.querySelector("[data-intro]").innerHTML = phase === "pick"
      ? "Le takt time est de <strong>60 s</strong>. Touche toutes les étapes qui sont des <strong>contraintes</strong>, puis vérifie."
      : "Fais maintenant varier la demande du client (7 h de travail par jour) : le takt bouge, les contraintes aussi. Le goulot, lui, fixe toujours la capacité.";
    draw();
    if (phase === "pick") {
      ctrl.innerHTML = `<button class="btn btn-primary" data-act="check"${picks.size ? "" : " disabled"}>Vérifier</button>`;
    } else {
      const cap = Math.floor(OPEN / Math.max(...GO)), over = GO.filter((v) => v > takt()).length;
      if (!ctrl.querySelector("[data-dem]")) {
        ctrl.innerHTML = `<label>Demande <input type="range" min="200" max="700" step="10" value="${demand}" data-dem> <span class="mono" data-dv></span></label>`;
        ctrl.querySelector("[data-dem]").addEventListener("input", (e) => { demand = +e.target.value; render(); });
      }
      ctrl.querySelector("[data-dv]").textContent = `${demand} / jour`;
      fb.innerHTML = `${first}<div class="card pr-detail"><p style="margin:0">Takt = 25 200 s ÷ ${demand} = <strong>${fr(takt(), 1)} s</strong> · ${over ? `${over} contrainte${over > 1 ? "s" : ""}` : "aucune contrainte"}.
        Capacité fixée par le goulot : 25 200 ÷ 100 = <strong>${cap} pièces par jour</strong> (36 par heure).
        ${demand > cap ? `<br><span style="color:var(--waste);font-weight:600">La demande dépasse la capacité : le client ne sera pas livré à temps.</span>` : `<br><span class="result-ok">La capacité couvre la demande.</span>`}</p></div>`;
    }
  }
  chart.addEventListener("click", (e) => {
    const g = e.target.closest(".go-bar.pick"); if (!g) return;
    const i = +g.dataset.i; picks.has(i) ? picks.delete(i) : picks.add(i); render();
  });
  chart.addEventListener("keydown", (e) => {
    const g = e.target.closest(".go-bar.pick"); if (!g || (e.key !== "Enter" && e.key !== " ")) return;
    e.preventDefault(); const i = +g.dataset.i; picks.has(i) ? picks.delete(i) : picks.add(i); render();
    chart.querySelector(`[data-i="${i}"]`)?.focus();
  });
  ctrl.addEventListener("click", (e) => {
    if (!e.target.closest('[data-act="check"]')) return;
    const want = new Set([1, 3]), good = picks.size === 2 && [...picks].every((i) => want.has(i));
    first = `<p class="yama-feedback ${good ? "ok" : "ko"}">${good ? "✓ Exact" : "✗ Pas tout à fait"} : les étapes 2 (75 s) et 4 (100 s) dépassent le takt de 60 s.
      Ce sont les deux contraintes ; <strong>l'étape 4, la plus longue, est le goulot</strong>. Devant elles, les pièces attendent et les stocks gonflent.</p>`;
    phase = "play";
    render();
  });
  render();
}

/* =====================================================================
   Yamazumi · supprimer la NVA, puis rééquilibrer
   ===================================================================== */
// Tâches par étape : [nature, secondes, déplaçable vers l'étape…]
const YZ = [
  [["va", 30], ["nvne", 15]],
  [["va", 35], ["va", 10, 2], ["nvne", 15], ["nva", 15]],
  [["va", 28], ["nvne", 12]],
  [["va", 32], ["va", 8, 0], ["nvne", 20], ["nva", 40]],
  [["va", 38], ["nvne", 10], ["nva", 7]],
];
export function mountYamaBalance(root) {
  const TAKT = 60;
  let mode = 0;
  const MODES = ["Actuel", "① Supprimer la NVA", "② Rééquilibrer"];
  root.innerHTML = `
    <div class="lab-head"><span class="tag">Schéma</span><h3>Le Yamazumi : zoomer sur le goulot</h3></div>
    <p class="muted">Chaque barre empile les tâches d'une étape, par nature. Sa hauteur est le temps de cycle. Takt : 60 s.</p>
    <div class="seg" role="group" aria-label="Situation" style="--cols:3">${MODES.map((m, i) => `<button data-m="${i}" aria-pressed="${i === 0}">${m}</button>`).join("")}</div>
    <div data-chart></div>
    <div class="yz-legend"><span><i style="background:var(--va)"></i>VA</span><span><i style="background:var(--amber)"></i>NVNE</span><span><i style="background:var(--waste)"></i>NVA</span></div>
    <div data-txt></div>`;
  function tasks() {
    let t = YZ.map((s) => s.map((x) => [...x]));
    if (mode >= 1) t = t.map((s) => s.filter((x) => x[0] !== "nva"));
    if (mode === 2) {
      const moved = t.map(() => []);
      t = t.map((s) => s.filter((x) => { if (x[2] !== undefined) { moved[x[2]].push([x[0], x[1], "moved"]); return false; } return true; }));
      t = t.map((s, i) => [...s, ...moved[i]]);
    }
    return t;
  }
  function render() {
    const t = tasks(), tot = t.map((s) => s.reduce((a, x) => a + x[1], 0)), mx = Math.max(...tot);
    const H = 190, y0 = 214, sc = H / 110, w = 46, gap = 22, x0 = 34;
    const col = { va: "var(--va)", nvne: "var(--amber)", nva: "var(--waste)" };
    const bars = t.map((s, i) => {
      let y = y0; const x = x0 + i * (w + gap);
      const segs = s.map(([k, v, m]) => { y -= v * sc; return `<rect x="${x}" y="${y}" width="${w}" height="${v * sc - 1.5}" rx="3" fill="${col[k]}"${m === "moved" ? ` stroke="var(--heading)" stroke-width="2" stroke-dasharray="4 3"` : ""}/>
        ${v >= 10 ? `<text x="${x + w / 2}" y="${y + (v * sc) / 2 + 4}" text-anchor="middle" class="vsm-t s" fill="#fff">${v}</text>` : ""}`; }).join("");
      return `${segs}<text x="${x + w / 2}" y="${y - 6}" text-anchor="middle" class="vsm-t b yz-tot"${tot[i] === mx ? ` fill="var(--waste)"` : ""}>${tot[i]} s</text>
        <text x="${x + w / 2}" y="${y0 + 16}" text-anchor="middle" class="vsm-t s">Étape ${i + 1}</text>`;
    }).join("");
    const ty = y0 - TAKT * sc;
    root.querySelector("[data-chart]").innerHTML = `<svg viewBox="0 0 420 236" class="cg-svg" role="img" aria-label="Yamazumi : temps de chaque étape empilé par nature de tâche">
      <path d="M24 ${y0}H372" stroke="var(--border)" stroke-width="1.5"/>
      <path d="M24 ${ty}H372" stroke="var(--heading)" stroke-width="2" stroke-dasharray="7 5"/>${bars}<text x="376" y="${ty - 3}" class="vsm-t b">takt</text><text x="376" y="${ty + 12}" class="vsm-t b">60 s</text></svg>`;
    const sum = tot.reduce((a, b) => a + b, 0);
    root.querySelector("[data-txt]").innerHTML = `<div class="card pr-detail">${[
      `<p style="margin:0">Le goulot est l'étape 4 : <strong>100 s, dont 40 s de NVA</strong>. La ligne sort au mieux 3 600 ÷ 100 = <strong>36 pièces par heure</strong>.
        Équilibrer ne suffirait pas : ${sum} s ÷ 5 étapes = <strong>${fr(sum / 5)} s</strong>, toujours au-dessus du takt.</p>`,
      `<p style="margin:0">Sans la NVA, le total tombe à ${sum} s et le goulot à ${mx} s : juste au takt, sans marge pour les aléas. Les étapes 2 et 4 sont pleines, les autres ont de la place.</p>`,
      `<p style="margin:0">On déplace deux tâches (en pointillés) vers des étapes moins chargées. Goulot : <strong>${mx} s</strong>, soit environ <strong>${Math.floor(3600 / mx)} pièces par heure</strong>,
        avec de la marge sous le takt. <strong>D'abord supprimer le gaspillage, puis rééquilibrer.</strong></p>`,
    ][mode]}</div>`;
  }
  root.querySelector(".seg").addEventListener("click", (e) => {
    const b = e.target.closest("[data-m]"); if (!b) return;
    mode = +b.dataset.m; root.querySelectorAll("[data-m]").forEach((x) => x.setAttribute("aria-pressed", x === b)); render();
  });
  render();
}
