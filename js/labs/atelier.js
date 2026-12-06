// Labo : l'atelier juste-à-temps en 5 rounds (inspiré du jeu de l'UAP aéronautique).
// Simulation à événements discrets, pas de 0,1 s : 6 postes, une logistique qui porte les lots, un client.
import { setupCanvas, cssVar, fmt, whenVisible, esc } from "../util.js";
import { rng } from "./jat.js";

export const TARGET = 25;                   // pièces commandées par le client
export const OBJ = { total: 150, lt: 25, wip: 6, conf: 95 };
const STATIONS = ["Barres noires", "Cubes noirs", "Blancs et rouge", "Bleus et verts", "Cubes jaunes", "Contrôle"];
const SPEED = 120;      // vitesse du logisticien (unités du plan par seconde, le plan fait 600 × 400)
const HANDLE = 0.4;     // prise ou dépose d'un lot (s)
const HANDOFF = 0.5;    // passage direct entre voisins (s)

// Plan de l'atelier. Au départ, comme dans le cours : postes dispersés, l'ordre 1 → 6 zigzague dans la salle,
// le client est dans une autre salle. « Rapprocher » : les postes sont alignés dans l'ordre du flux.
export const LAYOUTS = {
  scattered: { st: [[190, 322], [450, 212], [190, 100], [380, 100], [380, 322], [84, 212]], client: [556, 346], base: [536, 62] },
  line: { st: [[50, 212], [130, 212], [210, 212], [290, 212], [370, 212], [450, 212]], client: [548, 212], base: [536, 62] },
};

export const BASE = {
  lot: 5, layout: "scattered", logisticians: 1, pull: false, kanban: 1,
  times: [2, 2, 4.2, 3.4, 2, 1.6],   // secondes par pièce et par poste
  scrap: 0.02, nc: 0.12, preload: 0, check: 0,
};

export const IMPROVEMENTS = [
  { id: "lot1", t: "Pièce à pièce (lot de 1)", s: "Lot de 1", d: "Chaque pièce part vers le poste suivant dès qu'elle est finie.", apply: (c) => ({ ...c, lot: 1 }) },
  { id: "close", t: "Rapprocher les postes", s: "Postes rapprochés", d: "Aligner les tables dans l'ordre du flux : les voisins se passent les pièces, sans logistique.", apply: (c) => ({ ...c, layout: "line" }) },
  { id: "balance", t: "Équilibrer la charge", s: "Charge équilibrée", d: "Répartir les opérations pour que chaque poste ait le même temps de cycle.", apply: (c) => ({ ...c, times: c.times.map(() => c.times.reduce((a, b) => a + b, 0) / c.times.length) }) },
  { id: "pull", t: "Flux tiré (kanban)", s: "Flux tiré", d: "Un poste ne produit que si l'aval a consommé : un seul lot d'en-cours entre deux postes.", apply: (c) => ({ ...c, pull: true }) },
  { id: "std", t: "Standard au poste + poka-yoke", s: "Standard + poka-yoke", d: "Pièce modèle, gestes standard et détrompeurs : moins de rebuts et de défauts.", apply: (c) => ({ ...c, scrap: 0.003, nc: 0.008 }) },
  { id: "lot10", t: "Lots de 10", s: "Lots de 10", d: "Moins de manutentions : on attend d'avoir 10 pièces avant de les passer.", trap: true, apply: (c) => ({ ...c, lot: 10 }) },
  { id: "bonus", t: "Prime au rendement individuel", s: "Prime individuelle", d: "Chaque opérateur est payé à la pièce pour aller plus vite.", trap: true, apply: (c) => ({ ...c, times: c.times.map((x) => x * 0.92), scrap: c.scrap + 0.015, nc: c.nc + 0.08 }) },
  { id: "buffer", t: "Stock tampon de sécurité", s: "Stock tampon", d: "Constituer d'avance un stock de 10 pièces devant le poste 3 et autoriser 2 lots d'avance entre les postes, pour qu'il ne manque jamais de rien.", trap: true, apply: (c) => ({ ...c, preload: 10, kanban: 2 }) },
  { id: "logist2", t: "Recruter un 2e logisticien", s: "2e logisticien", d: "Deux personnes pour transporter les lots entre les postes.", trap: true, apply: (c) => ({ ...c, logisticians: 2 }) },
  { id: "check", t: "Contrôle qualité à chaque poste", s: "Contrôle à chaque poste", d: "Chaque opérateur vérifie la pièce reçue avant de travailler.", trap: true, apply: (c) => ({ ...c, check: 0.6, nc: c.nc * 0.5 }) },
];

