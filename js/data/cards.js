// Flashcards complémentaires, par module : notions, listes à connaître, pièges, situations, et pour TRS les formules et calculs.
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

const origines = [
  ["Notion", "Que signifie le mot « lean » ?", "En anglais : maigre, pauvre. Le nom vient du livre « The Machine That Changed the World » (MIT, 1990)."],
  ["Notion", "Le Lean en une phrase", "Créer de la valeur pour le client en éliminant les gaspillages, en impliquant les employés."],
  ["Liste", "Les cinq objectifs du Lean, visés ensemble", "Réduire les coûts, réduire les délais, améliorer la qualité, améliorer la sécurité, améliorer le moral des employés."],
  ["Notion", "Quelle est l'ambition du Lean ?", "Créer une culture de l'amélioration continue (kaizen) : tendre toujours vers la perfection de la production, en impliquant les employés."],
  ["Notion", "En Lean, que veut dire « produire » ?", "Créer : un produit, un service ou une information. Le Lean s'applique à tous les domaines, pas seulement à l'usine."],
  ["Comparer", "Modèle tayloriste-fordien : typologie et objectif", "Production de masse, grands volumes, faible différenciation. Le volume et le prix passent avant la qualité : « on arrose »."],
  ["Comparer", "Modèle Lean : typologie et objectif", "Production personnalisée, faibles volumes, forte personnalisation. Le bon produit pour chaque client, la fidélisation : « on cible »."],
  ["Comparer", "La place des exécutants : taylorisme ou Lean ?", "Taylorisme : des bras, qui exécutent un travail pensé par un autre. Lean : des individus, associés à l'organisation de leur travail."],
  ["Comparer", "Le management : taylorisme ou Lean ?", "Taylorisme : Command & Control (forte prescription, surveillance). Lean : empowerment (délégation, autonomie)."],
  ["Histoire", "D'où vient le Lean ?", "Il naît chez Toyota avec le système de production Toyota (TPS), se nourrit d'idées venues des États-Unis, puis il est théorisé et nommé par le MIT en 1990."],
  ["Liste", "Les 5 principes du Lean (Lean Thinking), dans l'ordre", "Spécifier la valeur, identifier le flux de valeur, favoriser l'écoulement, tirer les flux, viser la perfection."],
  ["Image", "L'iceberg du Lean : que voit-on au-dessus de l'eau ?", "Les outils et les méthodes : tableau kanban, étiquettes 5S, tableaux d'indicateurs, cartographie VSM."],
  ["Image", "L'iceberg du Lean : qu'y a-t-il sous la surface ?", "Le management, le système et les principes : la façon de donner un feedback, ce que l'on récompense, les principes partagés, le pilotage de la performance. C'est ce qui fait durer les gains."],
  ["Piège", "Le Lean est-il une boîte à outils qu'il suffit d'appliquer ?", "Non. Sans management ni principes (la partie immergée de l'iceberg), les outils échouent."],
  ["Piège", "Le Lean sert-il à réduire les effectifs ou à faire travailler plus vite ?", "Non. On améliore avec les personnes (le moral est un objectif). On chasse attentes, stocks et transports, pas la vitesse des gestes : c'est le flux qui accélère."],
  ["Définition", "Processus (ISO 9000:2015)", "Un ensemble d'activités corrélées ou en interaction qui utilise des éléments d'entrée pour produire un résultat escompté."],
  ["Liste", "Les quatre caractéristiques d'un processus", "Des entrées mesurables, une valeur ajoutée, des sorties mesurables conformes à des critères définis à l'avance, un caractère reproductible."],
  ["Comparer", "Lean et Six Sigma : que regarde chacun ?", "Le Lean regarde le flux de valeur et vise des délais et des coûts réduits. Six Sigma regarde la variabilité et les défauts, et vise des résultats stables. DMAIC les réunit."],
];

