// Module « Atelier Catapulte » (Jour 5) : un mini-projet DMAIC sur une catapulte, avec un simulateur de tirs.
import { catapultSVG, mountRound1, mountCataDoe, mountRound2 } from "../labs/catapulte.js";
import { mountClassifier } from "../labs/classify.js";
import { mountModuleQuiz } from "../moduleQuiz.js";

const PHASES = [["Préparation", "10 min"], ["Define", "20 min"], ["Measure", "35 min"], ["Analyze", "40 min"], ["Improve", "40 min"], ["Synthèse", "5 min"]];

export const module = {
  id: "catapulte",
  sections: [
    {
      id: "defi", title: "Le défi",
      html: `
        <p class="intro">Jules César est furieux : ses catapultes tirent un coup trop court, un coup trop long. Impossible de prévoir où tombera le projectile.
        Il confie à ton équipe une mission : rendre le tir <strong>précis et reproductible</strong>.</p>
        <figure class="card">${catapultSVG()}</figure>
        <div class="grid grid-2">
          <div class="card"><span class="eyebrow">Le cahier des charges</span><ul style="margin:0">
            <li>Une portée de <strong>2 m, à ± 5 cm</strong> près.</li>
            <li>La même précision <strong>quel que soit le tireur</strong>.</li>
            <li>Une <strong>notice claire</strong> pour que n'importe qui reproduise le tir.</li>
            <li>Le tout en <strong>une demi-journée</strong>.</li></ul></div>
          <div class="card"><span class="eyebrow">L'équipe</span><ul style="margin:0">
            <li><strong>1 gardien du temps</strong>, qui tient le planning.</li>
            <li><strong>2 tireurs</strong>, 20 tirs chacun par round.</li>
            <li><strong>2 mesureurs</strong>, qui relèvent chaque tir sans se concerter.</li></ul></div>
        </div>
        <p>Trois paramètres se règlent : la <strong>balle</strong> (mousse ou ping-pong), le nombre d'<strong>élastiques</strong> (1 ou 2) et la position des <strong>tiges</strong> (A ou B).
        L'atelier suit la démarche DMAIC, au pas de course :</p>
        <div class="cata-phases">${PHASES.map(([p, d]) => `<div><b>${p}</b><small>${d}</small></div>`).join("")}</div>
        <div class="callout slate"><p><strong>Comment utiliser ce module :</strong> le simulateur reproduit l'atelier. Ses portées et sa variabilité sont propres à l'application :
        tes résultats ne seront pas ceux de ta promotion, mais la démarche est la même.</p></div>`,
    },
    {
      id: "define", title: "Define : la voix du client",
      html: `
        <p>César parle en langage client : « je veux un tir précis ». L'équipe doit le traduire en <strong>CTQ</strong> (Critical To Quality) :
        des exigences mesurables qui serviront à juger le résultat.</p>
        <div class="grid grid-2">
          <div class="card"><span class="eyebrow">Un bon CTQ est…</span><ul style="margin:0">
            <li><strong>Spécifique :</strong> il porte sur une caractéristique précise.</li><li><strong>Unique :</strong> une seule exigence à la fois.</li>
            <li><strong>Quantifiable :</strong> une valeur cible et une tolérance.</li><li><strong>Vérifiable :</strong> on sait comment le mesurer.</li></ul></div>
          <div class="card"><span class="eyebrow">Les trois CTQ de l'atelier</span><ul style="margin:0">
            <li>Portée de <strong>2 m ± 5 cm</strong>.</li><li><strong>9 tirs sur 10</strong> dans la tolérance, quel que soit le tireur.</li>
            <li>Une notice notée <strong>au moins 4 sur 5</strong> par une personne qui ne l'a pas écrite.</li></ul></div>
        </div>
        <div class="lab" data-lab="ctq"></div>`,
      mount: (el) => mountClassifier(el.querySelector('[data-lab="ctq"]'), {
        title: "Bon CTQ ou à reformuler ?", intro: "Pour chaque proposition de l'équipe, est-ce un CTQ utilisable ?",
        options: [{ v: "ok", label: "Bon CTQ" }, { v: "ko", label: "À reformuler" }],
        items: [
          { t: "Le projectile doit aller loin", a: "ko", why: "Ni quantifiable ni vérifiable : loin, c'est combien ?" },
          { t: "Portée de 2 m, à ± 5 cm près", a: "ok", why: "Une cible, une tolérance, une seule caractéristique." },
          { t: "Une catapulte précise, solide et facile à transporter", a: "ko", why: "Trois exigences en une : un CTQ doit être unique." },
          { t: "Au moins 9 tirs sur 10 dans la tolérance, pour chacun des deux tireurs", a: "ok", why: "Quantifiable et vérifiable sur une série de tirs." },
          { t: "Une notice claire", a: "ko", why: "Pas vérifiable en l'état : qui juge, et sur quel critère ?" },
          { t: "Une notice notée au moins 4 sur 5 par une personne extérieure à l'équipe", a: "ok", why: "La clarté devient mesurable." },
        ],
      }),
    },
    {
      id: "measure", title: "Measure : le round 1",
      html: `
        <p>Avant de modifier quoi que ce soit, on mesure la situation de départ. Le plan de collecte fixe le <strong>Y</strong> (la portée, une donnée continue, en cm)
        et les <strong>X</strong> à noter avec chaque tir : réglage, tireur, mesureur.</p>
        <div class="grid grid-2">
          <div class="card info"><span class="eyebrow">Fiabiliser la mesure</span><p style="margin:0">Les deux mesureurs relèvent chaque tir. On compare leurs lectures :
          l'écart ne doit pas dépasser <strong>1 cm</strong>. Sinon, on corrige la façon de mesurer avant d'analyser.</p></div>
          <div class="card info"><span class="eyebrow">Juger la capabilité</span><p style="margin:0">Avec LSL = 195 cm et USL = 205 cm, on calcule Cp et Cpk.
          Objectif de l'atelier : <strong>Cp et Cpk ≥ 1,33</strong>.</p></div>
        </div>
        <div class="lab" data-lab="r1"></div>`,
      mount: (el) => mountRound1(el.querySelector('[data-lab="r1"]')),
    },
    {
      id: "analyze", title: "Analyze : ce qui pèse sur la portée",
      html: `
        <p>Deux questions : <strong>quels réglages</strong> déplacent la portée (pour viser 2 m), et <strong>quelles sources</strong> la font varier d'un tir à l'autre (pour la rendre précise) ?
        Le plan d'expériences répond à la première, l'Ishikawa à la seconde.</p>
        <div class="lab" data-lab="doe"></div>
        <div class="lab" data-lab="ishi"></div>`,
      mount: (el) => {
        mountCataDoe(el.querySelector('[data-lab="doe"]'));
        mountClassifier(el.querySelector('[data-lab="ishi"]'), {
          title: "Les sources de variation dans les 5M", intro: "L'équipe a listé ce qui fait varier les tirs. Range chaque cause dans les 5M.",
          options: [{ v: "mo", label: "Main-d'œuvre" }, { v: "me", label: "Méthode" }, { v: "ma", label: "Matériel" }, { v: "mt", label: "Matière" }, { v: "mi", label: "Milieu" }],
          items: [
            { t: "Les deux tireurs n'ont pas le même geste", a: "mo", why: "Une différence entre personnes : main-d'œuvre. La parade : un geste standard, écrit." },
            { t: "Aucune consigne pour armer et lâcher le bras", a: "me", why: "Il manque un mode opératoire : méthode." },
            { t: "Chaque mesureur lit la portée à un endroit différent", a: "me", why: "La façon de mesurer n'est pas définie : méthode (de mesure)." },
            { t: "La catapulte recule au moment du tir", a: "ma", why: "L'équipement bouge : matériel. On la fixe au sol." },
            { t: "Les balles en mousse n'ont pas toutes le même poids", a: "mt", why: "Une variation de la matière utilisée." },
            { t: "Un courant d'air près de la fenêtre ouverte", a: "mi", why: "L'environnement : milieu." },
          ],
        });
      },
    },
    {
      id: "improve", title: "Improve : le round 2",
      html: `
        <p>On applique ce que l'analyse a appris : le <strong>réglage</strong> le plus proche de 2 m, et des <strong>standards</strong> contre chaque source de variation.
        Puis on refait 40 tirs pour vérifier, avec les mêmes règles de mesure.</p>
        <div class="lab" data-lab="r2"></div>
        <div class="callout"><p><strong>Deux leviers différents.</strong> Changer le réglage déplace la moyenne (la justesse). Standardiser le geste, la balle, la fixation et la mesure
        réduit l'écart-type (la précision). Il faut les deux pour un Cpk ≥ 1,33.</p></div>`,
      mount: (el) => mountRound2(el.querySelector('[data-lab="r2"]')),
    },
    {
      id: "control", title: "Control : la notice et le bilan",
      html: `
        <p>Le résultat ne vaut que s'il est reproductible : la <strong>notice</strong> fige les standards, pour que n'importe quel tireur obtienne le même résultat demain.</p>
        <div class="lab" data-lab="notice"></div>
        <h3>Ce que l'atelier enseigne</h3>
        <div class="table-wrap ss-wrap"><table class="data"><thead><tr><th>Phase</th><th>Ce que l'on a fait</th><th>L'idée à retenir</th></tr></thead><tbody>
          <tr><td>Define</td><td>Traduire la demande en CTQ</td><td>Un objectif mesurable avant tout</td></tr>
          <tr><td>Measure</td><td>Fiabiliser la mesure, puis mesurer le round 1</td><td>On ne mesure pas un processus avec une mesure douteuse</td></tr>
          <tr><td>Analyze</td><td>Plan d'expériences et Ishikawa</td><td>Y = f(X) : trouver les X qui comptent</td></tr>
          <tr><td>Improve</td><td>Nouveau réglage et standards, round 2</td><td>Prouver le gain avec les données</td></tr>
          <tr><td>Control</td><td>La notice, testée par un tiers</td><td>Le standard fait durer le résultat</td></tr></tbody></table></div>`,
      mount: (el) => mountClassifier(el.querySelector('[data-lab="notice"]'), {
        title: "Une bonne notice", intro: "Qu'est-ce qui a sa place dans la notice ?",
        options: [{ v: "ok", label: "Utile" }, { v: "ko", label: "À éviter" }],
        items: [
          { t: "Les réglages chiffrés : balle, nombre d'élastiques, position des tiges", a: "ok", why: "Le réglage qui vise 2 m." },
          { t: "Un schéma avec les repères : butée d'armement, repère dans le godet", a: "ok", why: "Une image vaut mieux qu'un long texte." },
          { t: "Le geste d'armement et de lâcher, pas à pas", a: "ok", why: "Le standard qui supprime l'écart entre tireurs." },
          { t: "La façon de mesurer : point de lecture et instrument", a: "ok", why: "Sans mesure commune, impossible de vérifier le résultat." },
          { t: "L'historique du projet et des essais ratés", a: "ko", why: "Utile au rapport, pas à l'utilisateur : la notice reste courte." },
          { t: "Des abréviations connues de l'équipe seulement", a: "ko", why: "Le lecteur n'a pas participé à l'atelier." },
          { t: "« Tirer avec précaution »", a: "ko", why: "Une consigne vague n'est pas un standard." },
          { t: "Un essai par une personne qui n'a pas participé à l'atelier", a: "ok", why: "C'est le test du CTQ : la notice doit obtenir au moins 4 sur 5." },
        ],
      }),
    },
    {
      id: "quiz", title: "Teste-toi",
      html: `
        <p class="intro">Six questions au format de l'examen : le nombre de réponses attendues est indiqué, et <strong>1 point seulement si tout est juste</strong>.</p>
        <div class="quiz" data-quiz></div>
        <div class="q-actions" data-quiz-end></div>`,
      mount: (el) => mountModuleQuiz(el, "catapulte", ["catapulte", "catapulte", "catapulte", "catapulte"]),
    },
    {
      id: "retenir", title: "À retenir",
      html: `
        <div class="takeaways">
          <div class="card takeaway"><p><strong>Des CTQ spécifiques, uniques, quantifiables, vérifiables.</strong> « Précis » devient « 2 m ± 5 cm, 9 tirs sur 10 ».</p></div>
          <div class="card takeaway"><p><strong>La mesure d'abord.</strong> Deux mesureurs qui ne lisent pas la même valeur faussent toute l'analyse.</p></div>
          <div class="card takeaway"><p><strong>Le plan d'expériences trouve le réglage ;</strong> l'Ishikawa liste les sources de variation à standardiser.</p></div>
          <div class="card takeaway"><p><strong>Justesse et précision :</strong> le réglage déplace la moyenne, les standards réduisent l'écart-type. Cpk ≥ 1,33 demande les deux.</p></div>
          <div class="card takeaway"><p><strong>La notice fait durer le gain :</strong> courte, chiffrée, illustrée, testée par quelqu'un d'extérieur.</p></div>
        </div>`,
    },
  ],
};