export function simulateAtelier(cfg, seed = 11) {
  // Aléa de durée tiré une fois pour toutes par (pièce, poste) : deux rounds identiques donnent le même résultat,
  // et seule l'amélioration choisie fait varier les métriques.
  const r = rng(seed), NOISE = Array.from({ length: 200 }, () => Array.from({ length: 6 }, () => 0.85 + 0.3 * r()));
  const SCRAP_AT = Array.from({ length: 200 }, () => Math.floor(r() * 6)); // poste où une pièce rebutée tombe
  const DT = 0.1, n = cfg.times.length, L = LAYOUTS[cfg.layout];
  // Le logisticien se place à côté de la table (ou devant le client), pas dessus.
  const pos = (k) => (k >= n ? [L.client[0] - 46, L.client[1]] : [L.st[k][0] + 46, L.st[k][1] + 4]);
  const inQ = Array.from({ length: n }, () => []);   // pièces en attente devant chaque poste
  const outB = Array.from({ length: n }, () => []);  // pièces finies après chaque poste (lot en formation ou à enlever)
  const busy = Array(n).fill(null);                   // { p, left }
  const hand = [];                                    // passages directs entre voisins : { p[], from, to, at }
  const men = Array.from({ length: cfg.layout === "line" ? 0 : cfg.logisticians }, (_, i) => ({ x: L.base[0] - i * 26, y: L.base[1], st: "idle", job: null, carry: [], left: 0 }));
  let scrapAcc = 0.5, ncAcc = 0.5;
  let released = 0, t = 0, scrapped = 0, firstLot = null, trips = 0, manBusy = 0, wipArea = 0;
  const delivered = [], frames = [];
  const limit = cfg.lot * cfg.kanban; // kanban : en-cours maximum entre deux postes

  // Stock tampon : pièces fabriquées d'avance, posées devant le goulot P3 (lancées à t = 0).
  const newPiece = () => {
    const p = { start: t, id: released++ };
    scrapAcc += cfg.scrap * n;
    if (scrapAcc >= 1) { scrapAcc -= 1; p.scrapAt = SCRAP_AT[p.id % 200]; }
    else { ncAcc += cfg.nc; if (ncAcc >= 1) { ncAcc -= 1; p.nc = true; } }
    return p;
  };
  for (let i = 0; i < cfg.preload; i++) { const p = newPiece(); if (p.scrapAt !== undefined && p.scrapAt < 2) p.scrapAt = 2; inQ[2].push(p); }
  const carriedFrom = (k) => men.reduce((a, m) => a + (m.job && m.job.from === k ? m.carry.length : 0), 0) + hand.filter((x) => x.from === k).reduce((a, x) => a + x.p.length, 0);
  const downstreamLoad = (k) => outB[k].length + (k + 1 < n ? inQ[k + 1].length : 0) + carriedFrom(k);
  // Un lot part quand il est complet. En flux poussé, le poste 1 produit sans s'arrêter : les lots se complètent toujours.
  const releasable = (k) => Math.floor(outB[k].length / cfg.lot) * cfg.lot;
  const arrive = (k, pieces) => {
    if (k >= n) { pieces.forEach((p) => { p.done = t; delivered.push(p); }); if (firstLot === null) firstLot = t; }
    else inQ[k].push(...pieces);
  };
  const walk = (m, [x, y]) => { // avance vers (x, y) ; renvoie vrai à l'arrivée
    const dx = x - m.x, dy = y - m.y, d = Math.hypot(dx, dy), step = SPEED * DT;
    if (d <= step) { m.x = x; m.y = y; return true; }
    m.x += (dx / d) * step; m.y += (dy / d) * step; return false;
  };

  while (delivered.length < TARGET && t < 600) {
    // passages directs entre voisins (postes rapprochés)
    for (let i = hand.length - 1; i >= 0; i--) if (hand[i].at <= t + 1e-9) { const x = hand.splice(i, 1)[0]; arrive(x.to, x.p); }
    // postes
    for (let k = 0; k < n; k++) {
      if (busy[k]) {
        busy[k].left -= DT;
        if (busy[k].left <= 1e-9) {
          const p = busy[k].p; busy[k] = null;
          if (p.scrapAt === k) scrapped++;
          else outB[k].push(p);
        }
      }
      if (!busy[k] && (!cfg.pull || downstreamLoad(k) < limit)) {
        const dur = (p) => (cfg.times[k] + cfg.check) * NOISE[p.id % 200][k];
        if (k === 0) {
          {
            // Rebut et défaut décidés pièce par pièce, dans l'ordre de lancement, au taux prévu (pas de tirage au sort) :
            // les mêmes pièces sont touchées quelle que soit l'organisation, donc les rounds restent comparables.
            const p = newPiece();
            busy[0] = { p, left: dur(p) };
          }
        }
        else if (inQ[k].length) { const p = inQ[k].shift(); busy[k] = { p, left: dur(p) }; }
      }
      if (cfg.layout === "line") {
        const c = releasable(k);
        if (c) hand.push({ p: outB[k].splice(0, c), from: k, to: k + 1, at: t + HANDOFF, t0: t });
      }
    }
    // logistique : chaque logisticien prend le lot prêt depuis le plus longtemps
    men.forEach((m) => {
      if (m.st === "idle") {
        const taken = new Set(men.filter((o) => o.job).map((o) => o.job.from));
        let best = null;
        for (let k = 0; k < n; k++) if (!taken.has(k) && releasable(k)) { if (best === null || outB[k][0].ready < outB[best][0].ready) best = k; }
        if (best !== null) { m.job = { from: best }; m.st = "toPick"; }
      }
      if (m.st !== "idle") manBusy += DT;
      if (m.st === "toPick" && walk(m, pos(m.job.from))) { m.st = "pick"; m.left = HANDLE; }
      else if (m.st === "pick" && (m.left -= DT) <= 1e-9) {
        const c = releasable(m.job.from);
        if (!c) { m.st = "idle"; m.job = null; }
        else { m.carry = outB[m.job.from].splice(0, c); m.st = "toDrop"; trips++; }
      } else if (m.st === "toDrop" && walk(m, pos(m.job.from + 1))) { m.st = "drop"; m.left = HANDLE; }
      else if (m.st === "drop" && (m.left -= DT) <= 1e-9) { arrive(m.job.from + 1, m.carry); m.carry = []; m.job = null; m.st = "idle"; }
    });
    outB.forEach((b) => b.forEach((p) => { if (p.ready === undefined) p.ready = t; }));
    const w = inQ.reduce((a, q) => a + q.length, 0) + outB.reduce((a, q) => a + q.length, 0) + men.reduce((a, m) => a + m.carry.length, 0) + hand.reduce((a, x) => a + x.p.length, 0);
    wipArea += w * DT;
    if (Math.round(t * 10) % 2 === 0) frames.push({
      t, q: inQ.map((q) => q.length), o: outB.map((q) => q.length), b: busy.map(Boolean),
      m: men.map((x) => ({ x: x.x, y: x.y, c: x.carry.length })),
      h: hand.map((x) => ({ from: x.from, to: x.to, f: Math.min(1, (t - x.t0) / HANDOFF), c: x.p.length })),
      d: delivered.length, s: scrapped, tr: trips,
    });
    t = Math.round((t + DT) * 10) / 10;
  }
  const lts = delivered.map((p) => p.done - p.start);
  const conf = delivered.length ? (delivered.filter((p) => !p.nc).length / delivered.length) * 100 : 0;
  return {
    total: delivered.length >= TARGET ? t : null, delivered: delivered.length, first: firstLot,
    lt: lts.length ? lts.reduce((a, b) => a + b, 0) / lts.length : null,
    wip: wipArea / Math.max(t, 1), conf, scrapped, trips, manLoad: men.length ? manBusy / men.length / Math.max(t, 1) : 0,
    frames, leftover: released - delivered.length - scrapped,
  };
}

