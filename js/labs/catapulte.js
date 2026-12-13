// Atelier Catapulte : un simulateur de tirs pour vivre un mini-projet DMAIC (Define, Measure, Analyze, Improve, Control).
// Les portées moyennes sont propres à ce simulateur (elles ne reprennent pas le corrigé du cours).
import { esc } from "../util.js";
import { fr } from "./cartographier.js";
import { mean, sdev, gauss } from "./sixsigma.js";

export const LSL = 195, USL = 205, TARGET = 200;
// Portée moyenne (cm) selon la balle, le nombre d'élastiques et la position des tiges.
const BASE = { mousse: { 1: { A: 186, B: 200 }, 2: { A: 214, B: 226 } }, pp: { 1: { A: 142, B: 158 }, 2: { A: 176, B: 188 } } };
export const portee = (c) => BASE[c.ball][c.el][c.rod];
const BALLS = { mousse: "Mousse", pp: "Ping-pong" };
const cfgShort = (c) => `${BALLS[c.ball]} · ${c.el} · ${c.rod}`;
export const cfgLabel = (c) => `${BALLS[c.ball]} · ${c.el} élastique${c.el > 1 ? "s" : ""} · tiges ${c.rod}`;
export const LEVERS = [
  { k: "arm", t: "Armement standard", d: "Le bras est toujours tiré jusqu'à la même butée.", f: 0.45 },
  { k: "cup", t: "Balle toujours au même endroit", d: "Un repère au fond du godet.", f: 0.6 },
  { k: "fix", t: "Catapulte fixée au sol", d: "Elle ne recule plus au lâcher.", f: 0.65 },
  { k: "notice", t: "Notice commune aux tireurs", d: "Les deux tireurs font le même geste." },
  { k: "meas", t: "Mesureurs formés", d: "Même point de lecture (l'impact), même mètre." },
];
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const randomCfg = () => ({ ball: Math.random() < 0.5 ? "mousse" : "pp", el: ri(1, 2), rod: Math.random() < 0.5 ? "A" : "B" });

// Une série de tirs : 2 tireurs (la moitié des tirs chacun), 2 mesureurs ; la valeur retenue est la moyenne des deux lectures.
export function shoot(cfg, levers = new Set(), n = 40) {
  let sd = 5;
  LEVERS.forEach((l) => { if (l.f && levers.has(l.k)) sd *= l.f; });
  const bias = levers.has("notice") ? 0.2 : 3, msd = levers.has("meas") ? 0.4 : 1.5;
  return Array.from({ length: n }, (_, i) => {
    const c = cfg === "free" ? randomCfg() : cfg, tireur = i < n / 2 ? 1 : 2;
    const truth = portee(c) + (tireur === 1 ? bias : -bias) + gauss() * sd;
    const m1 = truth + gauss() * msd, m2 = truth + gauss() * msd;
    return { c, tireur, m1, m2, y: (m1 + m2) / 2 };
  });
}
export function capa(ys) {
  const m = mean(ys), s = sdev(ys), cp = (USL - LSL) / (6 * s), cpk = Math.min(USL - m, m - LSL) / (3 * s);
  return { m, s, cp, cpk, inTol: ys.filter((y) => y >= LSL && y <= USL).length / ys.length };
}

