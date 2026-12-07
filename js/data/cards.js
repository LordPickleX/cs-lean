// Flashcards complémentaires, par module : formules, ce que mesure chaque indicateur, classement des pertes, calculs.
// (Les définitions du lexique, les outils et les formules générales sont ajoutés par ailleurs dans flashcards.js.)

const trs = [
  // ---- Ce que mesure chaque indicateur
  ["Que mesure", "Que mesure le TRS (taux de rendement synthétique) ?", "Le taux d'occupation utile d'une machine ou d'un équipement : la part du temps requis réellement passée à produire des pièces bonnes, à la cadence de référence."],
  ["Que mesure", "Que mesure le TD (taux de disponibilité) ?", "La part du temps requis pendant laquelle la machine fonctionne vraiment. Il baisse avec les arrêts non programmés : pannes, changements de série, ruptures d'approvisionnement, personnel manquant."],
  ["Que mesure", "Que mesure le TP (taux de performance) ?", "La vitesse réelle de la machine quand elle tourne, comparée à sa cadence de référence (régime nominal). Il baisse avec les pertes de rendement : micro-arrêts, variations de cadence."],
  ["Que mesure", "Que mesure le TQ (taux de qualité) ?", "La part de la production qui est bonne. Il baisse avec les pertes de qualité : défauts, pièces perdues à la mise en route."],
  ["Que mesure", "Quelles sont les trois composantes du TRS ?", "La disponibilité (TD), la performance en régime nominal (TP) et la qualité que l'équipement sait fournir (TQ)."],

  // ---- Formules
  ["Formule", "TRS : les deux façons de le calculer", "TRS = TD × TP × TQ = TU ÷ TR."],
  ["Formule", "Formule du taux de disponibilité (TD)", "TD = TF ÷ TR : temps de fonctionnement sur temps requis."],
  ["Formule", "Formule du taux de performance (TP)", "TP = TN ÷ TF : temps net sur temps de fonctionnement."],
  ["Formule", "Formule du taux de qualité (TQ)", "TQ = TU ÷ TN : temps utile sur temps net."],
  ["Formule", "Comment obtient-on le temps requis (TR) ?", "TR = TO − AP : temps d'ouverture moins les arrêts programmés."],
  ["Formule", "Comment obtient-on le temps de fonctionnement (TF) ?", "TF = TR − ANP : temps requis moins les arrêts non programmés."],
  ["Formule", "Comment obtient-on le temps net (TN) ?", "TN = TF − PR : temps de fonctionnement moins les pertes de rendement."],
  ["Formule", "Comment obtient-on le temps utile (TU) ?", "TU = TN − PQ : temps net moins les pertes de qualité."],
  ["Formule", "TN exprimé en pièces", "TN = nombre de pièces produites × temps de cycle de référence."],
  ["Formule", "TU exprimé en pièces", "TU = nombre de pièces bonnes × temps de cycle de référence."],
  ["Formule", "TQ exprimé en pièces", "TQ = pièces bonnes ÷ pièces produites."],
  ["Formule", "TRS exprimé en pièces", "TRS = pièces bonnes ÷ pièces que la machine aurait pu produire pendant le temps requis, à sa cadence de référence."],

  // ---- La cascade des temps
  ["Cascade", "Range les cinq temps du plus long au plus court", "TO > TR > TF > TN > TU : ouverture, requis, fonctionnement, net, utile."],
  ["Cascade", "Quelle perte sépare TO de TR ?", "Les arrêts programmés (AP) : week-ends, équipe de nuit, jours fériés, pauses."],
  ["Cascade", "Quelle perte sépare TR de TF ?", "Les arrêts non programmés (ANP) : pannes, changements de série, ruptures d'approvisionnement, personnel manquant."],
  ["Cascade", "Quelle perte sépare TF de TN ?", "Les pertes de rendement (PR) : micro-arrêts, variations de cadence."],
  ["Cascade", "Quelle perte sépare TN de TU ?", "Les pertes de qualité (PQ) : défauts, pertes à la mise en route."],
  ["Piège", "Les arrêts programmés pénalisent-ils le TRS ?", "Non. Le TRS part du temps requis, pas du temps d'ouverture : pauses, week-ends et jours fériés sont retirés avant le calcul."],
  ["Piège", "Un TRS de 100 % est-il possible en pratique ?", "Il faudrait aucune panne, aucun changement de série, aucun micro-arrêt et aucun défaut : c'est une référence théorique. Le TRS sert à voir quelle perte attaquer en premier."],
  ["Piège", "Pourquoi suivre TD, TP et TQ séparément, et pas seulement le TRS ?", "Le TRS seul ne dit pas où se perd la capacité. Les trois taux désignent la famille de pertes à traiter : disponibilité, cadence ou qualité."],

  // ---- Classer la perte
  ["Quelle perte ?", "Une panne de moteur arrête la machine 25 minutes", "Arrêt non programmé (ANP) : il dégrade la disponibilité (TD)."],
  ["Quelle perte ?", "Un changement de série prend 40 minutes", "Arrêt non programmé (ANP) : il dégrade la disponibilité (TD). Le SMED le réduit."],
  ["Quelle perte ?", "La ligne attend une livraison de matière", "Rupture d'approvisionnement : arrêt non programmé (ANP), donc disponibilité (TD)."],
  ["Quelle perte ?", "Un poste reste vide faute d'opérateur", "Personnel manquant : arrêt non programmé (ANP), donc disponibilité (TD)."],
  ["Quelle perte ?", "La machine s'arrête 30 secondes à chaque bourrage", "Micro-arrêts : perte de rendement (PR), donc performance (TP)."],
  ["Quelle perte ?", "On fait tourner la machine moins vite que sa cadence nominale", "Variation de cadence : perte de rendement (PR), donc performance (TP)."],
  ["Quelle perte ?", "Des pièces sortent rayées et partent au rebut", "Défauts : perte de qualité (PQ), donc taux de qualité (TQ)."],
  ["Quelle perte ?", "Les premières pièces après le démarrage sont mauvaises", "Pertes à la mise en route : perte de qualité (PQ), donc taux de qualité (TQ)."],
  ["Quelle perte ?", "L'atelier est fermé le week-end", "Arrêt programmé (AP) : retiré du temps d'ouverture, il ne pénalise pas le TRS."],
  ["Quelle perte ?", "Une maintenance préventive est planifiée pendant la pause de midi", "Arrêt programmé (AP) : on peut y prévoir maintenance ou essais, sans pénaliser le TRS."],

  // ---- Calculs (données fictives)
  ["Calcul", "TO = 480 min, deux pauses de 20 min. Temps requis ?", "TR = 480 − 2 × 20 = 440 min."],
  ["Calcul", "TR = 400 min, 40 min de pannes et changements de série. TD ?", "TF = 400 − 40 = 360 min ; TD = 360 ÷ 400 = 90 %."],
  ["Calcul", "TF = 360 min, cadence de référence 1 pièce par minute, 330 pièces produites. TP ?", "TN = 330 × 1 = 330 min ; TP = 330 ÷ 360 ≈ 91,7 %."],
  ["Calcul", "330 pièces produites, dont 320 bonnes. TQ ?", "TQ = 320 ÷ 330 ≈ 97 %."],
  ["Calcul", "TD = 90 %, TP = 95 %, TQ = 98 %. TRS ?", "TRS = 0,90 × 0,95 × 0,98 ≈ 83,8 %."],
  ["Calcul", "TR = 420 min, temps de cycle 1 min, 336 pièces bonnes. TRS ?", "TU = 336 min ; TRS = 336 ÷ 420 = 80 %."],

  // ---- TPM
  ["TPM", "Que signifie TPM ?", "Total Productive Maintenance : une démarche d'amélioration permanente de la performance des équipements."],
  ["TPM", "Sur quoi repose la TPM ?", "L'implication au quotidien de tous les acteurs : les exploitants s'approprient et conduisent leurs installations."],
  ["TPM", "Comment déploie-t-on la TPM ?", "Progressivement, sur 12 à 18 mois, d'abord sur un chantier pilote, avec une équipe projet formée, motivée et stable."],
  ["TPM", "La pyramide des arrêts : quelles proportions ?", "Pour 1 arrêt grave : 10 arrêts importants, 100 arrêts mineurs et 1 000 signaux annonciateurs."],
  ["TPM", "Où la TPM agit-elle dans la pyramide des arrêts ?", "À la base : en traitant les signaux annonciateurs et les arrêts mineurs, elle réduit les arrêts importants et graves."],
  ["TPM", "Qu'apporte la TPM à l'exploitant ?", "Une meilleure connaissance des installations, de l'autonomie, des tâches plus variées et de la sérénité."],
  ["TPM", "Qu'apporte la TPM au service maintenance ?", "Moins de dépendance aux prestataires, des contrats optimisés et une meilleure synergie entre services."],
  ["TPM", "Qu'apporte la TPM au prestataire ?", "Une activité débarrassée des tâches sans valeur ajoutée, et des exigences de l'exploitation mieux prises en compte."],
  ["TPM", "Quel lien entre la TPM et le TRS ?", "La TPM réduit pannes et micro-arrêts : elle améliore surtout la disponibilité (TD) et la performance (TP), donc le TRS."],
];

export const extraCards = [
  ...trs.map(([kind, front, back], i) => ({ id: `trs-x${i}`, theme: "trs-tpm", kind, front, back })),
];
