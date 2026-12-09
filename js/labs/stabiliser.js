// Chapitre 3 « Stabiliser » : labos des modules 5S, Standard et TWI, Routines et AIC.
import { esc, shuffle } from "../util.js";

const fmtS = (ms) => (ms / 1000).toLocaleString("fr-FR", { maximumFractionDigits: 1, minimumFractionDigits: 1 }) + " s";

/* =====================================================================
   5S · 1. Retrouver ses outils, avant et après les 5S
   ===================================================================== */
const USEFUL = [
  { e: "🔧", n: "Clé plate", f: "Tous les jours" }, { e: "🪛", n: "Tournevis", f: "Tous les jours" },
  { e: "📏", n: "Réglet", f: "Tous les jours" }, { e: "✂️", n: "Ciseaux", f: "Tous les jours" },
  { e: "🧤", n: "Gants", f: "Tous les jours" }, { e: "🖊️", n: "Marqueur", f: "Tous les jours" },
  { e: "🔨", n: "Maillet", f: "Chaque semaine" }, { e: "🔦", n: "Lampe", f: "Chaque semaine" },
];
const CLUTTER = [
  { e: "☕", n: "Tasse oubliée" }, { e: "📄", n: "Vieille notice" }, { e: "📦", n: "Carton vide" }, { e: "🥤", n: "Gobelet" },
  { e: "🔋", n: "Pile usagée" }, { e: "🧻", n: "Chiffon sale" }, { e: "🔧", n: "Clé cassée", broken: true },
  { e: "✂️", n: "Ciseaux émoussés", broken: true }, { e: "🖊️", n: "Marqueur sec", broken: true }, { e: "📄", n: "Planning 2019" },
  { e: "🧲", n: "Aimant sans usage" }, { e: "📎", n: "Trombones en vrac" }, { e: "🪛", n: "Tournevis tordu", broken: true },
  { e: "📦", n: "Emballage" }, { e: "🧤", n: "Gant troué", broken: true }, { e: "🗜️", n: "Serre-joint d'un autre poste" },
];

export function mountFindTools(root) {
  let round = 0, targets = [], found = new Set(), t0 = 0, errs = 0, timer = null;
  const res = [];
  root.innerHTML = `
    <div class="lab-head"><span class="tag">Labo</span><h3>Retrouve tes outils, avant et après les 5S</h3></div>
    <p class="muted">Un client attend : retrouve au plus vite <strong>les 4 outils demandés</strong> sur ton poste. Deux manches : poste encombré, puis poste rangé selon les 5S.</p>
    <div data-body></div>`;
  const body = root.querySelector("[data-body]");

  function intro() {
    body.innerHTML = round === 0
      ? `<div class="ft-ready"><p><strong>Manche 1 · le poste tel qu'il est.</strong> Tout est mélangé : outils utiles, objets inutiles, outils abîmés.</p>
         <button class="btn btn-primary" data-go>Démarrer la manche 1</button></div>`
      : `<div class="ft-ready"><p><strong>Manche 2 · après les 5S.</strong> L'inutile est parti (Seiri), chaque outil a sa place repérée (Seiton),
         rangée selon la fréquence d'usage. D'autres outils sont demandés.</p>
         <button class="btn btn-primary" data-go>Démarrer la manche 2</button></div>`;
    body.querySelector("[data-go]").addEventListener("click", play);
  }
  function play() {
    targets = shuffle(USEFUL.slice(0, 6)).slice(0, 4).map((u) => u.n);
    found = new Set(); errs = 0;
    const cells = round === 0 ? shuffle([...USEFUL, ...CLUTTER]) : USEFUL;
    body.innerHTML = `
      <div class="ft-bar"><div class="ft-ask">Demandé : ${targets.map((t) => `<span class="chip" data-t="${esc(t)}">${esc(t)}</span>`).join("")}</div>
        <span class="mono ft-time" data-time>0,0 s</span></div>
      <div class="ft-grid ${round ? "ft-clean" : "ft-messy"}">
        ${round ? `<div class="ft-zone">Tous les jours · à portée de main</div>` : ""}
        ${cells.map((c, i) => `${round && i === 6 ? `<div class="ft-zone">Chaque semaine · plus loin</div>` : ""}
          <button class="ft-cell" data-n="${esc(c.n)}" data-b="${c.broken ? 1 : ""}" style="${round ? "" : `rotate:${(i * 37 % 15) - 7}deg`}">
          <span class="ft-e" aria-hidden="true">${c.e}</span><span class="ft-n">${esc(c.n)}</span></button>`).join("")}
      </div>
      <p data-fb class="ft-fb"></p>`;
    t0 = performance.now();
    timer = setInterval(() => { body.querySelector("[data-time]").textContent = fmtS(performance.now() - t0); }, 100);
    body.querySelector(".ft-grid").addEventListener("click", (e) => {
      const b = e.target.closest(".ft-cell"); if (!b || b.classList.contains("got")) return;
      const n = b.dataset.n;
      if (targets.includes(n)) {
        found.add(n); b.classList.add("got");
        body.querySelector(`[data-t="${CSS.escape(n)}"]`).classList.add("va");
        body.querySelector("[data-fb]").textContent = "";
        if (found.size === targets.length) done();
      } else {
        errs++; b.classList.remove("shake"); void b.offsetWidth; b.classList.add("shake");
        body.querySelector("[data-fb]").textContent = b.dataset.b ? `✗ ${n} : inutilisable, il aurait dû être trié.` : `✗ ${n} : ce n'est pas un outil demandé.`;
      }
    });
  }
  function done() {
    clearInterval(timer);
    res[round] = { t: performance.now() - t0, errs };
    round++;
    if (round === 1) { body.insertAdjacentHTML("beforeend", `<p class="yama-feedback ok" style="min-height:0">Trouvé en <strong>${fmtS(res[0].t)}</strong>, ${errs} erreur${errs > 1 ? "s" : ""}. Voyons le même poste après les 5S.</p>`);
      setTimeout(intro, 1400); return; }
    const gain = Math.round((1 - res[1].t / res[0].t) * 100);
    const max = Math.max(res[0].t, res[1].t);
    body.innerHTML = `
      <div class="ft-res">
        ${res.map((r, i) => `<div class="ft-res-row"><span>${i ? "Après les 5S" : "Poste encombré"}</span>
          <div class="ft-res-bar"><i style="width:${(r.t / max) * 100}%;background:${i ? "var(--va)" : "var(--waste)"}"></i></div>
          <span class="mono">${fmtS(r.t)} · ${r.errs} err.</span></div>`).join("")}
      </div>
      <div class="callout reveal"><p><strong>${gain > 0 ? `${gain} % de temps gagné` : "Même temps, mais sans hésitation"}.</strong>
      Rien n'a été acheté, personne n'a travaillé plus vite : on a seulement supprimé l'inutile et donné une place à chaque chose.
      Moins de recherche, moins de mouvements inutiles, moins d'erreurs (l'outil abîmé n'est plus là pour tromper) : c'est le gain rapide des 5S.</p></div>
      <button class="btn btn-ghost btn-sm" data-again>Rejouer</button>`;
    body.querySelector("[data-again]").addEventListener("click", () => { round = 0; intro(); });
  }
  intro();
}

