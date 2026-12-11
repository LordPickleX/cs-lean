// Labos courts du module « Flux et gaspillages ».
import { esc, shuffle, fmt } from "../util.js";
import { mudas } from "../data/muda.js";

/* ------------------------------------------------------------------ */
/* Frise du délai : avant / avec le Lean                               */
/* ------------------------------------------------------------------ */
export function mountLeadBar(root) {
  const before = [12, 5, 18, 5, 22, 4, 15, 6, 13];      // alternance gaspillage / VA
  const after = [3, 5, 4, 5, 5, 4, 3, 6, 2];
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  const segs = (arr) => arr.map((v, i) => `<span class="${i % 2 ? "seg-va" : "seg-w"}" style="flex-grow:${v}"></span>`).join("");
  root.innerHTML = `
    <div class="lab-head"><span class="tag">Animation</span><h3>Même valeur ajoutée, délai réduit</h3></div>
    <div class="leadbar">
      <div></div><div class="legend" style="justify-content:space-between"><span>Commande du client</span><span>Livraison</span></div>
      <div class="row-label">Avant</div><div><div class="track" style="width:100%">${segs(before)}</div></div>
      <div class="row-label">Avec le Lean</div><div><div class="track" data-lean style="width:100%">${segs(before)}</div></div>
    </div>
    <div class="lab-controls">
      <button class="btn btn-primary" data-act="lean">Éliminer les gaspillages</button>
      <div class="legend"><span><i style="background:var(--va)"></i>Valeur ajoutée</span><span><i style="background:var(--waste)"></i>Gaspillages</span></div>
      <span class="mono muted" data-out></span>
    </div>`;
  const track = root.querySelector("[data-lean]");
  const out = root.querySelector("[data-out]");
  let lean = false;
  root.querySelector('[data-act="lean"]').addEventListener("click", (e) => {
    lean = !lean;
    const arr = lean ? after : before;
    track.querySelectorAll("span").forEach((s, i) => (s.style.flexGrow = arr[i]));
    track.style.width = `${(sum(arr) / sum(before)) * 100}%`;
    e.target.textContent = lean ? "Revenir à l'état initial" : "Éliminer les gaspillages";
    out.textContent = lean ? `Délai : −${Math.round((1 - sum(after) / sum(before)) * 100)} % · VA inchangée` : "";
  });
}

/* ------------------------------------------------------------------ */
/* Tri VA / NVA / NVNE                                                 */
/* ------------------------------------------------------------------ */
const ACTIVITIES = [
  { t: "Imprimer les pages du livre", c: "VA", why: "Transformation que le client paie." },
  { t: "Attendre 6 h en file devant la presse", c: "NVA", why: "Attente : aucun gain pour le client." },
  { t: "Établir la facture du client", c: "NVNE", why: "Fonction support : nécessaire à l'entreprise, sans valeur pour le produit." },
  { t: "Relier la couverture", c: "VA", why: "Transformation que le client paie." },
  { t: "Déplacer les palettes d'un bâtiment à l'autre", c: "NVA", why: "Transport sans valeur ajoutée." },
  { t: "Réaliser le contrôle de sécurité imposé par la réglementation", c: "NVNE", why: "Réglementaire : obligatoire, mais le client ne le « paie » pas." },
  { t: "Réimprimer un livre mal découpé", c: "NVA", why: "Non-conformité : retravail." },
  { t: "Couper les pages au format", c: "VA", why: "Transformation que le client paie." },
  { t: "Saisir la même commande dans deux logiciels", c: "NVA", why: "Opération inutile (sur-traitement)." },
  { t: "Gérer la paie des opérateurs", c: "NVNE", why: "Fonction support (ressources humaines)." },
];

