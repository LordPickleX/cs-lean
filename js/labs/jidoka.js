// Labos du module « Jidoka » : arrêt au premier défaut, 5 pourquoi, Ishikawa.
import { setupCanvas, cssVar, fmt, whenVisible, esc, shuffle } from "../util.js";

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
      if (visible) { step(dt); draw(); }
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
  { t: "Erreurs de dosage par les nouveaux arrivants", a: "mo" },
  { t: "Personnel pas assez formé", a: "mo" },
];

// Étape 2 : chaque remarque est creusée par des « pourquoi » successifs jusqu'à une cause racine sur laquelle agir.
// Pièges : k = "blame" (un coupable), "sol" (une solution), "fatal" (une fatalité), "off" (n'explique pas le niveau précédent).
const ROOTS = {
  standard: { l: "Pas de standard de travail", act: "Écrire les modes opératoires et les règles (stockage, conditionnement, documents) avec l'atelier, et les revoir à chaque changement." },
  maint: { l: "Pas de maintenance préventive", act: "Plan de maintenance préventive, et maintenance de premier niveau (nettoyage, inspection) confiée aux exploitants : la TPM." },
  achats: { l: "Pas de cahier des charges à l'achat", act: "Spécifier matières et équipements à l'achat, qualifier les fournisseurs et contrôler à réception." },
  forma: { l: "Pas de plan de formation", act: "Plan de formation et d'accueil des nouveaux, matrice des compétences tenue à jour." },
};
const TRAPS = {
  blame: "On cherche un fait, pas un coupable : accuser quelqu'un arrête l'analyse et braque l'équipe.",
  sol: "C'est une solution, pas une cause. On ne propose une action qu'une fois la cause racine trouvée.",
  fatal: "C'est une fatalité : on ne peut pas agir dessus. Continue à demander « pourquoi » jusqu'à une cause maîtrisable.",
  off: "Cela n'explique pas le niveau précédent : le test du « donc » ne fonctionne pas.",
};
const CHAINS = {
  "Glycérine de qualité insuffisante": { r: "achats", lv: [
    ["Un nouveau fournisseur a été retenu sans essai préalable", ["Les opérateurs ne vérifient pas la glycérine", "blame"], ["Il faut changer de fournisseur", "sol"]],
    ["Les achats n'ont aucun cahier des charges pour la glycérine", ["Le fournisseur est malhonnête", "blame"], ["Les clients sont plus exigeants qu'avant", "off"]]] },
  "Deux qualités d'essence pour parfumer": { r: "standard", lv: [
    ["Les deux essences sont rangées au même endroit, sans repère", ["Le parfum plaît moins aux clients", "off"], ["Il faut n'acheter qu'une seule essence", "sol"]],
    ["Aucune règle ne fixe quelle essence utiliser ni où la ranger", ["Le magasinier est distrait", "blame"], ["Les essences se vendent par lots", "off"]]] },
  "Étiquettes qui ne collent pas": { r: "achats", lv: [
    ["La colle ne tient pas sur un savon encore humide", ["Les clients décollent les étiquettes", "off"], ["Il faut ajouter un ruban adhésif", "sol"]],
    ["Les étiquettes ont été achetées sans préciser le support à étiqueter", ["Le fournisseur d'étiquettes travaille mal", "blame"], ["L'humidité, on n'y peut rien", "fatal"]]] },
  "Sachets d'emballage souvent abîmés": { r: "standard", lv: [
    ["Les sachets sont écrasés pendant le stockage", ["Les clients ouvrent mal les sachets", "off"], ["Il faut des sachets plus épais", "sol"]],
    ["Aucune règle de stockage ni de manutention des emballages", ["Les caristes sont brutaux", "blame"], ["Le carton est un matériau fragile", "fatal"]]] },
  "Mise en sachet trop longue": { r: "standard", lv: [
    ["Chaque opérateur s'y prend à sa façon", ["Les opérateurs sont lents", "blame"], ["Il faut embaucher une personne de plus", "sol"]],
    ["Il n'existe aucun mode opératoire pour la mise en sachet", ["Certains opérateurs traînent volontairement", "blame"], ["Les commandes sont plus grosses en fin de mois", "off"]]] },
  "Empaquetage trop complexe": { r: "standard", lv: [
    ["Le paquet a été dessiné sans consulter l'atelier", ["Les opérateurs se plaignent toujours", "blame"], ["Il faut un robot d'emballage", "sol"]],
    ["Aucune règle n'impose de valider un nouveau conditionnement avec la production", ["Le service marketing ne connaît rien à l'usine", "blame"], ["Les clients aiment les beaux paquets", "off"]]] },
  "Étiquettes sans la composition des produits": { r: "standard", lv: [
    ["Le modèle d'étiquette n'a pas suivi le changement de recette", ["Les clients ne lisent pas les étiquettes", "off"], ["Il faut joindre une notice", "sol"]],
    ["Aucune procédure ne prévoit de mettre à jour les documents lors d'un changement", ["Le graphiste a oublié", "blame"], ["L'imprimante est ancienne", "off"]]] },
  "Températures trop hautes dans l'atelier": { r: "maint", lv: [
    ["La climatisation est en panne depuis des semaines", ["C'est l'été", "fatal"], ["Il faut ouvrir les fenêtres", "sol"]],
    ["Les équipements ne sont réparés que lorsqu'ils tombent en panne", ["Le technicien ne fait pas son travail", "blame"], ["Le bâtiment est ancien", "fatal"]]] },
  "Portes de l'atelier qui ne ferment pas": { r: "maint", lv: [
    ["Les ferme-portes cassés ne sont jamais remplacés", ["Le personnel laisse les portes ouvertes exprès", "blame"], ["Il faut installer des rideaux à lanières", "sol"]],
    ["Personne n'inspecte ni n'entretient régulièrement les installations", ["Les portes sont de mauvaise qualité", "off"], ["Les livreurs claquent les portes", "blame"]]] },
  "Manque de ventilation dans les locaux": { r: "forma", lv: [
    ["La ventilation existante est en panne", ["Les locaux sont trop petits", "off"], ["Il faut acheter des ventilateurs", "sol"]],
    ["Personne n'est formé à la maintenance de la ventilation", ["La ventilation est de mauvaise marque", "off"], ["Les opérateurs se plaignent trop", "blame"]]] },
  "Caisses de stockage inadaptées": { r: "achats", lv: [
    ["Les caisses ont été choisies sans tenir compte des produits à stocker", ["Les caristes les remplissent mal", "blame"], ["Il faut acheter de nouvelles caisses", "sol"]],
    ["Aucun cahier des charges n'est établi pour acheter les équipements", ["Le budget est toujours trop serré", "fatal"], ["Les caisses viennent d'un autre site", "off"]]] },
  "Machine à ébavurer en panne": { r: "maint", lv: [
    ["Les pièces d'usure ne sont jamais changées", ["La machine est vieille", "fatal"], ["Il faut acheter une machine neuve", "sol"]],
    ["Il n'existe aucun plan de maintenance préventive", ["L'opérateur force la machine", "blame"], ["Les savons sont trop durs", "off"]]] },
  "Machines de production mal nettoyées": { r: "maint", lv: [
    ["Le nettoyage n'est fait que « quand on a le temps »", ["Les opérateurs sont négligents", "blame"], ["Il faut une entreprise de nettoyage", "sol"]],
    ["Le nettoyage et l'inspection ne sont pas confiés aux exploitants dans leur temps de travail", ["Le savon salit forcément", "fatal"], ["Les machines sont mal conçues", "off"]]] },
  "Erreurs de dosage par les nouveaux arrivants": { r: "forma", lv: [
    ["Les nouveaux apprennent le dosage « sur le tas », en regardant un collègue", ["Les nouveaux ne sont pas sérieux", "blame"], ["Il faut installer un doseur automatique", "sol"]],
    ["Il n'existe aucun plan d'accueil et de formation des nouveaux", ["Les anciens n'aiment pas transmettre", "blame"], ["Le personnel change souvent dans l'industrie", "fatal"]]] },
  "Personnel pas assez formé": { r: "forma", lv: [
    ["Les formations sont reportées faute de temps", ["Le personnel ne veut pas apprendre", "blame"], ["Il faut un module de formation en ligne", "sol"]],
    ["Aucun plan de formation ni suivi des compétences n'existe", ["Les chefs d'équipe ne s'en occupent pas", "blame"], ["La production passe avant tout", "fatal"]]] },
};

