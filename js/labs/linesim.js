// Labo : simulateur de ligne — flux poussé par lots vs flux tiré pièce à pièce.
// Unité de temps : la minute simulée. Calcul en « ticks » entiers (1/20 min) pour éviter les dérives.
import { setupCanvas, cssVar, fmt, whenVisible, reducedMotion } from "../util.js";

const N = 20;              // pièces commandées
const TPM = 20;            // ticks par minute
// Deux géométries : large (bureau) et compacte (téléphone : tout tient dans l'écran, polices plus grandes).
const LAYOUTS = {
  wide: { W: 960, H: 310, SX: [80, 270, 460, 650], BOX: 100, SQ: 10, GAP: 3, COLS: 3, yTop: 64, yBot: 164, lab: 26, sub: 10,
    axis: [20, 940], client: [880, 820, 9], launch: [10, 38], graph: [20, 200, 920, 90], f: 1 },
  compact: { W: 580, H: 350, SX: [50, 170, 290, 410], BOX: 70, SQ: 8, GAP: 2, COLS: 2, yTop: 92, yBot: 192, lab: 34, sub: 12,
    axis: [12, 560], client: [536, 514, 4], launch: [12, 24], graph: [12, 244, 556, 80], f: 1.38 },
};

export function mountLineSim(root) {
  root.innerHTML = `
    <div class="lab-head"><span class="tag">Labo</span><h3>Simulateur de ligne : poussé ou tiré ?</h3></div>
    <p class="muted">Un client commande <strong>${N} pièces</strong>. Quatre postes, chacun réalise son opération en 1 minute.
    Choisis la façon de piloter le flux, lance la production et compare les indicateurs.</p>
    <div class="lab-controls">
      <div class="seg" role="group" aria-label="Mode de pilotage" data-k="mode">
        <button aria-pressed="true" data-v="push">Poussé (tout lancé)</button>
        <button aria-pressed="false" data-v="pull">Tiré (kanban, pièce à pièce)</button>
      </div>
      <div class="seg" role="group" aria-label="Taille de lot" data-k="batch">
        <button aria-pressed="false" data-v="1">Lot de 1</button>
        <button aria-pressed="false" data-v="5">Lot de 5</button>
        <button aria-pressed="true" data-v="10">Lot de 10</button>
      </div>
      <label><input type="checkbox" data-k="bottleneck"> Poste 3 deux fois plus lent (goulot)</label>
      <div class="seg" role="group" aria-label="Vitesse" data-k="speed">
        <button aria-pressed="true" data-v="1">×1</button>
        <button aria-pressed="false" data-v="3">×3</button>
        <button aria-pressed="false" data-v="8">×8</button>
      </div>
    </div>
    <div class="canvas-box"><canvas aria-label="Animation de la ligne de production"></canvas></div>
    <div class="lab-controls">
      <button class="btn btn-primary" data-act="run">▶ Lancer</button>
      <button class="btn btn-ghost" data-act="reset">Réinitialiser</button>
      <div class="legend">
        <span><i style="background:var(--va)"></i>En transformation (VA)</span>
        <span><i style="background:var(--waste)"></i>En attente (gaspillage)</span>
        <span><i style="background:var(--slate)"></i>Livrée</span>
      </div>
    </div>
    <div class="metrics">
      <div class="metric"><div class="k">Temps écoulé</div><div class="v" data-m="t">0 <small>min</small></div></div>
      <div class="metric"><div class="k">Pièces livrées</div><div class="v" data-m="done">0 <small>/ ${N}</small></div></div>
      <div class="metric"><div class="k">En-cours (WIP)</div><div class="v" data-m="wip">0</div></div>
      <div class="metric"><div class="k">1ʳᵉ pièce livrée</div><div class="v" data-m="first">–</div></div>
      <div class="metric"><div class="k">Lead time moyen</div><div class="v" data-m="lt">–</div></div>
      <div class="metric"><div class="k">VA / lead time</div><div class="v" data-m="pce">–</div></div>
    </div>
    <div class="table-wrap" style="margin-top:16px" hidden>
      <table class="data">
        <thead><tr><th>Essai</th><th>Pilotage</th><th>Lot</th><th>Goulot</th><th>Total</th><th>1ʳᵉ pièce</th><th>Lead time moyen</th><th>WIP moyen</th><th>Little : WIP ÷ débit</th></tr></thead>
        <tbody></tbody>
      </table>
    </div>
    <p class="lab-foot">Observe où les pièces <strong>attendent</strong> : c'est là que se cache le délai. Le lead time moyen est mesuré
    du lancement d'une pièce dans la ligne jusqu'à sa livraison.</p>`;

  const canvas = root.querySelector("canvas");
  let G, ctx, layoutKey = null;
  const pickLayout = () => ((root.clientWidth || window.innerWidth) < 560 ? "compact" : "wide");
  function applyLayout() {
    const k = pickLayout();
    if (k === layoutKey) return false;
    layoutKey = k; G = LAYOUTS[k];
    ctx = setupCanvas(canvas, G.W, G.H);
    return true;
  }
  applyLayout();
  const font = (w, size, fam = "Inter, system-ui, sans-serif") => `${w} ${Math.round(size * G.f)}px ${fam}`;
  const cfg = { mode: "push", batch: 10, bottleneck: false, speed: 1 };
  let sim, raf = null, last = 0, runs = 0, visible = true;

  // --- Contrôles
  root.querySelectorAll(".seg[data-k]").forEach((seg) => {
    seg.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b || b.disabled) return;
      seg.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
      const k = seg.dataset.k;
      cfg[k] = k === "mode" ? b.dataset.v : +b.dataset.v;
      if (k === "mode") syncBatch();
      if (k !== "speed") reset();
    });
  });
  root.querySelector('[data-k="bottleneck"]').addEventListener("change", (e) => { cfg.bottleneck = e.target.checked; reset(); });
  root.querySelector('[data-act="run"]').addEventListener("click", () => {
    if (sim.finished) reset();
    sim.running = !sim.running;
    updateRunBtn();
    if (sim.running) loop();
  });
  root.querySelector('[data-act="reset"]').addEventListener("click", reset);

  function syncBatch() {
    const seg = root.querySelector('[data-k="batch"]');
    const pull = cfg.mode === "pull";
    seg.querySelectorAll("button").forEach((b) => {
      b.disabled = pull && b.dataset.v !== "1";
      if (pull) b.setAttribute("aria-pressed", b.dataset.v === "1");
    });
    if (pull) cfg.batch = 1;
    else {
      const p = seg.querySelector('[aria-pressed="true"]');
      cfg.batch = +(p?.dataset.v || 10);
    }
  }

  function updateRunBtn() {
    const b = root.querySelector('[data-act="run"]');
    b.textContent = sim.finished ? "↻ Relancer" : sim.running ? "❚❚ Pause" : sim.tick > 0 ? "▶ Reprendre" : "▶ Lancer";
  }

  // --- Modèle
  function newSim() {
    const ct = [1, 1, cfg.bottleneck ? 2 : 1, 1].map((m) => m * TPM);
    const stations = ct.map((c) => ({ ct: c, inbox: [], busy: null, rem: 0, outbox: [] }));
    const pieces = Array.from({ length: N }, (_, id) => ({ id, release: null, done: null }));
    const s = { stations, pieces, tick: 0, released: 0, done: [], wipArea: 0, wipHist: [], running: false, finished: false, first: null };
    if (cfg.mode === "push") {
      pieces.forEach((p) => { p.release = 0; stations[0].inbox.push(p); });
      s.released = N;
    }
    return s;
  }

  function upstreamCount(s, i) {
    let n = s.pieces.length - s.released; // pièces pas encore lancées
    for (let k = 0; k <= i; k++) {
      const st = s.stations[k];
      n += st.inbox.length + (st.busy ? 1 : 0) + (k < i ? st.outbox.length : 0);
    }
    return n;
  }

  function step(s) {
    const B = cfg.batch;
    const st = s.stations;
    // Tiré : on lance une pièce quand la file du poste 1 est vide (kanban).
    if (cfg.mode === "pull" && s.released < N && st[0].inbox.length === 0) {
      const p = s.pieces[s.released++];
      p.release = s.tick;
      st[0].inbox.push(p);
    }
    for (let i = st.length - 1; i >= 0; i--) {
      const S = st[i];
      if (S.busy) {
        S.rem -= 1;
        if (S.rem <= 0) { S.outbox.push(S.busy); S.busy = null; }
      }
      // Transfert du lot vers l'aval
      const flush = upstreamCount(s, i) === 0;
      if (S.outbox.length >= B || (flush && S.outbox.length)) {
        const moved = S.outbox.splice(0, S.outbox.length);
        if (i === st.length - 1) moved.forEach((p) => { p.done = s.tick; s.done.push(p); if (s.first == null) s.first = s.tick; });
        else st[i + 1].inbox.push(...moved);
      }
    }
    for (let i = 0; i < st.length; i++) {
      const S = st[i];
      if (!S.busy && S.inbox.length) {
        const downstreamFree = cfg.mode === "push" || i === st.length - 1 || st[i + 1].inbox.length === 0;
        if (downstreamFree) { S.busy = S.inbox.shift(); S.rem = S.ct; }
      }
    }
    s.tick += 1;
    const wip = s.released - s.done.length;
    s.wipArea += wip;
    if (s.tick % 5 === 0) s.wipHist.push(wip);
    if (s.done.length === N) { s.finished = true; s.running = false; record(s); }
  }

  function stats(s) {
    const t = s.tick / TPM;
    const done = s.done;
    const lt = done.length ? done.reduce((a, p) => a + (p.done - p.release), 0) / done.length / TPM : null;
    const va = s.stations.reduce((a, x) => a + x.ct, 0) / TPM;
    return {
      t, done: done.length, wip: s.released - done.length,
      first: s.first != null ? s.first / TPM : null, lt, va,
      wipAvg: s.tick ? s.wipArea / s.tick : 0,
    };
  }

  function record(s) {
    runs += 1;
    const k = stats(s);
    const thr = N / k.t;
    const tr = document.createElement("tr");
    tr.className = "reveal";
    tr.innerHTML = `<td>#${runs}</td><td>${cfg.mode === "push" ? "Poussé" : "Tiré"}</td><td class="num">${cfg.batch}</td><td>${cfg.bottleneck ? "oui" : "non"}</td>
      <td class="num">${fmt(k.t)} min</td><td class="num">${fmt(k.first)} min</td><td class="num">${fmt(k.lt)} min</td>
      <td class="num">${fmt(k.wipAvg)}</td><td class="num">${fmt(k.wipAvg / thr)} min</td>`;
    const wrap = root.querySelector(".table-wrap");
    wrap.hidden = false;
    wrap.querySelector("tbody").prepend(tr);
    updateRunBtn();
  }

  // --- Rendu
  function drawPile(list, x, yBottom, color, cols = G.COLS) {
    const { SQ, GAP } = G;
    list.forEach((p, k) => {
      const c = k % cols, r = Math.floor(k / cols);
      ctx.fillStyle = color;
      roundRect(x + c * (SQ + GAP), yBottom - (r + 1) * (SQ + GAP), SQ, SQ, 2);
    });
  }
  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h);
    ctx.fill();
  }

  function draw() {
    const c = {
      va: cssVar("--va"), waste: cssVar("--waste"), slate: cssVar("--slate"), text: cssVar("--text"),
      text2: cssVar("--text-2"), surface: cssVar("--surface"), border: cssVar("--border"), bg2: cssVar("--surface-2"),
    };
    const { W, H, SX, BOX, SQ, GAP, COLS, yTop, yBot } = G;
    const big = font(600, 13), mono = font(500, 12, "'JetBrains Mono', monospace"), small = font(500, 11);
    ctx.clearRect(0, 0, W, H);
    ctx.font = big;
    ctx.textAlign = "center";

    // Flèches de flux
    const [a0, a1] = G.axis;
    ctx.strokeStyle = c.border; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(a0, yBot + 14); ctx.lineTo(a1, yBot + 14); ctx.stroke();
    ctx.fillStyle = c.border;
    ctx.beginPath(); ctx.moveTo(a1, yBot + 8); ctx.lineTo(a1 + 10, yBot + 14); ctx.lineTo(a1, yBot + 20); ctx.fill();

    sim.stations.forEach((S, i) => {
      const x = SX[i];
      const slow = S.ct > TPM;
      ctx.fillStyle = c.surface;
      ctx.strokeStyle = slow ? c.waste : c.slate;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, yTop, BOX, yBot - yTop, 12) : ctx.rect(x, yTop, BOX, yBot - yTop);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = c.text;
      ctx.fillText(`Poste ${i + 1}`, x + BOX / 2, yTop - G.lab);
      ctx.fillStyle = slow ? c.waste : c.text2;
      ctx.font = mono;
      ctx.fillText(layoutKey === "compact" ? `${S.ct / TPM} min` : `${S.ct / TPM} min/pièce`, x + BOX / 2, yTop - G.sub);
      ctx.font = big;

      // Pièce en cours + progression
      if (S.busy) {
        ctx.fillStyle = c.va;
        roundRect(x + BOX / 2 - 14, yTop + 26, 28, 28, 5);
        const prog = 1 - S.rem / S.ct;
        ctx.fillStyle = c.bg2; roundRect(x + 14, yBot - 26, BOX - 28, 8, 4);
        ctx.fillStyle = c.va; roundRect(x + 14, yBot - 26, (BOX - 28) * prog, 8, 4);
      } else {
        ctx.fillStyle = c.text2;
        ctx.font = small;
        ctx.fillText(sim.tick > 0 && !sim.finished ? "attend…" : "", x + BOX / 2, yTop + 46);
        ctx.font = big;
      }
      drawPile(S.inbox, x - (COLS * (SQ + GAP)) - 4, yBot, c.waste);
      drawPile(S.outbox, x + BOX + 5, yBot, c.waste);
    });

    // Client
    const [cl, cx, ccols] = G.client;
    ctx.fillStyle = c.text;
    ctx.fillText("Client", cl, yTop - G.lab);
    drawPile(sim.done, cx, yBot, c.slate, ccols);
    // Lancement
    ctx.fillStyle = c.text2;
    ctx.font = small;
    ctx.textAlign = "left";
    ctx.fillText(cfg.mode === "push" ? "Tout est lancé →" : `À lancer : ${N - sim.released}`, G.launch[0], G.launch[1]);

    // Courbe d'en-cours
    const [gx, gy, gw, gh] = G.graph;
    ctx.fillStyle = c.text2;
    ctx.fillText("En-cours (WIP) au fil du temps", gx, gy - 6);
    ctx.strokeStyle = c.border; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(gx, gy + gh); ctx.lineTo(gx + gw, gy + gh); ctx.stroke();
    const hist = sim.wipHist;
    const maxT = Math.max(60 * TPM / 5, hist.length);
    if (hist.length > 1) {
      ctx.beginPath();
      hist.forEach((v, k) => {
        const px = gx + (k / maxT) * gw, py = gy + gh - (v / N) * gh;
        k ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
      });
      ctx.lineTo(gx + ((hist.length - 1) / maxT) * gw, gy + gh);
      ctx.lineTo(gx, gy + gh);
      ctx.closePath();
      ctx.fillStyle = c.waste + "33";
      ctx.fill();
      ctx.strokeStyle = c.waste; ctx.lineWidth = 2;
      ctx.beginPath();
      hist.forEach((v, k) => {
        const px = gx + (k / maxT) * gw, py = gy + gh - (v / N) * gh;
        k ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
      });
      ctx.stroke();
    }
    ctx.textAlign = "right";
    ctx.fillStyle = c.text2;
    ctx.fillText(`${Math.round((maxT * 5) / TPM)} min`, gx + gw, gy + gh + 14 * G.f);
    ctx.textAlign = "center";

    // Indicateurs
    const k = stats(sim);
    const set = (m, v) => (root.querySelector(`[data-m="${m}"]`).innerHTML = v);
    set("t", `${fmt(k.t)} <small>min</small>`);
    set("done", `${k.done} <small>/ ${N}</small>`);
    set("wip", `${k.wip}`);
    set("first", k.first != null ? `${fmt(k.first)} <small>min</small>` : "–");
    set("lt", k.lt != null ? `${fmt(k.lt)} <small>min</small>` : "–");
    set("pce", k.lt != null ? `${fmt((k.va / k.lt) * 100, 0)} <small>%</small>` : "–");
  }

  function loop(ts) {
    cancelAnimationFrame(raf);
    last = performance.now();
    const frame = (now) => {
      if (!sim.running) { draw(); return; }
      const dt = Math.min(now - last, 100) / 1000;
      last = now;
      // 1 minute simulée = 1 s réelle à ×1 (instantané si animations réduites)
      const ticks = reducedMotion() ? N * 200 : Math.max(1, Math.round(dt * TPM * cfg.speed));
      for (let k = 0; k < ticks && !sim.finished; k++) step(sim);
      draw();
      if (sim.running && visible) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
  }

  function reset() {
    cancelAnimationFrame(raf);
    sim = newSim();
    draw();
    updateRunBtn();
  }

  whenVisible(root, () => { visible = true; if (sim?.running) loop(); }, () => { visible = false; });
  // Rotation de l'écran : le modèle ne dépend pas de la géométrie, on peut redessiner à tout moment.
  const onResize = () => { if (!root.isConnected) return window.removeEventListener("resize", onResize); if (applyLayout()) draw(); };
  window.addEventListener("resize", onResize);
  new MutationObserver(() => draw()).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  syncBatch();
  reset();
}
