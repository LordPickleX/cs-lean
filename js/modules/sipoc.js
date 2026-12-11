// Module « SIPOC » (Jour 3) : la vue macro d'un processus, avant la VSM.
import { sipocStrip, mountSipocExplorer, mountSipocBuild } from "../labs/cartographier.js";
import { mountStepPath } from "../labs/ameliorer.js";
import { mountModuleQuiz } from "../moduleQuiz.js";

const STEPS = [
  { t: "Process", s: "Le processus en moins de 10 étapes", body: `<p style="margin:0">On commence par le centre : le processus, décrit par des <strong>verbes d'action</strong>, en <strong>moins de 10 étapes</strong>.
    On fixe ses bornes : où commence-t-il, où s'arrête-t-il ? On reste <strong>macroscopique</strong> : le détail viendra avec la VSM.</p>` },
  { t: "Output et Customer", s: "Les sorties, puis leurs destinataires", body: `<p style="margin:0">Pour chaque étape : que produit-elle (un produit, une information, un document) et <strong>qui le reçoit</strong> ?
    Un client peut être externe (celui qui paie) ou interne (l'étape ou le service suivant).</p>` },
  { t: "Input et Supplier", s: "Les entrées, puis leurs fournisseurs", body: `<p style="margin:0">De quoi chaque étape a-t-elle besoin (matière, information, feu vert) et <strong>qui le lui fournit</strong> ?
    Un fournisseur peut être une entreprise extérieure, un service ou une étape précédente.</p>` },
  { t: "Valider", s: "Avec les intervenants", body: `<p style="margin:0">On relit le SIPOC avec les personnes qui font le processus : bornes, étapes, entrées, sorties.
    Un SIPOC validé fixe le <strong>périmètre</strong> du chantier et la liste des acteurs à inviter.</p>` },
];

export const module = {
  id: "sipoc",
  sections: [
    {
      id: "definition", title: "Le processus vu de haut",
      html: `
        <p class="intro">Avant de cartographier un flux en détail, on le regarde <strong>de haut</strong> : d'où vient ce qu'il consomme, ce qu'il produit, et pour qui.
        C'est le rôle du <strong>SIPOC</strong>, cinq colonnes qui se lisent de gauche à droite.</p>
        ${sipocStrip()}
        <div class="grid grid-2" style="margin-top:16px">
          <div class="card"><span class="eyebrow">Définition</span><p style="margin:0">Une représentation <strong>à haut niveau</strong> d'un processus :
          ses bornes d'entrée et de sortie, ses fournisseurs et ses clients. On reste <strong>macroscopique</strong>.</p></div>
          <div class="card"><span class="eyebrow">À quoi ça sert ?</span><p style="margin:0">Se mettre d'accord sur le <strong>périmètre</strong> avant de mesurer :
          où commence et où finit le processus, qui y participe, qui inviter à la cartographie. Il prépare la VSM et le cadrage d'un projet.</p></div>
        </div>`,
    },
    {
      id: "demarche", title: "La démarche : du centre vers les bords",
      html: `
        <p>On ne remplit pas le SIPOC de gauche à droite. On part du <strong>processus</strong>, puis on regarde vers l'aval (sorties et clients), enfin vers l'amont (entrées et fournisseurs).</p>
        <div class="lab" data-lab="steps"></div>
        <div class="callout"><p><strong>Moins de 10 étapes.</strong> Si le processus en demande plus, on est descendu trop bas : regroupe des étapes ou réduis le périmètre.</p></div>`,
      mount: (el) => mountStepPath(el.querySelector('[data-lab="steps"]'), {
        title: "Construire un SIPOC en 4 temps", intro: "Touche chaque temps pour le détail.", steps: STEPS,
      }),
    },
    {
      id: "exemple", title: "Un exemple : le raccord rapide",
      html: `
        <p>Un équipementier fabrique des raccords rapides en trois pièces. Son processus compte <strong>9 étapes</strong>, de la réception de la matière à l'expédition.
        Chaque ligne du SIPOC relie une étape à ses entrées, à ses sorties et aux personnes concernées.</p>
        <div class="lab" data-lab="explorer"></div>
        <div class="callout slate"><p><strong>À remarquer :</strong> la plupart des fournisseurs et des clients sont <strong>internes</strong> (contrôleur, chef d'équipe, ateliers).
        La sortie d'une étape est l'entrée de la suivante : le SIPOC rend visibles ces passages de relais, là où se cachent souvent les attentes.</p></div>
        <p class="muted" style="font-size:.92rem">Ce même raccord sert de fil rouge à <a href="#/module/cas-vsm">l'étude de cas VSM →</a></p>`,
      mount: (el) => mountSipocExplorer(el.querySelector('[data-lab="explorer"]')),
    },
    {
      id: "pratique", title: "À toi : l'atelier vélo",
      html: `<div class="lab" data-lab="build"></div>
        <div class="card info"><span class="eyebrow">Pièges fréquents</span><ul style="margin:0">
          <li>Descendre dans le détail : un SIPOC n'est pas un mode opératoire.</li>
          <li>Oublier les clients internes ou les sorties d'information (facture, rapport, bon).</li>
          <li>Confondre l'entrée (ce qui arrive) et le fournisseur (qui l'apporte).</li>
          <li>Le remplir seul, au bureau, sans le valider avec les intervenants.</li></ul></div>`,
      mount: (el) => mountSipocBuild(el.querySelector('[data-lab="build"]')),
    },
    {
      id: "quiz", title: "Teste-toi",
      html: `
        <p class="intro">Six questions au format de l'examen : le nombre de réponses attendues est indiqué, et <strong>1 point seulement si tout est juste</strong>.</p>
        <div class="quiz" data-quiz></div>
        <div class="q-actions" data-quiz-end></div>`,
      mount: (el) => mountModuleQuiz(el, "sipoc", ["sipoc", "sipoc", "sipoc", "sipoc"]),
    },
    {
      id: "retenir", title: "À retenir",
      html: `
        <div class="takeaways">
          <div class="card takeaway"><p><strong>Supplier, Input, Process, Output, Customer.</strong> Fournisseurs, entrées, processus, sorties, clients : une vue macro.</p></div>
          <div class="card takeaway"><p><strong>Du centre vers les bords.</strong> Le processus d'abord (moins de 10 étapes), puis sorties et clients, puis entrées et fournisseurs.</p></div>
          <div class="card takeaway"><p><strong>Des bornes claires.</strong> Le SIPOC fixe le périmètre et les acteurs avant la cartographie détaillée.</p></div>
          <div class="card takeaway"><p><strong>Validé avec le terrain.</strong> On le relit avec les intervenants, qui seront aussi ceux de la VSM.</p></div>
        </div>`,
    },
  ],
};
