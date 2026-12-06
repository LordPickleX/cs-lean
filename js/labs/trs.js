// Labos du module « TRS et TPM » : cascade des temps, exercice guidé, pyramide de la TPM.
import { fmt, esc } from "../util.js";

// Calcul de la cascade des temps (en minutes) d'après le cours.
export function trsCascade({ open = 480, pauses = 60, breakdown = 5, micro = 1, defects = 10, rate = 600 }) {
  const TO = open;
  const TR = TO - pauses;                          // arrêts programmés retirés
  const TF = TR - (TR / 60) * breakdown;           // arrêts non programmés : X min par heure
  const TN = TF - (TF / 30) * micro;               // pertes de rendement : X min toutes les 30 min
  const TU = TN * (1 - defects / 100);             // pertes qualité
  const perMin = rate / 60;
  return {
    TO, TR, TF, TN, TU,
    TD: TF / TR, TP: TN / TF, TQ: TU / TN, TRS: TU / TR,
    good: TU * perMin, perMin,
  };
}

/* =====================================================================
   1. Cascade des temps interactive
   ===================================================================== */
export function mountTrsCascade(root) {
  const v = { pauses: 60, breakdown: 5, micro: 1, defects: 10 };
  const DEMAND = 3500;
  const ctl = (k, label, min, max, step, unit) => `
    <label class="trs-ctl"><span>${label} : <strong class="mono" data-v="${k}"></strong> ${unit}</span>
      <input type="range" min="${min}" max="${max}" step="${step}" value="${v[k]}" data-k="${k}"></label>`;
  root.innerHTML = `
    <div class="lab-head"><span class="tag">Labo</span><h3>La cascade des temps : où se perd la capacité ?</h3></div>
    <p class="muted">Une machine de capacité théorique <strong>600 pièces / heure</strong>, ouverte <strong>8 h</strong>. Le client demande
    <strong>${fmt(DEMAND, 0)} pièces par jour</strong>. Règle les pertes et regarde le TRS et la production de pièces bonnes.</p>
    <div class="grid grid-2" style="gap:10px 24px">
      ${ctl("pauses", "Arrêts programmés (pauses)", 0, 120, 10, "min")}
      ${ctl("breakdown", "Arrêts non programmés", 0, 15, 1, "min / heure")}
      ${ctl("micro", "Micro-arrêts", 0, 5, 0.5, "min / 30 min")}
      ${ctl("defects", "Pièces non conformes", 0, 25, 1, "%")}
    </div>
    <div class="cascade" data-cascade></div>
    <div class="metrics">
      <div class="metric"><div class="k">Disponibilité TD</div><div class="v" data-m="TD"></div></div>
      <div class="metric"><div class="k">Performance TP</div><div class="v" data-m="TP"></div></div>
      <div class="metric"><div class="k">Qualité TQ</div><div class="v" data-m="TQ"></div></div>
      <div class="metric"><div class="k">TRS</div><div class="v" data-m="TRS"></div></div>
      <div class="metric"><div class="k">Pièces bonnes / jour</div><div class="v" data-m="good"></div></div>
    </div>
    <div class="callout" data-verdict style="margin-top:14px"><p></p></div>
    <div class="lab-controls"><button class="btn btn-ghost btn-sm" data-reset>Revenir au cas de départ</button></div>`;

  function draw() {
    const r = trsCascade(v);
    Object.keys(v).forEach((k) => (root.querySelector(`[data-v="${k}"]`).textContent = fmt(v[k], 1)));
    const rows = [
      { k: "TO", l: "Temps d'ouverture", val: r.TO, loss: null },
      { k: "TR", l: "Temps requis", val: r.TR, loss: { l: "AP : arrêts programmés", v: r.TO - r.TR, c: "var(--nvne)" } },
      { k: "TF", l: "Temps de fonctionnement", val: r.TF, loss: { l: "ANP : pannes, changements de série…", v: r.TR - r.TF, c: "var(--waste)" } },
      { k: "TN", l: "Temps net", val: r.TN, loss: { l: "PR : micro-arrêts, cadence", v: r.TF - r.TN, c: "var(--amber)" } },
      { k: "TU", l: "Temps utile", val: r.TU, loss: { l: "PQ : défauts, démarrage", v: r.TN - r.TU, c: "#9B59B6" } },
    ];
    root.querySelector("[data-cascade]").innerHTML = rows.map((row) => `
      <div class="cas-row">
        <div class="cas-label"><strong>${row.k}</strong> <span class="muted">${row.l}</span></div>
        <div class="cas-bar">
          <span class="cas-fill" style="width:${(row.val / r.TO) * 100}%"><b>${fmt(row.val, 1)} min</b></span>
          ${row.loss && row.loss.v > 0.05 ? `<span class="cas-loss" style="width:${(row.loss.v / r.TO) * 100}%;background:${row.loss.c}" title="${esc(row.loss.l)}"></span>` : ""}
        </div>
        <div class="cas-note muted">${row.loss ? `${esc(row.loss.l)} : −${fmt(row.loss.v, 1)} min` : "ce qui est théoriquement disponible"}</div>
      </div>`).join("");
    const pct = (x) => `${fmt(x * 100, 1)} <small>%</small>`;
    root.querySelector('[data-m="TD"]').innerHTML = pct(r.TD);
    root.querySelector('[data-m="TP"]').innerHTML = pct(r.TP);
    root.querySelector('[data-m="TQ"]').innerHTML = pct(r.TQ);
    root.querySelector('[data-m="TRS"]').innerHTML = pct(r.TRS);
    root.querySelector('[data-m="good"]').innerHTML = `<span class="${r.good >= DEMAND ? "ok-cell" : "ko-cell"}">${fmt(r.good, 0)}</span>`;
    const box = root.querySelector("[data-verdict]");
    const need = DEMAND / r.perMin; // minutes utiles nécessaires
    const losses = [["les arrêts non programmés", r.TR - r.TF], ["les micro-arrêts", r.TF - r.TN], ["la non-qualité", r.TN - r.TU]].sort((a, b) => b[1] - a[1]);
    box.className = r.good >= DEMAND ? "callout" : "callout waste";
    box.querySelector("p").innerHTML = r.good >= DEMAND
      ? `<strong>✓ La demande est tenue</strong> : ${fmt(r.good, 0)} pièces bonnes pour ${fmt(DEMAND, 0)} demandées. TRS attendu pour cette demande : ${fmt(need, 0)} / ${fmt(r.TR, 0)} = ${fmt((need / r.TR) * 100, 1)} %.`
      : `<strong>La demande n'est pas tenue</strong> : il faut ${fmt(need, 0)} min de temps utile, la machine n'en donne que ${fmt(r.TU, 1)}.
        La plus grosse perte vient de <strong>${losses[0][0]}</strong> (${fmt(losses[0][1], 1)} min) : c'est là qu'il faut agir en premier.`;
  }
  root.querySelectorAll("[data-k]").forEach((inp) => inp.addEventListener("input", () => { v[inp.dataset.k] = +inp.value; draw(); }));
  root.querySelector("[data-reset]").addEventListener("click", () => {
    Object.assign(v, { pauses: 60, breakdown: 5, micro: 1, defects: 10 });
    root.querySelectorAll("[data-k]").forEach((inp) => (inp.value = v[inp.dataset.k]));
    draw();
  });
  draw();
}

