// Labo : l'atelier juste-à-temps en 5 rounds (inspiré du jeu de l'UAP aéronautique).
// Simulation à événements discrets, pas de 0,1 s. 6 postes + logistique + client.
import { setupCanvas, cssVar, fmt, whenVisible, reducedMotion, esc } from "../util.js";
import { rng } from "./jat.js";

const TARGET = 25;                   // pièces commandées par le client
const OBJ = { total: 150, lt: 25, wip: 6, conf: 95 };
const BASE = {
  lot: 5, transfer: 5, pull: false,
  times: [2, 2, 4.2, 3.4, 2, 1.6],   // secondes par pièce et par poste
  scrap: 0.02, nc: 0.12, material: 34,
  visual: false,
};
const STATIONS = ["Barres noires", "Cubes noirs", "Blancs et rouge", "Bleus et verts", "Cubes jaunes", "Contrôle"];

export const IMPROVEMENTS = [
  { id: "lot1", t: "Pièce à pièce (lot de 1)", d: "Chaque pièce passe au poste suivant dès qu'elle est finie.", apply: (c) => ({ ...c, lot: 1 }) },
  { id: "close", t: "Rapprocher les postes", d: "Implantation en U : les voisins se passent les pièces, sans logistique.", apply: (c) => ({ ...c, transfer: 0.5 }) },
  { id: "balance", t: "Équilibrer la charge", d: "Répartir les opérations pour que chaque poste ait le même temps de cycle.", apply: (c) => ({ ...c, times: c.times.map(() => c.times.reduce((a, b) => a + b, 0) / c.times.length) }) },
  { id: "pull", t: "Flux tiré (kanban)", d: "Un poste ne produit que si l'aval a consommé : en-cours plafonné à un lot.", apply: (c) => ({ ...c, pull: true }) },
  { id: "std", t: "Standard au poste + poka-yoke", d: "Pièce modèle, gestes standard et détrompeurs : moins de rebuts et de défauts.", apply: (c) => ({ ...c, scrap: 0.003, nc: 0.008 }) },
  { id: "lot10", t: "Lots de 10", d: "Moins de manutentions : on attend d'avoir 10 pièces avant de les passer.", trap: true, apply: (c) => ({ ...c, lot: 10 }) },
  { id: "bonus", t: "Prime au rendement individuel", d: "Chaque opérateur est payé à la pièce pour aller plus vite.", trap: true, apply: (c) => ({ ...c, times: c.times.map((x) => x * 0.92), scrap: c.scrap * 2.5, nc: c.nc * 2 }) },
];

