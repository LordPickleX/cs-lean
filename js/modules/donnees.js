// Module « Utilisation des données » (Jour 5) : plan de collecte, loi normale et normalité, cartes de contrôle,
// plan d'expériences et qualification du système de mesure (Gage R&R).
import { mountStepPath } from "../labs/ameliorer.js";
import { mountClassifier } from "../labs/classify.js";
import { mountCalcCheck } from "../labs/cartographier.js";
import { mountNormalArea, mountControlChart, mountDoe } from "../labs/sixsigma.js";
import { mountModuleQuiz } from "../moduleQuiz.js";

const COLLECT = [
  { t: "Identifier les X et les Y", s: "1 à 2 semaines · équipe projet", body: `<p style="margin:0">Qu'est-ce que l'on veut améliorer (Y) et qu'est-ce qui peut l'influencer (X) ?
    On s'appuie sur un brainstorming (Ishikawa) ou sur la cartographie du processus.</p>` },
  { t: "Établir le plan de collecte", s: "2 à 3 jours · équipe projet", body: `<p style="margin:0">Pour chaque X et chaque Y : comment le mesurer, avec quel instrument, où, quand, combien de fois, par qui.
    On vérifie que les données permettront les analyses prévues.</p>` },
  { t: "Préparer l'application opérationnelle", s: "3 à 5 jours · équipe projet", body: `<p style="margin:0">On récapitule toutes les données dans un tableau, avec leurs modalités,
    on prépare les feuilles de relevé et on forme ceux qui collectent. Tout est prêt <strong>avant</strong> d'aller sur le terrain.</p>` },
  { t: "Réaliser la collecte", s: "3 à 6 semaines · production et équipe projet", body: `<p style="margin:0">On collecte en évitant les erreurs classiques : unités mélangées, cases vides,
    relevés « arrangés ». On vérifie les premières données au plus tôt (penser PDCA).</p>` },
];