/* =====================================================================
   2. Exercice guidé : la machine neuve
   ===================================================================== */
export function mountTrsExercise(root) {
  const r = trsCascade({});
  const steps = [
    { k: "TR", q: "Temps requis (min)", a: r.TR, tol: 0.5, why: "480 − 2 × 30 = 420 min : les pauses sont des arrêts programmés." },
    { k: "TF", q: "Temps de fonctionnement (min)", a: r.TF, tol: 0.5, why: "7 heures requises × 5 min de panne = 35 min : 420 − 35 = 385 min." },
    { k: "TN", q: "Temps net (min)", a: r.TN, tol: 0.6, why: "1 min de micro-arrêt toutes les 30 min : 385 − 385 ÷ 30 = 372,2 min." },
    { k: "TU", q: "Temps utile (min)", a: r.TU, tol: 0.6, why: "90 % du temps net est bon : 0,9 × 372,2 = 335 min." },
    { k: "TRS", q: "TRS réel (%)", a: r.TRS * 100, tol: 0.3, why: "TU ÷ TR = 335 ÷ 420 = 79,8 %." },
    { k: "good", q: "Pièces bonnes par jour", a: r.good, tol: 12, why: "335 min × 10 pièces / min = 3 350 pièces < 3 500 : la demande n'est pas tenue." },
  ];
  root.innerHTML = `
    <div class="lab-head"><span class="tag">Exercice</span><h3>La machine neuve : peut-elle livrer 3 500 pièces par jour ?</h3></div>
    <div class="card info" style="margin-bottom:12px"><ul style="margin:0">
      <li>Capacité théorique : <strong>600 pièces / heure</strong>. Ouverture : <strong>8 h</strong>, avec <strong>2 pauses de 30 min</strong> programmées.</li>
      <li>Arrêts non programmés : <strong>5 min toutes les heures</strong> (sur le temps requis).</li>
      <li>Micro-arrêts : <strong>1 min toutes les 30 min</strong> (sur le temps de fonctionnement).</li>
      <li><strong>10 %</strong> des pièces produites ne sont pas bonnes.</li></ul></div>
    <div class="steps-grid">
      ${steps.map((s, i) => `<div class="card" data-s="${i}" style="padding:12px 14px">
        <div style="font-weight:600;margin-bottom:6px">${i + 1}. ${esc(s.q)}</div>
        <div class="answer-row"><input type="text" inputmode="decimal" aria-label="${esc(s.q)}" placeholder="?">
          <button class="btn btn-primary btn-sm" data-c>Vérifier</button><button class="btn btn-ghost btn-sm" data-show>Corrigé</button><span data-r></span></div>
        <div class="muted" data-why style="font-size:.88rem;margin-top:6px"></div></div>`).join("")}
    </div>
    <p class="lab-foot">TRS attendu pour tenir la demande : 3 500 pièces = 350 min utiles, soit 350 ÷ 420 = <strong>83,3 %</strong>.
    Pour t'entraîner avec d'autres chiffres : <a href="#/formules?ex=trs">exercices TRS générés au hasard →</a></p>`;
  root.querySelectorAll("[data-s]").forEach((card) => {
    const s = steps[+card.dataset.s];
    const inp = card.querySelector("input"), res = card.querySelector("[data-r]"), why = card.querySelector("[data-why]");
    const check = () => {
      const x = parseFloat(inp.value.replace(/\s/g, "").replace(",", "."));
      if (Number.isNaN(x)) { res.innerHTML = `<span class="muted">Entre un nombre.</span>`; return; }
      const ok = Math.abs(x - s.a) <= s.tol;
      res.innerHTML = ok ? `<span class="result-ok pop">✓</span>` : `<span class="result-ko pop">✗ ${fmt(s.a, 1)}</span>`;
      why.textContent = s.why;
    };
    card.querySelector("[data-c]").addEventListener("click", check);
    inp.addEventListener("keydown", (e) => { if (e.key === "Enter") check(); });
    card.querySelector("[data-show]").addEventListener("click", () => { why.textContent = s.why; res.innerHTML = `<span class="muted mono">${fmt(s.a, 1)}</span>`; });
  });
}

