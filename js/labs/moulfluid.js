// Étude de cas VSM : l'entreprise Moulfluid (raccords rapides). Données de l'atelier, carte, calculs, histogramme, état futur.
import { esc } from "../util.js";
import { fr, mountVsmMap } from "./cartographier.js";
import { mountToolMatch } from "./ameliorer.js";

export const OPEN_S = 420 * 60;        // 1 jour = 420 min utiles
export const DEMAND = 100000 / 20;      // 100 000 raccords par mois, 20 jours par mois
export const TAKT = OPEN_S / DEMAND;    // 5,04 s

export const STEPS = [
  { n: "Réceptionner", ct: 1, dispo: 95, d: "L'opérateur réception / expédition réceptionne les plaques d'élastomère, les plaques de polyamide et les clips, signe le bordereau et répartit la marchandise." },
  { n: "Contrôler la matière", ct: 3, dispo: 95, d: "Le contrôleur analyse chaque plaque d'élastomère prédécoupée." },
  { n: "Préparer la commande", ct: 12, dispo: 95, d: "Le chef d'équipe attend les plaques contrôlées, reçoit le bon de travail du responsable de production et le remet à l'opérateur de moulage." },
  { n: "Mouler le joint", ct: 8, dispo: 90, d: "L'opérateur n° 1 insère les plaques d'élastomère dans la machine à mouler les joints." },
  { n: "Mouler le corps", ct: 7, dispo: 50, d: "Après l'étape 4 et l'accord du chef d'équipe, l'opérateur n° 2 moule les corps dans le polyamide." },
  { n: "Assembler", ct: 10, dispo: 95, d: "Les opérateurs d'assemblage réunissent joint, corps et clip." },
  { n: "Contrôler le raccord", ct: 5, dispo: 95, d: "Le contrôleur analyse les raccords assemblés." },
  { n: "Emballer", ct: 3, dispo: 95, d: "L'opérateur d'emballage regroupe les raccords par lots de 10." },
  { n: "Expédier", ct: 2, dispo: 95, d: "L'opérateur réception / expédition remet les lots au transporteur et fait signer le bordereau." },
];
// En-cours en raccords équivalents : 1 plaque = 10 composants ; 1 lot = 10 raccords ; un jeu joint + corps + clip = 1 raccord.
export const STOCKS = [
  { q: "10 plaques", t: 6, u: 100, d: "10 plaques d'élastomère attendent le contrôle." },
  { q: "30 plaques", t: 70, u: 300, d: "30 plaques contrôlées attendent que le chef d'équipe les répartisse en bacs." },
  { q: "20 plaques", t: 7, u: 200, d: "20 plaques contrôlées attendent le moulage." },
  { q: "60 plaques", t: 70, u: 600, d: "60 plaques de polyamide attendent le moulage des corps." },
  { q: "50 jeux", t: 9, u: 50, d: "50 joints, 50 corps et 50 clips attendent l'assemblage." },
  { q: "20 raccords", t: 12, u: 20, d: "20 raccords attendent le contrôle." },
  { q: "30 raccords", t: 2, u: 30, d: "30 raccords contrôlés attendent l'emballage." },
  { q: "2 lots", t: 4, u: 20, d: "2 lots emballés attendent l'expédition." },
];
export const NATURE = ["nvne", "nvne", "nvne", "va", "va", "va", "nvne", "nvne", "nvne"];

export const MF = {
  supplier: "Fournisseur", supSub: "plaques et clips", client: "Constructeur", cliSub: "100 000 / mois", plan: "Commercial · Achats",
  infoIn: "mail ou fax", infoOut: "fax, 1 j après", inTruck: "1 camion / semaine", outTruck: "1 camion / jour",
  planTo: 2, planLabel: "bon de travail", steps: STEPS, stocks: STOCKS, rows: [4, 5],
};

