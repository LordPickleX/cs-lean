// Module « Le standard et TWI » (Jour 3) : la cale de la roue, le travail standardisé, Job Instruction et Job Breakdown.
import { mountPigGame, mountWedge } from "../labs/stabiliser.js";
import { mountClassifier } from "../labs/classify.js";
import { mountModuleQuiz } from "../moduleQuiz.js";

// Escalier SDCA / PDCA : on standardise, on améliore, on standardise au niveau supérieur.
const stairs = `
<svg viewBox="0 0 640 250" role="img" aria-label="Escalier : standardiser puis améliorer, à chaque marche" class="stairs-svg">
  <path d="M30 226 H610" stroke="var(--text-2)" stroke-width="1.2"/>
  ${[0, 1, 2].map((i) => {
    const x = 40 + i * 190, y = 196 - i * 62;
    return `<rect x="${x}" y="${y}" width="150" height="${226 - y}" rx="6" fill="${i % 2 ? "var(--va-soft)" : "var(--surface-2)"}" stroke="var(--border)"/>
      <circle cx="${x + 75}" cy="${y - 26}" r="22" fill="${i % 2 ? "var(--va)" : "var(--slate)"}"/>
      <text x="${x + 75}" y="${y - 21}" text-anchor="middle" font-family="Poppins" font-weight="700" font-size="14" fill="#fff">${i % 2 ? "PDCA" : "SDCA"}</text>
      <text x="${x + 75}" y="${y + 22}" text-anchor="middle" font-size="13" font-weight="700" fill="var(--heading)">${["Standard en place", "Amélioration", "Nouveau standard"][i]}</text>
      <text x="${x + 75}" y="${y + 40}" text-anchor="middle" font-size="12" fill="var(--text-2)">${["on stabilise, on réduit", "on élève le niveau", "on verrouille le gain"][i]}</text>
      <text x="${x + 75}" y="${y + 56}" text-anchor="middle" font-size="12" fill="var(--text-2)">${["les écarts", "de performance", "et on recommence"][i]}</text>
      ${i < 2 ? `<path d="M${x + 150} ${y - 26} H${x + 190 + 40}" stroke="var(--text-2)" stroke-width="1.5" stroke-dasharray="4 4"/>` : ""}`;
  }).join("")}
  <text x="600" y="244" text-anchor="end" font-size="12" fill="var(--text-2)">Temps →</text>
</svg>`;

