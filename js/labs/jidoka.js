// Labos du module « Jidoka » : arrêt au premier défaut, 5 pourquoi, Ishikawa.
import { setupCanvas, cssVar, fmt, whenVisible, reducedMotion, esc, shuffle } from "../util.js";

/* =====================================================================
   1. Arrêter au premier défaut ou contrôler à la fin ?
   ===================================================================== */
export function mountDefectLine(root) {
  // Deux géométries : large (bureau) et compacte (téléphone, polices plus grandes, sans défilement horizontal).
  const LAYOUTS = {
    wide: { W: 900, H: 210, X0: 40, XE: 860, Y: 120, px: [150, 350, 550, 770], bw: 42, bt: 70, bb: 26, dot: 84, ps: 14, f: 1, wrap: false },
    compact: { W: 480, H: 222, X0: 14, XE: 466, Y: 150, px: [78, 186, 294, 408], bw: 46, bt: 80, bb: 26, dot: 94, ps: 10, f: 1.35, wrap: true },
  };
  const NAMES = ["Poste 1", "Poste 2", "Poste 3", "Contrôle final"];
  let G, W, H, X0, XE, P, Y;
  const pickLayout = () => ((root.clientWidth || window.innerWidth) < 560 ? "compact" : "wide");
  let mode = "final", stock = 8, raf = null, visible = true, running = false, layoutKey = null;
  const runs = [];
  root.innerHTML = `
    <div class="lab-head"><span class="tag">Labo</span><h3>Contrôler à la fin, ou ne jamais transmettre un défaut ?</h3></div>
    <p class="muted">Une ligne produit une pièce par seconde. À un moment imprévu, l'outil du <strong>poste 2</strong> se dérègle :
    toutes ses pièces deviennent défectueuses. Compare un <strong>contrôle final</strong> avec le <strong>jidoka</strong> : le poste 2
    contrôle son propre travail et déclenche l'andon au premier défaut.</p>
    <div class="lab-controls">
      <div class="seg" role="group" aria-label="Organisation de la qualité" data-k="mode">
        <button data-v="final" aria-pressed="true">Contrôle final</button>
        <button data-v="jidoka" aria-pressed="false">Jidoka : arrêt au premier défaut</button>
      </div>
      <label style="flex:1 1 240px">En-cours entre le poste 2 et le contrôle : <strong class="mono" data-sv></strong>
        <input type="range" min="2" max="20" value="${stock}" data-stock style="flex:1"></label>
    </div>
    <div class="canvas-box"><canvas aria-label="Animation d'une ligne avec un défaut"></canvas></div>
    <div class="lab-controls">
      <button class="btn btn-primary" data-run>▶ Lancer</button>
      <div class="legend"><span><i style="background:var(--va)"></i>Pièce bonne</span><span><i style="background:var(--waste)"></i>Pièce défectueuse</span></div>
    </div>
    <div class="metrics">
      <div class="metric"><div class="k">Pièces défectueuses produites</div><div class="v" data-m="bad">–</div></div>
      <div class="metric"><div class="k">Détecté par</div><div class="v" data-m="who" style="font-size:1rem">–</div></div>
      <div class="metric"><div class="k">Délai de détection</div><div class="v" data-m="delay">–</div></div>
    </div>
    <div class="table-wrap" hidden data-tw style="margin-top:12px"><table class="data"><thead><tr><th>Essai</th><th>Organisation</th><th>En-cours</th><th>Pièces défectueuses</th></tr></thead><tbody></tbody></table></div>
    <p class="lab-foot" data-foot>Lance un essai en contrôle final, puis en jidoka. Fais ensuite varier l'en-cours.</p>`;
  const canvas = root.querySelector("canvas");
  let ctx;
  function applyLayout() {
    const k = pickLayout();
    if (k === layoutKey) return;
    layoutKey = k; G = LAYOUTS[k];
    ({ W, H, X0, XE, Y } = G);
    P = G.px.map((x, i) => ({ x, l: NAMES[i] }));
    ctx = setupCanvas(canvas, W, H);
  }
  applyLayout();
  const font = (w, size, fam = "Inter") => `${w} ${Math.round(size * G.f)}px ${fam}, sans-serif`;

  let pieces = [], t = 0, t0 = 0, spawnT = 0, defectAt = 0, stopped = null, badCount = 0;
  const spacing = () => (P[3].x - P[1].x) / stock;          // px entre deux pièces
  const speed = () => spacing();                              // 1 pièce par seconde

  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = cssVar("--border"); ctx.fillRect(X0, Y + 14, XE - X0, 6);
    P.forEach((p, i) => {
      if (i === 3 && mode === "jidoka") ctx.globalAlpha = 0.35;
      ctx.fillStyle = cssVar("--surface"); ctx.strokeStyle = cssVar("--slate"); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(p.x - G.bw, Y - G.bt, G.bw * 2, G.bt - G.bb, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = cssVar("--heading"); ctx.font = font(600, 12, "Poppins"); ctx.textAlign = "center";
      const mid = Y - (G.bt + G.bb) / 2 + 4 * G.f;
      const words = i === 3 ? p.l.split(" ") : [p.l];
      words.forEach((w, k) => ctx.fillText(w, p.x, mid + (k - (words.length - 1) / 2) * 15 * G.f));
      // andon
      const red = stopped && stopped.at === i;
      ctx.fillStyle = red ? cssVar("--waste") : cssVar("--va");
      ctx.beginPath(); ctx.arc(p.x, Y - G.dot, 8 * G.f, 0, 7); ctx.fill();
      if (red) {
        ctx.fillStyle = cssVar("--waste"); ctx.font = font(700, 11);
        if (G.wrap) ctx.fillText("ANDON : ARRÊT", Math.min(p.x, W - 70 * G.f), Y - G.dot - 16 * G.f);
        else { ctx.textAlign = "left"; ctx.fillText("ANDON : ARRÊT", p.x + 14, Y - 80); ctx.textAlign = "center"; }
      }
      ctx.globalAlpha = 1;
    });
    if (mode === "jidoka") { ctx.fillStyle = cssVar("--va"); ctx.font = font(600, 11); ctx.textAlign = "center"; ctx.fillText("autocontrôle", P[1].x, Y - 10 - (G.wrap ? 0 : 4)); }
    pieces.forEach((pc) => {
      ctx.fillStyle = pc.bad ? cssVar("--waste") : cssVar("--va");
      ctx.beginPath(); ctx.roundRect(pc.x - G.ps / 2, Y + 14 - G.ps, G.ps, G.ps, 3); ctx.fill();
    });
    ctx.textAlign = "left"; ctx.fillStyle = cssVar("--text-2"); ctx.font = font(400, 12);
    ctx.fillText(`Temps : ${fmt(Math.max(0, t - t0), 1)} s`, X0, 24);
    if (stopped) {
      ctx.fillStyle = cssVar("--waste"); ctx.font = font(600, 12);
      const msg = `Ligne arrêtée : ${badCount} pièce(s) défectueuse(s) à trier${G.wrap ? "" : " ou retoucher"}`;
      if (G.wrap) ctx.fillText(msg, X0, Y + 50); else ctx.fillText(msg, X0 + 130, 24);
    }
  }

  function step(dt) {
    if (stopped) return;
    t += dt;
    if (t >= spawnT) { pieces.push({ x: X0, bad: false, passed2: false }); spawnT += 1; }
    const v = speed();
    pieces.forEach((pc) => {
      pc.x += v * dt;
      if (!pc.passed2 && pc.x >= P[1].x) {
        pc.passed2 = true;
        if (t >= defectAt) { pc.bad = true; badCount++; if (mode === "jidoka") stopped = { at: 1, t }; }
      }
      if (pc.bad && mode === "final" && pc.x >= P[3].x && !stopped) stopped = { at: 3, t };
    });
    pieces = pieces.filter((pc) => pc.x < XE + 10);
  }

  function finish() {
    const set = (k, v) => (root.querySelector(`[data-m="${k}"]`).innerHTML = v);
    set("bad", `<span class="${badCount > 1 ? "ko-cell" : "ok-cell"}">${badCount}</span>`);
    set("who", stopped.at === 1 ? "le poste 2 (autocontrôle)" : "le contrôle final");
    set("delay", `${fmt(stopped.t - defectAt, 1)} <small>s</small>`);
    runs.push({ mode, stock, bad: badCount });
    const tw = root.querySelector("[data-tw]"); tw.hidden = false;
    tw.querySelector("tbody").innerHTML = runs.map((r, i) => `<tr><td>${i + 1}</td><td>${r.mode === "final" ? "Contrôle final" : "Jidoka"}</td><td class="num">${r.stock}</td><td class="num ${r.bad > 1 ? "ko-cell" : "ok-cell"}">${r.bad}</td></tr>`).join("");
    root.querySelector("[data-foot]").innerHTML = mode === "final"
      ? `Le défaut a voyagé jusqu'au contrôle : <strong>toutes les pièces en cours</strong> entre le poste 2 et le contrôle sont touchées. Plus il y a d'en-cours, plus la facture est lourde : le stock cache aussi les défauts.`
      : `<strong>Un seul défaut</strong> : le poste 2 arrête la ligne et alerte (andon). On traite la cause à la source (genchi genbutsu, 5 pourquoi), puis on repart. Le défaut n'est jamais transmis au poste suivant.`;
  }

  function run() {
    cancelAnimationFrame(raf);
    applyLayout();
    running = true;
    pieces = []; t = 0; spawnT = 0; stopped = null; badCount = 0; defectAt = Infinity;
    // la ligne est déjà pleine au démarrage
    const n = Math.ceil(((XE - X0) / speed() + 1) / 0.25);
    for (let i = 0; i < n; i++) step(0.25);
    t0 = t;
    defectAt = t + 5 + Math.random() * 4;
    let last = performance.now();
    const frame = (now) => {
      if (!root.isConnected) return;
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)) * 2; last = Math.max(last, now);
      if (visible) { if (reducedMotion()) { while (!stopped) step(0.05); } else step(dt); draw(); }
      if (stopped) { running = false; draw(); finish(); return; }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
  }

  root.querySelectorAll('[data-k="mode"] button').forEach((b) => b.addEventListener("click", () => {
    mode = b.dataset.v;
    root.querySelectorAll('[data-k="mode"] button').forEach((x) => x.setAttribute("aria-pressed", x === b));
    draw();
  }));
  const sv = root.querySelector("[data-sv]");
  const sIn = root.querySelector("[data-stock]");
  sIn.addEventListener("input", () => { stock = +sIn.value; sv.textContent = `${stock} pièces`; });
  sv.textContent = `${stock} pièces`;
  root.querySelector("[data-run]").addEventListener("click", run);
  whenVisible(root, () => (visible = true), () => (visible = false));
  // Rotation de l'écran : on change de géométrie entre deux essais (pas pendant un essai).
  const onResize = () => { if (!root.isConnected) return window.removeEventListener("resize", onResize); if (!running && pickLayout() !== layoutKey) { applyLayout(); pieces = []; draw(); } };
  window.addEventListener("resize", onResize);
  draw();
}

