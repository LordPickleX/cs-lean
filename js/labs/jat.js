// Labos du module « Juste-à-temps » : Yamazumi / takt, supermarché kanban, lac et rochers, heijunka.
import { setupCanvas, cssVar, fmt, whenVisible, reducedMotion, esc } from "../util.js";

// Générateur pseudo-aléatoire reproductible (mêmes clients pour comparer deux pilotages).
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* =====================================================================
   1. Yamazumi : équilibrer les postes sous le takt time
   ===================================================================== */
// Gamme de montage, dans l'ordre logique : une tâche ne peut pas passer avant celle qui la précède.
// r : durée une fois allégée (NVNE seulement), how : comment on l'allège.
const TASKS = [
  { n: "Prendre le châssis dans le bac", d: 6, t: "NVNE", s: 0, r: 3, how: "bac à hauteur, châssis présenté au poste" },
  { n: "Aller chercher des vis au magasin", d: 12, t: "NVA", s: 0 },
  { n: "Percer les fixations", d: 20, t: "VA", s: 0 },
  { n: "Visser le support", d: 18, t: "VA", s: 0 },
  { n: "Monter le moteur", d: 30, t: "VA", s: 1 },
  { n: "Attendre le cariste", d: 15, t: "NVA", s: 1 },
  { n: "Câbler le moteur", d: 22, t: "VA", s: 1 },
  { n: "Contrôle visuel", d: 8, t: "NVNE", s: 1, r: 4, how: "gabarit de contrôle visuel" },
  { n: "Assembler le capot", d: 20, t: "VA", s: 2 },
  { n: "Retoucher un défaut de peinture", d: 10, t: "NVA", s: 2 },
  { n: "Étiqueter (réglementaire)", d: 6, t: "NVNE", s: 2, r: 4, how: "imprimante d'étiquettes au poste" },
  { n: "Test fonctionnel", d: 14, t: "NVNE", s: 3, r: 8, how: "banc de test automatique" },
  { n: "Chercher un carton vide", d: 9, t: "NVA", s: 3 },
  { n: "Emballer le produit", d: 12, t: "VA", s: 3 },
];
const TYPE_COLOR = { VA: "var(--va)", NVNE: "var(--nvne)", NVA: "var(--waste)" };
const TYPE_CHIP = { VA: "va", NVNE: "nvne", NVA: "waste" };

