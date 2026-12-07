// Module « Les 5S » (Jour 2) : trier, situer, scintiller, standardiser, suivre et progresser.
import { mountFindTools, mountFiveSCycle } from "../labs/stabiliser.js";
import { mountClassifier } from "../labs/classify.js";
import { mountModuleQuiz } from "../moduleQuiz.js";

const OBJ = [
  ["⏱", "Éviter les pertes de temps et les déplacements"], ["♻", "Diminuer les gaspillages"],
  ["👁", "Rendre les écarts évidents"], ["▢", "Gagner de l'espace"],
  ["🤝", "Impliquer le personnel dans le progrès"], ["≡", "Standardiser les lieux et les pratiques"],
  ["⚡", "Réduire les irritants : objets cherchés, outils cassés, documents perdus"], ["⛑", "Améliorer la sécurité, limiter les accidents"],
];

const zad = `
<svg viewBox="0 0 640 210" role="img" aria-label="Schéma de décision : utile, pas utile pour moi, inutile" class="zad-svg">
  <rect x="10" y="78" width="130" height="56" rx="10" fill="var(--slate)"/>
  <text x="75" y="102" text-anchor="middle" font-family="Poppins" font-weight="700" font-size="14" fill="#fff">Cet objet</text>
  <text x="75" y="120" text-anchor="middle" font-family="Poppins" font-weight="700" font-size="14" fill="#fff">est-il utile ?</text>
  ${[["Oui, utile", "Je le range à son poste", "va", 20], ["Pas utile pour moi", "Zone d'attente (ZAD), avec une date", "amber", 80], ["Inutile", "Je le valorise, sinon je le jette", "waste", 140]]
    .map(([t, d, c, y]) => `<path d="M140 106 C 170 106, 170 ${y + 26}, 200 ${y + 26}" fill="none" stroke="var(--text-2)" stroke-width="2"/>
    <rect x="200" y="${y}" width="420" height="52" rx="10" fill="var(--surface)" stroke="var(--${c})" stroke-width="2.5"/>
    <rect x="200" y="${y}" width="10" height="52" rx="4" fill="var(--${c})"/>
    <text x="224" y="${y + 22}" font-family="Poppins" font-weight="700" font-size="15" fill="var(--heading)">${t}</text>
    <text x="224" y="${y + 41}" font-size="14" fill="var(--text-2)">${d}</text>`).join("")}
</svg>`;

