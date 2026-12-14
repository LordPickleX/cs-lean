// Module « Posture du manager L6S » (Jour 6) : équipe performante, freins, posture par étape et 10 comportements.
import { progressSVG, mountFreins, mountSituations, mountEngagement } from "../labs/dmaic.js";
import { mountStepPath } from "../labs/ameliorer.js";
import { mountClassifier } from "../labs/classify.js";
import { mountModuleQuiz } from "../moduleQuiz.js";

// Les 10 comportements (formulations reprises et reformulées). s : libellé court ; h : comment le tenir en projet.
const B = [
  { s: "Chercher comment", t: "Plutôt que d'expliquer pourquoi on ne peut pas, chercher comment on peut.", h: "quand une idée bloque, demander « qu'est-ce qui la rendrait possible ? » avant de dire non." },
  { s: "Partir des faits", t: "Partir des faits observés et mesurés sur le terrain.", h: "aller voir, et chiffrer avant de conclure." },
  { s: "Résultats concrets", t: "Viser des résultats concrets plutôt que des idées brillantes sans suite.", h: "donner à chaque idée un indicateur, un responsable et une date." },
  { s: "Pas de perfection", t: "Ne pas attendre la perfection : avancer dès qu'une part importante de l'objectif est atteignable.", h: "lancer le pilote dès que les données suffisent, puis ajuster." },
  { s: "Intérêt général", t: "Écarter toute solution contraire à l'intérêt général.", h: "vérifier l'effet de chaque solution sur tout le flux, pas seulement sur son service." },
  { s: "Confiance au collectif", t: "Faire confiance au collectif : dix bonnes idées valent mieux que l'inspiration d'un seul.", h: "faire parler chacun avant de donner son propre avis." },
  { s: "Bien faire du 1er coup", t: "Bien faire dès la première fois et corriger tout de suite chaque erreur.", h: "traiter un écart dès qu'il apparaît, sans le reporter." },
  { s: "Cinq pourquoi", t: "Avant d'agir, se demander cinq fois « pourquoi ? ».", h: "remonter à la cause racine avant de choisir une action." },
  { s: "Difficultés = progrès", t: "Voir dans les difficultés et les contraintes des occasions de progresser.", h: "accueillir chaque problème remonté comme une piste d'amélioration." },
  { s: "Progrès permanent", t: "Améliorer en permanence : le progrès n'a pas de limite.", h: "à chaque revue, noter la prochaine amélioration possible." },
];

const ATTITUDES = ["Il va sur le terrain pour voir les faits réels.", "Il se place en coach et en accompagnateur.", "Il gère son temps selon les priorités de ses clients.",
  "Il met en place des systèmes qui tournent sans lui.", "Il travaille à la fois sur le court et le moyen terme.", "Il est authentique : il se connaît et connaît ses collaborateurs.",
  "Il sait que sa valeur ajoutée est d'animer son équipe au quotidien.", "Il fournit un effort managérial rythmé, dans la durée."];

