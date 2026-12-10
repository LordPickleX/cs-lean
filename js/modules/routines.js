// Module « Routines de management et AIC » (Jour 3) : rituels standardisés, niveaux, escalade, effet tunnel et AIC.
import { mountTunnel, mountBadAic, mountAicBoard } from "../labs/stabiliser.js";
import { mountClassifier } from "../labs/classify.js";
import { mountModuleQuiz } from "../moduleQuiz.js";

// Du terrain (en haut, le plus large) à la direction (en bas), comme dans le schéma du cours.
const LEVELS = [
  ["Members", "Agents de production, opérateurs", "Morning meeting", "début de poste"],
  ["Team leaders (5M)", "Animateurs d'équipe", "Power meeting", "chaque jour"],
  ["Group leaders (3TL)", "Chefs d'équipe", "Daily production meeting", "chaque jour"],
  ["Area manager", "Responsables d'ateliers", "Weekly meeting", "chaque semaine"],
  ["General manager", "Direction d'usine", "Monthly production meeting", "chaque mois"],
  ["BU president", "Direction générale", "Strategic review", "trimestre, année"],
];

export const module = {
  id: "routines",
  sections: [
    {
      id: "accroche", title: "Des rituels pour tenir le cap",
      html: `
        <p class="intro">Les 5S rangent, le standard verrouille. Mais qui vérifie, chaque jour, que tout tient ? Les <strong>routines de management</strong> :
        un ensemble de rituels standardisés pour <strong>piloter la performance</strong>, animer l'amélioration continue et ancrer la démarche dans les équipes.</p>
        <div class="chips-wrap">${["Réunion du matin", "Début d'équipe", "Réunion de production", "Remontée de problèmes", "Gemba walk", "Audit du travail standardisé", "Passage de relais", "Comité de pilotage", "Comité de direction"].map((t) => `<span class="chip">${t}</span>`).join("")}</div>
        <div class="grid grid-2">
          <div class="card"><span class="eyebrow">À quoi servent-elles ?</span><p style="margin:0">Identifier, éliminer et prévenir les gaspillages prioritaires,
          pour <strong>maintenir les gains</strong> dans la durée. Elles s'appliquent à tous les indicateurs : sécurité, qualité, livraison, TRS…</p></div>
          <div class="card"><span class="eyebrow">Qui les anime ?</span><p style="margin:0">Le <strong>meneur</strong> est la pierre angulaire de la routine :
          du leadership, un engagement réel et les bons comportements. Sans lui, la routine s'éteint.</p></div>
        </div>
        <h3>Pourquoi les routines changent les comportements</h3>
        <div class="grid grid-2">
          ${[["Donner l'exemple", "On imite les personnes qui nous entourent : voir ses responsables agir autrement entraîne."],
            ["Faire comprendre", "On aligne ses actes sur ses convictions : comprendre le « pourquoi » pousse à agir."],
            ["Développer les compétences", "On apprend à tout âge : il faut en donner les moyens et les occasions."],
            ["Renforcer par des mécanismes", "Structures, processus et rituels qui soutiennent le changement façonnent les habitudes."]]
            .map(([t, d], i) => `<div class="card info"><span class="eyebrow">${i + 1} · ${t}</span><p style="margin:0;font-size:.92rem">${d}</p></div>`).join("")}
        </div>`,
    },
    {
      id: "niveaux", title: "Une routine par niveau",
      html: `
        <p class="intro">Dans le modèle Toyota, chaque niveau de l'organisation a sa routine. <strong>Du terrain à la direction, la fréquence diminue et l'horizon s'allonge.</strong></p>
        <div class="tp" role="img" aria-label="Pyramide inversée des routines : du terrain en haut à la direction en bas. Les problèmes remontent du terrain vers la direction ; le management soutient le terrain en retour.">
          <div class="tp-arrow tp-down"><span>Remontée des problèmes</span></div>
          <ol class="tp-list">${LEVELS.map(([en, fr, r, f], i) => `<li style="--w:${100 - i * 6}%" class="${i % 2 ? "tp-dark" : ""}">
            <small class="tp-en">${en}</small><strong>${fr}</strong><span>${r} · ${f}</span></li>`).join("")}</ol>
          <div class="tp-arrow tp-up"><span>Soutien du management</span></div>
        </div>
        <p class="tp-caption">Terrain en haut, direction en bas : du terrain à la direction, la fréquence diminue et l'horizon s'allonge.</p>
        <div class="grid grid-2 tp-legend">
          <div class="card"><span class="eyebrow" style="color:var(--waste)">↓ Remontée des problèmes</span><p style="margin:0">Un problème que le terrain ne peut pas régler
          passe de routine en routine, vers la direction, jusqu'au niveau capable de le traiter.</p></div>
          <div class="card"><span class="eyebrow">↑ Soutien du management</span><p style="margin:0">En retour, chaque niveau de management est au service
          de celui du dessus : il apporte décisions, moyens et aide pour que le terrain produise.</p></div>
        </div>
        <div class="callout"><p><strong>Quand escalader ?</strong> Un problème monte d'un niveau quand le niveau actuel n'a <strong>ni le périmètre, ni les moyens, ni le pouvoir</strong>
        de le traiter. Le reste se règle là où il apparaît, le plus vite possible.</p></div>
        <div class="lab" data-lab="escalade"></div>`,
      mount: (el) => mountClassifier(el.querySelector('[data-lab="escalade"]'), {
        title: "Le jeu de l'escalade : qui traite quoi ?",
        intro: "Six problèmes dans une usine. À quelle routine, donc à quel niveau, doit-on les traiter ?",
        options: [{ v: "op", label: "Opérateurs" }, { v: "an", label: "Animateur" }, { v: "ce", label: "Chef d'équipe" }, { v: "ra", label: "Resp. d'atelier" }, { v: "du", label: "Dir. d'usine" }, { v: "dg", label: "Dir. générale" }],
        items: [
          { t: "Le bac de vis d'un poste est vide depuis ce matin", a: "op", why: "L'équipe le règle sur-le-champ, à la réunion du matin : inutile de monter." },
          { t: "Un intérimaire arrive demain : il faut l'affecter à un poste et prévoir sa formation", a: "an", why: "L'organisation de l'équipe relève de l'animateur, dans la journée." },
          { t: "Les rebuts augmentent sur les deux équipes de la ligne : il faut analyser avec la qualité", a: "ce", why: "Le problème dépasse une équipe : le chef d'équipe croise qualité et maintenance." },
          { t: "Deux ateliers se disputent le même cariste chaque après-midi", a: "ra", why: "Un arbitrage entre ateliers : seul le responsable d'ateliers a la vue d'ensemble." },
          { t: "Un compresseur à 60 000 € doit être remplacé", a: "du", why: "Un budget hors du périmètre de l'atelier : direction d'usine." },
          { t: "Faut-il fabriquer la future gamme de produits dans cette usine ou dans une autre ?", a: "dg", why: "Un choix stratégique sur plusieurs années : direction générale." },
        ],
      }),
    },
    {
      id: "aic", title: "L'AIC : éviter l'effet tunnel",
      html: `
        <div class="grid grid-2">
          <div class="card"><span class="eyebrow">L'animation à intervalles courts</span><p style="margin:0">Un rendez-vous <strong>court et régulier</strong>,
          généralement quotidien, d'un petit nombre de personnes (management et opérations), pour réagir vite à tout écart par rapport aux objectifs.</p></div>
          <div class="card"><span class="eyebrow">L'effet tunnel</span><p style="margin:0">Quand les points de situation sont trop espacés, les responsables sont
          <strong>dans le noir</strong> : une dérive peut s'aggraver longtemps, et coûter cher, avant d'être vue.</p></div>
        </div>
        <div class="obj-row obj-row-2">
          <div class="obj"><span class="obj-i" aria-hidden="true">1</span>Réagir rapidement à tout problème ou dérive</div>
          <div class="obj"><span class="obj-i" aria-hidden="true">2</span>Éviter l'effet tunnel</div>
        </div>
        <div class="lab" data-lab="tunnel"></div>`,
      mount: (el) => mountTunnel(el.querySelector('[data-lab="tunnel"]')),
    },
    {
      id: "regles", title: "Les règles d'une AIC efficace",
      html: `
        <div class="lab" data-lab="bad"></div>
        <div class="grid grid-2">
          <div class="card"><span class="eyebrow">Le cadre</span><ul style="margin:0">
            <li>Debout, dans un espace ouvert, près du terrain, devant un tableau « public ».</li>
            <li><strong>15 minutes au maximum</strong>, à l'heure.</li>
            <li>Peu d'indicateurs, visuels, mis à jour à la main avant la réunion, avec un fil rouge.</li></ul></div>
          <div class="card"><span class="eyebrow">Le contenu</span><ul style="margin:0">
            <li>Elle sert à <strong>décider</strong>, pas à s'informer : elle se prépare.</li>
            <li>Elle se conclut par des actions à court terme, portées par les participants.</li>
            <li>Les sujets longs vont dans un point spécifique.</li></ul></div>
          <div class="card"><span class="eyebrow">Le plan d'actions</span><p style="margin:0"><strong>5 à 10 lignes</strong> : seulement ce que le périmètre peut traiter
          sous 10 jours, chaque ligne avec un porteur et une date. Le reste est escaladé.</p></div>
          <div class="card"><span class="eyebrow">L'animation</span><p style="margin:0">Confiée au responsable du périmètre, puis relayée par l'encadrement de proximité.
          <strong>Des suppléants</strong> sont désignés à l'avance.</p></div>
        </div>`,
      mount: (el) => mountBadAic(el.querySelector('[data-lab="bad"]')),
    },
    {
      id: "tableau", title: "Le tableau et les 15 minutes",
      html: `
        <div class="lab" data-lab="board"></div>
        <h3>Le déroulé type</h3>
        ${(() => { const STEPS = [["0–1", "Ouvrir", "Debout, à l'heure, devant le tableau, chronomètre visible.", 1], ["1–6", "Indicateurs", "Toujours dans l'ordre S-Q-D-C ; on ne commente que les écarts.", 5],
            ["6–10", "Problèmes du jour", "Le problème, sa cause immédiate, son porteur. Les sujets longs sortent.", 4], ["10–13", "Plan d'actions", "Les actions échues d'abord, puis les nouvelles : un porteur, une date.", 3],
            ["13–15", "Conclure", "Relire les engagements, annoncer le prochain rendez-vous.", 2]];
          let t0 = 0; const segs = STEPS.map(([m, t, d, w], i) => { const a = t0; t0 += w; return { a, b: t0, m, t, d, i }; });
          const pct = (v) => (v / 15 * 100).toFixed(2);
          return `<div class="aic-tl" role="img" aria-label="Ligne de temps d'une réunion de 15 minutes, en cinq étapes">
            <div class="aic-ticks">${[0, ...segs.map((g) => g.b)].map((v) => `<span style="left:${pct(v)}%">${v}</span>`).join("")}</div>
            <div class="aic-bar">${segs.map((g) => `<span class="aic-c${g.i}" style="left:${pct(g.a)}%;width:${pct(g.b - g.a)}%">${g.i + 1}</span>`).join("")}</div>
            <svg class="aic-links" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true">${segs.map((g) => {
              const x1 = (g.a + g.b) / 2 / 15 * 100, x2 = (g.i + .5) * 20;
              return `<path class="aic-c${g.i}" d="M${x1.toFixed(2)} 0 C ${x1.toFixed(2)} 18, ${x2} 12, ${x2} 30" vector-effect="non-scaling-stroke"/>`; }).join("")}</svg>
          </div>
        <div class="aic-time">${segs.map((g) => `<div class="aic-seg aic-c${g.i}"><span class="aic-mini" aria-hidden="true"><i style="left:${pct(g.a)}%;width:${pct(g.b - g.a)}%"></i></span>
          <span class="aic-sh"><b>${g.i + 1}</b><span class="mono">${g.m} min</span></span><strong>${g.t}</strong><small>${g.d}</small></div>`).join("")}</div>`; })()}
        <h3>Pourquoi une AIC s'éteint</h3>
        <div class="grid grid-2">
          ${[["Une réunion d'information", "Le chef lit, personne ne décide : on cesse de venir."], ["Des actions non suivies", "Les problèmes reviennent, l'équipe arrête de les remonter."],
            ["Un encadrant absent", "Sans animateur ni suppléant, la routine saute, puis disparaît."], ["Un tableau pas à jour", "Les chiffres sont faux ou anciens : on ne décide plus rien dessus."]]
            .map(([t, d]) => `<div class="card info"><h4 style="margin:0 0 4px">${t}</h4><p style="margin:0;font-size:.92rem">${d}</p></div>`).join("")}
        </div>`,
      mount: (el) => mountAicBoard(el.querySelector('[data-lab="board"]')),
    },
    {
      id: "quiz", title: "Teste-toi",
      html: `
        <p class="intro">Six questions au format de l'examen : le nombre de réponses attendues est indiqué, et <strong>1 point seulement si tout est juste</strong>.</p>
        <div class="quiz" data-quiz></div>
        <div class="q-actions" data-quiz-end></div>`,
      mount: (el) => mountModuleQuiz(el, "routines", ["routines", "routines", "routines", "routines"]),
    },
    {
      id: "retenir", title: "À retenir",
      html: `
        <div class="takeaways">
          <div class="card takeaway"><p><strong>Des rituels standardisés.</strong> Les routines de management pilotent la performance, animent l'amélioration et font durer les gains.</p></div>
          <div class="card takeaway"><p><strong>À chaque niveau, sa routine.</strong> Du terrain à la direction, la fréquence diminue et l'horizon s'allonge.
          Un problème monte quand le niveau actuel ne peut pas le traiter.</p></div>
          <div class="card takeaway"><p><strong>L'AIC évite l'effet tunnel.</strong> Un point court et régulier repère une dérive avant qu'elle ne coûte cher.</p></div>
          <div class="card takeaway"><p><strong>15 minutes debout, pour décider.</strong> Quelques indicateurs S-Q-D-C à jour, des actions avec porteur et date sous 10 jours, un animateur et un suppléant.</p></div>
          <div class="card takeaway"><p><strong>Sans suivi, elle s'éteint.</strong> Réunion d'information, actions non suivies, tableau périmé : les signes à surveiller.</p></div>
        </div>`,
    },
  ],
};
