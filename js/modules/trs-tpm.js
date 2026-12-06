// Module « TRS et TPM » (Jour 1, références : mesurer et maintenir la performance des équipements).
import { mountTrsCascade, mountTrsExercise, mountTpmPyramid } from "../labs/trs.js";
import { mountClassifier } from "../labs/classify.js";
import { mountModuleQuiz } from "../moduleQuiz.js";

const machine = `
<svg viewBox="0 0 340 200" role="img" aria-label="Dessin : une machine neuve et un compteur de pièces" style="max-width:360px;margin:auto">
  <rect x="30" y="50" width="170" height="120" rx="12" fill="var(--surface)" stroke="var(--slate)" stroke-width="3"/>
  <rect x="48" y="66" width="80" height="44" rx="6" fill="var(--surface-2)" stroke="var(--slate)" stroke-width="2"/>
  <text x="88" y="94" text-anchor="middle" font-family="JetBrains Mono" font-size="15" fill="var(--heading)">600/h</text>
  <circle cx="160" cy="88" r="16" fill="none" stroke="var(--slate)" stroke-width="5" stroke-dasharray="6 4"/>
  <rect x="48" y="126" width="134" height="12" rx="4" fill="var(--va)"/>
  <path d="M200 140h40" stroke="var(--slate)" stroke-width="4"/>
  ${[0, 1, 2].map((i) => `<rect x="${246 + i * 26}" y="126" width="20" height="20" rx="3" fill="var(--va)"/>`).join("")}
  <g transform="translate(270 70)"><rect x="-44" y="-26" width="88" height="40" rx="20" fill="var(--amber)"/>
    <text y="0" text-anchor="middle" font-family="JetBrains Mono" font-size="13" fill="#2F2A1A">3 500 / j ?</text></g>
  <path d="M40 170v14M190 170v14" stroke="var(--slate)" stroke-width="6"/>
</svg>`;

