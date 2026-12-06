// Labo : les 3 règles d'écoulement illustrées par la circulation routière.
import { setupCanvas, cssVar, fmt, whenVisible, reducedMotion } from "../util.js";

const W = 960, H = 230, LANES = 3, LANE_H = 52, ROAD_Y = 40;
const TYPES = {
  camion: { len: 46, vmax: 70, color: "--slate", lane: 0, label: "Camions et bus" },
  voiture: { len: 26, vmax: 130, color: "--va", lane: 1, label: "Voitures" },
  moto: { len: 16, vmax: 150, color: "--amber", lane: 1, label: "Motos" },
  velo: { len: 12, vmax: 40, color: "--waste", lane: 2, label: "Vélos" },
};
const scale = 2; // px par (km/h · s)
const WINDOW = 60; // secondes affichées sur la courbe
const MIX = ["camion", "voiture", "voiture", "voiture", "moto", "velo", "velo"];

export function mountTraffic(root) {
  root.innerHTML = `
    <div class="lab-head"><span class="tag">Labo</span><h3>Fluidifier la circulation en 3 règles</h3></div>
    <p class="muted">Une route sans règles : tout le monde passe au même endroit, les arrivées sont irrégulières, on s'arrête n'importe où.
    Active les trois règles une à une et observe le débit et la régularité.</p>
    <div class="lab-controls">
      <label><input type="checkbox" data-r="sync"> <span><strong>1. Synchroniser</strong> : règles claires, marquage, panneaux</span></label>
      <label><input type="checkbox" data-r="level"> <span><strong>2. Niveler</strong> : feux et ronds-points en amont</span></label>
      <label><input type="checkbox" data-r="separate"> <span><strong>3. Créer le flux</strong> : voies dédiées par type</span></label>
    </div>
    <div class="canvas-box"><canvas aria-label="Animation de circulation routière"></canvas></div>
    <div class="legend" style="margin-top:10px">
      ${Object.values(TYPES).map((t) => `<span><i style="background:var(${t.color})"></i>${t.label}</span>`).join("")}
    </div>
    <div class="gauges" data-gauges></div>
    <div class="canvas-box" style="margin-top:12px"><canvas data-chart aria-label="Évolution du débit dans le temps"></canvas></div>
    <p class="muted" style="font-size:.82rem;margin:6px 0 0">Débit moyen sur 20 s glissantes, pendant la dernière minute. Les traits verticaux marquent l'activation ou le retrait d'une règle.</p>
    <p class="lab-foot">Moins de vitesse de pointe ne veut pas dire moins de débit : c'est la <strong>régularité</strong> du flux qui fait la performance.</p>`;

  const ctx = setupCanvas(root.querySelector("canvas:not([data-chart])"), W, H);
  const CW = 960, CH = 150;
  const cctx = setupCanvas(root.querySelector("[data-chart]"), CW, CH);
  const rules = { sync: false, level: false, separate: false };
  let cars = [], t = 0, nextSpawn = 0, exits = [], lost = [], raf = null, last = 0, visible = false, burst = 0;
  let lastUi = -1, lastSample = 0;
  const history = [], marks = [];
  const RULE_LABEL = { sync: "Synchroniser", level: "Niveler", separate: "Créer le flux" };

  // Jauges : valeur, échelle, sens (plus haut = mieux ?)
  const GAUGES = [
    { k: "thr", label: "Débit", unit: "véh./min", max: 90, good: "high" },
    { k: "tt", label: "Retard moyen", unit: "s vs route libre", max: 12, good: "low" },
    { k: "sd", label: "Irrégularité", unit: "s (écart-type)", max: 8, good: "low" },
    { k: "lost", label: "Refoulés à l'entrée", unit: "sur 20 s", max: 10, good: "low" },
  ];
  root.querySelector("[data-gauges]").innerHTML = GAUGES.map((g) => `
    <div class="gauge" data-g="${g.k}">
      <div class="k">${g.label}</div>
      <svg viewBox="0 0 120 70" aria-hidden="true">
        <path d="M12 62 A48 48 0 0 1 108 62" fill="none" stroke="var(--border)" stroke-width="11" stroke-linecap="round"/>
        <path class="val" d="M12 62 A48 48 0 0 1 108 62" fill="none" stroke="var(--nvne)" stroke-width="11" stroke-linecap="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/>
        <text x="60" y="58" text-anchor="middle" font-family="JetBrains Mono" font-size="18" font-weight="500" fill="var(--heading)" data-v>–</text>
      </svg>
      <div class="hint">${g.unit} · ${g.good === "high" ? "plus haut = mieux" : "plus bas = mieux"}</div>
    </div>`).join("");
  const mix = (q) => (q > 0.66 ? "var(--va)" : q > 0.33 ? "var(--amber)" : "var(--waste)");
  function setGauge(k, v, txt) {
    const g = GAUGES.find((x) => x.k === k), el = root.querySelector(`[data-g="${k}"]`);
    const pct = Math.max(0, Math.min(1, v / g.max));
    const quality = g.good === "high" ? pct : 1 - pct;
    const arc = el.querySelector("path.val");
    arc.setAttribute("stroke-dashoffset", String(100 - Math.max(2, pct * 100)));
    arc.setAttribute("stroke", mix(quality));
    el.querySelector("[data-v]").textContent = txt;
  }

  root.querySelectorAll("[data-r]").forEach((cb) => cb.addEventListener("change", () => {
    rules[cb.dataset.r] = cb.checked;
    marks.push({ t, label: `${cb.checked ? "+" : "−"} ${RULE_LABEL[cb.dataset.r]}`, on: cb.checked });
  }));

  function drawChart() {
    const pad = { l: 58, r: 12, t: 14, b: 22 }, w = CW - pad.l - pad.r, h = CH - pad.t - pad.b;
    const span = WINDOW, t0 = t - span, ymax = 90;
    cctx.clearRect(0, 0, CW, CH);
    cctx.font = "11px Inter, sans-serif";
    cctx.strokeStyle = cssVar("--border"); cctx.lineWidth = 1;
    [0, 20, 40, 60, 80].forEach((v) => {
      const y = pad.t + h - (v / ymax) * h;
      cctx.beginPath(); cctx.moveTo(pad.l, y); cctx.lineTo(pad.l + w, y); cctx.stroke();
      cctx.fillStyle = cssVar("--text-2"); cctx.textAlign = "right"; cctx.fillText(String(v), pad.l - 8, y + 4); cctx.textAlign = "left";
    });
    const X = (tt) => pad.l + ((tt - t0) / span) * w;
    marks.filter((m) => m.t >= t0).forEach((m, i) => {
      cctx.strokeStyle = m.on ? cssVar("--va") : cssVar("--waste"); cctx.setLineDash([4, 4]);
      cctx.beginPath(); cctx.moveTo(X(m.t), pad.t); cctx.lineTo(X(m.t), pad.t + h); cctx.stroke(); cctx.setLineDash([]);
      cctx.fillStyle = m.on ? cssVar("--va") : cssVar("--waste");
      cctx.fillText(m.label, Math.min(X(m.t) + 4, CW - 110), pad.t + 10 + (i % 3) * 13);
    });
    cctx.strokeStyle = cssVar("--slate"); cctx.lineWidth = 2.5; cctx.beginPath();
    let started = false;
    history.filter((p) => p.t >= t0).forEach((p) => {
      if (p.v === null) { started = false; return; }
      const x = X(p.t), y = pad.t + h - (Math.min(p.v, ymax) / ymax) * h;
      started ? cctx.lineTo(x, y) : cctx.moveTo(x, y);
      started = true;
    });
    cctx.stroke();
    cctx.fillStyle = cssVar("--text-2");
    cctx.fillText("il y a 1 min", pad.l, CH - 6);
    cctx.fillText("maintenant", CW - pad.r - 62, CH - 6);
    cctx.save(); cctx.translate(14, pad.t + h / 2); cctx.rotate(-Math.PI / 2); cctx.textAlign = "center";
    cctx.fillText("débit (véh./min)", 0, 0); cctx.restore();
  }

  function laneFor(type) {
    if (rules.separate) return TYPES[type].lane;
    return Math.floor(Math.random() * LANES);
  }

  function spawn() {
    const type = MIX[Math.floor(Math.random() * MIX.length)];
    const lane = laneFor(type);
    const blocker = cars.find((c) => c.lane === lane && c.x - c.len < 30);
    if (blocker) { lost.push(t); return false; }
    const T = TYPES[type];
    cars.push({ type, lane, x: 0, y: laneY(lane), v: T.vmax * 0.6, len: T.len, vmax: T.vmax * (rules.sync ? 0.97 + Math.random() * 0.06 : 0.8 + Math.random() * 0.4), t0: t, stop: 0, stopped: false });
    return true;
  }
  const laneY = (l) => ROAD_Y + l * LANE_H + LANE_H / 2;

  function update(dt) {
    t += dt;
    // Arrivées : régulières (nivelées) ou par rafales
    if (t >= nextSpawn) {
      spawn(); // si l'entrée est bouchée, le véhicule renonce : c'est du débit perdu
      if (rules.level) nextSpawn = t + 0.9;
      else if (burst > 0) { burst -= 1; nextSpawn = t + 0.08 + Math.random() * 0.1; }
      else if (Math.random() < 0.25) { burst = 3 + Math.floor(Math.random() * 4); nextSpawn = t + 0.1; }
      else nextSpawn = t + 0.8 + Math.random() * 2.8; // même demande moyenne, mais en rafales
    }
    for (let l = 0; l < LANES; l++) {
      const lane = cars.filter((c) => c.lane === l).sort((a, b) => b.x - a.x);
      lane.forEach((c, i) => {
        const lead = lane[i - 1];
        // Sans règles : arrêts et hésitations aléatoires (demi-tours, absence de marquage…)
        if (!rules.sync && c.stop <= 0 && Math.random() < dt * 0.22) c.stop = 0.4 + Math.random() * 1.1;
        let target = c.vmax;
        if (c.stop > 0) { c.stop -= dt; target = 0; }
        if (lead) {
          const gap = lead.x - lead.len - c.x - 8;
          target = Math.min(target, Math.max(0, gap * 1.6));
        }
        const acc = target > c.v ? 90 : 260;
        c.v += Math.sign(target - c.v) * Math.min(Math.abs(target - c.v), acc * dt);
        c.x += (c.v * scale * dt) / 1.6;
        c.stopped = c.v < 5;
      });
      // Changements de voie anarchiques quand il n'y a pas de règles
      if (!rules.sync && !rules.separate) {
        lane.forEach((c) => {
          if (Math.random() < dt * 0.15) {
            const nl = Math.max(0, Math.min(LANES - 1, c.lane + (Math.random() < 0.5 ? -1 : 1)));
            const free = !cars.some((o) => o !== c && o.lane === nl && Math.abs(o.x - c.x) < c.len + o.len);
            if (free) { c.lane = nl; c.stop = Math.max(c.stop, 0.25); }
          }
        });
      }
    }
    cars.forEach((c) => { c.y += (laneY(c.lane) - c.y) * Math.min(1, dt * 6); });
    cars = cars.filter((c) => {
      if (c.x - c.len > W) {
        const free = (W + c.len) / ((c.vmax * scale) / 1.6); // temps sur route libre
        exits.push({ at: t, tt: t - c.t0 - free });
        return false;
      }
      return true;
    });
    exits = exits.filter((e) => t - e.at < 20);
    lost = lost.filter((x) => t - x < 20);
    // Échantillon du débit (20 s glissantes) toutes les 0,5 s, y compris pendant le préchauffage
    if (t - lastSample >= 0.5) {
      const span = Math.min(20, t);
      history.push({ t, v: exits.length > 3 && span > 3 ? (exits.length / span) * 60 : null });
      lastSample = t;
      while (history.length && history[0].t < t - WINDOW - 5) history.shift();
    }
  }

  function draw() {
    const col = (v) => cssVar(v);
    ctx.clearRect(0, 0, W, H);
    // Route
    ctx.fillStyle = col("--surface");
    ctx.fillRect(0, ROAD_Y, W, LANES * LANE_H);
    ctx.strokeStyle = col("--border");
    ctx.lineWidth = 2;
    ctx.strokeRect(-2, ROAD_Y, W + 4, LANES * LANE_H);
    if (rules.sync || rules.separate) {
      ctx.setLineDash([18, 14]);
      ctx.strokeStyle = col("--text-2");
      for (let l = 1; l < LANES; l++) {
        ctx.beginPath(); ctx.moveTo(0, ROAD_Y + l * LANE_H); ctx.lineTo(W, ROAD_Y + l * LANE_H); ctx.stroke();
      }
      ctx.setLineDash([]);
    }
    ctx.font = "500 11px Inter, system-ui, sans-serif";
    ctx.fillStyle = col("--text-2");
    if (rules.separate) {
      ["Camions et bus", "Voitures et motos", "Vélos"].forEach((s, l) => ctx.fillText(s, 8, ROAD_Y + l * LANE_H + 13));
    }
    if (rules.level) {
      ctx.fillStyle = col("--va");
      ctx.beginPath(); ctx.arc(14, ROAD_Y - 14, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = col("--text-2");
      ctx.fillText("Entrée régulée", 28, ROAD_Y - 10);
    }
    cars.forEach((c) => {
      ctx.fillStyle = col(TYPES[c.type].color);
      const h = c.type === "camion" ? 22 : c.type === "voiture" ? 16 : 10;
      ctx.beginPath();
      const x = c.x - c.len, y = c.y - h / 2;
      ctx.roundRect ? ctx.roundRect(x, y, c.len, h, 4) : ctx.rect(x, y, c.len, h);
      ctx.fill();
      if (c.stopped) {
        ctx.fillStyle = col("--waste");
        ctx.fillRect(x - 3, y, 3, h);
      }
    });
    // Indicateurs (rafraîchis 4 fois par seconde)
    if (t - lastUi < 0.25 && lastUi >= 0) return;
    lastUi = t;
    const n = exits.length;
    const span = Math.min(20, t);
    if (n > 3 && span > 3) {
      const mean = exits.reduce((a, e) => a + e.tt, 0) / n;
      const sd = Math.sqrt(exits.reduce((a, e) => a + (e.tt - mean) ** 2, 0) / n);
      const thr = (n / span) * 60;
      setGauge("thr", thr, fmt(thr, 0));
      setGauge("tt", mean, fmt(mean));
      setGauge("sd", sd, fmt(sd));
    }
    setGauge("lost", lost.length, String(lost.length));
    drawChart();
  }

  function frame(now) {
    const dt = Math.min(now - last, 50) / 1000;
    last = now;
    update(dt);
    draw();
    if (visible) raf = requestAnimationFrame(frame);
  }

  function start() {
    visible = true;
    cancelAnimationFrame(raf);
    if (reducedMotion()) { for (let i = 0; i < 600; i++) update(1 / 30); lastUi = -1; draw(); return; }
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }
  // Préchauffage : la route roule déjà et la courbe couvre toute la fenêtre dès l'affichage.
  for (let i = 0; i < (WINDOW + 25) * 30; i++) update(1 / 30);
  whenVisible(root, start, () => { visible = false; cancelAnimationFrame(raf); });
  draw();
}