export function mountSorter(root) {
  const items = shuffle(ACTIVITIES);
  root.innerHTML = `
    <div class="lab-head"><span class="tag">Exercice</span><h3>Classe les activités d'un fabricant de livres photo</h3></div>
    <p class="muted">Pour chaque activité : est-ce de la valeur ajoutée, du gaspillage, ou de la non-valeur ajoutée nécessaire ?</p>
    <div class="sorter">
      ${items.map((it, i) => `
        <div class="sort-item" data-i="${i}">
          <span class="txt">${esc(it.t)}</span>
          <div class="seg" role="group" aria-label="Catégorie" style="--cols:3">
            <button data-v="VA" aria-pressed="false">VA</button>
            <button data-v="NVA" aria-pressed="false">NVA</button>
            <button data-v="NVNE" aria-pressed="false">NVNE</button>
          </div>
          <span class="fb"></span>
        </div>`).join("")}
    </div>
    <div class="lab-controls">
      <button class="btn btn-primary" data-act="check" disabled>Vérifier</button>
      <span data-score class="mono"></span>
    </div>`;
  const answers = {};
  const checkBtn = root.querySelector('[data-act="check"]');
  root.querySelectorAll(".sort-item").forEach((row) => {
    row.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      row.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
      answers[row.dataset.i] = b.dataset.v;
      row.classList.remove("ok", "ko");
      checkBtn.disabled = Object.keys(answers).length < items.length;
    });
  });
  checkBtn.addEventListener("click", () => {
    let ok = 0;
    root.querySelectorAll(".sort-item").forEach((row) => {
      const it = items[row.dataset.i];
      const good = answers[row.dataset.i] === it.c;
      ok += good;
      row.classList.toggle("ok", good); row.classList.toggle("ko", !good);
      row.querySelector(".fb").innerHTML = `${good ? "✓" : `✗ Réponse : <strong>${it.c}</strong>.`} ${esc(it.why)}`;
    });
    root.querySelector("[data-score]").innerHTML = `<span class="${ok === items.length ? "result-ok" : ""}">${ok} / ${items.length} bonnes réponses</span>`;
  });
}

