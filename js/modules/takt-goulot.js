// Module « Takt time, goulot et contraintes » (Jour 3) : les indicateurs de la VSM.
import { mountLeadMethods, mountSelf, pceChartSVG, mountPceCalc, mountCalcCheck, mountGoulot, mountYamaBalance } from "../labs/cartographier.js";
import { mountModuleQuiz } from "../moduleQuiz.js";

export const module = {
  id: "takt-goulot",
  sections: [
    {
      id: "accroche", title: "Quatre chiffres pour juger un flux",
      html: `
        <p class="intro">Une VSM dessinée ne dit pas encore si le flux est bon. Quatre indicateurs la chiffrent : combien de temps le produit met à traverser,
        quelle part de ce temps lui apporte de la valeur, à quel rythme le client le demande, et quelle étape limite tout le reste.</p>
        <div class="obj-row obj-row-4">
          <div class="obj"><span class="obj-i" aria-hidden="true">⏱</span>Lead time<small class="muted">le délai de traversée</small></div>
          <div class="obj"><span class="obj-i" aria-hidden="true">%</span>PCE<small class="muted">la part de valeur ajoutée</small></div>
          <div class="obj"><span class="obj-i" aria-hidden="true">♪</span>Takt time<small class="muted">le rythme du client</small></div>
          <div class="obj"><span class="obj-i" aria-hidden="true">⧗</span>Goulot<small class="muted">l'étape qui fixe la capacité</small></div>
        </div>
        <div class="quote" style="text-align:center">Lead time = Σ VA + Σ NVA + Σ NVNE
          <cite>Le lead time additionne les trois natures de temps : celui que vit le client.</cite></div>`,
    },
    {
      id: "lead-time", title: "Le lead time : deux méthodes",
      html: `
        <div class="grid grid-2">
          <div class="card"><span class="eyebrow">Méthode Top-Down</span><p class="mono" style="margin:4px 0 8px">Lead time = Σ temps de cycle + Σ temps de stock</p>
          <p style="margin:0">On additionne les temps des étapes et des stocks, comme sur la frise de la VSM. <strong>Plus précise, plus longue</strong> : il faut suivre le produit.</p></div>
          <div class="card"><span class="eyebrow">Loi de Little</span><p class="mono" style="margin:4px 0 8px">Lead time = Σ en-cours ÷ volume produit</p>
          <p style="margin:0">En-cours : stocks et unités en cours de traitement. Volume produit : la <strong>capacité maximale, fixée par le goulot</strong>.
          <strong>Moins précise, plus rapide</strong> : un comptage suffit.</p></div>
        </div>
        <div class="lab" data-lab="lt"></div>
        <p class="muted" style="font-size:.92rem">La loi de Little est aussi présentée dans <a href="#/module/flux-gaspillages">Flux et gaspillages</a>, avec un calculateur.</p>`,
      mount: (el) => mountLeadMethods(el.querySelector('[data-lab="lt"]')),
    },
    {
      id: "en-cours", title: "Les en-cours dégradent le lead time",
      html: `
        <div class="grid grid-2">
          <div class="card"><span class="eyebrow">Ce que sont les en-cours</span><p style="margin:0">Des pièces non finies : tampons entre étapes, attente après une panne en aval,
          rebuts à retoucher, attente de contrôle.</p></div>
          <div class="card"><span class="eyebrow">Ce qu'ils coûtent</span><p style="margin:0">De l'argent immobilisé, de la non-qualité (obsolescence, péremption),
          une logistique plus complexe, un besoin en fonds de roulement en hausse.</p></div>
        </div>
        <div class="lab" data-lab="self"></div>
        <div class="callout"><p><strong>À débit égal, plus d'en-cours, c'est plus d'attente.</strong> Pour garder le lead time du lundi le mardi, deux leviers :
        augmenter la capacité (un second point de service) ou limiter l'en-cours.</p></div>`,
      mount: (el) => mountSelf(el.querySelector('[data-lab="self"]')),
    },
    {
      id: "pce", title: "Le PCE : l'efficacité du processus",
      html: `
        <div class="grid grid-2" style="align-items:center">
          <div>
            <div class="quote" style="text-align:center;margin-top:0">PCE = Σ temps VA ÷ lead time
              <cite>Process Cycle Efficiency, aussi appelé Value Added Ratio. Temps VA : la somme des temps de cycle des étapes à valeur ajoutée.</cite></div>
            <p>Le PCE est <strong>souvent très faible</strong> : quelques pourcents, parfois moins de 1 %. Un processus amélioré par le Lean dépasse en général <strong>25 %</strong>.</p>
          </div>
          <figure style="margin:0">${pceChartSVG()}<figcaption class="muted" style="font-size:.82rem">Repères de PCE par type de processus (d'après M. George, <em>Lean Six Sigma</em>).</figcaption></figure>
        </div>
        <div class="lab" data-lab="pce"></div>`,
      mount: (el) => mountPceCalc(el.querySelector('[data-lab="pce"]')),
    },
    {
      id: "takt", title: "Le takt time : le rythme du client",
      html: `
        <div class="grid grid-2">
          <div class="quote" style="text-align:center;margin:0">Takt time = temps de production disponible ÷ nombre d'unités à produire
            <cite>Le temps entre deux produits finis bons, au rythme de la demande.</cite></div>
          <div class="card info"><span class="eyebrow">À quoi ça sert ?</span><p style="margin:0">Chaque étape doit pouvoir produire <strong>en dessous du takt</strong>.
          On compare chaque temps de cycle au takt : c'est ainsi qu'on repère le goulot et les contraintes.</p></div>
        </div>
        <div class="lab" data-lab="biberon"></div>
        <p class="muted" style="font-size:.92rem">Le takt, le kanban et le flux tiré sont détaillés dans <a href="#/module/juste-a-temps">Juste-à-temps</a>.</p>`,
      mount: (el) => mountCalcCheck(el.querySelector('[data-lab="biberon"]'), {
        tag: "Exercice", title: "Le biberon",
        intro: `<p class="muted" style="margin:0 0 10px">Un contrat prévoit <strong>101 200 biberons en un an</strong>. Le site est ouvert <strong>230 jours</strong> par an et travaille en
          <strong>2 équipes de 8 h</strong>. Chaque équipe a 30 min de pause et 10 min de briefing.</p>`,
        rows: [
          { label: "Demande du client, en biberons par jour", unit: "/ jour", ans: 440, tol: 0.5, sol: "101 200 ÷ 230 = <strong>440 biberons par jour</strong>." },
          { label: "Temps de travail disponible par jour", unit: "min", ans: 880, tol: 0.5, sol: "2 × 8 × 60 − 2 × 30 − 2 × 10 = <strong>880 minutes</strong> : les pauses et les briefings ne produisent pas." },
          { label: "Takt time", unit: "min", ans: 2, tol: 0.01, sol: "880 ÷ 440 = <strong>2 minutes</strong> : un biberon bon doit sortir toutes les 2 minutes." },
        ],
      }),
    },
    {
      id: "goulot", title: "Contraintes et goulot",
      html: `
        <div class="grid grid-3">
          <div class="card"><span class="eyebrow">Une contrainte</span><p style="margin:0">Une étape <strong>plus longue que le takt time</strong> : elle ne suit pas la demande du client.</p></div>
          <div class="card"><span class="eyebrow">Le goulot</span><p style="margin:0">La contrainte <strong>la plus longue</strong> : elle fixe la capacité de tout le processus.
          Capacité = temps disponible ÷ temps du goulot.</p></div>
          <div class="card"><span class="eyebrow">Ses effets</span><p style="margin:0">Des attentes et des stocks <strong>en amont</strong>. Ses causes peuvent être techniques, organisationnelles ou humaines.</p></div>
        </div>
        <div class="lab" data-lab="goulot"></div>
        <div class="card info"><span class="eyebrow">Penser au temps utilisable</span><p style="margin:0">Une étape rapide mais souvent indisponible (pannes, machine partagée, absences)
        peut être le vrai goulot. On compare alors au takt le temps de cycle <strong>rapporté au temps utilisable</strong> : une étape de 7 s utilisable 50 % du temps
        se comporte comme une étape de 14 s.</p></div>`,
      mount: (el) => mountGoulot(el.querySelector('[data-lab="goulot"]')),
    },
    {
      id: "yamazumi", title: "Le Yamazumi : décomposer le goulot",
      html: `
        <p class="intro"><em>Yamazumi</em> signifie « empiler » en japonais : un histogramme où chaque barre (une étape ou un opérateur) empile ses tâches, par nature,
        face au takt time.</p>
        <div class="lab" data-lab="yz"></div>
        <div class="grid grid-2">
          <div class="card info"><span class="eyebrow">Le construire en 5 étapes</span><ol style="margin:0;padding-left:1.2em">
            <li>Chronométrer chaque tâche au poste, sur plusieurs cycles.</li><li>Classer chaque tâche : VA, NVNE ou NVA.</li>
            <li>Empiler les tâches de chaque étape, une couleur par nature.</li><li>Tracer la ligne du takt time.</li>
            <li>Repérer le goulot et les étapes sous-chargées.</li></ol></div>
          <div class="card info"><span class="eyebrow">À quoi ça sert ?</span><p style="margin:0">Voir la répartition de la charge, repérer le goulot et la part de NVA,
          puis <strong>rééquilibrer</strong> la ligne sur le takt. Pour t'entraîner à équilibrer une ligne poste par poste :
          <a href="#/module/juste-a-temps">le Yamazumi du module Juste-à-temps →</a></p></div>
        </div>`,
      mount: (el) => mountYamaBalance(el.querySelector('[data-lab="yz"]')),
    },
    {
      id: "quiz", title: "Teste-toi",
      html: `
        <p class="intro">Six questions au format de l'examen : le nombre de réponses attendues est indiqué, et <strong>1 point seulement si tout est juste</strong>.</p>
        <div class="quiz" data-quiz></div>
        <div class="q-actions" data-quiz-end></div>`,
      mount: (el) => mountModuleQuiz(el, "takt-goulot", ["takt-goulot", "takt-goulot", "takt-goulot", "takt-goulot"]),
    },
    {
      id: "retenir", title: "À retenir",
      html: `
        <div class="takeaways">
          <div class="card takeaway"><p><strong>Lead time.</strong> Top-Down : Σ temps de cycle + Σ temps de stock (précis). Little : Σ en-cours ÷ volume produit au goulot (rapide).</p></div>
          <div class="card takeaway"><p><strong>Les en-cours font le lead time.</strong> L'essentiel du délai se passe en stock : on réduit les en-cours.</p></div>
          <div class="card takeaway"><p><strong>PCE = Σ VA ÷ lead time</strong>, dans la même unité. Souvent quelques pourcents ; au-delà de 25 % après une démarche Lean.</p></div>
          <div class="card takeaway"><p><strong>Takt = temps disponible ÷ demande.</strong> Une contrainte dépasse le takt ; le goulot, la plus longue, fixe la capacité.</p></div>
          <div class="card takeaway"><p><strong>Yamazumi.</strong> On empile VA, NVNE et NVA par étape : d'abord supprimer le gaspillage, puis rééquilibrer.</p></div>
        </div>`,
    },
  ],
};
