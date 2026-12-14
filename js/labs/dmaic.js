// Chapitre 7 « Projet DMAIC » : schémas et labos des modules Introduction au DMAIC, Fresque DMAIC et Posture du manager L6S.
import { esc, shuffle } from "../util.js";

/* =====================================================================
   Commun · les 5 phases
   ===================================================================== */
export const PH = [
  { k: "D", n: "Define", f: "Définir", q: "Quel problème, pour qui, avec quels moyens ?", l: "Charte de projet, SIPOC, équipe lancée" },
  { k: "M", n: "Measure", f: "Mesurer", q: "Où en est-on, avec quelles données fiables ?", l: "Situation de référence : KPI, capabilité, niveau sigma" },
  { k: "A", n: "Analyze", f: "Analyser", q: "Pourquoi le problème existe-t-il ?", l: "Causes fondamentales validées" },
  { k: "I", n: "Improve", f: "Améliorer", q: "Que change-t-on, et est-ce que cela fonctionne ?", l: "Solutions pilotées et plan de déploiement" },
  { k: "C", n: "Control", f: "Contrôler", q: "Comment faire durer les gains ?", l: "Standards, plan de contrôle, passage au repreneur" },
];
const phNames = (idx) => {
  const n = idx.map((j) => PH[j].n);
  return n.length > 1 ? `${n.slice(0, -1).join(", ")} et ${n[n.length - 1]}` : n[0];
};

// Schéma : 5 phases, une question, un livrable, une revue (carte d'information, non cliquable).
export function phaseStrip() {
  return `<div class="dm-strip" role="list" aria-label="Les 5 phases du DMAIC">${PH.map((p, i) => `
    <div class="dm-ph dm-${p.k.toLowerCase()}" role="listitem">
      <div class="dm-h"><b>${p.k}</b><span>${p.n}<small>${i + 1} · ${p.f}</small></span></div>
      <p class="dm-q">${p.q}</p>
      <p class="dm-l"><span>Livrable clé</span>${p.l}</p>
      <div class="dm-rev">◆ Revue de fin de phase</div>
    </div>`).join("")}</div>`;
}

/* =====================================================================
   Introduction · répartition des causes d'un projet mené (5M)
   ===================================================================== */
export function causesSVG() {
  const D = [["Méthode", 44], ["Milieu", 37], ["Matériel", 19], ["Main-d'œuvre", 0], ["Matière", 0]];
  return `<svg viewBox="0 0 320 132" class="cg-svg" role="img" aria-label="Part des causes fondamentales par famille : méthode 44 %, milieu 37 %, matériel 19 %, main-d'œuvre et matière 0 %">
    ${D.map(([n, v], i) => `<text x="92" y="${20 + i * 24}" text-anchor="end" class="vsm-t">${n}</text>
      <rect x="100" y="${9 + i * 24}" width="${v * 4}" height="15" rx="3" fill="${i === 0 ? "var(--waste)" : "var(--slate)"}" opacity="${i === 0 ? 1 : 0.55}"/>
      <text x="${106 + v * 4}" y="${20 + i * 24}" class="vsm-t s">${v} %</text>`).join("")}</svg>`;
}

/* =====================================================================
   Fresque · placer chaque carte dans la ou les bonnes phases
   deck : [{ t, d, r: [phases attendues], o?: [phases acceptées], n?: note }]
   ===================================================================== */