/* ------------------------------------------------------------------ */
/* Les 3M sur le graphique de charge                                   */
/* ------------------------------------------------------------------ */
export function mountThreeM(root) {
  const base = [0.68, 1.17, 0.84, 1.39, 0.56]; // charge / takt de référence
  let loads = [...base], takt = 1, show = { muda: false, muri: false, mura: false }, smoothing = false;
  root.innerHTML = `
    <div class="lab-head"><span class="tag">Labo</span><h3>Retrouve les 3M sur le graphique de charge</h3></div>
    <p class="muted">Cinq activités, leur charge de travail, et la ligne du <strong>takt time</strong> (le rythme de la demande).
    Où se trouvent le gaspillage, la surcharge et le déséquilibre ?</p>
    <div class="lab-controls">
      <button class="btn btn-ghost btn-sm" data-show="muda">Où est le muda ?</button>
      <button class="btn btn-ghost btn-sm" data-show="muri">Où est le muri ?</button>
      <button class="btn btn-ghost btn-sm" data-show="mura">Où est le mura ?</button>
    </div>
    <div class="threem grid threem-grid">
      <svg viewBox="0 0 560 330" role="img" aria-label="Graphique de charge par activité avec ligne de takt time"></svg>
      <div data-explain class="grid" style="gap:10px"></div>
    </div>
    <div class="lab-controls">
      <label>Demande client <input type="range" min="0.75" max="1.45" step="0.01" value="1" data-takt> <span class="mono" data-takt-out></span></label>
      <button class="btn btn-primary btn-sm" data-act="level">Lisser la charge (heijunka)</button>
      <button class="btn btn-ghost btn-sm" data-act="reset">Réinitialiser</button>
    </div>
    <p class="lab-foot" data-foot></p>`;
  const svg = root.querySelector("svg");
  const explain = root.querySelector("[data-explain]");
  const X0 = 50, Y0 = 290, Hmax = 250, BW = 70, STEP = 98;
  const scaleY = (v) => (v / 1.6) * Hmax;

  const TEXT = {
    muda: { c: "var(--waste)", t: "MUDA", d: "Temps disponible non utilisé sous le takt time : attente, capacité qui ne crée pas de valeur." },
    muri: { c: "var(--slate)", t: "MURI", d: "Ce qui dépasse le takt time : surcharge des personnes ou des machines." },
    mura: { c: "var(--amber)", t: "MURA", d: "Écarts de charge d'une activité à l'autre : déséquilibre, variabilité." },
  };

  function render() {
    const ty = Y0 - scaleY(takt);
    let h = `
      <line x1="${X0 - 10}" y1="${Y0}" x2="540" y2="${Y0}" stroke="var(--text-2)" stroke-width="2"/>
      <line x1="${X0 - 10}" y1="${Y0}" x2="${X0 - 10}" y2="20" stroke="var(--text-2)" stroke-width="2"/>
      <text x="${X0 - 4}" y="24" font-size="12" fill="var(--text-2)" font-style="italic">temps</text>
      <text x="540" y="${Y0 + 34}" font-size="12" fill="var(--text-2)" text-anchor="end" font-style="italic">activités</text>`;
    loads.forEach((l, i) => {
      const x = X0 + i * STEP, top = Y0 - scaleY(l);
      const work = Math.min(l, takt);
      h += `<rect x="${x}" y="${Y0 - scaleY(work)}" width="${BW}" height="${scaleY(work)}" fill="var(--va-soft)" stroke="var(--slate)" stroke-width="1.5" style="transition:all .8s"/>`;
      if (l < takt) {
        h += `<rect x="${x}" y="${ty}" width="${BW}" height="${scaleY(takt - l)}" fill="${show.muda ? "var(--waste)" : "transparent"}" stroke="${show.muda ? "var(--slate)" : "var(--border)"}" stroke-dasharray="${show.muda ? "" : "4 4"}" stroke-width="1.5" style="transition:all .6s"/>`;
      } else if (l > takt) {
        h += `<rect x="${x}" y="${top}" width="${BW}" height="${scaleY(l - takt)}" fill="${show.muri ? "var(--slate)" : "var(--va-soft)"}" stroke="var(--slate)" stroke-width="1.5" style="transition:all .6s"/>`;
      }
      h += `<text x="${x + BW / 2}" y="${Y0 + 20}" text-anchor="middle" font-size="14" font-weight="600" fill="var(--text)">${i + 1}</text>`;
    });
    // Ligne de takt
    h += `<line x1="${X0 - 10}" y1="${ty}" x2="545" y2="${ty}" stroke="var(--va)" stroke-width="3" stroke-dasharray="12 8" style="transition:all .4s"/>
          <text x="545" y="${ty - 8}" text-anchor="end" font-size="13" font-weight="700" fill="var(--va)">Takt time</text>`;
    if (show.mura) {
      const mx = Math.max(...loads), mn = Math.min(...loads);
      if (mx - mn > 0.02) {
        const xa = X0 + 5 * STEP - 18;
        h += `<line x1="${xa}" y1="${Y0 - scaleY(mx)}" x2="${xa}" y2="${Y0 - scaleY(mn)}" stroke="var(--amber)" stroke-width="3" marker-start="url(#ar)" marker-end="url(#ar)"/>
              <line x1="${X0}" y1="${Y0 - scaleY(mx)}" x2="${xa}" y2="${Y0 - scaleY(mx)}" stroke="var(--amber)" stroke-dasharray="3 4"/>
              <line x1="${X0}" y1="${Y0 - scaleY(mn)}" x2="${xa}" y2="${Y0 - scaleY(mn)}" stroke="var(--amber)" stroke-dasharray="3 4"/>`;
      }
    }
    svg.innerHTML = `<defs><marker id="ar" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z" fill="var(--amber)"/></marker></defs>${h}`;

    explain.innerHTML = Object.entries(show).filter(([, v]) => v).map(([k]) => `
      <div class="card reveal" style="padding:14px 16px;border-left:6px solid ${TEXT[k].c}">
        <strong style="font-family:var(--font-title)">${TEXT[k].t}</strong><p style="margin:4px 0 0;font-size:.9rem">${TEXT[k].d}</p>
      </div>`).join("") || `<p class="muted" style="font-size:.92rem">Clique sur les boutons au-dessus du graphique pour révéler chaque famille de gaspillage.</p>`;

    const muda = loads.reduce((a, l) => a + Math.max(0, takt - l), 0);
    const muri = loads.reduce((a, l) => a + Math.max(0, l - takt), 0);
    const spread = Math.max(...loads) - Math.min(...loads);
    root.querySelector("[data-foot]").innerHTML =
      `Muda : <span class="mono">${fmt(muda * 100, 0)}</span> · Muri : <span class="mono">${fmt(muri * 100, 0)}</span> · Écart de charge (mura) : <span class="mono">${fmt(spread * 100, 0)}</span> (en % du takt de référence). ` +
      (smoothing ? (muri < 0.01
        ? "Charge lissée : plus de mura ni de muri. Il reste du muda : la capacité excédentaire peut être réaffectée."
        : "Charge lissée, mais la charge moyenne dépasse le takt : il faut aussi agir sur la capacité.")
        : "");
    root.querySelector("[data-takt-out]").textContent = `takt ×${fmt(takt, 2)}`;
  }

  root.querySelectorAll("[data-show]").forEach((b) => b.addEventListener("click", () => {
    const k = b.dataset.show;
    show[k] = !show[k];
    b.classList.toggle("btn-primary", show[k]); b.classList.toggle("btn-ghost", !show[k]);
    render();
  }));
  root.querySelector("[data-takt]").addEventListener("input", (e) => { takt = 2.2 - +e.target.value; render(); });
  root.querySelector('[data-act="level"]').addEventListener("click", () => {
    const mean = loads.reduce((a, b) => a + b, 0) / loads.length;
    loads = loads.map(() => mean); smoothing = true;
    show = { muda: true, muri: true, mura: true };
    root.querySelectorAll("[data-show]").forEach((b) => { b.classList.add("btn-primary"); b.classList.remove("btn-ghost"); });
    render();
  });
  root.querySelector('[data-act="reset"]').addEventListener("click", () => {
    loads = [...base]; takt = 1; smoothing = false; show = { muda: false, muri: false, mura: false };
    root.querySelector("[data-takt]").value = 1;
    root.querySelectorAll("[data-show]").forEach((b) => { b.classList.remove("btn-primary"); b.classList.add("btn-ghost"); });
    render();
  });
  // Le curseur représente la demande : plus de demande = takt plus court.
  takt = 2.2 - 1.2; // 1
  render();
}

