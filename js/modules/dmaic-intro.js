// Module « Introduction au DMAIC » (Jour 6) : 5 phases, 5 revues, les rôles, un piège par phase et un projet mené.
import { phaseStrip, causesSVG } from "../labs/dmaic.js";
import { mountStepPath, mountPitfalls } from "../labs/ameliorer.js";
import { mountClassifier } from "../labs/classify.js";
import { mountModuleQuiz } from "../moduleQuiz.js";

const PHASE_OPTS = [{ v: "D", label: "Define" }, { v: "M", label: "Measure" }, { v: "A", label: "Analyze" }, { v: "I", label: "Improve" }, { v: "C", label: "Control" }];
const steps5 = (rows) => `<ol class="dm-steps">${rows.map(([t, o]) => `<li><strong>${t}</strong>${o ? `<small>${o}</small>` : ""}</li>`).join("")}</ol>`;

const PHASES = [
  {
    tag: "Define", t: "Cadrer le projet pour le réussir", s: "1 à 2 mois",
    body: `<p>Une phase de préparation : on formalise le problème, on vérifie que le projet sert la stratégie de l'entreprise et on s'assure des ressources.</p>
      ${steps5([["Aligner le projet sur les objectifs stratégiques", "Atelier de sélection de projet"], ["Formaliser le projet", "VOC, SIPOC, charte de projet"],
        ["Analyser les parties prenantes", "Cartographie influence / intérêt"], ["Constituer l'équipe et organiser le projet", "RACI, plan de communication"], ["Lancer le projet", "Kick-off, formation, brise-glace"]])}
      <p><strong>Les acteurs :</strong> le sponsor initie et définit le projet ; le Champion vérifie l'alignement stratégique ; le Belt prend le projet en charge et mène l'équipe.</p>
      <div class="callout"><p><strong>L'idée clé :</strong> un souhait n'est pas un mandat. Il faut un problème, un périmètre et un client.</p></div>`,
  },
  {
    tag: "Measure", t: "Établir la situation de départ", s: "1 à 2 mois",
    body: `<p>On fixe l'image de la situation initiale, avec les données qui serviront à trouver les causes et, plus tard, à prouver le gain.</p>
      ${steps5([["Cartographier le processus", "VSM, logigramme"], ["Établir le plan de collecte des données", "Plan de collecte"], ["Valider le système de mesure", "Gage R&R"],
        ["Collecter les données", "Fiches de collecte"], ["Établir la base de référence", "KPI, capabilité, niveau sigma, Pareto"]])}
      <p><strong>Les acteurs :</strong> le Belt gère la collecte et valide le système de mesure ; l'équipe définit les données et les collecte ; le sponsor libère les ressources.</p>
      <div class="callout"><p><strong>L'idée clé :</strong> sans définition précise de ce que l'on mesure, cinq personnes donnent cinq valeurs : les données ne sont pas fiables.</p></div>`,
  },
  {
    tag: "Analyze", t: "Trouver les causes fondamentales", s: "1 à 2 mois",
    body: `<p>On cherche les causes fondamentales. Souvent, environ 20 % des causes produisent 80 % des effets : on cible les solutions là où l'impact est le plus fort.</p>
      ${steps5([["Analyser le processus", "Goulot et contraintes, Yamazumi, Pareto"], ["Identifier les causes fondamentales", "Ishikawa, arbre des causes"],
        ["Réaliser les analyses statistiques", "Régression, tests d'hypothèse, plans d'expériences"], ["Valider les causes fondamentales", "Pareto, matrice de cause à effet"], ["Choisir les causes à traiter", "Matrice décisionnelle"]])}
      <p><strong>Les acteurs :</strong> le Belt guide la recherche des causes ; l'équipe apporte sa connaissance du terrain ; le sponsor porte un regard extérieur et critique sur les conclusions.</p>
      <div class="callout"><p><strong>L'idée clé :</strong> une cause se confirme par un test qui départage les hypothèses, pas par l'intuition.</p></div>`,
  },
  {
    tag: "Improve", t: "Mettre en place des solutions", s: "1 à 2 mois",
    body: `<p>On met en place des solutions qui traitent les causes fondamentales, et on vérifie que les objectifs du projet sont atteints.</p>
      ${steps5([["Générer des idées d'amélioration", "Brainstorming, diagramme d'affinités"], ["Rechercher les solutions optimales", "Matrice efficacité-faisabilité, matrice de Pugh"],
        ["Mettre en place un pilote et valider les gains", "Capabilité, cartes de contrôle, gains financiers"], ["Établir un plan de déploiement", "RACI, plan de déploiement, AMDEC"], ["Mettre en œuvre les solutions", "Plan d'actions"]])}
      <p><strong>Les acteurs :</strong> le sponsor valide les solutions et fournit les ressources ; l'équipe propose des idées ; le repreneur suit la mise en place.</p>
      <div class="callout"><p><strong>L'idée clé :</strong> chercher des solutions avec les contraintes réelles, prototyper, tester avant de déployer.</p></div>`,
  },
  {
    tag: "Control", t: "Faire durer les gains", s: "1 à 2 mois",
    body: `<p>On ancre les solutions dans la vie courante de l'entité, pour que les gains durent après le projet.</p>
      ${steps5([["Standardiser les solutions", "Standard, poka-yoke"], ["Déployer les solutions", "Formation, communication"],
        ["Élaborer un plan de contrôle", "Cartes de contrôle, audits, plan de réaction, plan d'action résiduel"], ["Capitaliser", "Repérer où dupliquer la solution"], ["Transmettre le projet et célébrer", "Retour d'expérience, geste symbolique"]])}
      <p><strong>Les acteurs :</strong> le sponsor donne les moyens d'ancrer les solutions ; le Belt guide la standardisation ; le repreneur contrôle le maintien des gains.</p>
      <div class="callout"><p><strong>L'idée clé :</strong> un standard qui ne tient que par la sanction n'est pas maîtrisé. On préfère les détrompeurs et le management visuel.</p></div>`,
  },
];