export function mountYamazumi(root) {
  const AVAIL = 7 * 3600; // 7 h de production disponible par jour
  let demand = 460, stations = 4, open = null, last = null;
  let tasks, good, bad;
  const reset = () => { tasks = TASKS.map((t, i) => ({ ...t, id: i, removed: false, reduced: false, dur: t.d, note: null })); good = 0; bad = 0; open = null; last = null; };
  reset();

  root.innerHTML = `
    <div class="lab-head"><span class="tag">Labo</span><h3>Yamazumi : tenir le takt time</h3></div>
    <p class="muted">Une ligne assemble un petit moteur. Les tâches suivent la <strong>gamme</strong> (numérotée) : on ne peut pas emballer avant d'avoir vissé.
    Objectif : que chaque poste passe <strong>sous la ligne du takt</strong>. <strong>Touche une tâche</strong> pour agir : la supprimer, l'alléger,
    ou la confier au poste voisin (seules la première et la dernière tâche d'un poste peuvent changer de poste).</p>
    <div class="lab-controls">
      <label style="flex:1 1 260px">Demande client : <strong class="mono" data-dem></strong>
        <input type="range" min="300" max="600" step="10" value="${demand}" data-k="demand" style="flex:1"></label>
      <div class="seg" role="group" aria-label="Nombre de postes" data-k="st">
        ${[3, 4].map((n) => `<button data-v="${n}" aria-pressed="${n === stations}">${n} postes</button>`).join("")}
      </div>
      <button class="btn btn-ghost btn-sm" data-reset>Réinitialiser</button>
    </div>
    <div class="yama-layout">
      <div class="yama-chart">
        <svg viewBox="0 0 420 300" role="img" aria-label="Diagramme Yamazumi" data-chart></svg>
        <div class="legend" style="justify-content:center"><span><i style="background:var(--va)"></i>VA</span><span><i style="background:var(--nvne)"></i>NVNE</span><span><i style="background:var(--waste)"></i>NVA</span><span><i style="background:var(--amber)"></i>Takt time</span></div>
        <div class="yama-score" data-score></div>
      </div>
      <div>
        <div class="yama-feedback" data-fb aria-live="polite"></div>
        <div class="yama-board" data-board></div>
      </div>
    </div>
    <div class="metrics">
      <div class="metric"><div class="k">Takt time</div><div class="v" data-m="takt"></div></div>
      <div class="metric"><div class="k">Poste goulot</div><div class="v" data-m="max"></div></div>
      <div class="metric"><div class="k">Postes théoriques</div><div class="v" data-m="nth"></div></div>
      <div class="metric"><div class="k">Équilibrage</div><div class="v" data-m="bal"></div></div>
    </div>
    <div class="callout" data-verdict style="margin-top:14px"><p></p></div>`;

  const svg = root.querySelector("[data-chart]");
  const board = root.querySelector("[data-board]");
  const fb = root.querySelector("[data-fb]");
  const verdict = root.querySelector("[data-verdict] p");
  const active = () => tasks.filter((t) => !t.removed);
  const st = (t) => Math.min(t.s, stations - 1);

  function loads() {
    const L = Array.from({ length: stations }, () => []);
    active().forEach((t) => L[st(t)].push(t));
    return L;
  }
  // Une tâche peut changer de poste si elle est en bordure de son poste (ordre de la gamme respecté).
  function canMove(t, dir) {
    const a = active(), i = a.indexOf(t), to = st(t) + dir;
    if (to < 0 || to >= stations) return false;
    const nb = a[i + dir]; // voisine dans la gamme, du côté du déplacement
    return !nb || st(nb) !== st(t);
  }

  function decide(t, action) {
    let ok, msg;
    if (action === "del") {
      if (t.t === "NVA") { t.removed = true; ok = true; msg = `<strong>✓ Bonne décision.</strong> « ${esc(t.n)} » est du <strong>gaspillage (NVA)</strong> : on l'élimine, −${t.dur} s.`; }
      else if (t.t === "NVNE") { ok = false; msg = `<strong>✗ Mauvaise décision : on ne supprime pas une NVNE.</strong> « ${esc(t.n)} » n'ajoute pas de valeur, mais elle est
        <strong>nécessaire</strong> (qualité, réglementation, sécurité). La supprimer exposerait le client à des défauts ou l'entreprise à une non-conformité.
        La bonne réponse : l'<strong>alléger</strong>.`; }
      else { ok = false; msg = `<strong>✗ Mauvaise décision : on ne supprime jamais la valeur ajoutée.</strong> « ${esc(t.n)} » est une transformation que le client paie :
        sans elle, le produit est incomplet. Pour tenir le takt, on la <strong>déplace vers un poste moins chargé</strong>.`; }
    } else if (action === "red") {
      if (t.t === "NVNE") {
        if (t.reduced) { ok = null; msg = `« ${esc(t.n)} » est déjà allégée.`; }
        else { ok = true; msg = `<strong>✓ Bonne décision.</strong> NVNE allégée : « ${esc(t.n)} » passe de ${t.dur} s à ${t.r} s (${esc(t.how)}).`; t.dur = t.r; t.reduced = true; }
      } else if (t.t === "NVA") { ok = false; msg = `<strong>✗ Pas assez ambitieux.</strong> « ${esc(t.n)} » est du pur <strong>gaspillage (NVA)</strong> : on ne l'allège pas, on l'<strong>élimine</strong>.`; }
      else { ok = false; msg = `<strong>✗ Mauvaise décision : on ne rogne pas la valeur ajoutée.</strong> Raccourcir « ${esc(t.n)} » en travaillant plus vite, c'est bâcler la transformation
        (défauts, risques). La VA se <strong>répartit</strong> entre les postes.`; }
    }
    if (ok === true) good++; else if (ok === false) bad++;
    t.note = ok === false ? "ko" : ok ? "ok" : null;
    last = { ok, msg };
    draw();
  }

  function draw() {
    const takt = AVAIL / demand;
    root.querySelector("[data-dem]").textContent = `${demand} unités / jour`;
    const L = loads();
    const sums = L.map((l) => l.reduce((a, t) => a + t.dur, 0));
    const total = sums.reduce((a, b) => a + b, 0);
    const max = Math.max(...sums);
    const bott = sums.indexOf(max);
    const scale = 230 / 100;
    const x0 = 50, bw = stations === 4 ? 62 : 82, gap = stations === 4 ? 30 : 40;
    let s = `<line x1="${x0 - 6}" y1="260" x2="410" y2="260" stroke="var(--border)" stroke-width="2"/>`;
    for (let v = 0; v <= 100; v += 20) s += `<text x="${x0 - 10}" y="${264 - v * scale}" text-anchor="end" font-size="11" fill="var(--text-2)" font-family="JetBrains Mono">${v}</text>
      <line x1="${x0 - 4}" y1="${260 - v * scale}" x2="410" y2="${260 - v * scale}" stroke="var(--border)" stroke-dasharray="2 4" opacity=".6"/>`;
    s += `<text x="12" y="140" font-size="11" fill="var(--text-2)" transform="rotate(-90 12 140)" text-anchor="middle">secondes par pièce</text>`;
    L.forEach((l, i) => {
      let y = 260;
      const x = x0 + 14 + i * (bw + gap);
      l.forEach((t) => {
        const h = t.dur * scale;
        y -= h;
        const hl = open === t.id;
        s += `<rect x="${x}" y="${y}" width="${bw}" height="${h - 1}" rx="3" fill="${TYPE_COLOR[t.t]}" ${hl ? 'stroke="var(--amber)" stroke-width="3"' : ""}><title>${esc(t.n)} : ${t.dur} s (${t.t})</title></rect>`;
        if (h > 14) s += `<text x="${x + bw / 2}" y="${y + h / 2 + 4}" text-anchor="middle" font-size="10" fill="#fff" font-family="JetBrains Mono">${t.id + 1}·${t.dur}s</text>`;
      });
      const over = sums[i] > takt;
      s += `<text x="${x + bw / 2}" y="${y - 6}" text-anchor="middle" font-size="12" font-weight="700" fill="${over ? "var(--waste)" : "var(--heading)"}" font-family="JetBrains Mono">${sums[i]} s</text>
        <text x="${x + bw / 2}" y="280" text-anchor="middle" font-size="12" fill="var(--text-2)">Poste ${i + 1}${i === bott && over ? " ⚠" : ""}</text>`;
    });
    const ty = 260 - Math.min(takt, 118) * scale;
    s += `<line x1="${x0}" y1="${ty}" x2="410" y2="${ty}" stroke="var(--amber)" stroke-width="3" stroke-dasharray="8 5"/>
      <rect x="318" y="${ty - 22}" width="92" height="18" rx="9" fill="var(--amber)"/>
      <text x="364" y="${ty - 9}" text-anchor="middle" font-size="11" font-weight="700" fill="#2F2A1A" font-family="JetBrains Mono">takt ${fmt(takt, 1)} s</text>`;
    svg.innerHTML = s;

    // Tableau des postes : une carte par poste, tâches dans l'ordre de la gamme.
    board.innerHTML = L.map((l, i) => {
      const over = sums[i] > takt;
      return `<div class="yama-st ${over ? "over" : "ok"}">
        <div class="yama-st-head"><strong>Poste ${i + 1}</strong>
          <span class="yama-load"><span class="mono">${sums[i]} s</span><span class="yama-bar"><i style="width:${Math.min(100, (sums[i] / Math.max(takt, max)) * 100)}%"></i><b style="left:${Math.min(100, (takt / Math.max(takt, max)) * 100)}%"></b></span>
          <span class="chip ${over ? "waste" : "va"}">${over ? "au-dessus du takt" : "sous le takt"}</span></span></div>
        ${l.length ? l.map((t) => taskRow(t)).join("") : `<p class="muted" style="margin:6px 4px;font-size:.88rem">Poste vide.</p>`}
      </div>`;
    }).join("") + (tasks.some((t) => t.removed) ? `<div class="yama-removed"><span class="eyebrow" style="margin:0 0 6px">Tâches supprimées</span>
      ${tasks.filter((t) => t.removed).map((t) => `<div class="yama-gone"><span class="yama-num">${t.id + 1}</span><s>${esc(t.n)}</s> <span class="mono muted">${t.d} s</span>
        <button class="btn btn-ghost btn-sm" data-restore="${t.id}">Rétablir</button></div>`).join("")}</div>` : "");

    fb.className = `yama-feedback ${last ? (last.ok === false ? "ko" : last.ok ? "ok" : "info") : "info"}`;
    fb.innerHTML = last ? last.msg : `Touche une tâche ci-dessous pour voir les actions possibles.`;
    root.querySelector("[data-score]").innerHTML = `<span class="chip va">✓ ${good} bonne${good > 1 ? "s" : ""} décision${good > 1 ? "s" : ""}</span>
      <span class="chip ${bad ? "waste" : ""}">✗ ${bad} mauvaise${bad > 1 ? "s" : ""}</span>`;

    const nth = total / takt;
    root.querySelector('[data-m="takt"]').innerHTML = `${fmt(takt, 1)} <small>s</small>`;
    root.querySelector('[data-m="max"]').innerHTML = `${max} <small>s (P${bott + 1})</small>`;
    root.querySelector('[data-m="nth"]').innerHTML = `${fmt(nth, 2)} <small>→ ${Math.ceil(nth - 1e-9)}</small>`;
    root.querySelector('[data-m="bal"]').innerHTML = `${fmt((total / (stations * max)) * 100, 0)} <small>%</small>`;

    const box = root.querySelector("[data-verdict]");
    box.className = "callout";
    const nvaLeft = active().filter((t) => t.t === "NVA").length;
    if (max <= takt) {
      verdict.innerHTML = `<strong>✓ Chaque poste tient le takt.</strong> La demande est livrée dans les temps.
        ${stations === 4 && Math.ceil(nth - 1e-9) < 4 ? " Et si 3 postes suffisaient ? Essaie." : ""} Monte la demande pour corser le défi.`;
    } else {
      box.classList.add("waste");
      verdict.innerHTML = `<strong>Le poste ${bott + 1} dépasse le takt</strong> (${max} s > ${fmt(takt, 1)} s) : c'est le goulot, la demande ne sera pas tenue.
        ${nvaLeft ? `Il reste <strong>${nvaLeft} tâche${nvaLeft > 1 ? "s" : ""} NVA</strong> à éliminer.` : Math.ceil(nth - 1e-9) > stations ? "Même parfaitement équilibrée, la charge dépasse la capacité : allège les NVNE, ou ajoute un poste." : "Rééquilibre : confie des tâches en bordure au poste voisin, ou allège les NVNE."}`;
    }
  }

  function taskRow(t) {
    const isOpen = open === t.id;
    const prev = canMove(t, -1), next = canMove(t, 1);
    return `<div class="yama-task ${isOpen ? "open" : ""} ${t.note === "ko" ? "flash-ko" : ""}">
      <button class="yama-row" data-open="${t.id}" aria-expanded="${isOpen}">
        <span class="yama-num">${t.id + 1}</span><span class="chip ${TYPE_CHIP[t.t]}">${t.t}</span>
        <span class="yama-name">${esc(t.n)}${t.reduced ? ' <small class="muted">(allégée)</small>' : ""}</span>
        <span class="mono yama-dur">${t.dur} s</span><span class="yama-caret" aria-hidden="true">${isOpen ? "▴" : "▾"}</span>
      </button>
      ${isOpen ? `<div class="yama-actions">
        <button class="btn btn-ghost btn-sm" data-act="del" data-id="${t.id}">✕ Supprimer</button>
        <button class="btn btn-ghost btn-sm" data-act="red" data-id="${t.id}">↓ Alléger</button>
        ${prev ? `<button class="btn btn-ghost btn-sm" data-move="-1" data-id="${t.id}">← Poste ${st(t)}</button>` : ""}
        ${next ? `<button class="btn btn-ghost btn-sm" data-move="1" data-id="${t.id}">Poste ${st(t) + 2} →</button>` : ""}
        ${!prev && !next ? `<span class="muted" style="font-size:.82rem">Au milieu de son poste : elle ne peut pas changer de poste sans casser l'ordre de la gamme.</span>` : ""}
      </div>` : ""}
    </div>`;
  }

  root.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b || !root.contains(b)) return;
    if (b.dataset.open !== undefined) { const id = +b.dataset.open; open = open === id ? null : id; draw(); }
    else if (b.dataset.act) decide(tasks[+b.dataset.id], b.dataset.act);
    else if (b.dataset.move) {
      const t = tasks[+b.dataset.id];
      t.s = st(t) + +b.dataset.move; t.note = null;
      last = { ok: null, msg: `« ${esc(t.n)} » passe au <strong>poste ${t.s + 1}</strong> : l'ordre de la gamme est respecté.` };
      draw();
    } else if (b.dataset.restore !== undefined) {
      const t = tasks[+b.dataset.restore]; t.removed = false;
      // replacée entre ses voisines pour respecter l'ordre
      const a = active(), i = a.indexOf(t), p = a[i - 1], n = a[i + 1];
      t.s = Math.max(p ? st(p) : 0, Math.min(st(t), n ? st(n) : stations - 1));
      last = { ok: null, msg: `« ${esc(t.n)} » est rétablie au poste ${t.s + 1}.` };
      draw();
    } else if (b.dataset.reset !== undefined) { reset(); draw(); }
    else if (b.closest('[data-k="st"]')) {
      stations = +b.dataset.v;
      root.querySelectorAll('[data-k="st"] button').forEach((x) => x.setAttribute("aria-pressed", x === b));
      tasks.forEach((t) => { if (t.s >= stations) t.s = stations - 1; });
      open = null; draw();
    }
  });
  root.querySelector('[data-k="demand"]').addEventListener("input", (e) => { demand = +e.target.value; draw(); });
  draw();
}

/* =====================================================================
   2. Supermarché kanban : poussé sur prévision ou tiré par kanban
   ===================================================================== */
const DAY = 480, Q = 5, PROD = 5, TRANSPORT = 3, CARD_TRAVEL = 1;
const PHASES = [
  { to: 160, r: 0.5, l: "Demande normale", d: "≈ 1 client toutes les 2 min" },
  { to: 320, r: 0.75, l: "Demande forte", d: "≈ 3 clients toutes les 4 min" },
  { to: 480, r: 0.3, l: "Demande faible", d: "≈ 1 client toutes les 3 min" },
];
const rateAt = (t) => PHASES.find((p) => t < p.to).r;
const MAX_CARDS = 6;

export function simulateKanban({ mode, cards, seed }) {
  const r = rng(seed);
  const demand = Array.from({ length: DAY }, (_, t) => (r() < rateAt(t) ? 1 : 0));
  let stock = mode === "push" ? 10 : cards * Q;
  let served = 0, lost = 0, consumed = 0, made = 0;
  let queue = 0;          // cartes en attente dans la boîte kanban de l'atelier
  let job = null;         // minutes restantes pour le conteneur en fabrication
  const transit = [];     // conteneurs pleins en route : temps d'arrivée
  const series = [];
  for (let t = 0; t < DAY; t++) {
    let ev = 0, emptied = false, madeNow = false;
    if (mode === "push") {
      if (t % 2 === 0) { stock += 1; made += 1; madeNow = true; } // prévision : 0,5 pièce / min, quoi qu'il arrive
    } else {
      while (transit.length && transit[0] <= t) { transit.shift(); stock += Q; }
      if (job === null && queue) { queue -= 1; job = PROD; }
      if (job !== null && --job <= 0) { transit.push(t + TRANSPORT); made += Q; job = null; }
    }
    if (demand[t]) {
      if (stock > 0) {
        stock -= 1; served += 1; consumed += 1; ev = 1;
        if (mode === "pull" && consumed % Q === 0) { queue += 1; emptied = true; } // conteneur vide : la carte repart
      } else { lost += 1; ev = 2; }
    }
    series.push({ stock, queue, job, transit: transit.slice(), ev, emptied, madeNow });
  }
  const avg = series.reduce((a, s) => a + s.stock, 0) / DAY;
  return { series, served, lost, avg, end: stock, max: Math.max(...series.map((s) => s.stock)), made };
}