export const module = {
  id: "trs-tpm",
  sections: [
    {
      id: "accroche", title: "600 pièces par heure… vraiment ?",
      html: `
        <div class="grid grid-2" style="align-items:center;gap:32px">
          <div>
            <p class="intro">Tu viens d'investir dans une machine neuve : <strong>600 pièces par heure</strong>, 8 heures par jour.
            Sur le papier, 4 800 pièces. Tes clients en demandent <strong>3 500 par jour</strong> : c'est gagné ?</p>
            <p>Pas si vite. Pauses, pannes, changements de série, micro-arrêts, pièces mauvaises… La capacité affichée n'est jamais
            la capacité réelle. Pour savoir où elle se perd, on mesure le <strong>TRS</strong>.</p>
          </div>
          ${machine}
        </div>`,
    },
    {
      id: "trs", title: "Le TRS : taux de rendement synthétique",
      html: `
        <p class="intro">Un indicateur qui suit le <strong>taux d'occupation utile</strong> d'une machine ou d'un équipement. Il a trois composantes :
        la <strong>disponibilité</strong> (TD), la <strong>performance</strong> (TP) en régime nominal, et la <strong>qualité</strong> (TQ) que l'équipement sait fournir.</p>
        <div class="grid grid-2" style="gap:20px">
          <div class="card">
            <h3>Les temps</h3>
            <ul style="margin:0">
              <li><strong>TO</strong>, temps d'ouverture : on peut théoriquement produire.</li>
              <li><strong>TR</strong>, temps requis : théoriquement suffisant pour produire les quantités attendues.</li>
              <li><strong>TF</strong>, temps de fonctionnement : la machine peut réellement produire.</li>
              <li><strong>TN</strong>, temps net : la machine produit à la cadence de référence.</li>
              <li><strong>TU</strong>, temps utile : la machine produit des pièces bonnes.</li>
            </ul>
          </div>
          <div class="card">
            <h3>Les pertes</h3>
            <ul style="margin:0">
              <li><strong>AP</strong>, arrêts programmés : week-end, équipe de nuit, jours fériés, pauses ; on peut y prévoir maintenance ou essais.</li>
              <li><strong>ANP</strong>, arrêts non programmés : pannes, changements de série, ruptures d'approvisionnement, personnel manquant.</li>
              <li><strong>PR</strong>, perte de rendement : variation de cadence, micro-arrêts.</li>
              <li><strong>PQ</strong>, perte de qualité : défauts, pertes à la mise en route.</li>
            </ul>
          </div>
        </div>
        <div class="grid grid-3" style="margin-top:16px">
          <div class="quote" style="margin:0;text-align:center">TD = TF ÷ TR<cite>Disponibilité</cite></div>
          <div class="quote" style="margin:0;text-align:center">TP = TN ÷ TF<cite>Performance</cite></div>
          <div class="quote" style="margin:0;text-align:center">TQ = TU ÷ TN<cite>Qualité</cite></div>
        </div>
        <div class="quote" style="text-align:center">TRS = TD × TP × TQ = TU ÷ TR</div>
        <div class="callout"><p><strong>Le piège :</strong> les arrêts programmés ne pénalisent pas le TRS. On part du <strong>temps requis</strong>, pas du temps d'ouverture.</p></div>
        <div class="lab" data-lab="cascade"></div>`,
      mount: (el) => mountTrsCascade(el.querySelector('[data-lab="cascade"]')),
    },
    {
      id: "pertes", title: "Classer les pertes",
      html: `
        <p class="intro">Bien classer une perte, c'est savoir quel taux elle dégrade, donc sur quoi agir. Un changement de série pèse sur la
        <strong>disponibilité</strong> : c'est tout l'enjeu du <strong>SMED</strong>.</p>
        <div class="lab" data-lab="losses"></div>`,
      mount: (el) => mountClassifier(el.querySelector('[data-lab="losses"]'), {
        title: "AP, ANP, PR ou PQ ?",
        options: [
          { v: "AP", label: "AP", color: "var(--nvne)" }, { v: "ANP", label: "ANP", color: "var(--waste)" },
          { v: "PR", label: "PR", color: "var(--amber)" }, { v: "PQ", label: "PQ", color: "#9B59B6" },
        ],
        items: [
          { t: "Pause déjeuner de l'équipe", a: "AP", why: "Arrêt programmé : retiré du temps requis, il ne pénalise pas le TRS." },
          { t: "Panne du moteur de la presse", a: "ANP", why: "Arrêt non programmé : il dégrade la disponibilité." },
          { t: "Changement de série de 40 minutes", a: "ANP", why: "Arrêt non programmé (disponibilité) : le SMED vise à le réduire." },
          { t: "La machine tourne à 500 pièces/h au lieu de 600", a: "PR", why: "Variation de cadence : perte de rendement, la performance baisse." },
          { t: "Un capteur bloque la machine 20 secondes, plusieurs fois par heure", a: "PR", why: "Micro-arrêts : perte de rendement." },
          { t: "Les premières pièces après le redémarrage sont rebutées", a: "PQ", why: "Pertes à la mise en route : perte de qualité." },
          { t: "Rupture d'approvisionnement en matière", a: "ANP", why: "Arrêt non programmé." },
          { t: "Pas de production le week-end", a: "AP", why: "Arrêt programmé." },
          { t: "5 % des pièces ont un défaut d'aspect", a: "PQ", why: "Défauts : perte de qualité." },
        ],
      }),
    },
    {
      id: "exercice", title: "Exercice : la machine neuve",
      html: `<div class="lab" data-lab="ex"></div>`,
      mount: (el) => mountTrsExercise(el.querySelector('[data-lab="ex"]')),
    },
    {
      id: "tpm", title: "La TPM : Total Productive Maintenance",
      html: `
        <div class="grid grid-2" style="gap:24px;align-items:start">
          <div>
            <p class="intro">Une démarche d'<strong>amélioration permanente de la performance des équipements</strong>, par l'implication au quotidien
            de tous les acteurs : <strong>les exploitants s'approprient et conduisent leurs installations</strong>.</p>
            <p>Déploiement <strong>progressif (12 à 18 mois)</strong> sur un <strong>chantier pilote</strong>, avec une équipe projet formée, motivée et stable.</p>
          </div>
          <div class="card info"><h3 style="margin-top:0">Quels résultats ?</h3><ul style="margin:0">
            <li><strong>Exploitant</strong> : meilleure connaissance des installations, autonomie, diversité des tâches, sérénité.</li>
            <li><strong>Maintenance</strong> : moins de dépendance aux prestataires, contrats optimisés, meilleure synergie entre services.</li>
            <li><strong>Prestataire</strong> : activité dépolluée des tâches sans valeur ajoutée, exigences de l'exploitation mieux prises en compte.</li></ul></div>
        </div>
        <div class="lab" data-lab="tpm"></div>
        <div class="callout slate"><p><strong>TRS et TPM vont ensemble :</strong> le TRS mesure où se perd la capacité ; la TPM organise, avec les exploitants,
        la chasse aux pertes à leur source. Dans la Maison du Lean, ils servent le pilier <strong>jidoka</strong>.</p></div>`,
      mount: (el) => mountTpmPyramid(el.querySelector('[data-lab="tpm"]')),
    },
    {
      id: "quiz", title: "Teste-toi",
      html: `
        <p class="intro">Six questions au format de l'examen : le nombre de réponses attendues est indiqué, et <strong>1 point seulement si tout est juste</strong>.</p>
        <div class="quiz" data-quiz></div>
        <div class="q-actions" data-quiz-end></div>`,
      mount: (el) => mountModuleQuiz(el, "trs-tpm", ["trs", "trs", "trs", "trs"]),
    },
    {
      id: "retenir", title: "À retenir",
      html: `
        <div class="takeaways">
          <div class="card takeaway"><p><strong>Le TRS mesure le taux d'occupation utile.</strong> TRS = TD × TP × TQ = TU ÷ TR :
          disponibilité, performance, qualité.</p></div>
          <div class="card takeaway"><p><strong>Une cascade de temps et de pertes.</strong> TO → TR (arrêts programmés) → TF (arrêts non programmés)
          → TN (pertes de rendement) → TU (pertes de qualité).</p></div>
          <div class="card takeaway"><p><strong>On part du temps requis.</strong> Les arrêts programmés ne pénalisent pas le TRS ; pannes et changements de série
          dégradent la disponibilité, micro-arrêts et cadence la performance, défauts la qualité.</p></div>
          <div class="card takeaway"><p><strong>La TPM implique tous les acteurs.</strong> Les exploitants s'approprient leurs installations et traitent les signaux
          faibles avant les arrêts graves ; déploiement progressif sur un chantier pilote (12 à 18 mois).</p></div>
        </div>
        <div class="card next-module" style="margin-top:28px">
          <div><span class="eyebrow">Et maintenant ?</span><h3 style="margin:0">S'entraîner sur le TRS en conditions d'examen</h3></div>
          <a class="btn btn-primary" href="#/examen?module=trs-tpm">Examen blanc ciblé →</a>
        </div>`,
    },
  ],
};