export function simulateAtelier(cfg, seed = 1) {
  const r = rng(seed);
  const DT = 0.1, n = cfg.times.length;
  const inQ = Array.from({ length: n }, () => []);   // pièces en attente devant chaque poste
  const outB = Array.from({ length: n }, () => []);  // lot en formation après chaque poste
  const busy = Array(n).fill(null);                   // { p, left }
  const transit = [];                                 // { p[], to, at }
  let released = 0, t = 0, delivered = [], scrapped = 0, firstLot = null;
  let wipArea = 0;
  const frames = [];
  const limit = cfg.lot; // kanban : un lot maximum en attente entre deux postes

  const downstreamLoad = (k) => outB[k].length + (k + 1 < n ? inQ[k + 1].length : 0) + transit.filter((x) => x.from === k).reduce((a, x) => a + x.p.length, 0);
  const waiting = () => inQ.reduce((a, q) => a + q.length, 0) + outB.reduce((a, q) => a + q.length, 0) + transit.reduce((a, x) => a + x.p.length, 0);

  while (delivered.length < TARGET && t < 900) {
    // arrivées
    for (let i = transit.length - 1; i >= 0; i--) {
      const x = transit[i];
      if (x.at <= t + 1e-9) {
        transit.splice(i, 1);
        if (x.to === n) {
          x.p.forEach((p) => { p.done = t; delivered.push(p); });
          if (firstLot === null) firstLot = t;
        } else inQ[x.to].push(...x.p);
      }
    }
    // poste 1 : lancement de nouvelles pièces
    for (let k = 0; k < n; k++) {
      if (busy[k]) {
        busy[k].left -= DT;
        if (busy[k].left <= 1e-9) {
          const p = busy[k].p;
          busy[k] = null;
          if (r() < cfg.scrap) scrapped++;
          else {
            if (k === n - 1 && r() < cfg.nc) p.nc = true;
            outB[k].push(p);
          }
        }
      }
      if (!busy[k]) {
        const can = !cfg.pull || downstreamLoad(k) < limit;
        if (can) {
          if (k === 0) {
            const cap = cfg.pull ? Infinity : cfg.material;
            if (released < cap) { busy[0] = { p: { start: t }, left: cfg.times[0] * (0.85 + 0.3 * r()) }; released++; }
          } else if (inQ[k].length) {
            busy[k] = { p: inQ[k].shift(), left: cfg.times[k] * (0.85 + 0.3 * r()) };
          }
        }
      }
      // un lot complet part vers le poste suivant (ou le client)
      const remainingUpstream = k === 0 ? (cfg.pull ? 1 : cfg.material - released) : inQ.slice(0, k + 1).reduce((a, q) => a + q.length, 0) + busy.slice(0, k + 1).filter(Boolean).length + outB.slice(0, k).reduce((a, q) => a + q.length, 0) + transit.filter((x) => x.to <= k).reduce((a, x) => a + x.p.length, 0);
      if (outB[k].length >= cfg.lot || (outB[k].length && remainingUpstream === 0 && !busy[k])) {
        transit.push({ p: outB[k].splice(0), from: k, to: k + 1, at: t + cfg.transfer });
      }
    }
    const w = waiting();
    wipArea += w * DT;
    if (Math.round(t * 10) % 5 === 0) frames.push({ t, q: inQ.map((q) => q.length), o: outB.map((q) => q.length), b: busy.map(Boolean), tr: transit.reduce((a, x) => a + x.p.length, 0), d: delivered.length, s: scrapped });
    t = Math.round((t + DT) * 10) / 10;
    if (!cfg.pull && released >= cfg.material && !busy.some(Boolean) && !transit.length && inQ.every((q) => !q.length) && outB.every((q) => !q.length)) break;
  }
  const lts = delivered.map((p) => p.done - p.start);
  const conf = delivered.length ? (delivered.filter((p) => !p.nc).length / delivered.length) * 100 : 0;
  return {
    total: delivered.length >= TARGET ? t : null, delivered: delivered.length, first: firstLot,
    lt: lts.length ? lts.reduce((a, b) => a + b, 0) / lts.length : null,
    wip: wipArea / Math.max(t, 1), conf, scrapped, frames,
    leftover: released - delivered.length - scrapped,
  };
}

const ok = (res) => ({
  total: res.total !== null && res.total <= OBJ.total,
  lt: res.lt !== null && res.lt <= OBJ.lt,
  wip: res.wip < OBJ.wip,
  conf: res.conf >= OBJ.conf,
});