// Pour un jeu de clients donné : le plus petit nombre de cartes sans rupture.
function bestCards(seed) {
  for (let c = 1; c <= MAX_CARDS; c++) if (simulateKanban({ mode: "pull", cards: c, seed }).lost === 0) return c;
  return MAX_CARDS;
}

const SPEEDS = { slow: 3, normal: 8, fast: 24 }; // minutes simulées par seconde

export function mountKanban(root) {
  let mode = "pull", cards = 3, seed = 7, speed = "normal";
  let best = bestCards(seed);
  let results = {};            // clé "push" ou "pull-3" → résultat
  let current = null, T = 0, playing = false, anim = null, last = 0, visible = true;

  root.innerHTML = `
    <div class="lab-head"><span class="tag">Labo</span><h3>Le supermarché : prévision ou kanban ?</h3></div>
    <p class="muted">Un rayon (« supermarché ») sert des clients pendant une journée de 8 h. La demande change : <strong>normale, puis forte, puis faible</strong>.
    Choisis comment l'atelier est piloté, lance la journée, puis compare dans le tableau.</p>
    <div class="flow-choice" role="radiogroup" aria-label="Pilotage de l'atelier">
      <div class="flow-opt push" role="radio" tabindex="0" data-mode="push">
        <span class="fo-ico" aria-hidden="true">➜</span>
        <span class="fo-body"><strong>Flux poussé</strong><small>L'atelier suit la <b>prévision</b> : 1 pièce toutes les 2 min, quoi qu'il arrive.</small></span>
        <span class="fo-check" aria-hidden="true">✓</span>
      </div>
      <div class="flow-opt pull" role="radio" tabindex="0" data-mode="pull">
        <span class="fo-ico" aria-hidden="true">⟲</span>
        <span class="fo-body"><strong>Flux tiré (kanban)</strong><small>Chaque conteneur vidé renvoie sa <b>carte</b> : l'atelier refait ces 5 pièces (5 min + 3 min de livraison).</small>
          <span class="stepper" aria-label="Nombre de cartes kanban">
            <button type="button" data-c="-1" aria-label="Une carte de moins">−</button>
            <output data-cards></output>
            <button type="button" data-c="1" aria-label="Une carte de plus">+</button>
          </span></span>
        <span class="fo-check" aria-hidden="true">✓</span>
      </div>
    </div>
    <div class="lab-controls">
      <button class="btn btn-primary" data-run>▶ Lancer la journée</button>
      <button class="btn btn-ghost btn-sm" data-pause disabled>❚❚ Pause</button>
      <button class="btn btn-ghost btn-sm" data-end disabled>⏭ Fin de journée</button>
      <div class="seg" role="group" aria-label="Vitesse" data-speed>
        <button data-v="slow" aria-pressed="false">Lent</button><button data-v="normal" aria-pressed="true">Normal</button><button data-v="fast" aria-pressed="false">Rapide</button>
      </div>
    </div>
    <div class="canvas-box"><canvas data-scene aria-label="Animation : atelier, rayon et clients"></canvas></div>
    <div class="canvas-box" style="margin-top:10px"><canvas data-chart aria-label="Évolution du stock pendant la journée"></canvas></div>
    <div class="legend kb-legend">
      <span><i style="background:var(--waste)"></i>Stock en poussé</span><span><i style="background:var(--va)"></i>Stock en tiré</span>
      <span><i style="background:var(--va-soft);outline:1px solid var(--va)"></i>Zone verte : juste ce qu'il faut pour servir tout le monde</span>
      <span><i style="background:var(--amber-soft);outline:1px solid var(--amber)"></i>Surstock</span><span><i style="background:var(--waste)"></i>Rupture</span>
    </div>
    <h4 style="margin:18px 0 6px">Tableau comparatif <small class="muted" style="font-weight:400">(mêmes clients pour toutes les journées)</small></h4>
    <div class="table-wrap"><table class="data kb-table">
      <thead><tr><th>Pilotage</th><th>Clients perdus</th><th>Stock moyen</th><th>Stock le soir</th><th>Verdict</th></tr></thead>
      <tbody data-rows></tbody></table></div>
    <div class="lab-controls"><button class="btn btn-ghost btn-sm" data-seed>↻ Autres clients (remet le tableau à zéro)</button></div>
    <p class="lab-foot" data-foot>Commence par le flux poussé, puis essaie le kanban avec 1, 2, 3… cartes. Quel est le bon nombre ?</p>`;

  const sc = root.querySelector("[data-scene]");
  let tall = null, SW = 600, SH = 320, sctx = null;
  function layout() {
    const t = root.clientWidth < 560;
    if (t === tall) return;
    tall = t; SW = t ? 360 : 600; SH = t ? 512 : 320;
    sctx = setupCanvas(sc, SW, SH);
  }
  layout();
  const chartCanvas = root.querySelector("[data-chart]"), CW = 760, CH = 200;
  const ctx = setupCanvas(chartCanvas, CW, CH);

  /* ---------- scène ---------- */
  const rr = (c, x, y, w, h, r, fill, stroke, lw = 2) => {
    c.beginPath(); c.roundRect(x, y, w, h, r);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); }
  };
  const txt = (c, s, x, y, { size = 12, w = 400, color = cssVar("--heading"), align = "left", font = "Inter" } = {}) => {
    c.font = `${w} ${size}px ${font}, sans-serif`; c.fillStyle = color; c.textAlign = align; c.fillText(s, x, y);
  };
  const arrow = (c, x1, y1, x2, y2, color, lw = 3, head = 9) => {
    c.strokeStyle = color; c.fillStyle = color; c.lineWidth = lw;
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
    const a = Math.atan2(y2 - y1, x2 - x1);
    c.beginPath(); c.moveTo(x2 + Math.cos(a) * 2, y2 + Math.sin(a) * 2);
    c.lineTo(x2 - head * Math.cos(a - 0.5), y2 - head * Math.sin(a - 0.5));
    c.lineTo(x2 - head * Math.cos(a + 0.5), y2 - head * Math.sin(a + 0.5)); c.closePath(); c.fill();
  };
  const kcard = (c, x, y, s = 1) => { rr(c, x, y, 14 * s, 19 * s, 2, cssVar("--amber")); txt(c, "K", x + 7 * s, y + 13.5 * s, { size: 10 * s, w: 700, color: "#2F2A1A", align: "center", font: "JetBrains Mono" }); };
  const bin = (c, x, y, w, h, fill, tag) => {
    rr(c, x, y, w, h, 4, cssVar("--surface"), cssVar("--slate"), 1.5);
    if (fill > 0) { c.save(); c.beginPath(); c.roundRect(x + 2, y + 2, w - 4, h - 4, 3); c.clip(); c.fillStyle = cssVar("--va"); c.fillRect(x + 2, y + h - 2 - (h - 4) * fill, w - 4, (h - 4) * fill); c.restore(); }
    if (tag) kcard(c, x + w - 9, y - 6, 0.7);
  };

  function scene() {
    const c = sctx, m = current ? current.mode : mode, nCards = current ? current.cards : cards;
    const s = current ? current.series[Math.min(DAY - 1, Math.floor(T))] : { stock: m === "push" ? 10 : nCards * Q, queue: 0, job: null, transit: [], ev: 0 };
    const minute = current ? Math.min(DAY, T) : 0;
    const push = m === "push", theme = push ? cssVar("--waste") : cssVar("--va"), soft = push ? cssVar("--waste-soft") : cssVar("--va-soft");
    c.clearRect(0, 0, SW, SH);
    // Bandeau
    rr(c, 6, 6, SW - 12, 30, 8, soft, theme, 1.5);
    txt(c, push ? "FLUX POUSSÉ" : "FLUX TIRÉ", 16, 26, { size: 13, w: 800, color: theme });
    txt(c, push ? "l'atelier produit selon la prévision, sans regarder le rayon" : `l'atelier ne refait que ce qui a été vendu · ${nCards} carte${nCards > 1 ? "s" : ""} kanban`, 116, 26, { size: 12, color: cssVar("--heading") });
    // Horloge et demande
    const ph = PHASES.find((p) => Math.min(minute, DAY - 1) < p.to);
    txt(c, `⏱ ${Math.floor(minute / 60)} h ${String(Math.floor(minute % 60)).padStart(2, "0")}`, 12, 58, { size: 13, w: 600, font: "JetBrains Mono" });
    txt(c, `${ph.l} : ${ph.d}`, SW - 10, 58, { size: 12, w: 600, align: "right", color: ph.r > 0.6 ? cssVar("--waste") : cssVar("--text-2") });

    // ----- Atelier
    rr(c, 10, 96, 150, 204, 10, cssVar("--surface"), theme, 2.5);
    txt(c, "ATELIER", 85, 116, { size: 12, w: 700, align: "center" });
    let running = true;
    if (push) {
      rr(c, 22, 126, 126, 34, 6, cssVar("--surface-2"));
      txt(c, "Prévision :", 85, 140, { size: 11, align: "center", color: cssVar("--text-2") });
      txt(c, "1 pièce / 2 min", 85, 154, { size: 11, w: 700, align: "center" });
    } else {
      const moving = current ? current.series.slice(Math.max(0, Math.floor(T) - CARD_TRAVEL + 1), Math.floor(T) + 1).filter((x) => x.emptied).length : 0;
      const inBox = Math.max(0, s.queue - (T % 1 < 1 ? moving : 0));
      rr(c, 22, 126, 126, 34, 6, cssVar("--surface-2"));
      txt(c, "boîte kanban", 28, 138, { size: 10, color: cssVar("--text-2") });
      for (let k = 0; k < inBox; k++) kcard(c, 28 + k * 18, 140, 0.85);
      if (!inBox) txt(c, "vide", 120, 154, { size: 10, color: cssVar("--text-2"), align: "center" });
      running = s.job !== null;
    }
    // Machine
    rr(c, 30, 172, 118, 70, 8, running ? cssVar("--surface-2") : cssVar("--surface"), cssVar("--slate"), 2);
    const gear = (cx, cy, r) => { c.save(); c.translate(cx, cy); c.rotate(running ? T * 1.6 : 0); c.strokeStyle = cssVar("--slate"); c.lineWidth = 4; c.setLineDash([5, 4]); c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); c.restore(); c.setLineDash([]); };
    gear(56, 196, 12);
    if (push) {
      txt(c, "produit", 110, 194, { size: 11, align: "center" }); txt(c, "sans arrêt", 110, 208, { size: 11, w: 700, align: "center", color: cssVar("--waste") });
    } else if (running) {
      const done = PROD - s.job + (T % 1);
      bin(c, 88, 182, 34, 40, Math.min(1, done / PROD), true);
    } else {
      txt(c, "à l'arrêt", 110, 196, { size: 11, w: 700, align: "center", color: cssVar("--text-2") });
      txt(c, "(pas de carte)", 110, 210, { size: 10, align: "center", color: cssVar("--text-2") });
    }
    txt(c, push ? "fabrique sur prévision" : running ? "fabrique 1 conteneur" : "attend une carte", 85, 260, { size: 11, align: "center", color: cssVar("--text-2") });
    if (!push) { c.fillStyle = cssVar("--border"); c.fillRect(30, 272, 110, 8); if (running) { c.fillStyle = cssVar("--va"); c.fillRect(30, 272, 110 * Math.min(1, (PROD - s.job + T % 1) / PROD), 8); } }

    // ----- Liaison atelier → rayon (en bas)
    const L0 = 162, L1 = 298, LY = 262;
    c.fillStyle = cssVar("--border"); c.fillRect(L0, LY + 20, L1 - L0, 5);
    if (push) {
      arrow(c, L0 + 6, LY - 26, L1 - 8, LY - 26, cssVar("--waste"), 5, 13);
      txt(c, "POUSSE", (L0 + L1) / 2, LY - 36, { size: 12, w: 800, align: "center", color: cssVar("--waste") });
      if (current) for (let mm = Math.floor(T); mm > T - 2 && mm >= 0; mm--) {
        if (!current.series[mm]?.madeNow) continue;
        const p = (T - mm) / 2, x = L0 + 6 + p * (L1 - L0 - 20);
        rr(c, x, LY + 6, 12, 12, 2, cssVar("--va"));
      }
    } else {
      txt(c, `livraison (${TRANSPORT} min)`, (L0 + L1) / 2, LY + 40, { size: 10, align: "center", color: cssVar("--text-2") });
      (s.transit || []).forEach((arr) => {
        const p = Math.max(0, Math.min(1, 1 - (arr - T) / TRANSPORT)), x = L0 + 4 + p * (L1 - L0 - 38);
        bin(c, x, LY - 18 + 6, 28, 32, 1, true);
      });
    }
    // ----- Retour d'information (en haut)
    const RY = 82;
    if (push) {
      c.setLineDash([4, 5]); c.strokeStyle = cssVar("--text-2"); c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(300, RY); c.lineTo(160, RY); c.stroke(); c.setLineDash([]);
      txt(c, "✗", 230, RY + 5, { size: 16, w: 700, align: "center", color: cssVar("--waste") });
      txt(c, "aucune information ne remonte du rayon", 230, RY - 8, { size: 10, align: "center", color: cssVar("--text-2") });
    } else {
      c.setLineDash([7, 5]); arrow(c, 384, RY, 166, RY, cssVar("--va"), 3, 10); c.setLineDash([]);
      txt(c, "la carte remonte : elle TIRE la production", 275, RY - 8, { size: 10.5, w: 700, align: "center", color: cssVar("--va") });
      if (current) for (let mm = Math.floor(T); mm > T - CARD_TRAVEL && mm >= 0; mm--) {
        if (!current.series[mm]?.emptied) continue;
        const p = (T - mm) / CARD_TRAVEL, x = 376 - p * 200;
        kcard(c, x, RY - 9, 0.95);
      }
      c.strokeStyle = cssVar("--va"); c.lineWidth = 3; c.setLineDash([7, 5]);
      c.beginPath(); c.moveTo(384, 96); c.lineTo(384, RY); c.stroke(); c.setLineDash([]);
    }

    // ----- Rayon
    rr(c, 300, 96, 170, 204, 10, cssVar("--surface"), cssVar("--slate"), 2);
    txt(c, "RAYON (supermarché)", 385, 116, { size: 12, w: 700, align: "center" });
    const full = Math.floor(s.stock / Q), part = s.stock % Q, slots = 8;
    for (let k = 0; k < slots; k++) {
      const col = k % 4, row = Math.floor(k / 4), x = 309 + col * 40, y = 134 + row * 54;
      const f = k < full ? 1 : k === full ? part / Q : 0;
      if (f > 0) bin(c, x, y, 32, 42, f, !push);
      else { c.setLineDash([3, 3]); rr(c, x, y, 32, 42, 4, null, cssVar("--border"), 1.2); c.setLineDash([]); }
    }
    const zone = s.stock === 0 ? "rupture" : s.stock <= best * Q ? "ok" : "over";
    const zColor = zone === "rupture" ? cssVar("--waste") : zone === "ok" ? cssVar("--va") : cssVar("--amber");
    if (s.stock > slots * Q) txt(c, `+${s.stock - slots * Q} pièces au sol !`, 385, 252, { size: 11, w: 700, align: "center", color: cssVar("--waste") });
    if (s.stock === 0) txt(c, "RAYON VIDE", 385, 252, { size: 12, w: 800, align: "center", color: cssVar("--waste") });
    txt(c, `${s.stock} pièce${s.stock > 1 ? "s" : ""}`, 385, 274, { size: 14, w: 700, align: "center", font: "JetBrains Mono", color: zColor });
    txt(c, zone === "rupture" ? "rupture" : zone === "ok" ? "juste ce qu'il faut" : "surstock", 385, 291, { size: 11, w: 600, align: "center", color: zColor });

    // ----- Jauge de stock
    const GX = 476, GY = 100, GH = 196, GMAX = 40, py = (v) => GY + GH - (Math.min(v, GMAX) / GMAX) * GH;
    rr(c, GX, GY, 16, GH, 8, cssVar("--surface-2"));
    c.save(); c.beginPath(); c.roundRect(GX, GY, 16, GH, 8); c.clip();
    c.fillStyle = cssVar("--amber-soft"); c.fillRect(GX, GY, 16, py(best * Q) - GY);
    c.fillStyle = cssVar("--va-soft"); c.fillRect(GX, py(best * Q), 16, py(0) - py(best * Q));
    c.fillStyle = zColor; c.fillRect(GX + 4, py(s.stock), 8, GY + GH - py(s.stock));
    c.restore();
    c.strokeStyle = cssVar("--va"); c.lineWidth = 2; c.beginPath(); c.moveTo(GX - 3, py(best * Q)); c.lineTo(GX + 19, py(best * Q)); c.stroke();

    // ----- Clients
    txt(c, "CLIENTS", 548, 116, { size: 12, w: 700, align: "center" });
    let evAge = 9, evType = 0;
    if (current) for (let mm = Math.floor(T); mm >= Math.max(0, Math.floor(T) - 2); mm--) if (current.series[mm]?.ev) { evType = current.series[mm].ev; evAge = T - mm; break; }
    const a = evType ? Math.max(0.25, 1 - evAge / 2.5) : 0.25;
    const pc = evType === 2 ? cssVar("--waste") : evType === 1 ? cssVar("--va") : cssVar("--text-2");
    c.globalAlpha = a; c.fillStyle = pc;
    c.beginPath(); c.arc(548, 146, 12, 0, 7); c.fill();
    c.beginPath(); c.roundRect(530, 162, 36, 40, [14, 14, 4, 4]); c.fill();
    c.globalAlpha = 1;
    if (evType && evAge < 2.5) txt(c, evType === 1 ? "✓ servi" : "✗ rupture !", 548, 224, { size: 12, w: 700, align: "center", color: pc });
    const upto = current ? current.series.slice(0, Math.floor(T) + 1) : [];
    const nS = upto.filter((x) => x.ev === 1).length, nL = upto.filter((x) => x.ev === 2).length;
    txt(c, `✓ ${nS} servis`, 548, 262, { size: 12, w: 600, align: "center", color: cssVar("--va") });
    txt(c, `✗ ${nL} perdus`, 548, 284, { size: 12, w: 600, align: "center", color: nL ? cssVar("--waste") : cssVar("--text-2") });
  }

  // Mise en page verticale pour les écrans étroits (texte lisible sur téléphone).
  function sceneTall() {
    const c = sctx, m = current ? current.mode : mode, nCards = current ? current.cards : cards;
    const s = current ? current.series[Math.min(DAY - 1, Math.floor(T))] : { stock: m === "push" ? 10 : nCards * Q, queue: 0, job: null, transit: [], ev: 0 };
    const minute = current ? Math.min(DAY, T) : 0;
    const push = m === "push", theme = push ? cssVar("--waste") : cssVar("--va"), soft = push ? cssVar("--waste-soft") : cssVar("--va-soft");
    const W = SW;
    c.clearRect(0, 0, W, SH);
    rr(c, 6, 6, W - 12, 46, 8, soft, theme, 1.5);
    txt(c, push ? "FLUX POUSSÉ" : "FLUX TIRÉ", 16, 25, { size: 13, w: 800, color: theme });
    txt(c, push ? "l'atelier suit la prévision, sans regarder le rayon" : `l'atelier refait ce qui a été vendu · ${nCards} carte${nCards > 1 ? "s" : ""}`, 16, 43, { size: 11.5 });
    const ph = PHASES.find((p) => Math.min(minute, DAY - 1) < p.to);
    txt(c, `⏱ ${Math.floor(minute / 60)} h ${String(Math.floor(minute % 60)).padStart(2, "0")}`, 12, 74, { size: 13, w: 600, font: "JetBrains Mono" });
    txt(c, `${ph.l} : ${ph.d.replace("toutes les", "/")}`, W - 10, 74, { size: 11, w: 600, align: "right", color: ph.r > 0.6 ? cssVar("--waste") : cssVar("--text-2") });

    // Atelier
    rr(c, 10, 88, 262, 122, 10, cssVar("--surface"), theme, 2.5);
    txt(c, "ATELIER", 22, 108, { size: 12, w: 700 });
    let running = true;
    rr(c, 20, 116, 104, 44, 6, cssVar("--surface-2"));
    if (push) {
      txt(c, "Prévision :", 72, 134, { size: 11, align: "center", color: cssVar("--text-2") });
      txt(c, "1 pièce / 2 min", 72, 150, { size: 11, w: 700, align: "center" });
    } else {
      const moving = current ? current.series.slice(Math.max(0, Math.floor(T) - CARD_TRAVEL + 1), Math.floor(T) + 1).filter((x) => x.emptied).length : 0;
      const inBox = Math.max(0, s.queue - moving);
      txt(c, "boîte kanban", 26, 128, { size: 10, color: cssVar("--text-2") });
      for (let k = 0; k < inBox; k++) kcard(c, 26 + k * 16, 133, 0.8);
      if (!inBox) txt(c, "vide", 72, 152, { size: 10, color: cssVar("--text-2"), align: "center" });
      running = s.job !== null;
    }
    rr(c, 134, 100, 128, 64, 8, running ? cssVar("--surface-2") : cssVar("--surface"), cssVar("--slate"), 2);
    c.save(); c.translate(156, 132); c.rotate(running ? T * 1.6 : 0); c.strokeStyle = cssVar("--slate"); c.lineWidth = 4; c.setLineDash([5, 4]);
    c.beginPath(); c.arc(0, 0, 12, 0, 7); c.stroke(); c.restore(); c.setLineDash([]);
    if (push) { txt(c, "produit", 214, 128, { size: 11, align: "center" }); txt(c, "sans arrêt", 214, 143, { size: 11, w: 700, align: "center", color: cssVar("--waste") }); }
    else if (running) bin(c, 198, 110, 32, 42, Math.min(1, (PROD - s.job + T % 1) / PROD), true);
    else { txt(c, "à l'arrêt", 214, 128, { size: 11, w: 700, align: "center", color: cssVar("--text-2") }); txt(c, "(pas de carte)", 214, 143, { size: 10, align: "center", color: cssVar("--text-2") }); }
    if (!push) { c.fillStyle = cssVar("--border"); c.fillRect(20, 172, 242, 6); if (running) { c.fillStyle = cssVar("--va"); c.fillRect(20, 172, 242 * Math.min(1, (PROD - s.job + T % 1) / PROD), 6); } }
    txt(c, push ? "fabrique sur prévision" : running ? "fabrique 1 conteneur (5 min)" : "attend une carte", 141, 198, { size: 11, align: "center", color: cssVar("--text-2") });

    // Liaison vers le rayon (verticale)
    const V0 = 212, V1 = 276;
    c.fillStyle = cssVar("--border"); c.fillRect(96, V0, 4, V1 - V0);
    if (push) {
      arrow(c, 130, V0 + 4, 130, V1 - 6, cssVar("--waste"), 5, 12);
      txt(c, "POUSSE", 144, 250, { size: 12, w: 800, color: cssVar("--waste") });
      if (current) for (let mm = Math.floor(T); mm > T - 2 && mm >= 0; mm--) {
        if (!current.series[mm]?.madeNow) continue;
        rr(c, 92, V0 + 2 + ((T - mm) / 2) * (V1 - V0 - 16), 12, 12, 2, cssVar("--va"));
      }
    } else {
      txt(c, `livraison (${TRANSPORT} min)`, 120, 250, { size: 10, color: cssVar("--text-2") });
      (s.transit || []).forEach((arr) => {
        const p = Math.max(0, Math.min(1, 1 - (arr - T) / TRANSPORT));
        bin(c, 84, V0 + 2 + p * (V1 - V0 - 34), 26, 30, 1, true);
      });
    }
    // Retour d'information (colonne de droite)
    if (push) {
      c.setLineDash([4, 5]); c.strokeStyle = cssVar("--text-2"); c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(290, 276); c.lineTo(290, 150); c.lineTo(274, 150); c.stroke(); c.setLineDash([]);
      txt(c, "✗", 290, 218, { size: 16, w: 700, align: "center", color: cssVar("--waste") });
      ["aucune", "info ne", "remonte", "du rayon"].forEach((l, k) => txt(c, l, 330, 170 + k * 14, { size: 10, align: "center", color: cssVar("--text-2") }));
    } else {
      c.setLineDash([7, 5]); c.strokeStyle = cssVar("--va"); c.lineWidth = 3;
      c.beginPath(); c.moveTo(290, 276); c.lineTo(290, 150); c.stroke();
      arrow(c, 290, 150, 276, 150, cssVar("--va"), 3, 10); c.setLineDash([]);
      ["la carte", "remonte :", "elle TIRE", "la prod."].forEach((l, k) => txt(c, l, 330, 170 + k * 14, { size: 10, w: 700, align: "center", color: cssVar("--va") }));
      if (current) for (let mm = Math.floor(T); mm > T - CARD_TRAVEL && mm >= 0; mm--) {
        if (!current.series[mm]?.emptied) continue;
        kcard(c, 283, 262 - ((T - mm) / CARD_TRAVEL) * 110, 0.95);
      }
    }

    // Rayon
    rr(c, 10, 280, 306, 146, 10, cssVar("--surface"), cssVar("--slate"), 2);
    txt(c, "RAYON (supermarché)", 22, 299, { size: 12, w: 700 });
    const full = Math.floor(s.stock / Q), part = s.stock % Q;
    for (let k = 0; k < 8; k++) {
      const x = 22 + (k % 4) * 38, y = 310 + Math.floor(k / 4) * 54, f = k < full ? 1 : k === full ? part / Q : 0;
      if (f > 0) bin(c, x, y, 30, 42, f, !push);
      else { c.setLineDash([3, 3]); rr(c, x, y, 30, 42, 4, null, cssVar("--border"), 1.2); c.setLineDash([]); }
    }
    const zone = s.stock === 0 ? "rupture" : s.stock <= best * Q ? "ok" : "over";
    const zColor = zone === "rupture" ? cssVar("--waste") : zone === "ok" ? cssVar("--va") : cssVar("--amber");
    txt(c, `${s.stock} pièce${s.stock > 1 ? "s" : ""}`, 240, 350, { size: 16, w: 700, align: "center", font: "JetBrains Mono", color: zColor });
    txt(c, zone === "rupture" ? "rupture" : zone === "ok" ? "juste ce qu'il faut" : "surstock", 240, 370, { size: 11, w: 600, align: "center", color: zColor });
    if (s.stock > 40) txt(c, `+${s.stock - 40} au sol !`, 240, 396, { size: 11, w: 700, align: "center", color: cssVar("--waste") });
    if (s.stock === 0) txt(c, "RAYON VIDE", 240, 396, { size: 12, w: 800, align: "center", color: cssVar("--waste") });
    // Jauge
    const GX = 326, GY = 284, GH = 140, py = (v) => GY + GH - (Math.min(v, 40) / 40) * GH;
    c.save(); c.beginPath(); c.roundRect(GX, GY, 16, GH, 8); c.clip();
    c.fillStyle = cssVar("--amber-soft"); c.fillRect(GX, GY, 16, py(best * Q) - GY);
    c.fillStyle = cssVar("--va-soft"); c.fillRect(GX, py(best * Q), 16, py(0) - py(best * Q));
    c.fillStyle = zColor; c.fillRect(GX + 4, py(s.stock), 8, GY + GH - py(s.stock)); c.restore();
    c.strokeStyle = cssVar("--va"); c.lineWidth = 2; c.beginPath(); c.moveTo(GX - 3, py(best * Q)); c.lineTo(GX + 19, py(best * Q)); c.stroke();

    // Clients
    rr(c, 10, 436, W - 20, 70, 10, cssVar("--surface"), cssVar("--border"), 1.5);
    txt(c, "CLIENTS", 22, 456, { size: 12, w: 700 });
    let evAge = 9, evType = 0;
    if (current) for (let mm = Math.floor(T); mm >= Math.max(0, Math.floor(T) - 2); mm--) if (current.series[mm]?.ev) { evType = current.series[mm].ev; evAge = T - mm; break; }
    const pc = evType === 2 ? cssVar("--waste") : evType === 1 ? cssVar("--va") : cssVar("--text-2");
    c.globalAlpha = evType ? Math.max(0.25, 1 - evAge / 2.5) : 0.25; c.fillStyle = pc;
    c.beginPath(); c.arc(42, 472, 8, 0, 7); c.fill(); c.beginPath(); c.roundRect(30, 483, 24, 18, [10, 10, 3, 3]); c.fill(); c.globalAlpha = 1;
    if (evType && evAge < 2.5) txt(c, evType === 1 ? "✓ servi" : "✗ rupture !", 64, 492, { size: 12, w: 700, color: pc });
    const upto = current ? current.series.slice(0, Math.floor(T) + 1) : [];
    const nS = upto.filter((x) => x.ev === 1).length, nL = upto.filter((x) => x.ev === 2).length;
    txt(c, `✓ ${nS} servis`, W - 20, 466, { size: 12, w: 600, align: "right", color: cssVar("--va") });
    txt(c, `✗ ${nL} perdus`, W - 20, 492, { size: 12, w: 600, align: "right", color: nL ? cssVar("--waste") : cssVar("--text-2") });
  }

  /* ---------- graphique ---------- */
  function chart() {
    const pad = { l: 40, r: 12, t: 22, b: 24 }, w = CW - pad.l - pad.r, h = CH - pad.t - pad.b, ymax = 40;
    const X = (i) => pad.l + (i / DAY) * w, Y = (v) => pad.t + h - (Math.min(v, ymax) / ymax) * h;
    ctx.clearRect(0, 0, CW, CH);
    ctx.fillStyle = cssVar("--amber-soft"); ctx.fillRect(pad.l, pad.t, w, Y(best * Q) - pad.t);
    ctx.fillStyle = cssVar("--va-soft"); ctx.fillRect(pad.l, Y(best * Q), w, Y(0) - Y(best * Q));
    ctx.font = "11px Inter, sans-serif";
    let x0 = 0;
    PHASES.forEach((p, i) => {
      if (i) { ctx.strokeStyle = cssVar("--text-2"); ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(X(x0), pad.t); ctx.lineTo(X(x0), pad.t + h); ctx.stroke(); ctx.setLineDash([]); }
      ctx.fillStyle = cssVar("--text-2"); ctx.textAlign = "left"; ctx.fillText(p.l, X(x0) + 6, pad.t - 7);
      x0 = p.to;
    });
    ctx.strokeStyle = cssVar("--border"); ctx.lineWidth = 1;
    for (let v = 0; v <= ymax; v += 10) {
      ctx.beginPath(); ctx.moveTo(pad.l, Y(v)); ctx.lineTo(pad.l + w, Y(v)); ctx.stroke();
      ctx.fillStyle = cssVar("--text-2"); ctx.textAlign = "right"; ctx.fillText(String(v), pad.l - 6, Y(v) + 4);
    }
    ctx.textAlign = "center";
    for (let hh = 0; hh <= 8; hh += 2) { ctx.textAlign = hh === 8 ? "right" : "center"; ctx.fillText(`${hh} h`, X(hh * 60) + (hh === 8 ? 4 : 0), CH - 6); }
    ctx.textAlign = "center";
    const line = (run, n, alpha) => {
      const col = run.mode === "push" ? cssVar("--waste") : cssVar("--va");
      ctx.globalAlpha = alpha; ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.beginPath();
      run.series.slice(0, n).forEach((s, i) => (i ? ctx.lineTo(X(i), Y(s.stock)) : ctx.moveTo(X(i), Y(s.stock))));
      ctx.stroke();
      ctx.fillStyle = cssVar("--waste");
      run.series.slice(0, n).forEach((s, i) => { if (s.ev === 2) ctx.fillRect(X(i) - 1, pad.t + h - 7, 2.5, 7); });
      ctx.globalAlpha = 1;
    };
    Object.values(results).forEach((r) => { if (r !== current) line(r, DAY, 0.22); });
    if (current) {
      line(current, Math.floor(T) + 1, 1);
      const i = Math.min(DAY - 1, Math.floor(T));
      ctx.strokeStyle = cssVar("--heading"); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X(i), pad.t); ctx.lineTo(X(i), pad.t + h); ctx.stroke();
    }
  }

  /* ---------- tableau comparatif ---------- */
  const keyOf = (m, c) => (m === "push" ? "push" : `pull-${c}`);
  function table() {
    const rows = [["push", "Poussé (prévision)"], ...Array.from({ length: MAX_CARDS }, (_, k) => [`pull-${k + 1}`, `Tiré · ${k + 1} carte${k ? "s" : ""}`])];
    const curKey = current ? keyOf(current.mode, current.cards) : keyOf(mode, cards);
    const bar = (v, max, color) => `<span class="kb-bar"><i style="width:${Math.min(100, (v / max) * 100)}%;background:${color}"></i></span>`;
    root.querySelector("[data-rows]").innerHTML = rows.map(([k, label]) => {
      const r = results[k], c = k === "push" ? 0 : +k.split("-")[1];
      const sel = k === curKey ? ' class="kb-cur"' : "";
      if (!r || r.partial) return `<tr${sel}><td>${label}</td><td colspan="4" class="muted">${r ? "journée en cours…" : "à tester"}</td></tr>`;
      let v;
      if (k === "push") v = `<span class="chip waste">Ruptures puis surproduction</span>`;
      else if (r.lost) v = `<span class="chip waste">Ruptures</span>`;
      else if (c > best) v = `<span class="chip amber">Stock inutile</span>`;
      else v = `<span class="chip va">✓ Juste nécessaire</span>`;
      const lostC = r.lost ? "var(--waste)" : "var(--va)";
      const avgC = r.avg <= best * Q ? "var(--va)" : "var(--amber)";
      return `<tr${sel}><td>${label}</td>
        <td><span class="mono" style="color:${lostC};font-weight:700">${r.lost}</span>${bar(r.lost, 120, lostC)}</td>
        <td><span class="mono">${fmt(r.avg, 1)}</span>${bar(r.avg, 40, avgC)}</td>
        <td><span class="mono">${r.end}</span></td><td>${v}</td></tr>`;
    }).join("");
    const f = root.querySelector("[data-foot]");
    const bestR = results[`pull-${best}`];
    if (results.push && !results.push.partial && bestR && !bestR.partial) {
      f.innerHTML = `<strong>Avec ces clients, ${best} cartes suffisent</strong> : aucune rupture, stock moyen ${fmt(bestR.avg, 1)} pièces.
        En poussé, la prévision se trompe dans les deux sens : <strong>${results.push.lost} clients perdus</strong> pendant la demande forte, puis
        <strong>${results.push.end} pièces en trop</strong> le soir (surproduction). Moins de cartes : ruptures ; plus de cartes : du stock qui ne sert à rien.`;
    } else if (results.push && !results.push.partial && !Object.keys(results).some((k) => k.startsWith("pull"))) {
      f.innerHTML = `En poussé, le rayon se vide quand la demande monte, puis déborde quand elle baisse. Essaie maintenant le <strong>flux tiré</strong>.`;
    } else if (Object.keys(results).some((k) => k.startsWith("pull"))) {
      f.innerHTML = `Cherche le <strong>plus petit nombre de cartes sans aucun client perdu</strong> : c'est le stock juste nécessaire (zone verte).`;
    }
  }

  /* ---------- pilotage ---------- */
  function syncChoice() {
    root.querySelectorAll(".flow-opt").forEach((o) => { const on = o.dataset.mode === mode; o.classList.toggle("on", on); o.setAttribute("aria-checked", on); });
    root.querySelector("[data-cards]").textContent = `${cards} carte${cards > 1 ? "s" : ""}`;
    root.querySelector('[data-c="-1"]').disabled = cards <= 1;
    root.querySelector('[data-c="1"]').disabled = cards >= MAX_CARDS;
  }
  function setButtons() {
    root.querySelector("[data-pause]").disabled = !current || T >= DAY;
    root.querySelector("[data-end]").disabled = !current || T >= DAY;
    root.querySelector("[data-pause]").textContent = playing ? "❚❚ Pause" : "▶ Reprendre";
    root.querySelector("[data-run]").textContent = current && T < DAY ? "↺ Recommencer la journée" : "▶ Lancer la journée";
  }
  function render() { layout(); tall ? sceneTall() : scene(); chart(); }
  function finish() {
    T = DAY; playing = false; cancelAnimationFrame(anim);
    current.partial = false; render(); table(); setButtons();
  }
  function frame(ts) {
    if (!playing || !root.isConnected) return;
    if (!visible) { last = ts; anim = requestAnimationFrame(frame); return; }
    const dt = Math.max(0, Math.min(0.1, (ts - last) / 1000)); last = Math.max(last, ts);
    if (visible) T = Math.min(DAY, T + dt * SPEEDS[speed]);
    render();
    if (T >= DAY) return finish();
    anim = requestAnimationFrame(frame);
  }
  function play() { playing = true; last = performance.now(); anim = requestAnimationFrame(frame); setButtons(); }
  function start() {
    cancelAnimationFrame(anim);
    current = simulateKanban({ mode, cards, seed });
    current.mode = mode; current.cards = cards; current.partial = true;
    results[keyOf(mode, cards)] = current;
    T = 0; table();
    if (reducedMotion()) return finish();
    play();
  }
  function choose(newMode, newCards = cards) {
    if (current && T < DAY) { cancelAnimationFrame(anim); playing = false; if (current.partial) delete results[keyOf(current.mode, current.cards)]; }
    mode = newMode; cards = newCards; current = null; T = 0;
    syncChoice(); render(); table(); setButtons();
  }

  root.querySelectorAll(".flow-opt").forEach((o) => {
    o.addEventListener("click", (e) => { if (!e.target.closest("[data-c]")) choose(o.dataset.mode); });
    o.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); choose(o.dataset.mode); } });
  });
  root.querySelectorAll("[data-c]").forEach((b) => b.addEventListener("click", () => choose("pull", Math.max(1, Math.min(MAX_CARDS, cards + +b.dataset.c)))));
  root.querySelector("[data-run]").addEventListener("click", start);
  root.querySelector("[data-pause]").addEventListener("click", () => { if (playing) { playing = false; cancelAnimationFrame(anim); setButtons(); } else play(); });
  root.querySelector("[data-end]").addEventListener("click", finish);
  root.querySelectorAll("[data-speed] button").forEach((b) => b.addEventListener("click", () => {
    speed = b.dataset.v; root.querySelectorAll("[data-speed] button").forEach((x) => x.setAttribute("aria-pressed", x === b));
  }));
  root.querySelector("[data-seed]").addEventListener("click", () => {
    seed = Math.floor(Math.random() * 1e6); best = bestCards(seed); results = {}; choose(mode);
    root.querySelector("[data-foot]").textContent = "Nouveaux clients : le tableau repart de zéro.";
  });
  whenVisible(root, () => (visible = true), () => (visible = false));
  window.addEventListener("resize", () => { if (!playing && root.isConnected) render(); });
  syncChoice(); render(); table(); setButtons();
}

