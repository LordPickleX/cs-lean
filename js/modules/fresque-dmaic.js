// Module « Fresque DMAIC » (Jour 6) : placer livrables, outils et indicateurs dans les 5 phases.
import { mountFresque, fresqueSteps } from "../labs/dmaic.js";
import { mountStepPath } from "../labs/ameliorer.js";
import { mountClassifier } from "../labs/classify.js";
import { mountModuleQuiz } from "../moduleQuiz.js";

// Phases : 0 Define · 1 Measure · 2 Analyze · 3 Improve · 4 Control. r = attendues, o = acceptées aussi.
const DECK = [
  { t: "Charte de projet", d: "Le contrat entre le sponsor et le chef de projet : problème, objectifs, périmètre, équipe, durée.", r: [0] },
  { t: "VOC (voix du client)", d: "Les besoins réels des clients, recueillis par enquêtes et interviews.", r: [0] },
  { t: "CTQ", d: "Les exigences critiques du client, traduites en caractéristiques mesurables.", r: [0] },
  { t: "SIPOC", d: "Le processus vu de haut : fournisseurs, entrées, étapes, sorties, clients.", r: [0] },
  { t: "RACI", d: "Qui réalise, qui approuve, qui est consulté, qui est informé.", r: [0], o: [3] },
  { t: "Plan de communication", d: "Qui informer, de quoi, quand, et par quel canal.", r: [0] },
  { t: "Définition du périmètre", d: "Ce qui est dans le projet, et ce qui n'y est pas.", r: [0] },
  { t: "Matrice de sélection de projet", d: "Choisir les projets selon leur alignement stratégique et leur enjeu.", r: [0] },
  { t: "Analyse des parties prenantes", d: "Qui est concerné par le projet, avec quelle influence et quel intérêt.", r: [0, 3], n: "En Define pour embarquer les bonnes personnes ; en Improve pour préparer l'adoption des solutions." },
  { t: "Plan de formation et de sensibilisation", d: "Préparer les personnes : à la démarche, puis au nouveau fonctionnement.", r: [0, 4], n: "Au lancement du projet, puis pour ancrer le nouveau standard." },
  { t: "Cartographie du processus (VSM, logigramme)", d: "Dessiner le processus tel qu'il est, avec ses temps et ses stocks.", r: [1] },
  { t: "Diagramme spaghetti", d: "Tracer les déplacements réels des personnes ou des produits.", r: [1] },
  { t: "Plan de collecte", d: "Quelles données, où, par qui, comment, combien.", r: [1] },
  { t: "Gage R&R", d: "Valider le système de mesure : répétabilité et reproductibilité.", r: [1] },
  { t: "Échantillonnage", d: "Choisir combien d'unités mesurer, et comment les tirer.", r: [1] },
  { t: "Histogramme", d: "La forme de la distribution des données.", r: [1] },
  { t: "Test de normalité", d: "Vérifier si les données suivent une loi normale.", r: [1] },
  { t: "Takt time", d: "Le rythme auquel le client consomme.", r: [1] },
  { t: "Capabilité (Cp, Cpk)", d: "Comparer la dispersion du processus à la tolérance du client.", r: [1, 4], o: [3], n: "En Measure, elle décrit l'état de départ ; en Control, elle prouve le gain." },
  { t: "Niveau de sigma", d: "Traduire le taux de défauts en un niveau de performance.", r: [1, 4], n: "Le niveau de départ en Measure, le niveau atteint en Control." },
  { t: "Lead time", d: "Le temps total de traversée du processus.", r: [1, 4], n: "Mesuré au départ, puis à l'arrivée pour prouver le gain." },
  { t: "Diagramme d'Ishikawa (5M)", d: "Classer les causes possibles d'un effet en familles.", r: [1, 2], n: "Lister les causes possibles dès Measure, pour savoir quoi collecter ; les trier en Analyze." },
  { t: "Boîte à moustaches", d: "Comparer la dispersion de plusieurs séries et repérer les valeurs aberrantes.", r: [1, 2], n: "Décrire les données en Measure, comparer des groupes en Analyze." },
  { t: "Brainstorming", d: "Produire beaucoup d'idées en peu de temps, sans les critiquer.", r: [1, 2, 3, 4], n: "Il sert dans quatre phases : causes possibles, idées de solutions, risques de retour en arrière." },
  { t: "Diagramme de Pareto", d: "Classer les causes par importance : le petit nombre qui pèse le plus.", r: [2], o: [1] },
  { t: "5 pourquoi", d: "Remonter à la cause racine en demandant « pourquoi ? » plusieurs fois.", r: [2] },
  { t: "Matrice de cause à effet", d: "Croiser les étapes du processus et les CTQ pour trouver les étapes qui pèsent le plus.", r: [2] },
  { t: "Diagramme de dispersion", d: "Le nuage de points : X et Y sont-ils liés ?", r: [2] },
  { t: "Régression linéaire", d: "Modéliser Y en fonction de X et quantifier le lien.", r: [2] },
  { t: "Test d'hypothèse (test-t, ANOVA, khi-deux)", d: "Vérifier avec les données qu'une différence n'est pas due au hasard.", r: [2] },
  { t: "Plan d'expériences", d: "Mesurer l'effet de plusieurs facteurs à la fois.", r: [2], o: [3] },
  { t: "Goulot et contraintes", d: "L'étape qui limite le débit de tout le processus.", r: [2] },
  { t: "Muda, Muri, Mura", d: "Les trois familles de pertes : gaspillage, surcharge, irrégularité.", r: [2] },
  { t: "Matrice de Pugh", d: "Comparer des solutions à une solution de référence, critère par critère.", r: [3] },
  { t: "Pilote", d: "Essayer la solution à petite échelle et mesurer le gain.", r: [3] },
  { t: "AMDEC", d: "Recenser les défaillances possibles et leur criticité avant de déployer.", r: [3] },
  { t: "Plan de déploiement", d: "Étendre la solution validée : étapes, responsables, dates.", r: [3] },
  { t: "SMED", d: "Réduire le temps de changement de série.", r: [3] },
  { t: "Kanban et flux tiré", d: "Produire au rythme de la consommation réelle.", r: [3] },
  { t: "5S", d: "Organiser le poste de travail pour que chaque écart se voie.", r: [3] },
  { t: "Poka-yoke", d: "Un détrompeur qui rend l'erreur impossible ou visible.", r: [3], o: [4] },
  { t: "Andon", d: "Signaler immédiatement un problème au poste.", r: [3] },
  { t: "Management visuel", d: "Rendre la situation et les écarts visibles de tous.", r: [3, 4], n: "En Improve, il accompagne la nouvelle organisation ; en Control, il fait tenir le standard." },
  { t: "Plan de contrôle", d: "Ce que l'on surveille, qui, à quelle fréquence, et que faire en cas d'écart.", r: [4] },
  { t: "Cartes de contrôle (MSP)", d: "Suivre la stabilité du processus dans le temps.", r: [4], o: [3] },
  { t: "Standard", d: "La meilleure façon connue de faire, écrite et partagée.", r: [4] },
  { t: "Plan d'action résiduel", d: "Les actions encore ouvertes, confiées au repreneur.", r: [4] },
  { t: "Retour d'expérience", d: "Ce que le projet a appris, pour les projets suivants.", r: [4] },
  { t: "Célébration", d: "Reconnaître le travail de l'équipe à la clôture du projet.", r: [4] },
  { t: "Revue de fin de phase", d: "Valider le travail accompli et passer à la phase suivante.", r: [0, 1, 2, 3, 4], n: "Le jalon qui clôt chaque colonne de la fresque." },
];

