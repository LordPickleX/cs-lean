// Formules et métriques du cours, avec générateurs d'exercices.
// Chaque générateur renvoie { context, table?, questions: [{ q, answer, unit, tol, decimals, steps }] }.
// Les énoncés contiennent volontairement des données inutiles (pièges).

const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const f = (n, d = 2) => Number(n).toLocaleString("fr-FR", { maximumFractionDigits: d });
const eur = (n) => `${Number(n).toLocaleString("fr-FR")} €`;

export const formulaThemes = [
  { id: "flux", label: "Flux et vocabulaire" },
  { id: "jat", label: "Juste-à-temps" },
  { id: "vsm", label: "VSM et lead time" },
  { id: "trs", label: "TRS" },
  { id: "pdca", label: "PDCA et priorisation" },
];

/* ---------------- Générateurs ---------------- */
const gen = {
  takt() {
    const prod = pick(["gourdes isothermes", "casques de vélo", "valves de pneus", "boîtiers électriques", "biberons"]);
    const d = ri(18, 60) * 10, D = ri(215, 250), V = d * D;
    const S = ri(1, 3), P = pick([20, 30, 40, 45]), B = pick([5, 10, 15]);
    const avail = S * 8 * 60 - S * P - S * B;
    const takt = avail / d;
    return {
      context: `Une PME signe un contrat de <strong>${eur(ri(30, 90) * 10000)}</strong> pour livrer <strong>${V.toLocaleString("fr-FR")} ${prod}</strong> sur un an.
        Le site est ouvert <strong>${D} jours par an</strong> et travaille en <strong>${S} équipe${S > 1 ? "s" : ""} de 8 h</strong>.
        Chaque équipe a <strong>${P} min de pause</strong> et <strong>${B} min de réunion de début d'équipe</strong>.
        L'atelier compte ${ri(4, 9)} opérateurs par équipe et la machine principale a un temps de cycle de ${ri(40, 90)} s.`,
      questions: [
        { q: "Quelle est la demande du client par jour (unités) ?", answer: d, unit: "unités/jour", tol: 0.005, decimals: 0,
          steps: [`Demande / jour = ${V.toLocaleString("fr-FR")} ÷ ${D} = <span class="mono">${f(d)}</span>`] },
        { q: "Quel est le temps de production disponible par jour (minutes) ?", answer: avail, unit: "min", tol: 0.005, decimals: 0,
          steps: [`${S} × 8 h × 60 = ${S * 480} min`, `− pauses : ${S} × ${P} = ${S * P} min`, `− réunions : ${S} × ${B} = ${S * B} min`, `Temps disponible = <span class="mono">${avail} min</span>`] },
        { q: "Quel est le takt time (minutes par unité) ?", answer: takt, unit: "min", tol: 0.02, decimals: 2,
          steps: [`Takt = temps disponible ÷ demande = ${avail} ÷ ${d} = <span class="mono">${f(takt)} min</span> (soit ${f(takt * 60, 0)} s)`,
            "Pièges : le montant du contrat, le nombre d'opérateurs et le temps de cycle machine ne servent pas au calcul du takt."] },
      ],
    };
  },

  little() {
    const vol = ri(4, 16) * 100, H = 8;
    const stocks = [ri(5, 30) * 100, ri(10, 40) * 100, ri(5, 30) * 100, ri(5, 25) * 100];
    const inStep = [ri(1, 4) * 50, ri(1, 6) * 50, ri(1, 3) * 50];
    const wip = stocks.reduce((a, b) => a + b, 0) + inStep.reduce((a, b) => a + b, 0);
    const lt = wip / vol;
    return {
      context: `Un atelier de moulage produit <strong>${vol.toLocaleString("fr-FR")} raccords par jour</strong> (journées de ${H} h) : c'est la capacité de son goulot.
        On a compté les en-cours un mardi matin. L'atelier occupe ${ri(800, 2500)} m² et emploie ${ri(12, 40)} personnes.`,
      table: {
        head: ["", "Stock entrée", "Étape 1", "Stock A", "Étape 2", "Stock B", "Étape 3", "Stock sortie"],
        rows: [
          ["Temps de cycle", "–", `${ri(1, 3)} h`, "–", `${ri(1, 3)} h`, "–", `${ri(1, 2)} h`, "–"],
          ["En-cours compté", stocks[0], inStep[0], stocks[1], inStep[1], stocks[2], inStep[2], stocks[3]].map((v) => (typeof v === "number" ? v.toLocaleString("fr-FR") : v)),
        ],
      },
      questions: [
        { q: "Avec la loi de Little, quel est le lead time (en jours) ?", answer: lt, unit: "jours", tol: 0.02, decimals: 2,
          steps: [`En-cours total = stocks (${stocks.join(" + ")}) + étapes (${inStep.join(" + ")}) = <span class="mono">${wip.toLocaleString("fr-FR")}</span>`,
            `Lead time = en-cours ÷ volume produit = ${wip.toLocaleString("fr-FR")} ÷ ${vol.toLocaleString("fr-FR")} = <span class="mono">${f(lt)} jours</span>`,
            "Pièges : les temps de cycle, la surface et l'effectif ne servent pas avec cette méthode."] },
        { q: `Et en heures (journées de ${H} h) ?`, answer: lt * H, unit: "h", tol: 0.02, decimals: 1,
          steps: [`${f(lt)} jours × ${H} h = <span class="mono">${f(lt * H, 1)} h</span>`] },
      ],
    };
  },

  topdown() {
    const ct = [ri(1, 3), ri(1, 4), ri(1, 2), ri(1, 2)];
    const st = [ri(4, 16), ri(8, 24), ri(6, 30), ri(4, 16), ri(6, 20)];
    const sumCt = ct.reduce((a, b) => a + b, 0), sumSt = st.reduce((a, b) => a + b, 0);
    const lt = sumCt + sumSt;
    return {
      context: `On suit un lot de pièces de bout en bout (méthode Top-Down) dans un atelier qui travaille <strong>8 h par jour</strong>.
        Les opérateurs ont aussi relevé le nombre de palettes dans chaque stock.`,
      table: {
        head: ["", "Stock 1", "Étape A", "Stock 2", "Étape B", "Stock 3", "Étape C", "Stock 4", "Étape D", "Stock 5"],
        rows: [
          ["Temps", `${st[0]} h`, `${ct[0]} h`, `${st[1]} h`, `${ct[1]} h`, `${st[2]} h`, `${ct[2]} h`, `${st[3]} h`, `${ct[3]} h`, `${st[4]} h`],
          ["Palettes", ri(2, 9), "–", ri(2, 12), "–", ri(3, 15), "–", ri(2, 9), "–", ri(2, 9)],
        ],
      },
      questions: [
        { q: "Quel est le lead time (en heures) ?", answer: lt, unit: "h", tol: 0.005, decimals: 0,
          steps: [`Σ temps de cycle = ${ct.join(" + ")} = ${sumCt} h`, `Σ temps de stock = ${st.join(" + ")} = ${sumSt} h`, `Lead time = ${sumCt} + ${sumSt} = <span class="mono">${lt} h</span> (soit ${f(lt / 8, 1)} jours de 8 h)`] },
        { q: "Quelle part du lead time se passe en stock (%) ?", answer: (sumSt / lt) * 100, unit: "%", tol: 0.02, decimals: 1,
          steps: [`${sumSt} ÷ ${lt} = <span class="mono">${f((sumSt / lt) * 100, 1)} %</span> : pour réduire le lead time, on réduit les en-cours.`] },
      ],
    };
  },

  pce() {
    const steps = [
      { n: "Découpe", t: ri(20, 60), va: true }, { n: "Contrôle réglementaire", t: ri(10, 30), va: false, k: "NVNE" },
      { n: "Soudure", t: ri(40, 120), va: true }, { n: "Transport vers peinture", t: ri(30, 90), va: false, k: "NVA" },
      { n: "Peinture", t: ri(60, 150), va: true }, { n: "Retouche", t: ri(20, 60), va: false, k: "NVA" },
    ];
    const days = ri(2, 9), H = 8;
    const va = steps.filter((s) => s.va).reduce((a, s) => a + s.t, 0);
    const ltSec = days * H * 3600;
    const pce = (va / ltSec) * 100;
    return {
      context: `Une pièce métallique traverse les étapes ci-dessous (temps de cycle en <strong>secondes</strong>). Son lead time mesuré est de
        <strong>${days} jours</strong> (journées de ${H} h). Le client paie ${eur(ri(40, 200))} la pièce.`,
      table: { head: ["Étape", "Temps de cycle", "Nature"], rows: steps.map((s) => [s.n, `${s.t} s`, s.va ? "VA" : s.k]) },
      questions: [
        { q: "Quel est le PCE (Process Cycle Efficiency), en % ?", answer: pce, unit: "%", tol: 0.03, decimals: 3,
          steps: [`Σ temps VA = ${steps.filter((s) => s.va).map((s) => s.t).join(" + ")} = ${va} s (on exclut NVA et NVNE)`,
            `Lead time = ${days} × ${H} h × 3 600 = ${ltSec.toLocaleString("fr-FR")} s (même unité !)`,
            `PCE = ${va} ÷ ${ltSec.toLocaleString("fr-FR")} = <span class="mono">${f(pce, 3)} %</span>`,
            "Pièges : le prix de vente, et les étapes NVA/NVNE qui ne comptent pas dans le temps VA. Objectif Lean : dépasser 25 %."] },
      ],
    };
  },

  trs() {
    const cap = pick([300, 400, 480, 600, 720]);
    const TO = pick([7, 8, 8, 9]) * 60;
    const nP = 2, P = pick([20, 30]);
    const TR = TO - nP * P;
    const anp = pick([3, 4, 5, 6]);
    const hours = TR / 60;
    const TF = TR - Math.floor(hours) * anp;
    const micro = pick([20, 30, 60]);
    const TN = TF - TF / micro;
    const good = pick([85, 88, 90, 92, 95]);
    const TU = TN * good / 100;
    const trs = (TU / TR) * 100;
    const pieces = (TU * cap) / 60;
    const demand = Math.round((pieces * (pick([0.9, 0.95, 1.05, 1.1]))) / 50) * 50;
    return {
      context: `Une machine a une capacité théorique de <strong>${cap} pièces/heure</strong>. L'atelier est ouvert <strong>${TO / 60} h</strong> par jour,
        avec <strong>${nP} pauses programmées de ${P} min</strong>. On constate <strong>${anp} min d'arrêt non programmé par heure</strong> de temps requis
        (sur ${Math.floor(hours)} heures pleines), et des <strong>micro-arrêts de 1 min toutes les ${micro} min</strong> de fonctionnement.
        <strong>${good} %</strong> des pièces sont bonnes. La machine a coûté ${eur(ri(8, 30) * 10000)} ; le client demande <strong>${demand.toLocaleString("fr-FR")} pièces/jour</strong>.`,
      questions: [
        { q: "Quel est le temps requis TR (min) ?", answer: TR, unit: "min", tol: 0.005, decimals: 0,
          steps: [`TR = TO − arrêts programmés = ${TO} − ${nP} × ${P} = <span class="mono">${TR} min</span>`] },
        { q: "Quel est le TRS réel (%) ?", answer: trs, unit: "%", tol: 0.02, decimals: 1,
          steps: [`TF = ${TR} − ${Math.floor(hours)} × ${anp} = ${f(TF, 1)} min ; TD = ${f(TF / TR * 100, 1)} %`,
            `TN = TF − TF ÷ ${micro} = ${f(TN, 1)} min ; TP = ${f(TN / TF * 100, 1)} %`,
            `TU = ${good} % × TN = ${f(TU, 1)} min ; TQ = ${good} %`,
            `TRS = TU ÷ TR = ${f(TU, 1)} ÷ ${TR} = <span class="mono">${f(trs, 1)} %</span>`] },
        { q: "Combien de pièces bonnes par jour ?", answer: pieces, unit: "pièces", tol: 0.02, decimals: 0,
          steps: [`Pièces bonnes = TU × cadence = ${f(TU, 1)} min × ${cap} ÷ 60 = <span class="mono">${f(pieces, 0)}</span>`,
            pieces >= demand ? `${f(pieces, 0)} ≥ ${demand} : la demande est tenue.` : `${f(pieces, 0)} < ${demand} : la demande n'est pas tenue. Sur quel paramètre agir ?`,
            "Piège : le prix de la machine ne sert à rien."] },
      ],
    };
  },

  goulot() {
    const ct = Array.from({ length: 5 }, () => ri(35, 105));
    const S = ri(1, 2), avail = S * (8 * 60 - 40) * 60; // secondes
    const demand = Math.round(avail / ri(55, 75) / 10) * 10;
    const takt = avail / demand;
    const max = Math.max(...ct), gi = ct.indexOf(max);
    const cap = Math.floor(avail / max);
    const constraints = ct.filter((c) => c > takt).length;
    return {
      context: `Une ligne de 5 étapes travaille en <strong>${S} équipe${S > 1 ? "s" : ""}</strong> de 8 h, avec <strong>40 min de pauses et réunions par équipe</strong>.
        La demande client est de <strong>${demand} unités par jour</strong>. Le stock d'entrée contient ${ri(200, 900)} unités.`,
      table: { head: ["", "Étape 1", "Étape 2", "Étape 3", "Étape 4", "Étape 5"], rows: [["Temps de cycle", ...ct.map((c) => `${c} s`)], ["Opérateurs", ...ct.map(() => ri(1, 3))]] },
      questions: [
        { q: "Quel est le takt time (secondes) ?", answer: takt, unit: "s", tol: 0.02, decimals: 1,
          steps: [`Temps disponible = ${S} × (480 − 40) × 60 = ${avail.toLocaleString("fr-FR")} s`, `Takt = ${avail.toLocaleString("fr-FR")} ÷ ${demand} = <span class="mono">${f(takt, 1)} s</span>`] },
        { q: "Combien d'étapes sont des contraintes (temps de cycle > takt) ?", answer: constraints, unit: "étapes", tol: 0, decimals: 0,
          steps: [`Étapes au-dessus de ${f(takt, 1)} s : ${ct.map((c, i) => (c > takt ? `étape ${i + 1} (${c} s)` : null)).filter(Boolean).join(", ") || "aucune"} → <span class="mono">${constraints}</span>`] },
        { q: "Quelle est la capacité maximale de la ligne (unités par jour) ?", answer: cap, unit: "unités", tol: 0.01, decimals: 0,
          steps: [`Le goulot est l'étape ${gi + 1} (${max} s) : il fixe la capacité de tout le processus.`, `Capacité = ${avail.toLocaleString("fr-FR")} ÷ ${max} = <span class="mono">${cap}</span> unités/jour`,
            "Pièges : le stock d'entrée et le nombre d'opérateurs ne changent pas le calcul."] },
      ],
    };
  },

  self() {
    const s = pick([20, 30, 40, 45, 60]), n = ri(4, 18);
    const lt = ((n + 1) * s) / 60;
    return {
      context: `Au self, le cuisinier sert <strong>1 plat toutes les ${s} secondes</strong>. Il y a <strong>${n} personnes devant vous</strong>.
        Le menu coûte ${f(ri(8, 15) + 0.5)} € et la salle compte ${ri(20, 60)} tables.`,
      questions: [
        { q: "Quel est votre lead time (minutes) ?", answer: lt, unit: "min", tol: 0.02, decimals: 2,
          steps: [`En-cours = ${n} personnes + vous = ${n + 1}`, `Débit = 1 ÷ ${s} s = ${f(60 / s, 2)} plats/min`, `Lead time = ${n + 1} ÷ ${f(60 / s, 2)} = <span class="mono">${f(lt)} min</span>`,
            "Pour réduire le lead time : augmenter la capacité (second cuisinier) ou limiter l'en-cours."] },
      ],
    };
  },

  yamazumi() {
    const ct = Array.from({ length: 5 }, () => ri(30, 100));
    const takt = pick([50, 55, 60, 65]);
    const sum = ct.reduce((a, b) => a + b, 0), avg = sum / 5;
    return {
      context: `Une ligne de 5 étapes doit tenir un <strong>takt time de ${takt} s</strong>. Le chef d'équipe propose de « simplement rééquilibrer » le travail entre les étapes.
        La ligne produit ${pick(["des cafetières", "des perceuses", "des tableaux électriques"])} vendus ${eur(ri(50, 400))}.`,
      table: { head: ["", "Étape 1", "Étape 2", "Étape 3", "Étape 4", "Étape 5"], rows: [["Temps de cycle", ...ct.map((c) => `${c} s`)]] },
      questions: [
        { q: "Après un équilibrage parfait, quel serait le temps de cycle moyen par étape (s) ?", answer: avg, unit: "s", tol: 0.01, decimals: 1,
          steps: [`Σ temps = ${ct.join(" + ")} = ${sum} s`, `Moyenne = ${sum} ÷ 5 = <span class="mono">${f(avg, 1)} s</span>`,
            avg > takt ? `${f(avg, 1)} s > takt de ${takt} s : équilibrer ne suffit pas, il faut aussi réduire la NVA.` : `${f(avg, 1)} s ≤ takt de ${takt} s : un rééquilibrage peut suffire.`] },
        { q: "Combien d'étapes faudrait-il au minimum pour tenir le takt (arrondi supérieur) ?", answer: Math.ceil(sum / takt), unit: "étapes", tol: 0, decimals: 0,
          steps: [`Σ temps ÷ takt = ${sum} ÷ ${takt} = ${f(sum / takt, 2)} → <span class="mono">${Math.ceil(sum / takt)}</span> étapes`] },
      ],
    };
  },

  rpn() {
    const modes = ["Fuite au raccord", "Étiquette illisible", "Vis manquante"].map((n) => ({ n, F: ri(1, 10), G: ri(1, 10), D: ri(1, 10), cost: ri(1, 20) * 100 }));
    modes.forEach((m) => (m.rpn = m.F * m.G * m.D));
    const top = modes.reduce((a, b) => (b.rpn > a.rpn ? b : a));
    return {
      context: `Une équipe réalise une AMDEC sur trois modes de défaillance (notes de 1 à 10). Le coût annuel estimé est indiqué pour information.`,
      table: { head: ["Mode de défaillance", "Fréquence", "Gravité", "Détection", "Coût annuel"], rows: modes.map((m) => [m.n, m.F, m.G, m.D, eur(m.cost)]) },
      questions: [
        { q: "Quelle est la criticité (RPN) du mode le plus critique ?", answer: top.rpn, unit: "", tol: 0, decimals: 0,
          steps: [...modes.map((m) => `${m.n} : ${m.F} × ${m.G} × ${m.D} = ${m.rpn}`), `Le plus critique : ${top.n} avec <span class="mono">${top.rpn}</span>.`, "Piège : le coût annuel n'entre pas dans le RPN."] },
      ],
    };
  },

  matrice() {
    const w = [pick([1, 3, 9]), pick([1, 3, 9]), pick([3, 9])];
    const causes = ["Chargement tardif", "Colis mal classés", "Adresses incomplètes"].map((n) => ({ n, c: [pick([0, 1, 3, 9]), pick([0, 1, 3, 9]), pick([0, 1, 3, 9])] }));
    causes.forEach((x) => (x.t = x.c.reduce((a, v, i) => a + v * w[i], 0)));
    const target = pick(causes);
    return {
      context: `Matrice de cause à effet sur des retards de livraison. Pondération des critères : délai ${w[0]}, coût ${w[1]}, satisfaction client ${w[2]}.`,
      table: { head: ["Cause", "Délai", "Coût", "Satisfaction"], rows: causes.map((x) => [x.n, ...x.c]) },
      questions: [
        { q: `Quel est le total de la cause « ${target.n} » ?`, answer: target.t, unit: "", tol: 0, decimals: 0,
          steps: [`Total = Σ pondération × corrélation = ${target.c.map((v, i) => `${w[i]} × ${v}`).join(" + ")} = <span class="mono">${target.t}</span>`] },
      ],
    };
  },

  debit() {
    const units = ri(12, 60) * 10, minutes = pick([30, 45, 90, 120, 150]);
    return {
      context: `En sortie de ligne, on a compté <strong>${units} colis expédiés en ${minutes} min</strong>. ${ri(3, 8)} préparateurs travaillent sur la ligne.`,
      questions: [
        { q: "Quel est le débit (colis par heure) ?", answer: (units / minutes) * 60, unit: "colis/h", tol: 0.01, decimals: 1,
          steps: [`Débit = ${units} ÷ ${minutes} min × 60 = <span class="mono">${f((units / minutes) * 60, 1)} colis/h</span>`, "Piège : l'effectif ne change pas le débit mesuré."] },
      ],
    };
  },
};

