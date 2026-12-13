// Chapitre 6 (Six Sigma) : exercices interactifs partagés par les modules Statistiques de base,
// Introduction au Six Sigma et Utilisation des données.
import { esc } from "../util.js";
import { fr } from "./cartographier.js";

/* ---------------- Outils numériques ---------------- */
import { pdf, phi, dpmoFromSigma, mean, sdev, median, quartile, modes } from "../data/normal.js";
export { pdf, phi, dpmoFromSigma, mean, sdev, median, quartile, modes };
// Tirage gaussien (Box-Muller) à partir d'un générateur uniforme.
export function gauss(rand = Math.random) {
  let u = 0; while (!u) u = rand();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rand());
}
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const sfr = (n, d) => fr(n, d).replace(/^-/, "−");
const kpi = (label, value, sub = "", cls = "") => `<div class="mf-kpi ${cls}"><span>${label}</span><b>${value}</b>${sub ? `<small>${sub}</small>` : ""}</div>`;

/* =====================================================================
   1. Moyenne ou médiane ? Une valeur extrême tire la moyenne.
   ===================================================================== */
export function mountCentral(root) {
  const base = [4, 5, 5, 6, 6, 6, 7, 8];
  root.innerHTML = `
    <div class="lab-head"><span class="tag">Manipuler</span><h3>Moyenne ou médiane ?</h3></div>
    <p class="muted">Le temps d'attente de neuf clients à un guichet, en minutes. Fais varier le temps du neuvième client : qu'est-ce qui bouge ?</p>
    <label class="ss-range">Neuvième client : <b class="mono" data-v></b><input type="range" min="3" max="45" value="7" data-r aria-label="Temps du neuvième client"></label>
    <div data-chart></div>
    <div class="mf-kpis ss-kpis" data-k></div>
    <div data-fb aria-live="polite"></div>`;
  const r = root.querySelector("[data-r]");
  function render() {
    const last = +r.value, vals = [...base, last], m = mean(vals), md = median(vals), mo = modes(vals);
    root.querySelector("[data-v]").textContent = `${last} min`;
    const X = (v) => 16 + (v / 46) * 328, stack = new Map();
    const dots = vals.map((v, i) => {
      const k = stack.get(v) || 0; stack.set(v, k + 1);
      return `<circle cx="${X(v)}" cy="${92 - k * 13}" r="5.5" fill="${i === vals.length - 1 ? "var(--waste)" : "var(--slate)"}"/>`;
    }).join("");
    const ticks = [0, 10, 20, 30, 40].map((t) => `<path d="M${X(t)} 102v5" stroke="var(--border)"/><text x="${X(t)}" y="120" text-anchor="middle" class="vsm-t s">${t}</text>`).join("");
    root.querySelector("[data-chart]").innerHTML = `<svg viewBox="0 0 360 150" class="cg-svg" role="img" aria-label="Diagramme en points des neuf temps d'attente">
      <path d="M12 102H350" stroke="var(--border)" stroke-width="1.5"/>${ticks}
      <path d="M${X(md)} 24V104" stroke="var(--va)" stroke-width="2.5"/><text x="${X(md)}" y="18" text-anchor="middle" class="vsm-t b" fill="var(--va)">médiane</text>
      <path d="M${X(m)} 36V104" stroke="var(--amber)" stroke-width="2.5" stroke-dasharray="5 4"/><text x="${X(m)}" y="140" text-anchor="middle" class="vsm-t b">moyenne</text>
      ${dots}</svg>`;
    root.querySelector("[data-k]").innerHTML = kpi("Moyenne", `${fr(m, 1)} min`) + kpi("Médiane", `${fr(md, 1)} min`)
      + kpi("Mode", mo.length ? mo.map((x) => `${x}`).join(" et ") + " min" : "aucun") + kpi("Étendue", `${fr(Math.max(...vals) - Math.min(...vals))} min`);
    const far = last >= 15;
    root.querySelector("[data-fb]").innerHTML = `<p class="yama-feedback ${far ? "ko" : "ok"}">${far
      ? `Un seul client à ${last} min tire la moyenne à <strong>${fr(m, 1)} min</strong>, alors que la médiane reste à <strong>${fr(md, 1)} min</strong> :
        la moyenne est sensible aux valeurs extrêmes, la médiane très peu. Regarde toujours la dispersion avant de conclure.`
      : `Sans valeur extrême, moyenne et médiane sont proches. Pousse le curseur vers la droite.`}</p>`;
  }
  r.addEventListener("input", render);
  render();
}

/* =====================================================================
   2. La boîte à moustaches, construite pas à pas sur une série au hasard.
   ===================================================================== */