const maison = [
  ["Image", "Pourquoi représenter le TPS par une maison ?", "Un toit (ce que l'on vise), des piliers (ce qui le porte), des bases (sans lesquelles tout s'effondre) et, au cœur, les personnes qui l'habitent."],
  ["Maison", "Que trouve-t-on sur le toit de la Maison du Lean ?", "La performance visée : qualité, coût, délai, sécurité, environnement."],
  ["Maison", "Les deux piliers de la Maison du Lean", "À gauche, le juste-à-temps ; à droite, le jidoka."],
  ["Maison", "Les trois bases de la Maison du Lean", "L'heijunka (sous le juste-à-temps), le kaizen (au centre) et la standardisation (sous le jidoka)."],
  ["Maison", "Qu'y a-t-il au cœur de la Maison du Lean ?", "Les personnes : le Thinking People System, les 5 pourquoi et les 5S."],
  ["Maison", "Les trois leviers du pilier juste-à-temps", "Éliminer les gaspillages (3M), synchroniser avec le client (takt time), tirer le flux (kanban)."],
  ["Maison", "Les trois leviers du pilier jidoka", "Aller à la source (genchi genbutsu), alerter (andon), prévenir l'erreur (poka-yoke)."],
  ["Pourquoi ?", "Pourquoi la standardisation soutient-elle le jidoka ?", "Des tâches standardisées définissent la qualité attendue : elles servent de référence pour repérer l'anomalie."],
  ["Pourquoi ?", "Pourquoi l'heijunka soutient-elle le juste-à-temps ?", "Elle fait produire selon la demande réelle, sans variations de charge : une production stable permet de tirer le flux."],
  ["Comparer", "TPS et Toyota Way : quelle différence ?", "Le TPS est le « comment » : le système de production, ce que l'on met en place sur le terrain. Le Toyota Way (2001) est le « pourquoi » : l'état d'esprit qui fait vivre les outils."],
  ["Liste", "Les deux piliers de valeurs du Toyota Way", "L'amélioration continue (le défi, le kaizen, le genchi genbutsu) et le respect des personnes (le respect, le travail d'équipe)."],
  ["Piège", "Le respect des personnes est-il un pilier de la Maison du Lean ?", "Non. C'est un pilier du Toyota Way. Dans la Maison du Lean, les personnes sont au cœur, avec le Thinking People System."],
  ["Notion", "Les trois temps de la standardisation", "Définir la meilleure façon connue (tâches, séquence, rythme, en-cours nécessaire), la maintenir, puis l'améliorer et standardiser à nouveau."],
];

const jat = [
  ["Calcul", "450 min disponibles par jour, 90 unités à produire. Takt time ?", "450 ÷ 90 = 5 min par unité."],
  ["Notion", "Que révèle le takt time ?", "L'activité goulot et les activités contraintes : celles dont le temps de cycle dépasse le takt."],
  ["Piège", "Faut-il viser un temps de cycle égal au takt time ?", "Légèrement inférieur, pour couvrir les aléas, sans produire plus vite que la demande ni créer de stock."],
  ["Situation", "Takt de 20 min ; un poste a un temps de cycle de 24 min. Que faire ?", "C'est le goulot : la demande ne sera pas tenue. On supprime d'abord le gaspillage du poste, puis on rééquilibre la charge entre postes."],
  ["Situation", "La demande augmente, le temps disponible ne change pas. Et le takt ?", "Il diminue : il faut produire plus vite. Un poste qui tenait le takt peut devenir le goulot."],
  ["Comparer", "Le flux poussé", "On produit selon une prévision, chaque poste au maximum de sa capacité : surproduction quand la demande baisse, rupture quand elle monte, des en-cours partout."],
  ["Notion", "En flux tiré, qu'est-ce qui plafonne les en-cours ?", "Le nombre de cartes kanban en circulation."],
  ["Liste", "Les avantages du kanban", "Des stocks fortement réduits, une meilleure relation client-fournisseur, un processus stabilisé (lead time réduit), un système « sous tension » où les anomalies se voient, peu d'investissement."],
  ["Image", "Le lac et les rochers : que représentent l'eau et les rochers ?", "L'eau, c'est le niveau de stock. Les rochers, ce sont les problèmes qu'il cache : qualité, pannes, fournisseurs, grandes tailles de lots."],
  ["Image", "Que se passe-t-il quand on baisse le niveau du lac ?", "Les rochers apparaissent : stock réduit, problèmes visibles. On peut alors les traiter."],
  ["Pourquoi ?", "Pourquoi la surproduction est-elle le pire des gaspillages ?", "Elle remplit le lac : le stock qu'elle crée cache tous les autres problèmes."],
  ["Situation", "4 A, 4 B et 4 C à produire : quelle séquence est lissée ?", "A B C A B C A B C A B C plutôt que A A A A B B B B C C C C : même quantité, charge régulière, clients servis plus vite."],
  ["Liste", "Les bénéfices de l'heijunka", "Moins de stocks, moins de pics et de creux (donc moins de muri et de mura), des clients servis plus vite, pour la même quantité produite."],
  ["Pourquoi ?", "Pourquoi le flux pièce à pièce réduit-il le lead time ?", "Chaque pièce passe à l'étape suivante dès qu'elle est terminée : les en-cours entre postes diminuent. La valeur ajoutée par pièce, elle, ne change pas."],
  ["Piège", "Pourquoi des objectifs individuels par poste nuisent-ils au flux ?", "Ils poussent chaque poste à produire au maximum : on optimise chaque poste au lieu du flux global, et les en-cours s'accumulent."],
];