/* =====================================================================
   2. Les 5 pourquoi, pas à pas
   ===================================================================== */
const WHYS = [
  ["Pourquoi ai-je oublié de fermer la porte à clef ?", "J'étais pressé."],
  ["Pourquoi étais-je pressé ?", "Je me suis levé en retard."],
  ["Pourquoi me suis-je levé en retard ?", "J'étais trop fatigué."],
  ["Pourquoi étais-je trop fatigué ?", "Je me suis couché tard."],
  ["Pourquoi me suis-je couché tard ?", "J'ai regardé un match en direct très tard à la télévision."],
];
export function mountFiveWhys(root) {
  let k = 0, reversed = false;
  root.innerHTML = `
    <div class="lab-head"><span class="tag">Pas à pas</span><h3>5 pourquoi : « J'ai oublié de fermer ma porte à clef ce matin ! »</h3></div>
    <ol class="whys" data-list></ol>
    <div class="lab-controls">
      <button class="btn btn-primary" data-next>Pourquoi ?</button>
      <button class="btn btn-ghost" data-test hidden>Faire le test du « donc »</button>
      <button class="btn btn-ghost btn-sm" data-reset>Recommencer</button>
    </div>
    <div data-out></div>`;
  const list = root.querySelector("[data-list]"), out = root.querySelector("[data-out]");
  function draw() {
    list.innerHTML = WHYS.slice(0, k).map(([q, a], i) => `<li class="reveal"><span class="muted">${i + 1}. ${esc(q)}</span><strong>${esc(a)}</strong></li>`).join("");
    root.querySelector("[data-next]").hidden = k >= WHYS.length;
    root.querySelector("[data-test]").hidden = k < WHYS.length;
    out.innerHTML = k < WHYS.length ? "" : `
      <div class="callout reveal" style="margin-top:8px"><p><strong>Cause racine :</strong> le coucher tardif. <strong>Solution :</strong> enregistrer le match ou le regarder en replay,
      et <strong>standardiser</strong> pour les prochaines émissions tardives. Fermer la porte « en faisant attention » ne traiterait que le symptôme.</p></div>
      ${reversed ? `<div class="card info reveal" style="margin-top:10px"><p style="margin:0">${[...WHYS].reverse().map(([, a]) => esc(a.replace(/\.$/, ""))).join(" <strong>donc</strong> ")} <strong>donc</strong> j'ai oublié de fermer la porte.</p>
        <p class="muted" style="margin:8px 0 0">Relue à l'envers avec « donc », la chaîne tient debout : chaque cause entraîne bien la suivante.</p></div>` : ""}`;
  }
  root.querySelector("[data-next]").addEventListener("click", () => { k++; draw(); });
  root.querySelector("[data-test]").addEventListener("click", () => { reversed = true; draw(); });
  root.querySelector("[data-reset]").addEventListener("click", () => { k = 0; reversed = false; draw(); });
  draw();
}