/* =====================================================================
   3. TPM : agir sur les signaux faibles
   ===================================================================== */
export function mountTpmPyramid(root) {
  let after = false;
  const LV = [
    { n: 1, l: "arrêt grave" }, { n: 10, l: "arrêts importants" }, { n: 100, l: "arrêts mineurs" }, { n: 1000, l: "signaux annonciateurs" },
  ];
  root.innerHTML = `
    <div class="lab-head"><span class="tag">Schéma</span><h3>La pyramide des arrêts : où porter les plans d'actions ?</h3></div>
    <div class="lab-controls"><div class="seg" role="group" aria-label="Avant ou après la TPM">
      <button data-a="0" aria-pressed="true">Avant la TPM</button><button data-a="1" aria-pressed="false">Après la TPM</button></div></div>
    <div class="grid grid-2" style="gap:20px;align-items:center">
      <svg viewBox="0 0 460 280" data-pyr role="img" aria-label="Pyramide des arrêts"></svg>
      <div data-text></div>
    </div>`;
  function draw() {
    let s = "";
    LV.forEach((lv, i) => {
      const y = 20 + i * 62, half = 40 + i * 42, h = 54;
      const target = after ? i === 3 : i === 0;
      s += `<path d="M${170 - half} ${y + h}L${170 - half + 22} ${y}H${170 + half - 22}L${170 + half} ${y + h}Z" fill="${target ? "var(--va)" : "var(--surface-2)"}" stroke="var(--slate)" stroke-width="1.5"/>
        <text x="170" y="${y + 24}" text-anchor="middle" font-family="JetBrains Mono" font-size="15" font-weight="500" fill="${target ? "#fff" : "var(--heading)"}">${lv.n}</text>
        <text x="170" y="${y + 42}" text-anchor="middle" font-size="11.5" fill="${target ? "#fff" : "var(--text-2)"}">${lv.l}</text>`;
    });
    const ty = after ? 20 + 3 * 62 + 27 : 47;
    s += `<path d="M452 ${ty}H${after ? 346 : 214}" stroke="var(--amber)" stroke-width="4" marker-end="url(#tpm-a)"/>
      <defs><marker id="tpm-a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--amber)"/></marker></defs>
      <text x="452" y="${ty - 10}" text-anchor="end" font-size="12" font-weight="700" fill="var(--heading)">Plans d'actions</text>`;
    root.querySelector("[data-pyr]").innerHTML = s;
    root.querySelector("[data-text]").innerHTML = after
      ? `<h4 style="margin-top:0">Après la TPM</h4><p>Les exploitants, qui connaissent leurs installations, traitent les <strong>signaux annonciateurs</strong>
        (bruit, fuite, échauffement, vis desserrée…) <strong>avant</strong> qu'ils ne deviennent des arrêts. On agit à la base de la pyramide, là où les
        problèmes sont nombreux, petits et peu coûteux à traiter.</p>`
      : `<h4 style="margin-top:0">Avant la TPM</h4><p>On ne réagit qu'aux <strong>arrêts graves</strong>, au sommet de la pyramide : la maintenance « pompier »
        répare après coup. Les centaines de petits signaux qui annonçaient la panne sont restés invisibles.</p>`;
  }
  root.querySelectorAll("[data-a]").forEach((b) => b.addEventListener("click", () => {
    after = b.dataset.a === "1";
    root.querySelectorAll("[data-a]").forEach((x) => x.setAttribute("aria-pressed", x === b));
    draw();
  }));
  draw();
}