export const dataTableHTML = () => `
<div class="table-wrap table-fit"><table class="data mf-table"><thead><tr><th>Étape ou stock</th><th>C/T</th><th>Stock</th><th>Utilisable</th></tr></thead><tbody>
${STEPS.map((s, i) => `<tr class="lt-e"><td><strong>${i + 1}. ${esc(s.n)}</strong><br><small>${esc(s.d)}</small></td><td class="mono">${s.ct} s</td><td></td><td class="mono">${s.dispo} %</td></tr>
  ${STOCKS[i] ? `<tr class="lt-s"><td><small>${esc(STOCKS[i].d)}</small></td><td></td><td class="mono">${STOCKS[i].t} min</td><td></td></tr>` : ""}`).join("")}
</tbody></table></div>
<p class="muted" style="font-size:.88rem">Temps de cycle ramenés à un raccord. Les temps de stock comptent toute l'attente, y compris celle d'une plaque ou d'un lot.
En amont : le client commande par mail ou fax au service commercial, qui transmet aux achats ; les achats commandent au fournisseur par fax, un jour plus tard ;
le fournisseur livre une fois par semaine et dépose les palettes sur le tarmac. En aval : un transporteur livre le client en un jour, avec un camion de 2 500 raccords qui passe une fois par jour.</p>`;

function mfNotes(k) {
  if (k.startsWith("step-")) {
    const i = +k.slice(5), s = STEPS[i];
    return `<span class="eyebrow">Étape ${i + 1}</span><p style="margin:4px 0 0"><strong>${esc(s.n)}</strong> : ${esc(s.d)} C/T ${s.ct} s par raccord, utilisable ${s.dispo} % du temps.</p>`;
  }
  if (k.startsWith("stock-")) {
    const i = +k.slice(6), s = STOCKS[i];
    return `<span class="eyebrow">Stock entre les étapes ${i + 1} et ${i + 2}</span><p style="margin:4px 0 0">${esc(s.d)} Attente : <strong>${s.t} min</strong>, soit ${s.u} raccords équivalents.</p>`;
  }
  return {
    supplier: `<span class="eyebrow">Le fournisseur</span><p style="margin:4px 0 0">Il livre plaques d'élastomère, plaques de polyamide et clips <strong>une fois par semaine</strong>, et dépose les palettes sur le tarmac.</p>`,
    client: `<span class="eyebrow">Le client</span><p style="margin:4px 0 0">Un constructeur automobile : <strong>100 000 raccords par mois</strong>, soit 5 000 par jour avec des mois de 20 jours.</p>`,
    plan: `<span class="eyebrow">Commercial et achats</span><p style="margin:4px 0 0">Le commercial reçoit la commande et la transmet aux achats, qui commandent au fournisseur par fax, un jour plus tard.
      Le responsable de production remet le bon de travail au chef d'équipe.</p>`,
    info: `<span class="eyebrow">Le flux d'informations</span><p style="margin:4px 0 0">Commande du client par mail ou fax ; commande au fournisseur par fax, un jour après ; bon de travail vers l'atelier. Tout est manuel.</p>`,
    truckIn: `<span class="eyebrow">L'approvisionnement</span><p style="margin:4px 0 0">Un camion par semaine : la marchandise est déposée sur le tarmac.</p>`,
    truckOut: `<span class="eyebrow">La livraison</span><p style="margin:4px 0 0">Livraison en un jour, avec un camion de <strong>2 500 raccords</strong> qui passe une fois par jour.</p>`,
    time: `<span class="eyebrow">La frise des temps</span><p style="margin:4px 0 0">Stocks : 6 + 70 + 7 + 70 + 9 + 12 + 2 + 4 = <strong>180 min</strong>. Temps de cycle : 1 + 3 + 12 + 8 + 7 + 10 + 5 + 3 + 2 = <strong>51 s</strong>.</p>`,
  }[k] || "";
}

const LAYERS = [
  { t: "Le décor", d: "Le client et sa demande, l'usine, le fournisseur.", show: { steps: false, stocks: false, flux: false, time: false } },
  { t: "Les étapes", d: "Un post-it par étape, avec ses données.", show: { steps: true, stocks: false, flux: false, time: false } },
  { t: "Les stocks", d: "Les stocks entre les étapes, et la frise des temps.", show: { steps: true, stocks: true, flux: false, time: true } },
  { t: "Les flux", d: "Flux d'informations en pointillés, flux de matières en traits pleins.", show: { steps: true, stocks: true, flux: true, time: true } },
];