export function mountAtelier(root) {
  let cfg = { ...BASE };
  let round = 0;          // rounds joués
  const used = [];        // améliorations choisies
  const results = [];
  let pending = null;     // amélioration choisie pour le prochain round
  let anim = null, visible = true;

  root.innerHTML = `
    <div class="lab-head"><span class="tag">Jeu</span><h3>L'atelier juste-à-temps : 5 rounds pour atteindre les objectifs</h3></div>
    <div class="grid grid-2" style="gap:16px;align-items:start">
      <div><p style="margin-top:0">Ton UAP fabrique des pièces pour l'aéronautique, en 6 postes. Le client commande <strong>${TARGET} pièces</strong>.
      Au round 1, tu démarres comme dans l'atelier : <strong>flux poussé, lots de 5, logistique entre les postes, objectifs individuels</strong>.
      Ensuite, <strong>une seule amélioration de processus par round</strong>. Le management visuel, lui, est libre.</p></div>
      <div class="card info" style="padding:14px 16px"><span class="eyebrow" style="margin-bottom:6px">Objectifs client et entreprise</span>
        <div class="chips"><span class="chip">${TARGET} pièces en 2 min 30</span><span class="chip">Lead time ≤ ${OBJ.lt} s</span><span class="chip">En-cours &lt; ${OBJ.wip}</span><span class="chip">≥ ${OBJ.conf} % conformes</span></div></div>
    </div>
    <div class="canvas-box scroll-x" style="margin-top:12px"><canvas aria-label="Animation de l'atelier"></canvas></div>
    <p class="scroll-hint muted">↔ Fais glisser l'animation pour voir tout l'atelier.</p>
    <div class="lab-controls">
      <label><input type="checkbox" data-visual> Management visuel (hors processus, libre) : afficher les en-cours et le goulot</label>
    </div>
    <div data-stage></div>
    <div class="table-wrap" style="margin-top:14px"><table class="data">
      <thead><tr><th>Round</th><th>Amélioration</th><th>Temps pour 25 pièces</th><th>1er lot</th><th>Lead time moyen</th><th>En-cours moyen</th><th>Conformes</th><th>Rebuts</th></tr></thead>
      <tbody data-rows><tr><td colspan="8" class="muted">Aucun round joué.</td></tr></tbody></table></div>`;

  const canvas = root.querySelector("canvas");
  const W = 900, H = 262;
  const ctx = setupCanvas(canvas, W, H);
  const stage = root.querySelector("[data-stage]");

  function drawFrame(f, res) {
    ctx.clearRect(0, 0, W, H);
    const n = 6, x0 = 30, sw = 96, gap = 34, y = 70;
    const tStr = f ? `${fmt(f.t, 0)} s` : "0 s";
    ctx.font = "600 13px Poppins, sans-serif"; ctx.fillStyle = cssVar("--heading");
    ctx.fillText(`Chrono : ${tStr}`, x0, 26);
    ctx.fillText(`Livrées : ${f ? f.d : 0} / ${TARGET}`, x0 + 170, 26);
    ctx.fillStyle = cssVar("--waste"); ctx.fillText(`Rebuts : ${f ? f.s : 0}`, x0 + 360, 26);
    const times = cfg.times;
    const maxT = Math.max(...times);
    for (let k = 0; k < n; k++) {
      const x = x0 + k * (sw + gap);
      const isB = cfg.visual && Math.abs(times[k] - maxT) < 1e-6 && new Set(times.map((v) => v.toFixed(2))).size > 1;
      ctx.fillStyle = cssVar("--surface"); ctx.strokeStyle = isB ? cssVar("--waste") : cssVar("--border"); ctx.lineWidth = isB ? 3 : 1.5;
      ctx.beginPath(); ctx.roundRect(x, y, sw, 70, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = cssVar("--heading"); ctx.font = "600 12px Poppins, sans-serif";
      ctx.fillText(`Poste ${k + 1}`, x + 10, y + 18);
      ctx.fillStyle = cssVar("--text-2"); ctx.font = "11px Inter, sans-serif";
      ctx.fillText(STATIONS[k], x + 10, y + 34);
      ctx.fillText(`${fmt(times[k], 1)} s / pièce`, x + 10, y + 50);
      if (f && f.b[k]) { ctx.fillStyle = cssVar("--va"); ctx.beginPath(); ctx.arc(x + sw - 14, y + 14, 6, 0, 7); ctx.fill(); }
      // file d'attente devant le poste
      const q = f ? f.q[k] + (k ? 0 : 0) : 0;
      const o = f ? f.o[k] : 0;
      const drawStack = (cnt, sx, color) => {
        for (let i = 0; i < Math.min(cnt, 24); i++) {
          ctx.fillStyle = color;
          ctx.fillRect(sx + (i % 4) * 9, y + 82 + Math.floor(i / 4) * 9, 7, 7);
        }
        if (cnt > 24) { ctx.fillStyle = cssVar("--waste"); ctx.font = "600 11px Inter, sans-serif"; ctx.fillText(`+${cnt - 24}`, sx + 38, y + 90); }
      };
      drawStack(q, x + 4, cssVar("--waste"));
      drawStack(o, x + 54, cssVar("--amber"));
      if (cfg.visual && f) {
        ctx.fillStyle = cssVar("--heading"); ctx.font = "500 11px JetBrains Mono, monospace";
        ctx.fillText(`file ${q} · lot ${o}`, x + 6, y + 152);
      }
      if (isB) { ctx.fillStyle = cssVar("--waste"); ctx.font = "700 11px Inter, sans-serif"; ctx.fillText("GOULOT", x + sw - 52, y - 6); }
    }
    // client
    const cx = x0 + n * (sw + gap) - 10;
    ctx.fillStyle = cssVar("--slate"); ctx.beginPath(); ctx.roundRect(cx - 6, y, 26, 70, 8); ctx.fill();
    ctx.save(); ctx.translate(cx + 11, y + 35); ctx.rotate(-Math.PI / 2); ctx.fillStyle = "#fff"; ctx.font = "600 11px Poppins, sans-serif"; ctx.textAlign = "center"; ctx.fillText("CLIENT", 0, 4); ctx.restore();
    ctx.fillStyle = cssVar("--text-2"); ctx.font = "11px Inter, sans-serif";
    ctx.fillText(`En transit (logistique) : ${f ? f.tr : 0} pièce(s)`, x0, H - 12);
    ctx.fillStyle = cssVar("--waste"); ctx.fillRect(x0 + 250, H - 21, 9, 9); ctx.fillStyle = cssVar("--text-2"); ctx.fillText("en attente devant le poste", x0 + 264, H - 12);
    ctx.fillStyle = cssVar("--amber"); ctx.fillRect(x0 + 450, H - 21, 9, 9); ctx.fillStyle = cssVar("--text-2"); ctx.fillText("lot en formation", x0 + 464, H - 12);
    if (res && res.total === null) { ctx.fillStyle = cssVar("--waste"); ctx.font = "700 13px Inter, sans-serif"; ctx.fillText("Matière épuisée : commande incomplète !", x0 + 520, 26); }
  }

  function rowsHtml() {
    if (!results.length) return `<tr><td colspan="8" class="muted">Aucun round joué.</td></tr>`;
    return results.map((r, i) => {
      const o = ok(r.res);
      const c = (b, v) => `<td class="num ${b ? "ok-cell" : "ko-cell"}">${v}</td>`;
      return `<tr><td>${i + 1}</td><td>${esc(r.label)}</td>
        ${c(o.total, r.res.total === null ? `incomplet (${r.res.delivered})` : `${fmt(r.res.total, 0)} s`)}
        <td class="num">${r.res.first !== null ? `${fmt(r.res.first, 0)} s` : "–"}</td>
        ${c(o.lt, r.res.lt !== null ? `${fmt(r.res.lt, 1)} s` : "–")}
        ${c(o.wip, fmt(r.res.wip, 1))}
        ${c(o.conf, `${fmt(r.res.conf, 0)} %`)}
        <td class="num">${r.res.scrapped}</td></tr>`;
    }).join("");
  }

  function play(label) {
    cancelAnimationFrame(anim);
    const res = simulateAtelier(cfg, 11 + round * 7);
    round++;
    results.push({ label, res, cfg: { ...cfg } });
    stage.innerHTML = `<p class="muted">Round ${round} en cours…</p>`;
    let i = 0;
    const step = () => {
      if (!visible) { anim = requestAnimationFrame(step); return; }
      i = reducedMotion() ? res.frames.length - 1 : Math.min(res.frames.length - 1, i + 2);
      drawFrame(res.frames[i], res);
      if (i < res.frames.length - 1) anim = requestAnimationFrame(step);
      else after();
    };
    step();
  }

  function after() {
    root.querySelector("[data-rows]").innerHTML = rowsHtml();
    if (round >= 5) return bilan();
    const last = results[results.length - 1];
    const o = ok(last.res);
    const nOk = Object.values(o).filter(Boolean).length;
    stage.innerHTML = `
      <div class="callout ${nOk === 4 ? "" : "waste"}" style="margin:8px 0 14px"><p><strong>Round ${round} : ${nOk} objectif(s) sur 4 atteint(s).</strong>
        ${round === 1 ? "Où les pièces attendent-elles ? Qui est le goulot ? Combien de pièces produites en trop ?" : ""}
        ${!last.cfg.pull && last.res.leftover > 0 ? ` ${last.res.leftover} pièce(s) lancée(s) restent en en-cours à la fin : de la surproduction.` : ""}</p></div>
      <h4 style="margin:0 0 8px">Choisis l'amélioration de processus du round ${round + 1}</h4>
      <div class="round-choices">
        ${IMPROVEMENTS.map((m) => `<button class="choice" data-imp="${m.id}" ${used.includes(m.id) ? "disabled" : ""}>
          <strong>${esc(m.t)}</strong><span>${esc(m.d)}</span></button>`).join("")}
      </div>`;
    stage.querySelectorAll("[data-imp]").forEach((b) => b.addEventListener("click", () => {
      const m = IMPROVEMENTS.find((x) => x.id === b.dataset.imp);
      used.push(m.id);
      cfg = m.apply(cfg);
      play(m.t);
    }));
  }

  function bilan() {
    const best = results[results.length - 1];
    const o = ok(best.res);
    const traps = used.filter((id) => IMPROVEMENTS.find((m) => m.id === id).trap);
    stage.innerHTML = `
      <div class="card info" style="margin-top:8px">
        <h3 style="margin-top:0">Bilan de l'atelier : ${Object.values(o).filter(Boolean).length} objectif(s) sur 4 au dernier round</h3>
        <ul style="margin:0 0 10px">
          <li>Les leviers les plus puissants : <strong>réduire la taille des lots</strong>, <strong>rapprocher les postes</strong> et <strong>tirer le flux</strong> ; ils font chuter l'en-cours et le lead time.</li>
          <li>La qualité (<strong>standard, poka-yoke</strong>) conditionne les 95 % de conformes : sans elle, des rebuts obligent à relancer des pièces.</li>
          ${traps.length ? `<li class="ko-cell" style="font-weight:500">Tu as choisi un piège : ${traps.map((id) => esc(IMPROVEMENTS.find((m) => m.id === id).t)).join(", ")}. Optimiser chaque poste ou grossir les lots dégrade le flux global.</li>` : ""}
          <li><strong>L'ordre compte-t-il ?</strong> Oui : passer en flux tiré avec des lots de 5 et une logistique lente bride le débit ; réduire d'abord les lots et les distances rend le kanban efficace.</li>
        </ul>
        <button class="btn btn-primary" data-restart>↻ Rejouer l'atelier</button>
      </div>`;
    stage.querySelector("[data-restart]").addEventListener("click", reset);
  }

  function reset() {
    cfg = { ...BASE, visual: cfg.visual }; round = 0; used.length = 0; results.length = 0;
    root.querySelector("[data-rows]").innerHTML = rowsHtml();
    drawFrame(null);
    stage.innerHTML = `<div class="lab-controls"><button class="btn btn-primary" data-r1>▶ Lancer le round 1 (situation initiale)</button></div>`;
    stage.querySelector("[data-r1]").addEventListener("click", () => play("Situation initiale"));
  }

  root.querySelector("[data-visual]").addEventListener("change", (e) => {
    cfg.visual = e.target.checked;
    const last = results[results.length - 1];
    drawFrame(last ? last.res.frames[last.res.frames.length - 1] : null, last?.res);
  });
  whenVisible(root, () => (visible = true), () => (visible = false));
  reset();
}