/* =====================================================================
   5S · 2. Le cycle des 5S (schéma cliquable)
   ===================================================================== */
export const FIVE_S = [
  { jp: "Seiri", s: "Supprimer l'inutile", en: "Sort", d: "Repérer ce qui ne sert pas au poste et l'en sortir : on supprime, on met en attente (ZAD) ou on conserve.",
    steps: ["Délimiter la zone et photographier l'état de départ", "Étiqueter et inventorier : utile, inutile, manquant", "Décider : garder, acheter, valoriser ou placer en ZAD, avec une date de révision"],
    tip: "Trois questions par objet : est-il nécessaire ? Utilisé régulièrement ? En bon état ?" },
  { jp: "Seiton", s: "Situer les choses", en: "Set in order", d: "Une place pour chaque chose, et chaque chose à sa place : on retrouve sans chercher.",
    steps: ["Définir un emplacement par objet, au plus près de son usage", "Garder les allées dégagées et marquées", "Penser sécurité et ergonomie : le lourd à hauteur de hanche"],
    tip: "La règle des 5C : clair, commode, confortable, constant, cohérent." },
  { jp: "Seiso", s: "Scintiller", en: "Shine", d: "Nettoyer pour inspecter : la saleté cache les fuites, l'usure, les dérèglements.",
    steps: ["Repérer les salissures puis leur source", "Supprimer les sources plutôt que nettoyer sans fin", "Écrire la gamme de nettoyage : points, fréquence, méthode"],
    tip: "Une trace d'huile sous une machine n'est pas une tache : c'est le signe d'une fuite." },
  { jp: "Seiketsu", s: "Standardiser", en: "Standardize", d: "Rendre les règles évidentes pour tous, afin de garder l'état obtenu.",
    steps: ["Codes couleur et marquage au sol", "Silhouettes et étiquettes : l'absence d'un objet saute aux yeux", "Photo de référence du poste « en fin de journée »"],
    tip: "Le standard se voit : un coup d'œil suffit pour repérer un écart." },
  { jp: "Shitsuke", s: "Suivre et progresser", en: "Sustain", d: "Respecter les standards par discipline, les auditer et les faire évoluer.",
    steps: ["Audits courts à critères visuels", "Points d'équipe de 10 à 15 minutes", "Tableau de suivi vert, orange, rouge ; fêter les réussites"],
    tip: "Sans suivi, les 5S deviennent une opération ponctuelle et retombent." },
];
export function mountFiveSCycle(root) {
  let cur = null; const seen = new Set();
  root.innerHTML = `
    <div class="lab-head"><span class="tag">Schéma</span><h3>Les 5S : un cycle permanent</h3></div>
    <p class="muted">Touche chaque S pour l'ouvrir. Les trois premiers agissent sur le terrain ; les deux derniers maintiennent et font progresser.</p>
    <div class="fs-groups"><span>Actions de terrain</span><span>Maintien et progrès</span></div>
    <div class="pr-path fs-path" data-path></div><div data-detail></div>`;
  function render() {
    root.querySelector("[data-path]").innerHTML = FIVE_S.map((p, i) => `
      <button class="pr-step${cur === i ? " on" : ""}${seen.has(i) ? " seen" : ""}${i > 2 ? " fs-keep" : ""}" data-p="${i}" aria-pressed="${cur === i}">
        <span class="pr-n">${i + 1}</span><span><strong>${p.jp}</strong><br><small>${p.s}</small></span></button>`).join("")
      + `<span class="pr-loop" aria-hidden="true">↺ puis on recommence : l'amélioration continue</span>`;
    const p = FIVE_S[cur];
    root.querySelector("[data-detail]").innerHTML = p ? `
      <div class="card pr-detail reveal"><span class="eyebrow">${cur + 1}ᵉ S · ${p.en}</span><h4 style="margin:4px 0 6px">${p.jp} : ${p.s}</h4><p style="margin:0">${p.d}</p>
      <ul style="margin:8px 0 0">${p.steps.map((s) => `<li>${s}</li>`).join("")}</ul>
      <p class="muted" style="margin:8px 0 0"><strong>Bonne pratique :</strong> ${p.tip}</p></div>`
      : `<p class="muted" style="margin:10px 0 0">Commence par Seiri.</p>`;
  }
  root.querySelector("[data-path]").addEventListener("click", (e) => {
    const b = e.target.closest("[data-p]"); if (!b) return;
    cur = +b.dataset.p; seen.add(cur); render();
  });
  render();
}

