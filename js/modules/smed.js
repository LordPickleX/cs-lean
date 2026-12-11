// Module « SMED » (Jour 3) : séries courtes, temps de changement, opérations internes et externes, méthode en 7 étapes.
import { mountStepPath, mountSeries, mountChangeover } from "../labs/ameliorer.js";
import { mountClassifier } from "../labs/classify.js";
import { mountModuleQuiz } from "../moduleQuiz.js";

// Cadence de production autour d'un changement de série : du dernier bon au premier bon, à la bonne cadence.
const changeCurve = `
<svg viewBox="0 0 600 240" class="smed-curve" role="img" aria-label="Cadence de production pendant un changement de série : baisse de régime, arrêt, montée en régime">
  <path d="M40 190 H580" stroke="var(--text-2)" stroke-width="1.5"/>
  <path d="M40 200 V20" stroke="var(--text-2)" stroke-width="1.5"/>
  <text x="48" y="14" font-size="13" fill="var(--text-2)">Cadence</text>
  <text x="576" y="210" font-size="13" text-anchor="end" fill="var(--text-2)">Temps</text>
  <path d="M40 60 H120" stroke="var(--va)" stroke-width="4"/>
  <path d="M120 60 C 150 60, 160 120, 190 190 H330 C 360 150, 380 120, 410 100 C 440 80, 450 60, 470 60" fill="none" stroke="var(--waste)" stroke-width="4"/>
  <path d="M470 60 H580" stroke="var(--va)" stroke-width="4"/>
  <path d="M40 60 H580" stroke="var(--text-2)" stroke-width="1" stroke-dasharray="4 4"/>
  <text x="290" y="52" font-size="12" text-anchor="middle" fill="var(--text-2)">cadence nominale</text>
  <text x="80" y="88" font-size="13" text-anchor="middle" font-weight="700" fill="var(--va)">Série A</text>
  <text x="525" y="88" font-size="13" text-anchor="middle" font-weight="700" fill="var(--va)">Série B</text>
  <text x="150" y="150" font-size="12" text-anchor="end" fill="var(--waste)">baisse</text>
  <text x="260" y="180" font-size="12" text-anchor="middle" fill="var(--waste)">arrêt</text>
  <text x="400" y="140" font-size="12" fill="var(--waste)">montée en régime</text>
  <circle cx="120" cy="60" r="6" fill="var(--heading)"/><circle cx="470" cy="60" r="6" fill="var(--heading)"/>
  <text x="120" y="40" font-size="12" text-anchor="middle" font-weight="700" fill="var(--heading)">dernière pièce bonne</text>
  <text x="470" y="40" font-size="12" text-anchor="middle" font-weight="700" fill="var(--heading)">première pièce bonne</text>
  <path d="M120 214 H470 M120 208 V220 M470 208 V220" stroke="var(--heading)" stroke-width="2"/>
  <text x="295" y="234" font-size="13" text-anchor="middle" font-weight="700" fill="var(--heading)">temps de changement</text>
</svg>`;

const SPLIT = [["Essais et ajustements", 50, "var(--waste)"], ["Préparation, contrôle des matières et des outils", 30, "var(--amber)"],
  ["Mesures, réglages et calibrages", 15, "var(--slate-2)"], ["Montage et démontage des outils", 5, "var(--slate)"]];