/* Histogramme des portées, avec la tolérance du client. */
export function histSVG(ys, { label = "Portée (cm)" } = {}) {
  const mn = Math.min(...ys, LSL - 3), mx = Math.max(...ys, USL + 3), range = mx - mn;
  const bin = range > 120 ? 10 : range > 30 ? 5 : range > 14 ? 2 : 1;
  // Classes calées sur la limite basse : une classe est entièrement dans la tolérance, ou entièrement dehors.
  const lo = LSL + Math.floor((mn - LSL) / bin) * bin, hi = LSL + Math.ceil((mx + 0.001 - LSL) / bin) * bin, nb = Math.max(1, Math.round((hi - lo) / bin));
  const counts = Array(nb).fill(0);
  ys.forEach((y) => { counts[Math.min(nb - 1, Math.floor((y - lo) / bin))] += 1; });
  const W = 340, X = (v) => 14 + ((v - lo) / (hi - lo)) * W, top = Math.max(...counts), H = 110;
  const bars = counts.map((c, i) => {
    const a = lo + i * bin, inside = a >= LSL && a + bin <= USL;
    return c ? `<rect x="${X(a) + 1}" y="${130 - (c / top) * H}" width="${Math.max(1, X(a + bin) - X(a) - 2)}" height="${(c / top) * H}" rx="2" fill="${inside ? "var(--va)" : "var(--slate)"}" opacity="${inside ? 0.9 : 0.6}"/>` : "";
  }).join("");
  const step = [2, 5, 10, 20, 25, 50].find((st) => (hi - lo) / st <= 7) || 50;
  const ticks = [];
  for (let v = Math.ceil(lo / step) * step; v <= hi + 0.001; v += step) ticks.push(v);
  return `<svg viewBox="0 0 368 172" class="cg-svg" role="img" aria-label="Histogramme des portées et tolérance de 195 à 205 cm">
    <rect x="${X(LSL)}" y="14" width="${X(USL) - X(LSL)}" height="116" fill="var(--va-soft)" opacity=".6"/>
    ${bars}
    <path d="M${X(LSL)} 12V130M${X(USL)} 12V130" stroke="var(--waste)" stroke-width="2"/>
    <text x="${X(LSL) - 3}" y="10" text-anchor="end" class="vsm-t s">LSL ${LSL}</text><text x="${X(USL) + 3}" y="10" class="vsm-t s">USL ${USL}</text>
    <path d="M10 130H358" stroke="var(--border)" stroke-width="1.5"/>
    ${ticks.map((v) => `<text x="${X(v)}" y="146" text-anchor="middle" class="vsm-t s">${fr(v)}</text>`).join("")}
    <text x="358" y="166" text-anchor="end" class="vsm-t s">${label}</text></svg>`;
}
const sfr = (n, d) => fr(n, d).replace(/^-/, "−");
const kpi = (l, v, sub = "", cls = "") => `<div class="mf-kpi ${cls}"><span>${l}</span><b>${v}</b>${sub ? `<small>${sub}</small>` : ""}</div>`;
export function capaKpis(r) {
  return kpi("Moyenne", `${fr(r.m, 1)} cm`) + kpi("Écart-type", `${fr(r.s, 1)} cm`)
    + kpi("Cp", sfr(r.cp, 2), "cible ≥ 1,33", r.cp >= 1.33 ? "ok" : "ko") + kpi("Cpk", sfr(r.cpk, 2), `niveau ≈ ${fr(Math.max(0, 3 * r.cpk), 1)} σ`, r.cpk >= 1.33 ? "ok" : "ko");
}

/* Schéma de la catapulte et de ses trois paramètres. */
export function catapultSVG() {
  return `<svg viewBox="0 0 360 190" class="cg-svg" role="img" aria-label="Schéma d'une catapulte : balle, élastiques, position des tiges A ou B">
    <rect x="40" y="150" width="190" height="12" rx="4" fill="var(--surface-2)" stroke="var(--heading)" stroke-width="2"/>
    <path d="M70 150V96M90 150V96" stroke="var(--heading)" stroke-width="5" stroke-linecap="round"/>
    <circle cx="80" cy="96" r="7" fill="var(--surface)" stroke="var(--heading)" stroke-width="2.5"/>
    <path d="M80 96L196 44" stroke="var(--amber)" stroke-width="7" stroke-linecap="round"/>
    <path d="M186 36q10 -6 22 2l-4 12q-9 -5 -18 -2z" fill="var(--surface)" stroke="var(--heading)" stroke-width="2"/>
    <circle cx="198" cy="30" r="9" fill="var(--waste)"/>
    <path d="M120 78L150 150M128 74L158 150" stroke="var(--va)" stroke-width="2.5"/>
    <circle cx="150" cy="150" r="4" fill="var(--heading)"/><circle cx="190" cy="150" r="4" fill="var(--heading)" opacity=".45"/>
    <text x="150" y="178" text-anchor="middle" class="vsm-t b">A</text><text x="190" y="178" text-anchor="middle" class="vsm-t b">B</text>
    <text x="214" y="34" class="vsm-t b">① Balle</text><text x="230" y="50" class="vsm-t s">mousse ou ping-pong</text>
    <text x="164" y="104" class="vsm-t b">② Élastiques</text><text x="176" y="120" class="vsm-t s">1 ou 2</text>
    <text x="236" y="166" class="vsm-t b">③ Tiges</text><text x="236" y="182" class="vsm-t s">en A ou B</text>
    <path d="M206 24Q280 -6 334 146" fill="none" stroke="var(--waste)" stroke-width="1.6" stroke-dasharray="4 5" opacity=".7"/>
    <rect x="322" y="150" width="26" height="8" rx="3" fill="var(--va-soft)" stroke="var(--va)" stroke-width="1.5"/><path d="M335 146v16" stroke="var(--va)" stroke-width="2"/>
    <text x="352" y="128" text-anchor="end" class="vsm-t b">Cible</text><text x="352" y="178" text-anchor="end" class="vsm-t s">2 m ± 5 cm</text></svg>`;
}

