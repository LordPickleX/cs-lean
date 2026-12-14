// Module « Juste-à-temps » (Jour 1, module 3 : maison du Lean, atelier juste-à-temps et références).
import { mountYamazumi, mountKanban, mountLake, mountHeijunka } from "../labs/jat.js";
import { mountAtelier } from "../labs/atelier.js";
import { mountModuleQuiz } from "../moduleQuiz.js";
import { mountHouseZoom } from "../labs/houseZoom.js";

const uapIllustration = `
<svg viewBox="0 0 360 210" role="img" aria-label="Dessin : six postes de travail, des piles de pièces en attente et un client" style="max-width:380px;margin:auto">
  <rect x="8" y="150" width="344" height="10" rx="5" fill="var(--border)"/>
  ${[0, 1, 2, 3, 4, 5].map((k) => {
    const x = 18 + k * 52, pile = [1, 3, 6, 4, 2, 1][k];
    return `<rect x="${x}" y="98" width="40" height="50" rx="7" fill="var(--surface)" stroke="var(--slate)" stroke-width="2"/>
      <circle cx="${x + 20}" cy="84" r="9" fill="var(--slate)"/>
      <text x="${x + 20}" y="128" text-anchor="middle" font-size="13" font-family="Poppins" font-weight="700" fill="var(--slate)">${k + 1}</text>
      ${Array.from({ length: pile }, (_, i) => `<rect x="${x + 4 + (i % 3) * 11}" y="${170 + Math.floor(i / 3) * 11}" width="9" height="9" rx="2" fill="var(--waste)"/>`).join("")}`;
  }).join("")}
  <g transform="translate(330 70)"><rect x="-16" y="0" width="32" height="78" rx="8" fill="var(--va)"/><text x="0" y="44" text-anchor="middle" font-size="10" fill="#fff" font-weight="700" transform="rotate(-90 0 40)">CLIENT</text></g>
  <g transform="translate(180 32)"><rect x="-98" y="-21" width="196" height="32" rx="16" fill="var(--amber)"/>
    <text y="0" text-anchor="middle" font-size="13" font-family="JetBrains Mono" font-weight="500" fill="#2F2A1A">25 pièces · 2 min 30</text></g>
</svg>`;

const kanbanLoop = `
<svg viewBox="0 0 640 218" role="img" aria-label="Schéma : la production remplit le stock, le client consomme, la carte kanban repart vers la production" style="width:100%;max-width:640px;margin:auto">
  <defs><marker id="kb-ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--slate)"/></marker>
  <marker id="kb-ar2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--amber)"/></marker></defs>
  <rect x="20" y="40" width="150" height="80" rx="12" fill="var(--surface)" stroke="var(--slate)" stroke-width="2"/>
  <text x="95" y="86" text-anchor="middle" font-family="Poppins" font-weight="600" font-size="15" fill="var(--heading)">Production</text>
  <rect x="245" y="40" width="150" height="80" rx="12" fill="var(--surface)" stroke="var(--slate)" stroke-width="2"/>
  <text x="320" y="64" text-anchor="middle" font-family="Poppins" font-weight="600" font-size="15" fill="var(--heading)">Distribution</text>
  <text x="320" y="82" text-anchor="middle" font-size="12" fill="var(--text-2)">(stock)</text>
  ${[0, 1, 2, 3].map((i) => `<rect x="${270 + i * 26}" y="92" width="20" height="18" rx="3" fill="var(--va)"/>`).join("")}
  <line x1="262" y1="88" x2="380" y2="88" stroke="var(--waste)" stroke-dasharray="4 3" stroke-width="2"/>
  <text x="320" y="138" text-anchor="middle" font-size="11" fill="var(--waste)">niveau de stock limite</text>
  <rect x="470" y="40" width="150" height="80" rx="12" fill="var(--slate)"/>
  <text x="545" y="86" text-anchor="middle" font-family="Poppins" font-weight="600" font-size="15" fill="#fff">Client</text>
  <path d="M172 80H240" stroke="var(--slate)" stroke-width="3" marker-end="url(#kb-ar)"/>
  <path d="M397 80H465" stroke="var(--slate)" stroke-width="3" marker-end="url(#kb-ar)"/>
  <path d="M320 150 C 320 195, 95 195, 95 126" fill="none" stroke="var(--amber)" stroke-width="3" stroke-dasharray="7 5" marker-end="url(#kb-ar2)"/>
  <g transform="translate(196 170)"><rect x="-26" y="-14" width="52" height="28" rx="4" fill="var(--amber)"/><text y="5" text-anchor="middle" font-family="JetBrains Mono" font-weight="500" font-size="13" fill="#2F2A1A">KANBAN</text></g>
  <text x="350" y="196" font-size="12" fill="var(--text-2)"><tspan x="350">La carte repart vers la production</tspan><tspan x="350" dy="15">quand le stock limite est atteint</tspan></text>
</svg>`;