/* =====================================================================
   3. Le lac et les rochers : le stock cache les problèmes
   ===================================================================== */
const ROCKS = [
  { x: 70, h: 150, w: 70, l: "Problème qualité" },
  { x: 160, h: 95, w: 60, l: "Problème de formation" },
  { x: 250, h: 175, w: 74, l: "Grandes tailles de lots" },
  { x: 345, h: 120, w: 64, l: "Mauvais ordonnancement" },
  { x: 440, h: 200, w: 80, l: "Arrêts machines" },
  { x: 535, h: 110, w: 62, l: "Problème de communication" },
  { x: 625, h: 160, w: 70, l: "Problème fournisseur" },
  { x: 710, h: 85, w: 56, l: "Outils de mauvaise qualité" },
];

export function mountLake(root) {
  const W = 780, H = 360, BED = 330, AUTO_RATE = 5; // baisse automatique : 5 % de stock par seconde
  let level = 100; // % de stock
  const treated = new Set();
  let bx = 40, dir = 1, blocked = null, anim = null, visible = false, auto = false, lastTs = 0, drawnLevel = -1;
  const NUM = ["①", "②", "③", "④", "⑤", "⑥", "⑦", "⑧"];

  root.innerHTML = `
    <div class="lab-head"><span class="tag">Labo</span><h3>Quand le stock cache les problèmes</h3></div>
    <p class="muted">Le bateau, c'est le flux de l'entreprise ; l'eau, c'est le stock ; les rochers, ce sont les problèmes.
    Baisse le niveau de stock : les rochers apparaissent. <strong>Traite chaque problème visible</strong> (touche le rocher ou son étiquette), sinon le bateau s'échoue.</p>
    <div class="lab-controls">
      <button class="btn btn-primary" data-auto>▼ Baisser le stock automatiquement</button>
      <label style="flex:1 1 260px">Niveau de stock : <strong class="mono" data-lv></strong>
        <input type="range" min="0" max="100" step="1" value="100" data-level style="flex:1"></label>
      <button class="btn btn-ghost btn-sm" data-reset>Réinitialiser</button>
    </div>
    <p class="lake-status" data-status aria-live="polite"></p>
    <div class="lake canvas-box"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Un bateau sur un lac dont le fond est couvert de rochers"></svg></div>
    <div class="lake-chips" data-chips></div>
    <div class="cost-gauge">
      <div class="cg-head"><span>Coût du stock immobilisé</span><strong class="mono" data-cost></strong></div>
      <div class="cg-bar"><i data-cg></i></div>
      <div class="cg-scale"><span>0 k€</span><span>stock maîtrisé</span><span>120 k€</span></div>
    </div>
    <div class="metrics">
      <div class="metric"><div class="k">Problèmes visibles</div><div class="v" data-m="vis"></div></div>
      <div class="metric"><div class="k">Problèmes traités</div><div class="v" data-m="tr"></div></div>
      <div class="metric"><div class="k">État du flux</div><div class="v" data-m="flow" style="font-size:1rem"></div></div>
    </div>
    <p class="lab-foot" data-foot></p>`;
  const svg = root.querySelector("svg");
  const slider = root.querySelector("[data-level]");
  const autoBtn = root.querySelector("[data-auto]");
  const waterY = () => 40 + (1 - level / 100) * (BED - 60);
  const rockTop = (r) => BED - (treated.has(r) ? 14 : r.h);
  const visibleRocks = () => ROCKS.filter((r) => rockTop(r) < waterY() && !treated.has(r));

  function treat(r) {
    treated.add(r);
    if (blocked === r) blocked = null;
    render();
  }

  function status() {
    const st = root.querySelector("[data-status]");
    if (blocked) st.innerHTML = `<span class="ko-cell">⛔ Flux arrêté par « ${esc(blocked.l)} ».</span> ${auto ? "La baisse est en pause : traite ce problème pour qu'elle reprenne." : "Traite ce problème pour relancer le flux."}`;
    else if (auto && level > 0) st.innerHTML = `<span class="mono">▼</span> Le stock baisse… Les rochers qui apparaissent sont des problèmes à traiter.`;
    else if (level <= 0 && treated.size === ROCKS.length) st.innerHTML = `<span class="ok-cell">✓ Stock à zéro et tous les problèmes traités : le flux passe.</span>`;
    else st.textContent = "";
    autoBtn.textContent = auto ? "⏸ Arrêter la baisse" : level <= 0 ? "Stock au minimum" : "▼ Baisser le stock automatiquement";
    autoBtn.disabled = !auto && level <= 0;
  }

  function render() {
    const wy = waterY(), wide = root.clientWidth >= 640;
    drawnLevel = level;
    let s = `<defs><linearGradient id="lk-w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5DADE2" stop-opacity=".75"/><stop offset="1" stop-color="#2E86C1" stop-opacity=".9"/></linearGradient></defs>
      <rect x="0" y="0" width="${W}" height="${H}" fill="var(--surface-2)"/>
      <text x="${W / 2}" y="22" text-anchor="middle" font-size="${wide ? 13 : 20}" fill="var(--text-2)" font-family="Poppins" font-weight="600">Entreprise, atelier, usine…</text>`;
    ROCKS.forEach((r, i) => {
      const top = rockTop(r), out = top < wy, t = treated.has(r);
      s += `<g class="rock ${out && !t ? "out" : ""}" data-r="${i}" ${out && !t ? 'role="button" tabindex="0"' : ""} aria-label="${esc(r.l)}">
        <path d="M${r.x - r.w / 2} ${BED} L${r.x - r.w / 3} ${top + 18} Q${r.x - 6} ${top - 4} ${r.x + 8} ${top + 4} L${r.x + r.w / 3} ${top + 26} L${r.x + r.w / 2} ${BED} Z"
          fill="${t ? "var(--va)" : out ? "#8D7B68" : "#6B5B4B"}" stroke="${out && !t ? "var(--amber)" : "none"}" stroke-width="3"/>
      </g>`;
    });
    const fill = level >= 65 ? "#2E86C1" : level >= 30 ? "#3A93CF" : "#5DADE2";
    s += `<rect x="0" y="${wy}" width="${W}" height="${BED - wy}" fill="url(#lk-w)" pointer-events="none"/>
      <path d="M0 ${wy} ${Array.from({ length: 27 }, (_, k) => `Q${k * 30 + 15} ${wy - 4} ${k * 30 + 30} ${wy}`).join(" ")}" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2" pointer-events="none"/>
      <rect x="0" y="${BED}" width="${W}" height="${H - BED}" fill="#5B4636"/>`;
    ROCKS.forEach((r, i) => {
      const top = rockTop(r), out = top < wy;
      if (out && !treated.has(r)) {
        if (wide) {
          const lx = Math.min(Math.max(r.x, 70), W - 70), ly = top - 10 - (i % 2) * 18;
          s += `<g pointer-events="none"><rect x="${lx - 70}" y="${ly - 13}" width="140" height="19" rx="9" fill="var(--surface)" stroke="var(--amber)"/>
            <text x="${lx}" y="${ly + 1}" text-anchor="middle" font-size="10.5" font-weight="600" fill="var(--heading)">${NUM[i]} ${esc(r.l)}</text></g>`;
        } else {
          s += `<g pointer-events="none"><circle cx="${r.x}" cy="${top - 4}" r="19" fill="var(--amber)" stroke="#fff" stroke-width="3"/>
            <text x="${r.x}" y="${top + 4}" text-anchor="middle" font-size="22" font-weight="800" fill="#2F2A1A">${i + 1}</text></g>`;
        }
      } else if (treated.has(r) && out) {
        s += `<text x="${r.x}" y="${top - 6}" text-anchor="middle" font-size="${wide ? 14 : 24}" fill="var(--va)" pointer-events="none">✓</text>`;
      }
    });
    s += `<g data-boat transform="translate(${bx} ${wy})" pointer-events="none">
        <g transform="scale(${wide ? 1 : 1.5})"><path d="M-30 -6 L30 -6 L20 10 L-20 10 Z" fill="${blocked ? "var(--waste)" : "var(--slate)"}"/>
        <path d="M-2 -6 V-46 L24 -12 Z" fill="var(--surface)" stroke="var(--slate)" stroke-width="2"/>
        <text x="0" y="6" text-anchor="middle" font-size="9" fill="#fff" font-weight="700">FLUX</text></g></g>`;
    svg.innerHTML = s;
    svg.querySelectorAll(".rock.out").forEach((g) => {
      const act = () => treat(ROCKS[+g.dataset.r]);
      g.addEventListener("click", act);
      g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); act(); } });
      g.style.cursor = "pointer";
    });
    const vis = visibleRocks();
    root.querySelector("[data-chips]").innerHTML = vis.length
      ? `<span class="muted" style="font-size:.85rem">À traiter :</span>` + vis.map((r) => `<button class="btn btn-sm lake-chip" data-treat="${ROCKS.indexOf(r)}">${ROCKS.indexOf(r) + 1}. ${esc(r.l)} <span aria-hidden="true">→ traiter</span></button>`).join("")
      : `<span class="muted" style="font-size:.85rem">${treated.size ? `${treated.size} problème(s) traité(s).` : "Aucun problème visible pour l'instant."}</span>`;
    root.querySelectorAll("[data-treat]").forEach((b) => b.addEventListener("click", () => treat(ROCKS[+b.dataset.treat])));
    root.querySelector("[data-lv]").textContent = `${Math.round(level)} %`;
    slider.value = Math.round(level);
    root.querySelector('[data-m="vis"]').innerHTML = `${vis.length} <small>/ ${ROCKS.length}</small>`;
    root.querySelector('[data-m="tr"]').innerHTML = `${treated.size} <small>/ ${ROCKS.length}</small>`;
    const cost = level * 1.2, cc = level >= 65 ? "var(--waste)" : level >= 30 ? "var(--amber)" : "var(--va)";
    root.querySelector("[data-cost]").innerHTML = `<span style="color:${cc}">${fmt(cost, 0)} k€</span>`;
    const cg = root.querySelector("[data-cg]"); cg.style.width = `${level}%`; cg.style.background = cc;
    root.querySelector('[data-m="flow"]').innerHTML = blocked ? `<span class="ko-cell">Échoué : ${esc(blocked.l)}</span>` : `<span class="ok-cell">Il avance</span>`;
    const foot = root.querySelector("[data-foot]");
    foot.innerHTML = level >= 95 ? "Stock élevé : tout semble aller bien… mais les problèmes sont seulement cachés, et le stock coûte cher."
      : treated.size === ROCKS.length ? "<strong>Bravo :</strong> tous les problèmes sont traités ; le flux passe avec très peu de stock. C'est l'esprit du juste-à-temps."
      : "Stock réduit : les problèmes apparaissent. Le juste-à-temps baisse le stock <strong>pour les rendre visibles et les traiter</strong>, pas pour faire échouer le bateau.";
    status();
  }

  function collide() {
    const wy = waterY();
    return ROCKS.find((r) => !treated.has(r) && rockTop(r) < wy && Math.abs(bx - r.x) < r.w / 2 + 22); // seuls les rochers visibles (donc traitables) bloquent
  }
  function tick(ts) {
    if (!visible || !root.isConnected) return;
    const dt = lastTs ? Math.max(0, Math.min(0.1, (ts - lastTs) / 1000)) : 0; lastTs = ts;
    if (auto && !blocked) {
      level = Math.max(0, level - AUTO_RATE * dt);
      if (level <= 0) auto = false;
      if (Math.abs(level - drawnLevel) >= 0.5 || level <= 0) render();
    }
    if (!blocked) {
      bx += dir * 84 * dt;
      if (bx > W - 40) dir = -1;
      if (bx < 40) dir = 1;
      const c = collide();
      if (c) { blocked = c; render(); }
      else { const boat = svg.querySelector("[data-boat]"); if (boat) boat.setAttribute("transform", `translate(${bx} ${waterY() + Math.sin(bx / 14) * 1.5})`); }
    }
    anim = requestAnimationFrame(tick);
  }
  slider.addEventListener("input", (e) => {
    auto = false;
    level = +e.target.value;
    if (blocked && !collide()) blocked = null;
    render();
  });
  autoBtn.addEventListener("click", () => {
    auto = !auto;
    if (auto && reducedMotion()) { // sans animation : on descend directement jusqu'au prochain rocher
      while (level > 0 && !visibleRocks().length) level = Math.max(0, level - 1);
      auto = false;
    }
    render();
  });
  root.querySelector("[data-reset]").addEventListener("click", () => {
    level = 100; treated.clear(); blocked = null; auto = false; render();
  });
  render();
  whenVisible(root, () => { visible = true; lastTs = 0; if (!reducedMotion()) { cancelAnimationFrame(anim); anim = requestAnimationFrame(tick); } }, () => { visible = false; cancelAnimationFrame(anim); });
  window.addEventListener("resize", () => { if (root.isConnected) render(); });
}