export function mountMfMap(root) {
  mountVsmMap(root, {
    title: "La VSM de Moulfluid, couche par couche", intro: "Les quatre temps de la construction : touche-les dans l'ordre.",
    data: MF, notes: mfNotes, layers: LAYERS,
  });
}

export function mountMfDots(root) {
  mountVsmMap(root, {
    title: "La carte, avec ses pastilles", intro: "La même carte, avec les pastilles : vert pour la VA, orange pour la NVNE, rouge pour la NVA.",
    data: MF, notes: mfNotes, dots: { steps: NATURE, stocks: STOCKS.map(() => "nva") },
  });
}

/* Histogramme de l'état actuel : temps de cycle (bruts ou rapportés au temps utilisable), stocks en dessous, ligne de takt. */
export function mountMfHisto(root) {
  let eff = true, pick = null;
  root.innerHTML = `
    <div class="lab-head"><span class="tag">Exercice</span><h3>L'histogramme de l'état actuel</h3></div>
    <p class="muted">Au-dessus de l'axe, le temps de cycle de chaque étape ; en dessous, les stocks (en minutes, à leur propre échelle). La ligne en pointillés est le takt time.
    <strong>Touche la barre du goulot.</strong></p>
    <div class="seg" role="group" aria-label="Temps affiché" style="--cols:2"><button data-e="1" aria-pressed="true">C/T ÷ temps utilisable</button><button data-e="0" aria-pressed="false">C/T brut</button></div>
    <div data-chart></div>
    <div data-fb aria-live="polite"></div>`;
  const chart = root.querySelector("[data-chart]"), fb = root.querySelector("[data-fb]");
  const val = (s) => (eff ? s.ct / (s.dispo / 100) : s.ct);
  function render() {
    const v = STEPS.map(val), mx = Math.max(...v), g = v.indexOf(mx);
    const w = 28, gap = 10, x0 = 30, y0 = 150, sc = 120 / 16, ssc = 70 / 70;
    const bars = STEPS.map((s, i) => {
      const x = x0 + i * (w + gap), h = v[i] * sc, over = v[i] > TAKT;
      const fill = pick === null ? (over ? "var(--amber)" : "var(--va)") : i === g ? "var(--waste)" : over ? "var(--amber)" : "var(--va)";
      return `<g class="go-bar pick" data-i="${i}" tabindex="0" role="button" aria-label="Étape ${i + 1}, ${fr(v[i], 1)} secondes">
        <rect x="${x}" y="${y0 - h}" width="${w}" height="${h}" rx="4" fill="${fill}"${pick === i ? ` stroke="var(--heading)" stroke-width="2.5"` : ""}/>
        <text x="${x + w / 2}" y="${y0 - h - 5}" text-anchor="middle" class="vsm-t s">${fr(v[i], 1)}</text>
        <text x="${x + w / 2}" y="${y0 + 13}" text-anchor="middle" class="vsm-t b">${i + 1}</text></g>`;
    }).join("");
    const stocks = STOCKS.map((s, i) => {
      const x = x0 + i * (w + gap) + w + gap / 2 - 7;
      return `<rect x="${x}" y="${y0 + 20}" width="14" height="${s.t * ssc}" rx="3" fill="var(--waste)" opacity=".55"/>
        <text x="${x + 7}" y="${y0 + 32 + s.t * ssc}" text-anchor="middle" class="vsm-t s">${s.t}</text>`;
    }).join("");
    const ty = y0 - TAKT * sc;
    chart.innerHTML = `<svg viewBox="0 0 380 270" class="cg-svg" role="img" aria-label="Histogramme : temps de cycle des 9 étapes, stocks et takt time">
      <path d="M24 ${y0}H372" stroke="var(--border)" stroke-width="1.5"/>
      <path d="M24 ${ty}H372" stroke="var(--heading)" stroke-width="2" stroke-dasharray="7 5"/>${bars}${stocks}<text x="372" y="${ty - 5}" text-anchor="end" class="vsm-t b">takt 5,04 s</text>
      <text x="372" y="262" text-anchor="end" class="vsm-t s">stocks en minutes ↓</text><text x="26" y="14" class="vsm-t s">secondes ↑</text></svg>`;
    if (pick === null) { fb.innerHTML = ""; return; }
    const good = pick === g;
    fb.innerHTML = `<p class="yama-feedback ${good ? "ok" : "ko"}">${good ? "✓ Oui" : `✗ Non, c'est l'étape ${g + 1}`} :
      ${eff ? `rapporté au temps utilisable, <strong>mouler le corps</strong> prend 7 ÷ 0,5 = <strong>14 s</strong> par raccord : c'est le goulot (capacité 25 200 ÷ 14 = 1 800 raccords par jour).
        Sans tenir compte de sa disponibilité de 50 %, on aurait désigné la préparation de commande (12 s).`
      : `en temps de cycle brut, <strong>préparer la commande</strong> (12 s) paraît le goulot. Mais l'étape 5 n'est utilisable que la moitié du temps : passe en « C/T ÷ temps utilisable ».`}
      Contraintes (au-dessus du takt) : ${v.map((x, i) => (x > TAKT ? i + 1 : null)).filter(Boolean).join(", ")}.</p>`;
  }
  const choose = (g) => { pick = +g.dataset.i; render(); };
  chart.addEventListener("click", (e) => { const g = e.target.closest(".go-bar"); if (g) choose(g); });
  chart.addEventListener("keydown", (e) => { const g = e.target.closest(".go-bar"); if (g && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); choose(g); } });
  root.querySelector(".seg").addEventListener("click", (e) => {
    const b = e.target.closest("[data-e]"); if (!b) return;
    eff = b.dataset.e === "1"; root.querySelectorAll("[data-e]").forEach((x) => x.setAttribute("aria-pressed", x === b)); render();
  });
  render();
}

