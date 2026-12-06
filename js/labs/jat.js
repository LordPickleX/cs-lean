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
const TASKS = [
  { n: "Prendre le châssis dans le bac", d: 6, t: "NVNE", s: 0 },
  { n: "Visser le support", d: 18, t: "VA", s: 0 },
  { n: "Aller chercher des vis au magasin", d: 12, t: "NVA", s: 0 },
  { n: "Percer les fixations", d: 20, t: "VA", s: 0 },
  { n: "Monter le moteur", d: 30, t: "VA", s: 1 },
  { n: "Attendre le cariste", d: 15, t: "NVA", s: 1 },
  { n: "Câbler le moteur", d: 22, t: "VA", s: 1 },
  { n: "Contrôle visuel", d: 8, t: "NVNE", s: 1 },
  { n: "Assembler le capot", d: 20, t: "VA", s: 2 },
  { n: "Retoucher un défaut de peinture", d: 10, t: "NVA", s: 2 },
  { n: "Étiqueter (réglementaire)", d: 6, t: "NVNE", s: 2 },
  { n: "Test fonctionnel", d: 14, t: "NVNE", s: 3 },
  { n: "Emballer le produit", d: 12, t: "VA", s: 3 },
  { n: "Chercher un carton vide", d: 9, t: "NVA", s: 3 },
];
const TYPE_COLOR = { VA: "var(--va)", NVNE: "var(--nvne)", NVA: "var(--waste)" };