/* =====================================================================
   4. Heijunka : gros lots ou production lissée
   ===================================================================== */
const MIX = { A: { t: 4, c: "var(--va)" }, B: { t: 6, c: "var(--slate)" }, C: { t: 2, c: "var(--amber)" } };
const SEQS = {
  lots: { l: "Gros lots", s: "AAAABBBBCCCC" },
  moyens: { l: "Lots moyens", s: "AABBCCAABBCC" },
  lisse: { l: "Lissé (heijunka)", s: "ABCABCABCABC" },
};
const DEMAND = "ABCABCABCABC"; // le client consomme en alternance

export function heijunkaStats(seq) {
  // Stock initial nécessaire pour ne jamais faire attendre le client, et stock maximal.
  const types = ["A", "B", "C"];
  let init = 0, maxStock = 0;
  types.forEach((p) => {
    let bal = 0, min = 0;
    for (let i = 0; i < seq.length; i++) {
      if (seq[i] === p) bal++;
      if (DEMAND[i] === p) bal--;
      min = Math.min(min, bal);
    }
    init += -min;
  });
  // stock total maximal en tenant compte du stock initial
  const st = { A: 0, B: 0, C: 0 };
  types.forEach((p) => {
    let bal = 0, min = 0;
    for (let i = 0; i < seq.length; i++) { if (seq[i] === p) bal++; if (DEMAND[i] === p) bal--; min = Math.min(min, bal); }
    st[p] = -min;
  });
  for (let i = 0; i < seq.length; i++) {
    st[seq[i]]++;
    st[DEMAND[i]]--;
    maxStock = Math.max(maxStock, st.A + st.B + st.C);
  }
  // charge du poste aval par heure (3 créneaux par heure)
  const load = [0, 1, 2, 3].map((h) => [...seq.slice(h * 3, h * 3 + 3)].reduce((a, p) => a + MIX[p].t, 0));
  return { init, maxStock, load, spread: Math.max(...load) - Math.min(...load) };
}