export function mountFresque(root, { deck, size = 16 }) {
  let hand, i, sel, done, res;
  root.innerHTML = `
    <div class="lab-head"><span class="tag">Jeu</span><h3>Construis la fresque</h3></div>
    <p class="muted">Une carte à la fois : touche la ou les phases où elle sert, puis valide. Certaines cartes servent dans plusieurs phases.</p>
    <div class="fq-play" data-play aria-live="polite"></div>
    <h4 class="fq-title">Ta fresque</h4>
    <div class="fq-board" data-board></div>
    <div class="lab-controls"><button class="btn btn-ghost btn-sm" data-act="new">Nouvelle partie</button><span class="mono" data-score></span></div>`;
  const play = root.querySelector("[data-play]"), board = root.querySelector("[data-board]");
  const fits = (c, s) => c.r.every((p) => s.has(p)) && [...s].every((p) => c.r.includes(p) || (c.o || []).includes(p));

  function deal() {
    do { hand = shuffle(deck).slice(0, size); }
    while (!PH.every((_, p) => hand.filter((c) => c.r.includes(p)).length >= 2) || hand.filter((c) => c.r.length > 1).length < 3);
    i = 0; sel = new Set(); done = false; res = []; render();
  }
  function render() {
    const ok = res.filter((x) => x.ok).length;
    root.querySelector("[data-score]").textContent = res.length ? `${ok} / ${res.length} cartes justes` : "";
    board.innerHTML = PH.map((p, j) => `<div class="fq-col dm-${p.k.toLowerCase()}"><div class="fq-ch"><b>${p.k}</b>${p.n}</div><div class="fq-chips">${
      res.filter((x) => x.c.r.includes(j)).map((x) => `<span class="fq-chip ${x.ok ? "ok" : "ko"}">${esc(x.c.t)}</span>`).join("") || `<span class="fq-empty">…</span>`}</div></div>`).join("");
    if (i >= hand.length) {
      play.innerHTML = `<div class="card fq-end"><span class="eyebrow">Fresque terminée</span><p style="margin:4px 0 0"><strong>${ok} / ${hand.length} cartes justes.</strong>
        ${ok === hand.length ? "Sans faute : chaque outil est à sa place." : "Les cartes en orange sont celles à revoir : la fresque ci-dessous montre leur bonne place."} Une nouvelle partie tire d'autres cartes.</p></div>`;
      return;
    }
    const c = hand[i], good = done && fits(c, sel);
    const st = (j) => (!done ? "" : c.r.includes(j) ? " want" : sel.has(j) && !(c.o || []).includes(j) ? " bad" : "");
    play.innerHTML = `
      <div class="fq-card"><span class="eyebrow">Carte ${i + 1} / ${hand.length}</span><strong>${esc(c.t)}</strong><small>${esc(c.d)}</small></div>
      <div class="fq-ph" role="group" aria-label="Phases">${PH.map((p, j) => `<button class="dm-${p.k.toLowerCase()}${st(j)}" data-p="${j}" aria-pressed="${sel.has(j)}" ${done ? "disabled" : ""}><b>${p.k}</b><small>${p.n}</small></button>`).join("")}</div>
      ${done ? `<p class="yama-feedback ${good ? "ok" : "ko"}">${good ? "✓ Juste" : `✗ Attendu : ${phNames(c.r)}`}.${c.o ? ` Accepté aussi : ${phNames(c.o)}.` : ""} ${c.n || ""}</p>` : ""}
      <div class="lab-controls">${done
        ? `<button class="btn btn-primary" data-act="next">${i + 1 < hand.length ? "Carte suivante ›" : "Voir le bilan"}</button>`
        : `<button class="btn btn-primary" data-act="ok" ${sel.size ? "" : "disabled"}>Valider</button>`}</div>`;
  }
  root.addEventListener("click", (e) => {
    const b = e.target.closest("[data-p]"), a = e.target.closest("[data-act]");
    if (b && !done) { const j = +b.dataset.p; sel.has(j) ? sel.delete(j) : sel.add(j); render(); return; }
    if (!a) return;
    if (a.dataset.act === "ok" && sel.size) { done = true; res.push({ c: hand[i], ok: fits(hand[i], sel) }); render(); }
    else if (a.dataset.act === "next") {
      i++; sel = new Set(); done = false; render();
      const r = play.getBoundingClientRect(); if (r.top < 0) play.scrollIntoView({ behavior: "smooth", block: "start" });
    } else if (a.dataset.act === "new") deal();
  });
  deal();
}

