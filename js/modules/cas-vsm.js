// Module « Étude de cas VSM » (Jour 4) : l'atelier Moulfluid, de l'état actuel à l'état futur en 5 étapes.
import { mountCalcCheck } from "../labs/cartographier.js";
import { dataTableHTML, mountMfMap, mountMfDots, mountMfHisto, mountMfMuda, mountMfFuture, STEPS, NATURE } from "../labs/moulfluid.js";
import { mountClassifier } from "../labs/classify.js";
import { mountModuleQuiz } from "../moduleQuiz.js";

const FIVE = [
  ["Construire la VSM", "Le décor, les étapes, les stocks, les flux."],
  ["VA, NVA, NVNE et indicateurs", "Les pastilles, puis lead time et PCE."],
  ["Takt, goulot et contraintes", "L'histogramme et la durée de livraison."],
  ["Chasse aux gaspillages", "Les muda sur la carte, la loi de Pareto."],
  ["Plan d'actions et état futur", "Le temps gagné, les nouveaux indicateurs."],
];

const WHY = {
  va: "Une transformation du produit que le client paie.",
  nvne: "Le client n'en voit pas l'intérêt, mais l'entreprise en a besoin aujourd'hui : à alléger.",
};
const WHY_STEP = [
  "Recevoir et signer : nécessaire, mais rien ne change pour le produit.",
  "Le contrôle protège la qualité tant que le processus n'est pas fiable : le client ne le paie pas.",
  "Préparer et transmettre : nécessaire aujourd'hui, mais cette étape cache attentes et déplacements (étape 4).",
  WHY.va, WHY.va, "Joint, corps et clip deviennent un raccord : de la valeur ajoutée.",
  "Comme le premier contrôle : nécessaire, sans valeur pour le client.",
  "Regrouper par lots protège et facilite la livraison, sans transformer le raccord.",
  "Remettre au transporteur : nécessaire pour livrer, sans valeur ajoutée.",
];