const jidoka = [
  ["Notion", "Que signifie autonomation ?", "L'automatisation avec une touche humaine : la machine s'arrête seule en cas d'anomalie (comme le métier à tisser qui s'arrête quand un fil casse), l'humain n'intervient que lorsqu'elle le signale."],
  ["Pourquoi ?", "Pourquoi s'arrêter dès qu'un défaut apparaît ?", "Un défaut détecté tard coûte bien plus qu'un défaut arrêté à la source : tout ce qui a été fait ensuite est à reprendre."],
  ["Liste", "Les intérêts du gemba walk", "Apprécier les améliorations et voir le reste à faire ; partager les outils pour chercher les causes ; montrer que les problèmes sont l'affaire de tous, top management compris."],
  ["Piège", "Un gemba walk sert-il à contrôler la conformité ?", "Non. On va voir, on pose des questions, on montre du respect aux personnes. On cherche la cause, pas un coupable."],
  ["Liste", "Andon : que signifient vert, orange et rouge ?", "Vert : aucun problème. Orange : un problème mineur s'est produit ou risque de se produire. Rouge : un problème majeur, la production est arrêtée."],
  ["Notion", "Avec l'andon, qui peut arrêter la ligne, et quand ?", "L'opérateur, si le problème peut toucher la qualité ou la sécurité. La ligne repart une fois le problème résolu."],
  ["Situation", "Le stock de pièces au poste est presque vide. Quelle couleur d'andon ?", "Orange : un problème mineur risque de se produire. On alerte avant la rupture."],
  ["Pourquoi ?", "Pourquoi le poka-yoke est-il efficace ?", "Un défaut provient toujours d'une erreur : en empêchant l'erreur, on supprime le défaut à la source."],
  ["Liste", "Poka-yoke : les deux fonctions (classification de Shingo)", "Fonction de contrôle : bloquer l'opération, l'erreur ne peut pas se produire. Fonction d'alerte : signaler, l'opérateur doit réagir."],
  ["Liste", "Poka-yoke : les trois méthodes de détection", "Contact (forme, dimension, couleur), valeur fixe (nombre défini de gestes ou de pièces), étapes (ordre des opérations, sans oubli)."],
  ["Situation", "Un plateau à alvéoles doit être vide à la fin du montage. Quelle méthode de détection ?", "Valeur fixe : s'il reste une pièce, une opération a été oubliée."],
  ["Situation", "Une prise qui ne se branche que dans un sens. Quelle méthode de détection ?", "Contact : la forme de la pièce empêche la mauvaise position."],
  ["Liste", "Les 5 règles d'un bon poka-yoke", "Ne pas dépenser d'argent ; la plus simple est la meilleure ; ne pas le rendre facultatif ; ne pas confondre jauge et détrompeur ; ne pas laisser décider."],
  ["Piège", "Jauge ou détrompeur : quelle différence ?", "Une jauge indique une valeur sans bloquer l'erreur (un thermomètre). Un détrompeur rend l'erreur impossible (le chauffage se coupe au-delà d'un seuil)."],
  ["Liste", "Les familles de causes du diagramme d'Ishikawa", "Les 5M : matière, méthode, milieu, matériel, main-d'œuvre. Plus un 6ᵉ M, le management (une variante ajoute la mesure)."],
  ["Méthode", "Comment vérifier une chaîne de 5 pourquoi ?", "La relire à l'envers avec « donc » : chaque cause doit entraîner la suivante. Le chiffre cinq est un ordre de grandeur, pas une règle."],
  ["Méthode", "Les étapes d'un diagramme d'Ishikawa", "Qualifier l'effet, dessiner l'arête et les branches (5M ou 6M), définir et classer les causes, évaluer les branches les plus impactantes, conclure."],
];

