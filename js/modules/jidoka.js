// Module « Jidoka et qualité » (Jour 1 : second pilier de la Maison du Lean, cœur de la maison).
import { mountDefectLine, mountFiveWhys, mountIshikawa } from "../labs/jidoka.js";
import { mountClassifier } from "../labs/classify.js";
import { mountModuleQuiz } from "../moduleQuiz.js";
import { mountHouseZoom } from "../labs/houseZoom.js";

const loom = `
<svg viewBox="0 0 340 200" role="img" aria-label="Dessin : un métier à tisser qui s'arrête quand un fil casse" style="max-width:360px;margin:auto">
  <rect x="30" y="40" width="220" height="120" rx="10" fill="var(--surface)" stroke="var(--slate)" stroke-width="3"/>
  ${Array.from({ length: 11 }, (_, i) => `<path d="M${50 + i * 18} 52V${i === 6 ? 92 : 148}" stroke="var(--slate)" stroke-width="2" opacity=".75"/>`).join("")}
  <path d="M158 104v44" stroke="var(--slate)" stroke-width="2" opacity=".75"/>
  <path d="M152 92l6 6 6-6" stroke="var(--waste)" stroke-width="3" fill="none"/>
  <rect x="40" y="112" width="200" height="12" rx="4" fill="var(--amber)"/>
  <g transform="translate(290 80)"><circle r="34" fill="var(--waste)"/><rect x="-14" y="-14" width="28" height="28" rx="3" fill="#fff"/></g>
  <text x="290" y="140" text-anchor="middle" font-size="12" font-weight="700" fill="var(--waste)">ARRÊT</text>
  <text x="140" y="188" text-anchor="middle" font-size="12" fill="var(--text-2)">Un fil casse : la machine s'arrête seule.</text>
</svg>`;

