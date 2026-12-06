// Module « Flux et gaspillages » (Jour 1, module 2).
import { mountLeadBar, mountSorter, mountThreeM, mountMudaCards, mountMudaHunt, mountTaktCalc, mountLittleCalc } from "../labs/basics.js";
import { mountLineSim } from "../labs/linesim.js";
import { mountTraffic } from "../labs/traffic.js";
import { mountModuleQuiz } from "../moduleQuiz.js";

const bookIllustration = `
<svg viewBox="0 0 320 200" role="img" aria-label="Dessin : un livre photo et une horloge" style="max-width:340px;margin:auto">
  <ellipse cx="160" cy="182" rx="130" ry="10" fill="var(--border)" opacity=".6"/>
  <g transform="rotate(-6 120 110)">
    <rect x="40" y="50" width="150" height="110" rx="8" fill="var(--slate)"/>
    <rect x="48" y="58" width="134" height="94" rx="5" fill="var(--surface)"/>
    <path d="M58 140l34-40 24 26 18-16 38 30z" fill="var(--va)"/>
    <circle cx="150" cy="82" r="11" fill="var(--amber)"/>
    <rect x="40" y="50" width="12" height="110" rx="4" fill="#22343F"/>
  </g>
  <g transform="translate(240 92)">
    <circle r="50" fill="var(--surface)" stroke="var(--waste)" stroke-width="6"/>
    <path d="M0 0V-32M0 0l22 12" stroke="var(--slate)" stroke-width="5" stroke-linecap="round"/>
    <circle r="5" fill="var(--slate)"/>
    <path d="M0-50a50 50 0 0 1 4.7 .2" stroke="var(--va)" stroke-width="8"/>
    <text y="76" text-anchor="middle" font-family="JetBrains Mono" font-size="15" fill="var(--waste)" font-weight="500">53 h</text>
  </g>
</svg>`;