const PIEGES = [
  ["Mal lancer le projet", "Alignement insuffisant avec la stratégie ; objectifs flous, priorité qui n'en est pas une ; sponsor ou ressources incertains, ou solution déjà imposée.",
    "Arrêter avant l'échec ! Sans mandat clair, sponsor engagé et ressources confirmées, on ne lance pas.", "1 · Define"],
  ["Se tromper sur les symptômes", "Données théoriques qui divergent de la réalité ; hypothèses jamais confrontées au terrain ; système de mesure mal maîtrisé.",
    "Les données doivent être fiables ! Aller sur le terrain, valider la mesure, mesurer la réalité.", "2 · Measure"],
  ["Se tromper de diagnostic", "Causes managériales ou comportementales ignorées ; conclusions hâtives, causes hors périmètre ; élan vers les solutions trop tôt.",
    "Regarder la réalité en face ! Confirmer les causes par les données, même quand elles dérangent.", "3 · Analyze"],
  ["Des idées inefficaces", "Imposer ses idées ou subir la pensée de groupe ; faux consensus imposé par la direction ; idées irréalistes ou hors sujet.",
    "On peut encore annuler des actions ! Comparer plusieurs solutions, tester sur un pilote, abandonner ce qui ne marche pas.", "4 · Improve"],
  ["Devoir tout recommencer", "Plan d'actions résiduel colossal ; gains annoncés différents de la réalité ; résultats mauvais, mais projet clôturé quand même.",
    "Aller au bout et rester lucide ! Clore seulement avec des gains mesurés, un plan de contrôle et un repreneur en place.", "5 · Control"],
];