/* ------------------------------------------------------------------ */
/* Cartes TIMWOODS                                                     */
/* ------------------------------------------------------------------ */
export function mountMudaCards(root) {
  root.innerHTML = `<div class="muda-grid">
    ${mudas.map((m) => `
      <button class="muda-card" aria-pressed="false" aria-label="${esc(m.fr)} : retourner la carte">
        <div class="inner">
          <div class="face front">
            <div class="letter">${m.id[0]}</div>
            <div class="en">${esc(m.en)}</div>
            <h4>${esc(m.fr)}</h4>
            <p style="font-size:.85rem;margin:0" class="muted">${esc(m.short)}</p>
            <span class="hint">Toucher pour retourner ↻</span>
          </div>
          <div class="face back">
            <strong>C'est quoi ?</strong><div>${esc(m.what)}</div>
            <strong>Ce que ça coûte</strong><div>${m.cost.map(esc).join(" · ")}</div>
            <strong>Solutions</strong><div>${m.fix.map(esc).join(" · ")}</div>
          </div>
        </div>
      </button>`).join("")}
  </div>`;
  root.querySelectorAll(".muda-card").forEach((c) => c.addEventListener("click", () => {
    c.setAttribute("aria-pressed", c.getAttribute("aria-pressed") !== "true");
  }));
}

/* ------------------------------------------------------------------ */
/* Chasse aux 8 muda dans un atelier stylisé                           */
/* ------------------------------------------------------------------ */
// m = indice du muda ; trap = fausse piste (pas un gaspillage).
const SPOTS = [
  { m: 7, x: 118, y: 78, r: 62 },   // Compétences : boîte à idées abandonnée
  { trap: "kanban", x: 432, y: 72, r: 62 },
  { trap: "secu", x: 838, y: 84, r: 54 },
  { trap: "va", x: 105, y: 232, r: 62 },
  { m: 5, x: 290, y: 212, r: 60 },  // Opération inutile : 5 visas
  { m: 1, x: 512, y: 214, r: 62 },  // Stock
  { m: 3, x: 735, y: 212, r: 66 },  // Attente
  { m: 6, x: 92, y: 398, r: 56 },   // Non-conformité
  { m: 0, x: 262, y: 425, r: 62 },  // Transport
  { m: 2, x: 470, y: 420, r: 60 },  // Mouvement
  { trap: "twi", x: 650, y: 440, r: 58 },
  { m: 4, x: 818, y: 425, r: 62 },  // Surproduction
];
const TRAPS = {
  kanban: { t: "Tableau kanban", d: "Un outil visuel qui tire le flux et montre l'avancement : c'est un remède aux gaspillages, pas un gaspillage." },
  secu: { t: "Extincteur et consignes de sécurité", d: "Sécurité et réglementaire : de la non-valeur ajoutée nécessaire (NVNE). On peut l'alléger, pas la supprimer." },
  va: { t: "Opérateur qui assemble le produit", d: "Il transforme le produit d'une façon que le client accepte de payer : c'est de la valeur ajoutée." },
  twi: { t: "Formation au poste", d: "Un tuteur forme un nouvel opérateur (Job Instruction, TWI) : c'est la réponse au muda des compétences sous-exploitées." },
};