// Correction complète : une liste de cartes par phase, pour mountStepPath.
export function fresqueSteps(full) {
  return PH.map((p, j) => ({
    tag: p.n, t: p.f, s: p.q,
    body: `<div class="fq-chips">${full[j].map((t) => `<span class="fq-chip${t.endsWith("*") ? " multi" : ""}">${esc(t.replace(/\*$/, ""))}</span>`).join("")}</div>
      <p class="muted" style="margin:10px 0 0;font-size:.85rem">◆ La colonne se termine par la revue de fin de phase. En pointillés : cartes qui servent aussi dans une autre phase.</p>`,
  }));
}

/* =====================================================================
   Posture · courbes schématiques du progrès, sans et avec management Lean
   ===================================================================== */
export function progressSVG(sustained) {
  const path = sustained
    ? "M24 130H64L74 102H118L128 78H172L182 56H226L236 38H286"
    : "M24 130H64L74 96Q94 98 118 126L128 92Q148 94 172 124L182 90Q202 92 226 124L236 92Q256 94 286 124";
  return `<svg viewBox="0 0 300 160" class="cg-svg" role="img" aria-label="${sustained ? "Courbe en escalier : chaque projet ajoute un gain qui se maintient" : "Courbe en dents de scie : chaque gain retombe après le projet"}">
    <path d="M24 16V140H292" fill="none" stroke="var(--border)" stroke-width="2"/>
    <text x="30" y="14" class="vsm-t s">Performance</text><text x="290" y="154" text-anchor="end" class="vsm-t s">Temps</text>
    <path d="${path}" fill="none" stroke="${sustained ? "var(--va)" : "var(--waste)"}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/>
    ${[69, 123, 177, 231].map((x) => `<circle cx="${x}" cy="148" r="3" fill="var(--slate)" opacity=".5"/>`).join("")}
    <text x="150" y="${sustained ? 120 : 64}" text-anchor="middle" class="vsm-t b">${sustained ? "Gains pérennisés" : "Gains non pérennisés"}</text></svg>`;
}

/* =====================================================================
   Posture · Levez les freins : choisir la réponse du manager L6S
   freins : [{ t, q: [citations], o: [{ t, ok?, why }], p: [[titre, texte] ×4] }]
   ===================================================================== */