export function mountYamazumi(root) {
  const AVAIL = 7 * 3600; // 7 h de production disponible par jour
  let demand = 420;
  let tasks = TASKS.map((t, i) => ({ ...t, id: i, removed: false }));
  let stations = 4;

  root.innerHTML = `
    <div class="lab-head"><span class="tag">Labo</span><h3>Yamazumi : tenir le takt time</h3></div>
    <p class="muted">Une ligne de 4 postes assemble un petit moteur. Chaque barre empile les tâches d'un poste :
    <strong>VA</strong>, <strong>NVNE</strong> et <strong>NVA</strong>. Objectif : que chaque poste passe sous la ligne du takt.
    Supprime d'abord le gaspillage, puis rééquilibre en déplaçant des tâches.</p>
    <div class="lab-controls">
      <label style="flex:1 1 260px">Demande client : <strong class="mono" data-dem></strong>
        <input type="range" min="300" max="600" step="10" value="${demand}" data-k="demand" style="flex:1"></label>
      <div class="seg" role="group" aria-label="Nombre de postes" data-k="st">
        ${[3, 4].map((n) => `<button data-v="${n}" aria-pressed="${n === stations}">${n} postes</button>`).join("")}
      </div>
      <button class="btn btn-ghost btn-sm" data-reset>Réinitialiser</button>
    </div>
    <div class="grid grid-2" style="align-items:start;gap:20px">
      <div class="yama-chart"><svg viewBox="0 0 420 300" role="img" aria-label="Diagramme Yamazumi" data-chart></svg>
        <div class="legend" style="justify-content:center"><span><i style="background:var(--va)"></i>VA</span><span><i style="background:var(--nvne)"></i>NVNE</span><span><i style="background:var(--waste)"></i>NVA</span><span><i style="background:var(--amber)"></i>Takt time</span></div>
      </div>
      <div class="task-list" data-tasks></div>
    </div>
    <div class="metrics">
      <div class="metric"><div class="k">Takt time</div><div class="v" data-m="takt"></div></div>
      <div class="metric"><div class="k">Poste goulot</div><div class="v" data-m="max"></div></div>
      <div class="metric"><div class="k">Postes théoriques</div><div class="v" data-m="nth"></div></div>
      <div class="metric"><div class="k">Équilibrage</div><div class="v" data-m="bal"></div></div>
    </div>
    <div class="callout" data-verdict style="margin-top:14px"><p></p></div>`;

  const svg = root.querySelector("[data-chart]");
  const list = root.querySelector("[data-tasks]");
  const verdict = root.querySelector("[data-verdict] p");

  function loads() {
    const L = Array.from({ length: stations }, () => []);
    tasks.forEach((t) => !t.removed && L[Math.min(t.s, stations - 1)].push(t));
    return L;
  }

  function draw() {
    const takt = AVAIL / demand;
    root.querySelector("[data-dem]").textContent = `${demand} unités / jour`;
    const L = loads();
    const sums = L.map((l) => l.reduce((a, t) => a + t.d, 0));
    const total = sums.reduce((a, b) => a + b, 0);
    const max = Math.max(...sums);
    const bott = sums.indexOf(max);
    const scale = 230 / 100; // 100 s = 230 px
    const x0 = 50, bw = stations === 4 ? 62 : 82, gap = stations === 4 ? 30 : 40;
    let s = `<line x1="${x0 - 6}" y1="260" x2="410" y2="260" stroke="var(--border)" stroke-width="2"/>`;
    for (let v = 0; v <= 100; v += 20) s += `<text x="${x0 - 10}" y="${264 - v * scale}" text-anchor="end" font-size="11" fill="var(--text-2)" font-family="JetBrains Mono">${v}</text>
      <line x1="${x0 - 4}" y1="${260 - v * scale}" x2="410" y2="${260 - v * scale}" stroke="var(--border)" stroke-dasharray="2 4" opacity=".6"/>`;
    s += `<text x="12" y="140" font-size="11" fill="var(--text-2)" transform="rotate(-90 12 140)" text-anchor="middle">secondes par pièce</text>`;
    L.forEach((l, i) => {
      let y = 260;
      const x = x0 + 14 + i * (bw + gap);
      l.forEach((t) => {
        const h = t.d * scale;
        y -= h;
        s += `<rect x="${x}" y="${y}" width="${bw}" height="${h - 1}" rx="3" fill="${TYPE_COLOR[t.t]}"><title>${esc(t.n)} : ${t.d} s (${t.t})</title></rect>`;
        if (h > 14) s += `<text x="${x + bw / 2}" y="${y + h / 2 + 4}" text-anchor="middle" font-size="10" fill="#fff" font-family="JetBrains Mono">${t.d}</text>`;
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

    list.innerHTML = tasks.map((t) => `
      <div class="task ${t.t === "NVA" ? "nva" : ""} ${t.removed ? "removed" : ""}">
        <span class="chip ${t.t === "VA" ? "va" : t.t === "NVA" ? "waste" : "nvne"}">${t.t}</span>
        <span class="name">${esc(t.n)}</span><span class="dur">${t.d} s</span>
        ${t.removed ? `<button class="btn btn-ghost btn-sm" data-restore="${t.id}">Rétablir</button>` : `
        <div class="seg" role="group" aria-label="Poste de la tâche">${Array.from({ length: stations }, (_, k) => `<button data-move="${t.id}" data-s="${k}" aria-pressed="${Math.min(t.s, stations - 1) === k}">P${k + 1}</button>`).join("")}</div>
        <button class="btn btn-ghost btn-sm" data-del="${t.id}" title="Supprimer la tâche">✕</button>`}
      </div>`).join("");

    const nth = total / takt;
    root.querySelector('[data-m="takt"]').innerHTML = `${fmt(takt, 1)} <small>s</small>`;
    root.querySelector('[data-m="max"]').innerHTML = `${max} <small>s (P${bott + 1})</small>`;
    root.querySelector('[data-m="nth"]').innerHTML = `${fmt(nth, 2)} <small>→ ${Math.ceil(nth - 1e-9)}</small>`;
    root.querySelector('[data-m="bal"]').innerHTML = `${fmt((total / (stations * max)) * 100, 0)} <small>%</small>`;

    const vaRemoved = tasks.filter((t) => t.removed && t.t === "VA").length;
    const nvneRemoved = tasks.filter((t) => t.removed && t.t === "NVNE").length;
    const box = root.querySelector("[data-verdict]");
    box.className = "callout";
    if (vaRemoved) { box.classList.add("waste"); verdict.innerHTML = `<strong>Attention :</strong> tu as supprimé de la <strong>valeur ajoutée</strong>. Le client paie ces tâches : le produit ne serait plus complet.`; }
    else if (nvneRemoved) { box.classList.add("waste"); verdict.innerHTML = `<strong>Prudence :</strong> une tâche NVNE (contrôle, réglementaire…) ne se supprime pas d'un trait de plume : on cherche à l'<strong>alléger</strong>.`; }
    else if (max <= takt) verdict.innerHTML = `<strong>✓ Chaque poste tient le takt.</strong> La demande est livrée dans les temps. ${stations === 4 && Math.ceil(nth - 1e-9) < 4 ? "Et si 3 postes suffisaient ? Essaie." : "Bien vu : moins de postes, même demande."}`;
    else verdict.innerHTML = `<strong>Le poste ${bott + 1} dépasse le takt</strong> (${max} s > ${fmt(takt, 1)} s) : c'est le goulot, la demande ne sera pas tenue. Supprime la NVA ou déplace des tâches.`;
  }

  root.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.move) { tasks[+b.dataset.move].s = +b.dataset.s; draw(); }
    else if (b.dataset.del) { tasks[+b.dataset.del].removed = true; draw(); }
    else if (b.dataset.restore) { tasks[+b.dataset.restore].removed = false; draw(); }
    else if (b.dataset.reset !== undefined) { tasks = TASKS.map((t, i) => ({ ...t, id: i, removed: false })); draw(); }
    else if (b.closest('[data-k="st"]')) {
      stations = +b.dataset.v;
      root.querySelectorAll('[data-k="st"] button').forEach((x) => x.setAttribute("aria-pressed", x === b));
      tasks.forEach((t) => { if (t.s >= stations) t.s = stations - 1; });
      draw();
    }
  });
  root.querySelector('[data-k="demand"]').addEventListener("input", (e) => { demand = +e.target.value; draw(); });
  draw();
}

/* =====================================================================
   2. Supermarché kanban : poussé sur prévision ou tiré par kanban
   ===================================================================== */
const DAY = 480, Q = 5, PROD = 5, TRANSPORT = 3;
const PHASES = [{ to: 160, r: 0.5, l: "Demande normale" }, { to: 320, r: 0.75, l: "Demande forte" }, { to: 480, r: 0.3, l: "Demande faible" }];
const rateAt = (t) => PHASES.find((p) => t < p.to).r;

export function simulateKanban({ mode, cards, seed }) {
  const r = rng(seed);
  const demand = Array.from({ length: DAY }, (_, t) => (r() < rateAt(t) ? 1 : 0));
  let stock = mode === "push" ? 10 : cards * Q;
  let served = 0, lost = 0, consumed = 0, made = 0;
  const queue = [];       // cartes en attente à la production
  let job = null;         // { left } : conteneur en fabrication
  const transit = [];     // conteneurs pleins en route : temps d'arrivée
  const series = [];
  for (let t = 0; t < DAY; t++) {
    if (mode === "push") {
      if (t % 2 === 0) { stock += 1; made += 1; } // prévision : 0,5 pièce / min, quoi qu'il arrive
    } else {
      while (transit.length && transit[0] <= t) { transit.shift(); stock += Q; }
      if (!job && queue.length) { queue.shift(); job = { left: PROD }; }
      if (job && --job.left <= 0) { transit.push(t + TRANSPORT); made += Q; job = null; }
    }
    if (demand[t]) {
      if (stock > 0) {
        stock -= 1; served += 1; consumed += 1;
        if (mode === "pull" && consumed % Q === 0) queue.push(t); // conteneur vide : la carte repart
      } else lost += 1;
    }
    series.push({ stock, cards: mode === "pull" ? queue.length + (job ? 1 : 0) + transit.length : 0 });
  }
  const avg = series.reduce((a, s) => a + s.stock, 0) / DAY;
  return { series, served, lost, avg, end: stock, max: Math.max(...series.map((s) => s.stock)), made };
}

export function mountKanban(root) {
  let mode = "pull", cards = 3, seed = 7, speed = 1;
  const runs = { push: null, pull: null };
  root.innerHTML = `
    <div class="lab-head"><span class="tag">Labo</span><h3>Le supermarché : prévision ou kanban ?</h3></div>
    <p class="muted">Un rayon (« supermarché ») alimente des clients pendant une journée de 8 h. La demande réelle change : normale, puis forte, puis faible.
    <strong>En poussé</strong>, l'atelier produit selon la prévision (une pièce toutes les 2 min), quoi qu'il arrive.
    <strong>En tiré</strong>, chaque conteneur vidé (5 pièces) renvoie sa <strong>carte kanban</strong> à l'atelier, qui ne refabrique que ce qui a été consommé (5 min de fabrication + 3 min de transport).</p>
    <div class="lab-controls">
      <div class="seg" role="group" aria-label="Pilotage" data-k="mode">
        <button data-v="push" aria-pressed="false">Poussé (prévision)</button>
        <button data-v="pull" aria-pressed="true">Tiré (kanban)</button>
      </div>
      <div class="seg" role="group" aria-label="Nombre de cartes kanban" data-k="cards">
        ${[1, 2, 3, 4, 6].map((n) => `<button data-v="${n}" aria-pressed="${n === cards}">${n} carte${n > 1 ? "s" : ""}</button>`).join("")}
      </div>
      <div class="seg" role="group" aria-label="Vitesse" data-k="speed"><button data-v="1" aria-pressed="true">×1</button><button data-v="4" aria-pressed="false">×4</button></div>
    </div>
    <div class="kanban-board">
      <div class="kb-col"><span class="eyebrow">Atelier</span><div class="kb-cards" data-prod></div><small class="muted" data-prod-label></small></div>
      <div class="kb-arrow" aria-hidden="true">⇄</div>
      <div class="kb-col"><span class="eyebrow">Rayon (stock)</span><div class="kb-shelf" data-shelf></div><small class="muted" data-shelf-label></small></div>
      <div class="kb-arrow" aria-hidden="true">→</div>
      <div class="kb-col"><span class="eyebrow">Clients</span><div class="kb-client" data-client>🛒</div><small class="muted" data-phase></small></div>
    </div>
    <div class="canvas-box"><canvas aria-label="Évolution du stock pendant la journée"></canvas></div>
    <div class="lab-controls">
      <button class="btn btn-primary" data-run>▶ Lancer la journée</button>
      <button class="btn btn-ghost" data-seed>↻ Autres clients</button>
      <div class="legend"><span><i style="background:var(--waste)"></i>Stock en poussé</span><span><i style="background:var(--va)"></i>Stock en tiré</span><span><i style="background:var(--slate)"></i>Ruptures</span></div>
    </div>
    <div class="metrics">
      <div class="metric"><div class="k">Clients servis</div><div class="v" data-m="served">–</div></div>
      <div class="metric"><div class="k">Ruptures</div><div class="v" data-m="lost">–</div></div>
      <div class="metric"><div class="k">Stock moyen</div><div class="v" data-m="avg">–</div></div>
      <div class="metric"><div class="k">Stock en fin de journée</div><div class="v" data-m="end">–</div></div>
    </div>
    <p class="lab-foot" data-foot>Lance une journée en tiré, puis en poussé (avec les mêmes clients) pour comparer.</p>`;

  const canvas = root.querySelector("canvas");
  const CW = 760, CH = 240;
  const ctx = setupCanvas(canvas, CW, CH);
  let anim = null, t = 0, current = null, visible = true;

  function drawChart(upto) {
    const pad = { l: 40, r: 10, t: 24, b: 26 };
    const w = CW - pad.l - pad.r, h = CH - pad.t - pad.b;
    const ymax = 40;
    ctx.clearRect(0, 0, CW, CH);
    ctx.font = "11px Inter, sans-serif";
    let x0 = 0;
    PHASES.forEach((p, i) => {
      const xa = pad.l + (x0 / DAY) * w, xb = pad.l + (p.to / DAY) * w;
      ctx.fillStyle = i === 1 ? "rgba(242,107,79,.08)" : i === 2 ? "rgba(148,163,184,.12)" : "rgba(26,188,156,.06)";
      ctx.fillRect(xa, pad.t, xb - xa, h);
      ctx.fillStyle = cssVar("--text-2");
      ctx.fillText(p.l, xa + 6, pad.t - 8);
      x0 = p.to;
    });
    ctx.strokeStyle = cssVar("--border"); ctx.lineWidth = 1;
    for (let v = 0; v <= ymax; v += 10) {
      const y = pad.t + h - (v / ymax) * h;
      ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(pad.l + w, y); ctx.stroke();
      ctx.fillStyle = cssVar("--text-2"); ctx.fillText(String(v), 12, y + 4);
    }
    for (let hh = 0; hh <= 8; hh += 2) ctx.fillText(`${hh} h`, pad.l + (hh * 60 / DAY) * w - 8, CH - 8);
    const line = (run, color, n) => {
      if (!run) return;
      ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.beginPath();
      run.series.slice(0, n).forEach((s, i) => {
        const x = pad.l + (i / DAY) * w, y = pad.t + h - (Math.min(s.stock, ymax) / ymax) * h;
        i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      });
      ctx.stroke();
      // ruptures : petits traits sur l'axe
      ctx.fillStyle = cssVar("--slate");
      run.series.slice(0, n).forEach((s, i) => { if (s.stock === 0) ctx.fillRect(pad.l + (i / DAY) * w, pad.t + h - 3, 2, 6); });
    };
    const other = current === runs.push ? runs.pull : runs.push;
    ctx.globalAlpha = 0.35; line(other, other === runs.push ? cssVar("--waste") : cssVar("--va"), DAY); ctx.globalAlpha = 1;
    if (current) line(current, current === runs.push ? cssVar("--waste") : cssVar("--va"), upto);
  }

  function drawBoard(i) {
    const run = current, m = run === runs.push ? "push" : "pull";
    const s = run ? run.series[Math.max(0, i - 1)] : { stock: mode === "push" ? 10 : cards * Q, cards: 0 };
    const full = Math.floor(s.stock / Q), part = s.stock % Q;
    const bins = [];
    for (let k = 0; k < full; k++) bins.push(100);
    if (part) bins.push((part / Q) * 100);
    root.querySelector("[data-shelf]").innerHTML = bins.slice(0, 10).map((p) => `<span class="bin"><i style="height:${p}%"></i></span>`).join("")
      + (bins.length > 10 ? `<span class="muted mono">+${bins.length - 10}</span>` : "") || `<span class="ko-cell">vide !</span>`;
    root.querySelector("[data-shelf-label]").textContent = `${s.stock} pièce${s.stock > 1 ? "s" : ""}`;
    root.querySelector("[data-prod]").innerHTML = m === "pull"
      ? Array.from({ length: s.cards }, () => `<span class="kcard">K</span>`).join("") || `<span class="muted">aucune carte : l'atelier ne produit pas</span>`
      : `<span class="muted">produit 1 pièce / 2 min</span>`;
    root.querySelector("[data-prod-label]").textContent = m === "pull" ? `${s.cards} carte(s) en cours de réapprovisionnement` : "selon la prévision";
    const ph = PHASES.find((p) => Math.min(i, DAY - 1) < p.to);
    root.querySelector("[data-phase]").textContent = `${ph.l} · ${Math.floor(i / 60)} h ${String(i % 60).padStart(2, "0")}`;
  }

  function metrics(run) {
    const set = (k, v) => (root.querySelector(`[data-m="${k}"]`).innerHTML = v);
    if (!run) return ["served", "lost", "avg", "end"].forEach((k) => set(k, "–"));
    set("served", run.served); set("lost", `<span class="${run.lost ? "ko-cell" : "ok-cell"}">${run.lost}</span>`);
    set("avg", `${fmt(run.avg, 1)} <small>pièces</small>`); set("end", `${run.end} <small>pièces</small>`);
  }

  function foot() {
    const f = root.querySelector("[data-foot]");
    if (runs.push && runs.pull) {
      f.innerHTML = `Avec les mêmes clients : <strong>poussé</strong> ${runs.push.lost} rupture(s), stock moyen ${fmt(runs.push.avg, 1)} ;
        <strong>tiré (${runs.pull.cards} carte${runs.pull.cards > 1 ? "s" : ""})</strong> ${runs.pull.lost} rupture(s), stock moyen ${fmt(runs.pull.avg, 1)}.
        La prévision se trompe dans les deux sens : ruptures quand la demande monte, <strong>surproduction</strong> quand elle baisse.
        Le kanban suit la consommation réelle. Trop peu de cartes : ruptures ; trop de cartes : du stock inutile.`;
    }
  }

  function run() {
    cancelAnimationFrame(anim);
    current = simulateKanban({ mode, cards, seed });
    current.cards = cards;
    runs[mode] = current;
    metrics(null);
    t = 0;
    const step = () => {
      if (!visible) { anim = requestAnimationFrame(step); return; }
      t = Math.min(DAY, t + (reducedMotion() ? DAY : 2 * speed));
      drawChart(t); drawBoard(t);
      if (t < DAY) anim = requestAnimationFrame(step);
      else { metrics(current); foot(); }
    };
    step();
  }

  root.querySelector("[data-run]").addEventListener("click", run);
  root.querySelector("[data-seed]").addEventListener("click", () => { seed = Math.floor(Math.random() * 1e6); runs.push = runs.pull = null; current = null; drawChart(0); drawBoard(0); metrics(null); });
  root.querySelectorAll("[data-k] button").forEach((b) => b.addEventListener("click", () => {
    const k = b.parentElement.dataset.k;
    b.parentElement.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
    if (k === "mode") mode = b.dataset.v;
    if (k === "cards") { cards = +b.dataset.v; if (mode !== "pull") { mode = "pull"; root.querySelectorAll('[data-k="mode"] button').forEach((x) => x.setAttribute("aria-pressed", x.dataset.v === "pull")); } }
    if (k === "speed") speed = +b.dataset.v;
  }));
  whenVisible(root, () => (visible = true), () => (visible = false));
  drawChart(0); drawBoard(0);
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
  const W = 780, H = 360, BED = 330;
  let level = 100; // % de stock
  const treated = new Set();
  let bx = 40, dir = 1, blocked = null, anim = null, visible = false;

  root.innerHTML = `
    <div class="lab-head"><span class="tag">Labo</span><h3>Quand le stock cache les problèmes</h3></div>
    <p class="muted">Le bateau, c'est le flux de l'entreprise ; l'eau, c'est le stock ; les rochers, ce sont les problèmes.
    Baisse le niveau de stock : les rochers apparaissent. <strong>Clique sur un rocher visible pour le traiter</strong>, sinon le bateau s'échoue.</p>
    <div class="lab-controls">
      <label style="flex:1 1 300px">Niveau de stock : <strong class="mono" data-lv></strong>
        <input type="range" min="0" max="100" step="1" value="100" data-level style="flex:1"></label>
      <button class="btn btn-ghost btn-sm" data-reset>Réinitialiser</button>
    </div>
    <div class="lake canvas-box"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Un bateau sur un lac dont le fond est couvert de rochers"></svg></div>
    <div class="metrics">
      <div class="metric"><div class="k">Problèmes visibles</div><div class="v" data-m="vis"></div></div>
      <div class="metric"><div class="k">Problèmes traités</div><div class="v" data-m="tr"></div></div>
      <div class="metric"><div class="k">Coût du stock</div><div class="v" data-m="cost"></div></div>
      <div class="metric"><div class="k">État du flux</div><div class="v" data-m="flow" style="font-size:1rem"></div></div>
    </div>
    <p class="lab-foot" data-foot></p>`;
  const svg = root.querySelector("svg");
  const waterY = () => 40 + (1 - level / 100) * (BED - 60);
  const rockTop = (r) => BED - (treated.has(r) ? 14 : r.h);

  function render() {
    const wy = waterY();
    let s = `<defs><linearGradient id="lk-w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5DADE2" stop-opacity=".75"/><stop offset="1" stop-color="#2E86C1" stop-opacity=".9"/></linearGradient></defs>
      <rect x="0" y="0" width="${W}" height="${H}" fill="var(--surface-2)"/>
      <text x="${W / 2}" y="22" text-anchor="middle" font-size="13" fill="var(--text-2)" font-family="Poppins" font-weight="600">Entreprise, atelier, usine…</text>`;
    ROCKS.forEach((r, i) => {
      const top = rockTop(r), out = top < wy, t = treated.has(r);
      s += `<g class="rock ${out && !t ? "out" : ""}" data-r="${i}" ${out && !t ? 'role="button" tabindex="0"' : ""} aria-label="${esc(r.l)}">
        <path d="M${r.x - r.w / 2} ${BED} L${r.x - r.w / 3} ${top + 18} Q${r.x - 6} ${top - 4} ${r.x + 8} ${top + 4} L${r.x + r.w / 3} ${top + 26} L${r.x + r.w / 2} ${BED} Z"
          fill="${t ? "var(--va)" : out ? "#8D7B68" : "#6B5B4B"}" stroke="${out && !t ? "var(--amber)" : "none"}" stroke-width="3"/>
      </g>`;
    });
    s += `<rect x="0" y="${wy}" width="${W}" height="${BED - wy}" fill="url(#lk-w)" pointer-events="none"/>
      <path d="M0 ${wy} ${Array.from({ length: 27 }, (_, k) => `Q${k * 30 + 15} ${wy - 4} ${k * 30 + 30} ${wy}`).join(" ")}" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2" pointer-events="none"/>
      <rect x="0" y="${BED}" width="${W}" height="${H - BED}" fill="#5B4636"/>`;
    ROCKS.forEach((r, i) => {
      const top = rockTop(r), out = top < wy;
      if (out && !treated.has(r)) {
        const lx = Math.min(Math.max(r.x, 60), W - 60), ly = top - 10 - (i % 2) * 16;
        s += `<g pointer-events="none"><rect x="${lx - 62}" y="${ly - 13}" width="124" height="18" rx="9" fill="var(--surface)" stroke="var(--amber)"/>
          <text x="${lx}" y="${ly}" text-anchor="middle" font-size="10.5" font-weight="600" fill="var(--heading)">${esc(r.l)}</text></g>`;
      } else if (treated.has(r) && out) {
        s += `<text x="${r.x}" y="${top - 6}" text-anchor="middle" font-size="14" fill="var(--va)" pointer-events="none">✓</text>`;
      }
    });
    s += `<g data-boat transform="translate(${bx} ${wy})" pointer-events="none">
        <path d="M-30 -6 L30 -6 L20 10 L-20 10 Z" fill="${blocked ? "var(--waste)" : "var(--slate)"}"/>
        <path d="M-2 -6 V-46 L24 -12 Z" fill="var(--surface)" stroke="var(--slate)" stroke-width="2"/>
        <text x="0" y="6" text-anchor="middle" font-size="9" fill="#fff" font-weight="700">FLUX</text></g>`;
    svg.innerHTML = s;
    svg.querySelectorAll(".rock.out").forEach((g) => {
      const act = () => { treated.add(ROCKS[+g.dataset.r]); if (blocked === ROCKS[+g.dataset.r]) blocked = null; render(); };
      g.addEventListener("click", act);
      g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); act(); } });
      g.style.cursor = "pointer";
    });
    const vis = ROCKS.filter((r) => rockTop(r) < wy && !treated.has(r)).length;
    root.querySelector("[data-lv]").textContent = `${level} %`;
    root.querySelector('[data-m="vis"]').innerHTML = `${vis} <small>/ ${ROCKS.length}</small>`;
    root.querySelector('[data-m="tr"]').innerHTML = `${treated.size} <small>/ ${ROCKS.length}</small>`;
    root.querySelector('[data-m="cost"]').innerHTML = `${fmt(level * 1.2, 0)} <small>k€ immobilisés</small>`;
    root.querySelector('[data-m="flow"]').innerHTML = blocked ? `<span class="ko-cell">Échoué : ${esc(blocked.l)}</span>` : `<span class="ok-cell">Il avance</span>`;
    const foot = root.querySelector("[data-foot]");
    foot.innerHTML = level >= 95 ? "Stock élevé : tout semble aller bien… mais les problèmes sont seulement cachés, et le stock coûte cher."
      : treated.size === ROCKS.length ? "<strong>Bravo :</strong> tous les problèmes sont traités ; le flux passe avec très peu de stock. C'est l'esprit du juste-à-temps."
      : "Stock réduit : les problèmes apparaissent. Le juste-à-temps baisse le stock <strong>pour les rendre visibles et les traiter</strong>, pas pour faire échouer le bateau.";
  }

  function collide() {
    const wy = waterY();
    return ROCKS.find((r) => !treated.has(r) && rockTop(r) < wy + 12 && Math.abs(bx - r.x) < r.w / 2 + 22);
  }
  function tick() {
    if (!visible) return;
    if (!blocked) {
      bx += dir * 1.4;
      if (bx > W - 40) dir = -1;
      if (bx < 40) dir = 1;
      const c = collide();
      if (c) blocked = c;
      const boat = svg.querySelector("[data-boat]");
      if (c) render();
      else if (boat) boat.setAttribute("transform", `translate(${bx} ${waterY() + Math.sin(bx / 14) * 1.5})`);
    }
    anim = requestAnimationFrame(tick);
  }
  root.querySelector("[data-level]").addEventListener("input", (e) => {
    level = +e.target.value;
    if (blocked && !collide()) blocked = null;
    render();
  });
  root.querySelector("[data-reset]").addEventListener("click", () => {
    level = 100; treated.clear(); blocked = null; root.querySelector("[data-level]").value = 100; render();
  });
  render();
  whenVisible(root, () => { visible = true; if (!reducedMotion()) { cancelAnimationFrame(anim); anim = requestAnimationFrame(tick); } }, () => { visible = false; cancelAnimationFrame(anim); });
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