/* =====================================================================
   3. Ishikawa : classer les causes d'une savonnerie (5M)
   ===================================================================== */
const MS = [
  { v: "matiere", l: "Matière", top: true },
  { v: "methode", l: "Méthode", top: true },
  { v: "milieu", l: "Milieu", top: true },
  { v: "materiel", l: "Matériel", top: false },
  { v: "mo", l: "Main-d'œuvre", top: false },
];
const CAUSES = [
  { t: "Glycérine de qualité insuffisante", a: "matiere" },
  { t: "Deux qualités d'essence pour parfumer", a: "matiere" },
  { t: "Étiquettes qui ne collent pas", a: "matiere" },
  { t: "Sachets d'emballage souvent abîmés", a: "matiere" },
  { t: "Mise en sachet trop longue", a: "methode" },
  { t: "Empaquetage trop complexe", a: "methode" },
  { t: "Étiquettes sans la composition des produits", a: "methode" },
  { t: "Températures trop hautes dans l'atelier", a: "milieu" },
  { t: "Portes de l'atelier qui ne ferment pas", a: "milieu" },
  { t: "Manque de ventilation dans les locaux", a: "milieu" },
  { t: "Caisses de stockage inadaptées", a: "materiel" },
  { t: "Machine à ébavurer en panne", a: "materiel" },
  { t: "Machines de production mal nettoyées", a: "materiel" },
  { t: "Absentéisme, recours à l'intérim", a: "mo" },
  { t: "Personnel pas assez formé", a: "mo" },
];

