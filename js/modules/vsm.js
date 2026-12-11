// Module « Value Stream Mapping » (Jour 3) : définition, enjeux, construction en 6 étapes, symboles, MIFA, deux cas.
import { vsmIntroSVG, vsmSymbolsHTML, mountVsmMap, TABOURETS, TAB_DOTS, tabouretNotes } from "../labs/cartographier.js";
import { mountStepPath } from "../labs/ameliorer.js";
import { mountClassifier } from "../labs/classify.js";
import { mountModuleQuiz } from "../moduleQuiz.js";

const STEPS = [
  { t: "Récolter les données", s: "Sur le terrain", body: `<p style="margin:0">On va voir le processus là où il se déroule (<em>gemba walk</em>) : on suit le produit, on chronomètre,
    on compte les stocks, on interroge les personnes. Les données viennent du terrain, pas des souvenirs.</p>` },
  { t: "Construire le haut", s: "Client, fournisseur, entreprise", body: `<p style="margin:0">On pose le <strong>client</strong> et sa demande (en haut à droite), le <strong>fournisseur</strong> (en haut à gauche),
    l'entreprise ou l'usine et la planification entre les deux.</p>` },
  { t: "Ajouter les étapes", s: "Avec leurs données", body: `<p style="margin:0">Une boîte (un post-it) par étape, avec sa boîte de données : temps de cycle, disponibilité, nombre d'opérateurs…
    On laisse de la place dessous pour la suite.</p>` },
  { t: "Tracer les flux", s: "Informations et matières", body: `<p style="margin:0">Les <strong>flux d'informations</strong> (commandes, prévisions, bons) en pointillés, les <strong>flux de matières</strong>
    (livraisons, flux poussés) en traits pleins. On ajoute les stocks et la frise des temps.</p>` },
  { t: "Identifier VA, NVA, NVNE", s: "Qualifier chaque étape", body: `<p style="margin:0">Chaque étape et chaque stock reçoit sa pastille : <strong>vert</strong> pour la valeur ajoutée,
    <strong>orange</strong> pour la non-valeur ajoutée nécessaire, <strong>rouge</strong> pour la non-valeur ajoutée.</p>` },
  { t: "Vérifier et valider", s: "Avec l'équipe", body: `<p style="margin:0">On prend du recul et on valide ensemble <strong>l'état actuel</strong>. Ce n'est qu'ensuite qu'on cherche les améliorations
    et qu'on dessine l'état futur.</p>` },
];

const PRACTICES = [
  ["Pas à pas", "Rester méthodique, ne pas s'éparpiller."],
  ["À partir de la fin", "Démarrer par le client et ses besoins : on change de point de vue."],
  ["Stop aux idées !", "Pas d'amélioration avant d'avoir cartographié tout l'existant : on y réfléchira ensuite."],
  ["Des données, pas des à-peu-près", "S'appuyer sur les données récoltées et sur l'expérience des personnes."],
  ["Des post-it", "Rester flexible : on réorganise le processus si besoin."],
  ["Les symboles", "Un langage commun, lisible par toute l'équipe."],
];