function person(x, y, color = "var(--slate)", extra = "") {
  return `<g transform="translate(${x} ${y})">
    <circle cx="0" cy="-34" r="9" fill="${color}"/>
    <path d="M-10 -22h20l-3 26h-14z" fill="${color}"/>
    <path d="M-6 4l-3 22M6 4l3 22" stroke="${color}" stroke-width="5" stroke-linecap="round"/>${extra}</g>`;
}

// Toile d'araignée dans un angle : rayons + fils concentriques légèrement affaissés.
function web(cx, cy, r, a0, a1) {
  const rays = 6, pts = [];
  for (let i = 0; i < rays; i++) {
    const a = a0 + ((a1 - a0) * i) / (rays - 1);
    pts.push([Math.cos(a), Math.sin(a)]);
  }
  let d = pts.map(([c, s]) => `M${cx} ${cy}L${cx + c * r} ${cy + s * r}`).join("");
  [0.3, 0.55, 0.8, 1].forEach((k) => {
    for (let i = 0; i < rays - 1; i++) {
      const [c1, s1] = pts[i], [c2, s2] = pts[i + 1];
      const mx = (c1 + c2) / 2, my = (s1 + s2) / 2;
      d += `M${cx + c1 * r * k} ${cy + s1 * r * k}Q${cx + mx * r * k * 0.82} ${cy + my * r * k * 0.82} ${cx + c2 * r * k} ${cy + s2 * r * k}`;
    }
  });
  return `<path d="${d}" fill="none" stroke="var(--text-2)" stroke-width="1.3" opacity=".9"/>`;
}