const STEPS = [
  { tag: "Préparer", t: "Lancer le projet", s: "Étude, groupe, lancement", body: `<ul style="margin:0">
    <li><strong>Définir l'étude</strong> : machine ou produit étudié, objectifs, moyens (caméra, chronomètre).</li>
    <li><strong>Constituer le groupe</strong> : un chef de projet, un sponsor de la direction, 2 ou 3 régleurs, un représentant des méthodes ou de la maintenance.</li>
    <li><strong>Lancer</strong> : former à la méthode, puis réunion de lancement (étapes, mesures, objectifs, planning).</li></ul>` },
  { tag: "Préparer", t: "Enregistrer", s: "Filmer ou chronométrer", body: `<p style="margin:0 0 6px">Filmer si possible : le dépouillement sera précis. On informe avant : pourquoi, où sont gardées les images, qui les verra (avec les RH et les représentants du personnel).</p>
    <p style="margin:0"><strong>Règle :</strong> travailler au rythme habituel, ni plus, ni moins ; noter le déroulement du temps en minutes.</p>` },
  { tag: "Préparer", t: "Dépouiller", s: "Lister, regrouper, classer", body: `<ul style="margin:0">
    <li>Relire la vidéo en salle, avec les régleurs : opérations élémentaires, outils, temps (compter 2 à 3 fois la durée de l'enregistrement).</li>
    <li>Regrouper les opérations homogènes : recherches, manutentions, déplacements, desserrages et serrages.</li>
    <li>Classer par grandes catégories et tracer un diagramme de Pareto.</li></ul>` },
  { tag: "Améliorer", t: "Externaliser", s: "Faire basculer l'interne en externe", body: `<p style="margin:0">Pour chaque opération interne, trois questions : peut-on la faire <strong>machine en route</strong> ?
    <strong>Avant</strong> la fin de la série précédente ? <strong>Après</strong> le démarrage de la suivante ? Un seul « oui » suffit : elle devient externe.</p>` },
  { tag: "Améliorer", t: "Réduire l'interne", s: "Réglages, serrages, organisation", body: `<ul style="margin:0">
    <li><strong>Réglages</strong> (environ la moitié du temps) : les faire sur l'outillage, en externe ; positions standard figées par crans ou cames.</li>
    <li><strong>Serrages</strong> : pas de filetage pour un changement rapide, pas d'outil, un ou deux mouvements, têtes de vis standardisées.</li>
    <li><strong>Organisation</strong> : opérateurs synchronisés à deux ou trois, outils rangés en panoplie, déplacements réduits.</li></ul>` },
  { tag: "Améliorer", t: "Réduire l'externe", s: "Préparer, ranger, standardiser", body: `<ul style="margin:0">
    <li>Préparer et contrôler outils, pièces et matières avant l'arrêt.</li>
    <li>Ranger et repérer les outillages (panoplie, chariot) ; standardiser leur stockage et leur transport.</li>
    <li>Installer les zones de préparation à côté de la machine.</li></ul>` },
  { tag: "Améliorer", t: "Traiter les problèmes difficiles", s: "Causes, chiffrage, planning", body: `<p style="margin:0">Lister les problèmes non résolus, chercher leur cause pour éliminer le problème lui-même,
    chiffrer les solutions et leur rentabilité, puis planifier.</p>` },
];