/* =====================================================================
   Standard · 1. Le jeu du cochon (dessiner sans standard, avec un écrit, avec un visuel)
   ===================================================================== */
const PIG_STEPS = [
  "Trace un grand cercle qui remplit la case du centre : la tête.",
  "Ajoute deux oreilles en triangle, posées sur le haut du cercle.",
  "Au milieu du cercle, dessine un ovale avec deux points dedans : le groin.",
  "Place deux yeux juste au-dessus du groin.",
  "Trace un sourire sous le groin.",
  "Termine par une queue en tire-bouchon, dans la case en bas à droite.",
];
// Le modèle visuel numéroté (grille 3 × 3 de 240 px).
const PIG_MODEL = `
  <circle cx="120" cy="120" r="46"/>
  <path d="M84 88 L80 54 L108 76 M156 88 L160 54 L132 76"/>
  <ellipse cx="120" cy="128" rx="17" ry="12"/><circle cx="114" cy="128" r="2.4" class="fill"/><circle cx="126" cy="128" r="2.4" class="fill"/>
  <circle cx="106" cy="106" r="3.2" class="fill"/><circle cx="134" cy="106" r="3.2" class="fill"/>
  <path d="M106 148 Q120 158 134 148"/>
  <path d="M170 186 c10 -10 18 0 10 8 c-8 8 2 16 12 6"/>`;
const PIG_NUMS = [[120, 68, 1], [70, 50, 2], [148, 122, 3], [120, 98, 4], [120, 168, 5], [196, 176, 6]];
function colleaguePig(round, seed) {
  // Cochons des collègues : très variés sans consigne, proches avec l'écrit, identiques avec le visuel.
  const r = (k) => { const x = Math.sin(seed * 97 + k * 13.7) * 10000; return x - Math.floor(x); };
  if (round === 0) {
    const side = r(1) > .4, w = 26 + r(2) * 14, h = 16 + r(3) * 12, hr = 8 + r(5) * 6;
    return side
      ? `<ellipse cx="52" cy="62" rx="${w}" ry="${h}"/><circle cx="${52 + w}" cy="${56 - r(4) * 10}" r="${hr}"/>
         ${[0, 1, 2, 3].slice(0, 2 + Math.round(r(6) * 2)).map((i) => `<path d="M${36 + i * 12} ${62 + h - 4} v${8 + r(7) * 8}"/>`).join("")}
         <path d="M${52 - w} 60 q-8 -6 -4 -12"/>`
      : `<circle cx="60" cy="58" r="${22 + r(2) * 12}"/><circle cx="60" cy="${62 + r(3) * 6}" r="${6 + r(4) * 6}"/>
         <path d="M${44 - r(5) * 6} ${40 - r(6) * 4} l-4 -10 l10 6 M${76 + r(5) * 6} ${40 - r(6) * 4} l4 -10 l-10 6"/>`;
  }
  const j = round === 1 ? 7 : 0, d = (k) => (r(k) - .5) * j;
  return `<circle cx="${60 + d(1)}" cy="${60 + d(2)}" r="${23 + d(3) / 2}"/>
    <path d="M${42 + d(4)} ${44 + d(5)} l${-2 + d(6) / 2} -16 l14 10 M${78 + d(7)} ${44 + d(8)} l${2 + d(9) / 2} -16 l-14 10"/>
    <ellipse cx="${60 + d(10)}" cy="${64 + d(11) / 2}" rx="${8.5 + d(12) / 3}" ry="6"/><path d="M${53 + d(13) / 2} 74 q7 5 14 0"/>
    <circle cx="${53 + d(14) / 2}" cy="${53 + d(15) / 3}" r="1.6" class="fill"/><circle cx="${67 + d(14) / 2}" cy="${53 + d(15) / 3}" r="1.6" class="fill"/>
    ${round === 2 || r(16) > .4 ? `<path d="M${85 + d(17)} 93 c5 -5 9 0 5 4 c-4 4 1 8 6 3"/>` : ""}`;
}

