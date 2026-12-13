// Statistiques de base : générateurs de problèmes aléatoires (module « Statistiques de base »).
// Même format que js/data/formulas.js : { context, table?, questions: [{ q, answer, unit, tol, decimals, steps }] }.
// Volontairement séparés de l'onglet « Formules », réservé aux formules Lean et Six Sigma.
import { phi, mean, median, quartile, modes } from "./normal.js";

const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const f = (n, d = 2) => Number(n).toLocaleString("fr-FR", { maximumFractionDigits: d });
const m = (x) => `<span class="mono">${x}</span>`;
const Z = { 90: 1.645, 95: 1.96, 99: 2.576 };
const fact = (k) => (k <= 1 ? 1 : k * fact(k - 1));
const comb = (n, k) => fact(n) / (fact(k) * fact(n - k));
// « de » + article : « le délai » → « du délai », « la durée » → « de la durée ».
const de = (w) => (/^le /.test(w) ? w.replace(/^le /, "du ") : /^les /.test(w) ? w.replace(/^les /, "des ") : `de ${w}`);

const SERIES = [
  { what: "le temps de réponse d'un service client", unit: "min", lo: 2, hi: 14, extra: "Le service compte 12 conseillers." },
  { what: "le nombre d'appels reçus par heure à un standard", unit: "appels", lo: 8, hi: 26, extra: "Le standard est ouvert de 8 h à 18 h." },
  { what: "le délai de livraison de commandes", unit: "jours", lo: 1, hi: 9, extra: "Le transporteur facture 7 € par colis." },
  { what: "le nombre de pièces retouchées par équipe", unit: "pièces", lo: 0, hi: 12, extra: "Chaque équipe produit environ 800 pièces." },
  { what: "la durée de traitement d'un dossier de crédit", unit: "h", lo: 3, hi: 16, extra: "L'agence traite 40 dossiers par semaine." },
];