export const module = {
  id: "juste-a-temps",
  sections: [
    {
      id: "accroche", title: "25 pièces en 2 min 30",
      html: `
        <div class="grid grid-2" style="align-items:center;gap:32px">
          <div>
            <p class="intro">Une entreprise fournit des pièces pour l'aéronautique. Elle subit des <strong>pertes financières</strong> dues à des
            <strong>retards de production</strong>. Après un diagnostic rapide, on pense que le problème vient du <strong>nombre de produits en stock</strong>.</p>
            <p>Le directeur découvre l'approche Lean et demande à ses chefs d'équipe <strong>des résultats concrets, avec peu d'investissement</strong>.
            Le client veut <strong>25 pièces en 2 min 30</strong>, soit 84 000 pièces par mois.</p>
          </div>
          ${uapIllustration}
        </div>
        <h3>Les objectifs de l'unité autonome de production (UAP)</h3>
        <div class="grid grid-3">
          <div class="card info"><span class="eyebrow">Client</span><p style="margin:0"><strong class="mono">25 pièces en 2 min 30</strong> et un temps de traversée (<em>lead time</em>) de <strong class="mono">25 s</strong>.</p></div>
          <div class="card info"><span class="eyebrow">Entreprise</span><p style="margin:0"><strong class="mono">En-cours &lt; 6</strong> et <strong class="mono">95 %</strong> de produits conformes livrés au client.</p></div>
          <div class="card info"><span class="eyebrow">Individuels</span><p style="margin:0"><strong>0 rebut</strong> et un bonus si chacun produit toutes ses pièces… Des objectifs qui poussent chaque poste à produire, pas le flux.</p></div>
        </div>
        <div class="callout slate" style="margin-top:16px"><p><strong>La question du module :</strong> comment livrer la bonne quantité, au bon moment,
        sans stock ni surproduction ? C'est le premier pilier de la Maison du Lean : le <strong>juste-à-temps</strong>. Tu joueras l'atelier complet en fin de module.</p></div>`,
    },
    {
      id: "definition", title: "Juste-à-temps : la bonne quantité, au bon moment",
      html: `
        <div class="grid grid-2" style="align-items:center;gap:28px">
          <div>
            <p class="intro">Le juste-à-temps consiste à <strong>organiser le flux de production pour livrer la bonne quantité au bon moment,
            en réduisant le coût par l'élimination des gaspillages.</strong></p>
            <p>C'est le pilier gauche de la Maison du Lean (le pilier droit est le <strong>jidoka</strong> : ne jamais transmettre un défaut).
            Il repose sur une base : l'<strong>heijunka</strong>, le lissage de la production.</p>
          </div>
          <div class="card" style="padding:12px" data-house></div>
        </div>
        <h3>Trois leviers</h3>
        <div class="grid grid-3">
          <div class="card" style="border-top:6px solid var(--waste)"><span class="chip waste">1 · Muda · Muri · Mura</span><h3 style="margin-top:10px">Éliminer les gaspillages</h3>
            <p style="margin:0">Identifier et éliminer les 3 « M » : le gaspillage, la surcharge et l'irrégularité.</p></div>
          <div class="card" style="border-top:6px solid var(--amber)"><span class="chip amber">2 · Takt time</span><h3 style="margin-top:10px">Synchroniser avec le client</h3>
            <p style="margin:0">Caler le temps de cycle sur le takt time : <strong>ni surproduction, ni rupture</strong>.</p></div>
          <div class="card" style="border-top:6px solid var(--va)"><span class="chip va">3 · Kanban</span><h3 style="margin-top:10px">Tirer le flux</h3>
            <p style="margin:0">Obtenir le bon produit, au bon endroit, au bon moment : un <strong>système visuel déclenche la production</strong>.</p></div>
        </div>
        <div class="callout" style="margin-top:16px"><p><strong>Sur la base de l'heijunka :</strong> réduire les stocks en produisant selon la demande réelle du client,
        et éviter les variations de charge pour une production stable et efficace.</p></div>`,
      mount: (el) => mountHouseZoom(el.querySelector("[data-house]"), "jat"),
    },
    {
      id: "takt", title: "Le takt time : le rythme du client",
      html: `
        <div class="grid grid-2" style="gap:28px;align-items:start">
          <div>
            <p class="intro">Le <strong>takt time</strong> est le rythme souhaité par le client pour recevoir les produits ou services.
            La demande est livrée dans les temps quand <strong>le takt est respecté à chaque étape</strong> du processus.</p>
            <ul>
              <li>C'est le temps entre <strong>deux produits finis bons</strong>, conformes aux exigences du client.</li>
              <li>Il fait apparaître l'<strong>activité goulot</strong> et les activités contraintes.</li>
              <li>En pratique, on vise un temps de cycle <strong>légèrement inférieur au takt</strong> pour couvrir les aléas, sans produire plus vite
              que la demande ni créer de stock : il faut trouver le bon équilibre.</li>
            </ul>
          </div>
          <div>
            <div class="quote" style="text-align:center;margin-top:0">Takt time = temps de production disponible ÷ nombre d'unités à produire
              <cite>Exemple : 420 min ÷ 21 unités = 20 min par unité, soit 3 unités par heure.</cite></div>
            <svg viewBox="0 0 350 170" role="img" aria-label="Trois opérations de 15, 24 et 18 minutes face à un takt de 20 minutes" style="width:100%;max-width:370px;display:block;margin:10px auto 0">
              <line x1="24" y1="${140 - 20 * 4.5}" x2="300" y2="${140 - 20 * 4.5}" stroke="var(--amber)" stroke-width="2.5" stroke-dasharray="7 4"/>
              ${[[15, "Opération 1"], [24, "Opération 2"], [18, "Opération 3"]].map(([v, l], i) => `<rect x="${40 + i * 92}" y="${140 - v * 4.5}" width="56" height="${v * 4.5}" rx="5" fill="${v > 20 ? "var(--waste)" : "var(--va)"}"/>
                <text x="${68 + i * 92}" y="132" text-anchor="middle" font-family="JetBrains Mono" font-size="12" font-weight="700" fill="#fff">${v} min</text>
                <text x="${68 + i * 92}" y="158" text-anchor="middle" font-size="11" fill="var(--text-2)">${l}</text>`).join("")}
              <text x="304" y="${137 - 20 * 4.5}" font-size="11" fill="var(--text-2)">takt</text><text x="304" y="${151 - 20 * 4.5}" font-size="11" fill="var(--text-2)">20 min</text>
              <text x="${68 + 92}" y="${132 - 24 * 4.5}" text-anchor="middle" font-size="11" font-weight="700" fill="var(--waste)">goulot</text>
            </svg>
          </div>
        </div>
        <div class="lab" data-lab="yamazumi"></div>
        <div class="callout slate"><p><strong>Défis :</strong> à 460 unités, élimine la NVA puis confie une tâche du poste 2 au poste 3.
        Monte à <strong>500</strong> (takt 50,4 s) : il faut un équilibrage fin. À <strong>540</strong> (takt 46,7 s), il faudra en plus <strong>alléger les NVNE</strong>.
        Enfin, à 400 unités, <strong>3 postes</strong> suffisent-ils ?</p></div>
        <p class="muted" style="font-size:.92rem">Pour t'entraîner au calcul du takt avec des énoncés pièges : <a href="#/formules?ex=takt">exercices de formules →</a></p>`,
      mount: (el) => mountYamazumi(el.querySelector('[data-lab="yamazumi"]')),
    },
    {
      id: "kanban", title: "Le kanban : un signal pour tirer le flux",
      html: `
        <p class="intro">Le <strong>kanban</strong>, aussi appelé <strong>« méthode supermarché »</strong>, est indispensable au juste-à-temps.
        Conçu par <strong>Taiichi Ohno</strong>, c'est souvent une simple étiquette : elle signale à la production que <strong>le niveau de stock limite est atteint</strong>.</p>
        ${kanbanLoop}
        <div class="grid grid-2" style="margin-top:18px">
          <div class="card"><h3>Flux poussé</h3><p style="margin:0">On produit selon une <strong>prévision</strong>, chaque poste au maximum de sa capacité.
            Résultat : surproduction quand la demande baisse, rupture quand elle monte, et des en-cours partout.</p></div>
          <div class="card" style="border-color:var(--va)"><h3>Flux tiré</h3><p style="margin:0">La production ne démarre <strong>qu'à la demande</strong> : chaque poste ne refabrique que
            ce que l'aval a consommé. Le nombre de cartes plafonne les en-cours.</p></div>
        </div>
        <h3>Ses avantages</h3>
        <div class="grid grid-2" style="gap:10px">
          ${[
            ["Réduit drastiquement les stocks", "gain de place, frais financiers en baisse."],
            ["Améliore la relation client / fournisseur", "en interne comme à l'extérieur."],
            ["Stabilise le processus", "réduit le lead time, gagne en réactivité."],
            ["Met le système « sous tension »", "les anomalies se voient plus vite."],
            ["Peu d'investissement", "peu de moyens matériels."],
          ].map(([a, b]) => `<div class="card info" style="padding:12px 16px"><strong>${a}</strong> : ${b}</div>`).join("")}
        </div>
        <div class="lab" data-lab="kanban"></div>`,
      mount: (el) => mountKanban(el.querySelector('[data-lab="kanban"]')),
    },
    {
      id: "stock", title: "Quand le stock cache les problèmes",
      html: `
        <p class="intro">Un niveau de stock élevé donne l'impression que tout va bien : le client est servi. Mais le stock <strong>cache les problèmes</strong>
        (qualité, pannes, fournisseurs, grandes tailles de lots…). Le juste-à-temps baisse le niveau de l'eau pour <strong>faire apparaître les rochers</strong>, et les traiter.</p>
        <div class="lab" data-lab="lake"></div>
        <div class="callout waste"><p><strong>À retenir :</strong> stock élevé, problèmes cachés ; stock réduit, problèmes visibles.
        C'est aussi pour cela que la <strong>surproduction</strong> est le pire des gaspillages : elle remplit le lac.</p></div>`,
      mount: (el) => mountLake(el.querySelector('[data-lab="lake"]')),
    },
    {
      id: "heijunka", title: "Heijunka : lisser la production",
      html: `
        <div class="grid grid-3">
          <div class="card info"><h3>Lisser volume et mix</h3><p style="margin:0">Lisser le <strong>volume</strong> et la <strong>variété (le mix)</strong> de ce que l'on produit.</p></div>
          <div class="card info"><h3>Moins de stocks</h3><p style="margin:0">On produit ce que le client demande, <strong>au rythme où il le demande</strong>.</p></div>
          <div class="card info"><h3>Moins de pics et de creux</h3><p style="margin:0">Un flux régulier limite la surcharge (<strong>muri</strong>) et le déséquilibre (<strong>mura</strong>).</p></div>
        </div>
        <div class="lab" data-lab="heijunka"></div>
        <div class="callout"><p><strong>L'outil :</strong> la <strong>boîte heijunka</strong>, un tableau de cartes kanban réparties par créneau horaire.
        Même quantité produite, charge régulière, clients servis plus vite.</p></div>`,
      mount: (el) => mountHeijunka(el.querySelector('[data-lab="heijunka"]')),
    },
    {
      id: "atelier", title: "L'atelier juste-à-temps",
      html: `
        <p class="intro">À toi de jouer : 5 rounds pour transformer l'UAP. Comme en formation, <strong>une seule amélioration de processus par round</strong>
        (principe pédagogique) ; certaines propositions sont des pièges.</p>
        <div class="grid grid-3" style="margin-bottom:16px">
          <div class="card info"><span class="eyebrow">Règles de départ</span><p style="margin:0">Tous les postes forment des <strong>lots de 5</strong> avant de passer au suivant. On démarre en <strong>flux poussé</strong>, avec des objectifs individuels.</p></div>
          <div class="card info"><span class="eyebrow">Logistique</span><p style="margin:0">Sauf entre voisins, les pièces passent par la <strong>logistique</strong> : du transport et de l'attente.</p></div>
          <div class="card info"><span class="eyebrow">Qualité</span><p style="margin:0">Une pièce tombée est <strong>non conforme</strong> et part au rebut ; le poste 6 contrôle, mais laisse passer des défauts.</p></div>
        </div>
        <div class="lab" data-lab="atelier"></div>
        <h3>Les questions du débriefing</h3>
        <div class="grid grid-2">
          <div class="card"><p style="margin:0"><strong>Avez-vous atteint l'objectif</strong> fixé par la direction et le client : 25 pièces en 2 min 30 ?</p></div>
          <div class="card"><p style="margin:0"><strong>Quelles actions</strong> ont amélioré significativement le temps de production ? Certaines ont-elles eu l'effet inverse ?</p></div>
          <div class="card"><p style="margin:0"><strong>L'ordre de mise en place</strong> des actions d'amélioration a-t-il une importance ?</p></div>
          <div class="card"><p style="margin:0"><strong>Quels gaspillages</strong> as-tu vus : attente, transport, stock, surproduction, non-conformité ?</p></div>
        </div>`,
      mount: (el) => mountAtelier(el.querySelector('[data-lab="atelier"]')),
    },
    {
      id: "quiz", title: "Teste-toi",
      html: `
        <p class="intro">Six questions au format de l'examen : le nombre de réponses attendues est indiqué, et <strong>1 point seulement si tout est juste</strong>.</p>
        <div class="quiz" data-quiz></div>
        <div class="q-actions" data-quiz-end></div>`,
      mount: (el) => mountModuleQuiz(el, "juste-a-temps", ["jat", "jat", "jat", "maison"]),
    },
    {
      id: "retenir", title: "À retenir",
      html: `
        <div class="takeaways">
          <div class="card takeaway"><p><strong>La bonne quantité, au bon moment.</strong> Le juste-à-temps organise le flux pour livrer ce que le client demande,
          quand il le demande, en éliminant les gaspillages. Trois leviers : <strong>3M, takt time, kanban</strong>, sur la base de l'<strong>heijunka</strong>.</p></div>
          <div class="card takeaway"><p><strong>Le takt time donne le rythme.</strong> Takt = temps disponible ÷ demande. Chaque étape doit le tenir :
          celle qui le dépasse est le goulot. On supprime le gaspillage, puis on équilibre.</p></div>
          <div class="card takeaway"><p><strong>Le kanban tire le flux.</strong> Une carte signale que le stock limite est atteint : on ne produit que ce qui a été consommé.
          Peu d'investissement, des stocks réduits, un système sous tension où les anomalies se voient.</p></div>
          <div class="card takeaway"><p><strong>Le stock cache les problèmes.</strong> Baisser le stock les rend visibles ; lisser la production (A B C A B C)
          évite les pics de charge et réduit les stocks.</p></div>
        </div>
        <div class="card next-module" style="margin-top:28px">
          <div><span class="eyebrow">Et maintenant ?</span><h3 style="margin:0">S'entraîner sur le juste-à-temps en conditions d'examen</h3></div>
          <a class="btn btn-primary" href="#/examen?module=juste-a-temps">Examen blanc ciblé →</a>
        </div>`,
    },
  ],
};