/* ---------------- Fiches ---------------- */
export const formulas = [
  { id: "takt", theme: "jat", name: "Takt time", formula: "Takt time = temps de production disponible ÷ nombre d'unités à produire",
    vars: "Temps disponible = temps d'ouverture − pauses − réunions. Le takt est le temps entre deux produits finis bons.",
    example: "8 h disponibles pour 240 commandes : 2 min par commande. 420 min ÷ 21 unités = 20 min.",
    trap: "On vise un temps de cycle légèrement inférieur au takt pour couvrir les aléas, sans produire plus vite que la demande.", ex: "takt" },
  { id: "goulot", theme: "jat", name: "Capacité et goulot", formula: "Capacité = temps disponible ÷ temps de cycle du goulot",
    vars: "Le goulot est l'étape la plus lente : il fixe la capacité de tout le processus. Une contrainte est une étape dont le temps de cycle dépasse le takt.",
    example: "Étapes à 45, 75, 40, 100 et 55 s, takt de 60 s : 2 contraintes (75 et 100 s), le goulot est l'étape à 100 s.",
    trap: "Ajouter des opérateurs sur une étape qui n'est pas le goulot ne change pas la capacité.", ex: "goulot" },
  { id: "yamazumi", theme: "vsm", name: "Équilibrage (Yamazumi)", formula: "Temps moyen par étape = Σ temps de cycle ÷ nombre d'étapes  ·  Étapes minimum = ⌈ Σ temps ÷ takt ⌉",
    vars: "On compare le temps moyen au takt : s'il le dépasse, rééquilibrer ne suffit pas.",
    example: "315 s ÷ 5 étapes = 63 s, au-dessus d'un takt de 60 s : il faut aussi réduire la NVA.",
    trap: "Supprimer d'abord le gaspillage (NVA), puis rééquilibrer.", ex: "yamazumi" },
  { id: "debit", theme: "flux", name: "Débit", formula: "Débit = unités terminées ÷ durée",
    vars: "Mesuré en sortie de processus.", example: "60 colis expédiés par heure.", trap: "Ne pas confondre débit (sortie) et demande (takt).", ex: "debit" },
  { id: "little", theme: "flux", name: "Loi de Little", formula: "Lead time moyen = en-cours moyen ÷ débit",
    vars: "En-cours : stocks + unités en cours de traitement. Débit (volume produit) : la capacité maximale, fixée par le goulot. En régime stable.",
    example: "7 700 unités en cours ÷ 1 000 unités/jour = 7,7 jours.",
    trap: "Méthode plus rapide mais moins précise que la méthode Top-Down : le comptage des en-cours varie d'un jour à l'autre.", ex: "little" },
  { id: "self", theme: "flux", name: "Loi de Little : file d'attente", formula: "Temps d'attente = (personnes devant + vous) ÷ débit de service",
    vars: "Cas particulier de la loi de Little appliqué à une file.", example: "1 plat toutes les 30 s, 6 personnes devant : 7 ÷ 2 = 3,5 min.",
    trap: "Ne pas oublier de se compter soi-même dans l'en-cours.", ex: "self" },
  { id: "topdown", theme: "vsm", name: "Lead time (méthode Top-Down)", formula: "Lead time = Σ temps de cycle + Σ temps de stock",
    vars: "On suit une unité de bout en bout, comme sur la frise d'une VSM. Aussi : lead time = Σ VA + Σ NVA + Σ NVNE.",
    example: "(1 + 2 + 1) h + (8 + 16 + 24 + 12) h = 64 h, dont 94 % en stock.",
    trap: "Plus précise, mais plus longue que la loi de Little.", ex: "topdown" },
  { id: "pce", theme: "vsm", name: "PCE (Process Cycle Efficiency)", formula: "PCE = Σ temps VA ÷ lead time",
    vars: "Aussi appelé Value Added Ratio. Temps VA : somme des temps de cycle des étapes à valeur ajoutée.",
    example: "10 min de VA pour 53 h de lead time : 0,3 %.",
    trap: "Exprimer les deux temps dans la même unité ! Un processus amélioré par le Lean dépasse souvent 25 %.", ex: "pce" },
  { id: "trs", theme: "trs", name: "TRS", formula: "TRS = TD × TP × TQ = TU ÷ TR",
    vars: "TD = TF ÷ TR (disponibilité) · TP = TN ÷ TF (performance) · TQ = TU ÷ TN (qualité). TR = TO − arrêts programmés ; TF = TR − arrêts non programmés ; TN = TF − pertes de rendement ; TU = TN − pertes qualité.",
    example: "Tétinator : TU 335 min ÷ TR 420 min = 79,8 %.",
    trap: "Les arrêts programmés (pauses, week-ends) ne pénalisent pas le TRS : ils sont retirés du temps requis.", ex: "trs" },
  { id: "rpn", theme: "pdca", name: "Criticité AMDEC (RPN)", formula: "RPN = fréquence × gravité × détection",
    vars: "Chaque critère est noté (souvent de 1 à 10).", example: "F 4 × G 8 × D 3 = 96.", trap: "Un mode peu fréquent mais très grave et mal détecté peut être le plus critique.", ex: "rpn" },
  { id: "matrice", theme: "pdca", name: "Matrice de cause à effet", formula: "Total d'une cause = Σ (pondération du critère × corrélation)",
    vars: "Pondération : 1 peu, 3 important, 9 très important. Corrélation : 0, 1, 3 ou 9.",
    example: "9 × 9 + 3 × 1 + 9 × 9 = 165.", trap: "On retient les causes aux totaux les plus élevés.", ex: "matrice" },
];

export function generate(exId) { return gen[exId](); }
export const exerciseIds = Object.keys(gen);
