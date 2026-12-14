// Module « Statistiques de base » (pré-lecture du Jour 5) : données, échantillons, indicateurs, lois, interprétation,
// et une partie d'entraînement avec des problèmes générés au hasard.
import { mountClassifier } from "../labs/classify.js";
import { mountCalcCheck } from "../labs/cartographier.js";
import { mountCentral, mountBoxplot, mountNormalArea } from "../labs/sixsigma.js";
import { renderExercise } from "../labs/exercise.js";
import { statsExercises, generateStats } from "../data/statsgen.js";
import { mountModuleQuiz } from "../moduleQuiz.js";
import { esc } from "../util.js";

// Deux guichets, même attente moyenne (20 min), dispersions très différentes.
const A = [17, 18, 19, 19, 20, 20, 20, 21, 21, 22, 23], B = [5, 8, 10, 14, 17, 20, 22, 26, 30, 36, 32];
function twoDesksSVG() {
  const X = (v) => 70 + (v / 42) * 280;
  const row = (vals, y, label) => `<text x="62" y="${y + 4}" text-anchor="end" class="vsm-t b">${label}</text>
    <path d="M70 ${y}H350" stroke="var(--border)"/>${vals.map((v) => `<circle cx="${X(v)}" cy="${y}" r="5.5" fill="var(--slate)" opacity=".75"/>`).join("")}`;
  return `<svg viewBox="0 0 360 128" class="cg-svg" role="img" aria-label="Deux guichets avec la même attente moyenne mais une dispersion différente">
    ${row(A, 28, "Guichet A")}${row(B, 74, "Guichet B")}
    <path d="M${X(20)} 12V90" stroke="var(--amber)" stroke-width="2.5" stroke-dasharray="5 4"/><text x="${X(20)}" y="106" text-anchor="middle" class="vsm-t b">moyenne 20 min</text>
    ${[0, 10, 30, 40].map((t) => `<text x="${X(t)}" y="124" text-anchor="middle" class="vsm-t s">${t}</text>`).join("")}</svg>`;
}
// Justesse et précision : les quatre cibles.
function targetsSVG() {
  const T = [[["Juste", "et précis"], 0, 0, 3], [["Précis,", "pas juste"], 13, -11, 3], [["Juste,", "pas précis"], 0, 0, 14], [["Ni juste", "ni précis"], -10, 12, 13]];
  const pts = [[0.2, 0.5], [-0.6, -0.3], [0.7, -0.6], [-0.3, 0.8], [0.5, 0.1], [-0.8, 0.4], [0.1, -0.9]];
  return `<svg viewBox="0 0 360 126" class="cg-svg" role="img" aria-label="Quatre cibles : justesse et précision">
    ${T.map(([l, dx, dy, sp], i) => {
      const cx = 45 + i * 90, cy = 46;
      return `${[34, 22, 10].map((r, k) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${k === 2 ? "var(--va-soft)" : "none"}" stroke="var(--border)" stroke-width="1.5"/>`).join("")}
        ${pts.map(([a, b]) => `<circle cx="${cx + dx + a * sp}" cy="${cy + dy + b * sp}" r="3" fill="var(--waste)"/>`).join("")}
        <text x="${cx}" y="100" text-anchor="middle" class="vsm-t s">${l[0]}</text><text x="${cx}" y="116" text-anchor="middle" class="vsm-t s">${l[1]}</text>`;
    }).join("")}</svg>`;
}

function mountPractice(el) {
  const box = el.querySelector("[data-ex]");
  const open = (id) => {
    const x = statsExercises.find((e) => e.id === id);
    renderExercise(box, generateStats(id), x.label, { tag: "Problème aléatoire", onAgain: () => open(id), onClose: () => (box.innerHTML = "") });
  };
  el.querySelector("[data-pick]").addEventListener("click", (e) => { const b = e.target.closest("[data-id]"); if (b) open(b.dataset.id); });
  el.querySelector("[data-rand]").addEventListener("click", () => open(statsExercises[Math.floor(Math.random() * statsExercises.length)].id));
}

export const module = {
  id: "stats",
  sections: [
    {
      id: "accroche", title: "Ne jamais juger sur la moyenne",
      html: `
        <p class="intro">Deux guichets annoncent la même attente moyenne : <strong>20 minutes</strong>. Lequel choisis-tu ?</p>
        <figure class="card">${twoDesksSVG()}</figure>
        <p>Au guichet A, on attend entre 17 et 23 minutes : on peut s'organiser. Au guichet B, on attend parfois 5 minutes, parfois plus d'une demi-heure.
        La moyenne est la même, l'expérience du client est très différente. C'est l'idée centrale du Six Sigma : <strong>le client ressent la variabilité, pas la moyenne</strong>.</p>
        <div class="grid grid-2">
          <div class="card"><span class="eyebrow">Ce que tu vas voir</span><ul style="margin:0">
            <li>Les types de données, la population et l'échantillon</li><li>Les indicateurs de tendance centrale et de dispersion</li>
            <li>Les lois normale, de Poisson et binomiale</li><li>Interpréter sans se tromper</li></ul></div>
          <div class="card"><span class="eyebrow">Pourquoi avant le Six Sigma ?</span><p style="margin:0">Le Six Sigma prend ses décisions <strong>à partir des données</strong>.
          Capabilité, cartes de contrôle, plans d'expériences : tous reposent sur ces quelques notions. Une partie d'entraînement, à la fin, génère des problèmes au hasard.</p></div>
        </div>`,
    },
    {
      id: "donnees", title: "Mesurer ou compter : les types de données",
      html: `
        <p>Avant tout calcul, on se demande quel type de donnée on manipule : il décide des indicateurs, des graphiques et de la taille d'échantillon.</p>
        <div class="grid grid-2">
          <div class="card"><span class="eyebrow">Données continues</span><p style="margin:0">On les <strong>mesure</strong> : toute valeur est possible dans un intervalle.
          Un poids, un délai, une longueur, une température. Elles portent beaucoup d'information : <strong>peu de valeurs suffisent</strong> (une trentaine).</p></div>
          <div class="card"><span class="eyebrow">Données discrètes (attributs)</span><p style="margin:0">On les <strong>compte</strong> ou on les classe :
          <strong>binaires</strong> (oui ou non, bon ou mauvais), <strong>nominales</strong> (catégories sans ordre : une couleur, un fournisseur),
          <strong>ordinales</strong> (un ordre : mineur, majeur, critique). Il en faut beaucoup plus : souvent plus de 100.</p></div>
        </div>
        <div class="lab" data-lab="types"></div>
        <div class="callout"><p><strong>Le réflexe :</strong> si tu peux mesurer plutôt que compter, mesure. « Livré en retard : oui ou non » perd l'information que donne « livré avec 3 h de retard ».</p></div>`,
      mount: (el) => mountClassifier(el.querySelector('[data-lab="types"]'), {
        title: "Continue ou discrète ?", intro: "Pour chaque donnée, indique sa famille.",
        options: [{ v: "c", label: "Continue" }, { v: "b", label: "Binaire" }, { v: "n", label: "Nominale" }, { v: "o", label: "Ordinale" }],
        items: [
          { t: "Le temps de traitement d'une réclamation", a: "c", why: "Une durée se mesure : toute valeur est possible." },
          { t: "Le colis est-il arrivé à l'heure ?", a: "b", why: "Deux issues seulement : oui ou non." },
          { t: "Le fournisseur qui a livré la pièce", a: "n", why: "Des catégories sans ordre entre elles." },
          { t: "La gravité d'un défaut : mineur, majeur ou critique", a: "o", why: "Des catégories, mais rangées dans un ordre." },
          { t: "Le diamètre d'un axe usiné", a: "c", why: "Une longueur se mesure." },
          { t: "La note de satisfaction de 1 à 5", a: "o", why: "Une échelle ordonnée : l'écart entre 1 et 2 n'est pas forcément celui entre 4 et 5." },
          { t: "La pièce est-elle conforme ?", a: "b", why: "Conforme ou non conforme : binaire." },
        ],
      }),
    },
    {
      id: "echantillon", title: "Population et échantillon",
      html: `
        <div class="grid grid-2">
          <div class="card"><span class="eyebrow">Population · µ et σ</span><p style="margin:0">L'ensemble de toutes les unités étudiées : toutes les pièces d'un lot,
          tous les dossiers de l'année. Sa moyenne se note <strong>µ</strong> (mu), son écart-type <strong>σ</strong> (sigma).</p></div>
          <div class="card"><span class="eyebrow">Échantillon · x̄ et s</span><p style="margin:0">Une partie de la population, choisie pour la représenter.
          Sa moyenne se note <strong>x̄</strong>, son écart-type <strong>s</strong>. On en tire des conclusions sur la population : c'est l'<strong>inférence</strong>.</p></div>
        </div>
        <h3>Pourquoi échantillonner ?</h3>
        <p>Étudier toute la population est souvent trop long, trop cher, voire impossible (un test qui détruit la pièce). Un échantillon bien choisi suffit.
        Mais il peut introduire des <strong>biais</strong> : échantillon trop petit, personnes qui choisissent de répondre ou non, facteur oublié (l'heure de la journée, le poste).</p>
        <div class="grid grid-2">
          <div class="card info"><span class="eyebrow">Aléatoire</span><p style="margin:0">Chaque unité a la même chance d'être tirée. La méthode de référence.</p></div>
          <div class="card info"><span class="eyebrow">Systématique</span><p style="margin:0">On prend une unité toutes les k unités (une pièce sur dix). Simple sur une ligne de production.</p></div>
        </div>
        <h3>Juste ou précis ?</h3>
        <figure class="card">${targetsSVG()}</figure>
        <p>La <strong>justesse</strong> : les mesures sont centrées sur la vraie valeur. La <strong>précision</strong> : les mesures sont proches les unes des autres.
        On peut être précis et faux : un instrument mal réglé donne toujours la même erreur.</p>`,
    },
    {
      id: "taille", title: "Combien de mesures faut-il ?",
      html: `
        <p>La taille minimale d'un échantillon dépend de trois choses : le <strong>niveau de confiance</strong> voulu, la <strong>marge d'erreur</strong> acceptée, et la dispersion.</p>
        <div class="grid grid-2">
          <div class="card"><span class="eyebrow">Données continues (n &gt; 30)</span><div class="formula">n = (z × s ÷ Δ)²</div>
          <p style="margin:0">s : écart-type estimé (essai préalable) ; Δ : marge d'erreur, dans la même unité que s.</p></div>
          <div class="card"><span class="eyebrow">Données discrètes (n × P ≥ 5)</span><div class="formula">n = (z ÷ Δ)² × P × (1 − P)</div>
          <p style="margin:0">P : proportion estimée ; Δ : marge d'erreur en proportion (5 % = 0,05). Sans estimation, P = 0,5 (le cas le plus prudent).</p></div>
        </div>
        <div class="table-wrap ss-wrap"><table class="data"><thead><tr><th>Niveau de confiance</th><th>90 %</th><th>95 %</th><th>99 %</th></tr></thead>
          <tbody><tr><td>Valeur de z</td><td class="num">1,645</td><td class="num">1,96</td><td class="num">2,576</td></tr></tbody></table></div>
        <div class="callout"><p><strong>Toujours arrondir à l'entier supérieur.</strong> Et si l'échantillon pèse lourd dans une petite population, on l'ajuste :
        <span class="mono">n ajusté = n ÷ (1 + (n − 1) ÷ N)</span>. Sur une grande population, l'ajustement ne change rien.</p></div>
        <div class="lab" data-lab="taille"></div>`,
      mount: (el) => mountCalcCheck(el.querySelector('[data-lab="taille"]'), {
        title: "Des sacs de farine",
        intro: `<p>Un moulin veut estimer le poids moyen de ses sacs à <strong>± 10 g</strong> près, avec une confiance de <strong>95 %</strong>.
          Un essai préalable donne un écart-type de <strong>40 g</strong>. Il veut aussi estimer la part de sacs mal fermés, évaluée à <strong>8 %</strong>, à ± 3 points près (95 %).</p>`,
        rows: [
          { label: "Taille d'échantillon pour le poids moyen", unit: "sacs", ans: 62, tol: 0, sol: "n = (1,96 × 40 ÷ 10)² = 7,84² = 61,47, arrondi à <strong>62 sacs</strong>." },
          { label: "Taille d'échantillon pour la part de sacs mal fermés", unit: "sacs", ans: 315, tol: 0, sol: "n = (1,96 ÷ 0,03)² × 0,08 × 0,92 = 4 268,4 × 0,0736 = 314,2, arrondi à <strong>315 sacs</strong> : compter demande beaucoup plus de données que mesurer." },
        ],
      }),
    },
    {
      id: "centrale", title: "Moyenne, médiane, mode",
      html: `
        <div class="grid grid-3">
          <div class="card"><span class="eyebrow">Moyenne</span><div class="formula">x̄ = Σ xᵢ ÷ n</div><p style="margin:0">Le centre de gravité des valeurs. Sensible aux valeurs extrêmes.</p></div>
          <div class="card"><span class="eyebrow">Médiane</span><p style="margin:0">La valeur du milieu de la série <strong>triée</strong> : la moitié des valeurs est au-dessous, l'autre au-dessus.
          Si n est pair, moyenne des deux valeurs centrales.</p></div>
          <div class="card"><span class="eyebrow">Mode</span><p style="margin:0">La valeur la plus fréquente. Une série peut en avoir deux (<strong>bimodale</strong>) : souvent le signe de deux populations mélangées.</p></div>
        </div>
        <div class="lab" data-lab="central"></div>
        <div class="callout"><p><strong>Laquelle choisir ?</strong> Pour une distribution symétrique, la moyenne. Pour une distribution asymétrique (délais, salaires), la médiane.
        Pour des catégories, le mode.</p></div>`,
      mount: (el) => mountCentral(el.querySelector('[data-lab="central"]')),
    },
    {
      id: "dispersion", title: "Mesurer la dispersion",
      html: `
        <div class="grid grid-3">
          <div class="card"><span class="eyebrow">Étendue</span><div class="formula">max − min</div><p style="margin:0">Rapide, mais ne dépend que de deux valeurs.</p></div>
          <div class="card"><span class="eyebrow">Variance</span><div class="formula">s² = Σ (xᵢ − x̄)² ÷ (n − 1)</div><p style="margin:0">La moyenne des carrés des écarts. Le carré évite que les écarts positifs et négatifs s'annulent.</p></div>
          <div class="card"><span class="eyebrow">Écart-type</span><div class="formula">s = √s²</div><p style="margin:0">Dans la même unité que les données : c'est l'indicateur de dispersion de référence.</p></div>
        </div>
        <h3>Diviser par N ou par n − 1 ?</h3>
        <p>Si l'on a <strong>toute la population</strong>, on divise par N (σ). Sur un <strong>échantillon</strong>, on divise par n − 1 (s) : les valeurs sont plus proches de leur propre moyenne
        que de la vraie, et sans correction on sous-estimerait la dispersion. L'écart vaut 11,8 % pour 5 valeurs, 1,7 % pour 30.</p>
        <div class="grid grid-2">
          <div class="card info"><span class="eyebrow">Dans un tableur</span><p style="margin:0">Échantillon : ECARTYPE.STANDARD, VAR.S. Population : ECARTYPE.PEARSON, VAR.P.
          En cas de doute, on travaille sur un échantillon.</p></div>
          <div class="card info"><span class="eyebrow">Additionner</span><p style="margin:0">Les écarts-types ne s'additionnent pas : <strong>seules les variances s'additionnent</strong>
          (pour des sources indépendantes).</p></div>
        </div>`,
    },
    {
      id: "visualiser", title: "Histogramme et boîte à moustaches",
      html: `
        <p>Un graphique montre ce que les indicateurs cachent : la forme de la distribution, une seconde bosse, une valeur isolée.</p>
        <div class="grid grid-2">
          <div class="card"><span class="eyebrow">Histogramme</span><p style="margin:0">Les valeurs regroupées en classes de même largeur (6 à 10 classes).
          On y lit la forme : symétrique en cloche, tassée d'un côté, à deux bosses.</p></div>
          <div class="card"><span class="eyebrow">Boîte à moustaches</span><p style="margin:0">Médiane, quartiles et valeurs aberrantes en un coup d'œil.
          Idéale pour <strong>comparer</strong> plusieurs séries côte à côte (deux équipes, deux machines).</p></div>
        </div>
        <div class="lab" data-lab="box"></div>
        <div class="callout"><p><strong>Valeur aberrante :</strong> en dehors de Q1 − 1,5 × IQR ou de Q3 + 1,5 × IQR (IQR = Q3 − Q1). Pour une loi normale, ces limites sont vers µ ± 2,7σ.
        Une valeur aberrante ne s'efface pas : on cherche d'abord sa cause (saisie, mesure, cause spéciale).</p></div>`,
      mount: (el) => mountBoxplot(el.querySelector('[data-lab="box"]')),
    },
    {
      id: "lois", title: "Trois lois à connaître",
      html: `
        <div class="grid grid-3">
          <div class="card"><span class="eyebrow">Loi normale</span><p style="margin:0">Pour ce que l'on <strong>mesure</strong>. Symétrique, en cloche, définie par µ et σ.
          On la ramène à la loi centrée réduite : <span class="mono">z = (x − µ) ÷ σ</span>.</p></div>
          <div class="card"><span class="eyebrow">Loi de Poisson</span><p style="margin:0">Pour <strong>compter des événements rares</strong> sur une période ou une surface (pannes, défauts sur un rouleau).
          <span class="mono">P(X = k) = e^(−λ) × λᵏ ÷ k!</span>, λ : nombre moyen.</p></div>
          <div class="card"><span class="eyebrow">Loi binomiale</span><p style="margin:0">Pour <strong>compter des succès sur n essais</strong> à deux issues.
          <span class="mono">P(X = k) = C(n ; k) × pᵏ × (1 − p)ⁿ⁻ᵏ</span>. Moyenne n × p, variance n × p × (1 − p).</p></div>
        </div>
        <div class="lab" data-lab="normal"></div>
        <div class="callout"><p><strong>La règle 68 – 95 – 99,7 :</strong> pour une loi normale, 68,3 % des valeurs sont à moins d'un σ de la moyenne, 95,4 % à moins de 2σ, 99,73 % à moins de 3σ.</p></div>
        <div class="lab" data-lab="loi"></div>`,
      mount: (el) => {
        mountNormalArea(el.querySelector('[data-lab="normal"]'));
        mountClassifier(el.querySelector('[data-lab="loi"]'), {
          title: "Quelle loi ?", intro: "Deux questions : est-ce que je mesure ou je compte ? Si je compte, ai-je un nombre d'essais n connu ?",
          options: [{ v: "n", label: "Normale" }, { v: "p", label: "Poisson" }, { v: "b", label: "Binomiale" }],
          items: [
            { t: "Le poids des colis expédiés dans la journée", a: "n", why: "On mesure : loi normale." },
            { t: "Le nombre de pannes d'un serveur par mois", a: "p", why: "On compte des événements rares au fil du temps, sans nombre d'essais : Poisson." },
            { t: "Le nombre de pièces défectueuses sur 20 pièces prélevées", a: "b", why: "On compte des succès sur n = 20 essais connus : binomiale." },
            { t: "Le temps passé au téléphone avec un client", a: "n", why: "Une durée se mesure : loi normale (si la distribution est symétrique)." },
            { t: "Le nombre d'accidents du travail par trimestre", a: "p", why: "Des événements rares sur une période : Poisson." },
            { t: "Le nombre de clients satisfaits parmi 50 interrogés", a: "b", why: "Deux issues, 50 essais : binomiale." },
          ],
        });
      },
    },
    {
      id: "interpreter", title: "Interpréter sans se tromper",
      html: `
        <h3>Relier deux variables</h3>
        <p>Le coefficient de <strong>corrélation r</strong> varie de −1 à +1 : proche de +1, X et Y évoluent ensemble ; proche de −1, en sens inverse ; proche de 0, pas de lien linéaire.
        <strong>R²</strong> (r au carré) donne la part de la variation de Y expliquée par X : r = 0,9 donne R² = 0,81, soit 81 %.</p>
        <div class="callout waste"><p><strong>Corrélation n'est pas causalité.</strong> Les ventes de glaces et les coups de soleil montent ensemble : la cause commune est le soleil.
        Et on n'extrapole pas en dehors de la plage mesurée. Pour prouver un effet, on fait varier X volontairement : c'est le <a href="#/module/donnees">plan d'expériences</a>.</p></div>
        <h3>Estimer en 30 secondes</h3>
        <div class="grid grid-2">
          <div class="card info"><span class="eyebrow">Écart-type</span><p style="margin:0"><span class="mono">σ ≈ étendue ÷ 6</span> : presque toutes les valeurs d'une loi normale tiennent dans ± 3σ.
          Autre repère : l'IQR vaut environ 1,35σ.</p></div>
          <div class="card info"><span class="eyebrow">Moyenne</span><p style="margin:0">Le <span class="mono">milieu de l'étendue</span>, (min + max) ÷ 2, si la distribution est à peu près symétrique.</p></div>
        </div>
        <h3>Les bons réflexes</h3>
        <ul>
          <li><strong>Regarder avant de calculer :</strong> un graphique d'abord, les indicateurs ensuite.</li>
          <li><strong>Toujours une dispersion avec une moyenne :</strong> une moyenne seule ne dit rien de l'expérience du client.</li>
          <li><strong>Vérifier les données :</strong> unités, saisies, valeurs aberrantes, système de mesure.</li>
          <li><strong>Garder le contexte :</strong> d'où viennent les données, quand, comment, par qui.</li>
        </ul>`,
    },
    {
      id: "entrainement", title: "S'entraîner : problèmes aléatoires",
      html: `
        <p class="intro">Choisis un type de problème : l'énoncé est <strong>généré au hasard</strong> à chaque fois, avec la correction pas à pas.
        Certains énoncés contiennent des données inutiles : à toi de les repérer.</p>
        <div class="ss-pick" data-pick>${statsExercises.map((x) => `<button class="btn btn-ghost btn-sm" data-id="${x.id}">✎ ${esc(x.label)}</button>`).join("")}</div>
        <div class="lab-controls"><button class="btn btn-primary" data-rand>🎲 Un problème au hasard</button></div>
        <div data-ex></div>
        <p class="muted" style="font-size:.92rem">Les formules propres au Six Sigma (capabilité, DPMO, RTY, niveau de sigma, plans d'expériences) ont leurs exercices dans l'onglet <a href="#/formules">Formules</a>.</p>`,
      mount: mountPractice,
    },
    {
      id: "quiz", title: "Teste-toi",
      html: `
        <p class="intro">Six questions au format de l'examen : le nombre de réponses attendues est indiqué, et <strong>1 point seulement si tout est juste</strong>.</p>
        <div class="quiz" data-quiz></div>
        <div class="q-actions" data-quiz-end></div>`,
      mount: (el) => mountModuleQuiz(el, "stats", ["stats", "stats", "stats", "stats"]),
    },
    {
      id: "retenir", title: "À retenir",
      html: `
        <div class="takeaways">
          <div class="card takeaway"><p><strong>Mesurer plutôt que compter.</strong> Les données continues portent plus d'information et demandent moins de valeurs.</p></div>
          <div class="card takeaway"><p><strong>µ, σ pour la population ; x̄, s pour l'échantillon.</strong> Sur un échantillon, on divise par n − 1.</p></div>
          <div class="card takeaway"><p><strong>Taille d'échantillon :</strong> (z × s ÷ Δ)² ou (z ÷ Δ)² × P × (1 − P), toujours arrondie au-dessus.</p></div>
          <div class="card takeaway"><p><strong>Jamais de moyenne sans dispersion.</strong> Le client ressent la variabilité ; la médiane résiste aux valeurs extrêmes.</p></div>
          <div class="card takeaway"><p><strong>Normale, Poisson, binomiale :</strong> mesurer, compter des événements rares, compter des succès sur n essais. Règle 68 – 95 – 99,7.</p></div>
          <div class="card takeaway"><p><strong>Corrélation n'est pas causalité.</strong> R² donne la part de variation expliquée ; la preuve vient de l'expérience.</p></div>
        </div>`,
    },
  ],
};