// Résultats partagés entre les sections du module (round 1, puis round 2).
const shared = { r1: null };

/* =====================================================================
   Measure : le round 1, sans règle commune.
   ===================================================================== */
export function mountRound1(root) {
  root.innerHTML = `
    <div class="lab-head"><span class="tag">Simulation</span><h3>Round 1 : 40 tirs, sans règle commune</h3></div>
    <p class="muted">Chaque tireur règle la catapulte comme il l'entend, puis tire 20 fois. Les deux mesureurs lisent chaque portée sans se parler.</p>
    <div class="lab-controls"><button class="btn btn-primary" data-act="go">🎯 Lancer les 40 tirs</button></div>
    <div data-out></div>`;
  root.querySelector('[data-act="go"]').addEventListener("click", () => {
    const shots = shoot("free"), ys = shots.map((s) => s.y), r = capa(ys);
    shared.r1 = r;
    const gap = mean(shots.map((s) => Math.abs(s.m1 - s.m2)));
    root.querySelector('[data-act="go"]').textContent = "↻ Relancer le round 1";
    root.querySelector("[data-out]").innerHTML = `
      ${histSVG(ys)}
      <div class="mf-kpis">${capaKpis(r)}</div>
      <p class="muted" style="margin:12px 0 0;font-size:.85rem">Extrait du relevé. Réglage : balle · élastiques · tiges ; portées en cm.</p>
      <div class="table-wrap ss-wrap"><table class="data cata-tbl"><thead><tr><th>Tir</th><th>Tireur</th><th>Réglage</th><th>Mes. 1</th><th>Mes. 2</th><th>Écart</th></tr></thead>
        <tbody>${shots.slice(0, 3).concat(shots.slice(20, 23)).map((s) => `<tr><td>${shots.indexOf(s) + 1}</td><td>${s.tireur}</td><td>${cfgShort(s.c)}</td><td class="num">${fr(s.m1, 1)}</td><td class="num">${fr(s.m2, 1)}</td><td class="num">${fr(Math.abs(s.m1 - s.m2), 1)}</td></tr>`).join("")}</tbody></table></div>
      <p class="yama-feedback ko"><strong>${fr(r.inTol * 100, 0)} % des tirs</strong> seulement tombent entre 195 et 205 cm. Cpk = ${sfr(r.cpk, 2)} : le processus n'est ni centré ni capable.
      Les mesureurs s'écartent en moyenne de <strong>${fr(gap, 1)} cm</strong> pour le même tir (objectif : 1 cm au plus) : avant d'analyser, on fiabilise la mesure.</p>`;
  });
}

/* =====================================================================
   Analyze : le plan d'expériences 2³ sur la catapulte.
   ===================================================================== */
const RUNS = [["mousse", 1, "A"], ["pp", 1, "A"], ["mousse", 2, "A"], ["pp", 2, "A"], ["mousse", 1, "B"], ["pp", 1, "B"], ["mousse", 2, "B"], ["pp", 2, "B"]]
  .map(([ball, el, rod]) => ({ ball, el, rod }));