const FREINS = [
  { t: "Manque de temps", q: ["Je n'ai déjà pas le temps de faire ce que j'ai à faire.", "C'est toujours plus, avec toujours moins de temps."],
    o: [{ t: "Ton temps compte. Regardons ensemble où il part aujourd'hui : attentes, reprises, tâches inutiles. On commence petit, un quart d'heure par semaine, sur ton temps de travail.", ok: true, why: "Elle reconnaît la contrainte, part des faits et libère du temps avant d'en demander." },
      { t: "Tout le monde manque de temps : il faudra t'organiser.", why: "Elle balaie l'objection et laisse le collaborateur seul face à sa charge." },
      { t: "Le Lean Six Sigma fait gagner du temps partout, tu verras.", why: "Une promesse générale, pas un fait : rien ne la relie à sa situation." }],
    p: [["Chiffrer le temps perdu", "Measure montre où part le temps : attentes, reprises, tâches sans valeur."], ["Libérer avant d'ajouter", "La démarche retire des tâches, elle n'en empile pas."],
      ["Commencer petit", "Un gain rapide, visible, fait ensemble."], ["Des créneaux courts", "Des rendez-vous brefs et réguliers, sur le temps de travail."]] },
  { t: "Réticence au changement", q: ["On travaille déjà bien, pourquoi faire autrement ?", "On n'arrête jamais de changer, c'est fatigant.", "Encore une méthode inventée par le siège."],
    o: [{ t: "L'équipe travaille bien, et on part de ce qui marche. Regardons ce que le client attend et où il reste un écart : les solutions, c'est vous qui les construirez.", ok: true, why: "Elle valorise l'existant, part de l'écart avec le client et associe l'équipe." },
      { t: "La direction a décidé, on n'a pas le choix.", why: "Imposer confirme le sentiment de subir : la résistance grandit." },
      { t: "Si on ne change pas, la concurrence nous dépassera.", why: "Une menace abstraite, sans fait du terrain : elle inquiète sans convaincre." }],
    p: [["Partir de faits", "Montrer l'écart entre la performance actuelle et l'attente du client (VOC, CTQ)."], ["Valoriser l'existant", "Reconnaître ce qui fonctionne, puis chercher ce qui peut progresser."],
      ["Associer dès Define", "L'idée vient du terrain : l'équipe construit, elle ne subit pas."], ["Regarder devant", "Un client satisfait aujourd'hui compare demain."]] },
  { t: "Caractère abstrait", q: ["C'est bien beau, mais beaucoup trop conceptuel pour moi."],
    o: [{ t: "Laissons la théorie : prenons une situation que tu vis, une attente ou une reprise. On la dessine au mur avec des post-it et on regarde ce qui se passe vraiment.", ok: true, why: "Elle part d'un cas concret de l'équipe et le rend visible." },
      { t: "Je t'envoie le support de formation : tout y est expliqué.", why: "Encore de la théorie, pour quelqu'un qui la trouve trop abstraite." },
      { t: "Ce n'est pas compliqué : il suffit de suivre les cinq phases.", why: "Elle minimise la difficulté et reste dans l'abstrait." }],
    p: [["Prendre un cas concret", "Une attente, une reprise : un sujet de l'équipe."], ["Rendre visible", "Cartographie au mur, SIPOC, post-it : des outils que l'on voit et que l'on manipule."],
      ["Faire pratiquer", "Comme la fresque ou l'atelier catapulte : on apprend en faisant."], ["Partir de leur réalité", "Les besoins du terrain, jamais un exemple d'ailleurs."]] },
  { t: "Peur de la baisse des effectifs", q: ["On va me retirer des gars, pas vrai ?", "L'idée, c'est forcément de réduire les effectifs."],
    o: [{ t: "Je comprends l'inquiétude. Les décisions d'effectifs ne m'appartiennent pas : je demande au sponsor de se positionner dès la charte. L'objectif du projet, c'est de mieux répartir la charge et d'améliorer le service.", ok: true, why: "Elle écoute la peur, renvoie la décision à qui la porte et dit l'objectif réel." },
      { t: "Je te garantis que personne ne perdra son poste.", why: "Elle promet ce que le manager ne maîtrise pas : la confiance tombe au premier départ." },
      { t: "Ce n'est pas le sujet : concentrons-nous sur le projet.", why: "Nier la peur ne la fait pas disparaître." }],
    p: [["Écouter la peur", "Ne pas la minimiser, ne pas promettre ce que l'on ne maîtrise pas."], ["Clarifier avec le sponsor", "Les décisions d'effectifs relèvent du management : il se prononce dès la charte."],
      ["Dire l'objectif", "Mieux répartir la charge, la qualité de vie au travail et la qualité du service."], ["Montrer le résultat", "Des collègues qui consacrent leur temps à des tâches plus utiles."]] },
  { t: "Crainte de travail supplémentaire", q: ["Encore un truc en plus sur les épaules du terrain.", "On communique déjà naturellement : pourquoi tout formaliser ?"],
    o: [{ t: "Si on ajoute quelque chose, on retire aussi : qu'est-ce qui peut être simplifié ou supprimé ? Définissons ensemble l'effort et le gain, avec un standard court que tu conçois toi-même.", ok: true, why: "Elle équilibre l'effort et le gain, et associe l'opérateur au standard." },
      { t: "S'impliquer dans l'amélioration fait partie du travail de chacun.", why: "Un rappel au devoir, qui confirme la crainte d'en faire plus." },
      { t: "Ce ne sera pas long : juste quelques documents à remplir.", why: "Formaliser pour formaliser : exactement ce que le collaborateur redoute." }],
    p: [["Montrer ce qui s'arrête", "Dire ce qui sera simplifié ou supprimé en contrepartie."], ["Chiffrer l'effort et le gain", "Les définir avec l'équipe."],
      ["Formaliser le minimum", "Un standard court, visuel, utile à celui qui s'en sert."], ["Associer les opérateurs", "Ils conçoivent le standard : ils l'utiliseront."]] },
  { t: "Pas de perception de l'intérêt", q: ["Sur mon site, je ne vois pas trop l'intérêt.", "Le client est content, pourquoi se compliquer la vie ?", "Seule la performance vous intéresse."],
    o: [{ t: "Quels sont les irritants de ton quotidien ? Regardons avec des données de chez nous si l'écart existe. Si oui, on teste sur un petit périmètre, puis on décide ensemble.", ok: true, why: "Elle parle de son quotidien, s'appuie sur les données du site et propose un test réversible." },
      { t: "Sur un autre site, ils ont gagné 30 % de productivité.", why: "Un exemple d'ailleurs, et un argument de performance seule : il confirme la critique." },
      { t: "Le client est content aujourd'hui, mais ça ne durera pas.", why: "Une affirmation vague, sans donnée." }],
    p: [["Adapter l'argument", "Au technicien : moins d'irritants ; au responsable : coût, délai, qualité ; au client : le service."], ["Montrer l'écart", "Avec les données du site, pas avec des exemples d'ailleurs."],
      ["Parler qualité de vie", "Moins de stress, une meilleure organisation, des bonnes pratiques reconnues."], ["Tester petit", "Un pilote sur un périmètre réduit, puis on décide."]] },
  { t: "Manque de méthode", q: ["Franchement, je ne sais pas par où commencer.", "Je ne me sens pas prêt à faire ça."],
    o: [{ t: "Tu n'as pas à tout savoir : le DMAIC donne un chemin en cinq phases. On commence par un seul problème bien délimité, avec un Belt à tes côtés, et tu seras formé juste avant d'en avoir besoin.", ok: true, why: "Elle donne un chemin, un premier pas et un accompagnement." },
      { t: "Inscris-toi à la formation complète, puis tu lanceras ton projet.", why: "Une formation loin de l'usage repousse le démarrage, et s'oublie." },
      { t: "Lance-toi, tu apprendras sur le tas.", why: "Elle laisse le collaborateur seul, sans chemin." }],
    p: [["Donner le chemin", "Le DMAIC : cinq phases, des étapes, des outils, des revues."], ["Prioriser", "Un problème, un périmètre, une première étape."],
      ["Avancer à petits pas", "Avec un Belt ou un référent qui accompagne."], ["Former au bon moment", "Au plus près de l'usage, juste avant d'en avoir besoin."]] },
  { t: "Peur du flicage", q: ["Voilà une bonne manière de nous surveiller.", "Je n'ai pas envie d'être suivi à la trace."],
    o: [{ t: "J'observe le processus, pas les personnes. Le but est de trouver les irritants et de construire les solutions ensemble. Je vous restitue d'abord, et je te dis ce que je ferai, et ne ferai pas, des observations.", ok: true, why: "Elle explique la finalité, protège les personnes et s'engage sur l'usage des observations." },
      { t: "Si tu travailles bien, tu n'as rien à craindre.", why: "Elle confirme qu'on observe les personnes : la peur grandit." },
      { t: "Les observations resteront entre la direction et moi.", why: "L'opacité nourrit la méfiance : on restitue d'abord à l'équipe." }],
    p: [["Dire à quoi sert l'observation", "Trouver les irritants du quotidien et construire les solutions ensemble."], ["Observer le processus", "Pas la personne : restituer d'abord à l'équipe, anonymat si besoin."],
      ["Valoriser", "Mettre en avant les bonnes pratiques observées pour les généraliser."], ["S'engager", "Dire ce que l'on fera, et ne fera pas, des observations."]] },
];