export function mountPigGame(root) {
  const ROUNDS = [
    { t: "Manche 1 · Dessine un cochon", c: "Aucune consigne : dessine un cochon comme tu l'imagines." },
    { t: "Manche 2 · Suis les instructions", c: "Un standard écrit : lis et applique les six instructions, dans l'ordre." },
    { t: "Manche 3 · Copie le modèle", c: "Un standard visuel : reproduis le dessin en suivant les numéros." },
  ];
  const LIMIT = 40;
  let round = 0, timer = null, left = LIMIT;
  const drawings = [];
  root.innerHTML = `
    <div class="lab-head"><span class="tag">Jeu</span><h3>Le jeu du cochon : trois manches de 40 secondes</h3></div>
    <p class="muted">Dessine avec le doigt ou la souris. Après chaque manche, compare ton cochon à ceux de cinq collègues.</p>
    <div data-body></div>`;
  const body = root.querySelector("[data-body]");

  function start() {
    left = LIMIT;
    const R = ROUNDS[round];
    body.innerHTML = `
      <h4 style="margin:0 0 4px">${R.t}</h4><p class="muted" style="margin:0 0 10px">${R.c}</p>
      <div class="pig-play">
        <div class="pig-pad"><canvas width="480" height="480" aria-label="Zone de dessin"></canvas>
          ${round ? `<svg viewBox="0 0 240 240" class="pig-grid" aria-hidden="true"><path d="M80 0V240M160 0V240M0 80H240M0 160H240"/></svg>` : ""}</div>
        <div class="pig-side">
          ${round === 1 ? `<ol class="pig-steps">${PIG_STEPS.map((s) => `<li>${s}</li>`).join("")}</ol>` : ""}
          ${round === 2 ? `<svg viewBox="0 0 240 240" class="pig-model" role="img" aria-label="Modèle numéroté"><path d="M80 0V240M160 0V240M0 80H240M0 160H240" class="grid"/>
            <g class="ink">${PIG_MODEL}</g>${PIG_NUMS.map(([x, y, n]) => `<g class="num"><circle cx="${x}" cy="${y}" r="9"/><text x="${x}" y="${y + 4}">${n}</text></g>`).join("")}</svg>` : ""}
          <div class="pig-ctrl"><span class="mono pig-time" data-time>${LIMIT} s</span>
            <button class="btn btn-ghost btn-sm" data-clear>Effacer</button><button class="btn btn-primary btn-sm" data-stop>J'ai fini</button></div>
        </div>
      </div>`;
    const cv = body.querySelector("canvas"), ctx = cv.getContext("2d");
    ctx.lineWidth = 6; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.strokeStyle = "#2F4858";
    let drawing = false;
    const pos = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height]; };
    cv.addEventListener("pointerdown", (e) => { drawing = true; cv.setPointerCapture(e.pointerId); const [x, y] = pos(e); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + .1, y); ctx.stroke(); });
    cv.addEventListener("pointermove", (e) => { if (!drawing) return; const [x, y] = pos(e); ctx.lineTo(x, y); ctx.stroke(); });
    const up = () => { drawing = false; };
    cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
    body.querySelector("[data-clear]").addEventListener("click", () => ctx.clearRect(0, 0, cv.width, cv.height));
    body.querySelector("[data-stop]").addEventListener("click", () => end(cv));
    timer = setInterval(() => {
      left--; const t = body.querySelector("[data-time]"); if (t) { t.textContent = `${left} s`; t.classList.toggle("warn", left <= 10); }
      if (left <= 0) end(cv);
    }, 1000);
  }
  function end(cv) {
    clearInterval(timer);
    drawings[round] = cv.toDataURL();
    const QUESTION = [
      "Les cochons se ressemblent-ils ? Lequel est le « bon » cochon ?",
      "Mieux qu'à la manche 1 ? Les instructions étaient-elles claires, assez rapides à lire ?",
      "Pourquoi les cochons sont-ils plus proches cette fois ?",
    ][round];
    const ANSWER = [
      "<strong>Aucun</strong> : sans standard, chacun fait à sa façon, et personne ne peut dire quel résultat est le bon.",
      "C'est mieux, mais un texte se lit lentement et s'interprète : « posées sur le haut », c'est où exactement ? Il reste des écarts.",
      "Le modèle <strong>montre</strong> au lieu de décrire : il n'y a rien à interpréter. Même résultat pour tous, et plus vite.",
    ][round];
    body.innerHTML = `
      <h4 style="margin:0 0 8px">${ROUNDS[round].t} · les cochons de l'équipe</h4>
      <div class="pig-wall">
        <figure><img src="${drawings[round]}" alt="Ton dessin"><figcaption>Toi</figcaption></figure>
        ${[1, 2, 3, 4, 5].map((k) => `<figure><svg viewBox="0 0 120 120" class="pig-mini" aria-hidden="true">${colleaguePig(round, k + round * 7)}</svg><figcaption>Collègue ${k}</figcaption></figure>`).join("")}
      </div>
      <p><strong>${QUESTION}</strong></p>
      <button class="btn btn-ghost btn-sm" data-reveal>Voir la réponse</button>
      <div data-ans></div>`;
    body.querySelector("[data-reveal]").addEventListener("click", (e) => {
      e.target.remove();
      body.querySelector("[data-ans]").innerHTML = `<p class="yama-feedback ok" style="min-height:0">${ANSWER}</p>
        ${round < 2 ? `<button class="btn btn-primary" data-next>Manche ${round + 2}</button>` : ""}`;
      if (round < 2) body.querySelector("[data-next]").addEventListener("click", () => { round++; start(); });
      else finish();
    });
  }
  function finish() {
    body.insertAdjacentHTML("beforeend", `
      <div class="grid grid-3" style="margin-top:14px">
        ${["Sans standard", "Un standard écrit", "Un standard visuel"].map((t, i) => `<div class="card pig-sum">
          <img src="${drawings[i]}" alt="Ton cochon, manche ${i + 1}"><h4 style="margin:6px 0 2px">Manche ${i + 1} · ${t}</h4>
          <p class="muted" style="margin:0;font-size:.88rem">${["Chacun sa méthode, aucun résultat de référence.", "Mieux, mais long à lire et sujet à interprétation.", "Même résultat pour tous, plus vite : le support montre."][i]}</p></div>`).join("")}
      </div>
      <div class="callout"><p><strong>Le standard réduit la variabilité : c'est la base de toute amélioration.</strong> Et le meilleur standard est visuel, court, et disponible au poste.</p></div>
      <button class="btn btn-ghost btn-sm" data-again>Rejouer</button>`);
    body.querySelector("[data-again]").addEventListener("click", () => { round = 0; start(); });
  }
  body.innerHTML = `<button class="btn btn-primary" data-go>Démarrer la manche 1</button>`;
  body.querySelector("[data-go]").addEventListener("click", start);
}