const FACT = [
  { k: "Balle", s: (c) => (c.ball === "pp" ? 1 : -1), lo: "mousse", hi: "ping-pong" },
  { k: "Élastiques", s: (c) => (c.el === 2 ? 1 : -1), lo: "1", hi: "2" },
  { k: "Tiges", s: (c) => (c.rod === "B" ? 1 : -1), lo: "A", hi: "B" },
];
export function mountCataDoe(root) {
  let y = null, pick = null;
  root.innerHTML = `
    <div class="lab-head"><span class="tag">Simulation</span><h3>Plan d'expériences : 8 réglages, 3 tirs chacun</h3></div>
    <p class="muted">Trois facteurs à deux niveaux : 2³ = 8 essais. Pour chaque essai, on tire 3 fois et on garde la moyenne (Y).
    Les tireurs appliquent déjà un armement standard, pour que le bruit ne masque pas les effets.</p>
    <div class="ss-doe-f">${FACT.map((f) => `<span><b>${f.k}</b> − ${f.lo} · + ${f.hi}</span>`).join("")}</div>
    <div class="lab-controls"><button class="btn btn-primary" data-act="go">🎯 Réaliser les 8 essais</button></div>
    <div data-out></div>`;
  function render() {
    const eff = FACT.map((f) => {
      const hi = RUNS.map((c, i) => (f.s(c) > 0 ? y[i] : null)).filter((v) => v !== null), lo = RUNS.map((c, i) => (f.s(c) < 0 ? y[i] : null)).filter((v) => v !== null);
      return { ...f, e: mean(hi) - mean(lo) };
    });
    const sorted = [...eff].sort((a, b) => Math.abs(b.e) - Math.abs(a.e)), mx = Math.abs(sorted[0].e);
    const best = RUNS.reduce((a, c, i) => (Math.abs(y[i] - TARGET) < Math.abs(y[a] - TARGET) ? i : a), 0);
    root.querySelector("[data-out]").innerHTML = `
      <div class="table-wrap"><table class="data ss-doe"><thead><tr><th>N°</th>${FACT.map((f) => `<th>${f.k}</th>`).join("")}<th>Y (cm)</th></tr></thead>
        <tbody>${RUNS.map((c, i) => `<tr><td>${i + 1}</td>${FACT.map((f) => `<td class="ss-sg ${f.s(c) > 0 ? "p" : "m"}">${f.s(c) > 0 ? "+" : "−"}</td>`).join("")}<td class="num"><b>${fr(y[i], 1)}</b></td></tr>`).join("")}</tbody>
        <tfoot><tr><td>Effet</td>${eff.map((e) => `<td class="num"><b>${e.e > 0 ? "+" : "−"}${fr(Math.abs(e.e), 1)}</b></td>`).join("")}<td></td></tr></tfoot></table></div>
      <svg viewBox="0 0 360 92" class="cg-svg ss-pareto" role="img" aria-label="Pareto des effets">
        <text x="8" y="14" class="vsm-t b">Pareto des effets (valeur absolue, en cm)</text>
        ${sorted.map((e, i) => `<text x="84" y="${38 + i * 24}" text-anchor="end" class="vsm-t">${e.k}</text>
          <rect x="90" y="${26 + i * 24}" width="${(Math.abs(e.e) / mx) * 210}" height="16" rx="3" fill="${i === 0 ? "var(--waste)" : "var(--slate)"}" opacity="${i === 0 ? 1 : 0.6}"/>
          <text x="${96 + (Math.abs(e.e) / mx) * 210}" y="${38 + i * 24}" class="vsm-t s">${fr(Math.abs(e.e), 1)}</text>`).join("")}</svg>
      <p style="font-weight:600;margin:12px 0 6px">Quel essai approche le mieux les 2 m ?</p>
      <div class="seg cata-runs" role="group" style="--cols:4">${RUNS.map((c, i) => `<button data-r="${i}" aria-pressed="${pick === i}">Essai ${i + 1}</button>`).join("")}</div>
      ${pick !== null ? `<p class="yama-feedback ${pick === best ? "ok" : "ko"}">${pick === best ? "✓ Oui" : `✗ Non, c'est l'essai ${best + 1}`} :
        <strong>${cfgLabel(RUNS[best])}</strong>, à ${fr(y[best], 1)} cm. La balle a l'effet le plus fort (${sorted[0].k === "Balle" ? "en tête du Pareto" : "parmi les premiers"}) :
        la mousse porte plus loin. Les tiges servent au réglage fin. Ce réglage sera la base du round 2.</p>` : ""}`;
  }
  root.querySelector('[data-act="go"]').addEventListener("click", () => {
    const lev = new Set(["arm"]);
    y = RUNS.map((c) => mean(shoot(c, lev, 3).map((s) => s.y)));
    pick = null; root.querySelector('[data-act="go"]').textContent = "↻ Refaire les 8 essais"; render();
  });
  root.querySelector("[data-out]").addEventListener("click", (e) => {
    const b = e.target.closest("[data-r]"); if (!b) return;
    pick = +b.dataset.r; render();
  });
}

/* =====================================================================
   Improve : choisir le réglage et les leviers, puis le round 2.
   ===================================================================== */
