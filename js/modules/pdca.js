// Module « Le PDCA » (Jour 2) : la roue de Deming, le mode pompier, PDCA ou DMAIC, la méthode en 7 étapes et sa boîte à outils.
import { mountStepPath, mountPompier, mountCauseMatrix, efMatrixSVG, EF_IDEAS, mountPitfalls, mountToolMatch } from "../labs/ameliorer.js";
import { mountClassifier } from "../labs/classify.js";
import { mountModuleQuiz } from "../moduleQuiz.js";

const PH = [
  ["P", "Plan", "Planifier", "Décrire le problème, fixer l'objectif, chercher les causes, choisir les actions.", "var(--va)"],
  ["D", "Do", "Faire", "Mettre en œuvre les actions, si possible d'abord à petite échelle.", "var(--slate)"],
  ["C", "Check", "Vérifier", "Mesurer les résultats et les comparer à l'objectif.", "var(--amber)"],
  ["A", "Act", "Agir", "Standardiser ce qui marche, partager, et préparer le tour suivant.", "var(--slate-2)"],
];

const wheel = `
<svg viewBox="0 0 220 220" class="pdca-wheel" role="img" aria-label="La roue du PDCA : Plan, Do, Check, Act, un cycle sans fin">
  ${PH.map(([l, , , , c], i) => {
    const a0 = (i - 1) * Math.PI / 2, a1 = i * Math.PI / 2, R = 92, cx = 110, cy = 110;
    const p = (a) => `${cx + R * Math.cos(a)} ${cy + R * Math.sin(a)}`;
    const m = (a0 + a1) / 2;
    return `<path d="M${cx} ${cy} L${p(a0)} A${R} ${R} 0 0 1 ${p(a1)} Z" fill="${c}" stroke="var(--surface)" stroke-width="4"/>
      <text x="${cx + 50 * Math.cos(m)}" y="${cy + 50 * Math.sin(m) + 12}" text-anchor="middle" font-family="Poppins" font-weight="700" font-size="34" fill="#fff">${l}</text>`;
  }).join("")}
  <circle cx="110" cy="110" r="22" fill="var(--surface)"/>
  <path d="M110 98 a12 12 0 1 1 -11.5 8.5" fill="none" stroke="var(--heading)" stroke-width="3" stroke-linecap="round"/>
  <path d="M93.5 109 l5.5 -6.5 l5.5 6" fill="none" stroke="var(--heading)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

const STEPS = [
  { tag: "P", t: "Décrire le problème", s: "QQOQCCP", body: `<p style="margin:0"><strong>De quoi parle-t-on, factuellement ?</strong> On part du terrain et des faits, pas des opinions.
    Outil : le <strong>QQOQCCP</strong>, puis on résume le problème en une ou deux phrases.</p>` },
  { tag: "P", t: "Fixer l'objectif", s: "SMART", body: `<p style="margin:0"><strong>Quel résultat, de combien, pour quand ?</strong> Un objectif <strong>SMART</strong>, défini avec le sponsor.
    Pas plus de 2 à 3 objectifs.</p>` },
  { tag: "P", t: "Trouver les causes racines", s: "Brainstorming · Ishikawa · 5 pourquoi", body: `<p style="margin:0"><strong>Pourquoi le problème existe-t-il ?</strong> On produit des causes en groupe (brainstorming),
    on les classe par familles (Ishikawa, 5M + management) et on creuse avec les 5 pourquoi, jusqu'à une cause sur laquelle on peut agir.</p>` },
  { tag: "P", t: "Choisir les causes à traiter", s: "Matrice de cause à effet", body: `<p style="margin:0"><strong>Sur lesquelles agir en premier ?</strong> La <strong>matrice de cause à effet</strong>
    note chaque cause selon des critères pondérés ; on retient les totaux les plus élevés.</p>` },
  { tag: "P", t: "Choisir et planifier les actions", s: "Brainstorming · efficacité-faisabilité", body: `<p style="margin:0"><strong>Quelles actions, qui, pour quand ?</strong> Un brainstorming de solutions,
    puis la <strong>matrice efficacité-faisabilité</strong> pour les prioriser. Chaque action a un responsable et une échéance.</p>` },
  { tag: "C", t: "Définir les indicateurs", s: "Quoi · comment · cible", body: `<p style="margin:0"><strong>Comment saura-t-on que l'action a marché ?</strong> Au moins <strong>un indicateur par action</strong>,
    défini avant d'agir : quoi mesurer, comment, avec quelle cible et à quelle fréquence.</p>` },
  { tag: "A", t: "Définir les standards", s: "Standard (Standard Work)", body: `<p style="margin:0"><strong>Comment garder le gain ?</strong> Au moins <strong>un standard par action</strong> :
    c'est la cale qui empêche la roue de redescendre.</p>` },
];