export const module = {
  id: "vsm",
  sections: [
    {
      id: "definition", title: "Se mettre à la place du produit",
      html: `
        <p class="intro">Suivre un produit depuis l'arrivée de sa matière jusqu'à la livraison au client : où travaille-t-on vraiment sur lui, et où attend-il ?
        La <strong>Value Stream Mapping</strong> (cartographie de la chaîne de valeur) répond à cette question, sur une seule carte.</p>
        <div class="grid grid-2" style="align-items:center">
          <div>
            <div class="card"><span class="eyebrow">Définition</span><p style="margin:0">Une démarche pour <strong>optimiser les flux de valeur</strong> à partir d'une cartographie :
            le processus actuel, ses activités, les <strong>flux de matières et d'informations</strong>, les données du client et du fournisseur.
            De l'approvisionnement à la livraison.</p></div>
            <div class="card info" style="margin-top:12px"><span class="eyebrow">Comment la réaliser ?</span><p style="margin:0"><strong>En groupe de travail</strong>, dans une salle dédiée,
            avec les personnes concernées. On pilote sa réalisation avec le <strong>management visuel</strong> : la carte est au mur.</p></div>
          </div>
          ${vsmIntroSVG()}
        </div>
        <div class="callout"><p><strong>La VSM est un outil de pilotage</strong> : elle relie les étapes entre elles, là où un outil de poste (5S, SMED) n'en regarde qu'une.</p></div>`,
    },
    {
      id: "enjeux", title: "Les enjeux de la VSM",
      html: `
        <p>La VSM s'appuie sur les <a href="#/module/origines">5 principes du Lean</a> : spécifier la valeur, <strong>identifier le flux de valeur</strong>, favoriser l'écoulement, tirer les flux, viser la perfection.</p>
        <div class="grid grid-2">
          <div class="card"><span class="eyebrow">1 · Se concentrer sur la valeur</span><p style="margin:0">Partir de la valeur attendue par le client : distinguer valeur ajoutée et non-valeur ajoutée.</p></div>
          <div class="card"><span class="eyebrow">2 · Éliminer les gaspillages</span><p style="margin:0">De manière cohérente, sur <strong>tout</strong> le flux, et pas étape par étape.</p></div>
          <div class="card"><span class="eyebrow">3 · Réduire les variabilités, puis le lead time</span><p style="margin:0">Le lead time : le temps entre le début et la fin du processus, celui que vit le client.</p></div>
          <div class="card"><span class="eyebrow">4 · Impliquer tous les acteurs</span><p style="margin:0">Sur le terrain, avec un mode de management adapté.</p></div>
        </div>`,
    },
    {
      id: "construire", title: "Construire la VSM en 6 étapes",
      html: `
        <div class="lab" data-lab="steps"></div>
        <h3>Six bonnes pratiques</h3>
        <div class="grid grid-3">${PRACTICES.map(([t, d], i) => `<div class="card info"><span class="eyebrow">${i + 1} · ${t}</span><p style="margin:0">${d}</p></div>`).join("")}</div>
        <div class="lab" data-lab="practice"></div>`,
      mount: (el) => {
        mountStepPath(el.querySelector('[data-lab="steps"]'), {
          title: "La construction, étape par étape", intro: "Touche chaque étape pour le détail.", steps: STEPS,
          loop: "Puis : mesurer (lead time, PCE, takt) et dessiner l'état futur",
        });
        mountClassifier(el.querySelector('[data-lab="practice"]'), {
          title: "Bonne pratique ou piège ?",
          options: [{ v: "ok", label: "Bonne pratique", color: "var(--va)" }, { v: "ko", label: "Piège", color: "var(--waste)" }],
          items: [
            { t: "Commencer la carte par la réception des matières premières", a: "ko", why: "On démarre par la fin : le client et sa demande." },
            { t: "Débattre des solutions dès qu'un problème apparaît sur la carte", a: "ko", why: "Stop aux idées : on cartographie d'abord tout l'existant." },
            { t: "Chronométrer les étapes et compter les stocks sur le terrain", a: "ok", why: "Des données, pas des à-peu-près." },
            { t: "Estimer les temps de mémoire, en salle de réunion", a: "ko", why: "Les souvenirs sont souvent loin de la réalité : on va voir." },
            { t: "Noter chaque étape sur un post-it", a: "ok", why: "On peut réorganiser la carte sans tout redessiner." },
            { t: "Dessiner la carte seul, puis la présenter à l'équipe", a: "ko", why: "La VSM se construit en groupe, avec les personnes concernées." },
            { t: "Valider l'état actuel avec l'équipe avant de dessiner l'état futur", a: "ok", why: "C'est la dernière des 6 étapes de construction." },
          ],
        });
      },
    },
    {
      id: "symboles", title: "Les symboles et la lecture d'une carte",
      html: `
        <p>Les symboles rendent la carte <strong>lisible par tous</strong>. La liste n'est pas exhaustive, et inutile de tout retenir : voici les plus courants.</p>
        ${vsmSymbolsHTML()}
        <div class="lab" data-lab="map"></div>
        <div class="callout slate"><p><strong>Lire une carte :</strong> en haut, le client, le fournisseur et la planification ; au milieu, les étapes et leurs données ;
        en bas, la frise des temps. Sur une vraie carte, il n'est pas rare de lire des <strong>semaines</strong> de lead time pour quelques <strong>minutes</strong> de valeur ajoutée.</p></div>`,
      mount: (el) => mountVsmMap(el.querySelector('[data-lab="map"]'), {
        title: "Un atelier de tabourets (exemple fictif)", intro: "Touche le client, une étape, un stock, une flèche ou la frise.",
        data: TABOURETS, notes: tabouretNotes, dots: TAB_DOTS,
      }),
    },
    {
      id: "valeur", title: "Qualifier chaque étape",
      html: `
        <div class="grid grid-3">
          <div class="card" style="border-top:6px solid var(--va)"><span class="chip va">VA · pastille verte</span><p style="margin:12px 0 0">Ce pour quoi le client est prêt à payer :
          une transformation qui répond directement à ses attentes.</p></div>
          <div class="card" style="border-top:6px solid var(--amber)"><span class="chip amber">NVNE · pastille orange</span><p style="margin:12px 0 0">Aucun gain pour le client, mais nécessaire
          à l'entreprise ou obligatoire (lois, normes, règlements). À alléger.</p></div>
          <div class="card" style="border-top:6px solid var(--waste)"><span class="chip waste">NVA · pastille rouge</span><p style="margin:12px 0 0">Aucun gain pour le client, et des frais en plus :
          les gaspillages, à éliminer en priorité.</p></div>
        </div>
        <div class="card info" style="margin-top:16px"><span class="eyebrow">Une étape semble nécessaire ? Deux questions</span><ul style="margin:0">
          <li>Si on supprime la tâche, l'entreprise peut-elle continuer à livrer ?</li>
          <li>N'existe-t-il pas un autre moyen d'opérer ?</li></ul></div>
        <p>Sur une VSM, <strong>les stocks reçoivent toujours une pastille rouge</strong> : le produit attend. Pour reconnaître les gaspillages dans les étapes,
        on s'aide des <a href="#/module/flux-gaspillages">8 muda (TIMWOODS)</a>.</p>`,
    },
    {
      id: "mifa", title: "Le MIFA, ancêtre de la VSM",
      html: `
        <p class="intro">Le <strong>MIFA</strong> (Material and Information Flow Analysis) est l'outil Lean créé par Toyota dont est issue la VSM.
        Il convient bien aux processus administratifs : les <strong>services en lignes</strong>, le déroulé des <strong>tâches et des transmissions en colonnes</strong>.</p>
        <div class="mifa-cards">
          <div class="mifa-card t"><span>Tâche</span><b>Un verbe à l'infinitif</b><small>Qui la réalise · Durée moyenne</small></div>
          <div class="mifa-card tr"><span>Transmission</span><b>Émetteur → destinataire</b><small>Nature (information, matière) · Quand</small></div>
          <div class="mifa-card pb"><span>Problème</span><b>Ce que les personnes ont eu à gérer</b><small>À collecter avant ou pendant l'atelier</small></div>
          <div class="mifa-card nva"><span>Non-valeur ajoutée</span><b>Souvent à définir par l'animateur</b><small>Gommettes VA, NVA, NVNE sur les cartes</small></div>
          <div class="mifa-card bp"><span>Bonne pratique</span><b>Ce qui marche, mais n'est pas partagé</b><small>Souvent jugé « normal » par celui qui le fait</small></div>
        </div>
        <div class="grid grid-2">
          <div class="card info"><span class="eyebrow">La carte « Tâche »</span><p style="margin:0">Un verbe à l'infinitif, le plus détaillé possible (« Transmettre le bon de livraison ») ;
          qui la réalise (une personne, un groupe, un service) ; sa durée, collectée en amont puis confirmée sur place.</p></div>
          <div class="card info"><span class="eyebrow">La carte « Transmission »</span><p style="margin:0">Chaque tâche est suivie d'une transmission d'information, d'un transfert de matière, ou des deux :
          qui émet, qui reçoit, quoi, et à quel moment.</p></div>
        </div>
        <div class="lab" data-lab="mifa"></div>`,
      mount: (el) => mountClassifier(el.querySelector('[data-lab="mifa"]'), {
        title: "Quelle carte MIFA ?",
        intro: "Un atelier MIFA sur l'équipement d'un nouvel arrivant : quelle carte remplit-on pour chaque élément ?",
        options: [{ v: "t", label: "Tâche" }, { v: "tr", label: "Transmission" }, { v: "pb", label: "Problème" }, { v: "bp", label: "Bonne pratique" }],
        items: [
          { t: "Rédiger la demande de matériel · le manager · 10 min", a: "t", why: "Un verbe à l'infinitif, qui, combien de temps." },
          { t: "Demande de matériel · du manager vers les achats · dès que l'arrivée est confirmée", a: "tr", why: "Émetteur, destinataire, nature, quand." },
          { t: "Configurer le poste informatique · le support · 1 h", a: "t", why: "Une action réalisée par quelqu'un, avec sa durée." },
          { t: "Le colis attend à l'accueil : personne ne prévient le support", a: "pb", why: "Un problème vécu, à noter avec ses circonstances." },
          { t: "Le support garde d'avance trois postes standard configurés", a: "bp", why: "Une pratique utile, que les autres sites ne connaissent pas." },
          { t: "Bon de livraison · du transporteur vers l'accueil · au dépôt du colis", a: "tr", why: "Un document transmis d'un acteur à un autre." },
        ],
      }),
    },
    {
      id: "cas", title: "Deux cas réels, deux leçons",
      html: `
        <div class="grid grid-2">
          <div class="card"><span class="eyebrow">Une zone de finition de livres photo</span>
            <p style="margin:0 0 8px">Pas de flux continu, beaucoup de manipulations et d'en-cours. Deux jours de VSM, six chantiers (ordre des lots, postes, contrôle qualité, implantation).</p>
            <ul style="margin:0"><li>Lead time : <strong>10 h → 3 h</strong>, objectif atteint.</li><li>Productivité : 20 → 23,6 livres par heure (objectif 25).</li>
            <li>Réclamations clients : stables, objectif manqué.</li></ul>
            <p class="muted" style="margin:8px 0 0"><strong>La leçon :</strong> en supprimant des étapes pour réduire les manipulations, on a aussi supprimé des contrôles
            non standardisés qui détectaient des défauts. Un contrôle utile se standardise avant de déplacer quoi que ce soit.</p></div>
          <div class="card"><span class="eyebrow">L'entrée d'un actif dans un parc industriel</span>
            <p style="margin:0 0 8px">Un chantier MIFA d'une journée : le processus réel le matin, le processus cible l'après-midi, le plan d'action en fin de journée.
            57 cartes avant, 40 après : les problèmes et les tâches sans valeur disparaissent.</p>
            <p class="muted" style="margin:0"><strong>La leçon :</strong> le processus a été écrit et diffusé, mais sans formation ni mesure. Un audit a montré qu'il n'était pas appliqué.
            Une vérification du respect du standard (entretiens au poste) a rendu visibles les écarts : <strong>un processus écrit ne suffit pas</strong>, il faut former, accompagner, vérifier.</p></div>
        </div>`,
    },
    {
      id: "quiz", title: "Teste-toi",
      html: `
        <p class="intro">Six questions au format de l'examen : le nombre de réponses attendues est indiqué, et <strong>1 point seulement si tout est juste</strong>.</p>
        <div class="quiz" data-quiz></div>
        <div class="q-actions" data-quiz-end></div>`,
      mount: (el) => mountModuleQuiz(el, "vsm", ["vsm", "vsm", "vsm", "vsm"]),
    },
    {
      id: "retenir", title: "À retenir",
      html: `
        <div class="takeaways">
          <div class="card takeaway"><p><strong>Se mettre à la place du produit.</strong> La VSM cartographie la chaîne de valeur, de l'approvisionnement à la livraison, flux de matières et d'informations.</p></div>
          <div class="card takeaway"><p><strong>En groupe, sur le terrain.</strong> Six étapes : récolter, construire le haut, ajouter les étapes, tracer les flux, qualifier, valider.</p></div>
          <div class="card takeaway"><p><strong>Pas à pas, sans idées trop tôt.</strong> On démarre par le client, on s'appuie sur des données, on garde les améliorations pour après.</p></div>
          <div class="card takeaway"><p><strong>Des pastilles.</strong> Vert VA, orange NVNE, rouge NVA : les stocks sont toujours rouges.</p></div>
          <div class="card takeaway"><p><strong>Le MIFA</strong>, ancêtre de la VSM : des cartes tâche, transmission, problème, NVA et bonne pratique.</p></div>
        </div>`,
    },
  ],
};