const BOX_STEPS = ["Trier la série", "La médiane", "Les quartiles Q1 et Q3", "Les limites à 1,5 × IQR", "Les moustaches et les valeurs aberrantes"];
export function mountBoxplot(root) {
  let vals, step;
  root.innerHTML = `
    <div class="lab-head"><span class="tag">Pas à pas</span><h3>Construire une boîte à moustaches</h3></div>
    <p class="muted">Une série de durées de traitement (en minutes), tirée au hasard. Avance étape par étape.</p>
    <div class="ss-chips" data-chips></div>
    <div data-chart></div>
    <ol class="steps ss-box-steps" data-steps></ol>
    <div class="lab-controls">
      <button class="btn btn-primary" data-act="next">Étape suivante</button>
      <button class="btn btn-ghost btn-sm" data-act="new">Nouvelle série</button>
    </div>`;
  function fresh() {
    const n = ri(9, 11);
    vals = Array.from({ length: n }, () => ri(4, 18));
    if (Math.random() < 0.7) vals[ri(0, n - 1)] = ri(30, 40);
    step = 0; render();
  }
  function render() {
    const s = [...vals].sort((a, b) => a - b), n = s.length;
    const md = median(s), q1 = quartile(s, 0.25), q3 = quartile(s, 0.75), iqr = q3 - q1;
    const lo = q1 - 1.5 * iqr, hi = q3 + 1.5 * iqr, inside = s.filter((x) => x >= lo && x <= hi), out = s.filter((x) => x < lo || x > hi);
    const shown = step >= 1 ? s : vals;
    root.querySelector("[data-chips]").innerHTML = shown.map((v) => `<span class="ss-chip${step >= 5 && (v < lo || v > hi) ? " out" : ""}">${v}</span>`).join("");
    const X = (v) => 20 + (v / 42) * 320;
    let g = `<path d="M14 120H346" stroke="var(--border)" stroke-width="1.5"/>`
      + [0, 10, 20, 30, 40].map((t) => `<path d="M${X(t)} 120v5" stroke="var(--border)"/><text x="${X(t)}" y="138" text-anchor="middle" class="vsm-t s">${t}</text>`).join("");
    g += s.map((v) => `<circle cx="${X(v)}" cy="104" r="3.5" fill="${step >= 5 && (v < lo || v > hi) ? "var(--waste)" : "var(--text-2)"}" opacity=".7"/>`).join("");
    if (step >= 3) g += `<rect x="${X(q1)}" y="38" width="${Math.max(2, X(q3) - X(q1))}" height="44" rx="4" fill="var(--va-soft)" stroke="var(--va)" stroke-width="2"/>`
      + `<text x="${X(q1) + 8}" y="30" text-anchor="end" class="vsm-t s">Q1 = ${fr(q1, 2)}</text><text x="${X(q3) - 8}" y="30" class="vsm-t s">Q3 = ${fr(q3, 2)}</text>`;
    if (step >= 2) g += `<path d="M${X(md)} 34V86" stroke="var(--heading)" stroke-width="3"/>` + (step === 2 ? `<text x="${X(md)}" y="28" text-anchor="middle" class="vsm-t b">médiane ${fr(md, 1)}</text>` : "");
    if (step >= 4) g += [lo, hi].map((l) => `<path d="M${X(Math.max(-1, Math.min(41, l)))} 30V96" stroke="var(--waste)" stroke-dasharray="4 4"/>`).join("");
    if (step >= 5) {
      const wl = Math.min(...inside), wh = Math.max(...inside);
      g += `<path d="M${X(wl)} 60H${X(q1)}M${X(q3)} 60H${X(wh)}M${X(wl)} 50V70M${X(wh)} 50V70" stroke="var(--heading)" stroke-width="2"/>`;
      g += out.map((v) => `<circle cx="${X(v)}" cy="60" r="6" fill="none" stroke="var(--waste)" stroke-width="2.5"/>`).join("");
    }
    root.querySelector("[data-chart]").innerHTML = `<svg viewBox="0 0 360 146" class="cg-svg" role="img" aria-label="Boîte à moustaches en construction">${g}</svg>`;
    const txt = [
      `Série triée : ${s.join(" ; ")} (n = ${n}).`,
      `n = ${n} : ${n % 2 ? `valeur à la position (n + 1) ÷ 2 = ${(n + 1) / 2}` : `moyenne des valeurs aux positions ${n / 2} et ${n / 2 + 1}`}, soit <strong>${fr(md, 1)}</strong>.`,
      `Q1 = <strong>${fr(q1, 2)}</strong> et Q3 = <strong>${fr(q3, 2)}</strong> (méthode QUARTILE.INC). La boîte contient 50 % des valeurs.`,
      `IQR = Q3 − Q1 = ${fr(iqr, 2)}. Limites : ${fr(q1, 2)} − 1,5 × ${fr(iqr, 2)} = <strong>${sfr(lo, 2)}</strong> et ${fr(q3, 2)} + 1,5 × ${fr(iqr, 2)} = <strong>${fr(hi, 2)}</strong>.`,
      out.length ? `Moustaches jusqu'à ${Math.min(...inside)} et ${Math.max(...inside)}. <strong>${out.join(" et ")}</strong> : hors limites, valeur${out.length > 1 ? "s" : ""} aberrante${out.length > 1 ? "s" : ""}. À vérifier avant de l'écarter.`
        : `Moustaches jusqu'au minimum et au maximum : aucune valeur aberrante dans cette série.`,
    ];
    root.querySelector("[data-steps]").innerHTML = BOX_STEPS.slice(0, step).map((t, i) => `<li><strong>${t}.</strong> ${txt[i]}</li>`).join("");
    const nx = root.querySelector('[data-act="next"]');
    nx.disabled = step >= BOX_STEPS.length;
    nx.textContent = step < BOX_STEPS.length ? `Étape ${step + 1} : ${BOX_STEPS[step].toLowerCase()}` : "Boîte terminée";
  }
  root.querySelector('[data-act="next"]').addEventListener("click", () => { step += 1; render(); });
  root.querySelector('[data-act="new"]').addEventListener("click", fresh);
  fresh();
}