// La correction complète du cours, phase par phase (* : carte présente dans plusieurs phases).
const FULL = [
  ["Matrice de sélection de projet", "VOC", "CTQ", "Enquêtes clients", "Interview", "Parties prenantes*", "Plan des risques et opportunités", "Définition du périmètre",
    "RACI", "Plan de communication", "Charte de projet", "SIPOC", "Plan de formation et de sensibilisation*", "Brise-glace", "Sponsor"],
  ["Cartographie du processus (VSM, MIFA, logigramme)", "Diagramme spaghetti", "Diagramme d'Ishikawa*", "5M*", "Plan de collecte", "Fiche de collecte", "Brainstorming*",
    "Matrice de priorisation*", "Échantillonnage", "Gage R&R", "Série chronologique*", "Boîte à moustaches*", "Histogramme", "Test de normalité", "Capabilité (Cp, Cpk)*",
    "Niveau de sigma*", "Loi normale, courbe de Gauss", "Takt time", "Lead time*", "PCE*"],
  ["Diagramme de dispersion", "Droite de Henry", "Brainstorming*", "Série chronologique*", "Boîte à moustaches*", "Diagramme d'Ishikawa*", "5M*", "5 pourquoi",
    "Matrice de cause à effet", "Carte multivariée", "Goulot et contraintes", "Pareto", "VA, NVA, NVNE", "Muda, Muri, Mura", "Intervalle de confiance", "Test-t",
    "ANOVA", "Régression linéaire", "Tests non paramétriques", "Test de F", "Test du khi-deux", "Plans d'expériences", "Matrice de priorisation*"],
  ["Brainstorming*", "Pièce à pièce (one piece flow)", "Kanban", "Flux poussé", "Flux tiré", "Équilibrage d'activité", "SMED", "TRS", "TPM", "5S", "Management visuel*",
    "Matrice de Pugh", "Matrice de sélection des solutions", "Poka-yoke", "Andon", "AMDEC", "Échelle d'engagement", "Pilote", "Plan d'actions", "Plan de déploiement", "Parties prenantes*"],
  ["Brainstorming*", "Évaluation des résultats du projet", "Niveau de sigma*", "Lead time*", "PCE*", "Capabilité (Cp, Cpk)*", "Plan de contrôle", "MSP (SPC)",
    "Cartes de contrôle", "Standard", "Management visuel*", "Plan de formation et de sensibilisation*", "Plan d'action résiduel", "Célébration", "Retour d'expérience"],
];

