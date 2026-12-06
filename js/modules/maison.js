// Module « La Maison du Lean » (Jour 1, introduction au Lean).
import { mountClassifier } from "../labs/classify.js";
import { mountBuildHouse, miniHouse } from "../labs/intro.js";
import { mountHouseZoom } from "../labs/houseZoom.js";
import { mountModuleQuiz } from "../moduleQuiz.js";

const seq = (letters) => `<div class="hj-seq">${letters.split("").map((l) => `<span class="hj-${l}">${l}</span>`).join("")}</div>`;

export const module = {
  id: "maison",
  sections: [
    {
      id: "construire", title: "Pourquoi une maison ?",
      html: `
        <p class="intro">Toyota a représenté son système de production (le <strong>TPS</strong>) sous la forme d'une <strong>maison</strong>.
        L'image est parlante : un toit (ce que l'on vise), des piliers (ce qui le porte), des bases (sans lesquelles tout s'effondre)
        et, au centre, les personnes qui l'habitent.</p>
        <p>Il existe de nombreuses versions de la maison. Celle du cours, d'après la maison du TPS, est la référence pour l'examen : construis-la.</p>
        <div class="lab" data-lab="build"></div>`,
      mount: (el) => mountBuildHouse(el.querySelector('[data-lab="build"]')),
    },
    {
      id: "jat", title: "Le premier pilier : juste-à-temps",
      html: `
        <p class="intro">Organiser le flux pour livrer <strong>la bonne quantité, au bon moment</strong>, en réduisant le coût par l'élimination des gaspillages.</p>
        <div class="card" style="padding:12px" data-house></div>
        <div class="grid grid-3" style="margin-top:16px">
          <div class="card"><span class="eyebrow">1 · Muda, muri, mura</span><h4 style="margin:4px 0 6px">Éliminer les gaspillages</h4><p style="margin:0">Identifier et éliminer les 3M.</p></div>
          <div class="card"><span class="eyebrow">2 · Takt time</span><h4 style="margin:4px 0 6px">Synchroniser avec le client</h4><p style="margin:0">Caler le temps de cycle sur le takt time : ni surproduction, ni rupture.</p></div>
          <div class="card"><span class="eyebrow">3 · Kanban</span><h4 style="margin:4px 0 6px">Tirer le flux</h4><p style="margin:0">Un système visuel déclenche la production : le bon produit, au bon endroit, au bon moment.</p></div>
        </div>
        <div class="callout slate"><p><strong>Sur la base de l'heijunka</strong> : produire selon la demande réelle, sans variations de charge.
        <a href="#/module/juste-a-temps">Approfondir dans le module Juste-à-temps →</a></p></div>`,
      mount: (el) => mountHouseZoom(el.querySelector("[data-house]"), "jat"),
    },
    {
      id: "jidoka", title: "Le second pilier : jidoka",
      html: `
        <p class="intro">Arrêter et traiter immédiatement les problèmes, et contrôler la qualité avant de livrer à l'étape suivante :
        <strong>ne jamais transmettre un défaut</strong>. Jidoka se traduit par <strong>autonomation</strong>, l'automatisation avec une touche humaine.</p>
        <div class="card" style="padding:12px" data-house></div>
        <div class="grid grid-3" style="margin-top:16px">
          <div class="card"><span class="eyebrow">1 · Genchi genbutsu</span><h4 style="margin:4px 0 6px">Aller à la source</h4><p style="margin:0">Résoudre les causes racines des problèmes sur le terrain.</p></div>
          <div class="card"><span class="eyebrow">2 · Andon</span><h4 style="margin:4px 0 6px">Alerter</h4><p style="margin:0">Un signal visuel ou sonore montre l'état de la ligne et signale un problème en temps réel.</p></div>
          <div class="card"><span class="eyebrow">3 · Poka-yoke</span><h4 style="margin:4px 0 6px">Prévenir l'erreur</h4><p style="margin:0">Des systèmes anti-erreur réduisent les erreurs et améliorent la qualité.</p></div>
        </div>
        <div class="callout slate"><p><strong>Sur la base de la standardisation</strong> : des tâches standardisées définissent la qualité attendue.
        <a href="#/module/jidoka">Approfondir dans le module Jidoka →</a></p></div>`,
      mount: (el) => mountHouseZoom(el.querySelector("[data-house]"), "jidoka"),
    },
    {
      id: "bases", title: "Les bases et le cœur",
      html: `
        <p class="intro">Les piliers ne tiennent que sur des <strong>bases</strong> solides, et la maison ne vit que grâce aux <strong>personnes</strong> qui sont en son cœur.</p>
        <h3>Kaizen : l'amélioration continue</h3>
        <div class="quote">Le principe de base du Kaizen est qu'aucun processus n'est jamais pleinement optimisé : il y a toujours de la place pour de petites améliorations quotidiennes.<cite>Masaaki Imai, d'après</cite></div>
        <p><strong>KAI</strong> (changer) + <strong>ZEN</strong> (bien) : changer pour le meilleur. Tous les employés cherchent en permanence à améliorer
        les processus, avec le soutien de chaque niveau hiérarchique.</p>
        <h3 style="margin-top:24px">Standardisation : la base de l'amélioration</h3>
        <div class="quote">Là où il n'y a pas de standard, il ne peut y avoir d'amélioration.<cite>Taiichi Ohno</cite></div>
        <div class="std-cycle">
          <div class="card"><span class="eyebrow">1</span><h4 style="margin:2px 0 4px">Définir</h4><p style="margin:0">La meilleure façon connue de faire : tâches, séquence, rythme (takt time), en-cours nécessaire.</p></div>
          <span class="pr-arrow" aria-hidden="true">→</span>
          <div class="card"><span class="eyebrow">2</span><h4 style="margin:2px 0 4px">Maintenir</h4><p style="margin:0">S'appuyer sur ces tâches pour tenir la qualité et le rythme.</p></div>
          <span class="pr-arrow" aria-hidden="true">→</span>
          <div class="card"><span class="eyebrow">3</span><h4 style="margin:2px 0 4px">Améliorer</h4><p style="margin:0">Le standard sert de référence : on améliore, puis on standardise à nouveau.</p></div>
        </div>
        <p class="muted">Le but d'un standard est d'être continuellement amélioré et dépassé. Opération inutile, non-conformité : ces gaspillages viennent souvent
        d'un standard absent, non respecté ou pas à jour.</p>
        <h3 style="margin-top:24px">Heijunka : lisser la production</h3>
        <div class="grid grid-2" style="gap:16px;align-items:center">
          <div><p style="margin-top:0">Lisser le <strong>volume</strong> et la <strong>variété</strong> (le mix) de ce que l'on produit, au plus près de la demande réelle :
          moins de stock et une charge régulière.</p></div>
          <div class="card">
            <span class="eyebrow">Sans lissage : par gros lots</span>${seq("AAAABBBBCCCC")}
            <span class="eyebrow" style="margin-top:10px;display:block">Avec lissage : en alternance</span>${seq("ABCABCABCABC")}
            <p class="muted" style="margin:8px 0 0;font-size:.88rem">Même quantité produite, charge régulière, clients servis plus vite.</p>
          </div>
        </div>
        <h3 style="margin-top:24px">Au cœur : les personnes</h3>
        <div class="grid grid-3">
          <div class="card"><h4 style="margin-top:0">Thinking People System</h4><p style="margin:0">Un système qui encourage chaque employé à contribuer aux améliorations : impliquer et responsabiliser.</p></div>
          <div class="card"><h4 style="margin-top:0">5 pourquoi</h4><p style="margin:0">Poser cinq fois « pourquoi ? » pour remonter à la cause racine d'un problème.</p></div>
          <div class="card"><h4 style="margin-top:0">5S</h4><p style="margin:0">Organiser le lieu de travail pour gagner en efficacité et en sécurité, et standardiser.</p></div>
        </div>`,
    },
    {
      id: "toyota-way", title: "TPS et Toyota Way",
      html: `
        <p class="intro">Toyota distingue son <strong>système</strong> de production et sa <strong>philosophie</strong>. L'un ne marche pas sans l'autre.</p>
        <div class="grid grid-2" style="gap:16px">
          <div class="card"><span class="eyebrow">Le « comment »</span><h3 style="margin:4px 0 8px">TPS : le système de production</h3>
            <p style="margin:0 0 6px">La Maison du Lean, une méthode de production : ce que l'on met en place sur le terrain.</p>
            <ul style="margin:0"><li>Deux piliers : juste-à-temps et jidoka</li><li>Trois bases : heijunka, kaizen, standardisation</li><li>Au cœur : Thinking People System, 5 pourquoi, 5S</li></ul></div>
          <div class="card"><span class="eyebrow">Le « pourquoi »</span><h3 style="margin:4px 0 8px">Toyota Way (2001) : la philosophie</h3>
            <p style="margin:0 0 6px">L'état d'esprit qui fait vivre les outils. Deux piliers de valeurs :</p>
            <ul style="margin:0"><li><strong>Amélioration continue</strong> : le défi, le kaizen, aller voir sur le terrain (genchi genbutsu)</li>
            <li><strong>Respect des personnes</strong> : le respect, le travail d'équipe</li></ul></div>
        </div>
        <div class="callout"><p><strong>Attention au piège :</strong> dans la Maison du Lean, le respect des personnes n'est pas un pilier. Il est <strong>au cœur</strong>,
        avec le Thinking People System.</p></div>
        <div class="lab" data-lab="tw"></div>`,
      mount: (el) => mountClassifier(el.querySelector('[data-lab="tw"]'), {
        title: "Le comment (TPS) ou le pourquoi (Toyota Way) ?",
        options: [{ v: "tps", label: "TPS · le comment", color: "var(--va)" }, { v: "tw", label: "Toyota Way · le pourquoi", color: "var(--slate)" }],
        items: [
          { t: "Deux piliers : juste-à-temps et jidoka", a: "tps", why: "Les piliers de la maison : le système de production." },
          { t: "Trois bases : heijunka, kaizen et standardisation", a: "tps", why: "Les bases de la maison du TPS." },
          { t: "Ce que l'on met en place sur le terrain", a: "tps", why: "Le TPS, c'est le comment." },
          { t: "Deux piliers de valeurs : amélioration continue et respect des personnes", a: "tw", why: "Les deux valeurs du Toyota Way (2001)." },
          { t: "L'état d'esprit qui fait vivre les outils", a: "tw", why: "Le Toyota Way, c'est le pourquoi." },
          { t: "Le respect et le travail d'équipe", a: "tw", why: "Le pilier « respect des personnes » du Toyota Way." },
        ],
      }),
    },
    {
      id: "autres", title: "D'autres maisons",
      html: `
        <p class="intro">Beaucoup d'entreprises ont dessiné <strong>leur</strong> maison, avec leurs propres mots. Savoir lire ces variantes,
        c'est retrouver derrière chaque mot les briques du TPS.</p>
        <div class="grid grid-2" style="gap:16px">
          ${miniHouse({ name: "Un constructeur automobile (PSA Peugeot Citroën)", roof: "Atteindre l'excellence", pillars: ["Aucun défaut", "Juste à temps"],
            heart: ["Hommes et équipes", "Amélioration continue", "Chasse aux gaspillages"], bases: ["Activité lissée", "Processus stables et standardisés", "Management visuel · valeurs et comportements"] })}
          ${miniHouse({ name: "Un équipementier (LEAP, Lisi)", roof: "Croissance profitable et durable", pillars: ["Bon du premier coup", "Juste à temps"],
            heart: ["Hommes et équipes", "Amélioration continue", "Chasse aux gaspillages"], bases: ["Standards et management visuel", "Les 10 attitudes LEAP"] })}
        </div>
        <div class="lab" data-lab="others"></div>`,
      mount: (el) => mountClassifier(el.querySelector('[data-lab="others"]'), {
        title: "Où retrouve-t-on le jidoka, l'heijunka et le kaizen ?",
        intro: "Chaque mot de ces maisons correspond à une brique de la maison du TPS. Laquelle ?",
        options: [{ v: "jidoka", label: "Jidoka" }, { v: "heijunka", label: "Heijunka" }, { v: "kaizen", label: "Kaizen" }, { v: "standard", label: "Standardisation" }, { v: "jat", label: "Juste-à-temps" }],
        items: [
          { t: "« Aucun défaut » : la qualité à chaque étape", a: "jidoka", why: "Ne jamais transmettre un défaut : c'est le jidoka." },
          { t: "« Bon du premier coup »", a: "jidoka", why: "Faire bien du premier coup, sans transmettre de défaut : le jidoka." },
          { t: "« Activité lissée »", a: "heijunka", why: "Lisser la charge et le mix : l'heijunka." },
          { t: "« Amélioration continue », au cœur", a: "kaizen", why: "C'est la traduction de kaizen. Ici, au cœur plutôt qu'en base." },
          { t: "« Processus stables et standardisés »", a: "standard", why: "La base standardisation." },
          { t: "« La bonne activité au bon moment »", a: "jat", why: "La définition du juste-à-temps." },
        ],
      }),
    },
    {
      id: "quiz", title: "Teste-toi",
      html: `
        <p class="intro">Six questions au format de l'examen : le nombre de réponses attendues est indiqué, et <strong>1 point seulement si tout est juste</strong>.</p>
        <div class="quiz" data-quiz></div>
        <div class="q-actions" data-quiz-end></div>`,
      mount: (el) => mountModuleQuiz(el, "maison", ["maison", "maison", "maison", "maison"]),
    },
    {
      id: "retenir", title: "À retenir",
      html: `
        <div class="takeaways">
          <div class="card takeaway"><p><strong>Le toit : la performance.</strong> Qualité, coût, délai, sécurité, environnement.</p></div>
          <div class="card takeaway"><p><strong>Deux piliers.</strong> Juste-à-temps (3M, takt time, kanban) et jidoka (genchi genbutsu, andon, poka-yoke).</p></div>
          <div class="card takeaway"><p><strong>Trois bases.</strong> Heijunka sous le juste-à-temps, kaizen au centre, standardisation sous le jidoka.
          « Là où il n'y a pas de standard, il ne peut y avoir d'amélioration » (Ohno).</p></div>
          <div class="card takeaway"><p><strong>Au cœur, les personnes.</strong> Thinking People System, 5 pourquoi et 5S nourrissent le kaizen.
          Le respect des personnes n'est pas un pilier : il est au cœur.</p></div>
          <div class="card takeaway"><p><strong>TPS et Toyota Way.</strong> Le système (le comment) et la philosophie (le pourquoi : amélioration continue
          et respect des personnes).</p></div>
        </div>
        <div class="card next-module" style="margin-top:28px">
          <div><span class="eyebrow">Et maintenant ?</span><h3 style="margin:0">Voir le flux : valeur et gaspillages</h3></div>
          <a class="btn btn-primary" href="#/module/flux-gaspillages">Module suivant →</a>
        </div>`,
    },
  ],
};