function fishbone(byM) {
  const W = 960, H = 380, spineY = 190, headX = 830;
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Diagramme d'Ishikawa">
    <path d="M30 ${spineY}H${headX}" stroke="var(--slate)" stroke-width="4"/>
    <path d="M${headX} ${spineY - 34}L${W - 10} ${spineY}L${headX} ${spineY + 34}Z" fill="var(--waste)"/>
    <text x="${headX + 52}" y="${spineY - 4}" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">Retours</text>
    <text x="${headX + 52}" y="${spineY + 12}" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">en hausse</text>`;
  const tops = MS.filter((m) => m.top), bots = MS.filter((m) => !m.top);
  const place = (m, i, top) => {
    const xEnd = 335 + i * 235, xStart = xEnd - 110;
    const y0 = top ? 30 : H - 30;
    s += `<path d="M${xStart} ${y0}L${xEnd} ${spineY}" stroke="var(--slate)" stroke-width="2.5"/>
      <rect x="${xStart - 60}" y="${top ? y0 - 24 : y0 + 4}" width="120" height="22" rx="11" fill="var(--slate)"/>
      <text x="${xStart}" y="${top ? y0 - 9 : y0 + 19}" text-anchor="middle" font-size="12" font-weight="600" fill="#fff" font-family="Poppins">${m.l}</text>`;
    (byM[m.v] || []).forEach((c, k) => {
      const f = (k + 1) / ((byM[m.v].length || 1) + 1);
      const x = xStart + (xEnd - xStart) * f, y = y0 + (spineY - y0) * f;
      s += `<path d="M${x - 8} ${y}H${x}" stroke="var(--slate)" stroke-width="1.5"/>
        <text x="${x - 12}" y="${y + 4}" text-anchor="end" font-size="10.5" fill="${c.ok === false ? "var(--waste)" : "var(--heading)"}">${esc(c.t)}${c.ok === false ? " ✗" : ""}</text>`;
    });
  };
  tops.forEach((m, i) => place(m, i, true));
  bots.forEach((m, i) => place(m, i + 0.5, false));
  return s + "</svg>";
}