export const module = {
  id: "jidoka",
  sections: [
    {
      id: "accroche", title: "Une machine qui s'arrête toute seule",
      html: `
        <div class="grid grid-2" style="align-items:center;gap:32px">
          <div>
            <p class="intro">En 1896, Sakichi Toyoda invente un <strong>métier à tisser automatique</strong> qui s'arrête dès qu'un fil casse.
            Plus besoin d'un opérateur par machine pour surveiller : il intervient seulement quand la machine signale un problème.</p>
            <p>Cette idée préfigure le second pilier de la Maison du Lean : le <strong>jidoka</strong>. Plutôt que de laisser un défaut
            avancer dans le flux, on <strong>s'arrête, on alerte et on traite la cause</strong>.</p>
          </div>
          ${loom}
        </div>
        <div class="callout slate"><p><strong>Pourquoi c'est important :</strong> chez un fabricant de livres photo, une couverture montée à l'envers
        oblige à réimprimer le livre, réassembler l'intérieur, recréer la couverture et tout réassembler. Un défaut détecté tard coûte bien plus
        qu'un défaut arrêté à la source.</p></div>`,
    },
    {
      id: "definition", title: "Jidoka : ne jamais transmettre un défaut",
      html: `
        <div class="grid grid-2" style="align-items:center;gap:28px">
          <div>
            <p class="intro"><strong>Arrêter et traiter immédiatement les problèmes</strong>, et contrôler la qualité avant de livrer le bon produit
            à l'étape suivante. Jidoka se traduit par <strong>autonomation</strong> : l'automatisation avec une touche humaine.</p>
            <p>C'est le pilier droit de la Maison du Lean. Il repose sur la <strong>standardisation</strong> : des tâches standardisées définissent
            un haut niveau de qualité et servent de référence pour repérer l'anomalie.</p>
          </div>
          <div class="card" style="padding:12px" data-house></div>
        </div>
        <h3>Trois leviers</h3>
        <div class="grid grid-3">
          <div class="card" style="border-top:6px solid var(--slate)"><span class="chip">1 · Genchi genbutsu</span><h3 style="margin-top:10px">Aller à la source</h3>
            <p style="margin:0">Identifier et résoudre les causes racines des problèmes <strong>sur le terrain</strong>.</p></div>
          <div class="card" style="border-top:6px solid var(--amber)"><span class="chip amber">2 · Andon</span><h3 style="margin-top:10px">Alerter</h3>
            <p style="margin:0">Un affichage visuel ou sonore donne l'état de la ligne et signale <strong>en temps réel</strong> un problème et son emplacement.</p></div>
          <div class="card" style="border-top:6px solid var(--va)"><span class="chip va">3 · Poka-yoke</span><h3 style="margin-top:10px">Prévenir l'erreur</h3>
            <p style="margin:0">Des systèmes <strong>anti-erreur</strong> réduisent les erreurs et améliorent la qualité.</p></div>
        </div>
        <div class="lab" data-lab="line"></div>`,
      mount: (el) => { mountHouseZoom(el.querySelector("[data-house]"), "jidoka"); mountDefectLine(el.querySelector('[data-lab="line"]')); },
    },
    {
      id: "genchi", title: "Genchi genbutsu : aller voir sur le terrain",
      html: `
        <div class="grid grid-2">
          <div class="card"><h3>Genchi genbutsu</h3><ul style="margin:0">
            <li><strong>Aller à la source</strong> : comprendre un problème précisément, sans se fier aux informations fournies par d'autres.</li>
            <li>Récolter les faits pour prendre la bonne décision, établir le consensus et atteindre le but final.</li></ul></div>
          <div class="card"><h3>Gemba et gemba walk</h3><ul style="margin:0">
            <li><strong>Gemba</strong> : « là où ça se passe, là où la valeur se situe ».</li>
            <li><strong>Gemba walk</strong> : aller voir sur le terrain, poser des questions (pourquoi ?) et montrer du respect aux personnes qui font
            le travail, <strong>sans chercher à contrôler la conformité</strong>.</li></ul></div>
        </div>
        <h3>Les intérêts du gemba walk</h3>
        <div class="grid grid-3">
          <div class="card info"><p style="margin:0">Apprécier les améliorations et voir le reste à faire.</p></div>
          <div class="card info"><p style="margin:0">Partager et apporter les outils pour mieux chercher les causes.</p></div>
          <div class="card info"><p style="margin:0">Montrer que les problèmes sont l'affaire de tous, top management compris.</p></div>
        </div>
        <div class="lab" data-lab="gemba"></div>`,
      mount: (el) => mountClassifier(el.querySelector('[data-lab="gemba"]'), {
        title: "Gemba walk : bonne pratique ou pas ?",
        intro: "Un directeur part faire son gemba walk. Pour chaque attitude, est-ce dans l'esprit du genchi genbutsu ?",
        options: [{ v: "oui", label: "Bonne pratique", color: "var(--va)" }, { v: "non", label: "À éviter", color: "var(--waste)" }],
        items: [
          { t: "Demander à l'opératrice de montrer comment elle fait, et pourquoi", a: "oui", why: "Poser des questions et écouter ceux qui font le travail." },
          { t: "Arriver avec une grille d'audit pour noter les écarts au standard", a: "non", why: "Le gemba walk ne cherche pas à contrôler la conformité." },
          { t: "Constater soi-même le défaut sur la pièce, à la machine", a: "oui", why: "Aller à la source plutôt que se fier à un rapport." },
          { t: "Décider des actions depuis le bureau à partir du tableau de bord", a: "non", why: "Sans faits du terrain, on traite souvent le symptôme." },
          { t: "Revenir la semaine suivante pour voir l'effet de l'amélioration", a: "oui", why: "Apprécier les améliorations et voir le reste à faire." },
          { t: "Chercher qui est responsable de l'erreur", a: "non", why: "On cherche la cause, pas un coupable : le respect des personnes est au cœur du Lean." },
        ],
      }),
    },
    {
      id: "andon", title: "L'andon : alerter en temps réel",
      html: `
        <div class="grid grid-2" style="gap:24px;align-items:start">
          <div>
            <p class="intro">Un outil d'information qui avertit <strong>en temps réel, de façon visible et audible</strong>, le responsable qu'une anomalie
            est détectée dans une zone.</p>
            <ul>
              <li>En production : un tableau électronique, l'<strong>andon board</strong>, donne l'état de la ligne et l'emplacement du défaut signalé par l'opérateur.</li>
              <li>Les opérateurs <strong>peuvent arrêter la ligne</strong> si le problème peut toucher la qualité ou la sécurité. Elle repart une fois le problème résolu.</li>
              <li>Un bon andon se lit en 5 secondes : que voit-on, et qui doit réagir ?</li>
            </ul>
          </div>
          <div class="andon-board" aria-label="Les trois statuts d'un andon">
            <div><i style="background:var(--va)"></i><strong>Vert</strong><span>La production ne présente aucun problème.</span></div>
            <div><i style="background:var(--amber)"></i><strong>Orange</strong><span>Un problème mineur s'est produit ou risque de se produire.</span></div>
            <div><i style="background:var(--waste)"></i><strong>Rouge</strong><span>Un problème majeur a eu lieu : la production est arrêtée.</span></div>
          </div>
        </div>
        <div class="lab" data-lab="andon"></div>`,
      mount: (el) => mountClassifier(el.querySelector('[data-lab="andon"]'), {
        title: "Quelle couleur pour l'andon ?",
        intro: "Tu es opérateur. Pour chaque situation, quel statut affiches-tu ?",
        options: [{ v: "vert", label: "Vert", color: "var(--va)" }, { v: "orange", label: "Orange", color: "var(--amber)" }, { v: "rouge", label: "Rouge", color: "var(--waste)" }],
        items: [
          { t: "Le stock de pièces au poste est presque vide", a: "orange", why: "Problème mineur qui risque de se produire : on alerte avant la rupture." },
          { t: "Un collègue s'est blessé à la main sur la presse", a: "rouge", why: "Accident de personne : problème majeur, la production s'arrête." },
          { t: "Tout tourne au rythme prévu", a: "vert", why: "Aucun problème." },
          { t: "Les 3 dernières pièces ont le même défaut, qui partirait chez le client", a: "rouge", why: "La qualité est touchée : l'opérateur arrête la ligne, on ne transmet pas le défaut." },
          { t: "Une vis tombe ; tu en reprends une dans le bac, sans conséquence", a: "vert", why: "Aléa sans effet sur la qualité, la sécurité ou le rythme." },
          { t: "Ta cadence prend du retard sur le takt, sans défaut", a: "orange", why: "Problème mineur : le responsable vient aider avant que la ligne ne s'arrête." },
        ],
      }),
    },
    {
      id: "poka-yoke", title: "Poka-yoke : rendre l'erreur impossible",
      html: `
        <p class="intro">Un dispositif qui permet à l'opérateur d'<strong>éviter les erreurs</strong> : un principe simple mais efficace,
        car <strong>un défaut provient toujours d'une erreur</strong>. Classification de Shigeo Shingo :</p>
        <div class="grid grid-2">
          <div class="card" style="border-top:6px solid var(--waste)"><h3>Fonction de contrôle : empêcher</h3><p style="margin:0">Le dispositif arrête le processus ou bloque l'opération
            dès qu'une anomalie est détectée : l'erreur ne peut pas se produire.</p></div>
          <div class="card" style="border-top:6px solid var(--amber)"><h3>Fonction d'alerte : signaler</h3><p style="margin:0">Le dispositif prévient l'opérateur par un signal lumineux
            ou sonore : il doit réagir pour que le défaut ne passe pas.</p></div>
        </div>
        <h3>Trois méthodes de détection</h3>
        <div class="grid grid-3">
          <div class="card info"><h3>1 · Contact</h3><p style="margin:0">Détecte la forme, la dimension ou la couleur de la pièce par contact physique.
            <span class="muted">Ex. : une carte SIM qui ne se place que dans un sens.</span></p></div>
          <div class="card info"><h3>2 · Valeur fixe</h3><p style="margin:0">Vérifie qu'un nombre défini de gestes, de pièces ou de répétitions est respecté.
            <span class="muted">Ex. : un kit avec le nombre exact de vis.</span></p></div>
          <div class="card info"><h3>3 · Étapes</h3><p style="margin:0">Vérifie que les opérations se déroulent dans l'ordre prévu, sans oubli.
            <span class="muted">Ex. : la check-list du pilote avant le décollage.</span></p></div>
        </div>
        <h3>Les 5 règles</h3>
        <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(170px,1fr))">
          ${[
            ["Ne pas dépenser d'argent", "Des solutions ingénieuses plutôt que complexes et chères."],
            ["La plus simple est la meilleure", "Facile à comprendre, à mettre en place et à utiliser."],
            ["Ne pas les rendre facultatifs", "Intégré au processus de façon obligatoire : sinon on l'ignore."],
            ["Ne pas confondre jauge et détrompeur", "Une jauge indique une valeur ; un détrompeur empêche l'erreur."],
            ["Ne pas laisser décider", "Aucune décision à prendre qui puisse mener à l'erreur."],
          ].map(([a, b], i) => `<div class="card info" style="padding:14px"><span class="mono muted">${i + 1}</span><h4 style="margin:4px 0">${a}</h4><p class="muted" style="margin:0;font-size:.9rem">${b}</p></div>`).join("")}
        </div>
        <div class="lab" data-lab="pk"></div>
        <div class="lab" data-lab="gauge"></div>`,
      mount: (el) => {
        mountClassifier(el.querySelector('[data-lab="pk"]'), {
          title: "Quelle méthode de détection ?",
          options: [{ v: "contact", label: "Contact" }, { v: "valeur", label: "Valeur fixe" }, { v: "etapes", label: "Étapes" }],
          items: [
            { t: "Une prise électrique qui ne se branche que dans un sens", a: "contact", why: "La forme de la pièce empêche la mauvaise position." },
            { t: "Un plateau à 12 alvéoles pour les 12 pièces à monter : il doit être vide à la fin", a: "valeur", why: "Un nombre défini de pièces : s'il en reste, une opération a été oubliée." },
            { t: "Un formulaire en ligne qui n'active « Valider » qu'une fois les étapes précédentes remplies", a: "etapes", why: "Il vérifie l'ordre des opérations, sans oubli." },
            { t: "Un gabarit dans lequel une pièce trop longue ne rentre pas", a: "contact", why: "La dimension est vérifiée par contact physique." },
            { t: "Une visseuse qui compte les serrages et signale s'il en manque un", a: "valeur", why: "Un nombre défini de gestes doit être respecté." },
            { t: "La check-list du pilote avant le décollage", a: "etapes", why: "Les opérations se déroulent dans l'ordre prévu." },
          ],
        });
        mountClassifier(el.querySelector('[data-lab="gauge"]'), {
          title: "Jauge ou détrompeur ?",
          intro: "Règle 4 : une jauge indique une valeur sans bloquer l'erreur ; un détrompeur l'empêche.",
          options: [{ v: "jauge", label: "Jauge" }, { v: "detrompeur", label: "Détrompeur", color: "var(--va)" }],
          items: [
            { t: "Un thermomètre sur le four", a: "jauge", why: "Il indique la température, mais ne bloque rien." },
            { t: "Le chauffage se coupe au-delà d'un seuil de température", a: "detrompeur", why: "L'erreur (surchauffe) devient impossible." },
            { t: "Un lave-linge qui ne démarre pas tant que le hublot n'est pas fermé", a: "detrompeur", why: "Intégré, obligatoire : on ne peut pas se tromper." },
            { t: "Un voyant qui affiche le niveau d'huile", a: "jauge", why: "Information utile, mais l'opérateur peut l'ignorer." },
            { t: "Un connecteur USB qui ne se branche que dans le bon sens", a: "detrompeur", why: "L'utilisateur n'a aucune décision à prendre." },
          ],
        });
      },
    },
    {
      id: "causes", title: "Trouver la cause racine : 5 pourquoi et Ishikawa",
      html: `
        <p class="intro">Arrêter la ligne ne suffit pas : il faut <strong>traiter la cause à la source</strong>, pour que le problème ne revienne pas.
        Deux outils du cœur de la maison s'y emploient.</p>
        <div class="grid grid-2">
          <div class="card"><h3>Les 5 pourquoi</h3><p style="margin:0">Poser cinq fois la question « pourquoi ? » pour remonter à la <strong>cause racine</strong>.
            Une pratique fondamentale du Lean : elle sert aussi à tester une amélioration (apporte-t-elle de la valeur ?).</p></div>
          <div class="card"><h3>Le diagramme d'Ishikawa</h3><p style="margin:0">Structurer la recherche des causes d'un effet, classées par catégories :
            les <strong>5M</strong> (matière, méthode, milieu, matériel, main-d'œuvre), plus un 6<sup>e</sup> M, le <strong>management</strong>.
            Selon les démarches, un M « mesure » peut aussi exister.</p></div>
        </div>
        <div class="lab" data-lab="whys"></div>
        <div class="lab" data-lab="ishikawa"></div>
        <div class="callout"><p><strong>La démarche en 5 étapes :</strong> qualifier l'effet, dessiner l'arête et les branches (5M ou 6M), définir et classer les causes,
        évaluer les branches les plus impactantes, conclure. Sur chaque branche, on demande « pourquoi ? » jusqu'à une cause sur laquelle on peut agir,
        puis on relit à l'envers avec « donc ».</p></div>`,
      mount: (el) => { mountFiveWhys(el.querySelector('[data-lab="whys"]')); mountIshikawa(el.querySelector('[data-lab="ishikawa"]')); },
    },
    {
      id: "quiz", title: "Teste-toi",
      html: `
        <p class="intro">Six questions au format de l'examen : le nombre de réponses attendues est indiqué, et <strong>1 point seulement si tout est juste</strong>.</p>
        <div class="quiz" data-quiz></div>
        <div class="q-actions" data-quiz-end></div>`,
      mount: (el) => mountModuleQuiz(el, "jidoka", ["jidoka", "jidoka", "jidoka", "jidoka"]),
    },
    {
      id: "retenir", title: "À retenir",
      html: `
        <div class="takeaways">
          <div class="card takeaway"><p><strong>Ne jamais transmettre un défaut.</strong> Le jidoka (autonomation) arrête et traite immédiatement les problèmes.
          Trois leviers : <strong>genchi genbutsu, andon, poka-yoke</strong>, sur la base de la <strong>standardisation</strong>.</p></div>
          <div class="card takeaway"><p><strong>Aller voir, alerter.</strong> Genchi genbutsu : constater les faits sur le terrain, sans contrôler la conformité.
          Andon : vert, orange, rouge ; l'opérateur peut arrêter la ligne.</p></div>
          <div class="card takeaway"><p><strong>Rendre l'erreur impossible.</strong> Poka-yoke : fonction de contrôle ou d'alerte ; détection par contact,
          valeur fixe ou étapes. Simple, pas cher, obligatoire, un détrompeur plutôt qu'une jauge.</p></div>
          <div class="card takeaway"><p><strong>Traiter la cause racine.</strong> 5 pourquoi et Ishikawa (5M + management) ; on vérifie la chaîne avec le test du « donc ».</p></div>
        </div>
        <div class="card next-module" style="margin-top:28px">
          <div><span class="eyebrow">Et maintenant ?</span><h3 style="margin:0">S'entraîner sur le jidoka en conditions d'examen</h3></div>
          <a class="btn btn-primary" href="#/examen?module=jidoka">Examen blanc ciblé →</a>
        </div>`,
    },
  ],
};
