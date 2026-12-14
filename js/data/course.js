// Architecture du cours.
// status : "available" (module prêt) · "soon" (contenu du cours disponible, module à construire)
//          · "locked" (partie du cours pas encore disponible : jours 5 à 8)

export const chapters = [
  {
    id: "comprendre", num: 1, title: "Comprendre le Lean", days: "Jour 1",
    pitch: "D'où vient le Lean, ce qu'il est (et n'est pas), et la Maison du Lean.",
    modules: [
      { id: "origines", title: "Origines et définition du Lean", status: "available", duration: "30 min", summary: "Deux modèles de production, un siècle d'histoire, l'iceberg et les 5 principes du Lean Thinking." },
      { id: "maison", title: "La Maison du Lean", status: "available", duration: "30 min", summary: "Le toit, les piliers juste-à-temps et jidoka, les bases heijunka, kaizen et standardisation, et les personnes au cœur." },
    ],
  },
  {
    id: "flux", num: 2, title: "Voir le flux", days: "Jour 1",
    pitch: "Repérer la valeur, les gaspillages et ce qui freine l'écoulement.",
    modules: [
      { id: "flux-gaspillages", title: "Flux et gaspillages", status: "available", duration: "45 min", summary: "VA / NVA / NVNE, les 3M, les 8 muda (TIMWOODS) et le vocabulaire du flux." },
      { id: "juste-a-temps", title: "Juste-à-temps", status: "available", duration: "50 min", summary: "Takt time, kanban, flux tiré et heijunka : produire la bonne quantité, au bon moment." },
      { id: "jidoka", title: "Jidoka et qualité", status: "available", duration: "45 min", summary: "Autonomation, genchi genbutsu, andon, poka-yoke, Ishikawa et 5 pourquoi." },
      { id: "trs-tpm", title: "TRS et TPM", status: "available", duration: "35 min", summary: "Mesurer la performance d'un équipement et le maintenir." },
    ],
  },
  {
    id: "stabiliser", num: 3, title: "Stabiliser", days: "Jours 2 et 3",
    pitch: "Créer un environnement stable : ordre, standards et routines.",
    modules: [
      { id: "5s", title: "Les 5S", status: "available", duration: "35 min", summary: "Seiri, seiton, seiso, seiketsu, shitsuke : un poste où l'on trouve tout et où chaque écart se voit." },
      { id: "standard", title: "Le standard et TWI", status: "available", duration: "40 min", summary: "La cale de la roue, le travail standardisé, Job Instruction et Job Breakdown." },
      { id: "routines", title: "Routines de management et AIC", status: "available", duration: "35 min", summary: "Une routine par niveau, l'escalade des problèmes et l'AIC contre l'effet tunnel." },
    ],
  },
  {
    id: "ameliorer", num: 4, title: "Améliorer", days: "Jours 2 et 3",
    pitch: "Résoudre les problèmes avec méthode et réduire les temps de changement.",
    modules: [
      { id: "pdca", title: "Le PDCA", status: "available", duration: "45 min", summary: "La roue de Deming, le mode pompier et la méthode en 7 étapes, un outil par étape." },
      { id: "a3", title: "A3 et résolution de problème", status: "available", duration: "20 min", summary: "Tout un problème sur une feuille, du constat au standard, selon le PDCA." },
      { id: "smed", title: "SMED", status: "available", duration: "40 min", summary: "Séries courtes, opérations internes et externes : changer de série en moins de dix minutes." },
    ],
  },
  {
    id: "cartographier", num: 5, title: "Cartographier", days: "Jours 3 et 4",
    pitch: "Dessiner la chaîne de valeur pour trouver où agir.",
    modules: [
      { id: "sipoc", title: "SIPOC", status: "available", duration: "20 min", summary: "Vue macro d'un processus : fournisseurs, entrées, processus, sorties, clients, construits du centre vers les bords." },
      { id: "vsm", title: "Value Stream Mapping", status: "available", duration: "45 min", summary: "Cartographier les flux de matières et d'informations : 6 étapes, les symboles, les pastilles et le MIFA." },
      { id: "takt-goulot", title: "Takt time, goulot et contraintes", status: "available", beta: true, duration: "45 min", summary: "Lead time (Top-Down et Little), en-cours, PCE, takt, goulot et Yamazumi." },
      { id: "cas-vsm", title: "Étude de cas VSM", status: "available", beta: true, duration: "60 min", summary: "Moulfluid : de l'état actuel à l'état futur, en 5 étapes." },
    ],
  },
  {
    id: "six-sigma", num: 6, title: "Six Sigma", days: "Jour 5",
    pitch: "Mesurer et réduire la variabilité d'un processus, à partir des données.",
    modules: [
      { id: "stats", title: "Statistiques de base", status: "available", beta: true, duration: "50 min", summary: "Types de données, échantillons, moyenne et écart-type, lois normale, de Poisson et binomiale, et des problèmes générés au hasard." },
      { id: "six-sigma-intro", title: "Introduction au Six Sigma", status: "available", beta: true, duration: "50 min", summary: "Origines, objectif 3,4 DPMO, Y = f(X), capabilité Cp et Cpk, DPU, DPMO et RTY." },
      { id: "donnees", title: "Utilisation des données", status: "available", beta: true, duration: "45 min", summary: "Plan de collecte, normalité, cartes de contrôle, plan d'expériences et Gage R&R." },
      { id: "catapulte", title: "Atelier Catapulte", status: "available", beta: true, duration: "40 min", summary: "Un mini-projet DMAIC sur simulateur : CTQ, round 1, plan d'expériences, round 2 et notice." },
    ],
  },
  {
    id: "dmaic", num: 7, title: "Projet DMAIC", days: "Jours 6 à 8",
    pitch: "Conduire un projet de bout en bout et adopter la posture du manager L6S.",
    modules: [
      { id: "dmaic-intro", title: "Introduction au DMAIC", status: "available", beta: true, duration: "40 min", summary: "PDCA ou DMAIC, 5 phases et 5 revues, les rôles, un piège par phase et un projet Black Belt mené." },
      { id: "fresque-dmaic", title: "Fresque DMAIC", status: "available", beta: true, duration: "35 min", summary: "Le jeu de cartes : placer chaque outil, livrable et indicateur dans la bonne phase." },
      { id: "posture", title: "Posture du manager L6S", status: "available", beta: true, duration: "45 min", summary: "Lever les freins, adapter sa posture à chaque étape et les 10 comportements en situation." },
      { id: "cas-dmaic", title: "Étude de cas DMAIC", status: "soon", summary: "Le cas des jours 7 et 8 : il arrive avec leurs supports." },
    ],
  },
];

export const allModules = chapters.flatMap((c) => c.modules.map((m) => ({ ...m, chapter: c })));
export const findModule = (id) => allModules.find((m) => m.id === id);