const PROJET = [
  { t: "Le contexte et l'enjeu", s: "Un projet Black Belt",
    body: `<p>Un grand programme industriel passe du développement à la production en série. Le processus étudié : le <strong>pilotage des risques</strong> du programme.</p>
      <div class="mf-kpis dm-kpis"><div class="mf-kpi ko"><span>Surcoûts constatés</span><b>21,1 M€</b><small>5 fois les prévisions</small></div>
        <div class="mf-kpi"><span>Prévus dans l'outil</span><b>4,3 M€</b><small>risques identifiés</small></div>
        <div class="mf-kpi ko"><span>Risques non identifiés</span><b>83 %</b><small>des surcoûts</small></div></div>
      <p style="margin-top:10px"><strong>L'objectif :</strong> identifier au moins 95 % des risques, contre 16,5 % jusque-là, soit passer de 0,5 à 3,15 sigma. Et ramener les surcoûts sous 5 % du budget de la phase.</p>` },
  { tag: "Define", t: "Cadrer le projet", s: "Charte, équipe, SIPOC",
    body: `<p>Un SIPOC construit en atelier décrit le processus en 5 étapes : identifier le risque, le définir avec son plan d'actions, le valider, piloter son évolution, statuer sur son état.</p>
      <p><strong>Livrables :</strong> charte de projet, équipe et RACI, questionnaire sur le fonctionnement de l'équipe, voix du client recueillie par un quiz de retour d'expérience, SIPOC.
      Hors périmètre : la gestion des opportunités.</p>` },
  { tag: "Measure", t: "Cartographier l'existant", s: "VSM et gaspillages",
    body: `<div class="mf-kpis dm-kpis"><div class="mf-kpi"><span>Risques dans l'outil</span><b>538</b></div><div class="mf-kpi ko"><span>Ouverts sans plan d'actions</span><b>19 %</b></div>
      <div class="mf-kpi ko"><span>Attente avant validation</span><b>3 sem.</b></div><div class="mf-kpi"><span>Gaspillages trouvés</span><b>47</b><small>en 10 thèmes</small></div></div>
      <p style="margin-top:10px">Une VSM du processus actuel, puis un classement des gaspillages par type de muda et par impact qualité, coût, délai.
      Exemples : trop de réunions sur les risques, pas de standard ni de check-list pour identifier un risque, pas de créneau défini pour les mettre à jour.</p>` },
  { tag: "Analyze", t: "Remonter aux causes", s: "Ishikawa et 5 pourquoi",
    body: `<p>Un Ishikawa (5M) par thème, puis les 5 pourquoi pour atteindre la cause racine. Les causes fondamentales se concentrent sur la méthode et le milieu :</p>
      <figure style="margin:6px 0">${causesSVG()}</figure>
      <p>Exemples : aucun processus pour les risques communs à plusieurs programmes, mise à jour jamais prioritaire, aucune alerte dans l'outil.</p>` },
  { tag: "Improve", t: "Traiter les causes", s: "20 actions",
    body: `<p>Vingt actions, chacune reliée à une cause fondamentale, avec un pilote, dans un plan de déploiement. La plupart portent sur l'outil de gestion des risques et sur les procédures :
      filtres pour que chaque responsable suive ses risques, alertes sur les plans d'actions, processus pour les risques transverses.</p>` },
  { tag: "Control", t: "Déployer et suivre", s: "Indicateurs et bilan",
    body: `<p>Huit indicateurs suivis : respect de la périodicité des revues de risques, risques sans plan d'actions, actions en retard, satisfaction des responsables…
      Quatre actions sur 21 ont été <strong>rejetées après test</strong> (jugées trop longues ou inutiles).</p>
      <p><strong>Les enseignements :</strong> processus existant, donc DMAIC (et non DMADV) ; projet court, donc un plan d'actions résiduel pour finir le Control ;
      tester avant de déployer ; un atelier avec l'équipe à chaque phase.</p>` },
];