function fishbone(byM) {
  const W = 960, H = 380, spineY = 190, headX = 808, bodyR = 898;
  // Tête : flèche à corps rectangulaire, le texte tient dans le corps et reste centré.
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Diagramme d'Ishikawa">
    <path d="M30 ${spineY}H${headX}" stroke="var(--slate)" stroke-width="4"/>
    <path d="M${headX} ${spineY - 32}H${bodyR}L${W - 8} ${spineY}L${bodyR} ${spineY + 32}H${headX}Z" fill="var(--waste)" stroke-linejoin="round"/>
    <text x="${(headX + bodyR) / 2 + 6}" y="${spineY - 4}" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">Retours</text>
    <text x="${(headX + bodyR) / 2 + 6}" y="${spineY + 13}" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">en hausse</text>`;
  const tops = MS.filter((m) => m.top), bots = MS.filter((m) => !m.top);
  const place = (m, i, top) => {
    const xEnd = 318 + i * 230, xStart = xEnd - 110;
    const y0 = top ? 30 : H - 30;
    s += `<path d="M${xStart} ${y0}L${xEnd} ${spineY}" stroke="var(--slate)" stroke-width="2.5"/>
      <rect x="${xStart - 60}" y="${top ? y0 - 24 : y0 + 4}" width="120" height="22" rx="11" fill="var(--slate)"/>
      <text x="${xStart}" y="${top ? y0 - 9 : y0 + 19}" text-anchor="middle" font-size="12" font-weight="600" fill="#fff" font-family="Poppins">${m.l}</text>`;
    (byM[m.v] || []).forEach((c, k) => {
      const f = (k + 1) / ((byM[m.v].length || 1) + 1);
      const x = xStart + (xEnd - xStart) * f, y = y0 + (spineY - y0) * f;
      s += `<path d="M${x - 8} ${y}H${x}" stroke="var(--slate)" stroke-width="1.5"/>
        <text x="${x - 12}" y="${y + 4}" text-anchor="end" font-size="10.5"${c.auto ? ' font-style="italic"' : ""} fill="${c.ok === false ? "var(--waste)" : c.auto ? "var(--text-2)" : "var(--heading)"}">${esc(c.t)}${c.ok === false ? " ✗" : ""}</text>`;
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
        ${list.length ? `<ul>${list.map((c) => `<li class="${c.ok === false ? "ko" : c.auto ? "auto" : ""}">${esc(c.t)}${c.ok === false ? " ✗" : ""}</li>`).join("")}</ul>` : `<p class="fv-empty">…</p>`}
      </div></div>`;
    }).join("")}
    <div class="fv-head">Retours en hausse</div></div>`;
}

// Encart : la chaîne des « pourquoi » se greffe sur le diagramme, comme des arêtes de plus en plus fines.
function wrapWords(str, n) {
  const lines = [""];
  str.split(" ").forEach((w) => { const l = lines[lines.length - 1]; if (l && (l + " " + w).length > n) lines.push(w); else lines[lines.length - 1] = l ? l + " " + w : w; });
  return lines;
}
function branchSVG(m, chain, nLevels) {
  const W = 440, H = 312, spineY = 294;
  const rows = [{ y: 92, x: 40 }, { y: 172, x: 80 }, { y: 252, x: 120 }];
  const cols = ["var(--slate)", "var(--amber)", "var(--va)"];
  const lbl = ["Remarque", "Pourquoi n° 1", "Cause racine"];
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Les pourquoi ajoutés au diagramme d'Ishikawa comme des sous-branches">
    <path d="M0 ${spineY}H${W - 46}" stroke="var(--slate)" stroke-width="4"/>
    <path d="M${W - 46} ${spineY - 14}L${W - 4} ${spineY}L${W - 46} ${spineY + 14}Z" fill="var(--waste)"/>
    <text x="${W - 50}" y="${spineY - 20}" text-anchor="end" font-size="13" font-weight="700" fill="var(--waste)">Retours en hausse</text>
    <path d="M24 22L44 ${spineY}" stroke="var(--slate)" stroke-width="3"/>
    <rect x="2" y="2" width="${m.l.length * 8 + 22}" height="22" rx="11" fill="var(--slate)"/>
    <text x="${13 + m.l.length * 4}" y="17" text-anchor="middle" font-size="12.5" font-weight="600" fill="#fff" font-family="Poppins">${m.l}</text>`;
  rows.forEach((r, i) => {
    const have = i < chain.length, last = i === nLevels - 1;
    const col = have ? (last && i === chain.length - 1 ? cols[2] : cols[Math.min(i, 1)]) : "var(--border)";
    // départ : sur l'arête du niveau précédent (ou sur la branche du M pour la remarque)
    const fromX = i === 0 ? 24 + 20 * ((r.y - 22) / (spineY - 22)) : rows[i - 1].x + 30;
    const fromY = i === 0 ? r.y : rows[i - 1].y;
    if (i > 0) s += `<path d="M${fromX} ${fromY}L${r.x} ${r.y}" stroke="${col}" stroke-width="2.5"${have ? "" : ' stroke-dasharray="5 4"'}/>`;
    s += `<path d="M${i === 0 ? fromX : r.x} ${r.y}H${W - 10}" stroke="${col}" stroke-width="${have ? 2.5 : 2}"${have ? "" : ' stroke-dasharray="5 4"'}/>`;
    s += `<text x="${r.x + 8}" y="${r.y - 44}" font-size="11" font-weight="700" letter-spacing=".04em" fill="${have ? (i === nLevels - 1 ? "var(--va)" : "var(--text-2)") : "var(--text-2)"}">${lbl[i].toUpperCase()}</text>`;
    const lines = have ? wrapWords(chain[i], 44 - i * 4) : ["?"];
    lines.slice(0, 2).forEach((l, k) => { s += `<text x="${r.x + 8}" y="${r.y - 26 + k * 17}" font-size="14" fill="${have ? "var(--heading)" : "var(--text-2)"}"${have ? "" : ' font-style="italic"'}>${esc(l)}</text>`; });
  });
  return s + "</svg>";
}

// Étape 1 : 7 remarques à classer (au moins une par M), les autres sont placées ensuite automatiquement.
const PICK1 = ["Glycérine de qualité insuffisante", "Étiquettes qui ne collent pas", "Mise en sachet trop longue", "Températures trop hautes dans l'atelier",
  "Caisses de stockage inadaptées", "Machine à ébavurer en panne", "Erreurs de dosage par les nouveaux arrivants"];
// Étape 2 : 4 remarques creusées à la main, une par cause racine ; les autres chaînes sont données.
const PICK2 = ["Étiquettes qui ne collent pas", "Sachets d'emballage souvent abîmés", "Machine à ébavurer en panne", "Erreurs de dosage par les nouveaux arrivants"];
const BEST_ROOT = "standard";
const JUSTIF = [
  { t: "Elle explique le plus de remarques (5 sur 15) : un seul chantier supprime le plus grand nombre de retours.", ok: true },
  { t: "Elle traite une cause et non un symptôme : les remarques qu'elle explique ne reviendront pas.", ok: true },
  { t: "C'est la moins chère à traiter.", why: "Rien dans l'analyse ne le dit : on ne connaît pas encore le coût des contre-mesures." },
  { t: "La branche Méthode est toujours la plus importante des 5M.", why: "Aucune branche n'est prioritaire par principe : c'est le nombre d'effets expliqués qui compte." },
  { t: "Traiter les remarques une par une serait trop lent.", why: "C'est vrai, mais cela vaut pour toutes les causes racines : ce n'est pas ce qui distingue celle-ci." },
];

export function mountIshikawa(root) {
  const items = shuffle(CAUSES.filter((c) => PICK1.includes(c.t)));
  const ans = {};
  let checked = false;
  root.innerHTML = `
    <div class="lab-head"><span class="tag">Exercice</span><h3>Ishikawa : une savonnerie reçoit de plus en plus de retours</h3></div>
    <p class="muted">Une enquête auprès des clients et du personnel a fait ressortir 15 remarques. Trois étapes : les <strong>classer</strong> dans les 5M,
    <strong>creuser</strong> les plus parlantes avec les 5 pourquoi, puis <strong>choisir</strong> la cause racine à éliminer en premier.</p>
    <h4 class="ik-step"><span>1</span>Classer les remarques dans les 5M</h4>
    <p class="muted" style="margin-top:0">Classe ces ${items.length} remarques : le diagramme se remplit au fur et à mesure. Les ${CAUSES.length - items.length} autres seront ajoutées ensuite.</p>
    <div class="scene-wrap" data-fish style="margin-bottom:14px"></div>
    <div class="sorter">
      ${items.map((c, i) => `<div class="sort-item" data-i="${i}"><span class="txt">${esc(c.t)}</span>
        <div class="seg" role="group" aria-label="Catégorie" style="--cols:3">${MS.map((m) => `<button data-v="${m.v}" aria-pressed="false">${m.l}</button>`).join("")}</div><span class="fb"></span></div>`).join("")}
    </div>
    <div class="lab-controls"><button class="btn btn-primary" data-check disabled>Vérifier</button><span class="mono" data-score></span></div>
    <div class="callout slate" data-note hidden><p><strong>Diagramme complété :</strong> les ${CAUSES.length - items.length} autres remarques ont été ajoutées <em>en gris</em>.
    Le classement se discute (des caisses inadaptées : matériel ou matière ?) : l'important est l'argumentation. Sur chaque arête, on demande ensuite « pourquoi ? ».</p></div>
    <div data-step2 hidden>
      <h4 class="ik-step"><span>2</span>Creuser les remarques : les 5 pourquoi</h4>
      <p class="muted" style="margin-top:0">Une remarque n'est souvent qu'un symptôme. Pour ces ${PICK2.length} remarques, choisis à chaque niveau la réponse qui explique vraiment le précédent.
      Méfie-toi des pièges : un coupable, une solution déguisée en cause, une fatalité. On s'arrête sur une cause sur laquelle on peut agir durablement : ici, dès le 3ᵉ niveau.</p>
      <div class="iw-nav" data-iwnav></div>
      <div class="iw-grid">
        <div class="iw-card" data-iwcard></div>
        <figure class="iw-branch"><figcaption>Sur le diagramme, chaque « pourquoi » ajoute une arête plus fine :</figcaption><div data-branch></div></figure>
      </div>
      <details class="iw-others" data-others hidden><summary>Les ${CAUSES.length - PICK2.length} autres remarques, analysées de la même façon</summary><div data-otherlist></div></details>
    </div>
    <div data-step3 hidden>
      <h4 class="ik-step"><span>3</span>Choisir la cause racine à éliminer en premier</h4>
      <p class="muted" style="margin-top:0">Les 15 chaînes (les tiennes et celles complétées automatiquement) aboutissent à 4 causes racines. Chaque carte indique combien de remarques elle explique. Tu ne peux lancer qu'un chantier ce mois-ci : lequel ?</p>
      <div data-s3></div>
    </div>`;
  const fish = root.querySelector("[data-fish]");
  const draw = () => {
    const byM = {};
    items.forEach((c, i) => { if (ans[i]) (byM[ans[i]] ||= []).push({ t: c.t, ok: checked ? ans[i] === c.a : undefined }); });
    if (checked) CAUSES.filter((c) => !PICK1.includes(c.t)).forEach((c) => (byM[c.a] ||= []).push({ t: c.t, auto: true }));
    fish.innerHTML = (fish.clientWidth || window.innerWidth) < 560 ? fishboneVertical(byM) : fishbone(byM);
  };
  const onResize = () => { if (!root.isConnected) return window.removeEventListener("resize", onResize); draw(); if (!root.querySelector("[data-step2]").hidden) renderWhy(); };
  window.addEventListener("resize", onResize);
  root.querySelectorAll(".sort-item").forEach((row) => row.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    row.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
    ans[row.dataset.i] = b.dataset.v;
    row.classList.remove("ok", "ko");
    root.querySelector("[data-check]").disabled = Object.keys(ans).length < items.length;
    draw();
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
    checked = true;
    draw();
    if (root.querySelector("[data-step2]").hidden) { root.querySelector("[data-step2]").hidden = false; renderWhy(); }
  });
  draw();

  /* ----- Étape 2 : les 5 pourquoi ----- */
  const mOf = (t) => MS.find((m) => m.v === CAUSES.find((c) => c.t === t).a);
  const st = Object.fromEntries(PICK2.map((t) => [t, { lvl: 0, opts: null, wrong: new Set(), errs: 0, fb: "" }]));
  let cur = 0;
  const done = (t) => st[t].lvl >= CHAINS[t].lv.length;
  const optsFor = (t) => {
    const S = st[t];
    if (!S.opts) { const [good, ...bad] = CHAINS[t].lv[S.lvl]; S.opts = shuffle([{ t: good, ok: true }, ...bad.map(([x, k]) => ({ t: x, k }))]); }
    return S.opts;
  };
  const lower = (x) => x.charAt(0).toLowerCase() + x.slice(1);
  function renderWhy() {
    const t = PICK2[cur], C = CHAINS[t], S = st[t], m = mOf(t);
    root.querySelector("[data-iwnav]").innerHTML = PICK2.map((x, i) => `<button class="iw-dot${done(x) ? " done" : ""}${i === cur ? " cur" : ""}" data-go="${i}"
      aria-label="Remarque ${i + 1}${done(x) ? " (cause racine trouvée)" : ""}" aria-current="${i === cur}">${done(x) ? "✓" : i + 1}</button>`).join("");
    const chain = [t, ...C.lv.slice(0, S.lvl).map((l) => l[0])];
    const fin = done(t);
    root.querySelector("[data-branch]").innerHTML = branchSVG(m, chain, C.lv.length + 1);
    root.querySelector("[data-iwcard]").innerHTML = `
      <div class="iw-head"><span class="fv-m">${m.l}</span><span class="muted">Remarque ${cur + 1} / ${PICK2.length}</span></div>
      <ol class="iw-chain">${chain.map((x, i) => `<li class="${i === 0 ? "sym" : ""}${fin && i === chain.length - 1 ? " root" : ""}">
        <span class="iw-lvl">${i === 0 ? "Remarque" : fin && i === chain.length - 1 ? "Cause racine" : `Pourquoi n° ${i}`}</span>${esc(x)}</li>`).join("")}</ol>
      ${fin ? `
        <div class="card info reveal" style="margin-top:10px"><p style="margin:0"><strong>Test du « donc » :</strong> ${[...chain].reverse().map((x, i) => esc(i ? lower(x) : x)).join(" <strong>donc</strong> ")}.</p>
        <p style="margin:8px 0 0">${S.errs ? `${S.errs} mauvaise${S.errs > 1 ? "s" : ""} réponse${S.errs > 1 ? "s" : ""} avant de trouver la chaîne.` : "Sans faute !"}</p></div>
        <div class="lab-controls">${PICK2.some((x) => !done(x)) ? `<button class="btn btn-primary" data-nextc>Remarque suivante →</button>` : ""}</div>`
      : `
        <p class="iw-q"><strong>Pourquoi ?</strong> « ${esc(chain[chain.length - 1])} » : choisis la cause (1 réponse).</p>
        <div class="iw-opts">${optsFor(t).map((o, i) => `<button class="iw-opt${S.wrong.has(i) ? " ko" : ""}" data-opt="${i}"${S.wrong.has(i) ? " disabled" : ""}>${esc(o.t)}</button>`).join("")}</div>
        ${S.fb ? `<p class="yama-feedback ko" role="status">${S.fb}</p>` : ""}`}`;
    const all = PICK2.every(done);
    const others = root.querySelector("[data-others]");
    if (all && others.hidden) {
      others.hidden = false;
      root.querySelector("[data-otherlist]").innerHTML = `<ul class="iw-olist">${CAUSES.filter((c) => !PICK2.includes(c.t)).map((c) =>
        `<li><strong>${esc(c.t)}</strong> → ${esc(lower(CHAINS[c.t].lv[0][0]))} → <span class="iw-rootname">${esc(lower(CHAINS[c.t].lv[1][0]))}</span></li>`).join("")}</ul>`;
      root.querySelector("[data-step3]").hidden = false;
      renderS3();
    }
  }
  root.querySelector("[data-iwnav]").addEventListener("click", (e) => {
    const b = e.target.closest("[data-go]"); if (!b) return;
    cur = +b.dataset.go; renderWhy();
  });
  root.querySelector("[data-iwcard]").addEventListener("click", (e) => {
    const t = PICK2[cur], S = st[t];
    if (e.target.closest("[data-nextc]")) {
      let i = cur; do { i = (i + 1) % PICK2.length; } while (done(PICK2[i]) && i !== cur);
      cur = i; renderWhy(); return;
    }
    const b = e.target.closest("[data-opt]"); if (!b || done(t)) return;
    const o = S.opts[+b.dataset.opt];
    if (o.ok) { S.lvl++; S.opts = null; S.wrong = new Set(); S.fb = ""; }
    else { S.wrong.add(+b.dataset.opt); S.errs++; S.fb = `✗ ${TRAPS[o.k]}`; }
    renderWhy();
  });

  /* ----- Étape 3 : choisir la cause racine à éliminer, puis justifier ----- */
  const rootsList = shuffle(Object.keys(ROOTS));
  const linked = (k) => CAUSES.filter((c) => CHAINS[c.t].r === k).map((c) => c.t);
  const jOrder = shuffle(JUSTIF.map((_, i) => i));
  const s3 = { pick: null, wrongPicks: new Set(), just: new Set(), justDone: false };
  function renderS3() {
    const box = root.querySelector("[data-s3]");
    const found = s3.pick === BEST_ROOT;
    box.innerHTML = `
      <div class="iw-roots">${rootsList.map((k) => `
        <button class="iw-rootbtn${s3.wrongPicks.has(k) ? " ko" : ""}${found && k === BEST_ROOT ? " ok" : ""}" data-root="${k}"${found || s3.wrongPicks.has(k) ? " disabled" : ""}>
          <span class="iw-rhead"><strong>${ROOTS[k].l}</strong><span class="iw-count">${linked(k).length} remarques</span></span>
          <span class="iw-rlist">${linked(k).map(esc).join(" · ")}</span>
        </button>`).join("")}</div>
      ${s3.pick && !found ? `<p class="yama-feedback ko" role="status">✗ « ${ROOTS[s3.pick].l} » n'explique que ${linked(s3.pick).length} remarques. Laquelle en élimine le plus d'un coup ?</p>` : ""}
      ${found ? `
        <p class="yama-feedback ok" role="status">✓ « ${ROOTS[BEST_ROOT].l} » : ${linked(BEST_ROOT).length} remarques sur 15.</p>
        <p class="iw-q"><strong>Pourquoi est-ce le meilleur choix ?</strong> (2 réponses attendues)</p>
        <div class="iw-opts">${jOrder.map((i) => {
          const j = JUSTIF[i], on = s3.just.has(i), cls = s3.justDone ? (j.ok ? " good" : on ? " ko" : "") : on ? " on" : "";
          return `<button class="iw-opt iw-check${cls}" data-just="${i}" aria-pressed="${on}"${s3.justDone ? " disabled" : ""}>${esc(j.t)}${s3.justDone && !j.ok && on ? `<small>${esc(j.why)}</small>` : ""}</button>`;
        }).join("")}</div>
        ${s3.justDone ? "" : `<div class="lab-controls"><button class="btn btn-primary" data-justok${s3.just.size === 2 ? "" : " disabled"}>Valider (${s3.just.size}/2)</button></div>`}
        ${s3.justDone ? synth() : ""}` : ""}`;
  }
  function synth() {
    const good = [...s3.just].every((i) => JUSTIF[i].ok);
    const errs = PICK2.reduce((a, t) => a + st[t].errs, 0);
    const rows = Object.keys(ROOTS).map((k) => ({ k, n: linked(k).length })).sort((a, b) => b.n - a.n);
    return `
      <p class="yama-feedback ${good ? "ok" : "ko"}" role="status">${good ? "✓ Exactement : c'est le principe de Pareto appliqué aux causes racines." : "Les deux bonnes raisons sont surlignées en vert."}</p>
      <div class="iw-pareto">${rows.map((x, i) => `
        <div class="iw-root${i === 0 ? " top" : ""}">
          <div class="iw-root-head"><strong>${i + 1}. ${ROOTS[x.k].l}</strong><span class="mono">${x.n} remarques</span></div>
          <div class="iw-bar"><i style="width:${(x.n / rows[0].n) * 100}%"></i></div>
          <p style="margin:6px 0 0;font-size:.88rem"><strong>Contre-mesure :</strong> ${ROOTS[x.k].act}</p>
        </div>`).join("")}</div>
      <div class="callout reveal"><p><strong>15 symptômes, 4 causes racines.</strong> Ouvrir les fenêtres, racheter des caisses ou demander aux nouveaux « de faire attention »
      coûterait cher sans rien régler. On élimine d'abord la cause qui explique le plus de retours, on mesure l'effet, puis on passe à la suivante.
      ${errs ? `Sur les 5 pourquoi, ${errs} piège${errs > 1 ? "s" : ""} rencontré${errs > 1 ? "s" : ""} : le plus courant est d'accuser une personne, alors que l'on cherche une défaillance du système.` : ""}</p></div>`;
  }
  root.querySelector("[data-s3]").addEventListener("click", (e) => {
    const r = e.target.closest("[data-root]");
    if (r) { s3.pick = r.dataset.root; if (s3.pick !== BEST_ROOT) s3.wrongPicks.add(s3.pick); renderS3(); return; }
    const j = e.target.closest("[data-just]");
    if (j && !s3.justDone) {
      const i = +j.dataset.just;
      if (s3.just.has(i)) s3.just.delete(i); else if (s3.just.size < 2) s3.just.add(i);
      renderS3(); return;
    }
    if (e.target.closest("[data-justok]") && s3.just.size === 2) { s3.justDone = true; renderS3(); }
  });
}