/* Chasse aux gaspillages : un constat par muda. */
const CONSTATS = [
  ["Réception", "Les palettes sont déposées sur le tarmac, loin du quai central inutilisé : il faut aller les chercher."],
  ["Réception", "Personne n'annonce les camions : le chauffeur cherche le bureau, la marchandise reste dehors."],
  ["Chef d'équipe", "Il fait sans cesse l'aller-retour entre le magasin, les bacs et les postes de travail."],
  ["Chef d'équipe", "Il ne fait que transmettre le bon de travail : le responsable de production pourrait le remettre lui-même."],
  ["Moulage", "60 plaques de polyamide attendent plus d'une heure devant la machine à corps."],
  ["Moulage", "Un mouleur expérimenté sur une autre machine est affecté, sans formation, à une machine qu'il ne connaît pas."],
  ["Assemblage", "Chacun assemble des lots entiers et les pousse vers le contrôle, sans attendre le besoin de l'aval."],
  ["Assemblage", "Des raccords sont repris : les standards de travail sont flous et n'ont pas changé depuis des années."],
];
const MUDA = [
  { t: "Transport", a: 0, why: "Déplacer la marchandise sans valeur ajoutée : livrer au quai, au plus près du besoin." },
  { t: "Attente", a: 1, why: "Le camion et la marchandise attendent : annoncer les livraisons, fixer des créneaux." },
  { t: "Mouvement inutile", a: 2, why: "Les déplacements d'une personne : rapprocher magasin, bacs et postes." },
  { t: "Opération inutile", a: 3, why: "Une étape qui n'ajoute rien : le bon de travail va directement aux opérateurs." },
  { t: "Stock", a: 4, why: "Des en-cours au-delà du besoin : ils allongent le lead time." },
  { t: "Compétences", a: 5, why: "Un savoir-faire non mobilisé, et une personne non formée : affecter et former." },
  { t: "Surproduction", a: 6, why: "Produire par lots, avant le besoin : passer au flux tiré, en petits lots." },
  { t: "Défauts", a: 7, why: "Des reprises : écrire des standards clairs et former au poste." },
];
export function mountMfMuda(root) {
  const board = `<div class="tm-grid">
    <div class="tm-h">Constat sur le terrain</div><div class="tm-h">Muda</div>
    ${CONSTATS.map(([w, c], i) => `<div class="tm-step mf-obs"><span class="tm-id"><b>${i + 1}</b></span><span><em class="mf-where">${w}</em>${esc(c)}</span></div>
      <div class="tm-slot" data-slot="${i}" role="button" tabindex="0" aria-label="Constat ${i + 1} : déposer un muda ici"></div>`).join("")}
  </div>`;
  mountToolMatch(root, {
    title: "Huit constats, huit muda", intro: "Les constats viennent des plans du site et des interviews de l'atelier. Associe à chacun le muda qu'il révèle : chaque muda sert une fois.",
    board, slots: CONSTATS.length, tools: MUDA,
    nouns: { pool: "Muda à placer", all: "Tous les muda sont placés", drop: "Glisser un muda ici" },
  });
}