const ul = (a) => `<ul style="margin:4px 0 8px">${a.map((x) => `<li>${x}</li>`).join("")}</ul>`;
const ETAPES = [
  ["Define", "En amont de la démarche", "Clarté et assertivité",
    ["Communiquer au lancement : donner envie, rassembler plutôt que diviser.", "Montrer l'exemple : on suit celui qui s'implique.", "Anticiper les objections : se faire l'avocat du diable.", "Assumer son rôle de leader : savoir dire oui ou non."],
    ["Une position claire et comprise de tous.", "Un travail mené en transparence, avec des décisions collectives.", "Ne pas se poser en suiveur ou en spectateur."], [1, 6]],
  ["Define", "Observation du terrain", "Explication, transparence, ciblage (Define · Measure)",
    ["Expliquer à quoi sert l'observation, sans insister sur l'économique.", "Parler d'irritants du quotidien plutôt que de VA et de NVA.", "Mettre l'accent sur les bonnes pratiques, pas sur les personnes."],
    ["Pas de « flicage » : un état des lieux factuel, anonyme si besoin.", "Restituer sans langue de bois, le positif comme le négatif.", "Cibler les irritants des collaborateurs, puis ceux des clients ; observer un échantillon représentatif."], [2, 9]],
  ["Measure", "Collecte des données", "Collecte et analyse menées ensemble",
    ["Intégrer des données de qualité de vie au travail.", "Élargir aux échanges avec clients, fournisseurs et hiérarchie.", "Ouvrir la collecte au plus grand nombre."],
    ["Rappeler les règles : pas de flicage, anonymat.", "Transmettre toutes les données à celui qui analyse.", "Pas de communication hâtive : finir l'étude avant d'annoncer des pistes."], [2, 6]],
  ["Analyze", "Analyse", "Se concentrer sur le positif",
    ["Être exigeant, factuel, bienveillant et constructif.", "Écouter les idées et les valoriser, sans filtre : le groupe décide.", "Faire preuve d'humilité et de recul."],
    ["Accepter les observations sans les interpréter.", "Briefer les équipes si l'analyse est partagée.", "Valoriser ce qui est bien fait : clients, fournisseurs, équipe."], [8, 6]],
  ["Improve", "Amélioration", "Cohérence, pas d'incertitude",
    ["Ne rien imposer : faire confiance à la décision collective.", "Mettre les collaborateurs au centre, partir d'eux.", "Faire émerger leurs solutions, tournées vers les causes identifiées."],
    ["Expliquer les pistes non retenues et les voies sans issue.", "Rester cohérent : ne pas laisser de place à l'incertitude.", "Maintenir l'échange et l'écoute."], [5, 3]],
  ["Improve", "Plan d'actions", "Maintenir l'énergie (Improve · Control)",
    ["Faire rédiger le plan de progrès par l'équipe, à partir des idées échangées.", "Prioriser : importance des actions et gains rapides (quick wins).", "Valoriser les quick wins et les constats en interne."],
    ["Suivre et adapter le plan : des points réguliers avec l'équipe.", "S'assurer que l'équipe s'approprie le plan.", "Détecter l'essoufflement et les signaux faibles."], [4, 7]],
  ["Control", "Évaluation des résultats à 3 mois", "Faire le bilan, rebondir",
    ["Mesurer l'ancrage et la performance après quelques mois.", "Rebondir selon les résultats : lancer ou relancer des actions.", "Communiquer encore, surtout sur les succès."],
    ["L'amélioration est continue : le plan d'actions évoluera.", "Mesures d'efficacité et audits périodiques.", "Tenir compte de la qualité de vie au travail."], [9, 10]],
].map(([tag, t, s, post, vig, beh]) => ({
  tag, t, s,
  body: `<p style="margin:0"><span class="eyebrow">Postures</span></p>${ul(post)}<p style="margin:0"><span class="eyebrow">Points de vigilance</span></p>${ul(vig)}
    <div class="ss-chips">${beh.map((n) => `<span class="ss-chip" style="font-family:var(--font-body)">n°${n} · ${B[n - 1].s}</span>`).join("")}</div>`,
}));