export const module = {
  id: "dmaic-intro",
  sections: [
    {
      id: "pourquoi", title: "Projet simple ou projet complexe ?",
      html: `
        <p class="intro">Le PDCA suffit pour la plupart des problèmes. Quand le problème est critique, qu'il traverse plusieurs services et que ses causes restent inconnues,
        on passe au <strong>DMAIC</strong> : un projet structuré en 5 phases, chacune terminée par une revue.</p>
        <div class="table-wrap table-fit"><table class="data">
          <thead><tr><th></th><th>PDCA</th><th>DMAIC</th></tr></thead>
          <tbody>
            <tr><th>Projet</th><td>Simple</td><td>Complexe, problème critique</td></tr>
            <tr><th>Durée</th><td>1 à 3 mois environ</td><td>6 à 9 mois environ</td></tr>
            <tr><th>Équipe</th><td>Petite, issue d'un même service, facile à réunir</td><td>Élargie, transverse : plusieurs services, sites ou entités</td></tr>
            <tr><th>Moyens</th><td>Peu de ressources ; chef de projet au temps limité</td><td>Ressources importantes</td></tr>
            <tr><th>Enjeux</th><td>Locaux</td><td>Majeurs : fort impact sur l'organisation, rupture attendue par les clients</td></tr>
          </tbody></table></div>
        <div class="callout slate"><p><strong>Et pour créer ?</strong> Le DMAIC améliore un processus qui existe. Pour concevoir un nouveau produit ou processus, on utilise une variante :
        le <strong>DMADV</strong> (Define, Measure, Analyze, Design, Verify).</p></div>
        <div class="lab" data-lab="choix"></div>`,
      mount: (el) => mountClassifier(el.querySelector('[data-lab="choix"]'), {
        title: "PDCA, DMAIC ou DMADV ?", intro: "Quelle démarche pour chaque sujet ?",
        options: [{ v: "p", label: "PDCA" }, { v: "d", label: "DMAIC" }, { v: "v", label: "DMADV" }],
        items: [
          { t: "Les retours clients sur une gamme ont doublé en un an, sur trois sites, sans cause connue", a: "d", why: "Problème critique, transverse, causes inconnues : un projet DMAIC." },
          { t: "Le poste d'emballage manque souvent de cartons", a: "p", why: "Un problème local, qu'une petite équipe règle en quelques semaines." },
          { t: "Réduire de moitié le délai de traitement des dossiers, qui passent par quatre services", a: "d", why: "Plusieurs services, un enjeu fort pour le client : DMAIC." },
          { t: "Les réunions d'équipe du matin commencent souvent en retard", a: "p", why: "Simple et local : un PDCA suffit." },
          { t: "Une dérive coûteuse sur une cote critique, dont personne ne comprend l'origine", a: "d", why: "Il faut des données et une analyse statistique des causes : DMAIC." },
          { t: "Concevoir un service client en ligne qui n'existe pas encore", a: "v", why: "Rien à améliorer : on conçoit. C'est le DMADV." },
          { t: "Créer la ligne de production d'un nouveau produit", a: "v", why: "Un nouveau processus : DMADV." },
        ],
      }),
    },
    {
      id: "phases", title: "5 phases, 5 revues",
      html: `
        <p>Chaque phase répond à une question et produit un <strong>livrable clé</strong>. Elle se termine par une <strong>revue de fin de phase</strong> :
        on valide le travail accompli et on officialise le passage à la phase suivante.</p>
        ${phaseStrip()}
        <div class="lab" data-lab="steps"></div>
        <div class="lab" data-lab="quelle"></div>`,
      mount: (el) => {
        mountStepPath(el.querySelector('[data-lab="steps"]'), { title: "Chaque phase en détail", intro: "Touche une phase : ses 5 étapes clés, leurs outils, les acteurs.", steps: PHASES, first: "Commence par Define." });
        mountClassifier(el.querySelector('[data-lab="quelle"]'), {
          title: "Dans quelle phase ?", intro: "À quelle phase du DMAIC appartient chaque activité ?", options: PHASE_OPTS,
          items: [
            { t: "Rédiger la charte du projet avec le sponsor", a: "D", why: "La charte formalise le projet : Define." },
            { t: "Valider le système de mesure", a: "M", why: "Gage R&R, avant de collecter : Measure." },
            { t: "Établir la situation de référence : KPI, capabilité, niveau sigma", a: "M", why: "Le livrable clé de Measure." },
            { t: "Confirmer les causes racines par des tests statistiques", a: "A", why: "Démontrer les causes : Analyze." },
            { t: "Choisir les causes sur lesquelles agir", a: "A", why: "Dernière étape d'Analyze, avec une matrice décisionnelle." },
            { t: "Tester une solution sur un pilote", a: "I", why: "Prouver le gain avant de déployer : Improve." },
            { t: "Comparer plusieurs solutions avec une matrice de Pugh", a: "I", why: "Rechercher la solution optimale : Improve." },
            { t: "Écrire le plan de contrôle et le plan de réaction", a: "C", why: "Faire durer les gains : Control." },
            { t: "Passer le pilotage du processus au repreneur", a: "C", why: "La transmission clôt le Control." },
          ],
        });
      },
    },
    {
      id: "roles", title: "Qui fait quoi ?",
      html: `
        <p>Un projet DMAIC mobilise cinq rôles. Les définitions du Champion et des Belts viennent de l'ASQ, l'association américaine pour la qualité.</p>
        <div class="grid grid-2">
          <div class="card info"><span class="eyebrow">Sponsor</span><p style="margin:0">Initie le projet, libère les ressources, lève les points bloquants.</p></div>
          <div class="card info"><span class="eyebrow">Champion</span><p style="margin:0">Cadre supérieur qui conduit le déploiement du Lean Six Sigma : traduit la stratégie en plan, choisit les projets, mobilise les ressources.</p></div>
          <div class="card info"><span class="eyebrow">Black Belt · Green Belt</span><p style="margin:0">Le Black Belt mène les projets, forme et coache les équipes. Le Green Belt aide à collecter et analyser les données, ou mène ses propres projets.</p></div>
          <div class="card info"><span class="eyebrow">L'équipe</span><p style="margin:0">Apporte connaissances et compétences ; collecte, analyse, propose.</p></div>
          <div class="card info"><span class="eyebrow">Repreneur</span><p style="margin:0">Participe au travail de l'équipe, puis reprend le processus et contrôle le maintien des gains.</p></div>
        </div>
        <div class="callout"><p><strong>À chaque revue,</strong> le Belt et le sponsor vérifient ensemble que la phase est solide.</p></div>
        <div class="lab" data-lab="roles"></div>`,
      mount: (el) => mountClassifier(el.querySelector('[data-lab="roles"]'), {
        title: "Qui fait quoi ?", intro: "Qui tient chaque rôle ?",
        options: [{ v: "s", label: "Sponsor" }, { v: "ch", label: "Champion" }, { v: "b", label: "Belt" }, { v: "e", label: "Équipe" }, { v: "r", label: "Repreneur" }],
        items: [
          { t: "Initie le projet et libère les ressources", a: "s", why: "C'est le rôle du sponsor." },
          { t: "Porte un regard critique sur les conclusions de l'analyse", a: "s", why: "Le sponsor challenge les causes retenues." },
          { t: "Choisit les projets pour servir la stratégie de l'entreprise", a: "ch", why: "Le Champion traduit la stratégie en projets." },
          { t: "Conduit le déploiement du Lean Six Sigma dans l'entreprise", a: "ch", why: "Le Champion, cadre supérieur." },
          { t: "Mène le projet et guide la recherche des causes", a: "b", why: "Le Belt (Black ou Green) pilote le projet." },
          { t: "Forme et coache les équipes de projet", a: "b", why: "Le Black Belt." },
          { t: "Collecte les données sur le terrain et propose des idées", a: "e", why: "L'équipe apporte sa connaissance du terrain." },
          { t: "Contrôle le maintien des gains et pilote le plan d'actions résiduel", a: "r", why: "Le repreneur prend le relais après le projet." },
        ],
      }),
    },
    {
      id: "pieges", title: "Un piège par phase",
      html: `
        <p>Chaque phase a son piège principal. Le connaître, c'est savoir ce que la revue de fin de phase doit vérifier.</p>
        <div class="lab" data-lab="pit"></div>`,
      mount: (el) => mountPitfalls(el.querySelector('[data-lab="pit"]'), { title: "Cinq pièges, cinq réflexes", intro: "Touche chaque piège pour découvrir le réflexe.", items: PIEGES }),
    },
    {
      id: "revues", title: "Ce que vérifie chaque revue",
      html: `
        <div class="table-wrap ss-wrap"><table class="data"><thead><tr><th>Revue</th><th>On vérifie que…</th></tr></thead><tbody>
          <tr><td><strong>Define</strong></td><td>Le problème est précis et mesurable, sans cause ni solution supposée. La charte est validée (périmètre, objectifs, enjeux). Alignement stratégique, ressources et équipe sont confirmés.</td></tr>
          <tr><td><strong>Measure</strong></td><td>Le système de mesure est validé (Gage R&amp;R). Le plan de collecte a été suivi, sur des données réelles. La base de référence est établie, la cartographie fidèle à la réalité.</td></tr>
          <tr><td><strong>Analyze</strong></td><td>Les causes ont été identifiées avec des méthodes structurées, confirmées par les données (pas seulement « à vue ») et quantifiées. L'équipe est légitime pour agir.</td></tr>
          <tr><td><strong>Improve</strong></td><td>Plusieurs solutions ont été comparées avec une méthode. Le pilote prouve le gain sur les indicateurs de Measure. Le plan est réaliste : risques (AMDEC), ressources, gains estimés.</td></tr>
          <tr><td><strong>Control</strong></td><td>Standard et poka-yoke sont en place, l'équipe est formée. Plan de contrôle (qui, quoi, à quelle fréquence) et plan de réaction existent. Le repreneur a repris la main, les gains sont confirmés, le retour d'expérience est fait.</td></tr>
        </tbody></table></div>
        <div class="lab" data-lab="revue"></div>`,
      mount: (el) => mountClassifier(el.querySelector('[data-lab="revue"]'), {
        title: "La revue peut-elle valider la phase ?", intro: "Pour chaque fin de phase, la revue peut-elle donner son feu vert ?",
        options: [{ v: "ok", label: "Feu vert" }, { v: "ko", label: "À compléter" }],
        items: [
          { t: "Define : le problème est énoncé avec la solution déjà choisie par la direction", a: "ko", why: "Le problème doit être décrit sans cause ni solution supposée." },
          { t: "Define : charte signée, périmètre écrit, équipe et ressources confirmées", a: "ok", why: "Tout ce que la revue de Define attend." },
          { t: "Measure : les données sont collectées, mais personne n'a vérifié le système de mesure", a: "ko", why: "Sans Gage R&R, on ne sait pas si l'on mesure le processus ou l'erreur de mesure." },
          { t: "Measure : mesure validée, base de référence établie sur des données réelles", a: "ok", why: "La situation de départ est fiable." },
          { t: "Analyze : les causes ont été choisies par un vote, sans données", a: "ko", why: "Une cause se confirme par les données." },
          { t: "Improve : la solution a été déployée partout, sans pilote", a: "ko", why: "Le pilote doit prouver le gain avant le déploiement." },
          { t: "Improve : trois solutions comparées ; le pilote prouve le gain sur les indicateurs de Measure", a: "ok", why: "Comparaison, preuve, puis déploiement." },
          { t: "Control : standard en place, plans de contrôle et de réaction écrits, repreneur aux commandes", a: "ok", why: "Les gains peuvent durer sans l'équipe projet." },
          { t: "Control : les gains sont annoncés, mais pas mesurés", a: "ko", why: "Des gains annoncés différents de la réalité : le piège du Control." },
        ],
      }),
    },
    {
      id: "projet", title: "Un projet DMAIC mené",
      html: `
        <p>Un projet de certification Black Belt, phase par phase. Repère ce qui a été fait dans chaque phase, les rôles et les gains visés.</p>
        <div class="lab" data-lab="projet"></div>`,
      mount: (el) => mountStepPath(el.querySelector('[data-lab="projet"]'), { title: "Piloter les risques d'un programme", intro: "Touche chaque étape du projet.", steps: PROJET, first: "Commence par le contexte." }),
    },
    {
      id: "quiz", title: "Teste-toi",
      html: `
        <p class="intro">Six questions au format de l'examen : le nombre de réponses attendues est indiqué, et <strong>1 point seulement si tout est juste</strong>.</p>
        <div class="quiz" data-quiz></div>
        <div class="q-actions" data-quiz-end></div>`,
      mount: (el) => mountModuleQuiz(el, "dmaic-intro", ["dmaic", "dmaic", "dmaic", "dmaic", "dmaic", "dmaic"]),
    },
    {
      id: "retenir", title: "À retenir",
      html: `
        <div class="takeaways">
          <div class="card takeaway"><p><strong>DMAIC pour les projets complexes :</strong> problème critique, transverse, 6 à 9 mois. Le PDCA reste l'outil des problèmes simples ; le DMADV sert à concevoir.</p></div>
          <div class="card takeaway"><p><strong>5 phases, 5 revues.</strong> Define : quel problème ? Measure : où en est-on ? Analyze : pourquoi ? Improve : que changer ? Control : comment tenir ?</p></div>
          <div class="card takeaway"><p><strong>Cinq rôles :</strong> sponsor, Champion, Belt, équipe, repreneur. Belt et sponsor valident ensemble chaque revue.</p></div>
          <div class="card takeaway"><p><strong>Un piège par phase :</strong> mal lancer, mal mesurer, mal diagnostiquer, mal améliorer, mal ancrer.</p></div>
          <div class="card takeaway"><p><strong>Les données tranchent :</strong> une cause se démontre, une solution se teste sur un pilote, un gain se mesure.</p></div>
        </div>`,
    },
  ],
};