/* =====================================================================
   Standard · 2. La cale de la roue (PDCA sur la pente)
   ===================================================================== */
export function mountWedge(root) {
  let level = 0, wedge = true, busy = false;
  const MAX = 4, A = -18 * Math.PI / 180;                     // pente de 18°
  const X0 = 130, Y0 = 236, STEP = 84, R = 40;
  // La pente passe exactement par (X0, Y0), avec l'angle A : la roue et la cale restent posées dessus.
  const lineY = (x) => Y0 + Math.tan(A) * (x - X0);
  const XE = X0 + Math.cos(A) * STEP * (MAX + 1.2);
  const at = (p) => [X0 + Math.cos(A) * STEP * p + Math.sin(A) * R, Y0 + Math.sin(A) * STEP * p - Math.cos(A) * R];
  root.innerHTML = `
    <div class="lab-head"><span class="tag">Schéma animé</span><h3>Le standard : la cale de la roue</h3></div>
    <p class="muted">Chaque tour de PDCA fait monter la roue de l'amélioration sur la pente. Que se passe-t-il sans cale ?</p>
    <svg viewBox="0 0 560 300" class="wedge-svg" role="img" aria-label="Roue du PDCA sur une pente, calée par le standard">
      <defs><marker id="wa" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--text-2)"/></marker></defs>
      <path d="M40 ${lineY(40)} L${XE} ${lineY(XE)} L${XE} ${lineY(40)} Z" fill="var(--surface-2)"/>
      <path d="M40 ${lineY(40)} L${XE} ${lineY(XE)}" stroke="var(--slate)" stroke-width="3"/>
      <path d="M24 280 V30" stroke="var(--text-2)" stroke-width="1.5" marker-end="url(#wa)"/>
      <text x="32" y="40" font-size="12" fill="var(--text-2)">Qualité, performance</text>
      <path d="M24 290 H540" stroke="var(--text-2)" stroke-width="1.5" marker-end="url(#wa)"/>
      <text x="520" y="284" font-size="12" text-anchor="end" fill="var(--text-2)">Temps</text>
      <g class="wedge-block" data-wedge><g transform="rotate(${A * 180 / Math.PI})"><path d="M-76 0 L-36 0 L-36 -22 Z" fill="var(--amber)" stroke="#8a6410" stroke-width="1.5"/></g>
        <text x="-53" y="40" font-size="13" font-weight="700" text-anchor="middle" fill="var(--heading)">Standard</text></g>
      <g class="wedge-wheel" data-wheel><g data-rot>
        <circle r="${R}" fill="var(--surface)" stroke="var(--slate)" stroke-width="3"/>
        <path d="M0 -${R} V${R} M-${R} 0 H${R}" stroke="var(--slate)" stroke-width="2"/>
        ${[["P", -15, -12, "va"], ["D", 15, -12, "slate"], ["C", 15, 22, "va"], ["A", -15, 22, "slate"]].map(([t, x, y]) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Poppins" font-weight="700" font-size="16" fill="var(--heading)">${t}</text>`).join("")}
      </g></g>
    </svg>
    <div class="lab-controls">
      <button class="btn btn-primary" data-up>Un tour de PDCA ↗</button>
      <div class="seg" role="group" aria-label="Cale"><button data-w="1" aria-pressed="true">Avec standard</button><button data-w="0" aria-pressed="false">Sans standard</button></div>
      <button class="btn btn-ghost btn-sm" data-reset>Recommencer</button>
    </div>
    <p class="yama-feedback" data-fb>Niveau de performance : 0. Lance un premier tour de PDCA.</p>`;
  const wheel = root.querySelector("[data-wheel]"), rot = root.querySelector("[data-rot]"), wb = root.querySelector("[data-wedge]");
  const fb = root.querySelector("[data-fb]");
  function place(p, animate = true) {
    const [x, y] = at(p);
    wheel.style.transition = rot.style.transition = animate ? "transform .9s cubic-bezier(.5,0,.3,1)" : "none";
    wheel.style.transform = `translate(${x}px, ${y}px)`;
    rot.style.transform = `rotate(${p * 360}deg)`;                // un tour complet de PDCA par niveau
    const [wx, wy] = [X0 + Math.cos(A) * STEP * p, Y0 + Math.sin(A) * STEP * p];
    wb.style.transition = animate ? "transform .9s cubic-bezier(.5,0,.3,1), opacity .3s" : "none";
    wb.style.transform = `translate(${wx}px, ${wy}px)`;
    wb.style.opacity = wedge ? 1 : 0;
  }
  root.querySelector("[data-up]").addEventListener("click", () => {
    if (busy || level >= MAX) return;
    level++; place(level);
    if (wedge) {
      fb.className = "yama-feedback ok";
      fb.innerHTML = level < MAX ? `Niveau ${level} atteint et <strong>verrouillé</strong> : le standard tient le gain et sert de point de départ au tour suivant.`
        : `Niveau ${MAX} : chaque marche est tenue par un standard. Améliorer, puis standardiser, puis améliorer encore.`;
    } else {
      busy = true;
      fb.className = "yama-feedback"; fb.innerHTML = `Niveau ${level} atteint… mais rien ne retient la roue.`;
      setTimeout(() => {
        level = 0; place(0); busy = false;
        fb.className = "yama-feedback ko";
        fb.innerHTML = "La roue redescend : sans standard, les gains des 5S ou du PDCA s'érodent dès que l'attention se relâche.";
      }, 1300);
    }
  });
  root.querySelector(".seg").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b || busy) return;
    wedge = b.dataset.w === "1";
    root.querySelectorAll(".seg button").forEach((x) => x.setAttribute("aria-pressed", x === b));
    level = 0; place(0);
    fb.className = "yama-feedback"; fb.innerHTML = wedge ? "Avec un standard. Lance un tour de PDCA." : "Sans standard. Lance un tour de PDCA et observe.";
  });
  root.querySelector("[data-reset]").addEventListener("click", () => { if (busy) return; level = 0; place(0); fb.className = "yama-feedback"; fb.innerHTML = "Niveau de performance : 0."; });
  place(0, false);
}

/* =====================================================================
   Routines · 1. L'effet tunnel
   ===================================================================== */
export function mountTunnel(root) {
  const DAYS = 30, START = 4, BASE = 2, SLOPE = 0.45, LIMIT = 3;   // rebuts en %, dérive à partir du jour 4
  const FREQ = [{ k: 30, l: "Mensuel" }, { k: 7, l: "Hebdo" }, { k: 1, l: "Quotidien" }];
  let f = 0;
  root.innerHTML = `
    <div class="lab-head"><span class="tag">Labo</span><h3>L'effet tunnel : combien coûte un point trop rare ?</h3></div>
    <p class="muted">Au jour 4, un réglage dérive et le taux de rebut grimpe. On ne le voit qu'au <strong>prochain point de situation</strong>, puis la correction prend 2 jours. Choisis la fréquence des points.</p>
    <div class="seg" role="group" aria-label="Fréquence des points" data-f>${FREQ.map((x, i) => `<button data-i="${i}" aria-pressed="${i === f}">${x.l}</button>`).join("")}</div>
    <svg viewBox="0 0 560 250" class="tunnel-svg" role="img" aria-label="Taux de rebut sur 30 jours" data-chart></svg>
    <div class="metrics" data-m></div>
    <p class="yama-feedback" data-fb style="margin-top:12px"></p>`;
  let W = 560;
  const X = (d) => 44 + (d / DAYS) * (W - 60), Y = (v) => 214 - (v / 16) * 190;
  function render() {
    const svg = root.querySelector("[data-chart]");
    W = Math.round(Math.max(330, Math.min(560, svg.clientWidth || 560)));
    svg.setAttribute("viewBox", `0 0 ${W} 250`);
    const k = FREQ[f].k;
    const checks = []; for (let d = k; d <= DAYS; d += k) checks.push(d);
    const raw = (d) => (d <= START ? BASE : BASE + (d - START) * SLOPE);
    const detect = checks.find((d) => raw(d) > LIMIT) ?? DAYS;
    const val = (d) => d <= detect ? raw(d) : d >= detect + 2 ? BASE : raw(detect) - (raw(detect) - BASE) * (d - detect) / 2;
    let extra = 0; for (let d = 0; d < DAYS; d += .25) extra += Math.max(0, val(d) - BASE) * .25;
    const pieces = Math.round(extra / 100 * 1000);                     // 1 000 pièces par jour
    const pts = []; for (let d = 0; d <= DAYS; d += .5) pts.push(`${X(d).toFixed(1)},${Y(Math.min(val(d), 16)).toFixed(1)}`);
    root.querySelector("[data-chart]").innerHTML = `
      <path d="M44 214 H${W - 12} M44 20 V214" stroke="var(--text-2)" stroke-width="1.2"/>
      ${[0, 4, 8, 12, 16].map((v) => `<text x="38" y="${Y(v) + 4}" text-anchor="end" font-size="11" fill="var(--text-2)">${v} %</text>`).join("")}
      ${[0, 10, 20, 30].map((d) => `<text x="${X(d)}" y="232" text-anchor="middle" font-size="11" fill="var(--text-2)">j${d}</text>`).join("")}
      <path d="M44 ${Y(LIMIT)} H${W - 12}" stroke="var(--waste)" stroke-dasharray="5 4" stroke-width="1.2"/><text x="${W - 14}" y="${Y(LIMIT) - 5}" text-anchor="end" font-size="11" fill="var(--waste)">seuil 3 %</text>
      <rect x="${X(START)}" y="20" width="${X(detect) - X(START)}" height="194" fill="var(--slate)" opacity=".1"/>
      <text x="${(X(START) + X(detect)) / 2}" y="34" text-anchor="middle" font-size="11" font-weight="700" fill="var(--heading)">${detect - START > 2 ? "dans le noir" : ""}</text>
      <path d="M${X(0)} ${Y(BASE)} L${X(DAYS)} ${Y(BASE)} L${pts.reverse().join(" L")} Z" fill="var(--waste)" opacity=".16"/>
      <polyline points="${pts.reverse().join(" ")}" fill="none" stroke="var(--waste)" stroke-width="2.5" class="tunnel-line"/>
      ${checks.map((d) => `<g><circle cx="${X(d)}" cy="214" r="${k === 1 ? 2.2 : 5}" fill="${d === detect ? "var(--va)" : "var(--slate)"}"/></g>`).join("")}
      <text x="${X(detect)}" y="${Y(Math.min(raw(detect), 16)) - 10}" text-anchor="${detect > 24 ? "end" : "middle"}" font-size="12" font-weight="700" fill="var(--va)">détectée au jour ${detect}</text>`;
    root.querySelector("[data-m]").innerHTML = `
      <div class="metric"><div class="k">Points de situation</div><div class="v">${checks.length}</div></div>
      <div class="metric"><div class="k">Dérive vue après</div><div class="v">${detect - START} <small>jours</small></div></div>
      <div class="metric"><div class="k">Pièces rebutées en trop</div><div class="v" style="color:var(--waste)">${pieces.toLocaleString("fr-FR")}</div></div>`;
    const fb = root.querySelector("[data-fb]");
    fb.className = `yama-feedback ${k === 1 ? "ok" : "ko"}`;
    fb.innerHTML = k === 30 ? "<strong>L'effet tunnel :</strong> tout le mois dans le noir. La dérive s'aggrave jour après jour et coûte très cher avant d'être vue."
      : k === 7 ? "Mieux, mais une semaine de dérive suffit à produire des centaines de rebuts. Le problème a eu le temps de grossir."
      : "<strong>Un point court chaque jour</strong> : l'écart est vu dès qu'il dépasse le seuil et traité tout de suite. C'est tout l'intérêt de l'AIC.";
  }
  root.querySelector("[data-f]").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    f = +b.dataset.i; root.querySelectorAll("[data-f] button").forEach((x) => x.setAttribute("aria-pressed", x === b)); render();
  });
  render();
}

/* =====================================================================
   Routines · 2. Trouve les erreurs d'AIC
   ===================================================================== */
const AIC_OBS = [
  { t: "La réunion se tient assis, dans une salle du deuxième étage, loin de l'atelier.", bad: true, r: "Debout, dans un espace ouvert, près du terrain." },
  { t: "Elle démarre avec dix minutes de retard et dure quarante minutes.", bad: true, r: "À l'heure, et 15 minutes au maximum." },
  { t: "Le tableau affiche encore les chiffres de la semaine dernière.", bad: true, r: "Indicateurs mis à jour à la main, avant la réunion." },
  { t: "Quinze indicateurs sont lus un par un, sans ordre précis.", bad: true, r: "Peu d'indicateurs, visuels, toujours dans le même ordre (sécurité, qualité, délais, coûts)." },
  { t: "Le responsable lit les chiffres ; l'équipe écoute sans rien dire.", bad: true, r: "L'AIC sert à décider, pas à s'informer : chacun y contribue." },
  { t: "Un litige avec un fournisseur occupe vingt minutes de discussion.", bad: true, r: "Les sujets longs sortent de l'AIC et vont dans un point spécifique." },
  { t: "Le plan d'actions compte trente lignes, la plupart sans porteur ni date.", bad: true, r: "5 à 10 lignes, chacune avec un porteur et une échéance sous 10 jours ; le reste est escaladé." },
  { t: "Le chef d'atelier est en congé : l'AIC est annulée toute la semaine.", bad: true, r: "Un animateur et un suppléant sont désignés à l'avance." },
  { t: "On commence par la sécurité : un presque-accident de la veille est évoqué.", bad: false, r: "Bonne pratique : la sécurité passe toujours en premier." },
  { t: "Les indicateurs en écart sont en rouge, ceux qui tiennent l'objectif en vert.", bad: false, r: "Bonne pratique : un coup d'œil suffit pour savoir où s'arrêter." },
  { t: "Un opérateur signale un capteur défaillant : un porteur et une date sont fixés sur-le-champ.", bad: false, r: "Bonne pratique : une action sans porteur ni date n'est jamais traitée." },
  { t: "La réunion se termine par la relecture des actions décidées.", bad: false, r: "Bonne pratique : chacun repart avec les mêmes engagements." },
];
export function mountBadAic(root) {
  const obs = shuffle(AIC_OBS.map((o, i) => ({ ...o, i })));
  const NB = AIC_OBS.filter((o) => o.bad).length;
  const sel = new Set(); let checked = false;
  root.innerHTML = `
    <div class="lab-head"><span class="tag">Exercice</span><h3>Une AIC qui tourne mal : trouve les erreurs</h3></div>
    <p class="muted">Tu observes les AIC de plusieurs ateliers. Touche chaque pratique qui est une <strong>erreur</strong>. <span class="iw-count">${NB} erreurs à trouver</span></p>
    <div class="aic-obs" data-list></div>
    <div class="lab-controls"><button class="btn btn-primary" data-check disabled>Vérifier</button><button class="btn btn-ghost btn-sm" data-reset>Recommencer</button><span class="mono" data-score></span></div>`;
  const list = root.querySelector("[data-list]"), btn = root.querySelector("[data-check]");
  function render() {
    list.innerHTML = obs.map((o) => {
      const on = sel.has(o.i);
      const st = !checked ? "" : o.bad && on ? " ok" : !o.bad && !on ? " ok-neutral" : " ko";
      return `<button class="aic-ob${on ? " on" : ""}${st}" data-i="${o.i}" aria-pressed="${on}" ${checked ? "disabled" : ""}>
        <span class="aic-mark" aria-hidden="true">${on ? "✗" : ""}</span><span>${esc(o.t)}
        ${checked ? `<small>${o.bad ? (on ? "✓ Erreur repérée. " : "Erreur oubliée. ") + "<strong>La règle :</strong> " : !on ? "" : "Ce n'était pas une erreur. "}${esc(o.r)}</small>` : ""}</span></button>`;
    }).join("");
    btn.disabled = checked || sel.size === 0;
    btn.textContent = sel.size && !checked ? `Vérifier (${sel.size} sélectionnée${sel.size > 1 ? "s" : ""})` : "Vérifier";
  }
  list.addEventListener("click", (e) => {
    const b = e.target.closest("[data-i]"); if (!b || checked) return;
    const i = +b.dataset.i; sel.has(i) ? sel.delete(i) : sel.add(i); render();
  });
  btn.addEventListener("click", () => {
    checked = true;
    const good = obs.filter((o) => o.bad && sel.has(o.i)).length, wrong = obs.filter((o) => !o.bad && sel.has(o.i)).length;
    root.querySelector("[data-score]").innerHTML = `<span class="${good === NB && !wrong ? "result-ok" : ""}">${good} / ${NB} erreurs trouvées${wrong ? ` · ${wrong} bonne${wrong > 1 ? "s" : ""} pratique${wrong > 1 ? "s" : ""} prise${wrong > 1 ? "s" : ""} pour une erreur` : ""}</span>`;
    render();
  });
  root.querySelector("[data-reset]").addEventListener("click", () => { sel.clear(); checked = false; root.querySelector("[data-score]").textContent = ""; render(); });
  render();
}

/* =====================================================================
   Routines · 3. Anatomie d'un tableau d'AIC (zones cliquables)
   ===================================================================== */
const BOARD = {
  sqdc: { t: "Les indicateurs S-Q-D-C", d: "Sécurité, qualité, délais, coûts : peu d'indicateurs, toujours dans cet ordre. Vert quand l'objectif est tenu, rouge en cas d'écart : on sait où s'arrêter sans tout lire." },
  pb: { t: "Les problèmes du jour", d: "Chaque problème a un nom, un responsable et une échéance. On nomme le problème et sa cause immédiate ; les sujets longs sortent de l'AIC." },
  plan: { t: "Le plan d'actions", d: "5 à 10 lignes, chacune avec un porteur et une date sous 10 jours. Les actions échues passent en premier. Ce que l'équipe ne peut pas traiter est escaladé." },
  maj: { t: "Mis à jour à la main", d: "Le tableau est rempli avant la réunion, au feutre, avec des éléments concrets : c'est un outil de travail, pas un affichage décoratif." },
};
export function mountAicBoard(root) {
  root.innerHTML = `
    <div class="lab-head"><span class="tag">Schéma</span><h3>Anatomie d'un tableau d'AIC</h3></div>
    <p class="muted">Un exemple fictif d'atelier. Touche chaque zone encadrée en pointillé pour comprendre son rôle.</p>
    <div class="aic-board">
      <div class="aic-top"><strong>Tableau d'AIC · Atelier montage</strong><button class="aic-hot" data-z="maj">✎ mis à jour ce matin</button></div>
      <button class="aic-hot aic-sqdc" data-z="sqdc">
        ${[["S", "Sécurité", "41 jours sans accident", 1], ["Q", "Qualité", "Rebuts 2,6 % (obj. 2 %)", 0], ["D", "Délais", "Plan tenu 5 jours sur 5", 1], ["C", "Coûts", "TRS 76 % (obj. 80 %)", 0]]
          .map(([l, n, v, ok]) => `<span class="aic-kpi ${ok ? "ok" : "ko"}"><b>${l}</b><span>${n}</span><small>${v}</small></span>`).join("")}
      </button>
      <div class="aic-low">
        <button class="aic-hot" data-z="pb"><span class="aic-h">Problèmes du jour</span>
          <span class="aic-row"><span>Fuite d'air poste 3</span><span>Maintenance · jeudi</span></span>
          <span class="aic-row"><span>Étiquettes mal imprimées</span><span>Équipe B · aujourd'hui</span></span></button>
        <button class="aic-hot" data-z="plan"><span class="aic-h">Plan d'actions · 5 à 10 lignes</span>
          <span class="aic-row"><span>Changer le raccord</span><span>Maintenance · jeu. · en cours</span></span>
          <span class="aic-row"><span>Nettoyer l'imprimante</span><span>Équipe B · hier · fait ✓</span></span></button>
      </div>
    </div>
    <div data-detail><p class="muted" style="margin:10px 0 0">Quatre zones à découvrir.</p></div>`;
  const seen = new Set();
  root.querySelector(".aic-board").addEventListener("click", (e) => {
    const b = e.target.closest("[data-z]"); if (!b) return;
    const z = b.dataset.z; seen.add(z);
    root.querySelectorAll("[data-z]").forEach((x) => x.classList.toggle("on", x === b));
    b.classList.add("seen");
    root.querySelector("[data-detail]").innerHTML = `<div class="card pr-detail reveal"><h4 style="margin:0 0 4px">${BOARD[z].t}</h4><p style="margin:0">${BOARD[z].d}</p>
      <p class="muted" style="margin:6px 0 0;font-size:.85rem">${seen.size} / 4 zones vues</p></div>`;
  });
}
