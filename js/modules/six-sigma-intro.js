// Module « Introduction au Six Sigma » (Jour 5) : origines, objectif 3,4 DPMO, management, coût de la qualité, Y = f(X),
// capabilité, stabilité, DPU / PPM / DPMO, FTY / RTY et table de conversion.
import { mountTimeline, mountIceberg } from "../labs/intro.js";
import { mountClassifier } from "../labs/classify.js";
import { mountCalcCheck } from "../labs/cartographier.js";
import { mountSigmaScale, mountCapa, mountRty } from "../labs/sixsigma.js";
import { mountModuleQuiz } from "../moduleQuiz.js";

const EVENTS = [
  { y: "1809", t: "Gauss décrit la loi normale, la courbe en cloche", n: "La base de tous les calculs de variabilité.", h: "Tout part d'un mathématicien du début du XIXᵉ siècle." },
  { y: "Fin du XIXᵉ", t: "Pareto observe que 20 % des causes produisent 80 % des effets", n: "La loi des 80/20, pour choisir où agir.", h: "Un économiste italien étudie la répartition des richesses." },
  { y: "Années 1930", t: "Shewhart invente la carte de contrôle et ses limites à 3σ", n: "La maîtrise statistique des procédés naît chez Bell.", h: "Entre les deux guerres, la statistique entre dans les usines américaines." },
  { y: "Années 50", t: "Deming, Juran et Crosby portent la qualité totale", n: "Deming et Juran l'enseignent au Japon.", h: "Après la guerre, des experts américains de la qualité voyagent au Japon." },
  { y: "Années 60", t: "Ishikawa diffuse les cercles de qualité et le diagramme causes-effet", n: "Toute l'entreprise participe à la qualité.", h: "Un ingénieur japonais donne son nom à un diagramme en arêtes de poisson." },
  { y: "Années 80", t: "Motorola fixe l'objectif de 6σ et crée la démarche Six Sigma", n: "Constat de départ : « notre qualité est mauvaise ». Marque déposée en 1987.", h: "Une entreprise d'électronique américaine, distancée par la concurrence japonaise." },
  { y: "1995", t: "Jack Welch déploie le Six Sigma chez General Electric", n: "Environ 2 milliards de dollars d'économies par an annoncés.", h: "Le dernier événement : un grand groupe industriel en fait sa stratégie." },
];
const EXTRA = [
  { y: "1992", t: "Larry Bossidy lance le Six Sigma chez AlliedSignal (premiers Black Belts)", after: "Années 80" },
  { y: "Aujourd'hui", t: "Le Lean Six Sigma : le Lean pour la vitesse du flux, le Six Sigma pour la variabilité", after: "1995" },
];
const ICE = [
  { t: "Une carte de contrôle affichée au poste", a: "top" },
  { t: "Un calcul de capabilité (Cpk)", a: "top" },
  { t: "Un plan d'expériences", a: "top" },
  { t: "Un tableau de suivi des DPMO", a: "top" },
  { t: "La direction choisit les projets selon les enjeux des clients", a: "bot" },
  { t: "On décide à partir des données, pas des opinions", a: "bot" },
  { t: "Des rôles clairs : Champion, Black Belts, Green Belts", a: "bot" },
  { t: "La façon de suivre et de reconnaître les résultats des projets", a: "bot" },
];