function sceneSVG() {
  const box = (x, y, w = 30, h = 24) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="#E9C58F" stroke="#B88A4A" stroke-width="1.5"/><path d="M${x + w / 2} ${y}v${h}" stroke="#B88A4A" stroke-width="1"/>`;
  let stack = "";
  [[0, 0], [32, 0], [64, 0], [16, -26], [48, -26], [0, -52], [32, -52], [64, -52], [16, -78], [48, -78]].forEach(([dx, dy]) => (stack += box(466 + dx, 236 + dy)));
  let finished = "";
  for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) finished += `<rect x="${762 + c * 20}" y="${452 - r * 18}" width="17" height="15" rx="2" fill="var(--slate)" opacity="${0.55 + r * 0.12}"/>`;
  const dust = Array.from({ length: 26 }, (_, i) => `<circle cx="${76 + ((i * 37) % 86)}" cy="${44 + ((i * 23) % 60)}" r="${1 + (i % 3) * 0.6}" fill="var(--text-2)" opacity=".45"/>`).join("");
  return `
  <svg viewBox="0 0 900 520" role="img" aria-label="Atelier stylisé : huit gaspillages et quelques fausses pistes">
    <rect width="900" height="520" fill="var(--surface-2)"/>
    <rect width="900" height="140" fill="var(--surface)"/>
    <line x1="0" y1="140" x2="900" y2="140" stroke="var(--border)" stroke-width="2"/>
    <path d="M0 315h900" stroke="var(--border)" stroke-width="2" stroke-dasharray="14 10"/>

    <!-- Boîte à idées abandonnée -->
    <rect x="70" y="40" width="96" height="74" rx="7" fill="var(--surface-2)" stroke="var(--text-2)" stroke-width="2.5"/>
    <rect x="96" y="54" width="44" height="6" rx="3" fill="var(--text-2)"/>
    <text x="118" y="90" font-size="14" text-anchor="middle" fill="var(--text-2)" font-family="Poppins" font-weight="600">IDÉES</text>
    ${dust}
    ${web(70, 40, 46, 0, Math.PI / 2)}
    ${web(166, 40, 46, Math.PI / 2, Math.PI)}
    ${web(166, 114, 30, Math.PI, Math.PI * 1.5)}
    <path d="M150 12V66" stroke="var(--text-2)" stroke-width="1"/>
    <g transform="translate(150 70)"><ellipse rx="5" ry="6" fill="var(--heading)"/><circle cy="-7" r="3.2" fill="var(--heading)"/>
      <path d="M-4 -3l-8 -5M-4 0l-9 0M-4 3l-8 5M-4 5l-6 8M4 -3l8 -5M4 0l9 0M4 3l8 5M4 5l6 8" stroke="var(--heading)" stroke-width="1.4"/></g>
    <g transform="translate(36 118)"><rect width="86" height="17" rx="4" fill="#FFF3B0" stroke="#D9B23C"/><text x="43" y="12.5" text-anchor="middle" font-size="10" fill="#5A4A12" font-family="Inter">dernière idée : 2019</text></g>

    <!-- Tableau kanban (fausse piste) -->
    <rect x="366" y="24" width="134" height="96" rx="6" fill="var(--surface-2)" stroke="var(--slate)" stroke-width="2"/>
    ${["À faire", "En cours", "Fait"].map((l, i) => `<text x="${388 + i * 44}" y="40" font-size="9" text-anchor="middle" fill="var(--text-2)" font-family="Inter">${l}</text>
      <line x1="${410 + i * 44}" y1="30" x2="${410 + i * 44}" y2="114" stroke="var(--border)" stroke-width="${i < 2 ? 1.5 : 0}"/>`).join("")}
    ${[[0, 0, "var(--amber)"], [0, 1, "var(--va)"], [0, 2, "var(--amber)"], [1, 0, "var(--va)"], [2, 0, "var(--va)"], [2, 1, "var(--amber)"]].map(([c, r, col]) => `<rect x="${375 + c * 44}" y="${48 + r * 22}" width="26" height="17" rx="2" fill="${col}"/>`).join("")}

    <!-- Extincteur et consignes (fausse piste) -->
    <rect x="800" y="58" width="22" height="56" rx="8" fill="#D64541"/>
    <path d="M806 58v-10h10v10M816 50h12l4 8" stroke="var(--heading)" stroke-width="3" fill="none"/>
    <rect x="836" y="46" width="44" height="32" rx="4" fill="#27AE60"/>
    <path d="M846 62h18m-6 -6l6 6l-6 6" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>
    <text x="858" y="96" font-size="9" text-anchor="middle" fill="var(--text-2)" font-family="Inter">Consignes</text>
    <text x="858" y="107" font-size="9" text-anchor="middle" fill="var(--text-2)" font-family="Inter">sécurité</text>

    <!-- Poste d'assemblage (fausse piste) -->
    <rect x="58" y="236" width="100" height="10" rx="3" fill="var(--slate)"/>
    <path d="M66 246v40M150 246v40" stroke="var(--slate)" stroke-width="5"/>
    ${person(112, 230, "var(--va)")}
    <g transform="translate(88 224)"><circle r="10" fill="none" stroke="var(--amber)" stroke-width="5" stroke-dasharray="5 3"/><circle r="3" fill="var(--amber)"/></g>

    <!-- Bureau et visas -->
    <rect x="235" y="230" width="125" height="10" rx="3" fill="var(--slate)"/>
    <path d="M245 240v34M350 240v34" stroke="var(--slate)" stroke-width="5"/>
    <rect x="262" y="186" width="52" height="40" rx="3" fill="var(--surface)" stroke="var(--text-2)" stroke-width="1.5" transform="rotate(-4 288 206)"/>
    ${[0, 1, 2, 3, 4].map((k) => `<circle cx="${272 + k * 9}" cy="${200 + (k % 2) * 10}" r="6" fill="none" stroke="var(--waste)" stroke-width="2" opacity=".8"/>`).join("")}
    <text x="322" y="214" font-size="11" fill="var(--text-2)" font-family="Inter">×5 visas</text>

    <!-- Stock -->
    ${stack}

    <!-- Machine à l'arrêt + opérateur qui attend -->
    <rect x="650" y="160" width="80" height="110" rx="8" fill="var(--surface)" stroke="var(--slate)" stroke-width="2.5"/>
    <rect x="662" y="174" width="56" height="34" rx="4" fill="var(--surface-2)" stroke="var(--slate)" stroke-width="1.5"/>
    <circle cx="690" cy="240" r="10" fill="var(--waste)"/>
    ${person(772, 262)}
    <path d="M796 200h16l-8 10 8 10h-16l8-10z" fill="var(--amber)" stroke="var(--slate)" stroke-width="1.2"/>

    <!-- Bac à rebuts -->
    <path d="M52 385h80l-8 54h-64z" fill="var(--surface)" stroke="var(--slate)" stroke-width="2.5"/>
    ${[[64, 368], [86, 362], [106, 370], [74, 352]].map(([x, y]) => `<g transform="translate(${x} ${y})"><rect width="18" height="14" rx="2" fill="var(--nvne)"/><path d="M3 3l12 8M15 3 3 11" stroke="var(--waste)" stroke-width="2.4"/></g>`).join("")}

    <!-- Chariot et long détour -->
    <path d="M170 500 C 170 380, 360 380, 360 470 S 400 500, 420 340" fill="none" stroke="var(--amber)" stroke-width="2.5" stroke-dasharray="8 6" class="flow-line"/>
    <g transform="translate(222 418)">
      <rect x="0" y="0" width="54" height="26" rx="4" fill="var(--amber)"/>
      <rect x="40" y="-22" width="10" height="24" fill="var(--slate)"/>
      <path d="M54 -10v36h18" stroke="var(--slate)" stroke-width="3" fill="none"/>
      <rect x="56" y="4" width="22" height="16" rx="2" fill="#E9C58F" stroke="#B88A4A"/>
      <circle cx="12" cy="30" r="7" fill="var(--slate)"/><circle cx="44" cy="30" r="7" fill="var(--slate)"/>
    </g>

    <!-- Armoire à outils lointaine + trajet de l'opératrice -->
    <rect x="510" y="360" width="40" height="58" rx="4" fill="var(--surface)" stroke="var(--slate)" stroke-width="2"/>
    <path d="M520 380h20M520 392h20M520 404h20" stroke="var(--text-2)" stroke-width="2"/>
    <path d="M444 460 Q 470 380 505 388" fill="none" stroke="var(--text-2)" stroke-width="2" stroke-dasharray="4 6"/>
    ${person(436, 462, "var(--va)")}

    <!-- Tuteur et nouvel opérateur (fausse piste) -->
    <rect x="612" y="452" width="80" height="9" rx="3" fill="var(--slate)"/>
    ${person(626, 448)}
    ${person(676, 448, "var(--amber)")}
    <path d="M636 412l22 -6" stroke="var(--slate)" stroke-width="4" stroke-linecap="round"/>
    <rect x="642" y="384" width="24" height="18" rx="2" fill="var(--surface)" stroke="var(--text-2)"/>
    <path d="M646 390h16M646 396h12" stroke="var(--text-2)" stroke-width="1.5"/>

    <!-- Surproduction -->
    <rect x="752" y="467" width="135" height="8" fill="var(--slate)"/>
    ${finished}
    <rect x="742" y="370" width="152" height="24" rx="12" fill="var(--waste)"/>
    <text x="818" y="386" font-size="11" text-anchor="middle" fill="#fff" font-family="Inter" font-weight="600">Commandé : 20 · Fait : 60</text>

    ${SPOTS.map((s, i) => `
      <g class="hotspot" data-s="${i}" tabindex="0" role="button" aria-label="Zone suspecte ${i + 1}">
        <circle class="ring" cx="${s.x}" cy="${s.y}" r="${s.r}"/>
        <g class="badge"><circle cx="${s.x + s.r * 0.7}" cy="${s.y - s.r * 0.7}" r="15" fill="${s.trap ? "var(--nvne)" : "var(--waste)"}"/>
        <text x="${s.x + s.r * 0.7}" y="${s.y - s.r * 0.7 + 5}" text-anchor="middle" font-size="14" font-weight="700" fill="#fff" font-family="Poppins">${s.trap ? "✗" : mudas[s.m].id[0]}</text></g>
      </g>`).join("")}
  </svg>`;
}

export function mountMudaHunt(root) {
  const found = new Set();
  const traps = new Set();
  root.innerHTML = `
    <div class="lab-head"><span class="tag">Jeu</span><h3>Chasse aux 8 muda</h3>
      <span class="chip waste" data-count>0 / 8 trouvés</span><span class="chip nvne" data-err>0 fausse piste</span></div>
    <p class="muted">Cet atelier cache les huit gaspillages… et <strong>quatre fausses pistes</strong> qui n'en sont pas.
    Clique (ou touche) les zones suspectes : chaque fausse piste compte comme une erreur.</p>
    <div class="scene-wrap">${sceneSVG()}</div>
    <div class="hunt-info" aria-live="polite"><p class="muted">Indice : cherche ce qui attend, ce qui bouge pour rien, ce qui déborde… et ce qui dort.</p></div>
    <div class="found-list">${mudas.map((m, i) => `<span class="chip" data-f="${i}">${m.id[0]} · ${esc(m.fr)}</span>`).join("")}</div>
    <div class="lab-controls"><button class="btn btn-ghost btn-sm" data-replay>↻ Rejouer</button></div>`;
  const info = root.querySelector(".hunt-info");
  const select = (g) => {
    const s = SPOTS[+g.dataset.s];
    g.classList.add("found");
    if (s.trap) {
      g.classList.add("trap");
      traps.add(s.trap);
      const T = TRAPS[s.trap];
      root.querySelector("[data-err]").textContent = `${traps.size} fausse${traps.size > 1 ? "s" : ""} piste${traps.size > 1 ? "s" : ""}`;
      info.innerHTML = `<div class="callout slate reveal"><p><strong>Fausse piste : ${esc(T.t)}.</strong> ${esc(T.d)}</p></div>`;
      return;
    }
    const m = mudas[s.m];
    found.add(s.m);
    root.querySelector(`[data-f="${s.m}"]`).className = "chip waste pop";
    root.querySelector("[data-count]").textContent = `${found.size} / 8 trouvés`;
    info.innerHTML = `<div class="callout waste reveal"><p><strong>${esc(m.fr)} (${esc(m.en)})</strong> : ${esc(m.scene)}<br><span class="muted">${esc(m.key)}</span></p></div>`;
    if (found.size === 8) info.insertAdjacentHTML("beforeend", `<p class="result-ok pop" style="margin-top:10px">Bravo ! Les 8 muda sont démasqués (TIMWOODS), avec ${traps.size} fausse(s) piste(s) sur 4.</p>`);
  };
  root.querySelectorAll(".hotspot").forEach((g) => {
    g.addEventListener("click", () => select(g));
    g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); select(g); } });
  });
  root.querySelector("[data-replay]").addEventListener("click", () => mountMudaHunt(root));
}

/* ------------------------------------------------------------------ */
/* Calculateurs : takt time et loi de Little                           */
/* ------------------------------------------------------------------ */
export function mountTaktCalc(root) {
  root.innerHTML = `
    <div class="lab-head"><span class="tag">Calcul</span><h3>Takt time</h3></div>
    <div class="calc">
      <div class="fields">
        <label>Temps disponible (h)<input type="number" min="0.5" step="0.5" value="8" data-a></label>
        <label>Demande (unités)<input type="number" min="1" step="1" value="240" data-b></label>
      </div>
      <div class="out" data-out></div>
    </div>`;
  const a = root.querySelector("[data-a]"), b = root.querySelector("[data-b]"), out = root.querySelector("[data-out]");
  const upd = () => {
    const sec = (+a.value * 3600) / Math.max(1, +b.value);
    out.innerHTML = `${sec >= 60 ? `${fmt(sec / 60, 2)} min` : `${fmt(sec, 1)} s`}<small>par unité : le tempo à tenir</small>`;
  };
  a.addEventListener("input", upd); b.addEventListener("input", upd); upd();
}

export function mountLittleCalc(root) {
  root.innerHTML = `
    <div class="lab-head"><span class="tag">Calcul</span><h3>Loi de Little</h3></div>
    <div class="calc">
      <div class="fields">
        <label>En-cours moyen (unités)<input type="number" min="0" step="1" value="120" data-a></label>
        <label>Débit (unités / h)<input type="number" min="0.1" step="1" value="60" data-b></label>
      </div>
      <div class="out" data-out></div>
    </div>`;
  const a = root.querySelector("[data-a]"), b = root.querySelector("[data-b]"), out = root.querySelector("[data-out]");
  const upd = () => {
    const h = +a.value / Math.max(0.1, +b.value);
    out.innerHTML = `${h >= 1 ? `${fmt(h, 2)} h` : `${fmt(h * 60, 1)} min`}<small>lead time moyen = en-cours ÷ débit</small>`;
  };
  a.addEventListener("input", upd); b.addEventListener("input", upd); upd();
}