export function mountRound2(root) {
  const cfg = { ball: "pp", el: 2, rod: "A" }, levers = new Set();
  root.innerHTML = `
    <div class="lab-head"><span class="tag">Simulation</span><h3>Round 2 : ton réglage, tes standards</h3></div>
    <p class="muted">Choisis le réglage, puis les actions qui réduisent la variabilité. Objectif : <strong>Cp et Cpk ≥ 1,33</strong>.</p>
    <div class="cata-set" data-set></div>
    <div class="cata-levers" data-lev>${LEVERS.map((l) => `<label class="cata-lever"><input type="checkbox" value="${l.k}"><span><strong>${esc(l.t)}</strong><small>${esc(l.d)}</small></span></label>`).join("")}</div>
    <div class="lab-controls"><button class="btn btn-primary" data-act="go">🎯 Lancer les 40 tirs</button></div>
    <div data-out></div>`;
  const seg = (k, opts) => `<div><span class="eyebrow">${k === "ball" ? "Balle" : k === "el" ? "Élastiques" : "Tiges"}</span>
    <div class="seg" role="group" style="--cols:2">${opts.map(([v, l]) => `<button data-k="${k}" data-v="${v}" aria-pressed="${String(cfg[k]) === String(v)}">${l}</button>`).join("")}</div></div>`;
  function drawSet() {
    root.querySelector("[data-set]").innerHTML = seg("ball", [["mousse", "Mousse"], ["pp", "Ping-pong"]]) + seg("el", [[1, "1"], [2, "2"]]) + seg("rod", [["A", "A"], ["B", "B"]]);
  }
  root.querySelector("[data-set]").addEventListener("click", (e) => {
    const b = e.target.closest("[data-k]"); if (!b) return;
    cfg[b.dataset.k] = b.dataset.k === "el" ? +b.dataset.v : b.dataset.v; drawSet();
  });
  root.querySelector("[data-lev]").addEventListener("change", (e) => { e.target.checked ? levers.add(e.target.value) : levers.delete(e.target.value); });
  root.querySelector('[data-act="go"]').addEventListener("click", () => {
    const ys = shoot({ ...cfg }, levers).map((s) => s.y), r = capa(ys), ok = r.cp >= 1.33 && r.cpk >= 1.33;
    const r1 = shared.r1, off = Math.abs(portee(cfg) - TARGET) > 3;
    const tips = [];
    if (off) tips.push(`le réglage <strong>${cfgLabel(cfg)}</strong> vise environ ${fr(portee(cfg), 0)} cm : change de réglage (reprends le plan d'expériences)`);
    const missing = LEVERS.filter((l) => !levers.has(l.k)).map((l) => l.t.toLowerCase());
    if (missing.length) tips.push(`il reste des sources de variation : ${missing.join(", ")}`);
    root.querySelector("[data-out]").innerHTML = `
      ${histSVG(ys)}
      <div class="mf-kpis">${capaKpis(r)}</div>
      ${r1 ? `<div class="table-wrap ss-wrap" style="margin-top:12px"><table class="data cata-tbl"><thead><tr><th></th><th>Moyenne</th><th>σ</th><th>Cp</th><th>Cpk</th><th>Bons</th></tr></thead><tbody>
        <tr><td>Round 1</td><td class="num">${fr(r1.m, 1)}</td><td class="num">${fr(r1.s, 1)}</td><td class="num">${fr(r1.cp, 2)}</td><td class="num">${sfr(r1.cpk, 2)}</td><td class="num">${fr(r1.inTol * 100, 0)} %</td></tr>
        <tr><td>Round 2</td><td class="num">${fr(r.m, 1)}</td><td class="num">${fr(r.s, 1)}</td><td class="num">${fr(r.cp, 2)}</td><td class="num">${sfr(r.cpk, 2)}</td><td class="num">${fr(r.inTol * 100, 0)} %</td></tr></tbody></table></div>` : ""}
      <p class="yama-feedback ${ok ? "ok" : "ko"}">${ok
        ? `<strong>Objectif atteint :</strong> Cp ${fr(r.cp, 2)} et Cpk ${fr(r.cpk, 2)}. Le processus est centré et capable : il reste à l'écrire dans la notice pour que n'importe qui le reproduise.`
        : `<strong>Pas encore :</strong> ${tips.join(" ; ") || "relance pour confirmer"}.`}</p>`;
  });
  drawSet();
}