export const module = {
  id: "flux-gaspillages",
  sections: [
    {
      id: "accroche", title: "53 heures pour 10 minutes",
      html: `
        <div class="grid grid-2" style="align-items:center;gap:32px">
          <div>
            <p class="intro">Un fabricant de livres photo en ligne travaille à la commande (<em>Make To Order</em>) : rien n'est produit
            tant que le client n'a pas commandé. En moyenne, un livre passe <strong>53 heures</strong> en fabrication…
            pour <strong>10 minutes</strong> de valeur ajoutée.</p>
            <p>Soit <strong class="mono">0,3 %</strong> du temps. Où est passé le reste ?</p>
          </div>
          ${bookIllustration}
        </div>
        <div class="lab">
          <div class="lab-head"><span class="tag">Zoom</span><h3>Ce que vit le livre pendant 53 heures</h3></div>
          <div style="height:46px;display:flex;border-radius:8px;overflow:hidden;background:var(--waste)" aria-label="Barre : 0,3 % de valeur ajoutée">
            <div style="width:0.31%;min-width:3px;background:var(--va)"></div>
          </div>
          <div class="legend" style="margin-top:10px">
            <span><i style="background:var(--va)"></i>10 min de valeur ajoutée</span>
            <span><i style="background:var(--waste)"></i>52 h 50 d'attente, de stock, de transport…</span>
          </div>
        </div>
        <h3>La stratégie</h3>
        <div class="grid grid-3">
          <div class="card"><span class="eyebrow">Contexte</span><p>Production à la commande, forte variabilité des indicateurs, et le marketing réclame des délais plus courts.</p></div>
          <div class="card"><span class="eyebrow">Situation de départ</span><p>Promesse client à 5 jours · livraisons à l'heure (DOT) : 91,7 % · dernière date de commande avant les fêtes à 10 jours.</p></div>
          <div class="card"><span class="eyebrow">Objectifs</span><p>Promesse client à 3 jours · DOT à 95 % · dernière date de commande à 5 jours.</p></div>
        </div>
        <div class="callout slate" style="margin-top:16px"><p><strong>Stratégie :</strong> réduire le temps de fabrication (<em>lead time</em>), pas accélérer les 10 minutes de valeur ajoutée.</p></div>
        <h3 style="margin-top:28px">Les résultats trois ans plus tard</h3>
        <div class="case-figs">
          <div class="card case-fig"><span class="eyebrow">Livraisons hors délai</span><div class="from-to">8,3 % → 4,1 %</div><div class="delta">−51 %</div></div>
          <div class="card case-fig"><span class="eyebrow">Lead time</span><div class="from-to">53 h → 35 h</div><div class="delta">−34 %</div></div>
          <div class="card case-fig"><span class="eyebrow">Non-qualité</span><div class="from-to">1,7 % → 1,2 %</div><div class="delta">−29 %</div></div>
        </div>`,
    },
    {
      id: "flux", title: "La gestion des flux",
      html: `
        <div class="grid grid-2">
          <div class="card">
            <span class="eyebrow">Définition</span>
            <p><span class="kbd-term">Un flux</span> est un déplacement, quelle qu'en soit la nature, caractérisé par une
            <strong>origine</strong>, une <strong>destination</strong> et un <strong>trajet</strong>. Du latin <em>fluxus</em> : écoulement.</p>
            <p style="margin:0">Il peut s'agir de <strong>matières</strong> (flux physique) ou de <strong>données</strong> (flux d'information), évoluant dans un sens commun.</p>
          </div>
          <div class="card">
            <span class="eyebrow">Causes racines d'un manque de fluidité</span>
            <ol style="margin:0;padding-left:1.2em;display:grid;gap:6px">
              <li>Bouchons, goulots, contraintes</li>
              <li>Ralentissements et accélérations</li>
              <li>Risques liés à la sécurité</li>
            </ol>
          </div>
        </div>
        <p style="margin-top:16px">Selon la <strong>théorie des contraintes</strong> (ToC, <em>Theory of Constraints</em>), l'écoulement d'un processus est un facteur de performance.</p>
        <div class="lab" data-lab="traffic"></div>
        <h3>Trois règles pour améliorer l'écoulement</h3>
        <div class="rules">
          <div class="card rule"><div class="n">1</div><h3>Synchroniser les flux</h3><p>Des implantations adaptées aux besoins des clients.</p><div class="road">Sur la route : des règles claires, du marquage, des panneaux.</div></div>
          <div class="card rule"><div class="n">2</div><h3>Niveler la demande</h3><p>Lisser la charge et réduire la variabilité pour rendre les écoulements laminaires.</p><div class="road">Sur la route : des feux et des ronds-points pour réguler.</div></div>
          <div class="card rule"><div class="n">3</div><h3>Créer le flux</h3><p>Séparer les flux en fonction de leur typologie.</p><div class="road">Sur la route : des voies dédiées aux camions, bus, motos, vélos et piétons.</div></div>
        </div>
        <div class="callout" style="margin-top:20px">
          <p><strong>Exemple réel : le périphérique parisien.</strong> En 2014, la vitesse maximale passe de 80 à 70 km/h :
          accidents −15,5 %, et la vitesse moyenne du matin en heure de pointe <em>augmente</em> de 18 % (de 32,6 à 38,4 km/h), soit 15 % de temps de parcours gagné.
          En 2024, passage à 50 km/h : embouteillages −16 % et accidents −17 % sur cinq mois.
          Moins vite au maximum, mais plus fluide : <strong>la régularité du flux compte plus que la vitesse de pointe.</strong></p>
        </div>`,
      mount: (el) => mountTraffic(el.querySelector('[data-lab="traffic"]')),
    },
    {
      id: "philosophie", title: "Réduire le délai entre la commande et la livraison",
      html: `
        <blockquote class="quote" style="margin:0">« Tout ce que nous faisons, c'est regarder le délai entre le moment où le client nous passe commande
        et le moment où nous le livrons, et nous réduisons ce délai en éliminant tous les gaspillages. »
        <cite>D'après Taiichi Ohno, père du Toyota Production System</cite></blockquote>
        <div class="lab" data-lab="leadbar"></div>
        <p>Le Lean ne cherche pas d'abord à accélérer les opérations à valeur ajoutée : il supprime ce qu'il y a <strong>entre</strong> elles.</p>`,
      mount: (el) => mountLeadBar(el.querySelector('[data-lab="leadbar"]')),
    },
    {
      id: "valeur", title: "La notion de valeur : VA, NVA et NVNE",
      html: `
        <div class="grid grid-3">
          <div class="card" style="border-top:6px solid var(--va)"><span class="chip va">VA</span><h3 style="margin-top:10px">Valeur ajoutée</h3>
            <p style="margin:0">Ce qui apporte un plus au produit : <strong>ce que le client accepte de payer.</strong></p></div>
          <div class="card" style="border-top:6px solid var(--waste)"><span class="chip waste">NVA</span><h3 style="margin-top:10px">Non-valeur ajoutée</h3>
            <p style="margin:0"><strong>Le gaspillage</strong> : du temps passé à faire quelque chose sans intérêt ni valeur pour le client (il porte la valeur),
            l'entreprise (elle l'organise) ou l'employé (il la crée).</p></div>
          <div class="card" style="border-top:6px solid var(--nvne)"><span class="chip nvne">NVNE</span><h3 style="margin-top:10px">Non-valeur ajoutée « nécessaire »</h3>
            <p style="margin:0">Souvent les fonctions support ou le réglementaire : sans valeur ajoutée pour le produit, mais elles le permettent.
            Ex. : comptabilité, ressources humaines, réglementaire…</p></div>
        </div>
        <div class="callout waste" style="margin-top:16px"><p><strong class="mono">30 à 80 %</strong> du coût des services vendus au client est du gaspillage
        <span class="muted">(Michael L. George, « Lean Six Sigma pour les services »)</span>.</p></div>
        <p style="margin-top:16px">La règle : le client paie la <strong>VA</strong> ; la <strong>NVNE</strong> est nécessaire mais <strong>à alléger</strong> ; la <strong>NVA</strong> est <strong>à éliminer</strong>.</p>
        <div class="lab" data-lab="sorter"></div>`,
      mount: (el) => mountSorter(el.querySelector('[data-lab="sorter"]')),
    },
    {
      id: "3m", title: "Les trois familles de gaspillages : les 3M",
      html: `
        <div class="grid grid-3">
          <div class="card" style="border-top:6px solid var(--waste)"><h3>Muda <span class="muted mono" style="font-size:.8rem">waste</span></h3>
            <p style="margin:0">Le gaspillage, côté client, fournisseur, processus, produit ou service : surproduction, attente, transport, stock,
            opération inutile, mouvement inutile, non-conformité… et un huitième, les compétences sous-exploitées.</p></div>
          <div class="card" style="border-top:6px solid var(--slate)"><h3>Muri <span class="muted mono" style="font-size:.8rem">overload</span></h3>
            <p style="margin:0">La surcharge des ressources : <strong>pénibilité</strong> (conditions ergonomiques ignorées), <strong>illogisme</strong>
            (tâche contraire à l'intérêt du produit, de l'entreprise ou d'un employé), <strong>excès</strong>.</p></div>
          <div class="card" style="border-top:6px solid var(--amber)"><h3>Mura <span class="muted mono" style="font-size:.8rem">unbalance</span></h3>
            <p style="margin:0"><strong>Variabilité, déséquilibre, instabilité.</strong> Une charge lissée est une des premières conditions de la stabilité :
            elle élimine la variabilité liée à la demande et celle propre au processus.</p></div>
        </div>
        <div class="lab" data-lab="threem"></div>`,
      mount: (el) => mountThreeM(el.querySelector('[data-lab="threem"]')),
    },
    {
      id: "muda", title: "Les 8 muda : TIMWOODS",
      html: `
        <p class="intro">Un gaspillage, c'est <strong>aucun gain perçu par le client, et des frais en plus pour l'entreprise.</strong>
        Pour s'en souvenir : <strong class="mono">TIMWOODS</strong>. Retourne les cartes pour découvrir ce que chaque muda coûte et comment le réduire.</p>
        <div data-lab="cards" style="margin:20px 0"></div>
        <div class="callout"><p><strong>La surproduction</strong> est considérée comme le plus important des gaspillages : elle est souvent le fruit des autres
        et d'une décision humaine, et elle génère du stock qui cache les problèmes.</p></div>
        <div class="lab" data-lab="hunt"></div>`,
      mount: (el) => { mountMudaCards(el.querySelector('[data-lab="cards"]')); mountMudaHunt(el.querySelector('[data-lab="hunt"]')); },
    },
    {
      id: "vocabulaire", title: "Le vocabulaire du flux",
      html: `
        <p class="intro">Trois mots suffisent pour décrire un flux, mesurer son délai et repérer où il s'accumule : <strong>lead time</strong>,
        <strong>temps de cycle</strong> et <strong>en-cours</strong>. Voici le vocabulaire complet.</p>
        <h3>Mesurer le temps</h3>
        <div class="vocab-grid">
          <div class="card vocab"><h3>Lead time <span class="chip">délai</span></h3><p>Temps écoulé entre la commande du client (ou la demande) et la livraison. <strong>C'est ce que vit le client.</strong></p><div class="ex">Ex. : le livre photo, 53 h → 35 h.</div></div>
          <div class="card vocab"><h3>Temps de cycle</h3><p>Temps nécessaire pour réaliser une opération sur une unité, à un poste donné. <strong>Le poste le plus lent donne le rythme de la ligne.</strong></p><div class="ex">Ex. : un poste qui assemble un produit en 90 secondes.</div></div>
          <div class="card vocab"><h3>Temps de valeur ajoutée</h3><p>Part du temps où l'on transforme réellement le produit ou le service d'une manière que le client accepte de payer.</p><div class="ex">Ex. : 10 minutes sur 53 heures, soit 0,3 %.</div></div>
          <div class="card vocab"><h3>Takt time</h3><p>Rythme de la demande client : <strong class="mono">temps disponible ÷ demande</strong>. Le tempo auquel il faut produire pour livrer à l'heure.</p><div class="ex">Ex. : 8 h disponibles pour 240 commandes : 2 min par commande.</div></div>
        </div>
        <h3 style="margin-top:24px">Les éléments du flux</h3>
        <div class="vocab-grid">
          <div class="card vocab"><h3>En-cours <span class="chip">WIP</span></h3><p>Produits commencés mais non terminés, entre deux opérations. C'est du stock au milieu du flux, <strong>qui cache les problèmes</strong>.</p><div class="ex">Ex. : les pièces qui attendent devant un poste.</div></div>
          <div class="card vocab"><h3>Goulot <span class="chip">contrainte</span></h3><p>L'étape la plus lente ou la moins disponible : <strong>elle limite le débit de toute la chaîne</strong>.</p><div class="ex">Ex. : la machine devant laquelle les en-cours s'accumulent.</div></div>
          <div class="card vocab"><h3>Débit</h3><p>Nombre d'unités terminées par unité de temps, en sortie de processus.</p><div class="ex">Ex. : 60 colis expédiés par heure.</div></div>
          <div class="card vocab"><h3>Taille de lot</h3><p>Nombre de pièces traitées ensemble avant de passer à l'étape suivante. <strong>Le flux pièce à pièce correspond à un lot de 1.</strong></p><div class="ex">Ex. : lot de 10 : les 9 autres pièces attendent pendant qu'on en traite une.</div></div>
        </div>
        <div class="quote" style="margin-top:24px;text-align:center">Lead time moyen = en-cours moyen ÷ débit
          <cite>Loi de Little, en régime stable : à débit constant, moins d'en-cours = délai plus court par pièce.</cite></div>
        <div class="grid grid-2" style="margin-top:20px">
          <div class="lab" data-lab="takt" style="margin:0"></div>
          <div class="lab" data-lab="little" style="margin:0"></div>
        </div>
        <div class="lab" data-lab="line"></div>
        <div class="callout slate"><p><strong>À essayer :</strong> compare « Poussé, lot de 10 » et « Tiré, pièce à pièce ».
        La valeur ajoutée par pièce est identique (4 minutes), mais le délai et l'en-cours n'ont rien à voir. Active ensuite le goulot :
        en poussé, les pièces s'accumulent devant le poste 3.</p></div>`,
      mount: (el) => {
        mountTaktCalc(el.querySelector('[data-lab="takt"]'));
        mountLittleCalc(el.querySelector('[data-lab="little"]'));
        mountLineSim(el.querySelector('[data-lab="line"]'));
      },
    },
    {
      id: "quiz", title: "Teste-toi",
      html: `
        <p class="intro">Six questions au format de l'examen : une ou plusieurs bonnes réponses, et <strong>1 point seulement si tout est juste</strong>.</p>
        <div class="quiz" data-quiz></div>
        <div class="q-actions" data-quiz-end></div>`,
      mount: (el) => mountModuleQuiz(el, "flux-gaspillages", ["flux", "valeur", "3m", "muda", "vocab"]),
    },
    {
      id: "retenir", title: "À retenir",
      html: `
        <div class="takeaways">
          <div class="card takeaway"><p><strong>Un flux, des règles.</strong> Un flux est un écoulement de matières ou de données : sa fluidité fait la performance
          du système. Trois règles : <strong>synchroniser les flux, niveler la demande, créer le flux.</strong></p></div>
          <div class="card takeaway"><p><strong>Seule la valeur ajoutée est payée.</strong> Le Lean réduit le délai entre la commande et la livraison.
          Le client paie la VA ; la NVNE est nécessaire mais à alléger ; la NVA est à éliminer.</p></div>
          <div class="card takeaway"><p><strong>Trois familles, huit muda.</strong> Muda, muri, mura (3M). Les huit muda, <span class="mono">TIMWOODS</span> : transport, stock,
          mouvement inutile, attente, surproduction, opération inutile, non-conformité, compétences sous-exploitées.</p></div>
          <div class="card takeaway"><p><strong>Le vocabulaire du flux.</strong> Lead time, temps de cycle et en-cours (WIP) : trois mots pour décrire un flux,
          mesurer son délai et repérer où il s'accumule.</p></div>
        </div>
        <div class="card next-module" style="margin-top:28px">
          <div><span class="eyebrow">Et maintenant ?</span><h3 style="margin:0">S'entraîner sur ce module en conditions d'examen</h3></div>
          <a class="btn btn-primary" href="#/examen?module=flux-gaspillages">Examen blanc ciblé →</a>
        </div>`,
    },
  ],
};
