// Module « Origines et définition du Lean » (Jour 1, introduction au Lean).
import { mountClassifier } from "../labs/classify.js";
import { mountTimeline, mountIceberg, mountPrinciples } from "../labs/intro.js";
import { mountModuleQuiz } from "../moduleQuiz.js";

// Deux façons de produire : la file de la production de masse et la cellule qui sert chaque client.
const twoModels = `
<svg viewBox="0 0 360 200" role="img" aria-label="Dessin : une grande pile de produits identiques face à des produits variés livrés à des clients" style="max-width:380px;margin:auto">
  <g transform="translate(18 30)">
    ${[0, 1, 2, 3].map((r) => [0, 1, 2, 3, 4].map((c) => `<rect x="${c * 24}" y="${110 - r * 24}" width="20" height="20" rx="3" fill="var(--slate)" opacity="${0.55 + r * 0.12}"/>`).join("")).join("")}
    <text x="58" y="160" text-anchor="middle" font-size="12" fill="var(--text-2)">« on arrose »</text>
  </g>
  <path d="M150 100h40" stroke="var(--border)" stroke-width="4" stroke-dasharray="6 5"/>
  <g transform="translate(206 30)">
    ${[["var(--va)", 0], ["var(--amber)", 1], ["var(--waste)", 2]].map(([col, i]) => `
      <rect x="0" y="${14 + i * 44}" width="22" height="22" rx="4" fill="${col}"/>
      <path d="M28 ${25 + i * 44}h52" stroke="var(--slate)" stroke-width="2.5" marker-end="url(#om-a)"/>
      <circle cx="104" cy="${18 + i * 44}" r="8" fill="var(--slate)"/><path d="M92 ${40 + i * 44}q12 -16 24 0" fill="var(--slate)"/>`).join("")}
    <text x="58" y="160" text-anchor="middle" font-size="12" fill="var(--text-2)">« on cible »</text>
  </g>
  <defs><marker id="om-a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--slate)"/></marker></defs>
</svg>`;

// Approche processus (ISO 9000:2015) : entrées → activités → sorties, ressources et qualité du processus.
const processSchema = `
<svg viewBox="0 0 640 190" role="img" aria-label="Schéma d'un processus : entrées, activités, sorties, avec ressources et qualité du processus" style="width:100%;max-width:680px;margin:auto;display:block">
  <defs><marker id="ps-a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--slate)"/></marker></defs>
  <rect x="110" y="18" width="420" height="26" rx="13" fill="var(--surface-2)" stroke="var(--border)"/>
  <text x="320" y="36" text-anchor="middle" font-size="13" fill="var(--heading)" font-weight="600">Qualité du processus</text>
  <rect x="10" y="70" width="86" height="54" rx="10" fill="var(--surface)" stroke="var(--slate)" stroke-width="2"/>
  <text x="53" y="102" text-anchor="middle" font-family="Poppins" font-weight="600" font-size="14" fill="var(--heading)">Entrées</text>
  ${[0, 1, 2, 3, 4].map((i) => `<path d="M${118 + i * 84} 72h62l14 25l-14 25h-62l14 -25z" fill="${i % 2 ? "var(--va)" : "#17A589"}"/>
    <text x="${157 + i * 84}" y="102" text-anchor="middle" font-size="12" font-weight="600" fill="#fff">Activité</text>`).join("")}
  <path d="M96 97h18" stroke="var(--slate)" stroke-width="2.5" marker-end="url(#ps-a)"/>
  <path d="M532 97h14" stroke="var(--slate)" stroke-width="2.5" marker-end="url(#ps-a)"/>
  <rect x="548" y="70" width="86" height="54" rx="10" fill="var(--slate)"/>
  <text x="591" y="102" text-anchor="middle" font-family="Poppins" font-weight="600" font-size="14" fill="#fff">Sorties</text>
  <rect x="210" y="150" width="220" height="26" rx="13" fill="var(--amber)"/>
  <text x="320" y="168" text-anchor="middle" font-size="13" font-weight="600" fill="#2F2A1A">Ressources</text>
  <path d="M320 150v-24" stroke="var(--amber)" stroke-width="2.5" marker-end="url(#ps-a)"/>
</svg>`;

