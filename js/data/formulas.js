// Formules et métriques du cours, avec générateurs d'exercices.
// Chaque générateur renvoie { context, table?, questions: [{ q, answer, unit, tol, decimals, steps }] }.
// Les énoncés contiennent volontairement des données inutiles (pièges).

import { phi, sigmaFromDpmo } from "./normal.js";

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
  { id: "six-sigma", label: "Six Sigma" },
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

  capa() {
    const c = pick([
      { what: "le diamètre d'un axe", unit: "mm", T: 25, tol: [0.3, 0.4, 0.5], sd: [0.04, 0.05, 0.06, 0.08, 0.1], step: 0.01, d: 3 },
      { what: "le poids d'un sachet de café", unit: "g", T: 250, tol: [4, 5, 6], sd: [0.8, 1, 1.2, 1.5, 2], step: 0.1, d: 2 },
      { what: "le délai de traitement d'un dossier", unit: "h", T: 48, tol: [8, 10, 12], sd: [1.5, 2, 2.5, 3, 4], step: 0.5, d: 2 },
    ]);
    const tol = pick(c.tol), sd = pick(c.sd), lsl = c.T - tol, usl = c.T + tol;
    const shift = Math.round((Math.random() - 0.5) * tol * 0.8 / c.step) * c.step, mu = +(c.T + shift).toFixed(4);
    const cp = (usl - lsl) / (6 * sd), cpu = (usl - mu) / (3 * sd), cpl = (mu - lsl) / (3 * sd), cpk = Math.min(cpu, cpl);
    const side = cpu < cpl ? "haute (Cpu)" : "basse (Cpl)";
    return {
      context: `Le client exige que ${c.what} soit compris entre <strong>${f(lsl, c.d)} et ${f(usl, c.d)} ${c.unit}</strong>.
        Sur ${ri(5, 12) * 10} mesures, le processus est stable, de moyenne <strong>${f(mu, c.d)} ${c.unit}</strong> et d'écart-type <strong>${f(sd, c.d)} ${c.unit}</strong>.
        La dernière valeur mesurée était ${f(mu + (Math.random() - 0.5) * 2 * sd, c.d)} ${c.unit} ; l'équipe compte ${ri(3, 9)} opérateurs.`,
      questions: [
        { q: "Quel est le Cp ?", answer: cp, unit: "", tol: 0.01, decimals: 2,
          steps: [`Cp = (USL − LSL) ÷ 6σ = (${f(usl, c.d)} − ${f(lsl, c.d)}) ÷ (6 × ${f(sd, c.d)}) = ${f(usl - lsl, c.d)} ÷ ${f(6 * sd, c.d)} = <span class="mono">${f(cp)}</span>`,
            "Le Cp compare la largeur du garage (la tolérance) à celle de la voiture (6σ), sans regarder où elle est garée."] },
        { q: "Quel est le Cpk ?", answer: cpk, unit: "", tol: 0.01, decimals: 2,
          steps: [`Cpu = (USL − X̄) ÷ 3σ = (${f(usl, c.d)} − ${f(mu, c.d)}) ÷ ${f(3 * sd, c.d)} = ${f(cpu)}`,
            `Cpl = (X̄ − LSL) ÷ 3σ = (${f(mu, c.d)} − ${f(lsl, c.d)}) ÷ ${f(3 * sd, c.d)} = ${f(cpl)}`,
            `Cpk = min(Cpu ; Cpl) = <span class="mono">${f(cpk)}</span> : le côté critique est la limite ${side}.`,
            cpk >= 1.33 ? "Cpk ≥ 1,33 : processus capable." : cpk >= 1 ? "Entre 1 et 1,33 : trop juste, surveiller par échantillonnage." : "Cpk < 1 : processus non capable, des unités sortent de la tolérance.",
            "Pièges : la dernière valeur mesurée et l'effectif ne servent pas."] },
        { q: `De combien faut-il décaler la moyenne pour centrer le processus (${c.unit}, signe compris) ?`, answer: c.T - mu, unit: c.unit, tol: 0.001, decimals: c.d,
          steps: [`Centre de la tolérance = (${f(lsl, c.d)} + ${f(usl, c.d)}) ÷ 2 = ${f(c.T, c.d)}`, `Décalage = ${f(c.T, c.d)} − ${f(mu, c.d)} = <span class="mono">${f(c.T - mu, c.d)} ${c.unit}</span>`,
            `Une fois centré, Cpk = Cp = ${f(cp)} : pour aller plus loin, il faut réduire σ.`] },
      ],
    };
  },

  dpmo() {
    const c = pick([
      { u: "formulaires", o: "champs à remplir", ops: [8, 10, 12, 15] }, { u: "cartes électroniques", o: "soudures", ops: [120, 200, 250] },
      { u: "commandes", o: "lignes à préparer", ops: [5, 6, 8] }, { u: "véhicules", o: "points de contrôle", ops: [40, 50, 60] },
    ]);
    const units = pick([200, 250, 400, 500, 800, 1000]), ops = pick(c.ops);
    const defective = ri(Math.round(units * 0.02), Math.round(units * 0.12)), defects = defective + ri(Math.round(defective * 0.1), Math.round(defective * 0.8));
    const dpu = defects / units, ppm = (defective / units) * 1e6, dpmo = (defects * 1e6) / (units * ops);
    return {
      context: `On a contrôlé <strong>${units} ${c.u}</strong>, comportant chacun <strong>${ops} ${c.o}</strong> (opportunités de défaut).
        On a trouvé <strong>${defects} défauts</strong>, répartis sur <strong>${defective} ${c.u} non conformes</strong>. Le contrôle a pris ${ri(2, 9)} heures.`,
      questions: [
        { q: "Quel est le DPU (défauts par unité) ?", answer: dpu, unit: "", tol: 0.005, decimals: 3,
          steps: [`DPU = défauts ÷ unités = ${defects} ÷ ${units} = <span class="mono">${f(dpu, 3)}</span>`] },
        { q: "Quel est le PPM (unités non conformes par million) ?", answer: ppm, unit: "PPM", tol: 0.005, decimals: 0,
          steps: [`PPM = unités non conformes ÷ unités × 10⁶ = ${defective} ÷ ${units} × 10⁶ = <span class="mono">${f(ppm, 0)}</span>`,
            "Une unité avec trois défauts ne compte qu'une fois en PPM."] },
        { q: "Quel est le DPMO ?", answer: dpmo, unit: "DPMO", tol: 0.005, decimals: 0,
          steps: [`DPMO = défauts × 10⁶ ÷ (unités × opportunités) = ${defects} × 10⁶ ÷ (${units} × ${ops}) = <span class="mono">${f(dpmo, 0)}</span>`,
            `Soit un niveau de sigma d'environ ${f(sigmaFromDpmo(dpmo), 1)} (table de conversion). Le DPMO permet de comparer des produits de complexité différente.`,
            "Piège : la durée du contrôle ne sert pas."] },
      ],
    };
  },

  rty() {
    const names = pick([["Saisie", "Vérification", "Validation", "Envoi"], ["Découpe", "Pliage", "Soudure", "Peinture"], ["Accueil", "Diagnostic", "Réparation", "Restitution"]]);
    const n = ri(3, 4), steps = [];
    let inUnits = pick([500, 800, 1000, 1200]);
    const start = inUnits;
    for (let i = 0; i < n; i++) {
      const rework = Math.round(inUnits * ri(1, 6) / 100), scrap = Math.round(inUnits * ri(0, 3) / 100);
      steps.push({ n: names[i], in: inUnits, rework, scrap, fty: (inUnits - rework - scrap) / inUnits });
      inUnits -= scrap;
    }
    const rty = steps.reduce((a, s) => a * s.fty, 1), out = inUnits, k = ri(0, n - 1);
    return {
      context: `Un processus de ${n} étapes reçoit <strong>${start} unités</strong>. À chaque étape, certaines unités sont retouchées (puis continuent) et d'autres rebutées.
        ${out} unités sortent à la fin.`,
      table: { head: ["Étape", "Unités reçues", "Retouchées", "Rebutées"], rows: steps.map((s) => [s.n, s.in, s.rework, s.scrap]) },
      questions: [
        { q: `Quel est le FTY de l'étape « ${steps[k].n} » (%) ?`, answer: steps[k].fty * 100, unit: "%", tol: 0.002, decimals: 2,
          steps: [`FTY = unités bonnes du premier coup ÷ unités reçues = (${steps[k].in} − ${steps[k].rework} − ${steps[k].scrap}) ÷ ${steps[k].in} = <span class="mono">${f(steps[k].fty * 100)} %</span>`,
            "Une unité retouchée n'est pas bonne du premier coup."] },
        { q: "Quel est le RTY du processus (%) ?", answer: rty * 100, unit: "%", tol: 0.005, decimals: 1,
          steps: [...steps.map((s) => `FTY ${s.n} = ${f(s.fty * 100)} %`), `RTY = produit des FTY = ${steps.map((s) => f(s.fty, 4)).join(" × ")} = <span class="mono">${f(rty * 100, 1)} %</span>`] },
        { q: "Quelle est la part de l'usine cachée (%) ?", answer: (1 - rty) * 100, unit: "%", tol: 0.01, decimals: 1,
          steps: [`Usine cachée = 100 % − RTY = <span class="mono">${f((1 - rty) * 100, 1)} %</span> : les unités retouchées ou rebutées quelque part.`,
            `Piège : le rendement final (${out} ÷ ${start} = ${f((out / start) * 100, 1)} %) ignore les retouches et paraît bien meilleur.`] },
      ],
    };
  },

  sigma() {
    const sig = pick([2.5, 3, 3.5, 4, 4.5, 5]) + pick([0, 0.1, 0.2, 0.3]);
    const units = pick([10000, 20000, 50000, 100000]), ops = pick([1, 2, 4, 5]);
    const defects = Math.max(1, Math.round((1 - phi(sig - 1.5)) * units * ops));
    const dpmo = (defects * 1e6) / (units * ops), lvl = sigmaFromDpmo(dpmo), yld = 100 - dpmo / 1e4;
    return {
      context: `Un centre de services a traité <strong>${units.toLocaleString("fr-FR")} demandes</strong>, avec <strong>${ops} opportunité${ops > 1 ? "s" : ""} de défaut</strong> par demande.
        On a relevé <strong>${defects.toLocaleString("fr-FR")} défauts</strong>. Le centre emploie ${ri(20, 80)} personnes.`,
      questions: [
        { q: "Quel est le DPMO ?", answer: dpmo, unit: "DPMO", tol: 0.005, decimals: 0,
          steps: [`DPMO = ${defects.toLocaleString("fr-FR")} × 10⁶ ÷ (${units.toLocaleString("fr-FR")} × ${ops}) = <span class="mono">${f(dpmo, 0)}</span>`] },
        { q: "Quel est le rendement (%) ?", answer: yld, unit: "%", tol: 0.0005, decimals: 2,
          steps: [`Rendement = 100 % − DPMO ÷ 10 000 = <span class="mono">${f(yld, 2)} %</span>`] },
        { q: "Quel est le niveau de sigma (court terme) ?", answer: lvl, unit: "σ", tol: 0.025, decimals: 1,
          steps: [`Z long terme : P(Z ≤ z) = ${f(yld, 2)} % → z = ${f(lvl - 1.5)}`, `Niveau de sigma = z + 1,5 (décalage conventionnel) = <span class="mono">${f(lvl, 1)} σ</span>`,
            "Repères de la table : 66 807 DPMO = 3σ ; 6 210 = 4σ ; 233 = 5σ ; 3,4 = 6σ."] },
      ],
    };
  },

  doe() {
    const c = pick([
      { y: "la résistance d'un collage (N)", f: ["Température", "Pression", "Temps de séchage"] },
      { y: "le rendement d'une réaction (%)", f: ["Température", "Concentration", "Agitation"] },
      { y: "la brillance d'une peinture (points)", f: ["Épaisseur", "Température du four", "Durée de cuisson"] },
    ]);
    const S = [[-1, -1, -1], [1, -1, -1], [-1, 1, -1], [1, 1, -1], [-1, -1, 1], [1, -1, 1], [-1, 1, 1], [1, 1, 1]];
    const eff = [ri(-12, 12), ri(-12, 12), ri(-6, 6)], ab = ri(-4, 4);
    const y = S.map((s) => Math.round(60 + (s[0] * eff[0] + s[1] * eff[1] + s[2] * eff[2] + s[0] * s[1] * ab) / 2 + (Math.random() - 0.5) * 3));
    const E = (fn) => { const hi = [], lo = []; S.forEach((s, i) => (fn(s) > 0 ? hi : lo).push(y[i])); return { hi, lo, e: (hi.reduce((a, b) => a + b, 0) - lo.reduce((a, b) => a + b, 0)) / 4 }; };
    const k = ri(0, 1), eK = E((s) => s[k]), eAB = E((s) => s[0] * s[1]);
    const L = ["A", "B", "C"];
    const lv = pick([[3, 2], [4, 2], [2, 3], [3, 3]]);
    return {
      context: `Un plan complet 2³ étudie ${c.y} selon trois facteurs : <strong>A ${c.f[0]}</strong>, <strong>B ${c.f[1]}</strong> et <strong>C ${c.f[2]}</strong>, chacun à deux niveaux (− et +).
        Chaque essai a coûté ${ri(2, 9) * 50} €.`,
      table: { head: ["Essai", "A", "B", "C", "Y"], rows: S.map((s, i) => [`${i + 1}`, ...s.map((v) => (v > 0 ? "+" : "−")), y[i]]) },
      questions: [
        { q: `Combien d'essais compte un plan complet à ${lv[0]} facteurs de ${lv[1]} niveaux ?`, answer: lv[1] ** lv[0], unit: "essais", tol: 0, decimals: 0,
          steps: [`Plan complet : nombre de niveaux ^ nombre de facteurs = ${lv[1]}^${lv[0]} = <span class="mono">${lv[1] ** lv[0]}</span>`] },
        { q: `Quel est l'effet du facteur ${L[k]} (${c.f[k]}) ?`, answer: eK.e, unit: "", tol: 0.001, decimals: 2,
          steps: [`Effet = Σ Y au niveau + ÷ 4 − Σ Y au niveau − ÷ 4`, `= (${eK.hi.join(" + ")}) ÷ 4 − (${eK.lo.join(" + ")}) ÷ 4 = <span class="mono">${f(eK.e)}</span>`,
            "Piège : le coût des essais ne sert pas."] },
        { q: "Quel est l'effet de l'interaction A × B ?", answer: eAB.e, unit: "", tol: 0.001, decimals: 2,
          steps: ["Signe de la colonne A × B = produit des signes de A et de B (+ × − = −, − × − = +).",
            `Effet A × B = (${eAB.hi.join(" + ")}) ÷ 4 − (${eAB.lo.join(" + ")}) ÷ 4 = <span class="mono">${f(eAB.e)}</span>`,
            "On classe ensuite les effets en valeur absolue (Pareto des effets) pour trouver les facteurs influents."] },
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
  { id: "cp", theme: "six-sigma", name: "Capabilité Cp", formula: "Cp = (USL − LSL) ÷ 6σ",
    vars: "USL et LSL : limites de spécification haute et basse, fixées par le client. σ : écart-type du processus (court terme). Pp utilise σ long terme.",
    example: "Tolérance 30 à 36, σ = 1 : Cp = 6 ÷ 6 = 1.",
    trap: "Le Cp ignore la position de la moyenne : un processus peut avoir un bon Cp et produire hors tolérance s'il est décentré.", ex: "capa" },
  { id: "cpk", theme: "six-sigma", name: "Capabilité Cpk", formula: "Cpk = min(Cpu ; Cpl)  ·  Cpu = (USL − X̄) ÷ 3σ  ·  Cpl = (X̄ − LSL) ÷ 3σ",
    vars: "Le Cpk tient compte du centrage : il mesure la distance entre la moyenne et la limite la plus proche. Cible usuelle : Cpk ≥ 1,33.",
    example: "Moyenne 33, σ = 1, tolérance 30 à 36 : Cpu = Cpl = 1, Cpk = 1 (environ 2 700 PPM hors tolérance).",
    trap: "Cpk ≤ Cp toujours ; l'égalité signifie que le processus est centré. Un Cpk négatif : la moyenne est hors tolérance.", ex: "capa" },
  { id: "dpmo", theme: "six-sigma", name: "DPU, PPM et DPMO", formula: "DPU = défauts ÷ unités  ·  PPM = non conformes ÷ unités × 10⁶  ·  DPMO = défauts × 10⁶ ÷ (unités × opportunités)",
    vars: "Une opportunité est un endroit où un défaut peut apparaître. Une unité non conforme peut porter plusieurs défauts.",
    example: "38 défauts sur 10 avions de 500 opportunités : DPU 3,8 ; DPMO 7 600 (environ 3,9σ).",
    trap: "Le DPMO permet de comparer des produits de complexité différente ; le DPU pénalise les produits complexes.", ex: "dpmo" },
  { id: "rty", theme: "six-sigma", name: "FTY et RTY", formula: "FTY = bonnes du premier coup ÷ entrées  ·  RTY = FTY₁ × FTY₂ × … × FTYₙ",
    vars: "FTY (First Time Yield) : rendement d'une étape sans retouche. RTY (Rolled Throughput Yield) : probabilité de traverser tout le processus sans défaut. Usine cachée = 100 % − RTY.",
    example: "Trois étapes à 95 % : RTY = 0,95³ = 85,7 %.",
    trap: "Le rendement final (sorties ÷ entrées) cache les retouches : il paraît toujours meilleur que le RTY.", ex: "rty" },
  { id: "sigma", theme: "six-sigma", name: "Niveau de sigma", formula: "Niveau de sigma (court terme) = Z long terme + 1,5  ·  Cpk ≈ niveau ÷ 3",
    vars: "On convertit le DPMO (ou le rendement) en Z avec la table de la loi normale, puis on ajoute le décalage conventionnel de 1,5σ.",
    example: "6 210 DPMO = 99,38 % de rendement = 4σ ; 3,4 DPMO = 6σ ; 99 % ≈ 3,8σ.",
    trap: "Six Sigma est un cap, pas une obligation : on vise le niveau adapté à l'enjeu.", ex: "sigma" },
  { id: "doe", theme: "six-sigma", name: "Plan d'expériences : effets", formula: "Essais d'un plan complet = nᵏ  ·  Effet = Σ Y (niveau +) ÷ (essais ÷ 2) − Σ Y (niveau −) ÷ (essais ÷ 2)",
    vars: "n : niveaux par facteur ; k : nombre de facteurs. Interaction : signe = produit des signes des facteurs.",
    example: "3 facteurs à 2 niveaux : 2³ = 8 essais ; effet = Σ Y+ ÷ 4 − Σ Y− ÷ 4.",
    trap: "On classe les effets en valeur absolue (Pareto des effets) : le signe indique seulement le niveau à retenir.", ex: "doe" },
];

export function generate(exId) { return gen[exId](); }
export const exerciseIds = Object.keys(gen);