export const module = {
  id: "standard",
  sections: [
    {
      id: "accroche", title: "Dessine un cochon",
      html: `
        <p class="intro">Trois manches de 40 secondes pour vivre ce qu'apporte un standard : sans consigne, avec un texte, puis avec un modèle visuel.
        Prends le jeu au sérieux, le chrono aussi.</p>
        <div class="lab" data-lab="pig"></div>`,
      mount: (el) => mountPigGame(el.querySelector('[data-lab="pig"]')),
    },
    {
      id: "cale", title: "La cale de la roue",
      html: `
        <p class="intro">Le schéma le plus connu du standard : la roue de l'amélioration continue (le PDCA) monte une pente.
        Le <strong>standard</strong> est la cale qui l'empêche de redescendre.</p>
        <div class="lab" data-lab="wedge"></div>
        <div class="grid grid-2">
          <div class="card"><span class="eyebrow">Sans standard</span><p style="margin:0">Les gains obtenus par les 5S ou le PDCA <strong>s'érodent</strong>
          dès que l'attention se relâche : chacun revient à ses habitudes.</p></div>
          <div class="card"><span class="eyebrow">Avec un standard</span><p style="margin:0">Chaque niveau atteint est <strong>verrouillé</strong> : le standard maintient
          l'amélioration et sert de point de départ au tour suivant.</p></div>
        </div>`,
      mount: (el) => mountWedge(el.querySelector('[data-lab="wedge"]')),
    },
    {
      id: "definition", title: "Le standard et le travail standardisé",
      html: `
        <div class="grid grid-2">
          <div class="card"><span class="eyebrow">Le standard</span><p style="margin:0">Un support qui rassemble les <strong>meilleures pratiques</strong> connues
          d'une tâche ou d'une activité, pour les partager avec tous les employés.</p></div>
          <div class="card"><span class="eyebrow">Le travail standardisé</span><p style="margin:0">La méthode qui définit ces bonnes pratiques et s'assure que
          <strong>tous les appliquent</strong>, pour livrer un produit ou un service conforme aux exigences du client.</p></div>
        </div>
        <h3>Quatre étapes</h3>
        <ol class="std-steps">
          <li><strong>Identifier</strong> les meilleures pratiques, celles qui donnent toujours un résultat de qualité.</li>
          <li><strong>Documenter</strong> les tâches qui les réalisent, de préférence de façon visuelle.</li>
          <li><strong>Déposer</strong> le standard à chaque poste où le travail est fait.</li>
          <li><strong>Former</strong> les employés à l'utiliser.</li>
        </ol>
        <h3>Standardiser, améliorer, standardiser à nouveau</h3>
        <div class="card" style="padding:14px">${stairs}</div>
        <div class="callout"><p><strong>Un standard n'est pas figé.</strong> Son but est d'être amélioré puis dépassé : on stabilise (SDCA), on améliore (PDCA),
        on verrouille le nouveau niveau. Opérations inutiles et non-conformités viennent souvent d'un standard <strong>absent, non respecté ou pas à jour</strong>.</p></div>`,
    },
    {
      id: "visuel", title: "Un standard qui s'applique",
      html: `
        <p class="intro">Un standard que personne ne lit ne sert à rien. Le jeu du cochon l'a montré : le meilleur standard est <strong>visuel, court et au poste</strong>.</p>
        <div class="grid grid-2">
          <div class="card"><span class="eyebrow">Instruction de travail</span><p style="margin:0 0 6px">Décrit l'activité en détail pour qu'une personne
          formée la réalise seule.</p><ul style="margin:0"><li>Contient toutes les informations.</li><li>Souvent trop longue pour être lue : préférer les visuels.</li>
          <li>Sert surtout à l'autoformation.</li></ul></div>
          <div class="card"><span class="eyebrow">Job Breakdown</span><p style="margin:0 0 6px">Une fiche synthétique qui aide le formateur à former,
          et rappelle l'essentiel à la personne formée.</p><ul style="margin:0"><li>Quelques étapes, quelques mots.</li><li>Trois colonnes : quoi, comment, pourquoi.</li>
          <li>Idéale comme support de formation.</li></ul></div>
        </div>
        <div class="lab" data-lab="apply"></div>`,
      mount: (el) => mountClassifier(el.querySelector('[data-lab="apply"]'), {
        title: "Ce standard sera-t-il appliqué ?",
        intro: "Pour chaque standard, juge s'il a de bonnes chances d'être suivi, ou s'il risque d'être ignoré.",
        options: [{ v: "ok", label: "Appliqué", color: "var(--va)" }, { v: "ko", label: "Risque d'être ignoré", color: "var(--waste)" }],
        items: [
          { t: "Une notice de montage sans texte, faite de dessins numérotés", a: "ok", why: "Visuel et sans interprétation : il montre au lieu de décrire." },
          { t: "Un classeur de 40 pages rangé dans le bureau du chef d'équipe", a: "ko", why: "Long et loin du poste : personne ne le consulte en travaillant." },
          { t: "Une photo du poste rangé, affichée au poste, avec les emplacements numérotés", a: "ok", why: "Visuel, court, au poste : l'écart se voit d'un coup d'œil." },
          { t: "Une procédure écrite en petits caractères, jamais expliquée aux nouveaux", a: "ko", why: "Sans formation, un standard écrit ne s'applique pas." },
          { t: "Un marquage au sol jaune qui délimite les allées", a: "ok", why: "Évident pour tous, sans rien à lire." },
          { t: "Un standard rédigé par le bureau des méthodes sans jamais venir au poste", a: "ko", why: "Écrit loin du terrain, il ne colle pas à la réalité : les opérateurs le contournent." },
        ],
      }),
    },
    {
      id: "twi", title: "TWI : former au poste",
      html: `
        <p class="intro">Le <strong>Training Within Industry</strong> naît aux États-Unis en 1940. Il faut produire massivement pour l'effort de guerre,
        avec un personnel peu qualifié. L'idée : former les formateurs de terrain et les managers, qui forment à leur tour dix personnes ou plus.</p>
        <div class="grid grid-2">
          <div class="card info stat"><div class="v">1,7 million</div><div class="muted">de travailleurs formés et certifiés à la fin de la guerre</div></div>
          <div class="card info stat"><div class="v">16 500</div><div class="muted">usines concernées</div></div>
        </div>
        <h3>Quatre modules</h3>
        <div class="grid grid-2">
          <div class="card"><span class="eyebrow">Job Instruction (JI)</span><p style="margin:0">Apprendre aux responsables et aux anciens à <strong>former</strong> les autres.</p></div>
          <div class="card"><span class="eyebrow">Job Relations (JR)</span><p style="margin:0">Gérer les <strong>conflits</strong> à partir des faits, pour la meilleure solution pour tous.</p></div>
          <div class="card"><span class="eyebrow">Job Methods (JM)</span><p style="margin:0">Améliorer la <strong>méthode</strong> de travail en éliminant le muda.</p></div>
          <div class="card"><span class="eyebrow">Program Development</span><p style="margin:0">Détecter, analyser et <strong>résoudre</strong> les problèmes de production.</p></div>
        </div>
        <h3>Job Instruction en 4 étapes</h3>
        <div class="ji-steps">
          ${[["P", "Préparer la personne", "La mettre à l'aise, dire le travail à faire, voir ce qu'elle sait déjà, susciter son intérêt."],
            ["D", "Présenter l'activité", "Expliquer, montrer et faire chaque étape importante ; refaire en soulignant les points clés, sans surcharger."],
            ["C", "Tester la performance", "La laisser faire, corriger les erreurs, lui faire expliquer chaque étape, jusqu'à être sûr qu'elle a compris."],
            ["A", "Faire le suivi", "La laisser prendre son poste, dire à qui demander de l'aide, passer régulièrement, puis espacer."]]
            .map(([l, t, d], i) => `<div class="card ji"><span class="ji-l">${l}</span><span class="eyebrow">Étape ${i + 1}</span><h4 style="margin:2px 0 4px">${t}</h4><p style="margin:0;font-size:.9rem">${d}</p></div>`).join("")}
        </div>
        <div class="quote">« If the worker hasn't learned, the instructor hasn't taught. »<cite>Principe du TWI</cite></div>
        <div class="lab" data-lab="ji"></div>`,
      mount: (el) => mountClassifier(el.querySelector('[data-lab="ji"]'), {
        title: "À quelle étape de Job Instruction ?",
        intro: "Une formatrice accueille un nouvel opérateur. Range chacun de ses gestes dans la bonne étape.",
        options: [{ v: "1", label: "1 · Préparer" }, { v: "2", label: "2 · Présenter" }, { v: "3", label: "3 · Tester" }, { v: "4", label: "4 · Suivre" }],
        items: [
          { t: "Elle lui demande s'il a déjà travaillé sur ce type de machine", a: "1", why: "Préparer : découvrir ce que la personne connaît déjà." },
          { t: "Elle fait l'opération devant lui, étape par étape, en nommant les points clés", a: "2", why: "Présenter : expliquer, montrer, faire." },
          { t: "Elle le laisse faire seul et corrige une erreur de serrage", a: "3", why: "Tester : laisser faire et corriger." },
          { t: "Elle lui indique qui appeler s'il bloque cet après-midi", a: "4", why: "Suivre : désigner à qui s'adresser pour de l'aide." },
          { t: "Elle lui fait expliquer pourquoi on vérifie la pièce avant de la poser", a: "3", why: "Tester : faire expliquer chaque étape et point clé." },
          { t: "Elle repasse le voir le lendemain, puis en fin de semaine", a: "4", why: "Suivre : prendre des nouvelles, puis espacer." },
          { t: "Elle l'installe là où il voit bien ses gestes", a: "1", why: "Préparer : placer la personne dans la meilleure position." },
        ],
      }),
    },
    {
      id: "job-breakdown", title: "Le Job Breakdown : quoi, comment, pourquoi",
      html: `
        <p class="intro">Le support de la formation Job Instruction. Il décompose une opération en trois colonnes :</p>
        <div class="grid grid-3">
          <div class="card"><span class="eyebrow">Étapes importantes · quoi</span><p style="margin:0">Un segment logique de l'opération, qui fait avancer le travail.</p></div>
          <div class="card"><span class="eyebrow">Points clés · comment</span><p style="margin:0">Ce qui fait réussir ou rater l'étape, ce qui peut blesser, ou le « truc » qui facilite.</p></div>
          <div class="card"><span class="eyebrow">Raisons · pourquoi</span><p style="margin:0">Pourquoi chaque point clé compte : c'est ce qui le fait retenir.</p></div>
        </div>
        <div class="lab" data-lab="jb"></div>
        <div data-jb-table></div>`,
      mount: (el) => mountClassifier(el.querySelector('[data-lab="jb"]'), {
        title: "Remplis le Job Breakdown",
        intro: "Opération : <strong>remplacer le rouleau d'étiquettes d'une étiqueteuse</strong>. Dans quelle colonne va chaque élément ?",
        options: [{ v: "quoi", label: "Étape (quoi)" }, { v: "comment", label: "Point clé (comment)" }, { v: "pourquoi", label: "Raison (pourquoi)" }],
        items: [
          { t: "Ouvrir le capot", a: "quoi", why: "Une étape : elle fait avancer le travail." },
          { t: "Attendre l'arrêt complet du rouleau", a: "comment", why: "Le point clé de l'ouverture : la condition de sécurité." },
          { t: "Le mécanisme peut pincer les doigts", a: "pourquoi", why: "La raison du point clé : c'est ce qui le fait retenir." },
          { t: "Engager le nouveau rouleau", a: "quoi", why: "Une étape de l'opération." },
          { t: "Étiquettes vers l'extérieur, papier tendu", a: "comment", why: "Ce qui fait réussir l'étape." },
          { t: "Sinon les étiquettes sortent à l'envers ou se froissent", a: "pourquoi", why: "La raison : ce qui rate si l'on oublie le point clé." },
          { t: "Imprimer une étiquette de test", a: "quoi", why: "La dernière étape : vérifier avant de reprendre." },
        ],
        onCheck: () => {
          el.querySelector("[data-jb-table]").innerHTML = `
            <div class="table-wrap table-fit reveal"><table class="data">
              <thead><tr><th>Étape (quoi)</th><th>Point clé (comment)</th><th>Raison (pourquoi)</th></tr></thead>
              <tbody>
                <tr><td>1. Ouvrir le capot</td><td>Attendre l'arrêt complet du rouleau</td><td>Le mécanisme peut pincer les doigts</td></tr>
                <tr><td>2. Retirer le mandrin vide</td><td>Le tirer droit, sans forcer</td><td>Ne pas fausser l'axe</td></tr>
                <tr><td>3. Engager le nouveau rouleau</td><td>Étiquettes vers l'extérieur, papier tendu</td><td>Sinon les étiquettes sortent à l'envers ou se froissent</td></tr>
                <tr><td>4. Imprimer une étiquette de test</td><td>Vérifier la position et la lisibilité</td><td>Ne pas étiqueter une série entière avec un défaut</td></tr>
              </tbody></table></div>`;
        },
      }),
    },
    {
      id: "verifier", title: "Vérifier sur le terrain",
      html: `
        <p class="intro">Un standard écrit, déployé, mais jamais vérifié finit par ne plus être appliqué. Deux routines le font vivre.</p>
        <div class="grid grid-2">
          <div class="card"><span class="eyebrow">Gemba walk · aller voir</span>
            <p style="margin:0 0 6px">Le manager se rend là où le travail se fait, pour observer et dialoguer avec ceux qui le font.</p>
            <p class="muted" style="margin:0;font-size:.9rem"><strong>Comment :</strong> un thème, un parcours et un horaire fixés à l'avance ; des questions ouvertes, pas de correction sur le champ.
            <br><strong>Ce qu'on en tire :</strong> les freins remontent, et le management montre son intérêt pour le terrain.</p></div>
          <div class="card"><span class="eyebrow">Audit du travail standardisé</span>
            <p style="margin:0 0 6px">Vérifier au poste que le standard est connu, à jour et appliqué : la vérification du respect du standard (VRS).</p>
            <p class="muted" style="margin:0;font-size:.9rem"><strong>Comment :</strong> une grille courte, l'observation d'une personne à son poste, puis un échange.
            <br><strong>Ce qu'on en tire :</strong> écart dans la pratique, on réexplique ; écart dans le standard, on le corrige.</p></div>
        </div>
        <div class="lab" data-lab="gap"></div>`,
      mount: (el) => mountClassifier(el.querySelector('[data-lab="gap"]'), {
        title: "Écart dans la pratique ou dans le standard ?",
        intro: "Quatre constats d'audit. Faut-il réexpliquer le standard, ou corriger le standard lui-même ?",
        options: [{ v: "pratique", label: "Réexpliquer", color: "var(--va)" }, { v: "standard", label: "Corriger le standard", color: "var(--amber)" }],
        items: [
          { t: "Un opérateur saute le contrôle visuel : il ne savait pas qu'il était obligatoire", a: "pratique", why: "Le standard est bon, mais mal connu : on réexplique et on forme." },
          { t: "Toute l'équipe a trouvé une façon plus rapide et plus sûre que celle du standard", a: "standard", why: "La meilleure pratique a changé : on met le standard à jour." },
          { t: "Le standard cite un outil qui n'existe plus à l'atelier", a: "standard", why: "Standard pas à jour : on le corrige." },
          { t: "Un nouvel arrivant range le gabarit au mauvais endroit", a: "pratique", why: "Le standard existe et convient : on reprend la formation (Job Instruction)." },
        ],
      }),
    },
    {
      id: "quiz", title: "Teste-toi",
      html: `
        <p class="intro">Six questions au format de l'examen : le nombre de réponses attendues est indiqué, et <strong>1 point seulement si tout est juste</strong>.</p>
        <div class="quiz" data-quiz></div>
        <div class="q-actions" data-quiz-end></div>`,
      mount: (el) => mountModuleQuiz(el, "standard", ["standard", "standard", "standard", "standard"]),
    },
    {
      id: "retenir", title: "À retenir",
      html: `
        <div class="takeaways">
          <div class="card takeaway"><p><strong>Le standard verrouille les gains.</strong> C'est la cale de la roue de l'amélioration : sans lui, 5S et PDCA s'érodent.</p></div>
          <div class="card takeaway"><p><strong>Il réduit la variabilité.</strong> Même méthode, même résultat : c'est la base de toute amélioration, et il est fait pour être amélioré.</p></div>
          <div class="card takeaway"><p><strong>Visuel, court, au poste.</strong> Un standard qu'il faut lire longuement ou aller chercher n'est pas appliqué.</p></div>
          <div class="card takeaway"><p><strong>Former avec Job Instruction.</strong> Préparer, présenter, tester, suivre, avec un Job Breakdown (quoi, comment, pourquoi) comme support.</p></div>
          <div class="card takeaway"><p><strong>Vérifier sur le terrain.</strong> Gemba walk et audit du standard : on réexplique un écart de pratique, on corrige un standard dépassé.</p></div>
        </div>`,
    },
  ],
};