export const module = {
  id: "smed",
  sections: [
    {
      id: "accroche", title: "Séries longues ou séries courtes ?",
      html: `
        <p class="intro">Dans un arrêt au stand de Formule 1, une équipe change quatre roues en quelques secondes. Rien n'est improvisé : tout ce qui peut être préparé
        l'est avant que la voiture n'arrive. C'est l'esprit du <strong>SMED</strong>, appliqué aux <strong>changements de série</strong>.</p>
        <div class="grid grid-2">
          <div class="card"><span class="eyebrow">Quand la demande dépasse l'offre</span><p style="margin:0">On fait des <strong>séries longues</strong> pour amortir chaque changement :
          le ratio durée de la série ÷ temps de changement augmente, en augmentant la taille des séries.</p></div>
          <div class="card"><span class="eyebrow">Quand l'offre dépasse la demande</span><p style="margin:0">Il faut des <strong>séries courtes</strong> pour livrer en juste-à-temps :
          les changements se multiplient… et la capacité de production baisse.</p></div>
        </div>
        <div class="lab" data-lab="series"></div>
        <div class="callout"><p><strong>Produire en petites séries sans perdre de capacité suppose de réduire le temps de changement.</strong></p></div>`,
      mount: (el) => mountSeries(el.querySelector('[data-lab="series"]')),
    },
    {
      id: "definition", title: "SMED : la définition",
      html: `
        <div class="smed-acr">${[["S", "Single"], ["M", "Minute"], ["E", "Exchange of"], ["D", "Die"]].map(([l, w]) => `<span><strong>${l}</strong>${w.slice(1)}</span>`).join("")}</div>
        <p class="intro">Single Minute Exchange of Die : <strong>changer de série en moins de 10 minutes</strong> (un temps qui s'écrit avec un seul chiffre).
        La méthode a été formalisée par <strong>Shigeo Shingo</strong>.</p>
        <div class="card"><span class="eyebrow">Le temps de changement</span><p style="margin:0">Le temps écoulé entre <strong>la dernière pièce bonne</strong> d'une série
        et <strong>la première pièce bonne fabriquée à la bonne cadence</strong> dans la série suivante. Il inclut donc la baisse de régime, l'arrêt et la montée en régime.</p></div>
        ${changeCurve}
        <h3>Où passe le temps d'un changement ?</h3>
        <p>Une répartition souvent rencontrée, d'après les observations de Shingo (à mesurer sur son propre changement) :</p>
        <div class="smed-split">${SPLIT.map(([t, p, c]) => `<div class="smed-split-row"><span class="smed-split-t">${t}</span><span class="smed-split-bar"><i style="width:${p * 2}%;background:${c}"></i></span><span class="mono">${p} %</span></div>`).join("")}</div>
        <div class="callout"><p><strong>La moitié du temps part en essais et ajustements.</strong> D'où l'importance de réduire les réglages.</p></div>`,
    },
    {
      id: "methode", title: "La méthode en 7 étapes",
      html: `
        <div class="grid grid-2">
          <div class="card"><span class="eyebrow" style="color:var(--waste)">OI · Opération interne</span><p style="margin:0">Ne peut se faire qu'<strong>à l'arrêt de la machine</strong> :
          elle pèse sur le temps de changement.</p></div>
          <div class="card"><span class="eyebrow">OE · Opération externe</span><p style="margin:0">Peut se faire <strong>machine en marche</strong>, avant la fin de la série précédente
          ou après le démarrage de la suivante : elle ne pèse plus sur l'arrêt.</p></div>
        </div>
        <div class="lab" data-lab="steps"></div>`,
      mount: (el) => mountStepPath(el.querySelector('[data-lab="steps"]'), {
        title: "Le SMED en 7 étapes", intro: "Trois étapes pour préparer et mesurer, quatre pour améliorer. Touche chaque étape.", steps: STEPS,
        loop: "↺ Puis on écrit le standard du nouveau changement, et on le mesure de la même façon",
      }),
    },
    {
      id: "externaliser", title: "Interne ou externe ?",
      html: `
        <div class="smed-q">${["Peut-on le faire machine en route ?", "Aurait-on pu le faire avant la fin de la série précédente ?", "Pourrait-on le faire après le démarrage de la nouvelle série ?"]
          .map((q, i) => `<div class="obj"><span class="obj-i" aria-hidden="true">${i + 1}</span>${q}</div>`).join("")}</div>
        <p class="muted">Un « oui » à l'une des trois questions : l'opération interne devient externe.</p>
        <div class="lab" data-lab="pit"></div>`,
      mount: (el) => mountClassifier(el.querySelector('[data-lab="pit"]'), {
        title: "Le pitstop de Formule 1 : interne ou externe ?",
        intro: `<strong>Le contexte :</strong> en course, la voiture quitte la piste et s'immobilise quelques secondes devant le stand de son équipe (le <em>pitstop</em>),
          le temps de changer ses quatre roues, puis repart. Chaque seconde d'arrêt est perdue face aux concurrents.<br>
          <strong>Le parallèle avec le SMED :</strong> la voiture immobilisée, c'est la machine arrêtée. Ce qui se fait pendant l'arrêt est <strong>interne</strong> ;
          ce qui se fait avant son arrivée ou après son départ est <strong>externe</strong>.`,
        options: [{ v: "oi", label: "Interne", color: "var(--waste)" }, { v: "oe", label: "Externe", color: "var(--va)" }],
        items: [
          { t: "Préparer les pneus neufs, déjà chauffés, au bord de la voie", a: "oe", why: "Avant l'arrivée de la voiture : externe." },
          { t: "Dévisser l'écrou de la roue", a: "oi", why: "Impossible tant que la voiture roule : interne." },
          { t: "Soulever la voiture avec le cric", a: "oi", why: "Voiture immobilisée : interne." },
          { t: "Vérifier que les pistolets de serrage sont prêts", a: "oe", why: "Se fait avant l'arrêt : externe." },
          { t: "Ranger les pneus usés au stand", a: "oe", why: "Après le départ de la voiture : externe." },
          { t: "Poser la roue neuve", a: "oi", why: "Voiture arrêtée : interne, à réduire (écrou unique, pistolet)." },
        ],
      }),
    },
    {
      id: "simulateur", title: "Réduire un changement de série",
      html: `<div class="lab" data-lab="co"></div>`,
      mount: (el) => mountChangeover(el.querySelector('[data-lab="co"]')),
    },
    {
      id: "cout", title: "Le coût d'un changement, et le standard",
      html: `
        <div class="grid grid-2">
          <div class="card"><span class="eyebrow">Un coût fixe</span><p style="margin:0">Coût d'un changement = main-d'œuvre de changement + machine à l'arrêt
          + pièces d'essai + coût administratif. Plus il est élevé, plus on est tenté de faire de longues séries, et donc du stock.</p></div>
          <div class="card"><span class="eyebrow">Réduire ce coût</span><p style="margin:0">Un changement moins cher rend les petites séries rentables. Avec le modèle de Wilson,
          diviser par 4 le coût d'un changement divise par 2 la taille de lot optimale.</p></div>
        </div>
        <div class="callout"><p><strong>Un standard, puis la mesure.</strong> Le nouveau changement est décrit dans un standard. On le mesure ensuite avec
        <strong>la même définition</strong> du début et de la fin : seul le standard change, la comparaison est juste.</p></div>`,
    },
    {
      id: "quiz", title: "Teste-toi",
      html: `
        <p class="intro">Six questions au format de l'examen : le nombre de réponses attendues est indiqué, et <strong>1 point seulement si tout est juste</strong>.</p>
        <div class="quiz" data-quiz></div>
        <div class="q-actions" data-quiz-end></div>`,
      mount: (el) => mountModuleQuiz(el, "smed", ["smed", "smed", "smed", "smed"]),
    },
    {
      id: "retenir", title: "À retenir",
      html: `
        <div class="takeaways">
          <div class="card takeaway"><p><strong>Des petites séries sans perte de capacité.</strong> Le juste-à-temps demande des séries courtes : il faut donc des changements courts.</p></div>
          <div class="card takeaway"><p><strong>Moins de 10 minutes.</strong> Le temps de changement court de la dernière pièce bonne à la première pièce bonne, à la bonne cadence.</p></div>
          <div class="card takeaway"><p><strong>Interne ou externe ?</strong> Machine en route, avant, après : un « oui » et l'opération sort de l'arrêt.</p></div>
          <div class="card takeaway"><p><strong>7 étapes.</strong> Lancer, enregistrer, dépouiller ; externaliser, réduire l'interne (réglages, serrages, organisation), réduire l'externe, traiter les problèmes difficiles.</p></div>
          <div class="card takeaway"><p><strong>Un standard, puis la mesure.</strong> Le nouveau changement devient le standard, mesuré avec la même définition.</p></div>
        </div>`,
    },
  ],
};