const cinqS = [
  ["Liste", "Les 5S, dans l'ordre", "Seiri (supprimer l'inutile), Seiton (situer), Seiso (scintiller), Seiketsu (standardiser), Shitsuke (suivre et progresser)."],
  ["Notion", "Quels S agissent sur le terrain, lesquels font durer ?", "Seiri, Seiton et Seiso agissent sur le terrain. Seiketsu et Shitsuke maintiennent l'état obtenu et font progresser."],
  ["Liste", "Les objectifs des 5S", "Éviter pertes de temps et déplacements, diminuer les gaspillages, rendre les écarts évidents, gagner de l'espace, impliquer le personnel, standardiser, réduire les irritants, améliorer la sécurité."],
  ["Notion", "Pourquoi les 5S sont-ils souvent le premier chantier Lean ?", "Visibles et concrets, avec des gains immédiats : ils montrent à toute l'organisation la force de la démarche."],
  ["Piège", "Les 5S, c'est un grand ménage ?", "Non. On cherche la source du désordre et de la saleté pour la supprimer : éviter de salir plutôt que nettoyer."],
  ["Liste", "Seiri : les trois questions pour chaque objet", "Est-il nécessaire ? Est-il utilisé régulièrement ? Est-il en bon état ?"],
  ["Situation", "Pendant le tri, un objet à l'utilité incertaine. Que faire ?", "Le placer en ZAD avec une étiquette et une date de révision : s'il n'a pas servi d'ici là, il est déclaré inutile."],
  ["Notion", "Seiton : la règle de rangement", "Une place pour chaque chose, et chaque chose à sa place, au plus près de son usage selon la fréquence. Penser sécurité et ergonomie : le lourd à hauteur de hanche."],
  ["Notion", "Seiso : pourquoi nettoyer, c'est inspecter ?", "La saleté cache fuites, usure et dérèglements. Une trace d'huile sous une machine n'est pas une tache : c'est le signe d'une fuite."],
  ["Notion", "Seiketsu : comment rendre les règles évidentes ?", "Codes couleur, marquage au sol, silhouettes et étiquettes, photo de référence du poste : un coup d'œil suffit pour voir un écart."],
  ["Notion", "Shitsuke : comment faire durer les 5S ?", "Des audits courts à critères visuels, des points d'équipe de 10 à 15 minutes, un suivi vert, orange, rouge. Sans suivi, les 5S retombent."],
  ["Comparer", "Chantier Kaizen ou mode projet : lequel choisir ?", "Chantier Kaizen : quand un résultat immédiat est nécessaire. Mode projet : quand on veut changer les mentalités et impliquer tout le monde, sur la durée."],
  ["Notion", "Comment se déroule le mode projet ?", "Sur environ 4 mois, de façon progressive et participative ; la hiérarchie est présente à chaque phase ; pilotage quotidien, audit chaque semaine, point mensuel avec le sponsor."],
  ["Liste", "Les clés de réussite d'un chantier Kaizen", "Un périmètre limité dont l'amélioration sera visible, un responsable des actions restantes, une hiérarchie présente dans les semaines qui suivent, des procédures de maintien."],
];

const standard = [
  ["Image", "La cale de la roue : que représente-t-elle ?", "La roue de l'amélioration continue (le PDCA) monte une pente ; le standard est la cale qui l'empêche de redescendre."],
  ["Pourquoi ?", "Que se passe-t-il sans standard ?", "Les gains des 5S ou du PDCA s'érodent dès que l'attention se relâche : chacun revient à ses habitudes."],
  ["Comparer", "Standard et travail standardisé : quelle différence ?", "Le standard est le support des meilleures pratiques. Le travail standardisé est la méthode qui les définit et s'assure que tous les appliquent."],
  ["Liste", "Les 4 étapes du travail standardisé", "Identifier les meilleures pratiques, les documenter (de préférence visuellement), déposer le standard au poste, former les employés."],
  ["Liste", "Que contient le travail standardisé ?", "Les tâches standardisées, leur séquence, le rythme (takt time) et l'en-cours nécessaire."],
  ["Piège", "Un standard est-il figé ?", "Non : son but est d'être amélioré puis dépassé. On stabilise (SDCA), on améliore (PDCA), on verrouille le nouveau niveau."],
  ["Notion", "Quels gaspillages viennent d'un standard absent, non respecté ou pas à jour ?", "Les opérations inutiles et les non-conformités."],
  ["Liste", "Les trois qualités d'un standard qui s'applique", "Visuel, court, disponible au poste."],
  ["Comparer", "Instruction de travail ou Job Breakdown ?", "L'instruction de travail décrit tout en détail, surtout pour l'autoformation (souvent trop longue). Le Job Breakdown est une fiche synthétique, support du formateur."],
  ["Liste", "Les trois colonnes du Job Breakdown", "Étapes importantes (quoi), points clés (comment), raisons (pourquoi)."],
  ["Notion", "Dans un Job Breakdown, qu'est-ce qu'un point clé ?", "Ce qui fait réussir ou rater l'étape, ce qui peut blesser, ou le « truc » qui facilite."],
  ["Liste", "Les quatre modules du TWI", "Job Instruction (former), Job Relations (gérer les conflits à partir des faits), Job Methods (améliorer la méthode en éliminant le muda), Program Development (résoudre les problèmes de production)."],
  ["Notion", "Le principe du TWI", "« If the worker hasn't learned, the instructor hasn't taught » : si la personne n'a pas appris, c'est que le formateur n'a pas enseigné."],
  ["Situation", "Job Instruction : la formatrice laisse faire seul et corrige une erreur. Quelle étape ?", "Tester la performance : laisser faire, corriger, faire expliquer les étapes et les points clés."],
  ["Notion", "Gemba walk : comment le mener ?", "Un thème, un parcours et un horaire fixés à l'avance ; des questions ouvertes ; pas de correction sur le champ."],
  ["Situation", "Un audit du standard révèle un écart. Que faire ?", "Écart dans la pratique (bon standard mal connu) : réexpliquer et former. Écart dans le standard (dépassé ou faux) : corriger le standard."],
];