export const module = {
  id: "cas-vsm",
  sections: [
    {
      id: "cas", title: "Moulfluid : le cas",
      html: `
        <p class="intro">Moulfluid, un équipementier automobile fictif, fabrique des <strong>raccords rapides</strong> en trois pièces : un <strong>joint</strong> souple en élastomère,
        un <strong>corps</strong> en polyamide et un <strong>clip</strong> de verrouillage. Son client, un constructeur, commande <strong>100 000 raccords par mois</strong>.
        Un fournisseur livre la matière ; la production compte 9 étapes. Comment améliorer significativement sa performance ?</p>
        <h3>Les hypothèses de calcul</h3>
        <div class="obj-row obj-row-4">
          <div class="obj"><span class="obj-i" aria-hidden="true">M</span>1 mois = 20 jours</div>
          <div class="obj"><span class="obj-i" aria-hidden="true">S</span>1 semaine = 5 jours</div>
          <div class="obj"><span class="obj-i" aria-hidden="true">J</span>1 jour = 420 min<small class="muted">8 h d'ouverture − 2 pauses de 30 min</small></div>
          <div class="obj"><span class="obj-i" aria-hidden="true">P</span>1 plaque = 10 composants</div>
        </div>
        <p>Elles servent à tous les calculs : jours, takt time, durée de livraison.</p>
        <h3>Cinq étapes</h3>
        <div class="cas-five">${FIVE.map(([t, d], i) => `<a class="cas-step" href="#/module/cas-vsm?s=etape-${i + 1}"><span class="pr-n">${i + 1}</span><span><strong>${t}</strong><small>${d}</small></span></a>`).join("")}</div>
        <div class="card info" style="margin-top:16px"><span class="eyebrow">En atelier</span><p style="margin:0">Des équipes de cinq, un responsable par étape qui présente les résultats,
        un gardien du temps. Chaque étape est validée avant de présenter la suivante. Tout se fait <strong>au mur</strong>, au stylo et au post-it :
        ce qui n'est pas sur le mur n'est pas vu (management visuel). Ici, tu fais l'étude seul, avec les mêmes données.</p></div>`,
    },
    {
      id: "etape-1", title: "Étape 1 · Construire la VSM",
      html: `
        <p>Les données ci-dessous ont été relevées sur le terrain. Avec elles, on pose le client et sa demande, l'usine et le fournisseur ;
        un post-it par étape ; les stocks ; enfin les flux d'informations et de matières.</p>
        <details class="mf-details"><summary>Les données du processus (9 étapes, 8 stocks)</summary>${dataTableHTML()}</details>
        <div class="lab" data-lab="map"></div>
        <div class="callout"><p><strong>Laisse de la place sous chaque étape</strong> : les pastilles et les calculs de l'étape 2 viendront s'y loger.</p></div>`,
      mount: (el) => mountMfMap(el.querySelector('[data-lab="map"]')),
    },
    {
      id: "etape-2", title: "Étape 2 · VA, NVA, NVNE et indicateurs",
      html: `
        <div class="lab" data-lab="dots"></div>
        <div class="lab" data-lab="times"></div>
        <div class="grid grid-3">
          <div class="card info"><span class="eyebrow">Lead time (somme des temps)</span><p class="mono" style="margin:0">Σ temps de cycle + Σ temps de stock</p></div>
          <div class="card info"><span class="eyebrow">Lead time (loi de Little)</span><p class="mono" style="margin:0">en-cours ÷ volume produit par jour</p></div>
          <div class="card info"><span class="eyebrow">PCE</span><p class="mono" style="margin:0">Σ temps VA ÷ lead time, en %</p></div>
        </div>
        <div class="lab" data-lab="kpi"></div>
        <div class="lab" data-lab="map2"></div>`,
      mount: (el) => {
        mountClassifier(el.querySelector('[data-lab="dots"]'), {
          title: "Pose les pastilles",
          intro: "Vert : valeur ajoutée. Orange : non-valeur ajoutée nécessaire (NVNE). Rouge : non-valeur ajoutée (NVA).",
          options: [{ v: "va", label: "VA", color: "var(--va)" }, { v: "nvne", label: "NVNE", color: "var(--amber)" }, { v: "nva", label: "NVA", color: "var(--waste)" }],
          items: [
            ...STEPS.map((s, i) => ({ t: `${i + 1}. ${s.n}`, a: NATURE[i], why: WHY_STEP[i] })),
            { t: "Les 8 stocks entre les étapes", a: "nva", why: "Le raccord attend : un stock est toujours de la non-valeur ajoutée." },
          ],
        });
        mountCalcCheck(el.querySelector('[data-lab="times"]'), {
          title: "Le temps de chaque nature",
          intro: `<p class="muted" style="margin:0 0 10px">Additionne les temps selon les pastilles. Les temps de cycle sont en secondes par raccord, les stocks en minutes.</p>`,
          rows: [
            { label: "Temps à VA", unit: "s", ans: 25, tol: 0.1, sol: "Mouler le joint, mouler le corps, assembler : 8 + 7 + 10 = <strong>25 s</strong>." },
            { label: "Temps à NVNE", unit: "s", ans: 26, tol: 0.1, sol: "Les six autres étapes : 1 + 3 + 12 + 5 + 3 + 2 = <strong>26 s</strong>." },
            { label: "Temps à NVA (les stocks)", unit: "min", ans: 180, tol: 0.1, sol: "6 + 70 + 7 + 70 + 9 + 12 + 2 + 4 = <strong>180 min</strong>." },
          ],
        });
        mountCalcCheck(el.querySelector('[data-lab="kpi"]'), {
          title: "Les indicateurs de l'état actuel",
          intro: `<p class="muted" style="margin:0 0 10px">Pour Little, compte les en-cours en <strong>raccords équivalents</strong> (une plaque = 10 composants, un lot = 10 raccords,
            un jeu joint + corps + clip = 1 raccord). N'oublie pas les en-cours <strong>dans les étapes</strong> elles-mêmes : environ <strong>43 raccords équivalents</strong>
            (une plaque de 10 en cours à chacune des étapes 2 à 5, plus quelques raccords aux postes suivants). Le débit est la capacité du goulot, l'étape au temps de cycle le plus long.</p>`,
          rows: [
            { label: "Lead time par la somme des temps", unit: "min", ans: 180.85, tol: 0.5, sol: "Σ C/T = 51 s ≈ 0,85 min ; 180 + 0,85 ≈ <strong>181 min</strong>." },
            { label: "Ce lead time, en jours", unit: "j", ans: 0.43, tol: 0.011, sol: "181 ÷ 420 ≈ <strong>0,43 jour</strong>." },
            { label: "En-cours dans les stocks", unit: "raccords", ans: 1320, tol: 0.5, sol: "100 + 300 + 200 + 600 + 50 + 20 + 30 + 20 = <strong>1 320 raccords</strong> équivalents (une plaque = 10, un lot = 10)." },
            { label: "En-cours total, stocks et étapes", unit: "raccords", ans: 1363, tol: 3, sol: "1 320 dans les stocks + environ 43 dans les étapes = <strong>1 363 raccords</strong> équivalents." },
            { label: "Capacité du goulot", unit: "/ jour", ans: 2100, tol: 1, sol: "Préparer la commande, l'étape la plus longue : 12 s par raccord. 25 200 s ÷ 12 = <strong>2 100 raccords par jour</strong>." },
            { label: "Lead time par la loi de Little", unit: "j", ans: 0.65, tol: 0.011, sol: "1 363 ÷ 2 100 ≈ <strong>0,65 jour</strong> (environ 273 min) : plus que la somme des temps. Little dépend du comptage et du goulot." },
            { label: "PCE (avec la somme des temps)", unit: "%", ans: 0.23, tol: 0.011, sol: "25 s ÷ (181 × 60 s) ≈ <strong>0,23 %</strong>. Attention aux échelles : tout en secondes." },
          ],
        });
        mountMfDots(el.querySelector('[data-lab="map2"]'));
      },
    },
    {
      id: "etape-3", title: "Étape 3 · Takt time, goulot et contraintes",
      html: `
        <div class="lab" data-lab="takt"></div>
        <div class="lab" data-lab="histo"></div>
        <div class="lab" data-lab="delai"></div>
        <div class="callout waste"><p><strong>Le constat :</strong> le client attend 5 000 raccords par jour, l'usine en sort au mieux 2 100, et un seul camion de 2 500 passe chaque jour.
        Réduire les stocks raccourcira le lead time, mais <strong>ne suffira pas</strong> : il faudra traiter le goulot, les autres contraintes et le transport.</p></div>`,
      mount: (el) => {
        mountCalcCheck(el.querySelector('[data-lab="takt"]'), {
          title: "Le takt time",
          rows: [
            { label: "Demande du client par jour", unit: "/ jour", ans: 5000, tol: 0.5, sol: "100 000 ÷ 20 = <strong>5 000 raccords par jour</strong>." },
            { label: "Takt time", unit: "s", ans: 5.04, tol: 0.011, sol: "420 × 60 = 25 200 s ; 25 200 ÷ 5 000 = <strong>5,04 s</strong> : un raccord bon toutes les 5 secondes environ." },
          ],
        });
        mountMfHisto(el.querySelector('[data-lab="histo"]'));
        mountCalcCheck(el.querySelector('[data-lab="delai"]'), {
          title: "La durée de livraison d'une commande mensuelle",
          intro: `<p class="muted" style="margin:0 0 10px">Le premier raccord sort après un lead time ; les suivants sortent au rythme du goulot ; le transport prend un jour.
            Le calcul fait une approximation forte (ouverture de l'usine, aléas).</p>`,
          rows: [
            { label: "Jours pour produire 100 000 raccords au rythme du goulot", unit: "j", ans: 47.6, tol: 0.15, sol: "100 000 ÷ 2 100 ≈ <strong>47,6 jours</strong>." },
            { label: "Durée de livraison totale", unit: "j", ans: 49, tol: 0.6, sol: "0,43 (lead time) + 47,6 + 1 (transport) ≈ <strong>49 jours</strong>, pour une commande attendue en 20 jours." },
          ],
        });
      },
    },
    {
      id: "etape-4", title: "Étape 4 · Chasse aux gaspillages",
      html: `
        <p>On rassemble ce que disent les plans du site, de l'usine et les interviews (réception, chef d'équipe, moulage, assemblage).
        On commence par fixer une <strong>stratégie</strong> : quelles priorités pour améliorer l'état actuel ? Le goulot et le lead time sont de bons candidats.</p>
        <div class="lab" data-lab="muda"></div>
        <h3>Le tableau d'identification des muda</h3>
        <div class="table-wrap table-fit"><table class="data"><thead><tr><th>Étape</th><th>Muda</th><th>Temps perdu</th><th class="mf-later">Actions</th><th class="mf-later">Temps après</th></tr></thead>
          <tbody><tr><td>Mouler le corps</td><td>Attente : machine prêtée le matin</td><td class="mono">7 s utilisables 50 %</td><td class="mf-later">À l'étape 5</td><td class="mf-later">…</td></tr>
          <tr><td>Stocks de plaques</td><td>Stock</td><td class="mono">140 min</td><td class="mf-later">À l'étape 5</td><td class="mf-later">…</td></tr></tbody></table></div>
        <div class="callout"><p><strong>Loi de Pareto :</strong> 80 % du temps gaspillé vient de 20 % des gaspillages. Le temps est compté : on s'attaque d'abord aux muda qui coûtent le plus.
        Les deux dernières colonnes se remplissent à l'étape suivante. Sur la VSM, chaque muda est marqué d'un indicateur visuel (un éclair kaizen, par exemple).</p></div>`,
      mount: (el) => mountMfMuda(el.querySelector('[data-lab="muda"]')),
    },
    {
      id: "etape-5", title: "Étape 5 · Plan d'actions et état futur",
      html: `
        <p>On choisit les actions à fort impact, on note dans le tableau le <strong>temps gagné</strong>, puis on recalcule les indicateurs de l'état futur
        et on répond à la question : <strong>répond-on à la demande du client ?</strong></p>
        <div class="lab" data-lab="future"></div>
        <h3>Ce que l'on présente</h3>
        <div class="grid grid-3">
          <div class="card info"><span class="eyebrow">1 · La VSM de l'état futur</span><p style="margin:0">Ce qui change sur la carte.</p></div>
          <div class="card info"><span class="eyebrow">2 · L'histogramme futur</span><p style="margin:0">Temps de cycle et stocks après amélioration, face au takt.</p></div>
          <div class="card info"><span class="eyebrow">3 · Lead time et PCE futurs</span><p style="margin:0">Calculés comme pour l'état actuel.</p></div>
          <div class="card info"><span class="eyebrow">4 · La durée de livraison</span><p style="margin:0">Répond-on à la demande du client ?</p></div>
          <div class="card info"><span class="eyebrow">5 · Le plan d'actions</span><p style="margin:0">Les actions retenues et le temps gagné (loi de Pareto : 80 % des gaspillages traités par 20 % des actions).</p></div>
          <div class="card info"><span class="eyebrow">6 · Les standards de poste</span><p style="margin:0">Ceux que prévoit l'état futur, pour tenir les gains.</p></div>
        </div>`,
      mount: (el) => mountMfFuture(el.querySelector('[data-lab="future"]')),
    },
    {
      id: "quiz", title: "Teste-toi",
      html: `
        <p class="intro">Six questions au format de l'examen : le nombre de réponses attendues est indiqué, et <strong>1 point seulement si tout est juste</strong>.</p>
        <div class="quiz" data-quiz></div>
        <div class="q-actions" data-quiz-end></div>`,
      mount: (el) => mountModuleQuiz(el, "cas-vsm", ["cas-vsm", "cas-vsm", "cas-vsm", "cas-vsm"]),
    },
    {
      id: "retenir", title: "À retenir",
      html: `
        <div class="takeaways">
          <div class="card takeaway"><p><strong>Des hypothèses d'abord.</strong> Jours par mois, minutes par jour, composants par plaque : sans elles, aucun calcul ne se compare.</p></div>
          <div class="card takeaway"><p><strong>Cinq étapes.</strong> Construire la VSM ; qualifier et mesurer ; takt, goulot et contraintes ; chasser les muda ; plan d'actions et état futur.</p></div>
          <div class="card takeaway"><p><strong>Le goulot fixe la capacité.</strong> L'étape au temps de cycle le plus long limite le débit de toute l'usine, quels que soient les stocks.</p></div>
          <div class="card takeaway"><p><strong>Pareto.</strong> Peu de gaspillages font l'essentiel du temps perdu : on les traite en premier.</p></div>
          <div class="card takeaway"><p><strong>Réduire les stocks ne suffit pas toujours.</strong> Si la capacité est sous la demande, il faut traiter le goulot, les contraintes et le transport.</p></div>
        </div>`,
    },
  ],
};