function matrixSVG() {
  const Q = [
    [0, 0, "Idéale", "Stable et capable", "var(--va-soft)"], [1, 0, "Aveugle", "Capable, pas stable", "var(--amber-soft)"],
    [0, 1, "Limite", "Stable, pas capable", "var(--amber-soft)"], [1, 1, "Crise", "Ni stable ni capable", "var(--waste-soft)"],
  ];
  return `<svg viewBox="0 0 360 226" class="cg-svg" role="img" aria-label="Matrice stable et capable : idéale, limite, aveugle, crise">
    <text x="214" y="14" text-anchor="middle" class="vsm-t b">Stabilité (causes spéciales ?)</text>
    <text x="140" y="32" text-anchor="middle" class="vsm-t s">stable</text><text x="288" y="32" text-anchor="middle" class="vsm-t s">pas stable</text>
    <text transform="translate(14 136) rotate(-90)" text-anchor="middle" class="vsm-t b">Capabilité</text>
    <text x="58" y="88" text-anchor="end" class="vsm-t s">capable</text><text x="58" y="182" text-anchor="end" class="vsm-t s">pas</text><text x="58" y="196" text-anchor="end" class="vsm-t s">capable</text>
    ${Q.map(([c, r, t, s, f]) => `<rect x="${66 + c * 148}" y="${40 + r * 92}" width="144" height="88" rx="10" fill="${f}" stroke="var(--border)"/>
      <text x="${138 + c * 148}" y="${80 + r * 92}" text-anchor="middle" class="vsm-t b" style="font-size:15px">${t}</text>
      <text x="${138 + c * 148}" y="${100 + r * 92}" text-anchor="middle" class="vsm-t s">${s}</text>`).join("")}</svg>`;
}