// Version téléphone : arête verticale, branches alternées à gauche et à droite, tête en bas (texte lisible).
function fishboneVertical(byM) {
  const order = ["matiere", "materiel", "methode", "mo", "milieu"].map((v) => MS.find((m) => m.v === v));
  return `<div class="fish-v" role="img" aria-label="Diagramme d'Ishikawa">
    ${order.map((m, i) => {
      const list = byM[m.v] || [];
      return `<div class="fv-row ${i % 2 ? "right" : "left"}"><div class="fv-bone"><span class="fv-m">${m.l}</span>
        ${list.length ? `<ul>${list.map((c) => `<li class="${c.ok === false ? "ko" : ""}">${esc(c.t)}${c.ok === false ? " ✗" : ""}</li>`).join("")}</ul>` : `<p class="fv-empty">…</p>`}
      </div></div>`;
    }).join("")}
    <div class="fv-head">Retours en hausse</div></div>`;
}

export function mountIshikawa(root) {
  const items = shuffle(CAUSES);
  const ans = {};
  root.innerHTML = `
    <div class="lab-head"><span class="tag">Exercice</span><h3>Ishikawa : une savonnerie reçoit de plus en plus de retours</h3></div>
    <p class="muted">Une enquête auprès des clients et du personnel a fait ressortir 15 causes. Range chacune dans un des 5M :
    le diagramme se remplit au fur et à mesure. Puis vérifie avec le corrigé proposé.</p>
    <div class="scene-wrap" data-fish style="margin-bottom:14px"></div>
    <div class="sorter">
      ${items.map((c, i) => `<div class="sort-item" data-i="${i}"><span class="txt">${esc(c.t)}</span>
        <div class="seg" role="group" aria-label="Catégorie">${MS.map((m) => `<button data-v="${m.v}" aria-pressed="false">${m.l}</button>`).join("")}</div><span class="fb"></span></div>`).join("")}
    </div>
    <div class="lab-controls"><button class="btn btn-primary" data-check disabled>Vérifier</button><span class="mono" data-score></span></div>
    <div class="callout slate" data-note hidden><p><strong>Le classement se discute :</strong> l'important est l'argumentation (une étiquette sans composition
    peut aussi relever de la matière). Une cause citée par plusieurs équipes devient une branche prioritaire. Sur chaque branche, on demande ensuite « pourquoi ? ».</p></div>`;
  const fish = root.querySelector("[data-fish]");
  let lastChecked = false;
  const draw = (checked) => {
    lastChecked = checked;
    const byM = {};
    items.forEach((c, i) => { if (ans[i]) (byM[ans[i]] ||= []).push({ t: c.t, ok: checked ? ans[i] === c.a : undefined }); });
    fish.innerHTML = (fish.clientWidth || window.innerWidth) < 560 ? fishboneVertical(byM) : fishbone(byM);
  };
  const onResize = () => { if (!root.isConnected) return window.removeEventListener("resize", onResize); draw(lastChecked); };
  window.addEventListener("resize", onResize);
  root.querySelectorAll(".sort-item").forEach((row) => row.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    row.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
    ans[row.dataset.i] = b.dataset.v;
    row.classList.remove("ok", "ko");
    root.querySelector("[data-check]").disabled = Object.keys(ans).length < items.length;
    draw(false);
  }));
  root.querySelector("[data-check]").addEventListener("click", () => {
    let ok = 0;
    root.querySelectorAll(".sort-item").forEach((row) => {
      const c = items[row.dataset.i], good = ans[row.dataset.i] === c.a;
      ok += good;
      row.classList.toggle("ok", good); row.classList.toggle("ko", !good);
      row.querySelector(".fb").innerHTML = good ? "✓" : `✗ Corrigé proposé : <strong>${MS.find((m) => m.v === c.a).l}</strong>.`;
    });
    root.querySelector("[data-score]").textContent = `${ok} / ${items.length} comme le corrigé`;
    root.querySelector("[data-note]").hidden = false;
    draw(true);
  });
  draw(false);
}
