// Module « A3 et résolution de problème » (Jour 1, référence) : tout un problème sur une feuille, selon le PDCA.
import { mountA3Sheet, A3_BOXES } from "../labs/ameliorer.js";
import { mountClassifier } from "../labs/classify.js";
import { mountModuleQuiz } from "../moduleQuiz.js";

const SHORT = { contexte: "Contexte", actuel: "Situation", objectif: "Objectif", causes: "Causes", actions: "Actions", suivi: "Suivi", standard: "Standard" };

export const module = {
  id: "a3",
  sections: [
    {
      id: "definition", title: "Tout un problème sur une page",
      html: `
        <p class="intro">Un problème traité en PDCA produit beaucoup de matière : faits, graphiques, causes, actions, résultats.
        L'<strong>A3</strong> la ramène à <strong>une seule feuille</strong>, au format A3 (297 × 420 mm).</p>
        <div class="grid grid-2">
          <div class="card"><span class="eyebrow">Définition</span><p style="margin:0">Une feuille unique qui fait apparaître <strong>le problème, sa description,
          son analyse et son plan d'actions</strong>, selon le principe du PDCA. La surface limitée oblige à <strong>synthétiser</strong> et à utiliser
          des <strong>éléments visuels</strong>, pour être compris de personnes qui ne connaissent pas le sujet.</p></div>
          <div class="card"><span class="eyebrow">Un outil de dialogue</span><p style="margin:0">L'A3 n'est pas un rapport qu'on range : il se construit avec le terrain,
          se discute, s'affiche, et évolue au fil du PDCA jusqu'au standard.</p></div>
        </div>
        <h3>Ses quatre objectifs</h3>
        <div class="obj-row obj-row-4">${[["🗣", "Aider à présenter un sujet"], ["🧭", "Structurer et clarifier la pensée de son auteur"],
          ["👁", "Faciliter la compréhension des non-initiés : aller à l'essentiel"], ["🤝", "Obtenir le consensus dans la décision"]]
          .map(([i, t]) => `<div class="obj"><span class="obj-i" aria-hidden="true">${i}</span>${t}</div>`).join("")}</div>`,
    },
    {
      id: "feuille", title: "La feuille, case par case",
      html: `
        <div class="lab" data-lab="sheet"></div>
        <div class="callout"><p><strong>Une histoire logique.</strong> Chaque case découle de la précédente : le contexte justifie le sujet, les faits mesurent l'écart,
        l'objectif fixe la cible, l'analyse explique l'écart, les contre-mesures attaquent les causes, le suivi prouve l'effet, le standard garde le gain.</p></div>
        <p class="muted" style="font-size:.88rem">Il existe plusieurs mises en page d'A3 ; toutes suivent ce fil du PDCA, de la gauche vers la droite.</p>`,
      mount: (el) => mountA3Sheet(el.querySelector('[data-lab="sheet"]')),
    },
    {
      id: "remplir", title: "Remplir un A3",
      html: `
        <p class="intro">Le restaurant d'entreprise d'un site jette trop de repas. Voici des morceaux de son A3, dans le désordre.</p>
        <div class="lab" data-lab="fill"></div>`,
      mount: (el) => mountClassifier(el.querySelector('[data-lab="fill"]'), {
        title: "Dans quelle case de l'A3 ?",
        intro: "Exemple fictif. Place chaque élément dans sa case.",
        options: A3_BOXES.map((b) => ({ v: b.id, label: `${b.n} · ${SHORT[b.id]}` })),
        items: [
          { t: "Le gaspillage coûte environ 40 000 € par an et contredit les engagements environnementaux du site", a: "contexte", why: "Pourquoi le sujet compte : c'est le contexte." },
          { t: "18 % des repas préparés sont jetés, surtout le vendredi (pesées sur 4 semaines)", a: "actuel", why: "Des faits chiffrés et mesurés : la situation actuelle." },
          { t: "Passer de 18 % à 8 % de repas jetés d'ici fin juin, à budget constant", a: "objectif", why: "Chiffré, daté, réaliste : l'objectif SMART." },
          { t: "Menus annoncés trop tard, effectifs du vendredi mal prévus, portions identiques pour tous", a: "causes", why: "Les causes, issues de l'Ishikawa et des 5 pourquoi." },
          { t: "Réservation des repas la veille sur l'intranet · chef de cuisine · 15 mars", a: "actions", why: "Une contre-mesure avec un responsable et une date : le Do." },
          { t: "Courbe hebdomadaire du taux de repas jetés, face à la cible de 8 %", a: "suivi", why: "L'indicateur comparé à la cible : le Check." },
          { t: "Fiche de prévision des repas mise à jour et transmise aux deux autres restaurants du groupe", a: "standard", why: "Standardiser et partager (yokoten) : l'Act." },
        ],
      }),
    },
    {
      id: "bon", title: "Ce qui fait un bon A3",
      html: `
        <div class="grid grid-2">
          ${[["Une seule page", "Si ça ne tient pas, c'est qu'on n'a pas encore trouvé l'essentiel."], ["Des visuels", "Graphiques, schémas et croquis plutôt que de longs paragraphes."],
            ["Des faits", "Des chiffres mesurés sur le terrain, pas des opinions."], ["Pour un lecteur non initié", "Des mots simples, sans jargon : quelqu'un d'extérieur doit comprendre."],
            ["Construit avec le terrain", "Les personnes concernées le relisent et le complètent : c'est ce qui crée le consensus."], ["Vivant", "Affiché, mis à jour au fil du PDCA, jusqu'au standard."]]
            .map(([t, d]) => `<div class="card info"><h4 style="margin:0 0 4px">${t}</h4><p style="margin:0;font-size:.92rem">${d}</p></div>`).join("")}
        </div>
        <div class="lab" data-lab="good"></div>`,
      mount: (el) => mountClassifier(el.querySelector('[data-lab="good"]'), {
        title: "Bon réflexe, ou pas ?",
        options: [{ v: "y", label: "Bon réflexe", color: "var(--va)" }, { v: "n", label: "À éviter", color: "var(--waste)" }],
        items: [
          { t: "Réduire la police pour faire tenir trois pages de texte sur la feuille", a: "n", why: "La surface limitée sert à synthétiser, pas à tasser." },
          { t: "Remplacer un long paragraphe par un graphique de l'évolution du problème", a: "y", why: "Un visuel se comprend en un coup d'œil." },
          { t: "Proposer des actions avant d'avoir analysé les causes", a: "n", why: "C'est sauter à la solution : la colonne de gauche vient d'abord." },
          { t: "Faire relire l'A3 aux personnes du terrain avant de le présenter", a: "y", why: "Faits vérifiés, et consensus préparé." },
          { t: "Employer le jargon du service pour aller plus vite", a: "n", why: "L'A3 doit être compris par des non-initiés." },
          { t: "Afficher l'A3 près du terrain et y reporter les résultats", a: "y", why: "Il vit avec le PDCA et montre l'avancement." },
        ],
      }),
    },
    {
      id: "quiz", title: "Teste-toi",
      html: `
        <p class="intro">Six questions au format de l'examen : le nombre de réponses attendues est indiqué, et <strong>1 point seulement si tout est juste</strong>.</p>
        <div class="quiz" data-quiz></div>
        <div class="q-actions" data-quiz-end></div>`,
      mount: (el) => mountModuleQuiz(el, "a3", ["a3", "a3", "a3", "pdca"]),
    },
    {
      id: "retenir", title: "À retenir",
      html: `
        <div class="takeaways">
          <div class="card takeaway"><p><strong>Une seule feuille A3.</strong> Le problème, sa description, son analyse et son plan d'actions, selon le PDCA.</p></div>
          <div class="card takeaway"><p><strong>Synthétiser et montrer.</strong> La surface limitée oblige à aller à l'essentiel et à utiliser des visuels, pour des lecteurs non initiés.</p></div>
          <div class="card takeaway"><p><strong>Quatre objectifs.</strong> Présenter un sujet, structurer sa pensée, se faire comprendre, obtenir le consensus.</p></div>
          <div class="card takeaway"><p><strong>À gauche, comprendre ; à droite, agir.</strong> Contexte, situation, objectif, causes (Plan) ; contre-mesures (Do), suivi (Check), standard et partage (Act).</p></div>
        </div>`,
    },
  ],
};