/* =====================================================================
   3. L'aire sous la courbe de Gauss : probabilité entre deux bornes.
   ===================================================================== */
export function curvePath(X, Y, from, to, mu, sd, steps = 80) {
  let d = "";
  for (let i = 0; i <= steps; i++) {
    const x = from + ((to - from) * i) / steps;
    d += `${i ? "L" : "M"}${X(x).toFixed(1)} ${Y(pdf((x - mu) / sd)).toFixed(1)}`;
  }
  return d;
}
export function mountNormalArea(root) {
  const mu = 30, sd = 4;
  root.innerHTML = `
    <div class="lab-head"><span class="tag">Manipuler</span><h3>L'aire sous la courbe en cloche</h3></div>
    <p class="muted">La durée d'une intervention suit une loi normale de moyenne <strong>30 min</strong> et d'écart-type <strong>4 min</strong>.
    Règle les deux bornes : l'aire colorée est la probabilité d'être entre elles.</p>
    <div class="seg ss-presets" role="group" aria-label="Intervalles usuels" style="--cols:4">
      <button data-p="1">± 1σ</button><button data-p="2">± 2σ</button><button data-p="3">± 3σ</button><button data-p="u">X ≤ 34</button>
    </div>
    <div data-chart></div>
    <div class="ss-two">
      <label class="ss-range">Borne basse : <b class="mono" data-av></b><input type="range" min="14" max="46" step="0.5" value="26" data-a aria-label="Borne basse"></label>
      <label class="ss-range">Borne haute : <b class="mono" data-bv></b><input type="range" min="14" max="46" step="0.5" value="34" data-b aria-label="Borne haute"></label>
    </div>
    <div data-fb aria-live="polite"></div>`;
  const A = root.querySelector("[data-a]"), B = root.querySelector("[data-b]");
  function render() {
    let a = +A.value, b = +B.value;
    if (a > b) [a, b] = [b, a];
    const za = (a - mu) / sd, zb = (b - mu) / sd, low = a <= 14;
    const p = phi(zb) - (low ? 0 : phi(za));
    root.querySelector("[data-av]").textContent = low ? "−∞" : `${fr(a, 1)} min`;
    root.querySelector("[data-bv]").textContent = `${fr(b, 1)} min`;
    const X = (x) => 12 + ((x - 14) / 32) * 336, Y = (v) => 140 - v * 300;
    const area = `M${X(a)} 140` + curvePath(X, Y, a, b, mu, sd, 60).replace(/^M/, "L") + `L${X(b)} 140Z`;
    const ticks = [-3, -2, -1, 0, 1, 2, 3].map((k) => `<path d="M${X(mu + k * sd)} 140v5" stroke="var(--border)"/><text x="${X(mu + k * sd)}" y="158" text-anchor="middle" class="vsm-t s">${k ? `${k > 0 ? "+" : "−"}${Math.abs(k)}σ` : "µ"}</text><text x="${X(mu + k * sd)}" y="172" text-anchor="middle" class="vsm-t s">${mu + k * sd}</text>`).join("");
    root.querySelector("[data-chart]").innerHTML = `<svg viewBox="0 0 360 178" class="cg-svg" role="img" aria-label="Courbe de Gauss et aire entre les bornes">
      <path d="${area}" fill="var(--va-soft)" stroke="none"/><path d="${curvePath(X, Y, 14, 46, mu, sd)}" fill="none" stroke="var(--heading)" stroke-width="2.5"/>
      <path d="M8 140H352" stroke="var(--border)" stroke-width="1.5"/>${ticks}
      <text x="${X((a + b) / 2)}" y="${Math.min(118, Y(pdf(((a + b) / 2 - mu) / sd)) + 34)}" text-anchor="middle" class="vsm-t b ss-halo">${fr(p * 100, 1)} %</text></svg>`;
    root.querySelector("[data-fb]").innerHTML = `<p class="yama-feedback ok">${low ? `P(X ≤ ${fr(b, 1)})` : `P(${fr(a, 1)} ≤ X ≤ ${fr(b, 1)})`} :
      z = (x − µ) ÷ σ = ${low ? "" : `${sfr(za, 2)} et `}${sfr(zb, 2)}, d'où <strong>${fr(p * 100, 1)} %</strong>.
      Repères : 68,3 % à ± 1σ, 95,4 % à ± 2σ, 99,73 % à ± 3σ.</p>`;
  }
  root.querySelector(".ss-presets").addEventListener("click", (e) => {
    const b = e.target.closest("[data-p]"); if (!b) return;
    const k = b.dataset.p;
    if (k === "u") { A.value = 14; B.value = 34; } else { A.value = mu - k * sd; B.value = mu + k * sd; }
    render();
  });
  A.addEventListener("input", render); B.addEventListener("input", render);
  render();
}

/* =====================================================================
   4. L'échelle du niveau de sigma : DPMO, rendement, défauts sur un volume.
   ===================================================================== */