const RULES = [
  ["Posez les 5 phases en colonnes", "De Define à Control, de gauche à droite."],
  ["Un jalon sous chaque phase", "La revue de fin de phase clôt chaque colonne."],
  ["Placez les cartes", "Outils, indicateurs, documents : lisez la carte pour décider."],
  ["Une carte peut servir plusieurs fois", "Un outil utile dans plusieurs phases y est posé plusieurs fois."],
  ["Décidez ensemble", "Tous ont le même rôle : on débat, puis l'équipe tranche."],
  ["Gardez le temps", "À 25 minutes, on s'arrête, même s'il reste des cartes."],
];

export const module = {
  id: "fresque-dmaic",
  sections: [
    {
      id: "regles", title: "Reconstituer un projet",
      html: `
        <p class="intro">La fresque DMAIC est un jeu de cartes, par équipes de 5 à 6. Objectif : placer chaque carte (livrable, outil, indicateur, revue) dans la bonne phase du DMAIC.
        On voit ainsi à quoi sert chaque outil dans un projet, et à quel moment.</p>
        <div class="cata-phases" style="grid-template-columns:repeat(3,minmax(0,1fr))"><div><b>1. Consignes</b><small>10 min</small></div><div><b>2. Construction</b><small>25 min</small></div><div><b>3. Correction</b><small>35 min</small></div></div>
        <h3>Les règles du jeu</h3>
        <div class="dm-rules">${RULES.map(([t, d], i) => `<div class="card info"><span class="dm-n">${i + 1}</span><div><strong>${t}</strong><small>${d}</small></div></div>`).join("")}</div>
        <div class="callout slate"><p>Pas de bonne ou de mauvaise équipe : on compare les fresques, on discute, et on retient.</p></div>`,
    },
    {
      id: "jeu", title: "À toi de jouer",
      html: `
        <p>Chaque partie tire 16 cartes au hasard parmi 50. Les cartes justes s'affichent en vert dans ta fresque, celles à revoir en orange, toujours à leur bonne place.</p>
        <div class="lab" data-lab="fresque"></div>`,
      mount: (el) => mountFresque(el.querySelector('[data-lab="fresque"]'), { deck: DECK }),
    },
    {
      id: "correction", title: "La fresque complète",
      html: `
        <p>La correction, phase par phase. Elle contient aussi des cartes que le jeu ne tire pas.</p>
        <div class="lab" data-lab="full"></div>`,
      mount: (el) => mountStepPath(el.querySelector('[data-lab="full"]'), { title: "La correction de la fresque", intro: "Touche une phase pour voir toutes ses cartes.", steps: fresqueSteps(FULL), first: "Commence par Define." }),
    },
    {
      id: "lecons", title: "Ce que la fresque apprend",
      html: `
        <div class="grid grid-2">
          <div class="card"><span class="eyebrow">1 · Une question par phase</span><p style="margin:0">Define : quel problème ? Measure : où en est-on ? Analyze : pourquoi ? Improve : que changer ? Control : comment tenir ?</p></div>
          <div class="card"><span class="eyebrow">2 · Un outil, plusieurs rôles</span><p style="margin:0">La capabilité décrit l'état de départ en Measure et prouve le gain en Control. Le brainstorming sert dans quatre phases.</p></div>
          <div class="card"><span class="eyebrow">3 · Analyze démontre, Improve agit</span><p style="margin:0">Une cause se démontre avec des données : tests, régression, plans d'expériences. Pour agir, on mobilise les outils Lean : kanban, flux tiré, SMED, 5S, poka-yoke, andon.</p></div>
          <div class="card"><span class="eyebrow">4 · La solution ne clôt pas le projet</span><p style="margin:0">Control ancre les gains : standard, plan de contrôle, cartes de contrôle, plan d'action résiduel, retour d'expérience.</p></div>
        </div>
        <div class="callout"><p>Le Lean Six Sigma combine les deux approches : leurs outils se mobilisent selon le besoin, à chaque phase.</p></div>
        <div class="lab" data-lab="role"></div>`,
      mount: (el) => mountClassifier(el.querySelector('[data-lab="role"]'), {
        title: "Même outil, autre rôle", intro: "Dans quelle phase l'outil joue-t-il ce rôle ?",
        options: [{ v: "D", label: "Define" }, { v: "M", label: "Measure" }, { v: "A", label: "Analyze" }, { v: "I", label: "Improve" }, { v: "C", label: "Control" }],
        items: [
          { t: "La capabilité décrit la performance de départ", a: "M", why: "Elle fait partie de la situation de référence." },
          { t: "La capabilité prouve que le gain tient", a: "C", why: "On la recalcule après le projet." },
          { t: "Le brainstorming produit des idées de solutions", a: "I", why: "Générer des idées d'amélioration : première étape d'Improve." },
          { t: "Le Pareto classe les causes pour choisir celles à traiter", a: "A", why: "Valider et choisir les causes fondamentales : Analyze." },
          { t: "Le management visuel accompagne la nouvelle organisation", a: "I", why: "Il fait partie de la solution mise en place." },
          { t: "Le management visuel fait tenir le standard dans la durée", a: "C", why: "Il rend chaque écart visible, longtemps après le projet." },
          { t: "Le lead time mesure le délai de départ", a: "M", why: "Une donnée de la cartographie initiale." },
          { t: "L'analyse des parties prenantes repère qui embarquer dans le projet", a: "D", why: "Une étape du cadrage." },
        ],
      }),
    },
    {
      id: "quiz", title: "Teste-toi",
      html: `
        <p class="intro">Six questions au format de l'examen : le nombre de réponses attendues est indiqué, et <strong>1 point seulement si tout est juste</strong>.</p>
        <div class="quiz" data-quiz></div>
        <div class="q-actions" data-quiz-end></div>`,
      mount: (el) => mountModuleQuiz(el, "fresque-dmaic", ["fresque", "fresque", "fresque", "fresque", "fresque", "fresque"]),
    },
    {
      id: "retenir", title: "À retenir",
      html: `
        <div class="takeaways">
          <div class="card takeaway"><p><strong>Define cadre :</strong> charte, VOC, CTQ, SIPOC, RACI, périmètre, parties prenantes.</p></div>
          <div class="card takeaway"><p><strong>Measure établit la référence :</strong> cartographie, plan de collecte, Gage R&amp;R, capabilité, niveau sigma, lead time.</p></div>
          <div class="card takeaway"><p><strong>Analyze démontre :</strong> Pareto, Ishikawa, 5 pourquoi, tests, régression, plans d'expériences.</p></div>
          <div class="card takeaway"><p><strong>Improve agit :</strong> Pugh, pilote, AMDEC, plan de déploiement, et les outils Lean (SMED, kanban, 5S, poka-yoke, andon).</p></div>
          <div class="card takeaway"><p><strong>Control ancre :</strong> plan de contrôle, cartes de contrôle, standard, plan d'action résiduel, retour d'expérience. Une revue clôt chaque phase.</p></div>
        </div>`,
    },
  ],
};