export function mountHeijunka(root) {
  let key = "lots", pos = -1, timer = null;
  root.innerHTML = `
    <div class="lab-head"><span class="tag">Labo</span><h3>Heijunka : produire par lots ou en alternance ?</h3></div>
    <p class="muted">Sur une demi-journée, l'atelier fabrique 4 A, 4 B et 4 C (12 créneaux). Le client, lui, consomme en alternance : A, B, C, A, B, C…
    Au poste suivant, un A demande 4 min, un B 6 min, un C 2 min. Capacité : <strong>12 min de travail par heure</strong>.</p>
    <div class="lab-controls">
      <div class="seg" role="group" aria-label="Séquence de production">
        ${Object.entries(SEQS).map(([k, v]) => `<button data-seq="${k}" aria-pressed="${k === key}">${v.l}</button>`).join("")}
      </div>
      <button class="btn btn-primary btn-sm" data-play>▶ Dérouler</button>
    </div>
    <div class="grid grid-2" style="gap:20px;align-items:start">
      <div>
        <div class="eyebrow" style="margin-bottom:6px">Production</div>
        <div class="seq" data-prod></div>
        <div class="eyebrow" style="margin:12px 0 6px">Demande du client</div>
        <div class="seq" data-dem></div>
        <div class="eyebrow" style="margin:16px 0 6px">Boîte heijunka (cartes par créneau horaire)</div>
        <div class="hj-box" data-box></div>
      </div>
      <div>
        <div class="eyebrow" style="margin-bottom:6px">Charge du poste aval par heure</div>
        <svg viewBox="0 0 320 218" data-load role="img" aria-label="Charge par heure"></svg>
      </div>
    </div>
    <div class="metrics">
      <div class="metric"><div class="k">Stock d'avance nécessaire</div><div class="v" data-m="init"></div></div>
      <div class="metric"><div class="k">Stock maximal</div><div class="v" data-m="max"></div></div>
      <div class="metric"><div class="k">Écart de charge</div><div class="v" data-m="spread"></div></div>
    </div>
    <p class="lab-foot" data-foot></p>`;

  function draw() {
    const seq = SEQS[key].s, st = heijunkaStats(seq);
    const cell = (p, i) => `<span style="background:${MIX[p].c}" class="${i === pos ? "now" : ""}">${p}</span>`;
    root.querySelector("[data-prod]").innerHTML = [...seq].map(cell).join("");
    root.querySelector("[data-dem]").innerHTML = [...DEMAND].map(cell).join("");
    root.querySelector("[data-box]").innerHTML = [0, 1, 2, 3].map((h) => `<div class="hj-slot"><small class="mono">${8 + h} h</small>
      ${[...seq.slice(h * 3, h * 3 + 3)].map((p) => `<span class="hj-card" style="border-color:${MIX[p].c}"><b style="background:${MIX[p].c}"></b>${p}</span>`).join("")}</div>`).join("");
    const max = 20, bh = 150;
    let s = "";
    st.load.forEach((v, i) => {
      const h = (v / max) * bh, x = 46 + i * 66;
      s += `<rect x="${x}" y="${170 - h}" width="44" height="${h}" rx="5" fill="${v > 12 ? "var(--waste)" : v < 12 ? "var(--nvne)" : "var(--va)"}"/>
        <text x="${x + 22}" y="${164 - h}" text-anchor="middle" font-size="12" font-family="JetBrains Mono" fill="var(--heading)">${v}</text>
        <text x="${x + 22}" y="188" text-anchor="middle" font-size="11" fill="var(--text-2)">${8 + i} h</text>`;
    });
    const cy = 170 - (12 / max) * bh;
    s += `<line x1="30" y1="${cy}" x2="310" y2="${cy}" stroke="var(--amber)" stroke-width="2.5" stroke-dasharray="6 4"/>
      <line x1="100" y1="207" x2="124" y2="207" stroke="var(--amber)" stroke-width="2.5" stroke-dasharray="6 4"/><text x="130" y="211" font-size="11" fill="var(--text-2)">capacité : 12 min/h</text>
      <line x1="30" y1="170" x2="310" y2="170" stroke="var(--border)" stroke-width="2"/>`;
    root.querySelector("[data-load]").innerHTML = s;
    root.querySelector('[data-m="init"]').innerHTML = `${st.init} <small>pièces</small>`;
    root.querySelector('[data-m="max"]').innerHTML = `${st.maxStock} <small>pièces</small>`;
    root.querySelector('[data-m="spread"]').innerHTML = `${st.spread} <small>min/h</small>`;
    root.querySelector("[data-foot]").innerHTML = key === "lisse"
      ? "<strong>Lissé :</strong> même quantité produite, mais une charge régulière (pas de surcharge, pas de creux) et presque pas de stock d'avance : on produit ce que le client demande, au rythme où il le demande."
      : `<strong>${SEQS[key].l} :</strong> pics de charge au-dessus de la capacité (<strong>muri</strong>), creux en dessous (<strong>mura</strong>), et du stock d'avance pour servir les clients qui attendent un produit pas encore fabriqué.`;
  }
  root.querySelectorAll("[data-seq]").forEach((b) => b.addEventListener("click", () => {
    key = b.dataset.seq; pos = -1; clearInterval(timer);
    root.querySelectorAll("[data-seq]").forEach((x) => x.setAttribute("aria-pressed", x === b));
    draw();
  }));
  root.querySelector("[data-play]").addEventListener("click", () => {
    clearInterval(timer); pos = 0; draw();
    timer = setInterval(() => { pos++; if (pos >= 12) { clearInterval(timer); pos = -1; } draw(); }, reducedMotion() ? 0 : 450);
  });
  draw();
}