const routines = [
  ["Notion", "À quoi servent les routines de management ?", "Piloter la performance, animer l'amélioration continue et maintenir les gains : identifier, éliminer et prévenir les gaspillages prioritaires."],
  ["Notion", "Qui est la pierre angulaire d'une routine ?", "Le meneur : du leadership, un engagement réel et les bons comportements. Sans lui, la routine s'éteint."],
  ["Liste", "Pourquoi les routines changent-elles les comportements ?", "Donner l'exemple, faire comprendre le « pourquoi », développer les compétences, renforcer par des mécanismes (structures, processus, rituels)."],
  ["Liste", "Les routines du modèle Toyota, du terrain à la direction", "Réunion du matin (opérateurs), point d'animateurs, réunion quotidienne (chefs d'équipe), réunion hebdomadaire (responsables d'ateliers), réunion mensuelle (direction d'usine), revue stratégique (direction générale)."],
  ["Notion", "En montant dans la hiérarchie, comment évoluent les routines ?", "La fréquence diminue et l'horizon s'allonge."],
  ["Règle", "Quand faire monter un problème d'un niveau ?", "Quand le niveau actuel n'a ni le périmètre, ni les moyens, ni le pouvoir de le traiter. Le reste se règle là où il apparaît, le plus vite possible."],
  ["Liste", "Les deux objectifs de l'AIC", "Réagir rapidement à tout problème ou dérive ; éviter l'effet tunnel."],
  ["Pourquoi ?", "Pourquoi l'effet tunnel coûte-t-il cher ?", "Les responsables sont dans le noir : une dérive s'aggrave longtemps avant d'être vue. Plus les points sont espacés, plus la détection est tardive."],
  ["Règle", "Le cadre d'une AIC", "Debout, dans un espace ouvert près du terrain, devant un tableau « public » ; 15 minutes au maximum, à l'heure ; peu d'indicateurs, visuels, mis à jour à la main avant la réunion."],
  ["Règle", "Dans quel ordre passe-t-on les indicateurs d'une AIC ?", "S-Q-D-C : sécurité, qualité, délai, coût. On ne commente que les écarts."],
  ["Règle", "Le plan d'actions d'une AIC", "5 à 10 lignes : seulement ce que le périmètre peut traiter sous 10 jours, chaque ligne avec un porteur et une date. Le reste est escaladé."],
  ["Piège", "Une AIC sert-elle à s'informer ?", "Non : elle sert à décider. Elle se prépare et se conclut par des actions à court terme ; les sujets longs vont dans un point spécifique."],
  ["Règle", "Qui anime l'AIC ?", "Le responsable du périmètre, puis l'encadrement de proximité ; des suppléants sont désignés à l'avance."],
  ["Liste", "Le déroulé type d'une AIC", "Ouvrir à l'heure, passer les indicateurs S-Q-D-C, traiter les problèmes du jour, revoir le plan d'actions (échues d'abord, puis nouvelles), conclure en relisant les engagements."],
  ["Liste", "Les signes qu'une AIC va s'éteindre", "Une réunion d'information où personne ne décide, des actions non suivies, un encadrant absent sans suppléant, un tableau pas à jour."],
];

export const extraCards = [
  ...trs.map(([kind, front, back], i) => ({ id: `trs-x${i}`, theme: "trs-tpm", kind, front, back })),
  ...[["origines", origines], ["maison", maison], ["juste-a-temps", jat], ["jidoka", jidoka], ["5s", cinqS], ["standard", standard], ["routines", routines]]
    .flatMap(([theme, list]) => list.map(([kind, front, back], i) => ({ id: `${theme}-x${i}`, theme, kind, front, back }))),
];