export function mountSigmaScale(root) {
  root.innerHTML = `
    <div class="lab-head"><span class="tag">Manipuler</span><h3>99 %, est-ce suffisant ?</h3></div>
    <p class="muted">Un centre de tri traite <strong>un million de colis</strong> par an. Fais varier le niveau de sigma du processus de tri.</p>
    <label class="ss-range">Niveau de sigma : <b class="mono" data-v></b><input type="range" min="1" max="6" step="0.1" value="3" data-r aria-label="Niveau de sigma"></label>
    <div data-scale></div>
    <div class="mf-kpis" data-k></div>
    <div data-fb aria-live="polite"></div>`;
  const r = root.querySelector("[data-r]");
  function render() {
    const s = +r.value, dpmo = dpmoFromSigma(s), yld = 100 - dpmo / 1e4;
    root.querySelector("[data-v]").textContent = `${fr(s, 1)} σ`;
    const X = (v) => 18 + ((v - 1) / 5) * 324;
    const marks = [[1, "non compétitif"], [3, "moyenne"], [4, "industrie"], [6, "classe mondiale"]];
    root.querySelector("[data-scale]").innerHTML = `<svg viewBox="0 0 360 74" class="cg-svg" role="img" aria-label="Échelle du niveau de sigma">
      <defs><linearGradient id="ssg" x1="0" x2="1"><stop offset="0" stop-color="var(--waste)"/><stop offset=".5" stop-color="var(--amber)"/><stop offset="1" stop-color="var(--va)"/></linearGradient></defs>
      <rect x="18" y="26" width="324" height="12" rx="6" fill="url(#ssg)" opacity=".85"/>
      ${marks.map(([v, t]) => `<path d="M${X(v)} 22v20" stroke="var(--heading)" stroke-width="1.5"/><text x="${X(v)}" y="56" text-anchor="middle" class="vsm-t s">${v} σ</text><text x="${X(v)}" y="70" text-anchor="middle" class="vsm-t s">${t}</text>`).join("")}
      <path d="M${X(3.83)} 14v30" stroke="var(--heading)" stroke-dasharray="3 3"/><text x="${X(3.83)}" y="11" text-anchor="middle" class="vsm-t s">99 %</text>
      <circle cx="${X(s)}" cy="32" r="9" fill="var(--surface)" stroke="var(--heading)" stroke-width="3"/></svg>`;
    const def = Math.round(dpmo);
    root.querySelector("[data-k]").innerHTML = kpi("DPMO", fr(dpmo, dpmo < 10 ? 1 : 0), "défauts par million") + kpi("Rendement", `${fr(yld, yld > 99.9 ? 5 : 2)} %`)
      + kpi("Cpk équivalent", fr(s / 3, 2), "niveau ÷ 3") + kpi("Colis mal triés", fr(def), "sur un million", s >= 6 ? "ok" : s < 3.5 ? "ko" : "");
    root.querySelector("[data-fb]").innerHTML = `<p class="yama-feedback ${s >= 6 ? "ok" : "ko"}">${s < 3.9
      ? `À ${fr(s, 1)} σ, ${fr(def)} colis par an sont mal triés. <strong>99 % de conformité, c'est environ 3,8 σ</strong> : 10 000 défauts par million, inacceptable à grande échelle.`
      : s < 6 ? `Mieux : ${fr(def)} défauts par million. Le cap du Six Sigma reste 3,4 défauts par million d'opportunités.`
        : `<strong>6 σ : 3,4 défauts par million</strong>, soit 99,99966 % de conformité. Un cap, pas une obligation : on vise le niveau adapté à l'enjeu.`}</p>`;
  }
  r.addEventListener("input", render);
  render();
}

/* =====================================================================
   5. Capabilité : la voiture (le processus) et le garage (la tolérance).
   ===================================================================== */
export function capaVerdict(c) {
  if (c > 1.67) return ["Plus que suffisant", "Conforme, beaucoup de marge : simplifier la gestion pour réduire les coûts.", "ok"];
  if (c >= 1.33) return ["Suffisant", "Situation idéale, à maintenir dans le temps.", "ok"];
  if (c >= 1) return ["Trop juste", "Conforme sans marge : une dérive peut créer des défauts. Procéder par échantillonnage.", ""];
  if (c >= 0.67) return ["Insuffisant", "Non conforme : inspecter à 100 %, analyser et améliorer le processus.", "ko"];
  return ["Très insuffisant", "Analyse immédiate des causes, contre-mesures, révision des tolérances.", "ko"];
}
export function mountCapa(root) {
  let tol = 10;
  const T = 500;
  root.innerHTML = `
    <div class="lab-head"><span class="tag">Manipuler</span><h3>La voiture et le garage</h3></div>
    <p class="muted">Une ligne remplit des bouteilles de <strong>500 ml</strong>. Le client accepte de 490 à 510 ml : c'est le garage.
    La courbe est le processus, la voiture : règle sa position (la moyenne) et sa largeur (l'écart-type).</p>
    <div data-chart></div>
    <div class="ss-two">
      <label class="ss-range">Moyenne : <b class="mono" data-mv></b><input type="range" min="488" max="512" step="0.5" value="500" data-m aria-label="Moyenne"></label>
      <label class="ss-range">Écart-type σ : <b class="mono" data-sv></b><input type="range" min="0.8" max="8" step="0.1" value="2.5" data-s aria-label="Écart-type"></label>
    </div>
    <label class="vsm-dots-toggle"><input type="checkbox" data-narrow> Le client resserre sa tolérance (garage plus étroit : 500 ± 6 ml)</label>
    <div class="mf-kpis" data-k></div>
    <div data-fb aria-live="polite"></div>`;
  const M = root.querySelector("[data-m]"), S = root.querySelector("[data-s]");
  function render() {
    const m = +M.value, s = +S.value, lsl = T - tol, usl = T + tol;
    const cp = (usl - lsl) / (6 * s), cpu = (usl - m) / (3 * s), cpl = (m - lsl) / (3 * s), cpk = Math.min(cpu, cpl);
    const ppm = ((1 - phi((usl - m) / s)) + phi((lsl - m) / s)) * 1e6;
    root.querySelector("[data-mv]").textContent = `${fr(m, 1)} ml`;
    root.querySelector("[data-sv]").textContent = `${fr(s, 1)} ml`;
    const X = (x) => 12 + ((x - 470) / 60) * 336, peak = pdf(0) / s, Y = (v) => 150 - (v / s / Math.max(peak, pdf(0) / 2.2)) * 120;
    const tail = (a, b) => `M${X(a)} 150` + curvePath(X, Y, a, b, m, s, 40).replace(/^M/, "L") + `L${X(b)} 150Z`;
    const lo = Math.max(470, m - 5 * s), hi = Math.min(530, m + 5 * s);
    root.querySelector("[data-chart]").innerHTML = `<svg viewBox="0 0 360 184" class="cg-svg" role="img" aria-label="Courbe du processus entre les limites de spécification">
      <rect x="${X(lsl)}" y="20" width="${X(usl) - X(lsl)}" height="130" fill="var(--va-soft)" opacity=".55"/>
      ${lo < lsl ? `<path d="${tail(lo, lsl)}" fill="var(--waste)" opacity=".55"/>` : ""}${hi > usl ? `<path d="${tail(usl, hi)}" fill="var(--waste)" opacity=".55"/>` : ""}
      <path d="${curvePath(X, Y, lo, hi, m, s)}" fill="none" stroke="var(--heading)" stroke-width="2.5"/>
      <path d="M${X(lsl)} 14V150M${X(usl)} 14V150" stroke="var(--waste)" stroke-width="2.5"/>
      <text x="${X(lsl)}" y="11" text-anchor="middle" class="vsm-t b">LSL ${lsl}</text><text x="${X(usl)}" y="11" text-anchor="middle" class="vsm-t b">USL ${usl}</text>
      <path d="M${X(m)} 150V${Y(pdf(0)) - 4}" stroke="var(--heading)" stroke-dasharray="4 4"/>
      <path d="M8 150H352" stroke="var(--border)" stroke-width="1.5"/>
      ${[470, 480, 490, 500, 510, 520, 530].map((t) => `<text x="${X(t)}" y="168" text-anchor="middle" class="vsm-t s">${t}</text>`).join("")}
      <text x="352" y="182" text-anchor="end" class="vsm-t s">ml</text></svg>`;
    const [title, txt, cls] = capaVerdict(cpk);
    root.querySelector("[data-k]").innerHTML = kpi("Cp", fr(cp, 2), "garage ÷ voiture") + kpi("Cpk", fr(cpk, 2), `min(${fr(cpu, 2)} ; ${fr(cpl, 2)})`, cls)
      + kpi("Hors tolérance", ppm < 1 ? "< 1 PPM" : `${fr(ppm, 0)} PPM`, `${fr(ppm / 1e4, ppm < 100 ? 4 : 2)} %`) + kpi("Verdict", title, "", cls);
    const off = cp - cpk > 0.08;
    root.querySelector("[data-fb]").innerHTML = `<p class="yama-feedback ${cls === "ko" ? "ko" : "ok"}"><strong>${title}.</strong> ${txt}
      ${off ? `Le processus est <strong>décentré</strong> : Cpk (${sfr(cpk, 2)}) < Cp (${sfr(cp, 2)}). ${cp >= 1.33 ? "La voiture est assez étroite, mais mal garée : recentrer." : "La voiture est mal garée et trop large : recentrer, puis réduire σ."}`
        : `Processus centré : Cp ≈ Cpk.${cp < 1.33 ? " La voiture est trop large pour le garage : il faut réduire σ." : ""}`}</p>`;
  }
  M.addEventListener("input", render); S.addEventListener("input", render);
  root.querySelector("[data-narrow]").addEventListener("change", (e) => { tol = e.target.checked ? 6 : 10; render(); });
  render();
}

/* =====================================================================
   6. Rendement : FTY par étape et RTY global (l'usine cachée).
   ===================================================================== */
export function mountRty(root) {
  const steps = [["Saisie de la commande", 97], ["Préparation", 95], ["Contrôle final", 96], ["Expédition", 98]];
  root.innerHTML = `
    <div class="lab-head"><span class="tag">Manipuler</span><h3>Le rendement global, étape par étape</h3></div>
    <p class="muted">Quatre étapes enchaînées. Le FTY de chaque étape est la part des unités bonnes du premier coup. Règle-les et observe le RTY.</p>
    <div class="ss-rty" data-rows>${steps.map(([n, v], i) => `
      <label class="ss-rty-row" data-i="${i}"><span class="ss-rty-n"><b>${i + 1}</b> ${esc(n)}</span>
        <input type="range" min="80" max="100" step="0.5" value="${v}" aria-label="FTY ${esc(n)}"><b class="mono" data-v></b></label>`).join("")}</div>
    <div class="mf-kpis" data-k></div>
    <div data-fb aria-live="polite"></div>`;
  const inputs = [...root.querySelectorAll(".ss-rty-row input")];
  function render() {
    const v = inputs.map((x) => +x.value / 100), rty = v.reduce((a, b) => a * b, 1), w = v.indexOf(Math.min(...v));
    root.querySelectorAll(".ss-rty-row").forEach((row, i) => {
      row.querySelector("[data-v]").textContent = `${fr(v[i] * 100, 1)} %`;
      row.classList.toggle("weak", i === w && v[i] < 1);
    });
    root.querySelector("[data-k]").innerHTML = kpi("RTY", `${fr(rty * 100, 1)} %`, "FTY₁ × FTY₂ × FTY₃ × FTY₄") + kpi("Usine cachée", `${fr((1 - rty) * 100, 1)} %`, "refait, retouché ou rebuté", rty < 0.9 ? "ko" : "")
      + kpi("Sur 1 000 commandes", fr(Math.round(rty * 1000)), "bonnes du premier coup") + kpi("Étape à traiter", `${w + 1}. ${steps[w][0]}`, `FTY le plus bas`);
    root.querySelector("[data-fb]").innerHTML = `<p class="yama-feedback ${rty >= 0.95 ? "ok" : "ko"}">Chaque étape paraît bonne, mais le client reçoit moins :
      <strong>${fr(rty * 100, 1)} %</strong> seulement passent tout du premier coup. On commence par l'étape au FTY le plus faible, puis on mesure l'effet sur le RTY.</p>`;
  }
  inputs.forEach((x) => x.addEventListener("input", render));
  render();
}

/* =====================================================================
   7. La carte de contrôle : causes communes ou cause spéciale ?
   ===================================================================== */
const CC_CASES = [
  { k: "stable", t: "Causes communes seulement", why: "Les points varient au hasard entre les limites, sans motif : le processus est stable (sous contrôle). Ne pas le régler à chaque point.", causes: "" },
  { k: "out", t: "Un point au-delà de 3σ", why: "Règle 1 : un point hors des limites de contrôle signale un changement important et isolé.", causes: "Mauvais réglage, erreur de mesure, rupture d'outil." },
  { k: "run", t: "8 points du même côté de la moyenne", why: "Règle 4 : une série de points du même côté signale un petit décalage soutenu.", causes: "Changement de machine, de procédure ou d'opérateur." },
  { k: "trend", t: "6 points croissants ou décroissants", why: "Règle 5 : une suite de points qui montent (ou descendent) signale une tendance.", causes: "Usure, fatigue de l'opérateur, entretien inadéquat." },
];
function ccDetect(pts, m, s) {
  const found = new Set(), idx = new Set();
  pts.forEach((p, i) => { if (Math.abs(p - m) > 3 * s) { found.add("out"); idx.add(i); } });
  for (let i = 0; i + 8 <= pts.length; i++) {
    const w = pts.slice(i, i + 8);
    if (w.every((p) => p > m) || w.every((p) => p < m)) { found.add("run"); for (let j = i; j < i + 8; j++) idx.add(j); }
  }
  for (let i = 0; i + 6 <= pts.length; i++) {
    const w = pts.slice(i, i + 6);
    const up = w.every((p, j) => !j || p > w[j - 1]), dn = w.every((p, j) => !j || p < w[j - 1]);
    if (up || dn) { found.add("trend"); for (let j = i; j < i + 6; j++) idx.add(j); }
  }
  return { found, idx };
}
export function mountControlChart(root) {
  const m = 50, s = 2;
  let pts, kind, picked = null, score = [0, 0];
  root.innerHTML = `
    <div class="lab-head"><span class="tag">Diagnostic</span><h3>Lire une carte de contrôle</h3></div>
    <p class="muted">Le poids de sachets, prélevés un par un (cible 50 g). La moyenne et les limites de contrôle (± 3σ) viennent du processus lui-même.
    <strong>Que dit cette carte ?</strong></p>
    <div data-chart></div>
    <div class="seg ss-cc-opts" role="group" aria-label="Diagnostic" style="--cols:2">${CC_CASES.map((c) => `<button data-k="${c.k}" aria-pressed="false">${esc(c.t)}</button>`).join("")}</div>
    <div data-fb aria-live="polite"></div>
    <div class="lab-controls"><button class="btn btn-ghost btn-sm" data-act="new">Nouvelle carte</button><span class="mono" data-score></span></div>`;
  function fresh() {
    kind = CC_CASES[ri(0, CC_CASES.length - 1)].k;
    for (let tries = 0; tries < 200; tries++) {
      pts = Array.from({ length: 25 }, () => Math.max(m - 2.9 * s, Math.min(m + 2.9 * s, m + gauss() * s)));
      const at = ri(6, 15);
      if (kind === "out") pts[at + ri(0, 6)] = m + (Math.random() < 0.5 ? -1 : 1) * (3.3 + Math.random()) * s;
      if (kind === "run") { const sg = Math.random() < 0.5 ? -1 : 1; for (let j = 0; j < 9; j++) pts[at + j] = m + sg * (0.3 + Math.random() * 1.8) * s; }
      if (kind === "trend") { const sg = Math.random() < 0.5 ? -1 : 1, st = m - sg * 1.6 * s; for (let j = 0; j < 7; j++) pts[at + j] = st + sg * j * 0.55 * s + (Math.random() - 0.5) * 0.12 * s; }
      const { found } = ccDetect(pts, m, s);
      if (kind === "stable" ? found.size === 0 : found.size === 1 && found.has(kind)) break;
    }
    picked = null; render();
  }
  function render() {
    const X = (i) => 34 + i * 13, Y = (v) => 100 - ((v - m) / s) * 22;
    const { idx } = ccDetect(pts, m, s), show = picked !== null;
    const lines = [[3, "UCL"], [0, "X̄"], [-3, "LCL"]].map(([k, l]) => `<path d="M30 ${Y(m + k * s)}H352" stroke="${k ? "var(--waste)" : "var(--va)"}" stroke-width="${k ? 1.8 : 2}" ${k ? 'stroke-dasharray="6 4"' : ""}/><text x="27" y="${Y(m + k * s) + 4}" text-anchor="end" class="vsm-t s">${l}</text>`).join("")
      + [2, 1, -1, -2].map((k) => `<path d="M30 ${Y(m + k * s)}H352" stroke="var(--border)" stroke-dasharray="2 5"/>`).join("");
    const path = pts.map((p, i) => `${i ? "L" : "M"}${X(i)} ${Y(p).toFixed(1)}`).join("");
    const dots = pts.map((p, i) => `<circle cx="${X(i)}" cy="${Y(p).toFixed(1)}" r="${show && idx.has(i) ? 5.5 : 3.8}" fill="${show && idx.has(i) ? "var(--waste)" : "var(--slate)"}"/>`).join("");
    root.querySelector("[data-chart]").innerHTML = `<svg viewBox="0 0 360 200" class="cg-svg" role="img" aria-label="Carte de contrôle de 25 prélèvements">${lines}
      <path d="${path}" fill="none" stroke="var(--slate)" stroke-width="1.4" opacity=".7"/>${dots}
      <text x="352" y="196" text-anchor="end" class="vsm-t s">prélèvements 1 à 25 →</text></svg>`;
    root.querySelectorAll("[data-k]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.k === picked));
    const c = CC_CASES.find((x) => x.k === kind);
    root.querySelector("[data-fb]").innerHTML = show ? `<p class="yama-feedback ${picked === kind ? "ok" : "ko"}">${picked === kind ? "✓ Exact" : `✗ Non : ${esc(c.t.toLowerCase())}`}. ${c.why}
      ${c.causes ? `Causes possibles : ${c.causes} C'est une <strong>cause spéciale</strong> : la trouver et l'éliminer.` : ""}</p>` : "";
    root.querySelector("[data-score]").textContent = score[1] ? `${score[0]} / ${score[1]} cartes bien lues` : "";
  }
  root.querySelector(".ss-cc-opts").addEventListener("click", (e) => {
    const b = e.target.closest("[data-k]"); if (!b || picked !== null) return;
    picked = b.dataset.k; score[1] += 1; score[0] += picked === kind; render();
  });
  root.querySelector('[data-act="new"]').addEventListener("click", fresh);
  fresh();
}

/* =====================================================================
   8. Plan d'expériences 2³ : calculer les effets, lire le Pareto.
   ===================================================================== */
const DOE_F = [
  { k: "A", n: "Température", lo: "60 °C", hi: "80 °C" },
  { k: "B", n: "Pression", lo: "2 bar", hi: "4 bar" },
  { k: "C", n: "Temps de séchage", lo: "10 min", hi: "20 min" },
];
const SIGNS = [[-1, -1, -1], [1, -1, -1], [-1, 1, -1], [1, 1, -1], [-1, -1, 1], [1, -1, 1], [-1, 1, 1], [1, 1, 1]];
const COLS = [
  { k: "A", f: (s) => s[0] }, { k: "B", f: (s) => s[1] }, { k: "C", f: (s) => s[2] },
  { k: "A×B", f: (s) => s[0] * s[1] }, { k: "B×C", f: (s) => s[1] * s[2] }, { k: "A×C", f: (s) => s[0] * s[2] }, { k: "A×B×C", f: (s) => s[0] * s[1] * s[2] },
];
export function doeEffects(y) {
  return COLS.map((c) => {
    const hi = SIGNS.map((s, i) => (c.f(s) > 0 ? y[i] : null)).filter((v) => v !== null), lo = SIGNS.map((s, i) => (c.f(s) < 0 ? y[i] : null)).filter((v) => v !== null);
    return { k: c.k, hi, lo, e: mean(hi) - mean(lo) };
  });
}
const pm = (v) => (v > 0 ? "+" : "−");
const eff = (e) => (Math.abs(e) < 0.005 ? "0" : `${pm(e)}${fr(Math.abs(e), 2)}`);
export function mountDoe(root) {
  let y, done, answered;
  root.innerHTML = `
    <div class="lab-head"><span class="tag">Exercice</span><h3>Un plan d'expériences à 3 facteurs</h3></div>
    <p class="muted">On veut <strong>maximiser la résistance d'un collage</strong> (en newtons). Trois facteurs, deux niveaux chacun : 2³ = 8 essais.
    Touche chaque colonne pour calculer son effet.</p>
    <div class="ss-doe-f">${DOE_F.map((f) => `<span><b>${f.k}</b> ${f.n} : − ${f.lo} · + ${f.hi}</span>`).join("")}</div>
    <div class="table-wrap"><table class="data ss-doe" data-t></table></div>
    <div data-calc aria-live="polite"></div>
    <div data-pareto></div>
    <div data-q></div>
    <div class="lab-controls"><button class="btn btn-ghost btn-sm" data-act="all">Tout calculer</button><button class="btn btn-ghost btn-sm" data-act="new">Nouveaux résultats</button></div>`;
  function fresh() {
    const dom = ri(0, 2), fx = [0, 0, 0].map((_, i) => (i === dom ? ri(12, 20) : ri(1, 5) * (Math.random() < 0.5 ? -1 : 1)));
    const inter = ri(2, 5) * (Math.random() < 0.5 ? -1 : 1), which = ri(3, 5);
    y = SIGNS.map((s) => Math.round(100 + s.reduce((a, v, i) => a + (v * fx[i]) / 2, 0) + (COLS[which].f(s) * inter) / 2 + (Math.random() - 0.5) * 2));
    done = new Set(); answered = null; render();
  }
  function render() {
    const E = doeEffects(y);
    root.querySelector("[data-t]").innerHTML = `<thead><tr><th>N°</th>${COLS.map((c, j) => `<th><button class="ss-doe-h${done.has(j) ? " on" : ""}" data-c="${j}">${c.k}</button></th>`).join("")}<th>Y</th></tr></thead>
      <tbody>${SIGNS.map((s, i) => `<tr><td>${i + 1}</td>${COLS.map((c, j) => `<td class="ss-sg ${c.f(s) > 0 ? "p" : "m"}${done.has(j) ? " on" : ""}">${pm(c.f(s))}</td>`).join("")}<td class="num"><b>${y[i]}</b></td></tr>`).join("")}</tbody>
      <tfoot><tr><td>Effet</td>${E.map((e, j) => `<td class="num">${done.has(j) ? `<b>${eff(e.e)}</b>` : "?"}</td>`).join("")}<td></td></tr></tfoot>`;
    const sorted = E.map((e, j) => ({ ...e, j })).filter((e) => done.has(e.j)).sort((a, b) => Math.abs(b.e) - Math.abs(a.e));
    const mx = Math.max(1, ...E.map((e) => Math.abs(e.e)));
    root.querySelector("[data-pareto]").innerHTML = sorted.length ? `<svg viewBox="0 0 360 ${22 + sorted.length * 22}" class="cg-svg ss-pareto" role="img" aria-label="Pareto des effets">
      <text x="8" y="14" class="vsm-t b">Pareto des effets (valeur absolue)</text>
      ${sorted.map((e, i) => `<text x="58" y="${36 + i * 22}" text-anchor="end" class="vsm-t">${e.k}</text><rect x="64" y="${25 + i * 22}" width="${(Math.abs(e.e) / mx) * 230}" height="15" rx="3" fill="${i === 0 ? "var(--waste)" : "var(--slate)"}" opacity="${i === 0 ? 1 : 0.55}"/>
        <text x="${70 + (Math.abs(e.e) / mx) * 230}" y="${36 + i * 22}" class="vsm-t s">${fr(Math.abs(e.e), 2)}</text>`).join("")}</svg>` : "";
    const top = E.slice(0, 3).reduce((a, b) => (Math.abs(b.e) > Math.abs(a.e) ? b : a));
    root.querySelector("[data-q]").innerHTML = done.size === 7 ? `<p style="font-weight:600;margin:10px 0 6px">Sur quel facteur agir en premier ?</p>
      <div class="seg" role="group" style="--cols:3">${DOE_F.map((f) => `<button data-a="${f.k}" aria-pressed="${answered === f.k}">${f.k} · ${f.n}</button>`).join("")}</div>
      ${answered ? `<p class="yama-feedback ${answered === top.k ? "ok" : "ko"}">${answered === top.k ? "✓ Oui" : `✗ Non, c'est ${top.k}`} : l'effet de <strong>${top.k} (${DOE_F.find((f) => f.k === top.k).n})</strong> vaut ${eff(top.e)} N,
        loin devant les autres. ${top.e > 0 ? "Passer au niveau haut" : "Rester au niveau bas"} augmente la résistance. Les petits effets se confondent avec le bruit des mesures.</p>` : ""}` : "";
  }
  function calc(j) {
    done.add(j);
    const e = doeEffects(y)[j];
    root.querySelector("[data-calc]").innerHTML = `<p class="yama-feedback ok"><strong>Effet ${e.k}</strong> = moyenne des essais « + » − moyenne des essais « − »
      = (${e.hi.join(" + ")}) ÷ 4 − (${e.lo.join(" + ")}) ÷ 4 = ${fr(mean(e.hi), 2)} − ${fr(mean(e.lo), 2)} = <strong>${eff(e.e)} N</strong>.
      ${e.k.includes("×") ? "Colonne d'interaction : produit des signes des facteurs." : ""}</p>`;
    render();
  }
  root.querySelector("[data-t]").addEventListener("click", (e) => { const b = e.target.closest("[data-c]"); if (b) calc(+b.dataset.c); });
  root.querySelector("[data-q]").addEventListener("click", (e) => { const b = e.target.closest("[data-a]"); if (b) { answered = b.dataset.a; render(); } });
  root.querySelector('[data-act="all"]').addEventListener("click", () => { COLS.forEach((_, j) => done.add(j)); root.querySelector("[data-calc]").innerHTML = ""; render(); });
  root.querySelector('[data-act="new"]').addEventListener("click", () => { root.querySelector("[data-calc]").innerHTML = ""; fresh(); });
  fresh();
}