export const module = {
  id: "5s",
  sections: [
    {
      id: "accroche", title: "Où est passée la clé ?",
      html: `
        <p class="intro">Chercher un outil, contourner un carton, utiliser des ciseaux émoussés faute de mieux… Ces minutes perdues ne se voient pas,
        mais elles s'additionnent toute la journée. Les <strong>5S</strong> s'y attaquent avec des principes simples, et des gains immédiats.</p>
        <div class="lab" data-lab="find"></div>`,
      mount: (el) => mountFindTools(el.querySelector('[data-lab="find"]')),
    },
    {
      id: "pourquoi", title: "Un outil simple, un levier puissant",
      html: `
        <p class="intro">Malgré leur apparente simplicité, les 5S posent la base d'une démarche de <strong>progrès permanent</strong>.
        Cinq actions, cinq mots japonais commençant par S, qui se suivent et se répètent.</p>
        <div class="grid grid-2">
          <div class="card"><span class="eyebrow">Un poste fonctionnel</span><p style="margin:0">Les 5S construisent un poste de travail où l'on trouve tout, tout de suite,
          et où <strong>chaque écart saute aux yeux</strong>.</p></div>
          <div class="card"><span class="eyebrow">Un levier de communication</span><p style="margin:0">Visibles et concrets, ils montrent à toute l'organisation
          la force d'une démarche Lean : c'est souvent le premier chantier mené.</p></div>
        </div>
        <h3>Huit objectifs</h3>
        <div class="obj-row obj-row-4">${OBJ.map(([i, t]) => `<div class="obj"><span class="obj-i" aria-hidden="true">${i}</span>${t}</div>`).join("")}</div>
        <div class="callout"><p><strong>Éviter de salir plutôt que nettoyer.</strong> Les 5S ne sont pas un grand ménage : ils cherchent la source du désordre
        et de la saleté pour la supprimer.</p></div>`,
    },
    {
      id: "methode", title: "Cinq étapes, un cycle",
      html: `
        <div class="lab" data-lab="cycle"></div>
        <div class="lab" data-lab="which"></div>`,
      mount: (el) => {
        mountFiveSCycle(el.querySelector('[data-lab="cycle"]'));
        mountClassifier(el.querySelector('[data-lab="which"]'), {
          title: "Quel S pour quelle action ?",
          intro: "Huit actions menées sur un poste. À quelle étape des 5S correspond chacune ?",
          options: [{ v: "1", label: "Seiri" }, { v: "2", label: "Seiton" }, { v: "3", label: "Seiso" }, { v: "4", label: "Seiketsu" }, { v: "5", label: "Shitsuke" }],
          items: [
            { t: "Sortir du poste les outils qui n'ont pas servi depuis des mois", a: "1", why: "Seiri : supprimer l'inutile." },
            { t: "Dessiner au feutre la silhouette de chaque outil sur le panneau", a: "4", why: "Seiketsu : rendre la règle visible, l'absence d'un outil saute aux yeux." },
            { t: "Ranger les bacs lourds à hauteur de hanche", a: "2", why: "Seiton : situer les choses, en pensant ergonomie et sécurité." },
            { t: "Nettoyer la machine et remonter à l'origine d'une fuite d'huile", a: "3", why: "Seiso : nettoyer pour inspecter, et supprimer la source de la salissure." },
            { t: "Réaliser un audit court chaque semaine et l'afficher en vert, orange, rouge", a: "5", why: "Shitsuke : suivre et progresser, pour que les 5S ne retombent pas." },
            { t: "Placer les objets d'usage quotidien au plus près du poste", a: "2", why: "Seiton : l'emplacement dépend de la fréquence d'usage." },
            { t: "Délimiter les allées au sol avec un ruban de couleur", a: "4", why: "Seiketsu : codes couleur et marquage, des règles évidentes pour tous." },
            { t: "Étiqueter les objets au sort incertain et les placer en zone d'attente", a: "1", why: "Seiri : la ZAD sécurise le tri." },
          ],
        });
      },
    },
    {
      id: "trier", title: "Trier sans regret : la ZAD",
      html: `
        <p class="intro">Le tri bute souvent sur deux excès : tout garder « au cas où », ou tout jeter. La <strong>zone d'attente de décision (ZAD)</strong>,
        aussi appelée zone tampon, évite les deux.</p>
        <div class="card" style="padding:14px">${zad}</div>
        <div class="grid grid-2">
          <div class="card"><span class="eyebrow">La ZAD</span><p style="margin:0">Un espace <strong>temporaire et délimité</strong> où l'on place les objets qui ne servent
          pas tout de suite mais pourraient servir à court ou moyen terme. On fixe une <strong>date de révision</strong> (par exemple un mois) : ce qui n'a pas servi d'ici là est déclaré inutile.</p></div>
          <div class="card"><span class="eyebrow">La règle des trois questions</span><ul style="margin:0">
            <li>Cet objet est-il nécessaire ?</li><li>Est-il utilisé régulièrement ?</li><li>Est-il en bon état ?</li></ul>
            <p class="muted" style="margin:8px 0 0;font-size:.9rem">Impliquer l'équipe dans le tri : elle adhère mieux aux décisions.</p></div>
        </div>
        <div class="lab" data-lab="zad"></div>`,
      mount: (el) => mountClassifier(el.querySelector('[data-lab="zad"]'), {
        title: "Garder, attendre ou se séparer ?",
        intro: "Le tri d'un poste d'emballage. Que fais-tu de chaque objet ?",
        options: [{ v: "garder", label: "Garder au poste", color: "var(--va)" }, { v: "zad", label: "Zone d'attente", color: "var(--amber)" }, { v: "out", label: "Valoriser ou jeter", color: "var(--waste)" }],
        items: [
          { t: "Le dévidoir de ruban adhésif, utilisé à chaque colis", a: "garder", why: "Utile, utilisé en permanence : il a sa place au poste." },
          { t: "Un gabarit de pliage d'un ancien format, peut-être relancé l'an prochain", a: "zad", why: "Utilité incertaine : en ZAD avec une date de révision." },
          { t: "Une agrafeuse cassée depuis des mois", a: "out", why: "En mauvais état : on la répare si cela vaut la peine, sinon on s'en sépare." },
          { t: "Le cutter de sécurité de l'opérateur", a: "garder", why: "Nécessaire, régulier, en bon état : à garder, à un emplacement repéré." },
          { t: "Trois balances de rechange dont personne ne sait à quoi elles servent", a: "zad", why: "On ne sait pas encore : la ZAD laisse le temps de vérifier sans encombrer le poste." },
          { t: "Des catalogues fournisseurs d'il y a six ans", a: "out", why: "Inutiles : à recycler." },
          { t: "Un rouleau de film étirable d'un autre atelier", a: "zad", why: "Pas utile pour ce poste, mais utile ailleurs : il quitte le poste et attend d'être réaffecté." },
        ],
      }),
    },
    {
      id: "deployer", title: "Chantier Kaizen ou mode projet ?",
      html: `
        <p class="intro">Deux façons de mener les 5S, selon ce que l'on cherche : un <strong>résultat immédiat</strong>, ou un <strong>changement d'habitudes</strong>.</p>
        <div class="grid grid-2">
          <div class="card"><span class="eyebrow">Chantier Kaizen (kaizen blitz)</span>
            <div class="dur-bar"><span style="flex:4">Préparation · 1 mois</span><span class="hot" style="flex:1.2">2 à 5 j</span></div>
            <p style="margin:8px 0 6px"><strong>Quand :</strong> un résultat immédiat est nécessaire.</p>
            <ul style="margin:0"><li>Mise en œuvre rapide, préparation minutieuse.</li><li>Forte présence de la hiérarchie pendant le chantier.</li>
            <li>Très directif : le maintien demande ensuite un vrai travail d'audit.</li></ul></div>
          <div class="card"><span class="eyebrow">Mode projet</span>
            <div class="dur-bar"><span style="flex:1">15 j</span><span class="hot" style="flex:6">Déroulement · 4 mois</span></div>
            <p style="margin:8px 0 6px"><strong>Quand :</strong> on veut amorcer un changement de mentalité.</p>
            <ul style="margin:0"><li>Progressif et participatif : tout le monde est impliqué.</li><li>Hiérarchie présente à chaque phase.</li>
            <li>Pilotage quotidien, audit chaque semaine, point mensuel avec le sponsor.</li></ul></div>
        </div>
        <div class="grid grid-2">
          <div class="card info"><h4 style="margin:0 0 6px">Réussir un chantier Kaizen</h4><ul style="margin:0">
            <li>Un périmètre limité, dont l'amélioration sera visible.</li><li>Un responsable des actions restantes.</li>
            <li>Une hiérarchie présente dans les semaines qui suivent.</li><li>Des procédures de maintien de l'état.</li></ul></div>
          <div class="card info"><h4 style="margin:0 0 6px">Réussir en mode projet</h4><ul style="margin:0">
            <li>Un indicateur ou un objectif mesurable à améliorer.</li><li>Une équipe prête au changement, un animateur reconnu.</li>
            <li>La rigueur avant la vitesse, un budget dédié.</li><li>Toute la ligne hiérarchique impliquée.</li></ul></div>
        </div>
        <div class="lab" data-lab="mode"></div>`,
      mount: (el) => mountClassifier(el.querySelector('[data-lab="mode"]'), {
        title: "Quel mode de déploiement ?",
        intro: "Pour chaque situation, quel mode choisirais-tu ?",
        options: [{ v: "k", label: "Chantier Kaizen", color: "var(--amber)" }, { v: "p", label: "Mode projet", color: "var(--va)" }],
        items: [
          { t: "Un audit client a lieu dans trois semaines : le magasin doit être présentable et sûr", a: "k", why: "Résultat immédiat nécessaire : chantier Kaizen, bien préparé." },
          { t: "La direction veut que les équipes prennent l'habitude d'organiser elles-mêmes leur poste", a: "p", why: "Changer les habitudes demande du temps et de la participation : mode projet." },
          { t: "Une zone encombrée bloque une nouvelle ligne qui démarre le mois prochain", a: "k", why: "Urgence et périmètre limité : chantier Kaizen." },
          { t: "On veut déployer les 5S dans tous les bureaux d'un service, avec ses agents", a: "p", why: "Déploiement progressif et participatif : mode projet." },
          { t: "Les gains d'un premier chantier sont retombés : on veut que l'équipe s'approprie la démarche", a: "p", why: "Il manque l'adhésion : un mode projet implique chacun." },
        ],
      }),
    },
    {
      id: "quiz", title: "Teste-toi",
      html: `
        <p class="intro">Six questions au format de l'examen : le nombre de réponses attendues est indiqué, et <strong>1 point seulement si tout est juste</strong>.</p>
        <div class="quiz" data-quiz></div>
        <div class="q-actions" data-quiz-end></div>`,
      mount: (el) => mountModuleQuiz(el, "5s", ["5s", "5s", "5s", "5s"]),
    },
    {
      id: "retenir", title: "À retenir",
      html: `
        <div class="takeaways">
          <div class="card takeaway"><p><strong>Cinq étapes, un seul objectif.</strong> Seiri (supprimer l'inutile), Seiton (situer), Seiso (scintiller),
          Seiketsu (standardiser), Shitsuke (suivre et progresser) : rendre les écarts évidents, libérer du temps et de l'espace.</p></div>
          <div class="card takeaway"><p><strong>Nettoyer, c'est inspecter.</strong> Seiso cherche la source des salissures : on évite de salir plutôt que de nettoyer.</p></div>
          <div class="card takeaway"><p><strong>La ZAD sécurise le tri.</strong> Un espace délimité et une date de révision : ni « au cas où », ni « on jette tout ».</p></div>
          <div class="card takeaway"><p><strong>Deux façons de déployer.</strong> Chantier Kaizen pour un résultat immédiat ; mode projet pour changer les habitudes et impliquer tout le monde.</p></div>
          <div class="card takeaway"><p><strong>Sans suivi, les 5S retombent.</strong> Standards visuels, audits et points d'équipe courts : c'est Shitsuke qui fait durer le gain.</p></div>
        </div>`,
    },
  ],
};