const gen = {
  centrale() {
    const c = pick(SERIES);
    let v;
    do { v = Array.from({ length: ri(7, 10) }, () => ri(c.lo, c.hi)); } while (modes(v).length !== 1);
    const n = v.length, s = [...v].sort((a, b) => a - b), sum = v.reduce((a, b) => a + b, 0), md = median(v), mo = modes(v)[0];
    return {
      context: `On a relevé ${c.what} (en ${c.unit}) sur ${n} observations : <strong>${v.join(" ; ")}</strong>. ${c.extra}`,
      questions: [
        { q: "Quelle est la moyenne ?", answer: sum / n, unit: c.unit, tol: 0.005, decimals: 2,
          steps: [`Somme = ${v.join(" + ")} = ${sum}`, `Moyenne = ${sum} ÷ ${n} = ${m(f(sum / n))} ${c.unit}`] },
        { q: "Quelle est la médiane ?", answer: md, unit: c.unit, tol: 0.001, decimals: 1,
          steps: [`Série triée : ${s.join(" ; ")}`, n % 2 ? `n = ${n} est impair : valeur à la position (n + 1) ÷ 2 = ${(n + 1) / 2}, soit ${m(f(md, 1))}`
            : `n = ${n} est pair : moyenne des valeurs aux positions ${n / 2} et ${n / 2 + 1}, (${s[n / 2 - 1]} + ${s[n / 2]}) ÷ 2 = ${m(f(md, 1))}`] },
        { q: "Quel est le mode ?", answer: mo, unit: c.unit, tol: 0, decimals: 0,
          steps: [`La valeur la plus fréquente est ${m(mo)} (${v.filter((x) => x === mo).length} fois).`,
            Math.abs(sum / n - md) > 1 ? "La moyenne s'écarte de la médiane : la série est asymétrique, la médiane la résume mieux." : "Moyenne et médiane sont proches : la série est à peu près symétrique.",
            "Piège : la donnée de contexte ne sert pas au calcul."] },
      ],
    };
  },

  dispersion() {
    const c = pick(SERIES.filter((x) => x.hi - x.lo >= 8));
    let v;
    do { v = Array.from({ length: ri(5, 7) }, () => ri(c.lo, c.hi)); } while (v.reduce((a, b) => a + b, 0) % v.length || Math.max(...v) === Math.min(...v));
    const n = v.length, mu = mean(v), sq = v.map((x) => (x - mu) ** 2), ss = sq.reduce((a, b) => a + b, 0);
    const s = Math.sqrt(ss / (n - 1)), sig = Math.sqrt(ss / n);
    return {
      context: `Un échantillon de ${n} relevés ${de(c.what)} (en ${c.unit}) donne : <strong>${v.join(" ; ")}</strong>.`,
      questions: [
        { q: "Quelle est l'étendue ?", answer: Math.max(...v) - Math.min(...v), unit: c.unit, tol: 0, decimals: 0,
          steps: [`Étendue = max − min = ${Math.max(...v)} − ${Math.min(...v)} = ${m(Math.max(...v) - Math.min(...v))} ${c.unit}`] },
        { q: "Quel est l'écart-type de l'échantillon, s ?", answer: s, unit: c.unit, tol: 0.01, decimals: 2,
          steps: [`Moyenne x̄ = ${v.reduce((a, b) => a + b, 0)} ÷ ${n} = ${f(mu)}`,
            `Carrés des écarts (xᵢ − x̄)² : ${sq.map((x) => f(x)).join(" ; ")}, somme = ${f(ss)}`,
            `Échantillon : on divise par n − 1. s² = ${f(ss)} ÷ ${n - 1} = ${f(ss / (n - 1), 3)}`, `s = √${f(ss / (n - 1), 3)} = ${m(f(s))} ${c.unit}`] },
        { q: "Si ces valeurs étaient toute la population, que vaudrait σ ?", answer: sig, unit: c.unit, tol: 0.01, decimals: 2,
          steps: [`Population : on divise par N. σ² = ${f(ss)} ÷ ${n} = ${f(ss / n, 3)}`, `σ = ${m(f(sig))} ${c.unit}, plus petit que s (${f(s)}).`,
            "Sur un échantillon, diviser par n sous-estime la dispersion : on prend s (÷ n − 1)."] },
      ],
    };
  },

  boite() {
    const c = pick(SERIES);
    const n = pick([9, 11, 13]);
    const v = Array.from({ length: n }, () => ri(c.lo, c.hi));
    if (Math.random() < 0.65) v[ri(0, n - 1)] = c.hi + ri(Math.ceil((c.hi - c.lo) * 0.9), (c.hi - c.lo) * 2);
    const s = [...v].sort((a, b) => a - b), q1 = quartile(v, 0.25), q3 = quartile(v, 0.75), iqr = q3 - q1;
    const lo = q1 - 1.5 * iqr, hi = q3 + 1.5 * iqr, out = s.filter((x) => x < lo || x > hi);
    const p1 = (n - 1) * 0.25 + 1, p3 = (n - 1) * 0.75 + 1;
    const qtxt = (p, q) => (Number.isInteger(p) ? `position (n − 1) × ${f(q)} + 1 = ${p} : ${s[p - 1]}`
      : `position (n − 1) × ${f(q)} + 1 = ${f(p, 1)} : entre ${s[Math.floor(p) - 1]} et ${s[Math.floor(p)]}, soit ${f(quartile(v, q), 2)}`);
    return {
      context: `Voici ${n} relevés ${de(c.what)} (en ${c.unit}) : <strong>${v.join(" ; ")}</strong>. On prépare une boîte à moustaches (méthode QUARTILE.INC).`,
      questions: [
        { q: "Quel est le premier quartile Q1 ?", answer: q1, unit: c.unit, tol: 0.001, decimals: 2,
          steps: [`Série triée : ${s.join(" ; ")}`, `Q1 : ${qtxt(p1, 0.25)} → ${m(f(q1))}`] },
        { q: "Quel est le troisième quartile Q3 ?", answer: q3, unit: c.unit, tol: 0.001, decimals: 2,
          steps: [`Q3 : ${qtxt(p3, 0.75)} → ${m(f(q3))}`] },
        { q: "Au-delà de quelle valeur une donnée est-elle aberrante (limite haute) ?", answer: hi, unit: c.unit, tol: 0.001, decimals: 2,
          steps: [`IQR = Q3 − Q1 = ${f(q3)} − ${f(q1)} = ${f(iqr)}`, `Limite haute = Q3 + 1,5 × IQR = ${f(q3)} + ${f(1.5 * iqr)} = ${m(f(hi))}`] },
        { q: "Combien de valeurs aberrantes compte la série ?", answer: out.length, unit: "valeurs", tol: 0, decimals: 0,
          steps: [`Limites : ${f(lo)} et ${f(hi)}.`, out.length ? `Hors limites : ${out.join(" ; ")} → ${m(out.length)}. À vérifier (erreur de saisie ? cause spéciale ?) avant de les écarter.` : `Aucune valeur hors limites → ${m(0)}.`] },
      ],
    };
  },

  tailleContinue() {
    const c = pick([
      { what: "la longueur moyenne de tubes découpés", unit: "mm", s: [3, 4, 5, 6], d: [1, 1.5, 2] },
      { what: "le poids moyen de sacs de ciment", unit: "g", s: [80, 100, 120, 150], d: [20, 25, 30] },
      { what: "la durée moyenne d'un appel au support", unit: "s", s: [40, 50, 60, 75], d: [8, 10, 12] },
    ]);
    const conf = pick([90, 95, 95, 99]), z = Z[conf], s = pick(c.s), d = pick(c.d);
    const n0 = ((z * s) / d) ** 2;
    if (n0 <= 30) return gen.tailleContinue();
    const n = Math.ceil(n0 - 1e-9), N = pick([ri(4, 9) * 100, ri(20, 90) * 1000]), na = n0 / (1 + (n0 - 1) / N), nA = Math.ceil(na - 1e-9);
    return {
      context: `On veut estimer ${c.what} avec une marge d'erreur de <strong>± ${f(d)} ${c.unit}</strong>, au niveau de confiance de <strong>${conf} %</strong>.
        Un essai préalable donne un écart-type de <strong>${f(s)} ${c.unit}</strong>. La population compte <strong>${N.toLocaleString("fr-FR")}</strong> unités ; un contrôle coûte ${ri(3, 15)} €.`,
      questions: [
        { q: "Quelle est la taille minimale de l'échantillon (avant ajustement) ?", answer: n, unit: "unités", tol: 0, decimals: 0,
          steps: [`Données continues : n = (z × s ÷ Δ)², avec z = ${f(z, 3)} (${conf} %)`, `n = (${f(z, 3)} × ${f(s)} ÷ ${f(d)})² = ${f((z * s) / d, 3)}² = ${f(n0)}`,
            `On arrondit toujours à l'entier supérieur : ${m(n)}`] },
        { q: "Après ajustement à la population finie, combien d'unités faut-il prélever ?", answer: nA, unit: "unités", tol: 0, decimals: 0,
          steps: [`n ajusté = n ÷ (1 + (n − 1) ÷ N) = ${f(n0)} ÷ (1 + ${f(n0 - 1)} ÷ ${N.toLocaleString("fr-FR")}) = ${f(na)}`, `Arrondi supérieur : ${m(nA)}`,
            nA < n ? "La population est petite : l'ajustement réduit l'échantillon." : "La population est grande : l'ajustement n'a presque pas d'effet.", "Piège : le coût du contrôle n'entre pas dans le calcul."] },
      ],
    };
  },

  tailleDiscrete() {
    const c = pick([
      { what: "la part de factures en retard de paiement" }, { what: "la part de colis livrés abîmés" },
      { what: "la part de clients prêts à recommander le service" }, { what: "la part de dossiers incomplets" },
    ]);
    const known = Math.random() < 0.75, P = known ? pick([0.05, 0.1, 0.15, 0.2, 0.3, 0.4]) : 0.5;
    const conf = pick([90, 95, 95, 99]), z = Z[conf], d = pick([0.03, 0.04, 0.05]);
    const n0 = (z / d) ** 2 * P * (1 - P), n = Math.ceil(n0 - 1e-9);
    return {
      context: `On veut estimer ${c.what} avec une marge d'erreur de <strong>± ${f(d * 100)} points</strong>, au niveau de confiance de <strong>${conf} %</strong>.
        ${known ? `Une étude préalable l'évalue à <strong>${f(P * 100)} %</strong>.` : "On n'a <strong>aucune estimation</strong> de cette proportion."} ${ri(2, 9) * 1000} dossiers sont concernés chaque année.`,
      questions: [
        { q: "Quelle est la taille minimale de l'échantillon ?", answer: n, unit: "unités", tol: 0, decimals: 0,
          steps: [known ? `P = ${f(P)} (étude préalable)` : "Sans estimation, on prend la valeur prudente P = 0,5 : P × (1 − P) vaut alors 0,25, son maximum.",
            `Données discrètes : n = (z ÷ Δ)² × P × (1 − P), avec z = ${f(z, 3)} et Δ = ${f(d)}`,
            `n = (${f(z, 3)} ÷ ${f(d)})² × ${f(P)} × ${f(1 - P)} = ${f(n0)} → arrondi supérieur ${m(n)}`,
            `Vérification : n × P = ${f(n * P, 1)} ${n * P >= 5 ? "≥ 5, la formule s'applique." : "< 5 : la formule n'est pas fiable, il faut plus de données."}`] },
      ],
    };
  },

  normale() {
    const c = pick([
      { what: "Le temps de traitement d'une commande", unit: "min", mu: [40, 45, 50, 60], sd: [4, 5, 6, 8] },
      { what: "Le poids d'un pot de confiture", unit: "g", mu: [370, 375, 380], sd: [2, 3, 4] },
      { what: "Le délai de réponse à une réclamation", unit: "h", mu: [24, 30, 36], sd: [3, 4, 6] },
    ]);
    const mu = pick(c.mu), sd = pick(c.sd);
    const k1 = pick([0.5, 0.75, 1.25, 1.5, 1.75, 2.25]), x = mu + k1 * sd;
    const a = mu - pick([0.5, 1, 1.5, 2]) * sd, b = mu + pick([0.5, 1, 1.5]) * sd;
    const z1 = (x - mu) / sd, za = (a - mu) / sd, zb = (b - mu) / sd;
    const pOver = (1 - phi(z1)) * 100, pIn = (phi(zb) - phi(za)) * 100;
    return {
      context: `${c.what} suit une loi normale de moyenne <strong>µ = ${mu} ${c.unit}</strong> et d'écart-type <strong>σ = ${sd} ${c.unit}</strong>.
        On a mesuré ${ri(60, 400)} unités le mois dernier.`,
      questions: [
        { q: `Quelle est la valeur centrée réduite z de ${f(x)} ${c.unit} ?`, answer: z1, unit: "", tol: 0.005, decimals: 2,
          steps: [`z = (x − µ) ÷ σ = (${f(x)} − ${mu}) ÷ ${sd} = ${m(f(z1))}`] },
        { q: `Quelle part des unités dépasse ${f(x)} ${c.unit} (%) ?`, answer: pOver, unit: "%", tol: 0.02, decimals: 1,
          steps: [`La table (ou LOI.NORMALE.STANDARD.N) donne P(Z ≤ ${f(z1)}) = ${f(phi(z1) * 100, 2)} %`, `P(X > ${f(x)}) = 100 % − ${f(phi(z1) * 100, 2)} % = ${m(f(pOver, 1) + " %")}`] },
        { q: `Quelle part des unités est entre ${f(a)} et ${f(b)} ${c.unit} (%) ?`, answer: pIn, unit: "%", tol: 0.02, decimals: 1,
          steps: [`z bas = (${f(a)} − ${mu}) ÷ ${sd} = ${f(za)} ; z haut = (${f(b)} − ${mu}) ÷ ${sd} = ${f(zb)}`,
            `P = P(Z ≤ ${f(zb)}) − P(Z ≤ ${f(za)}) = ${f(phi(zb) * 100, 2)} % − ${f(phi(za) * 100, 2)} % = ${m(f(pIn, 1) + " %")}`,
            "La loi est symétrique : P(Z ≤ −z) = 1 − P(Z ≤ z)."] },
      ],
    };
  },

  empirique() {
    const c = pick([
      { what: "La durée d'un trajet de livraison", unit: "min", mu: [35, 40, 45, 50], sd: [3, 4, 5] },
      { what: "Le diamètre d'un axe usiné", unit: "mm", mu: [20, 25, 30], sd: [0.1, 0.2, 0.05] },
      { what: "Le score de satisfaction d'un service", unit: "points", mu: [60, 70, 72], sd: [5, 6, 8] },
    ]);
    const mu = pick(c.mu), sd = pick(c.sd), dd = sd < 1 ? 2 : 1;
    return {
      context: `${c.what} suit une loi normale de moyenne <strong>${f(mu, dd)} ${c.unit}</strong> et d'écart-type <strong>${f(sd, dd)} ${c.unit}</strong>. Pas de table : utilise la règle 68 – 95 – 99,7.`,
      questions: [
        { q: "Environ 95 % des valeurs sont au-dessus de quelle borne basse ?", answer: mu - 2 * sd, unit: c.unit, tol: 0.001, decimals: dd,
          steps: [`95,4 % des valeurs sont à µ ± 2σ : ${f(mu, dd)} − 2 × ${f(sd, dd)} = ${m(f(mu - 2 * sd, dd))} ${c.unit}`] },
        { q: "… et en dessous de quelle borne haute ?", answer: mu + 2 * sd, unit: c.unit, tol: 0.001, decimals: dd,
          steps: [`${f(mu, dd)} + 2 × ${f(sd, dd)} = ${m(f(mu + 2 * sd, dd))} ${c.unit}`] },
        { q: `Quelle part des valeurs dépasse ${f(mu + sd, dd)} ${c.unit} (%) ?`, answer: 15.85, unit: "%", tol: 0.02, decimals: 1,
          steps: [`${f(mu + sd, dd)} = µ + 1σ. 68,3 % des valeurs sont entre µ − σ et µ + σ.`, `Il reste 31,7 %, réparti à parts égales des deux côtés : 31,7 ÷ 2 ≈ ${m("15,9 %")}`] },
      ],
    };
  },

  poisson() {
    const c = pick([
      { what: "pannes de convoyeur", per: "par semaine", fem: true }, { what: "réclamations clients", per: "par jour", fem: true },
      { what: "défauts sur un rouleau de tissu", per: "par rouleau" }, { what: "accidents bénins", per: "par mois" },
    ]);
    const lam = pick([1, 1.5, 2, 2.5, 3, 4]), k = ri(1, 3);
    const p = (kk) => (Math.exp(-lam) * lam ** kk) / fact(kk);
    return {
      context: `On compte en moyenne <strong>${f(lam)} ${c.what} ${c.per}</strong>. Ces événements sont rares et indépendants. Chacun coûte environ ${ri(2, 9) * 100} €.`,
      questions: [
        { q: `Quelle est la probabilité de n'en avoir ${c.fem ? "aucune" : "aucun"} (%) ?`, answer: p(0) * 100, unit: "%", tol: 0.01, decimals: 1,
          steps: ["On compte des événements rares, sans nombre d'essais connu : loi de Poisson.", `P(X = 0) = e^(−λ) = e^(−${f(lam)}) = ${m(f(p(0) * 100, 1) + " %")}`] },
        { q: `Quelle est la probabilité d'en avoir exactement ${k} (%) ?`, answer: p(k) * 100, unit: "%", tol: 0.01, decimals: 1,
          steps: [`P(X = ${k}) = e^(−λ) × λ^${k} ÷ ${k}! = ${f(Math.exp(-lam), 4)} × ${f(lam ** k, 3)} ÷ ${fact(k)} = ${m(f(p(k) * 100, 1) + " %")}`] },
        { q: `Quelle est la probabilité d'en avoir au moins ${c.fem ? "une" : "un"} (%) ?`, answer: (1 - p(0)) * 100, unit: "%", tol: 0.01, decimals: 1,
          steps: [`P(X ≥ 1) = 1 − P(X = 0) = 1 − ${f(p(0), 4)} = ${m(f((1 - p(0)) * 100, 1) + " %")}`, "Piège : le coût unitaire ne sert pas."] },
      ],
    };
  },

  binomiale() {
    const c = pick([
      { what: "colis", one: "colis", fail: "arrive en retard" }, { what: "dossiers", one: "dossier", fail: "est incomplet" },
      { what: "pièces", one: "pièce", fail: "est défectueuse" }, { what: "appels", one: "appel", fail: "n'aboutit pas" },
    ]);
    const n = pick([5, 6, 8, 10, 12, 15, 20]), p = pick([0.05, 0.1, 0.15, 0.2, 0.25]), k = ri(1, Math.min(3, n));
    const P = (kk) => comb(n, kk) * p ** kk * (1 - p) ** (n - kk);
    return {
      context: `Chaque ${c.one} ${c.fail} avec une probabilité de <strong>${f(p * 100)} %</strong>, indépendamment des autres.
        On en tire <strong>${n}</strong> au hasard dans un lot de ${ri(5, 40) * 100}.`,
      questions: [
        { q: `Quelle est la probabilité de n'avoir aucun cas à problème parmi les ${n} (%) ?`, answer: P(0) * 100, unit: "%", tol: 0.01, decimals: 1,
          steps: [`Nombre d'essais connu (n = ${n}), deux issues : loi binomiale.`, `P(X = 0) = (1 − p)^n = ${f(1 - p)}^${n} = ${m(f(P(0) * 100, 1) + " %")}`] },
        { q: `Quelle est la probabilité d'avoir exactement ${k} cas à problème (%) ?`, answer: P(k) * 100, unit: "%", tol: 0.01, decimals: 1,
          steps: [`C(${n} ; ${k}) = ${comb(n, k)}`, `P(X = ${k}) = ${comb(n, k)} × ${f(p)}^${k} × ${f(1 - p)}^${n - k} = ${m(f(P(k) * 100, 1) + " %")}`] },
        { q: "Combien de cas à problème attend-on en moyenne ?", answer: n * p, unit: "cas", tol: 0.001, decimals: 2,
          steps: [`Espérance E = n × p = ${n} × ${f(p)} = ${m(f(n * p))}`, `Variance n × p × (1 − p) = ${f(n * p * (1 - p), 3)} ; piège : la taille du lot ne sert pas.`] },
      ],
    };
  },

  estimer() {
    const c = pick([{ what: "notes d'un audit 5S", unit: "points", mu: 12, sd: 3 }, { what: "temps de changement de série", unit: "min", mu: 35, sd: 5 },
      { what: "températures d'un four", unit: "°C", mu: 210, sd: 4 }]);
    const n = 30;
    const v = Array.from({ length: n }, () => Math.round(c.mu + (Math.random() + Math.random() + Math.random() - 1.5) * 2 * c.sd));
    const mn = Math.min(...v), mx = Math.max(...v);
    const rows = [0, 1, 2].map((r) => [`${r * 10 + 1} à ${r * 10 + 10}`, ...v.slice(r * 10, r * 10 + 10)]);
    return {
      context: `Voici ${n} ${c.what} (en ${c.unit}). Tu as 30 secondes, sans calculatrice : estime la moyenne et l'écart-type.`,
      table: { head: ["Relevés", ...Array.from({ length: 10 }, (_, i) => `${i + 1}`)], rows },
      questions: [
        { q: "Estimation rapide de la moyenne (milieu de l'étendue) ?", answer: (mn + mx) / 2, unit: c.unit, tol: 0.001, decimals: 1,
          steps: [`Minimum ${mn}, maximum ${mx}.`, `Milieu de l'étendue = (${mn} + ${mx}) ÷ 2 = ${m(f((mn + mx) / 2, 1))} (moyenne exacte : ${f(mean(v), 2)})`] },
        { q: "Estimation rapide de l'écart-type (étendue ÷ 6) ?", answer: (mx - mn) / 6, unit: c.unit, tol: 0.01, decimals: 2,
          steps: [`Étendue = ${mx} − ${mn} = ${mx - mn}`, `σ ≈ étendue ÷ 6 = ${m(f((mx - mn) / 6))}, car presque toutes les valeurs d'une loi normale tiennent dans ± 3σ.`,
            "Un ordre de grandeur, pas un résultat : à confirmer par le calcul."] },
      ],
    };
  },
};

export const statsExercises = [
  { id: "centrale", label: "Moyenne, médiane, mode" },
  { id: "dispersion", label: "Étendue et écart-type" },
  { id: "boite", label: "Quartiles et valeurs aberrantes" },
  { id: "tailleContinue", label: "Taille d'échantillon (continues)" },
  { id: "tailleDiscrete", label: "Taille d'échantillon (discrètes)" },
  { id: "empirique", label: "Règle 68 – 95 – 99,7" },
  { id: "normale", label: "Loi normale et valeur z" },
  { id: "poisson", label: "Loi de Poisson" },
  { id: "binomiale", label: "Loi binomiale" },
  { id: "estimer", label: "Estimer en 30 secondes" },
];
export const generateStats = (id) => gen[id]();