export const module = {
  id: "donnees",
  sections: [
    {
      id: "plan", title: "Le plan de collecte",
      html: `
        <p class="intro">Dans un projet Six Sigma, on décide à partir des données. Encore faut-il collecter les bonnes, de la bonne façon :
        c'est le rôle du <strong>plan de collecte</strong>, écrit avant toute mesure.</p>
        <div class="grid grid-2">
          <div class="card"><span class="eyebrow">Les risques</span><ul style="margin:0">
            <li><strong>Sous-estimer l'écriture du plan :</strong> collecte mal ciblée, consignes floues, personnes non formées.</li>
            <li><strong>Sous-estimer la complexité :</strong> vouloir tout mesurer, ne pas échantillonner, oublier les contraintes des opérations.</li></ul></div>
          <div class="card"><span class="eyebrow">Les clés du succès</span><ul style="margin:0">
            <li><strong>S'appuyer sur l'équipe :</strong> elle connaît les facteurs importants et les données qui existent déjà.</li>
            <li><strong>Préparer :</strong> finir le plan avant de collecter, l'expliquer, vérifier qu'il sert les analyses prévues.</li></ul></div>
        </div>
        <div class="callout waste"><p><strong>Si ces risques se réalisent :</strong> données inexploitables à recollecter, retards et surcoûts, analyses faussées
        (on retient les mauvaises causes), équipes perturbées qui perdent confiance dans le projet.</p></div>
        <div class="lab" data-lab="steps"></div>
        <p>Pour un projet DMAIC de 6 à 9 mois, le plan de collecte occupe <strong>5 à 9 semaines</strong> : environ un cinquième du projet.</p>`,
      mount: (el) => mountStepPath(el.querySelector('[data-lab="steps"]'), { title: "Collecter en quatre étapes", intro: "Touche chaque étape pour le détail.", steps: COLLECT }),
    },
    {
      id: "contenu", title: "Quelles données, et comment ?",
      html: `
        <div class="grid grid-3">
          <div class="card info"><span class="eyebrow">Données historiques</span><p style="margin:0">Archives, rapports, bases : peu coûteuses à obtenir, longues à trier. Ne pas tout vouloir analyser.</p></div>
          <div class="card info"><span class="eyebrow">Nouvel échantillon</span><p style="margin:0">Un compromis entre coût et visibilité. Bien calculer sa taille.</p></div>
          <div class="card info"><span class="eyebrow">Toute la population</span><p style="margin:0">Une visibilité complète, mais beaucoup de temps, d'instruments et d'observation.</p></div>
        </div>
        <h3>Le tableau de collecte</h3>
        <p>Pour chaque donnée : son <strong>nom et son unité</strong>, si elle est <strong>déjà suivie</strong>, sa <strong>source</strong> (Input, Process ou Output),
        son <strong>type</strong> (continue ou discrète), la <strong>fréquence</strong>, le <strong>lieu</strong>, l'<strong>instrument</strong> et la personne qui la relève.</p>
        <div class="grid grid-2">
          <div class="card info ss-fiche"><span class="eyebrow">Exemple · colis livrés en retard</span><dl><dt>Suivie ?</dt><dd>oui</dd><dt>Source</dt><dd>Output</dd><dt>Type</dt><dd>discrète</dd><dt>Fréquence</dt><dd>chaque jour</dd><dt>Lieu</dt><dd>quai d'expédition</dd><dt>Instrument</dt><dd>logiciel de suivi</dd><dt>Qui ?</dt><dd>chef de quai</dd></dl></div>
          <div class="card info ss-fiche"><span class="eyebrow">Exemple · temps de préparation (min)</span><dl><dt>Suivie ?</dt><dd>non</dd><dt>Source</dt><dd>Process</dd><dt>Type</dt><dd>continue</dd><dt>Fréquence</dt><dd>30 commandes par jour</dd><dt>Lieu</dt><dd>zone de préparation</dd><dt>Instrument</dt><dd>chronomètre</dd><dt>Qui ?</dt><dd>équipe projet</dd></dl></div>
        </div>
        <div class="callout"><p><strong>Les facteurs de répartition</strong> permettent de découper les données ensuite : par <strong>organisation</strong> (site, atelier, équipe),
        par <strong>temps</strong> (mois, jour, heure), par <strong>espace</strong> (pays, région). On les note avec chaque relevé, sinon il sera trop tard.</p></div>
        <div class="lab" data-lab="iop"></div>`,
      mount: (el) => mountClassifier(el.querySelector('[data-lab="iop"]'), {
        title: "Input, Process ou Output ?", intro: "Projet : <strong>réduire les retards de livraison d'un entrepôt</strong>. D'où vient chaque donnée ?",
        options: [{ v: "i", label: "Input" }, { v: "p", label: "Process" }, { v: "o", label: "Output" }],
        items: [
          { t: "Le nombre de colis reçus des fournisseurs par jour", a: "i", why: "Ce qui entre dans le processus." },
          { t: "La qualité des étiquettes des fournisseurs à la réception", a: "i", why: "Une caractéristique de ce qui entre." },
          { t: "Le temps de préparation d'une commande", a: "p", why: "Une mesure prise pendant le processus." },
          { t: "Le nombre de préparateurs présents", a: "p", why: "Une condition de fonctionnement du processus." },
          { t: "Le délai entre la commande et la livraison", a: "o", why: "Le résultat vu par le client." },
          { t: "Le nombre de colis livrés en retard", a: "o", why: "Un résultat du processus : le Y du projet." },
        ],
      }),
    },
    {
      id: "normale", title: "La loi normale, encore",
      html: `
        <p>Pour des données continues, la loi normale sert de repère. On mesure l'écart à la moyenne en nombre d'écarts-types : <span class="mono">z = (x − µ) ÷ σ</span>,
        puis on lit la probabilité dans la table de la loi normale.</p>
        <div class="lab" data-lab="area"></div>
        <div class="lab" data-lab="z"></div>`,
      mount: (el) => {
        mountNormalArea(el.querySelector('[data-lab="area"]'));
        mountCalcCheck(el.querySelector('[data-lab="z"]'), {
          title: "Choisir un fournisseur de sangles",
          intro: `<p>Une sangle doit supporter <strong>au moins 176 kg</strong>, et l'on exige que <strong>99 %</strong> des sangles y parviennent.
            Un fournisseur annonce une résistance moyenne de <strong>200 kg</strong>, avec un écart-type de <strong>8 kg</strong>. Raisonne à court terme, puis à long terme.</p>`,
          rows: [
            { label: "Valeur de z pour 176 kg", unit: "", ans: -3, tol: 0.01, sol: "z = (176 − 200) ÷ 8 = <strong>−3</strong> : la limite est à 3 écarts-types sous la moyenne." },
            { label: "Part des sangles conformes à court terme", unit: "%", ans: 99.87, tol: 0.05, sol: "P(Z ≥ −3) = P(Z ≤ 3) = <strong>99,87 %</strong> : au-dessus des 99 % exigés." },
            { label: "Part conforme à long terme, si la moyenne dérive de 1,5σ", unit: "%", ans: 93.32, tol: 0.05, sol: "La moyenne passe à 200 − 1,5 × 8 = 188 kg ; z = (176 − 188) ÷ 8 = −1,5 ; P = <strong>93,32 %</strong>, sous les 99 %. On retient le fournisseur à condition de suivre sa stabilité (carte de contrôle)." },
          ],
        });
      },
    },
    {
      id: "normalite", title: "Les données sont-elles normales ?",
      html: `
        <p>Beaucoup d'outils (capabilité, cartes de contrôle) supposent des données normales. On le vérifie avant de calculer.</p>
        <div class="grid grid-2">
          <div class="card"><span class="eyebrow">1. L'histogramme</span><p style="margin:0">Une forme en cloche ? Puis on contrôle avec la moyenne et l'écart-type :
          environ 68 % des données à ± 1σ, 95 % à ± 2σ, 99,7 % à ± 3σ.</p></div>
          <div class="card"><span class="eyebrow">2. Le test d'Anderson-Darling</span><p style="margin:0">Hypothèse de départ : les données sont normales.
          <strong>p &lt; 5 %</strong> : on la rejette, les données ne sont pas normales. <strong>p &gt; 5 %</strong> : on la conserve. Entre 5 et 10 % : zone grise, compléter les données.</p></div>
        </div>
        <p>Le résultat se lit aussi sur la <strong>droite de Henry</strong> : les données sont tracées en probabilités cumulées ; si les points s'alignent sur la droite, la loi est normale.</p>
        <h3>Et si elles ne le sont pas ?</h3>
        <div class="grid grid-2">
          <div class="card info"><span class="eyebrow">Vérifier la collecte</span><p style="margin:0">Assez de données ? Le plan de collecte correspond-il aux objectifs (continues ou attributs) ?</p></div>
          <div class="card info"><span class="eyebrow">Chercher les mélanges</span><p style="margin:0">Deux populations superposées (deux machines, deux équipes) ? Des valeurs aberrantes, à expliquer avant de les retirer ? Trop ou trop peu de classes ?</p></div>
          <div class="card info"><span class="eyebrow">Essayer une autre loi</span><p style="margin:0">La forme ressemble-t-elle à une loi de Poisson, binomiale… ? Une transformation permet-elle d'approcher la loi normale ?</p></div>
          <div class="card info"><span class="eyebrow">En tirer des enseignements</span><p style="margin:0">Une non-normalité est souvent un signal : une cause spéciale ou un facteur influent qui mérite une analyse.</p></div>
        </div>`,
    },
    {
      id: "controle", title: "Cartes de contrôle et causes de variation",
      html: `
        <div class="grid grid-2">
          <div class="card"><span class="eyebrow">Causes communes · 85 à 95 %</span><p style="margin:0">Inhérentes au processus, toujours présentes : petites vibrations, variations de température,
          de dureté de la matière. Elles donnent une variation aléatoire, stable. Les réduire demande de <strong>changer le processus</strong>.</p></div>
          <div class="card"><span class="eyebrow">Causes spéciales · 5 à 15 %</span><p style="margin:0">Ponctuelles, souvent extérieures : une coupure de courant, un mauvais outil,
          une erreur de réglage. Imprévisibles : on les <strong>détecte, trouve et élimine</strong>.</p></div>
        </div>
        <p>La <strong>carte de contrôle</strong> trace les mesures dans le temps, autour de leur moyenne, avec des limites à <strong>± 3σ</strong> calculées à partir du processus
        (et non de la tolérance du client). Elle distingue les deux familles de causes : un signal hors des règles indique une cause spéciale.</p>
        <div class="lab" data-lab="cc"></div>
        <div class="table-wrap ss-wrap"><table class="data"><thead><tr><th>Règle</th><th>Ce que l'on voit</th><th>Ce que cela signale</th></tr></thead><tbody>
          <tr><td>1</td><td>1 point au-delà de 3σ</td><td>Un changement important et isolé</td></tr>
          <tr><td>2</td><td>2 points sur 3 entre 2σ et 3σ, du même côté</td><td>Un petit décalage soutenu</td></tr>
          <tr><td>4</td><td>8 points (ou 9) du même côté de la moyenne</td><td>Un petit décalage soutenu</td></tr>
          <tr><td>5</td><td>6 points croissants ou décroissants</td><td>Une tendance (usure, fatigue)</td></tr>
          <tr><td>6</td><td>15 points serrés autour de la moyenne</td><td>Des limites à recalculer, des données à vérifier</td></tr></tbody></table></div>
        <p class="muted" style="font-size:.92rem">Les huit règles de lecture (Nelson, Western Electric) se complètent ; ci-dessus, les plus courantes.</p>
        <h3>Quelle carte choisir ?</h3>
        <div class="table-wrap ss-wrap"><table class="data"><thead><tr><th>Données</th><th>Carte</th><th>Quand ?</th></tr></thead><tbody>
          <tr><td rowspan="3">Continues</td><td>I-MR</td><td>Valeurs individuelles (n = 1)</td></tr>
          <tr><td>X̄-R</td><td>Sous-groupes de 8 valeurs ou moins</td></tr>
          <tr><td>X̄-S</td><td>Sous-groupes de plus de 8 valeurs</td></tr>
          <tr><td rowspan="2">Unités défectueuses (binomiale)</td><td>NP</td><td>Nombre de défectueux, échantillons de taille constante</td></tr>
          <tr><td>P</td><td>Proportion de défectueux, taille variable</td></tr>
          <tr><td rowspan="2">Défauts par unité (Poisson)</td><td>C</td><td>Nombre de défauts, taille constante</td></tr>
          <tr><td>U</td><td>Défauts par unité, taille variable</td></tr></tbody></table></div>`,
      mount: (el) => mountControlChart(el.querySelector('[data-lab="cc"]')),
    },
    {
      id: "doe", title: "Le plan d'expériences",
      html: `
        <p class="intro">Pour trouver les X qui pèsent sur Y, on peut les faire varier <strong>un par un</strong>… ou <strong>ensemble</strong>, selon un plan :
        c'est le <strong>plan d'expériences</strong> (DOE, Design of Experiments).</p>
        <div class="grid grid-2">
          <div class="card"><span class="eyebrow">Pourquoi pas un facteur à la fois ?</span><p style="margin:0">Il faut plus d'essais, et les <strong>interactions</strong>
          (un facteur qui n'agit que si un autre est à un certain niveau) restent invisibles.</p></div>
          <div class="card"><span class="eyebrow">Combien d'essais ?</span><p style="margin:0">Un plan complet compte <span class="mono">nᵏ</span> essais (n niveaux, k facteurs) :
          2³ = 8 ; 3³ = 27 ; 2⁷ = 128. Le coût explose vite : le nombre de niveaux dépend du budget.</p></div>
        </div>
        <p><strong>Six étapes :</strong> fixer l'objectif, identifier les facteurs, choisir le plan, réaliser les essais (répétés, dans un ordre aléatoire pour limiter le bruit),
        analyser les résultats, conclure.</p>
        <div class="card info"><span class="eyebrow">Calculer un effet</span><div class="formula">Effet = moyenne des Y au niveau + − moyenne des Y au niveau −</div>
        <p style="margin:0">Un effet positif : passer au niveau haut augmente Y. Pour une interaction, le signe d'un essai est le <strong>produit des signes</strong> des facteurs :
        (+) × (−) = −, (−) × (−) = +.</p></div>
        <div class="lab" data-lab="doe"></div>
        <div class="callout"><p><strong>Quels effets comptent ?</strong> On les classe en valeur absolue (<strong>Pareto des effets</strong>). On peut aussi les tracer sur une droite de Henry :
        les effets négligeables s'alignent (c'est du bruit), les effets significatifs s'en écartent.</p></div>`,
      mount: (el) => mountDoe(el.querySelector('[data-lab="doe"]')),
    },
    {
      id: "mesure", title: "Peut-on faire confiance à la mesure ?",
      html: `
        <p>Avant d'étudier un X ou un Y, on qualifie le <strong>système de mesure</strong>. Une mauvaise mesure fait rebuter de bons produits, laisse passer des défauts,
        ou pousse à modifier à tort un processus qui fonctionnait.</p>
        <div class="grid grid-2">
          <div class="card"><span class="eyebrow">Répétabilité (EV)</span><p style="margin:0">La variation due à l'<strong>instrument</strong> : même opérateur, même pièce, mesures répétées.</p></div>
          <div class="card"><span class="eyebrow">Reproductibilité (AV)</span><p style="margin:0">La variation due aux <strong>opérateurs</strong> : plusieurs personnes, même pièce, même instrument.</p></div>
        </div>
        <p>Le <strong>Gage R&R</strong> les combine : <span class="mono">R&R = √(EV² + AV²)</span>, puis on le rapporte à la variation totale.</p>
        <div class="table-wrap ss-wrap"><table class="data"><thead><tr><th>%R&R</th><th>Verdict</th></tr></thead><tbody>
          <tr><td>&lt; 10 %</td><td>Acceptable</td></tr><tr><td>10 à 30 %</td><td>Peut être acceptable, selon l'enjeu</td></tr><tr><td>&gt; 30 %</td><td>Inacceptable : revoir la mesure</td></tr></tbody></table></div>
        <div class="lab" data-lab="prop"></div>`,
      mount: (el) => mountClassifier(el.querySelector('[data-lab="prop"]'), {
        title: "Cinq propriétés d'une mesure", intro: "Quelle propriété du système de mesure est en défaut ?",
        options: [{ v: "j", label: "Justesse" }, { v: "p", label: "Précision" }, { v: "s", label: "Stabilité" }, { v: "l", label: "Linéarité" }, { v: "d", label: "Discrimination" }],
        items: [
          { t: "La balance affiche toujours 20 g de trop", a: "j", why: "Un biais constant : la mesure n'est pas centrée sur la vraie valeur." },
          { t: "Deux opérateurs ne lisent pas la même valeur sur la même pièce", a: "p", why: "Un défaut de reproductibilité, une composante de la précision (Gage R&R)." },
          { t: "Le thermomètre dérive un peu plus chaque mois", a: "s", why: "La mesure change avec le temps." },
          { t: "Le pied à coulisse est fiable sur les petites pièces, pas sur les grandes", a: "l", why: "La justesse varie selon l'étendue de mesure." },
          { t: "On mesure des écarts d'un millimètre avec une règle graduée au centimètre", a: "d", why: "L'instrument ne voit pas les petites variations." },
        ],
      }),
    },
    {
      id: "quiz", title: "Teste-toi",
      html: `
        <p class="intro">Six questions au format de l'examen : le nombre de réponses attendues est indiqué, et <strong>1 point seulement si tout est juste</strong>.</p>
        <div class="quiz" data-quiz></div>
        <div class="q-actions" data-quiz-end></div>`,
      mount: (el) => mountModuleQuiz(el, "donnees", ["donnees", "donnees", "donnees", "donnees"]),
    },
    {
      id: "retenir", title: "À retenir",
      html: `
        <div class="takeaways">
          <div class="card takeaway"><p><strong>Un plan de collecte avant toute mesure :</strong> X et Y, puis le plan, l'application, la collecte. Environ un cinquième du projet.</p></div>
          <div class="card takeaway"><p><strong>Chaque donnée a sa fiche :</strong> unité, source (Input, Process, Output), type, fréquence, lieu, instrument, responsable, facteurs de répartition.</p></div>
          <div class="card takeaway"><p><strong>Vérifier la normalité :</strong> histogramme, Anderson-Darling (p &lt; 5 % : pas normale), droite de Henry.</p></div>
          <div class="card takeaway"><p><strong>Causes communes et spéciales.</strong> La carte de contrôle, limites à ± 3σ du processus, détecte les causes spéciales à éliminer.</p></div>
          <div class="card takeaway"><p><strong>Plan d'expériences :</strong> nᵏ essais, faire varier les facteurs ensemble, effet = moyenne au niveau + − moyenne au niveau −.</p></div>
          <div class="card takeaway"><p><strong>Qualifier la mesure d'abord :</strong> répétabilité (instrument) et reproductibilité (opérateurs). %R&R sous 10 % : acceptable ; au-delà de 30 % : à revoir.</p></div>
        </div>`,
    },
  ],
};