export const module = {
  id: "six-sigma-intro",
  sections: [
    {
      id: "origines", title: "D'où vient le Six Sigma ?",
      html: `
        <p class="intro">Le Six Sigma n'est pas né d'un coup : il assemble un siècle et demi de statistique et de qualité, structurées par Motorola dans les années 80.</p>
        <div class="lab" data-lab="tl"></div>`,
      mount: (el) => mountTimeline(el.querySelector('[data-lab="tl"]'), {
        events: EVENTS, extra: EXTRA, title: "De la courbe en cloche au Six Sigma",
        end: `En gris, deux repères de plus. Le Six Sigma rassemble des outils anciens (loi normale, Pareto, cartes de contrôle, qualité totale)
          dans une <strong>démarche de management</strong> structurée par projets. Son succès chez Motorola, AlliedSignal puis General Electric l'a diffusé partout.`,
      }),
    },
    {
      id: "definition", title: "3,4 défauts par million",
      html: `
        <p><strong>Sigma (σ)</strong> est la lettre grecque qui note l'<strong>écart-type</strong> : la mesure de la dispersion d'un processus.
        Un processus « six sigma » est si peu dispersé que l'on peut placer six écarts-types entre sa moyenne et la limite fixée par le client.
        Résultat : <strong>3,4 défauts par million d'opportunités</strong> (DPMO).</p>
        <div class="grid grid-2">
          <div class="card"><span class="eyebrow">L'objectif</span><p style="margin:0">Réduire la <strong>variabilité</strong> des processus pour satisfaire le client :
          moins de défauts, des délais tenus, des coûts réduits.</p></div>
          <div class="card"><span class="eyebrow">Un cap, pas une obligation</span><p style="margin:0">On ne vise pas 6σ partout : on choisit le niveau adapté à l'enjeu.
          Pour une erreur de facturation ou un défaut de sécurité, l'exigence n'est pas la même.</p></div>
        </div>
        <div class="lab" data-lab="scale"></div>`,
      mount: (el) => mountSigmaScale(el.querySelector('[data-lab="scale"]')),
    },
    {
      id: "management", title: "Une démarche de management",
      html: `
        <p>Le Six Sigma est d'abord une façon de piloter l'amélioration, avec quatre caractéristiques :</p>
        <div class="grid grid-2">
          <div class="card info"><span class="eyebrow">Orientée client</span><p style="margin:0">Tout part de ce qui est critique pour le client : les CTQ (Critical To Quality).</p></div>
          <div class="card info"><span class="eyebrow">Fondée sur les données</span><p style="margin:0">On mesure avant de décider ; les opinions ne suffisent pas.</p></div>
          <div class="card info"><span class="eyebrow">Conduite par projets</span><p style="margin:0">La direction choisit les projets ; chacun suit la démarche <strong>DMAIC</strong> : Define, Measure, Analyze, Improve, Control.</p></div>
          <div class="card info"><span class="eyebrow">Avec des rôles clairs</span><p style="margin:0">Le <strong>Champion</strong> (un dirigeant) choisit et soutient les projets ;
          les <strong>Black Belts</strong>, experts, mènent les projets complexes et forment ; les <strong>Green Belts</strong> conduisent des projets dans leur périmètre.</p></div>
        </div>
        <p>Pour garder un processus sous contrôle dans la durée, on utilise la <strong>maîtrise statistique des procédés</strong> (MSP, ou SPC en anglais) : les cartes de contrôle.</p>
        <div class="lab" data-lab="ice"></div>`,
      mount: (el) => mountIceberg(el.querySelector('[data-lab="ice"]'), {
        items: ICE,
        end: `<strong>Les outils statistiques sont la partie visible.</strong> Ce qui fait réussir le Six Sigma est dessous : des projets choisis par la direction pour leurs enjeux,
          des décisions fondées sur les données, des rôles clairs et un suivi des résultats. Sans ce management, un Cpk calculé ne change rien.`,
      }),
    },
    {
      id: "gains", title: "Les gains et le coût de la qualité",
      html: `
        <div class="grid grid-2">
          <div class="card"><span class="eyebrow">Gains défensifs</span><p style="margin:0">On réduit les coûts : moins de rebuts, de retouches, de contrôles, de réclamations.</p></div>
          <div class="card"><span class="eyebrow">Gains offensifs</span><p style="margin:0">On augmente le chiffre d'affaires : des clients plus fidèles, des délais plus courts, de nouveaux marchés.</p></div>
        </div>
        <p>Le <strong>coût de la qualité</strong> se range en quatre familles. Les deux premières sont des investissements, les deux dernières des pertes.
        Et une partie reste cachée sous la surface : temps perdu, clients qui partent sans rien dire, image dégradée.</p>
        <div class="lab" data-lab="cost"></div>
        <div class="callout"><p><strong>L'idée :</strong> investir dans la prévention coûte moins cher que payer les défaillances. Un défaut trouvé chez le client coûte bien plus qu'un défaut évité à la conception.</p></div>`,
      mount: (el) => mountClassifier(el.querySelector('[data-lab="cost"]'), {
        title: "Quelle famille de coût ?", intro: "Range chaque dépense dans l'une des quatre familles du coût de la qualité.",
        options: [{ v: "p", label: "Prévention" }, { v: "e", label: "Évaluation" }, { v: "i", label: "Défaillance interne" }, { v: "x", label: "Défaillance externe" }],
        items: [
          { t: "Former les opérateurs au nouveau standard", a: "p", why: "On agit avant que le défaut n'existe." },
          { t: "Concevoir un détrompeur sur le poste", a: "p", why: "Le poka-yoke empêche l'erreur : prévention." },
          { t: "Contrôler les pièces en fin de ligne", a: "e", why: "On vérifie la conformité : évaluation." },
          { t: "Étalonner les instruments de mesure", a: "e", why: "Un coût lié au contrôle : évaluation." },
          { t: "Mettre au rebut un lot non conforme avant l'expédition", a: "i", why: "Le défaut est trouvé chez nous : défaillance interne." },
          { t: "Retoucher des pièces à l'atelier", a: "i", why: "Défaillance interne : le client ne le voit pas, mais on paie deux fois." },
          { t: "Rembourser un client mécontent", a: "x", why: "Le défaut est arrivé chez le client : défaillance externe." },
          { t: "Traiter une réclamation sous garantie", a: "x", why: "Défaillance externe, souvent la plus coûteuse (et l'image en souffre)." },
        ],
      }),
    },
    {
      id: "yfx", title: "Y = f(X)",
      html: `
        <p class="intro">Le résultat que voit le client, <strong>Y</strong>, dépend de causes, les <strong>X</strong>. Pour maîtriser Y, on ne le surveille pas : on maîtrise les X.</p>
        <div class="grid grid-2">
          <div class="card"><span class="eyebrow">Un exemple : la douche</span><p style="margin:0">Y, la température de l'eau, dépend des X : la position du mitigeur,
          la température du ballon, la pression. Régler Y en touchant au hasard ne marche pas ; comprendre quel X pèse le plus, si.</p></div>
          <div class="card"><span class="eyebrow">La démarche</span><p style="margin:0"><strong>Mesurer le Y</strong> (le CTQ du client), trouver les X qui l'influencent,
          puis <strong>maîtriser les X</strong>. On passe de « contrôler le résultat » à « piloter les causes ».</p></div>
        </div>
        <div class="lab" data-lab="yx"></div>`,
      mount: (el) => mountClassifier(el.querySelector('[data-lab="yx"]'), {
        title: "Y ou X ?", intro: "Projet : <strong>réduire le délai de traitement des dossiers de crédit</strong>. Pour chaque donnée, est-ce le résultat (Y) ou une cause possible (X) ?",
        options: [{ v: "y", label: "Y (résultat)" }, { v: "x", label: "X (cause)" }],
        items: [
          { t: "Le délai de traitement d'un dossier", a: "y", why: "C'est ce que le client ressent : le Y du projet." },
          { t: "Le nombre de pièces manquantes à l'arrivée du dossier", a: "x", why: "Une cause possible des retards." },
          { t: "Le nombre de niveaux de validation", a: "x", why: "Un facteur qui allonge le délai." },
          { t: "L'effectif présent dans la journée", a: "x", why: "Un facteur de capacité." },
          { t: "La part de dossiers traités en moins de 48 h", a: "y", why: "Une autre façon d'exprimer le résultat." },
          { t: "L'ordre dans lequel les dossiers sont pris", a: "x", why: "Une règle de gestion qui influence le délai." },
        ],
      }),
    },
    {
      id: "capabilite", title: "Capabilité : la voiture et le garage",
      html: `
        <p>Le client fixe des <strong>limites de spécification</strong> : basse (LSL) et haute (USL). La <strong>capabilité</strong> dit si le processus sait rester dedans.
        Image classique : la tolérance est le <strong>garage</strong>, le processus est la <strong>voiture</strong>, large de 6σ.</p>
        <div class="grid grid-2">
          <div class="card"><span class="eyebrow">Cp : la voiture entre-t-elle ?</span><div class="formula">Cp = (USL − LSL) ÷ 6σ</div>
          <p style="margin:0">Compare les largeurs, sans regarder où la voiture est garée.</p></div>
          <div class="card"><span class="eyebrow">Cpk : est-elle bien garée ?</span><div class="formula">Cpk = min(Cpu ; Cpl)</div>
          <p style="margin:0"><span class="mono">Cpu = (USL − X̄) ÷ 3σ</span> et <span class="mono">Cpl = (X̄ − LSL) ÷ 3σ</span> : la distance au mur le plus proche.</p></div>
        </div>
        <div class="lab" data-lab="capa"></div>
        <div class="table-wrap ss-wrap"><table class="data"><thead><tr><th>Cp ou Cpk</th><th>Verdict</th><th>Que faire ?</th></tr></thead><tbody>
          <tr><td>&gt; 1,67</td><td>Plus que suffisant</td><td>Simplifier la gestion pour réduire les coûts</td></tr>
          <tr><td>1,33 à 1,67</td><td>Suffisant</td><td>Situation idéale, à maintenir</td></tr>
          <tr><td>1 à 1,33</td><td>Trop juste</td><td>Contrôle par échantillonnage</td></tr>
          <tr><td>0,67 à 1</td><td>Insuffisant</td><td>Contrôle à 100 %, améliorer le processus</td></tr>
          <tr><td>&lt; 0,67</td><td>Très insuffisant</td><td>Analyse immédiate, contre-mesures, revoir les tolérances</td></tr></tbody></table></div>
        <div class="callout slate"><p><strong>Court ou long terme ?</strong> Cp et Cpk utilisent la dispersion à court terme. Sur une longue période, le processus dérive un peu :
        on parle de <strong>Pp et Ppk</strong>. Par convention, on considère que la moyenne se décale de <strong>1,5σ</strong> à long terme.</p></div>
        <div class="lab" data-lab="calc"></div>`,
      mount: (el) => {
        mountCapa(el.querySelector('[data-lab="capa"]'));
        mountCalcCheck(el.querySelector('[data-lab="calc"]'), {
          title: "Des tubes trop longs",
          intro: `<p>Un tube doit mesurer <strong>50 ± 0,6 mm</strong>. Le processus est stable : moyenne <strong>50,2 mm</strong>, écart-type <strong>0,15 mm</strong>.</p>`,
          rows: [
            { label: "Cp", unit: "", ans: 1.33, tol: 0.01, sol: "Cp = (50,6 − 49,4) ÷ (6 × 0,15) = 1,2 ÷ 0,9 = <strong>1,33</strong> : la voiture entre dans le garage." },
            { label: "Cpk", unit: "", ans: 0.89, tol: 0.01, sol: "Cpu = (50,6 − 50,2) ÷ 0,45 = 0,89 ; Cpl = (50,2 − 49,4) ÷ 0,45 = 1,78. Cpk = <strong>0,89</strong> : insuffisant, côté limite haute." },
            { label: "Cpk si l'on recentre la moyenne sur 50 mm", unit: "", ans: 1.33, tol: 0.01, sol: "Centré, Cpk = Cp = <strong>1,33</strong> : ici, recentrer suffit, sans réduire σ." },
          ],
        });
      },
    },
    {
      id: "stable", title: "Stable et capable",
      html: `
        <p>Deux questions différentes : le processus est-il <strong>stable</strong> (pas de cause spéciale, on le voit sur une carte de contrôle) ?
        Est-il <strong>capable</strong> (dans la tolérance du client, on le voit avec le Cpk) ?</p>
        <figure class="card">${matrixSVG()}</figure>
        <div class="lab" data-lab="mx"></div>
        <div class="callout"><p><strong>Dans l'ordre :</strong> on stabilise d'abord (supprimer les causes spéciales), puis on rend capable (réduire la variabilité commune, recentrer).
        Un Cpk calculé sur un processus instable ne veut rien dire : il change d'un jour à l'autre.</p></div>`,
      mount: (el) => mountClassifier(el.querySelector('[data-lab="mx"]'), {
        title: "Quelle situation ?", intro: "Place chaque processus dans la matrice.",
        options: [{ v: "i", label: "Idéale" }, { v: "l", label: "Limite" }, { v: "a", label: "Aveugle" }, { v: "c", label: "Crise" }],
        items: [
          { t: "Les points varient au hasard entre les limites de contrôle, et Cpk = 1,6", a: "i", why: "Stable et capable : maintenir." },
          { t: "La carte de contrôle ne montre aucun signal, mais 4 % des pièces sortent de la tolérance", a: "l", why: "Stable mais pas capable : réduire la variabilité ou recentrer." },
          { t: "Toutes les pièces sont bonnes, mais la carte montre une dérive et un point hors limite", a: "a", why: "Capable mais pas stable : tout va bien… pour l'instant. Chercher la cause spéciale." },
          { t: "Points hors limites et pièces hors tolérance chaque semaine", a: "c", why: "Ni stable ni capable : stabiliser d'abord, puis améliorer." },
        ],
      }),
    },
    {
      id: "defauts", title: "Compter les défauts : DPU, PPM, DPMO",
      html: `
        <div class="grid grid-3">
          <div class="card"><span class="eyebrow">DPU</span><div class="formula">défauts ÷ unités</div><p style="margin:0">Défauts par unité. Simple, mais pénalise les produits complexes.</p></div>
          <div class="card"><span class="eyebrow">PPM</span><div class="formula">non conformes ÷ unités × 10⁶</div><p style="margin:0">Unités non conformes par million. Une unité avec trois défauts compte une fois.</p></div>
          <div class="card"><span class="eyebrow">DPMO</span><div class="formula">défauts × 10⁶ ÷ (unités × opportunités)</div><p style="margin:0">Défauts par million d'<strong>opportunités</strong> : compare des produits de complexité différente.</p></div>
        </div>
        <p>Une <strong>opportunité</strong> est un endroit où un défaut peut apparaître : un champ d'un formulaire, une soudure d'une carte, une ligne d'une commande.</p>
        <div class="lab" data-lab="dpmo"></div>`,
      mount: (el) => mountCalcCheck(el.querySelector('[data-lab="dpmo"]'), {
        title: "Des bons de commande",
        intro: `<p>Un service saisit <strong>250 bons de commande</strong> de <strong>8 champs</strong> chacun. Un audit trouve <strong>40 erreurs</strong>, réparties sur <strong>32 bons</strong>.</p>`,
        rows: [
          { label: "DPU", unit: "", ans: 0.16, tol: 0.001, sol: "DPU = 40 ÷ 250 = <strong>0,16</strong> défaut par bon." },
          { label: "PPM", unit: "PPM", ans: 128000, tol: 1, sol: "PPM = 32 ÷ 250 × 10⁶ = <strong>128 000</strong> : 12,8 % des bons sont faux." },
          { label: "DPMO", unit: "DPMO", ans: 20000, tol: 1, sol: "DPMO = 40 × 10⁶ ÷ (250 × 8) = <strong>20 000</strong>, soit environ 3,5σ dans la table de conversion." },
        ],
      }),
    },
    {
      id: "rendement", title: "Le rendement : FTY et RTY",
      html: `
        <div class="grid grid-2">
          <div class="card"><span class="eyebrow">FTY, rendement d'une étape</span><div class="formula">bonnes du premier coup ÷ entrées</div>
          <p style="margin:0">First Time Yield : une unité retouchée n'est pas bonne du premier coup.</p></div>
          <div class="card"><span class="eyebrow">RTY, rendement global</span><div class="formula">RTY = FTY₁ × FTY₂ × … × FTYₙ</div>
          <p style="margin:0">Rolled Throughput Yield : la probabilité de traverser tout le processus sans aucun défaut.</p></div>
        </div>
        <div class="lab" data-lab="rty"></div>
        <div class="callout waste"><p><strong>L'usine cachée</strong> (100 % − RTY) : toutes les ressources consommées à retoucher, refaire, trier. Le rendement final
        (sorties ÷ entrées) la cache, car les retouches finissent par sortir : il paraît toujours meilleur que le RTY.</p></div>
        <div class="lab" data-lab="calc"></div>`,
      mount: (el) => {
        mountRty(el.querySelector('[data-lab="rty"]'));
        mountCalcCheck(el.querySelector('[data-lab="calc"]'), {
          title: "Trois étapes", intro: "<p>Un processus enchaîne trois étapes de FTY <strong>98 %</strong>, <strong>93 %</strong> et <strong>96 %</strong>.</p>",
          rows: [
            { label: "RTY", unit: "%", ans: 87.5, tol: 0.1, sol: "0,98 × 0,93 × 0,96 = 0,875, soit <strong>87,5 %</strong>." },
            { label: "Usine cachée", unit: "%", ans: 12.5, tol: 0.1, sol: "100 % − 87,5 % = <strong>12,5 %</strong> des unités passent par une retouche ou un rebut." },
          ],
        });
      },
    },
    {
      id: "conversion", title: "Niveau de sigma et table de conversion",
      html: `
        <p>Le <strong>niveau de sigma</strong> (ou Z) traduit un taux de défauts en un seul chiffre, comparable d'un processus à l'autre.
        On convertit le DPMO avec la table de la loi normale, puis on ajoute le décalage conventionnel de 1,5σ. Repère utile : <strong>Cpk ≈ niveau ÷ 3</strong>.</p>
        <div class="table-wrap ss-wrap"><table class="data"><thead><tr><th>Niveau σ</th><th>DPMO</th><th>Rendement</th><th>Cpk</th></tr></thead><tbody>
          ${[[1, "691 462", "30,85 %", "0,33"], [2, "308 538", "69,15 %", "0,67"], [3, "66 807", "93,32 %", "1"], [3.5, "22 750", "97,72 %", "1,17"], [4, "6 210", "99,38 %", "1,33"],
            [4.5, "1 350", "99,865 %", "1,5"], [5, "233", "99,977 %", "1,67"], [6, "3,4", "99,99966 %", "2"]]
            .map(([s, d, r, c]) => `<tr${s === 6 ? ' class="hl"' : ""}><td>${String(s).replace(".", ",")}</td><td class="num">${d}</td><td class="num">${r}</td><td class="num">${c}</td></tr>`).join("")}</tbody></table></div>
        <div class="grid grid-2">
          <div class="card info"><span class="eyebrow">Quatre indicateurs</span><p style="margin:0">DPU, PPM ou DPMO ; niveau de sigma ; Cp et Cpk (Pp et Ppk à long terme) ; RTY.
          Ils décrivent tous le même processus, sous des angles différents.</p></div>
          <div class="card info"><span class="eyebrow">À retenir</span><p style="margin:0">3σ ≈ 66 800 DPMO ; 4σ ≈ 6 200 ; 6σ = 3,4. Et 99 % de conformité, c'est seulement 3,8σ.</p></div>
        </div>
        <p class="muted" style="font-size:.92rem">Entraîne-toi sur Cp et Cpk, DPMO, RTY et le niveau de sigma dans l'onglet <a href="#/formules">Formules</a>.</p>`,
    },
    {
      id: "quiz", title: "Teste-toi",
      html: `
        <p class="intro">Six questions au format de l'examen : le nombre de réponses attendues est indiqué, et <strong>1 point seulement si tout est juste</strong>.</p>
        <div class="quiz" data-quiz></div>
        <div class="q-actions" data-quiz-end></div>`,
      mount: (el) => mountModuleQuiz(el, "six-sigma-intro", ["six-sigma", "six-sigma", "six-sigma", "six-sigma"]),
    },
    {
      id: "retenir", title: "À retenir",
      html: `
        <div class="takeaways">
          <div class="card takeaway"><p><strong>σ, l'écart-type.</strong> Six Sigma vise 3,4 défauts par million d'opportunités : un cap, pas une obligation.</p></div>
          <div class="card takeaway"><p><strong>Une démarche de management :</strong> orientée client, fondée sur les données, par projets DMAIC, avec des rôles clairs.</p></div>
          <div class="card takeaway"><p><strong>Y = f(X).</strong> On mesure le Y du client, on maîtrise les X qui le causent.</p></div>
          <div class="card takeaway"><p><strong>Cp compare les largeurs, Cpk regarde le centrage.</strong> Cible : 1,33 ou plus. Stabiliser d'abord, rendre capable ensuite.</p></div>
          <div class="card takeaway"><p><strong>DPU, PPM, DPMO.</strong> Le DPMO rapporte les défauts aux opportunités et compare des produits différents.</p></div>
          <div class="card takeaway"><p><strong>RTY = produit des FTY.</strong> 100 % − RTY, c'est l'usine cachée que le rendement final ne montre pas.</p></div>
        </div>`,
    },
  ],
};