export const module = {
  id: "origines",
  sections: [
    {
      id: "accroche", title: "Le Lean, c'est quoi pour toi ?",
      html: `
        <p class="intro">Tout le monde a une idée du Lean. Certaines sont justes, d'autres sont des <strong>idées reçues</strong> tenaces.
        Avant d'entrer dans le cours, fais le point sur la tienne.</p>
        <div class="lab" data-lab="myths"></div>`,
      mount: (el) => mountClassifier(el.querySelector('[data-lab="myths"]'), {
        title: "C'est le Lean, ou c'est une idée reçue ?",
        intro: "Pour chaque affirmation, choisis. Tu reverras chaque point dans le module.",
        options: [{ v: "lean", label: "C'est le Lean", color: "var(--va)" }, { v: "myth", label: "Idée reçue", color: "var(--waste)" }],
        items: [
          { t: "Créer de la valeur pour le client en éliminant les gaspillages", a: "lean", why: "C'est le cœur de la démarche, avec les personnes." },
          { t: "Réduire les effectifs", a: "myth", why: "Améliorer le moral des employés fait partie des cinq objectifs du Lean : on améliore avec les personnes, pas contre elles." },
          { t: "Un sujet réservé aux usines", a: "myth", why: "En Lean, produire, c'est créer : un produit, un service ou une information. Tous les domaines sont concernés." },
          { t: "Une boîte à outils qu'il suffit d'appliquer", a: "myth", why: "C'est l'image de l'iceberg : sans principes ni management, les outils échouent." },
          { t: "Améliorer en continu, par petits pas, en impliquant tout le monde", a: "lean", why: "C'est le kaizen : la culture de l'amélioration continue." },
          { t: "Réduire coûts et délais tout en améliorant qualité, sécurité et moral", a: "lean", why: "Les cinq objectifs du Lean sont visés ensemble." },
          { t: "Faire travailler les gens plus vite", a: "myth", why: "On chasse les attentes, les stocks et les transports, pas la vitesse des gestes : c'est le flux qui accélère." },
        ],
      }),
    },
    {
      id: "modeles", title: "Deux modèles de production",
      html: `
        <div class="grid grid-2" style="align-items:center;gap:28px">
          <div>
            <p class="intro">Au XXᵉ siècle, deux façons de produire s'opposent. Le <strong>modèle tayloriste-fordien</strong> produit en masse,
            le <strong>modèle Lean</strong> produit ce que chaque client attend.</p>
            <p>Les différences ne portent pas seulement sur les volumes : elles touchent aussi la place des personnes et la façon de manager.</p>
          </div>
          ${twoModels}
        </div>
        <div class="lab" data-lab="models"></div>
        <div class="table-wrap table-fit" style="margin-top:16px"><table class="data">
          <thead><tr><th></th><th>Modèle tayloriste-fordien</th><th>Modèle Lean</th></tr></thead>
          <tbody>
            <tr><th>Typologie</th><td>Production de masse, grands volumes, faible différenciation</td><td>Production personnalisée, faibles volumes, forte personnalisation</td></tr>
            <tr><th>Objectif</th><td>Volume et prix abordable avant la qualité : « on arrose »</td><td>Le bon produit pour chaque client, fidélisation : « on cible »</td></tr>
            <tr><th>Les exécutants</th><td>Des bras : ils exécutent un travail pensé par un autre</td><td>Des individus, associés à l'organisation de leur travail</td></tr>
            <tr><th>Management</th><td>Command &amp; Control : forte prescription, surveillance</td><td>Empowerment : délégation, autonomie</td></tr>
          </tbody></table></div>`,
      mount: (el) => mountClassifier(el.querySelector('[data-lab="models"]'), {
        title: "Quel modèle ?",
        options: [{ v: "tf", label: "Tayloriste-fordien", color: "var(--slate)" }, { v: "lean", label: "Lean", color: "var(--va)" }],
        items: [
          { t: "Grands volumes de produits peu différenciés", a: "tf", why: "La production de masse." },
          { t: "Petits volumes, forte personnalisation", a: "lean", why: "Le bon produit pour chaque client." },
          { t: "Le volume et le prix passent avant la qualité", a: "tf", why: "« On arrose » le marché." },
          { t: "Fidéliser chaque client avec le bon produit", a: "lean", why: "« On cible »." },
          { t: "Les exécutants appliquent un travail pensé par d'autres", a: "tf", why: "Le taylorisme sépare ceux qui pensent et ceux qui font." },
          { t: "Les personnes sont associées à l'organisation de leur travail", a: "lean", why: "Ce sont des individus, pas des bras." },
          { t: "Forte prescription et surveillance (Command & Control)", a: "tf", why: "Le management par le contrôle." },
          { t: "Délégation et autonomie (empowerment)", a: "lean", why: "Le management Lean responsabilise." },
        ],
      }),
    },
    {
      id: "histoire", title: "Une histoire de plus d'un siècle",
      html: `
        <p class="intro">Le Lean ne sort pas de nulle part : il naît chez <strong>Toyota</strong>, se nourrit d'idées venues des États-Unis,
        puis est <strong>théorisé par le MIT en 1990</strong>.</p>
        <div class="lab" data-lab="timeline"></div>`,
      mount: (el) => mountTimeline(el.querySelector('[data-lab="timeline"]')),
    },
    {
      id: "definition", title: "Le Lean, c'est quoi ?",
      html: `
        <div class="grid grid-2" style="gap:20px">
          <div class="card"><span class="eyebrow">Le mot</span><h3 style="margin:4px 0 8px">lean</h3>
            <p style="margin:0">En anglais : <strong>maigre, pauvre</strong>. Le nom vient du livre <em>The Machine That Changed the World</em> (MIT, 1990).</p></div>
          <div class="card"><span class="eyebrow">L'ambition</span><h3 style="margin:4px 0 8px">Une culture du kaizen</h3>
            <p style="margin:0">Créer une culture de l'<strong>amélioration continue</strong> : tenter toujours d'atteindre la perfection de la production,
            <strong>en impliquant les employés</strong>.</p></div>
        </div>
        <h3 style="margin-top:26px">Cinq objectifs visés ensemble</h3>
        <div class="obj-row">
          ${[["€", "Réduire les coûts"], ["⏱", "Réduire les délais"], ["✓", "Améliorer la qualité"], ["⛑", "Améliorer la sécurité"], ["☺", "Améliorer le moral des employés"]]
            .map(([i, t]) => `<div class="obj"><span class="obj-i" aria-hidden="true">${i}</span><span>${t}</span></div>`).join("")}
        </div>
        <div class="callout"><p><strong>« Produire », en Lean, c'est créer.</strong> Le mot ne désigne pas le service Production ni l'usine :
        produire, c'est créer un produit, un service ou une information. Le Lean s'applique à <strong>tous les domaines</strong>.</p></div>
        <h3 style="margin-top:26px">Lean et Six Sigma : deux regards complémentaires</h3>
        <div class="grid grid-2" style="gap:16px">
          <div class="card"><h4 style="margin-top:0">Lean : le flux</h4><ul style="margin:0">
            <li><strong>Regarde</strong> le flux de valeur, de la commande du client à la livraison.</li>
            <li><strong>Fait</strong> : éliminer les gaspillages (3M), tirer le flux, standardiser.</li>
            <li><strong>Vise</strong> des délais et des coûts réduits.</li></ul></div>
          <div class="card"><h4 style="margin-top:0">Six Sigma : la variabilité</h4><ul style="margin:0">
            <li><strong>Regarde</strong> la variabilité et les défauts du processus.</li>
            <li><strong>Fait</strong> : mesurer, analyser les causes avec des données, maîtriser.</li>
            <li><strong>Vise</strong> des résultats stables et peu de défauts.</li></ul></div>
        </div>
        <div class="dmaic" aria-label="DMAIC : la méthode de projet qui réunit Lean et Six Sigma">
          ${[["D", "Définir", "Define"], ["M", "Mesurer", "Measure"], ["A", "Analyser", "Analyze"], ["I", "Améliorer", "Improve"], ["C", "Contrôler", "Control"]]
            .map(([l, f, e]) => `<div><strong>${l}</strong><span>${f}</span><small>${e}</small></div>`).join("")}
        </div>
        <p class="muted" style="text-align:center;margin-top:6px"><strong>DMAIC</strong> : la méthode de projet qui les réunit (jours 6 à 8).</p>`,
    },
    {
      id: "processus", title: "L'approche processus",
      html: `
        <p class="intro">Pour améliorer, le Lean regarde des <strong>processus</strong>, pas des services isolés.</p>
        <div class="quote" style="margin-top:0">Un processus est un ensemble d'activités corrélées ou en interaction qui utilise des éléments d'entrée pour produire un résultat escompté.<cite>ISO 9000:2015</cite></div>
        <div class="card" style="padding:16px">${processSchema}</div>
        <h3 style="margin-top:22px">Un processus suppose…</h3>
        <div class="grid grid-4" style="gap:12px">
          <div class="card"><h4 style="margin-top:0">Des entrées mesurables</h4><p style="margin:0" class="muted">Intrants, ou <em>inputs</em>.</p></div>
          <div class="card"><h4 style="margin-top:0">Une valeur ajoutée</h4><p style="margin:0" class="muted">Il transforme vraiment.</p></div>
          <div class="card"><h4 style="margin-top:0">Des sorties mesurables</h4><p style="margin:0" class="muted">Conformes à des critères définis à l'avance.</p></div>
          <div class="card"><h4 style="margin-top:0">Un caractère reproductible</h4><p style="margin:0" class="muted">On sait le refaire à l'identique.</p></div>
        </div>`,
    },
    {
      id: "iceberg", title: "Outils versus management",
      html: `
        <p class="intro">Kanban, 5S, tableaux d'indicateurs : ce sont les outils qu'on remarque en visitant une entreprise Lean.
        Mais ils ne sont que la <strong>partie visible</strong>.</p>
        <div class="lab" data-lab="ice"></div>`,
      mount: (el) => mountIceberg(el.querySelector('[data-lab="ice"]')),
    },
    {
      id: "principes", title: "Les 5 principes du Lean",
      html: `
        <p class="intro">En 1996, dans <em>Lean Thinking</em>, Womack et Jones résument la démarche en <strong>cinq principes</strong>.
        Ils permettent d'améliorer une situation tout en limitant les investissements.</p>
        <div class="lab" data-lab="pr"></div>
        <div class="lab" data-lab="prtools"></div>`,
      mount: (el) => {
        mountPrinciples(el.querySelector('[data-lab="pr"]'));
        mountClassifier(el.querySelector('[data-lab="prtools"]'), {
          title: "À quel principe rattacher chaque outil ?",
          options: [
            { v: "1", label: "1 · Valeur" }, { v: "2", label: "2 · Flux de valeur" }, { v: "3", label: "3 · Écoulement" },
            { v: "4", label: "4 · Tirer" }, { v: "5", label: "5 · Perfection" },
          ],
          items: [
            { t: "Questionnaires et interviews clients", a: "1", why: "On spécifie la valeur avec le client." },
            { t: "Analyse VA / NVA / NVNE", a: "1", why: "Distinguer ce pour quoi le client est prêt à payer." },
            { t: "Cartographie VSM", a: "2", why: "Voir toute la chaîne d'activités, de bout en bout." },
            { t: "Mesure du lead time et du PCE", a: "2", why: "Mesurer le flux de valeur dans son ensemble." },
            { t: "Flux pièce à pièce", a: "3", why: "Les opérations s'enchaînent sans interruption." },
            { t: "SMED", a: "3", why: "Des changements de série courts évitent d'interrompre l'écoulement." },
            { t: "Kanban", a: "4", why: "La production ne démarre qu'à la demande." },
            { t: "PDCA", a: "5", why: "La roue du progrès permanent." },
          ],
        });
      },
    },
    {
      id: "quiz", title: "Teste-toi",
      html: `
        <p class="intro">Six questions au format de l'examen : le nombre de réponses attendues est indiqué, et <strong>1 point seulement si tout est juste</strong>.</p>
        <div class="quiz" data-quiz></div>
        <div class="q-actions" data-quiz-end></div>`,
      mount: (el) => mountModuleQuiz(el, "origines", ["origines", "origines", "origines", "origines"]),
    },
    {
      id: "retenir", title: "À retenir",
      html: `
        <div class="takeaways">
          <div class="card takeaway"><p><strong>De la valeur, avec les personnes.</strong> Le Lean crée de la valeur pour le client en éliminant les gaspillages,
          en impliquant les employés. Cinq objectifs ensemble : coûts, délais, qualité, sécurité, moral.</p></div>
          <div class="card takeaway"><p><strong>Deux modèles.</strong> Le tayloriste-fordien « arrose » avec des volumes et du contrôle ;
          le Lean « cible » chaque client, avec délégation et autonomie.</p></div>
          <div class="card takeaway"><p><strong>Une histoire.</strong> Du métier à tisser de Sakichi Toyoda (1896) au TPS, théorisé par le MIT en 1990 :
          naissance du mot Lean. Produire, c'est créer : le Lean s'applique partout.</p></div>
          <div class="card takeaway"><p><strong>Les outils ne suffisent pas.</strong> L'iceberg : sous les outils visibles, le management, le système et les principes
          font durer les gains.</p></div>
          <div class="card takeaway"><p><strong>Cinq principes</strong> (Lean Thinking, 1996) : spécifier la valeur, identifier le flux de valeur,
          favoriser l'écoulement, tirer les flux, viser la perfection.</p></div>
        </div>
        <div class="card next-module" style="margin-top:28px">
          <div><span class="eyebrow">Et maintenant ?</span><h3 style="margin:0">Construire la Maison du Lean</h3></div>
          <a class="btn btn-primary" href="#/module/maison">Module suivant →</a>
        </div>`,
    },
  ],
};