const SITS = [
  { t: "L'équipe veut attendre des données parfaites avant de lancer le pilote.", a: [4], m: "Il lance le pilote avec des données suffisantes, puis ajuste." },
  { t: "En réunion, on débat des causes du retard sans être allé voir l'atelier.", a: [2, 8], m: "Il suspend le débat : on va observer et mesurer, puis on reprend." },
  { t: "Un opérateur : « On a toujours fait comme ça, ça ne marchera pas. »", a: [1, 9], m: "Il demande ce qui rendrait la solution possible, et part de là." },
  { t: "Le sponsor propose sa solution avant l'analyse ; l'équipe n'ose pas la discuter.", a: [6, 8], m: "Il revient aux causes et traite l'idée comme une hypothèse à tester." },
  { t: "Une solution fait gagner du temps à ton service, mais en fait perdre au service suivant.", a: [5], m: "Il regarde le flux de bout en bout et arbitre avec le sponsor." },
  { t: "Un défaut apparaît sur le pilote : on le note « pour plus tard ».", a: [7], m: "Il le traite maintenant, cherche sa cause et standardise." },
  { t: "Le projet a atteint son objectif : l'équipe considère le sujet comme clos.", a: [10], m: "Il fête le résultat, puis cherche avec l'équipe le prochain écart à réduire." },
  { t: "Une idée brillante est applaudie en comité, mais personne ne prévoit de la tester.", a: [3], m: "Il la ramène à un résultat concret : un pilote, un indicateur, une date." },
];