export function mountFreins(root, freins) {
  let cur = 0;
  const order = freins.map((f) => shuffle(f.o.map((_, k) => k)));
  const picks = freins.map(() => null);
  root.innerHTML = `
    <div class="lab-head"><span class="tag">Jeu de rôle</span><h3>Le collaborateur dit… tu réponds</h3></div>
    <p class="muted">Huit familles de freins. Pour chacune, choisis la réponse du manager L6S, puis découvre les pistes.</p>
    <div class="fr-nav" data-nav></div>
    <div data-card aria-live="polite"></div>
    <div class="lab-controls">
      <button class="btn btn-ghost btn-sm" data-act="prev">‹ Précédent</button>
      <button class="btn btn-primary btn-sm" data-act="next">Frein suivant ›</button>
      <span class="mono" data-score></span>
    </div>`;
  function render() {
    const f = freins[cur], pk = picks[cur];
    root.querySelector("[data-nav]").innerHTML = freins.map((x, k) => `<button class="fr-dot${k === cur ? " on" : ""}${picks[k] === null ? "" : x.o[picks[k]].ok ? " ok" : " ko"}" data-go="${k}" aria-label="Frein ${k + 1} : ${esc(x.t)}">${k + 1}</button>`).join("");
    const good = f.o.findIndex((o) => o.ok);
    root.querySelector("[data-card]").innerHTML = `
      <div class="fr-card">
        <span class="eyebrow">Frein ${cur + 1} sur ${freins.length}</span><h4>${esc(f.t)}</h4>
        <div class="fr-says"><span class="fr-who">Le collaborateur</span>${f.q.map((x) => `<p class="fr-bubble">« ${esc(x)} »</p>`).join("")}</div>
        <p class="fr-ask">Ta réponse de manager L6S ?</p>
        <div class="fr-opts">${order[cur].map((k) => `<button class="fr-opt${pk === null ? "" : k === good ? " want" : k === pk ? " bad" : ""}" data-o="${k}" ${pk === null ? "" : "disabled"}>« ${esc(f.o[k].t)} »</button>`).join("")}</div>
        ${pk === null ? "" : `<p class="yama-feedback ${f.o[pk].ok ? "ok" : "ko"}">${f.o[pk].ok ? "✓" : "✗"} ${f.o[pk].why}${f.o[pk].ok ? "" : `<br><strong>La réponse en vert :</strong> ${f.o[good].why}`}</p>
        <div class="fr-pistes"><span class="eyebrow">Les pistes du manager L6S</span><div class="fr-grid">${f.p.map(([a, b], j) => `<div><b>${j + 1}. ${esc(a)}</b><small>${esc(b)}</small></div>`).join("")}</div></div>`}
      </div>`;
    const done = picks.filter((x) => x !== null);
    root.querySelector("[data-score]").textContent = done.length ? `${picks.filter((x, k) => x !== null && freins[k].o[x].ok).length} / ${done.length} bonnes réponses` : "";
    root.querySelector('[data-act="prev"]').disabled = cur === 0;
    root.querySelector('[data-act="next"]').disabled = cur === freins.length - 1;
  }
  root.addEventListener("click", (e) => {
    const o = e.target.closest("[data-o]"), g = e.target.closest("[data-go]"), a = e.target.closest("[data-act]");
    if (o && picks[cur] === null) { picks[cur] = +o.dataset.o; render(); }
    else if (g) { cur = +g.dataset.go; render(); }
    else if (a) {
      cur = Math.max(0, Math.min(freins.length - 1, cur + (a.dataset.act === "next" ? 1 : -1))); render();
      const r = root.getBoundingClientRect(); if (r.top < 0) root.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });
  render();
}

/* =====================================================================
   Posture · Les 10 comportements en situation
   B : [{ s (libellé court), t (texte), h (comment le tenir) }] ; sits : [{ t, a: [n° 1…10], m }]
   ===================================================================== */
const bList = (B, idx) => idx.map((n) => `n°${n} (${B[n - 1].s.toLowerCase()})`).join(" et ");
export function mountSituations(root, { B, sits }) {
  let cur = 0, sel = new Set();
  const res = sits.map(() => null);
  root.innerHTML = `
    <div class="lab-head"><span class="tag">Exercice</span><h3>Quel comportement en jeu ?</h3></div>
    <p class="muted">Pour chaque situation, touche le ou les comportements de la carte qui sont en jeu (le nombre attendu est indiqué), puis valide.</p>
    <div class="fr-nav" data-nav></div>
    <div data-card aria-live="polite"></div>
    <div class="lab-controls">
      <button class="btn btn-ghost btn-sm" data-act="prev">‹ Précédente</button>
      <button class="btn btn-primary btn-sm" data-act="next">Situation suivante ›</button>
      <span class="mono" data-score></span>
    </div>`;
  function render() {
    const s = sits[cur], r = res[cur], chosen = r ? new Set(r.sel) : sel;
    root.querySelector("[data-nav]").innerHTML = sits.map((_, k) => `<button class="fr-dot${k === cur ? " on" : ""}${res[k] ? (res[k].ok ? " ok" : " ko") : ""}" data-go="${k}" aria-label="Situation ${k + 1}">${k + 1}</button>`).join("");
    const st = (n) => (!r ? "" : s.a.includes(n) ? " want" : chosen.has(n) ? " bad" : "");
    root.querySelector("[data-card]").innerHTML = `
      <div class="fr-card">
        <span class="eyebrow">Situation ${cur + 1} sur ${sits.length}</span>
        <p class="st-sit">${esc(s.t)}</p>
        <p class="fr-ask">Comportement${s.a.length > 1 ? "s" : ""} en jeu : <strong>${s.a.length} attendu${s.a.length > 1 ? "s" : ""}</strong></p>
        <div class="st-grid">${B.map((b, j) => `<button class="st-b${st(j + 1)}" data-b="${j + 1}" aria-pressed="${chosen.has(j + 1)}" ${r ? "disabled" : ""}><b>${j + 1}</b><span>${esc(b.s)}</span></button>`).join("")}</div>
        ${r ? `<p class="yama-feedback ${r.ok ? "ok" : "ko"}">${r.ok ? "✓ Oui" : "✗ Attendu"} : ${bList(B, s.a)}. <strong>Le manager L6S :</strong> ${esc(s.m)}</p>`
          : `<div class="lab-controls"><button class="btn btn-primary" data-act="ok" ${sel.size ? "" : "disabled"}>Valider</button></div>`}
      </div>`;
    const done = res.filter(Boolean);
    root.querySelector("[data-score]").textContent = done.length ? `${done.filter((x) => x.ok).length} / ${done.length} justes` : "";
    root.querySelector('[data-act="prev"]').disabled = cur === 0;
    root.querySelector('[data-act="next"]').disabled = cur === sits.length - 1;
  }
  root.addEventListener("click", (e) => {
    const b = e.target.closest("[data-b]"), g = e.target.closest("[data-go]"), a = e.target.closest("[data-act]");
    if (b && !res[cur]) { const n = +b.dataset.b; sel.has(n) ? sel.delete(n) : sel.add(n); render(); return; }
    if (g) { cur = +g.dataset.go; sel = new Set(); render(); return; }
    if (!a) return;
    if (a.dataset.act === "ok" && sel.size) {
      const s = sits[cur];
      res[cur] = { sel: [...sel], ok: sel.size === s.a.length && s.a.every((n) => sel.has(n)) };
      sel = new Set(); render();
    } else if (a.dataset.act !== "ok") {
      cur = Math.max(0, Math.min(sits.length - 1, cur + (a.dataset.act === "next" ? 1 : -1))); sel = new Set(); render();
      const rr = root.getBoundingClientRect(); if (rr.top < 0) root.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });
  render();
}

/* =====================================================================
   Posture · Mon engagement : deux comportements à tenir (gardés sur l'appareil)
   ===================================================================== */
const ENG_KEY = "lss-engagement-v1";
export function mountEngagement(root, B) {
  let picks = [];
  try { picks = (JSON.parse(localStorage.getItem(ENG_KEY)) || []).filter((n) => n >= 1 && n <= B.length).slice(0, 2); } catch { /* ignore */ }
  root.innerHTML = `
    <div class="lab-head"><span class="tag">Engagement</span><h3>Deux comportements pour ton projet</h3></div>
    <p class="muted">Choisis les deux comportements que tu veux tenir pendant l'étude de cas DMAIC. Ton choix reste enregistré sur cet appareil.</p>
    <div class="st-grid" data-grid></div>
    <div data-out></div>`;
  function render() {
    root.querySelector("[data-grid]").innerHTML = B.map((b, j) => `<button class="st-b" data-b="${j + 1}" aria-pressed="${picks.includes(j + 1)}"><b>${j + 1}</b><span>${esc(b.s)}</span></button>`).join("");
    root.querySelector("[data-out]").innerHTML = picks.length ? `<div class="grid grid-2" style="margin-top:12px">${picks.map((n) => `
      <div class="card"><span class="eyebrow">Comportement n°${n}</span><p style="margin:4px 0 6px"><strong>${esc(B[n - 1].t)}</strong></p>
      <p class="muted" style="margin:0;font-size:.9rem">Comment le tenir : ${esc(B[n - 1].h)}</p></div>`).join("")}</div>
      ${picks.length < 2 ? `<p class="muted" style="margin-top:8px">Choisis-en un second.</p>` : ""}` : "";
  }
  root.addEventListener("click", (e) => {
    const b = e.target.closest("[data-b]"); if (!b) return;
    const n = +b.dataset.b;
    picks = picks.includes(n) ? picks.filter((x) => x !== n) : [...picks, n].slice(-2);
    try { localStorage.setItem(ENG_KEY, JSON.stringify(picks)); } catch { /* ignore */ }
    render();
  });
  render();
}