/* État futur : un bac à sable pour dimensionner le processus et répondre (ou non) à la demande. */
const WIP = [[1, "Actuels"], [0.5, "÷ 2"], [0.2, "÷ 5"]];
const PROPOSAL = {
  steps: [[1, 95, 1], [3, 95, 1], [4, 95, 1], [8, 90, 2], [7, 95, 2], [8, 95, 2], [4, 95, 1], [3, 95, 1], [2, 95, 1]],
  wip: 0.2, trucks: 2,
};
export function mountMfFuture(root) {
  let st, wip, trucks;
  const reset = () => { st = STEPS.map((s) => ({ ct: s.ct, dispo: s.dispo, n: 1 })); wip = 1; trucks = 1; };
  const proposal = () => { st = PROPOSAL.steps.map(([ct, dispo, n]) => ({ ct, dispo, n })); wip = PROPOSAL.wip; trucks = PROPOSAL.trucks; };
  reset();
  root.innerHTML = `
    <div class="lab-head"><span class="tag">Simulateur</span><h3>Dimensionner l'état futur</h3></div>
    <p class="muted">Pour chaque étape, ajuste le temps de cycle (actions sur les muda), le temps utilisable et le nombre de postes en parallèle.
    Réduis les en-cours et choisis le nombre de camions. Objectif : <strong>5 000 raccords par jour</strong>, soit un takt de 5,04&nbsp;s.</p>
    <div class="lab-controls" style="margin-top:0">
      <button class="btn btn-ghost btn-sm" data-act="reset">État actuel</button>
      <button class="btn btn-ghost btn-sm" data-act="prop">Voir une piste</button>
    </div>
    <div class="mf-rows" data-rows></div>
    <div class="lab-controls">
      <span class="mf-glob">En-cours <span class="seg" role="group" aria-label="En-cours" data-wip>${WIP.map(([v, l]) => `<button data-w="${v}">${l}</button>`).join("")}</span></span>
      <span class="mf-glob">Camions par jour <span class="seg" role="group" aria-label="Camions" data-tr>${[1, 2].map((v) => `<button data-t="${v}">${v}</button>`).join("")}</span></span>
    </div>
    <div class="mf-kpis" data-kpi aria-live="polite"></div>
    <div data-prop-note></div>`;
  const rowsEl = root.querySelector("[data-rows]");
  const stepper = (i, k, txt) => `<span class="stp"><button data-i="${i}" data-a="${k}-" aria-label="Moins">−</button><b>${txt}</b><button data-i="${i}" data-a="${k}+" aria-label="Plus">+</button></span>`;
  function render() {
    const e = st.map((s) => s.ct / (s.dispo / 100) / s.n), mx = Math.max(...e), g = e.indexOf(mx);
    rowsEl.innerHTML = `<div class="mf-row mf-head"><span>Étape</span><span>C/T</span><span>Utilisable</span><span>Postes</span><span>Temps effectif</span></div>` +
      STEPS.map((s, i) => `<div class="mf-row${i === g ? " goulot" : ""}">
        <span class="mf-n"><b>${i + 1}</b> ${esc(s.n)}</span>
        ${stepper(i, "ct", `${st[i].ct} s`)}${stepper(i, "dispo", `${st[i].dispo} %`)}${stepper(i, "n", `× ${st[i].n}`)}
        <span class="mf-bar"><i style="width:${Math.min(100, (e[i] / 15) * 100)}%;background:${e[i] > TAKT ? (i === g ? "var(--waste)" : "var(--amber)") : "var(--va)"}"></i>
        <em class="mono">${fr(e[i], 2)} s</em><span class="mf-takt" style="left:${(TAKT / 15) * 100}%"></span></span>
      </div>`).join("");
    const capProd = Math.floor(OPEN_S / mx), capTruck = trucks * 2500, cap = Math.min(capProd, capTruck);
    const stockMin = STOCKS.reduce((a, s) => a + s.t, 0) * wip, ctSum = st.reduce((a, s) => a + s.ct, 0);
    const ltMin = stockMin + ctSum / 60, va = st[3].ct + st[4].ct + st[5].ct, pce = (100 * va) / (ltMin * 60);
    const delay = DEMAND * 20 / cap + ltMin / 420 + 1;
    const ok = cap >= DEMAND;
    root.querySelectorAll("[data-w]").forEach((b) => b.setAttribute("aria-pressed", +b.dataset.w === wip));
    root.querySelectorAll("[data-t]").forEach((b) => b.setAttribute("aria-pressed", +b.dataset.t === trucks));
    root.querySelector("[data-kpi]").innerHTML = `
      <div class="mf-kpi"><span>Goulot</span><b>${g + 1}. ${esc(STEPS[g].n)}</b><small>${fr(mx, 2)} s par raccord</small></div>
      <div class="mf-kpi"><span>Capacité</span><b>${fr(cap)} / jour</b><small>${capTruck < capProd ? "limitée par le transport" : `production : ${fr(capProd)} / jour`}</small></div>
      <div class="mf-kpi"><span>Lead time</span><b>${fr(ltMin, 0)} min</b><small>${fr(ltMin / 420, 2)} jour · PCE ${fr(pce, 2)} %</small></div>
      <div class="mf-kpi ${ok ? "ok" : "ko"}"><span>Commande d'un mois</span><b>${fr(delay, 1)} jours</b><small>${ok ? "✓ la demande est couverte" : `✗ il manque ${fr(DEMAND - cap)} raccords par jour`}</small></div>`;
  }
  rowsEl.addEventListener("click", (e) => {
    const b = e.target.closest("[data-a]"); if (!b) return;
    const s = st[+b.dataset.i], [k, sign] = [b.dataset.a.slice(0, -1), b.dataset.a.slice(-1) === "+" ? 1 : -1];
    if (k === "ct") s.ct = Math.max(1, Math.min(20, s.ct + sign));
    if (k === "dispo") s.dispo = Math.max(50, Math.min(100, s.dispo + 5 * sign));
    if (k === "n") s.n = Math.max(1, Math.min(4, s.n + sign));
    root.querySelector("[data-prop-note]").innerHTML = "";
    render();
  });
  root.querySelector("[data-wip]").addEventListener("click", (e) => { const b = e.target.closest("[data-w]"); if (b) { wip = +b.dataset.w; render(); } });
  root.querySelector("[data-tr]").addEventListener("click", (e) => { const b = e.target.closest("[data-t]"); if (b) { trucks = +b.dataset.t; render(); } });
  root.querySelector('[data-act="reset"]').addEventListener("click", () => { reset(); root.querySelector("[data-prop-note]").innerHTML = ""; render(); });
  root.querySelector('[data-act="prop"]').addEventListener("click", () => {
    proposal(); render();
    root.querySelector("[data-prop-note]").innerHTML = `<div class="card pr-detail reveal"><span class="eyebrow">Une piste parmi d'autres</span><ul style="margin:6px 0 0">
      <li><strong>Préparer la commande</strong> : le bon de travail va directement aux opérateurs, les bacs sont préparés en amont (12 → 4 s).</li>
      <li><strong>Mouler le corps</strong> : la machine n'est plus prêtée à l'autre usine (50 → 95 %), et on double le moulage des joints et des corps.</li>
      <li><strong>Assembler</strong> : des standards clairs suppriment les reprises (10 → 8 s) ; un second poste en parallèle.</li>
      <li><strong>Contrôler</strong> : des critères standard accélèrent le contrôle (5 → 4 s).</li>
      <li><strong>Flux tiré</strong> en petits lots : en-cours divisés par 5. Un second camion par jour.</li></ul>
      <p class="muted" style="margin:8px 0 0">Les gains de temps sont des hypothèses : dans l'atelier, chaque équipe les estime à partir de ses constats.
      Ce qui ne change pas : sans traiter le goulot et le transport, aucune action sur les stocks ne suffit à livrer 5 000 raccords par jour.</p></div>`;
  });
  render();
}