export const module = {
  id: "posture",
  sections: [
    {
      id: "outils", title: "Les outils ne suffisent pas",
      html: `
        <p class="intro">Les outils du Lean et du Six Sigma sont indispensables pour mener un projet d'amélioration. Mais c'est l'humain qui fait la différence :
        une <strong>équipe performante</strong> est un facteur clé de réussite, et le chef de projet ne peut pas négliger cet aspect.</p>
        <div class="grid grid-2">
          <figure class="card"><span class="eyebrow">Sans management Lean</span>${progressSVG(false)}
            <figcaption class="muted" style="font-size:.88rem">Les projets font progresser, puis faute d'implication, de temps et de méthode, les gains retombent.</figcaption></figure>
          <figure class="card"><span class="eyebrow">Avec management Lean</span>${progressSVG(true)}
            <figcaption class="muted" style="font-size:.88rem">Chaque projet accélère, les actions de pérennisation tiennent le gain, et l'équipe détecte la suite.</figcaption></figure>
        </div>
        <p class="muted" style="font-size:.85rem">Courbes schématiques, sans données. Les points sous l'axe marquent les projets.</p>
        <h3>Huit attitudes du manager Lean</h3>
        <ol class="dm-list">${ATTITUDES.map((a) => `<li>${a}</li>`).join("")}</ol>`,
    },
    {
      id: "comportements", title: "Les 10 comportements",
      html: `
        <p>Une carte de dix comportements, valables pour tous, sert de fil rouge au manager L6S. Elle aide à se situer, en équipe, à chaque phase du DMAIC.</p>
        <div class="dm-behav">${B.map((b, i) => `<div class="card info"><span class="dm-n">${i + 1}</span><div><strong>${b.s}</strong><small>${b.t}</small></div></div>`).join("")}</div>`,
    },
    {
      id: "freins", title: "Levez les freins",
      html: `
        <p>Lancer un projet fait naître des objections. Derrière chaque phrase, il y a une peur. Le manager L6S <strong>écoute la peur</strong>, puis répond avec
        <strong>un fait ou une question</strong>, en 30 secondes, pas avec un discours.</p>
        <div class="lab" data-lab="freins"></div>`,
      mount: (el) => mountFreins(el.querySelector('[data-lab="freins"]'), FREINS),
    },
    {
      id: "etapes", title: "Une posture par étape",
      html: `
        <p>Conseils et pièges changent au fil du projet : le manager adapte sa posture à chaque étape, de l'amont de la démarche à l'évaluation des résultats.</p>
        <div class="lab" data-lab="etapes"></div>
        <div class="lab" data-lab="tri"></div>`,
      mount: (el) => {
        mountStepPath(el.querySelector('[data-lab="etapes"]'), { title: "Sept étapes, sept postures", intro: "Touche une étape : postures, points de vigilance et comportements de la carte.", steps: ETAPES });
        mountClassifier(el.querySelector('[data-lab="tri"]'), {
          title: "Bonne posture ou piège ?", intro: "Ce que fait le manager pendant le projet :",
          options: [{ v: "ok", label: "Bonne posture" }, { v: "ko", label: "Piège" }],
          items: [
            { t: "Annoncer des pistes avant d'avoir fini l'étude, pour rassurer", a: "ko", why: "Pas de communication hâtive : on finit l'étude d'abord." },
            { t: "Restituer les observations sans langue de bois, le positif comme le négatif", a: "ok", why: "La transparence construit la confiance." },
            { t: "Rester en retrait au lancement, pour laisser l'équipe s'exprimer", a: "ko", why: "Le manager ne se pose ni en suiveur ni en spectateur : il montre l'exemple." },
            { t: "Observer chaque personne pour évaluer sa performance", a: "ko", why: "On observe le processus, pas les personnes." },
            { t: "Expliquer pourquoi certaines pistes n'ont pas été retenues", a: "ok", why: "Rester cohérent : ne laisser aucune place à l'incertitude." },
            { t: "Choisir soi-même la solution pour gagner du temps", a: "ko", why: "Ne rien imposer : les solutions viennent du collectif." },
            { t: "Faire rédiger le plan d'actions par l'équipe", a: "ok", why: "Une équipe qui écrit son plan se l'approprie." },
            { t: "Valoriser les quick wins auprès des autres services", a: "ok", why: "Ils maintiennent l'énergie de l'équipe." },
            { t: "Considérer le plan d'actions comme figé une fois validé", a: "ko", why: "L'amélioration est continue : le plan évolue." },
            { t: "Parler d'irritants du quotidien plutôt que de VA et de NVA", a: "ok", why: "Un langage que le terrain partage." },
          ],
        });
      },
    },
    {
      id: "situations", title: "Les comportements en situation",
      html: `
        <p>La carte sert surtout en situation : quel comportement est en jeu, et que fait le manager L6S ?</p>
        <div class="lab" data-lab="sits"></div>`,
      mount: (el) => mountSituations(el.querySelector('[data-lab="sits"]'), { B, sits: SITS }),
    },
    {
      id: "engagement", title: "Ton engagement",
      html: `<div class="lab" data-lab="eng"></div>`,
      mount: (el) => mountEngagement(el.querySelector('[data-lab="eng"]'), B),
    },
    {
      id: "quiz", title: "Teste-toi",
      html: `
        <p class="intro">Six questions au format de l'examen : le nombre de réponses attendues est indiqué, et <strong>1 point seulement si tout est juste</strong>.</p>
        <div class="quiz" data-quiz></div>
        <div class="q-actions" data-quiz-end></div>`,
      mount: (el) => mountModuleQuiz(el, "posture", ["posture", "posture", "posture", "posture", "posture", "posture"]),
    },
    {
      id: "retenir", title: "À retenir",
      html: `
        <div class="takeaways">
          <div class="card takeaway"><p><strong>Les outils ne suffisent pas.</strong> Sans management Lean, les gains ne durent pas : la posture fait la pérennité.</p></div>
          <div class="card takeaway"><p><strong>Écouter le frein, répondre par des faits.</strong> Derrière chaque objection, une peur : on l'écoute, puis on argumente avec des données ou une question.</p></div>
          <div class="card takeaway"><p><strong>Une posture par étape.</strong> Clarté au lancement, transparence sur le terrain, collectif en analyse, cohérence en amélioration, énergie dans le plan, bilan à 3 mois.</p></div>
          <div class="card takeaway"><p><strong>Dix comportements, un fil rouge</strong> pour se situer en équipe à chaque phase du DMAIC.</p></div>
        </div>`,
    },
  ],
};