export const module = {
  id: "pdca",
  sections: [
    {
      id: "roue", title: "La roue de l'amélioration continue",
      html: `
        <p class="intro">Les 5S et le standard stabilisent. Pour <strong>améliorer</strong>, le Lean utilise un cycle simple, répété sans fin :
        <strong>Plan, Do, Check, Act</strong>. On l'appelle la <strong>roue de Deming</strong>, qui l'a popularisée (on parle aussi de cycle de Shewhart, son inventeur).</p>
        <div class="pdca-intro">
          ${wheel}
          <div class="pdca-ph">${PH.map(([l, en, frn, d, c]) => `<div class="pdca-ph-i"><span style="background:${c}">${l}</span><p><strong>${en} · ${frn}.</strong> ${d}</p></div>`).join("")}</div>
        </div>
        <p>Le PDCA est un <strong>outil du kaizen</strong> et un état d'esprit à appliquer à chacune de nos actions. Il se décline en méthodes de résolution de problèmes.</p>
        <div class="grid grid-2">
          <div class="card"><span class="eyebrow">Enjeu 1 · Apprendre</span><p style="margin:0">Résoudre des problèmes de plus en plus complexes.</p></div>
          <div class="card"><span class="eyebrow">Enjeu 2 · S'améliorer</span><p style="margin:0">Développer l'autonomie de chaque collaborateur.</p></div>
        </div>
        <div class="quote">« Environ 90 % des problèmes du gemba peuvent être résolus tout de suite. »<cite>Masaaki Imai</cite></div>
        <h3>Pourquoi adopter le PDCA ?</h3>
        <div class="obj-row">${[["1", "Une boucle courte : chaque action dure d'une semaine à deux mois"], ["2", "Un outil très simple à utiliser"], ["3", "Un système participatif : toutes les équipes proposent"],
          ["4", "Une culture itérative : pas à pas, jour après jour"], ["5", "Tout le monde impliqué dans le progrès quotidien"]].map(([i, t]) => `<div class="obj"><span class="obj-i" aria-hidden="true">${i}</span>${t}</div>`).join("")}</div>
        <div class="callout"><p><strong>Une démarche scientifique.</strong> Le PDCA crée de la connaissance au plus près du terrain.
        Mettre un problème en évidence, c'est une occasion d'accélérer : de la résolution des problèmes naît le progrès.</p></div>`,
    },
    {
      id: "pompier", title: "Le mode pompier",
      html: `
        <div class="lab" data-lab="pompier"></div>
        <div class="lab" data-lab="skip"></div>`,
      mount: (el) => {
        mountPompier(el.querySelector('[data-lab="pompier"]'));
        mountClassifier(el.querySelector('[data-lab="skip"]'), {
          title: "Quelle phase a été sautée ?",
          intro: "Six équipes racontent leur démarche. Laquelle est allée au bout du cycle ?",
          options: [{ v: "d", label: "Il manque le Do" }, { v: "c", label: "Il manque le Check" }, { v: "a", label: "Il manque l'Act" }, { v: "ok", label: "Cycle complet", color: "var(--va)" }],
          items: [
            { t: "Un beau plan d'actions a été écrit il y a trois mois ; aucune action n'a commencé", a: "d", why: "Un Plan sans Do : c'est de l'incantation." },
            { t: "On a changé trois réglages cette semaine, sans mesurer le taux de rebut avant ni après", a: "c", why: "Sans Check, impossible de savoir ce qui a marché." },
            { t: "Le nouveau rangement a fait baisser les erreurs de 40 %, mais rien n'est écrit et l'équipe de nuit l'ignore", a: "a", why: "Sans standard ni partage, le gain va se perdre." },
            { t: "On teste sur une ligne, on mesure, on écrit le standard et on le présente aux autres lignes", a: "ok", why: "Les quatre phases, avec la capitalisation." },
            { t: "Chaque matin, une nouvelle idée est lancée sans regarder si celle de la veille a marché", a: "c", why: "On enchaîne les Do sans Check : l'équipe s'épuise." },
            { t: "Le suivi montre l'objectif atteint ; le dossier est classé sans mettre à jour les fiches de poste", a: "a", why: "L'Act manque : le résultat n'est pas ancré dans la marche courante." },
          ],
        });
      },
    },
    {
      id: "usages", title: "Deux usages, et quand passer au DMAIC",
      html: `
        <div class="grid grid-2">
          <div class="card"><span class="eyebrow">1 · Suivre des actions simples</span><ul style="margin:0">
            <li>Un plan d'actions de progrès = une liste de PDCA : <strong>un PDCA par action</strong>.</li>
            <li>Il garantit d'aller au bout, seul ou en équipe ; chacun a ses PDCA, à tous les niveaux.</li>
            <li>Vérification et standardisation ancrent le progrès dans la marche courante.</li></ul></div>
          <div class="card"><span class="eyebrow">2 · Mener un projet d'amélioration</span><ul style="margin:0">
            <li>Quatre phases, une <strong>méthode en 7 étapes</strong> et un outil par étape.</li>
            <li>Porté par un chef de projet.</li>
            <li>Pour résoudre des problèmes simples et installer une culture d'amélioration continue.</li></ul></div>
        </div>
        <h3>Projet simple ou projet complexe ?</h3>
        <div class="table-wrap table-fit"><table class="data">
          <thead><tr><th></th><th>PDCA · projet simple</th><th>DMAIC · projet complexe</th></tr></thead>
          <tbody>
            <tr><td>Durée</td><td>1 à 3 mois environ</td><td>6 à 9 mois environ</td></tr>
            <tr><td>Équipe</td><td>Petite, issue d'un même service, facile à réunir</td><td>Élargie, transversale : plusieurs services, sites ou entités</td></tr>
            <tr><td>Ressources</td><td>Peu de moyens humains et financiers ; un chef de projet au temps limité</td><td>Ressources importantes, pour un problème critique</td></tr>
            <tr><td>Enjeux</td><td>Progrès local et rapide</td><td>Majeurs, fort impact organisationnel, rupture nécessaire pour les clients</td></tr>
          </tbody></table></div>
        <div class="lab" data-lab="which"></div>`,
      mount: (el) => mountClassifier(el.querySelector('[data-lab="which"]'), {
        title: "PDCA ou DMAIC ?",
        options: [{ v: "p", label: "PDCA", color: "var(--va)" }, { v: "d", label: "DMAIC", color: "var(--slate)" }],
        items: [
          { t: "Réduire les erreurs de saisie d'un service de six personnes, en deux mois", a: "p", why: "Petite équipe, même service, quelques semaines : un PDCA." },
          { t: "Refondre la logistique de trois sites pour un problème critique de livraison", a: "d", why: "Transversal, enjeu majeur, ressources importantes : DMAIC." },
          { t: "Un problème de variabilité complexe, qui demande une analyse statistique sur huit mois", a: "d", why: "Projet complexe et long : DMAIC." },
          { t: "Suivre l'action « ranger le local d'archives » du plan d'actions de l'équipe", a: "p", why: "Une action simple : un PDCA par action." },
          { t: "Un enjeu majeur pour les clients, avec une équipe élargie et un fort impact sur l'organisation", a: "d", why: "Enjeux et équipe d'un projet complexe." },
        ],
      }),
    },
    {
      id: "etapes", title: "Sept étapes, un outil par étape",
      html: `
        <p class="intro">Pour mener un projet, le PDCA se déroule en <strong>7 étapes</strong>, avec <strong>un outil par étape</strong>.
        Les cinq premières construisent le Plan ; le Do se joue ensuite sur le terrain.</p>
        <div class="lab" data-lab="steps"></div>
        <div class="callout slate"><p><strong>Et le Do ?</strong> Après l'atelier, sur le terrain : on met le plan en œuvre (Do), on mesure avec les indicateurs de l'étape 6 (Check),
        puis on déploie les standards de l'étape 7 (Act).</p></div>
        <h3>Cinq réflexes pour un PDCA efficace</h3>
        <div class="grid grid-2">
          ${[["Partir du terrain", "Aller voir sur place et partir des faits, pas des opinions (gemba)."], ["Un problème, un objectif", "Le problème en une phrase, un objectif SMART, pas plus de 2 à 3 objectifs."],
            ["Chercher la cause racine", "Demander « pourquoi ? » jusqu'à une cause sur laquelle on peut agir."], ["Peu d'actions, bien suivies", "Prioriser, puis un responsable, une échéance et un indicateur par action."],
            ["Boucler le cycle", "Mesurer, puis standardiser et partager : sans Check ni Act, on retombe en mode pompier."]]
            .map(([t, d], i) => `<div class="card info"><span class="eyebrow">${i + 1} · ${t}</span><p style="margin:0;font-size:.92rem">${d}</p></div>`).join("")}
        </div>
        <div class="lab" data-lab="tool"></div>`,
      mount: (el) => {
        mountStepPath(el.querySelector('[data-lab="steps"]'), {
          title: "Le PDCA en 7 étapes", intro: "Touche chaque étape : la question à se poser et l'outil.", steps: STEPS,
          loop: "↺ Puis Do sur le terrain, et un nouveau tour de roue",
        });
        mountToolMatch(el.querySelector('[data-lab="tool"]'), {
          title: "À quelle étape sert cet outil ?",
          intro: "Glisse chaque outil sur son étape, ou touche un outil puis une case. Touche un outil placé pour le reprendre.",
          steps: STEPS,
          tools: [
            { t: "QQOQCCP", a: 0, why: "Décrire le problème avec des faits." },
            { t: "Objectif SMART", a: 1, why: "Fixer un objectif mesurable et daté." },
            { t: "Diagramme d'Ishikawa", a: 2, why: "Classer les causes possibles par familles, puis creuser avec les 5 pourquoi." },
            { t: "Matrice de cause à effet", a: 3, why: "Choisir les causes à traiter en premier." },
            { t: "Matrice efficacité-faisabilité", a: 4, why: "Prioriser les actions." },
            { t: "Fiche indicateur : quoi, comment, cible", a: 5, why: "Préparer le Check." },
            { t: "Standard au poste", a: 6, why: "L'Act : garder le gain." },
          ],
        });
      },
    },
    {
      id: "decrire", title: "Décrire le problème, fixer l'objectif",
      html: `
        <h3>Étape 1 · Le QQOQCCP</h3>
        <div class="table-wrap table-fit"><table class="data">
          <thead><tr><th>Question</th><th>On décrit…</th><th>Questions à se poser</th></tr></thead>
          <tbody>
            ${[["Quoi ?", "Le problème, l'activité, le risque", "De quoi s'agit-il ? Qu'observe-t-on ?"], ["Qui ?", "Les personnes concernées, les parties prenantes", "Qui est concerné ? Qui a détecté le problème ?"],
              ["Où ?", "Les lieux, les machines", "Sur quel poste, quelle machine ?"], ["Quand ?", "La date, la fréquence, la durée", "À quel moment ? Depuis quand ? À quelle fréquence ?"],
              ["Comment ?", "Les méthodes, les modes opératoires", "De quelle manière ? Dans quelles conditions ?"], ["Combien ?", "Les coûts, les moyens, l'ampleur", "À quel coût ? Combien de cas ?"],
              ["Pourquoi ?", "Les raisons, les objectifs", "Dans quel but ? (à poser pour chaque lettre)"]]
              .map(([q, d, a]) => `<tr><td><strong>${q}</strong></td><td>${d}</td><td>${a}</td></tr>`).join("")}
          </tbody></table></div>
        <div class="callout"><p>Une fois l'outil utilisé, on <strong>résume le problème en une ou deux phrases</strong>, avec des faits chiffrés.</p></div>
        <h3>Étape 2 · L'objectif SMART</h3>
        <div class="smart-row">${[["S", "Spécifique", "Lié au projet, précis, sans équivoque."], ["M", "Mesurable", "Suivi par des indicateurs factuels."], ["A", "Atteignable", "Réalisable : pas d'utopie."],
          ["R", "Réaliste", "Tient compte du contexte et des ressources."], ["T", "Temporel", "Un début et une fin."]].map(([l, t, d]) => `<div class="smart"><span>${l}</span><strong>${t}</strong><small>${d}</small></div>`).join("")}</div>
        <p><strong>Comment s'en servir :</strong> écrire l'objectif comme il vient, vérifier chaque lettre, corriger. Le définir avec le sponsor, et ne pas multiplier les objectifs : 2 à 3 au maximum.</p>
        <div class="lab" data-lab="smart"></div>`,
      mount: (el) => mountClassifier(el.querySelector('[data-lab="smart"]'), {
        title: "Cet objectif est-il SMART ?",
        options: [{ v: "y", label: "SMART", color: "var(--va)" }, { v: "n", label: "Pas SMART", color: "var(--waste)" }],
        items: [
          { t: "« Améliorer l'accueil des clients. »", a: "n", why: "Ni mesurable, ni daté." },
          { t: "« Réduire l'attente moyenne au guichet de 12 à 5 minutes d'ici fin juin, avec l'équipe actuelle. »", a: "y", why: "Précis, chiffré, réaliste et daté." },
          { t: "« Zéro réclamation, dès demain, sur tous nos produits. »", a: "n", why: "Ni atteignable, ni réaliste." },
          { t: "« Faire passer les dossiers complets de 70 % à 90 % en 4 mois, au service des admissions. »", a: "y", why: "Toutes les lettres sont vérifiées." },
          { t: "« Diminuer les retards le plus possible. »", a: "n", why: "Pas de cible, pas d'échéance." },
          { t: "« Baisser les rebuts de la ligne 2 de 6 % à 3 % d'ici 3 mois, sans investissement. »", a: "y", why: "Spécifique, mesurable, réaliste, temporel." },
        ],
      }),
    },
    {
      id: "causes", title: "Trouver et prioriser les causes",
      html: `
        <h3>Étape 3 · Produire des idées : le brainstorming</h3>
        <div class="grid grid-2">
          <div class="card"><span class="eyebrow">Six règles d'or</span><ol style="margin:0">
            <li>Penser librement</li><li>Toutes les idées ont la même valeur</li><li>Ne pas critiquer</li>
            <li>Une idée = un post-it</li><li>Rebondir sur les idées des autres</li><li>Énoncer chaque idée</li></ol></div>
          <div class="card"><span class="eyebrow">Quatre étapes</span><ol style="margin:0">
            <li>Poser l'objectif de la séance et le sujet</li><li>Déballer les idées au tableau, sans les filtrer</li>
            <li>Les regrouper en familles (diagramme d'affinité)</li><li>Supprimer les doublons, regrouper si besoin</li></ol></div>
        </div>
        <p>Les causes se classent ensuite avec le <strong>diagramme d'Ishikawa</strong> (matière, méthode, milieu, matériel, main-d'œuvre, plus le management),
        et l'on creuse chaque branche avec les <strong>5 pourquoi</strong>. <a href="#/module/jidoka">Revoir ces deux outils dans le module Jidoka →</a></p>
        <h3>Étape 4 · Choisir les causes à traiter</h3>
        <div class="lab" data-lab="mx"></div>
        <div class="card info"><span class="eyebrow">Pour aller plus loin · l'AMDEC</span><p style="margin:0">L'analyse des modes de défaillance, de leurs effets et de leur criticité
        classe les risques par <strong>criticité (RPN) = fréquence × gravité × détection</strong> : on traite d'abord les plus critiques.</p></div>`,
      mount: (el) => mountCauseMatrix(el.querySelector('[data-lab="mx"]')),
    },
    {
      id: "actions", title: "Choisir les actions",
      html: `
        <p class="intro">Étape 5 : après un brainstorming de solutions, la <strong>matrice efficacité-faisabilité</strong> hiérarchise les idées.
        Chaque membre de l'équipe les cote sur une échelle <strong>définie à l'avance</strong> (première étape, à valider avec ceux qui utiliseront la matrice).
        Elle filtre les actions sans efficacité réelle ou trop compliquées.</p>
        <div class="ef-wrap">
          ${efMatrixSVG()}
          <ol class="ef-list">${EF_IDEAS.map((i) => `<li><strong>${i.t}</strong><small>efficacité ${i.e} · faisabilité ${i.f}</small></li>`).join("")}</ol>
        </div>
        <p class="muted" style="font-size:.85rem">Exemple fictif, suite du cas de l'entrepôt. Légende d'échelle possible : efficacité 4 = au moins 30 % d'erreurs en moins.</p>
        <div class="lab" data-lab="ef"></div>`,
      mount: (el) => mountClassifier(el.querySelector('[data-lab="ef"]'), {
        title: "Que faire de chaque idée ?",
        options: [{ v: "go", label: "Lancer", color: "var(--va)" }, { v: "mod", label: "Facile mais modeste", color: "var(--amber)" }, { v: "no", label: "Écarter", color: "var(--waste)" }],
        items: EF_IDEAS.map((i) => ({ t: `${i.n}. ${i.t}`, a: i.e >= 3 && i.f >= 3 ? "go" : i.f >= 3 ? "mod" : "no",
          why: i.e >= 3 && i.f >= 3 ? "Efficace et faisable : on la lance." : i.f >= 3 ? "Facile, mais son effet est limité : à garder en complément." : "Trop difficile à mettre en œuvre pour son effet : on l'écarte." })),
      }),
    },
    {
      id: "verifier", title: "Vérifier, standardiser, partager",
      html: `
        <div class="grid grid-2">
          <div class="card"><span class="eyebrow">Étape 6 · Les indicateurs</span><ul style="margin:0">
            <li><strong>Au moins un indicateur par action</strong>, défini avant d'agir.</li>
            <li>Il compare le résultat à la situation initiale.</li>
            <li>Quoi mesurer, comment, avec quelle cible, à quelle fréquence.</li>
            <li>Objectif non atteint ? Le plan a-t-il été suivi ? Était-il efficace ?</li></ul></div>
          <div class="card"><span class="eyebrow">Étape 7 · Les standards</span><ul style="margin:0">
            <li><strong>Au moins un standard par action</strong> : la cale de la roue.</li>
            <li>Identifier les meilleures pratiques, les documenter visuellement, les déposer au poste, former.</li>
            <li>Partager : le <strong>yokoten</strong> transfère la bonne pratique aux autres processus ; le <strong>REX</strong> capitalise l'expérience.</li></ul></div>
        </div>
        <div class="table-wrap table-fit"><table class="data">
          <thead><tr><th colspan="2">Exemple de fiche indicateur (cas fictif de l'entrepôt)</th></tr></thead>
          <tbody>${[["Quoi mesurer", "Part des commandes préparées avec une erreur"], ["Comment", "Erreurs signalées ÷ commandes expédiées × 100, depuis le logiciel"], ["Situation initiale", "4 %"],
            ["Cible", "1 % dans 4 mois"], ["Fréquence", "Chaque semaine"], ["Responsable et affichage", "Chef d'équipe, sur le tableau de l'AIC"]].map(([a, b]) => `<tr><td><strong>${a}</strong></td><td>${b}</td></tr>`).join("")}</tbody></table></div>
        <div class="lab" data-lab="pit"></div>
        <h3>La démarche Toyota en 8 étapes</h3>
        <p>Les 7 étapes de ce module reprennent la démarche de résolution de problème de Toyota :</p>
        <div class="table-wrap"><table class="data toy">
          <thead><tr><th>Démarche Toyota</th><th>Méthode en 7 étapes</th></tr></thead>
          <tbody>${[["1. Clarifier le problème", "1. Décrire le problème", "P"], ["2. Décomposer le problème", "Comprise dans l'étape 1", "P"], ["3. Fixer la cible", "2. Fixer l'objectif", "P"],
            ["4. Analyser la cause racine", "3. Causes racines · 4. Causes à traiter", "P"], ["5. Développer des contre-mesures", "5. Choisir et planifier les actions", "P"],
            ["6. Mettre en œuvre", "Sur le terrain", "D"], ["7. Suivre les résultats", "6. Définir les indicateurs", "C"], ["8. Standardiser et partager", "7. Définir les standards", "A"]]
            .map(([a, b, c]) => `<tr><td><span class="sp-tag sp-${c.toLowerCase()}">${c}</span>${a}</td><td>${b}</td></tr>`).join("")}</tbody></table></div>
        <div class="grid grid-2">
          <div class="card info"><span class="eyebrow">Décomposer</span><p style="margin:0">Découper un problème trop large (par ligne, par défaut, par période) pour traiter d'abord le morceau le plus important.</p></div>
          <div class="card info"><span class="eyebrow">Contre-mesure</span><p style="margin:0">L'action menée contre une cause racine. Toyota dit contre-mesure plutôt que solution : <strong>son effet reste à vérifier</strong>.</p></div>
        </div>`,
      mount: (el) => mountPitfalls(el.querySelector('[data-lab="pit"]')),
    },
    {
      id: "quiz", title: "Teste-toi",
      html: `
        <p class="intro">Six questions au format de l'examen : le nombre de réponses attendues est indiqué, et <strong>1 point seulement si tout est juste</strong>.</p>
        <div class="quiz" data-quiz></div>
        <div class="q-actions" data-quiz-end></div>`,
      mount: (el) => mountModuleQuiz(el, "pdca", ["pdca", "pdca", "pdca", "pdca"]),
    },
    {
      id: "retenir", title: "À retenir",
      html: `
        <div class="takeaways">
          <div class="card takeaway"><p><strong>Un cycle sans fin.</strong> Plan, Do, Check, Act (roue de Deming) : chaque tour ancre un nouveau standard et prépare le suivant.</p></div>
          <div class="card takeaway"><p><strong>Pas de mode pompier.</strong> Plan seul : de l'incantation. Sans Check : on s'épuise. Sans Act : le gain se perd.</p></div>
          <div class="card takeaway"><p><strong>Simple ou complexe ?</strong> PDCA pour un projet simple (1 à 3 mois, petite équipe), DMAIC pour un projet complexe (6 à 9 mois, transversal).</p></div>
          <div class="card takeaway"><p><strong>7 étapes, un outil par étape.</strong> QQOQCCP, SMART, brainstorming, Ishikawa et 5 pourquoi, matrice de cause à effet,
          matrice efficacité-faisabilité, indicateurs, standards.</p></div>
          <div class="card takeaway"><p><strong>Un indicateur et un standard par action.</strong> Définis avant d'agir pour l'un, après avoir vérifié pour l'autre.</p></div>
        </div>`,
    },
  ],
};