export const objOk = (res) => ({
  total: res.total !== null && res.total <= OBJ.total,
  lt: res.lt !== null && res.lt <= OBJ.lt,
  wip: res.wip < OBJ.wip,
  conf: res.conf >= OBJ.conf,
});

/* =====================================================================
   Interface du jeu
   ===================================================================== */
const pct = (x) => `${fmt(x, 0)} %`;
const sec = (x) => (x === null ? "incomplet" : `${fmt(x, 0)} s`);

// Analyse d'une décision, dans son contexte (configuration et résultats avant / après).
export function analyse(id, before, after, rb, ra) {
  const d = (a, b, f = sec) => `${f(a)} → ${f(b)}`;
  const scattered = before.layout === "scattered";
  switch (id) {
    case "lot1": return scattered
      ? { v: "warn", txt: `Bonne idée, mais trop tôt : les postes sont encore éloignés, chaque pièce doit être portée par la logistique.
          Transports ${rb.trips} → ${ra.trips}, logisticien occupé ${pct(ra.manLoad * 100)} du temps : <strong>c'est lui qui devient le goulot</strong>
          (temps ${d(rb.total, ra.total)}). Rapproche d'abord les postes : le pièce à pièce donne alors tout son effet.` }
      : { v: "ok", txt: `Chaque pièce passe au poste suivant dès qu'elle est finie : premier lot ${d(rb.first, ra.first)}, lead time ${d(rb.lt, ra.lt)}.` };
    case "close": return { v: "ok", txt: `Le transport est un gaspillage : postes alignés dans l'ordre du flux, les voisins se passent les pièces de la main à la main.
      ${rb.trips ? `${rb.trips} transports supprimés, ` : ""}temps ${d(rb.total, ra.total)}, lead time ${d(rb.lt, ra.lt)}.` };
    case "balance": return scattered
      ? { v: "warn", txt: `Effet limité (temps ${d(rb.total, ra.total)}) : tant que la logistique est le goulot, accélérer les postes ne change presque rien.` }
      : before.lot >= 5
        ? { v: "warn", txt: `Effet limité (temps ${d(rb.total, ra.total)}) : les pièces attendent surtout que leur lot soit complet. L'équilibrage donne son plein effet en pièce à pièce.` }
        : { v: "ok", txt: `Le poste 3 (4,2 s) était le goulot. À 2,5 s partout, le flux s'écoule au rythme du nouveau temps de cycle : temps ${d(rb.total, ra.total)}, en-cours ${d(rb.wip, ra.wip, (x) => fmt(x, 1))}.` };
    case "pull": return scattered
      ? { v: "warn", txt: `Bonne idée, mais : avec la logistique, chaque poste attend que son lot soit enlevé avant de reproduire. Temps ${d(rb.total, ra.total)}.
          Le kanban marche quand les lots sont petits et les postes proches.` }
      : before.lot >= 5
        ? { v: "warn", txt: `Avec des lots de ${before.lot}, le kanban autorise encore ${before.lot * before.kanban} pièces entre chaque poste : en-cours ${d(rb.wip, ra.wip, (x) => fmt(x, 1))} seulement. Il prend tout son sens en pièce à pièce.` }
        : { v: "ok", txt: `En-cours plafonné entre deux postes : en-cours ${d(rb.wip, ra.wip, (x) => fmt(x, 1))}, lead time ${d(rb.lt, ra.lt)}. On ne produit plus que ce que l'aval consomme.
            ${ra.total !== null && rb.total !== null && ra.total > rb.total + 3 ? `Le temps total augmente un peu (${d(rb.total, ra.total)}) : en flux tendu, un poste attend dès que son voisin a un aléa. C'est le prix d'un en-cours minimal ; l'équilibrage et le standard réduisent ces aléas.` : ""}` };
    case "std": return { v: "ok", txt: `Pièce modèle, gestes standard et détrompeurs : conformes ${d(rb.conf, ra.conf, pct)}, rebuts ${rb.scrapped} → ${ra.scrapped}. Sans cela, les 95 % sont hors d'atteinte.
      ${!before.pull && ra.wip > rb.wip + 0.5 ? "L'en-cours monte un peu : en flux poussé, les pièces qui ne partent plus au rebut restent dans l'atelier. Seul le flux tiré plafonne l'en-cours." : ""}
      ${ra.total !== null && rb.total !== null && ra.total > rb.total + 3 ? `Le temps ne baisse pas (${d(rb.total, ra.total)}) : le goulot est ailleurs${scattered ? ", dans la logistique" : ""}.` : ""}` };
    case "lot10": return { v: "ko", txt: `Moins de manutentions, mais chaque pièce attend que 9 autres soient finies : premier lot ${d(rb.first, ra.first)}, lead time ${d(rb.lt, ra.lt)}.` };
    case "bonus": return { v: "ko", txt: `Chacun va 8 % plus vite, mais la qualité s'effondre : conformes ${d(rb.conf, ra.conf, pct)}, rebuts ${rb.scrapped} → ${ra.scrapped}.
      On optimise le poste, pas le flux, et l'objectif individuel pousse à produire même sans besoin.` };
    case "buffer": return { v: "ko", txt: `${ra.total !== null && rb.total !== null && ra.total < rb.total - 3 ? `Le temps baisse (${d(rb.total, ra.total)}) parce que 10 pièces étaient déjà fabriquées : c'est un trompe-l'œil. ` : ""}Plus de stock, c'est plus d'en-cours
      (${d(rb.wip, ra.wip, (x) => fmt(x, 1))}) et un lead time plus long (${d(rb.lt, ra.lt)}) : les pièces dorment devant le goulot. Le stock rassure, mais il cache les problèmes.` };
    case "logist2": return scattered
      ? { v: "ko", txt: `Fausse bonne idée : le temps baisse un peu (${d(rb.total, ra.total)}), mais on paie une personne de plus pour un gaspillage, le transport.
          Rapprocher les postes le supprime, sans coût.` }
      : { v: "ko", txt: `Aucun effet : les postes sont rapprochés, il n'y a plus rien à transporter. Une personne de plus, pour rien.` };
    case "check": return { v: "ko", txt: `Contrôler n'empêche pas de produire des défauts : chaque poste passe 0,6 s par pièce à vérifier, une NVNE de plus
      (temps ${d(rb.total, ra.total)}${ra.total !== null && rb.total !== null && ra.total <= rb.total + 3 ? " : ici le goulot est ailleurs, mais ce temps est perdu" : ""}),
      et les conformes ne montent qu'à ${pct(ra.conf)}. Le poka-yoke, lui, rend l'erreur impossible.` };
  }
  return { v: "ok", txt: "" };
}
const UNUSED = {
  lot1: "réduire les lots fait chuter le délai du premier lot et le lead time.",
  close: "aligner les postes supprime le transport et libère le pièce à pièce.",
  balance: "équilibrer supprime le goulot du poste 3 (4,2 s).",
  pull: "le kanban plafonne l'en-cours et supprime la surproduction.",
  std: "standard et poka-yoke sont indispensables pour 95 % de conformes.",
};

export function mountAtelier(root) {
  let cfg = { ...BASE }, visual = false;
  const results = [];     // { id, label, cfg, res }
  let anim = null, visible = true, playing = null;
  let shown = { cfg, frame: null, res: null };
  let posNow = LAYOUTS.scattered.st.map((p) => [...p]);

  root.innerHTML = `
    <div class="lab-head"><span class="tag">Jeu</span><h3>L'atelier juste-à-temps : 5 rounds pour atteindre les objectifs</h3></div>
    <p style="margin-top:0">Ton UAP fabrique des pièces pour l'aéronautique, en 6 postes. Le client commande <strong>${TARGET} pièces</strong>.
    Au round 1, tu démarres comme dans l'atelier : <strong>flux poussé, lots de 5, postes dispersés</strong> (un logisticien porte les lots d'un poste à l'autre),
    objectifs individuels. Ensuite, <strong>une seule amélioration de processus par round</strong>. Le management visuel, lui, est libre.</p>
    <div class="at-goals"><span class="eyebrow" style="margin:0">Objectifs</span>
      <span class="chip">${TARGET} pièces en ≤ ${OBJ.total} s</span><span class="chip">Lead time ≤ ${OBJ.lt} s</span><span class="chip">En-cours &lt; ${OBJ.wip}</span><span class="chip">≥ ${OBJ.conf} % conformes</span></div>
    <div class="at-status" aria-live="off">
      <span>⏱ <b class="mono" data-s="t">0 s</b></span><span>Livrées <b class="mono" data-s="d">0 / ${TARGET}</b></span>
      <span>Rebuts <b class="mono" data-s="s">0</b></span><span>Transports <b class="mono" data-s="tr">0</b></span>
    </div>
    <div class="canvas-box"><canvas aria-label="Plan animé de l'atelier : postes, logisticien, client"></canvas></div>
    <div class="legend at-legend"><span><i style="background:var(--waste)"></i>en attente devant le poste</span><span><i style="background:var(--amber)"></i>pièces finies, à passer au poste suivant</span>
      <span><i style="background:#E67E22;border-radius:50%"></i>logisticien</span><span><i style="background:var(--va);border-radius:50%"></i>poste au travail</span></div>
    <div class="lab-controls">
      <label><input type="checkbox" data-visual> Management visuel (libre) : compteurs d'en-cours, goulot, charge du logisticien</label>
      <span class="at-play" data-play hidden><button class="btn btn-ghost btn-sm" data-fast>⏩ Accélérer</button><button class="btn btn-ghost btn-sm" data-skip>⏭ Résultat du round</button></span>
    </div>
    <div data-stage></div>
    <h4 style="margin:18px 0 6px">Tableau de suivi</h4>
    <div class="table-wrap"><table class="data at-table">
      <thead><tr><th>#</th><th>Choix</th><th>25 pièces</th><th>Lead time</th><th>En-cours</th><th>Conformes</th></tr>
        <tr class="at-obj"><td></td><td>Objectif</td><td>≤ ${OBJ.total} s</td><td>≤ ${OBJ.lt} s</td><td>&lt; ${OBJ.wip}</td><td>≥ ${OBJ.conf} %</td></tr></thead>
      <tbody data-rows></tbody></table></div>`;

  const canvas = root.querySelector("canvas");
  const W = 600, H = 400;
  const ctx = setupCanvas(canvas, W, H);
  const stage = root.querySelector("[data-stage]");
  const big = () => (canvas.clientWidth && canvas.clientWidth < 480 ? 1.45 : 1); // texte agrandi sur petit écran

  /* ---------- dessin ---------- */
  function txt(s, x, y, { size = 12, w = 600, color = cssVar("--heading"), align = "center", font = "Inter" } = {}) {
    ctx.font = `${w} ${size}px ${font}, sans-serif`; ctx.fillStyle = color; ctx.textAlign = align; ctx.fillText(s, x, y);
  }
  function person(x, y, carry, k) {
    ctx.fillStyle = "#E67E22"; ctx.strokeStyle = "#7A3E0C"; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(x, y - 15, 6.5, 0, 7); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(x - 8, y - 7, 16, 17, [7, 7, 3, 3]); ctx.fill(); ctx.stroke();
    if (carry) {
      ctx.fillStyle = cssVar("--amber"); ctx.strokeStyle = cssVar("--slate"); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.roundRect(x - 11, y - 38, 22, 14, 3); ctx.fill(); ctx.stroke();
      txt(`${carry}`, x, y - 27, { size: 10 * k, w: 800, color: "#2F2A1A" });
    }
  }
  function stack(cnt, x, y, color, k) { // petits carrés, 6 par ligne, centrés sur x
    const sz = 7, gap = 2, per = 6, max = 12, shownN = Math.min(cnt, max);
    for (let i = 0; i < shownN; i++) {
      const row = Math.floor(i / per), col = i % per;
      ctx.fillStyle = color; ctx.fillRect(x - (per * (sz + gap)) / 2 + col * (sz + gap), y - row * (sz + gap), sz, sz);
    }
    if (cnt > max) txt(`+${cnt - max}`, x + (per * (sz + gap)) / 2 + 12, y + 7, { size: 10 * k, w: 700, color });
  }
  function draw(f, pos, c, res) {
    const k = big(), L = LAYOUTS[c.layout], n = 6;
    ctx.clearRect(0, 0, W, H);
    // salle de l'UAP et « autre salle » du client
    ctx.fillStyle = cssVar("--surface-2"); ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = cssVar("--border"); ctx.lineWidth = 2; ctx.setLineDash([]);
    ctx.strokeRect(8, 8, 500, H - 16);
    txt("UAP", 22, 28, { size: 12 * k, w: 700, color: cssVar("--text-2"), align: "left" });
    txt("autre salle", L.client[0], L.client[1] - 36, { size: 10 * k, w: 600, color: cssVar("--text-2") });
    // logistique (base)
    ctx.setLineDash([4, 4]); ctx.strokeStyle = cssVar("--text-2"); ctx.lineWidth = 1;
    ctx.strokeRect(L.base[0] - 44, L.base[1] - 26, 88, 52); ctx.setLineDash([]);
    txt("Logistique", L.base[0], L.base[1] + 40, { size: 10 * k, color: cssVar("--text-2") });
    // trajet du flux
    const pts = [...pos, L.client];
    ctx.strokeStyle = c.layout === "line" ? cssVar("--va") : cssVar("--waste"); ctx.globalAlpha = 0.35; ctx.lineWidth = 2; ctx.setLineDash(c.layout === "line" ? [] : [6, 5]);
    ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
    // client
    const [cx, cy] = L.client;
    ctx.fillStyle = cssVar("--slate"); ctx.beginPath(); ctx.roundRect(cx - 30, cy - 26, 60, 52, 10); ctx.fill();
    txt("CLIENT", cx, cy - 4, { size: 11 * k, w: 700, color: "#fff" });
    txt(`${f ? f.d : 0}/${TARGET}`, cx, cy + 14 * Math.min(k, 1.2), { size: 11 * k, w: 700, color: "#fff", font: "JetBrains Mono" });
    // goulot (management visuel)
    const maxT = Math.max(...c.times);
    const hasB = new Set(c.times.map((v) => v.toFixed(2))).size > 1;
    for (let i = 0; i < n; i++) {
      const [x, y] = pos[i];
      const isB = visual && hasB && Math.abs(c.times[i] - maxT) < 1e-6;
      ctx.fillStyle = cssVar("--surface"); ctx.strokeStyle = isB ? cssVar("--waste") : cssVar("--slate"); ctx.lineWidth = isB ? 3 : 1.8;
      ctx.beginPath(); ctx.roundRect(x - 33, y - 22, 66, 44, 8); ctx.fill(); ctx.stroke();
      txt(`P${i + 1}`, x, y - 2, { size: 15 * k, w: 800, font: "Poppins" });
      txt(`${fmt(c.times[i] + c.check, 1)} s`, x, y + 15, { size: 10 * k, w: 500, color: cssVar("--text-2"), font: "JetBrains Mono" });
      if (f && f.b[i]) { ctx.fillStyle = cssVar("--va"); ctx.beginPath(); ctx.arc(x + 25, y - 14, 5, 0, 7); ctx.fill(); }
      if (isB) txt("GOULOT", x, y + 36 + (f && f.o[i] ? 20 : 0), { size: 10 * k, w: 800, color: cssVar("--waste") });
      if (f) {
        stack(f.q[i], x, y - 34, cssVar("--waste"), k);
        stack(f.o[i], x, y + 27, cssVar("--amber"), k);
        if (visual && (f.q[i] || f.o[i])) txt(`${f.q[i]}↓ ${f.o[i]}↑`, x - 33, y - 26 - (f.q[i] > 6 ? 18 : 9), { size: 9 * k, w: 700, color: cssVar("--heading"), align: "left", font: "JetBrains Mono" });
      }
    }
    // passages de la main à la main (postes rapprochés)
    if (f) f.h.forEach((h) => {
      const a = pos[h.from], b = h.to >= n ? L.client : pos[h.to];
      const x = a[0] + 30 + (b[0] - 30 - a[0] - 30) * h.f, y = a[1] + 8;
      ctx.fillStyle = cssVar("--amber"); ctx.fillRect(x - 4, y - 4, 8, 8);
    });
    // logisticiens
    const men = f ? f.m : Array.from({ length: c.layout === "line" ? 0 : c.logisticians }, (_, i) => ({ x: L.base[0] - i * 26, y: L.base[1], c: 0 }));
    men.forEach((m) => person(m.x, m.y, m.c, k));
    if (c.layout === "line") { person(L.base[0], L.base[1], 0, k); txt("plus de transport", L.base[0], L.base[1] + 54, { size: 9 * k, color: cssVar("--va"), w: 700 }); }
    if (visual && res && res.manLoad && c.layout !== "line") txt(`logisticien occupé ${pct(res.manLoad * 100)}`, W - 8, L.base[1] - 32, { size: 10 * k, w: 700, align: "right", color: res.manLoad > 0.9 ? cssVar("--waste") : cssVar("--heading") });
    if (res && res.total === null && f && f === res.frames[res.frames.length - 1]) txt("Commande incomplète après 10 min !", 258, H - 18, { size: 13 * k, w: 800, color: cssVar("--waste") });
    // statut HTML
    const set = (key, v) => (root.querySelector(`[data-s="${key}"]`).textContent = v);
    set("t", `${fmt(f ? f.t : 0, 0)} s`); set("d", `${f ? f.d : 0} / ${TARGET}`); set("s", `${f ? f.s : 0}`); set("tr", `${f ? f.tr : 0}`);
  }
  const redraw = () => draw(shown.frame, posNow, shown.cfg, shown.res);

  /* ---------- lecture d'un round ---------- */
  function animateLayout(to, done) {
    const from = posNow.map((p) => [...p]), dest = LAYOUTS[to].st, t0 = performance.now(), dur = 1500;
    stage.innerHTML = `<p class="muted">Les tables sont déplacées et alignées dans l'ordre du flux…</p>`;
    const step = (now) => {
      if (!root.isConnected) return;
      const e = Math.min(1, (now - t0) / dur), s = e < 0.5 ? 2 * e * e : 1 - (-2 * e + 2) ** 2 / 2;
      posNow = from.map((p, i) => [p[0] + (dest[i][0] - p[0]) * s, p[1] + (dest[i][1] - p[1]) * s]);
      draw(null, posNow, { ...shown.cfg, layout: to }, null);
      if (e < 1) anim = requestAnimationFrame(step); else done();
    };
    anim = requestAnimationFrame(step);
  }

  function play(id) {
    cancelAnimationFrame(anim);
    const m = IMPROVEMENTS.find((x) => x.id === id);
    const before = cfg;
    if (m) cfg = m.apply(cfg);
    const res = simulateAtelier(cfg);
    results.push({ id: id || "init", label: m ? m.t : "Situation initiale", short: m ? m.s : "Situation initiale", cfg: { ...cfg }, before, res });
    const go = () => {
      posNow = LAYOUTS[cfg.layout].st.map((p) => [...p]);
      shown = { cfg, frame: res.frames[0], res };
      stage.innerHTML = `<p class="muted">Round ${results.length} en cours…</p>`;
      root.querySelector("[data-play]").hidden = false;
      let simT = 0, last = performance.now(), speed = 10;
      root.querySelector("[data-fast]").textContent = "⏩ Accélérer";
      playing = {
        fast() { speed = speed === 10 ? 30 : 10; root.querySelector("[data-fast]").textContent = speed === 10 ? "⏩ Accélérer" : "▶ Vitesse normale"; },
        skip() { simT = Infinity; },
      };
      const step = (now) => {
        if (!root.isConnected) return;
        const dt = Math.max(0, Math.min(0.1, (now - last) / 1000)); last = Math.max(last, now);
        if (visible) simT += dt * speed;
        const i = Math.min(res.frames.length - 1, Math.floor(simT / 0.2));
        shown.frame = res.frames[i];
        if (visible) redraw();
        if (i < res.frames.length - 1) anim = requestAnimationFrame(step);
        else { redraw(); playing = null; root.querySelector("[data-play]").hidden = true; after(); }
      };
      anim = requestAnimationFrame(step);
    };
    if (before.layout !== cfg.layout) animateLayout(cfg.layout, go); else go();
  }

  function pills(res) {
    const o = objOk(res);
    const p = (ok, label) => `<span class="at-pill ${ok ? "ok" : "ko"}">${ok ? "✓" : "✗"} ${label}</span>`;
    return `<div class="at-pills">${p(o.total, `25 pièces : ${sec(res.total)}`)}${p(o.lt, `Lead time : ${res.lt === null ? "–" : sec(res.lt)}`)}
      ${p(o.wip, `En-cours : ${fmt(res.wip, 1)}`)}${p(o.conf, `Conformes : ${pct(res.conf)}`)}</div>`;
  }
  // Observations neutres après chaque round (le verdict sur les décisions vient au bilan).
  function diagnose(r) {
    const res = r.res, out = [];
    const waits = Array(6).fill(0);
    res.frames.forEach((f) => f.q.forEach((q, i) => (waits[i] += q)));
    const wMax = Math.max(...waits), wSt = waits.indexOf(wMax);
    if (r.cfg.layout !== "line" && res.manLoad > 0.85) out.push(`Le logisticien a été occupé <strong>${pct(res.manLoad * 100)}</strong> du temps (${res.trips} transports) : les lots l'attendent.`);
    else if (r.cfg.layout !== "line") out.push(`${res.trips} transports par la logistique entre des postes éloignés.`);
    if (wMax / res.frames.length > 1.5) out.push(`Les pièces attendent surtout devant le <strong>poste ${wSt + 1}</strong>.`);
    out.push(`Premier lot livré à ${sec(res.first)}.`);
    if (!r.cfg.pull && res.leftover > 0) out.push(`${res.leftover} pièce(s) lancée(s) dorment encore dans l'atelier : de la surproduction.`);
    if (res.conf < OBJ.conf) out.push(`${fmt(100 - res.conf, 0)} % des pièces livrées sont non conformes.`);
    if (res.total === null) out.push(`<strong>La commande n'est pas complète au bout de 10 minutes.</strong>`);
    return out.join(" ");
  }

  function rowsHtml() {
    if (!results.length) return `<tr><td colspan="6" class="muted">Aucun round joué.</td></tr>`;
    return results.map((r, i) => {
      const o = objOk(r.res), c = (b, v) => `<td class="num ${b ? "ok-cell" : "ko-cell"}">${v}</td>`;
      return `<tr><td>${i + 1}</td><td>${esc(r.short)}</td>${c(o.total, sec(r.res.total))}${c(o.lt, r.res.lt === null ? "–" : sec(r.res.lt))}
        ${c(o.wip, fmt(r.res.wip, 1))}${c(o.conf, pct(r.res.conf))}</tr>`;
    }).join("");
  }

  function after() {
    root.querySelector("[data-rows]").innerHTML = rowsHtml();
    const r = results[results.length - 1];
    if (results.length >= 5) return bilan();
    const used = results.map((x) => x.id);
    stage.innerHTML = `
      <div class="at-result"><h4>Round ${results.length} · ${esc(r.label)}</h4>${pills(r.res)}<p class="at-diag">${diagnose(r)}</p></div>
      <h4 style="margin:14px 0 8px">Choisis l'amélioration de processus du round ${results.length + 1}</h4>
      <div class="round-choices">
        ${IMPROVEMENTS.map((m) => `<button class="choice" data-imp="${m.id}" ${used.includes(m.id) ? "disabled" : ""}>
          <strong>${esc(m.t)}${used.includes(m.id) ? " ✓" : ""}</strong><span>${esc(m.d)}</span></button>`).join("")}
      </div>`;
    stage.querySelectorAll("[data-imp]").forEach((b) => b.addEventListener("click", () => play(b.dataset.imp)));
  }

  function bilan() {
    const last = results[results.length - 1], o = objOk(last.res), nOk = Object.values(o).filter(Boolean).length;
    const delta = (a, b, f, lowerIsBetter = true) => {
      if (a === null || b === null || a === undefined || b === undefined) return `<span>${f(a)} → ${f(b)}</span>`;
      const better = lowerIsBetter ? b < a - 0.05 : b > a + 0.05, worse = lowerIsBetter ? b > a + 0.05 : b < a - 0.05;
      return `<span class="${better ? "ok-cell" : worse ? "ko-cell" : "muted"}">${f(a)} → ${f(b)}</span>`;
    };
    const fmtS = (x) => (x === null ? "incomplet" : `${fmt(x, 0)} s`), f1 = (x) => fmt(x, 1), fp = (x) => pct(x);
    const VERD = { ok: ["va", "✓ Bonne décision"], warn: ["amber", "⚠ Bonne idée, au mauvais moment"], ko: ["waste", "✗ Piège"] };
    const cards = results.slice(1).map((r, i) => {
      const prev = results[i];
      const a = analyse(r.id, r.before, r.cfg, prev.res, r.res);
      const [cls, lab] = VERD[a.v];
      return `<div class="at-dec ${a.v}"><div class="at-dec-head"><strong>Round ${i + 2} · ${esc(r.label)}</strong><span class="chip ${cls}">${lab}</span></div>
        <div class="at-deltas"><span>⏱ ${delta(prev.res.total, r.res.total, fmtS)}</span><span>Lead time ${delta(prev.res.lt, r.res.lt, fmtS)}</span>
          <span>En-cours ${delta(prev.res.wip, r.res.wip, f1)}</span><span>Conformes ${delta(prev.res.conf, r.res.conf, fp, false)}</span>
          <span>1er lot ${delta(prev.res.first, r.res.first, fmtS)}</span><span>Transports ${delta(prev.res.trips, r.res.trips, String)}</span></div>
        <p>${a.txt}</p></div>`;
    }).join("");
    const used = results.map((r) => r.id);
    const missing = Object.keys(UNUSED).filter((id) => !used.includes(id));
    stage.innerHTML = `
      <div class="at-bilan">
        <h3 style="margin-top:0">Bilan : ${nOk} objectif${nOk > 1 ? "s" : ""} sur 4 au dernier round</h3>
        ${pills(last.res)}
        <h4>Tes décisions et leur impact</h4>
        ${cards}
        ${missing.length ? `<h4>Leviers que tu n'as pas utilisés</h4><ul>${missing.map((id) => `<li><strong>${esc(IMPROVEMENTS.find((m) => m.id === id).t)}</strong> : ${UNUSED[id]}</li>`).join("")}</ul>` : ""}
        <div class="callout slate"><p><strong>Un chemin qui atteint les 4 objectifs :</strong> rapprocher les postes → pièce à pièce → standard + poka-yoke → flux tiré (ou équilibrage).
          <strong>L'ordre compte :</strong> le pièce à pièce et le kanban avec des postes éloignés saturent la logistique ; on supprime d'abord le transport.</p></div>
        <button class="btn btn-primary" data-restart>↻ Rejouer l'atelier</button>
      </div>`;
    stage.querySelector("[data-restart]").addEventListener("click", reset);
  }

  function reset() {
    cancelAnimationFrame(anim); playing = null; root.querySelector("[data-play]").hidden = true;
    cfg = { ...BASE }; results.length = 0;
    posNow = LAYOUTS.scattered.st.map((p) => [...p]);
    shown = { cfg, frame: null, res: null };
    root.querySelector("[data-rows]").innerHTML = rowsHtml();
    redraw();
    stage.innerHTML = `<div class="lab-controls"><button class="btn btn-primary" data-r1>▶ Lancer le round 1 (situation initiale)</button></div>`;
    stage.querySelector("[data-r1]").addEventListener("click", () => play(null));
  }

  root.querySelector("[data-visual]").addEventListener("change", (e) => { visual = e.target.checked; redraw(); });
  root.querySelector("[data-fast]").addEventListener("click", () => playing?.fast());
  root.querySelector("[data-skip]").addEventListener("click", () => playing?.skip());
  whenVisible(root, () => (visible = true), () => (visible = false));
  // Nouvelle taille d'affichage (rotation, fenêtre) : on recalcule la résolution du canvas pour rester net.
  let shownW = canvas.clientWidth;
  window.addEventListener("resize", () => {
    if (!root.isConnected) return;
    if (canvas.clientWidth && Math.abs(canvas.clientWidth - shownW) > 2) { shownW = canvas.clientWidth; setupCanvas(canvas, W, H); redraw(); }
    else if (!playing) redraw();
  });
  reset();
}
