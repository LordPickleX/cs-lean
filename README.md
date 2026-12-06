# CS Lean · Lean Six Sigma interactif

Application web pour **comprendre et réviser un cours de Lean Six Sigma** : modules animés, simulations, boîte à outils,
formules avec exercices, flashcards et examen blanc au format du QCM final.

**En ligne : [lean.vaccarezza.space](https://lean.vaccarezza.space)**

## Fonctionnalités

| Rubrique | Contenu |
| --- | --- |
| **Parcours** | Les modules du cours, chapitre par chapitre. Chaque module suit le même rythme : accroche, concepts, labo interactif, quiz, « à retenir ». |
| **Modules disponibles** | *Flux et gaspillages* (règles d'écoulement, VA / NVA / NVNE, 3M, 8 muda, vocabulaire du flux) et *Juste-à-temps* (takt time et Yamazumi, kanban, stock et problèmes cachés, heijunka, atelier en 5 rounds), *Jidoka* (ligne avec défaut, genchi genbutsu, andon, poka-yoke, 5 pourquoi, Ishikawa) et *TRS et TPM* (cascade des temps, classement des pertes, exercice guidé, pyramide des arrêts). |
| **Outils** | Plus de 40 outils du Lean, placés dans la Maison du Lean et reliés aux 5 principes, avec leur fonctionnement en bref. |
| **Formules** | Takt time, goulot, loi de Little, lead time, PCE, TRS, RPN, matrice cause-effet… avec des exercices générés au hasard (données inutiles et pièges compris). |
| **Flashcards** | Cartes recto / verso filtrées par thème, avec répétition espacée (boîtes de Leitner). |
| **Examen blanc** | Banque de QCM filtrable par thème, mode entraînement ou chronométré, révision des erreurs. Barème de l'examen : 1 point seulement si toutes les réponses attendues sont cochées. |
| **Lexique** | Le vocabulaire du cours, du japonais aux indicateurs. |

Les chapitres Six Sigma et DMAIC (jours 5 à 8) apparaissent grisés : ils seront ajoutés quand leur contenu sera disponible.

## Technique

- HTML, CSS et JavaScript natifs (modules ES), **sans dépendance ni étape de build**.
- Routeur par hash (`#/module/juste-a-temps`, `#/outils?t=kanban`…).
- Animations en Canvas et SVG ; respect de `prefers-reduced-motion` ; thème clair / sombre.
- Progression, historique d'examens et flashcards stockés en `localStorage` : aucune donnée n'est envoyée à un serveur.
- Polices auto-hébergées : Poppins, Inter et JetBrains Mono (licence SIL Open Font License).

```
index.html
css/style.css
js/
  app.js              routeur, accueil, parcours, lexique
  house.js            Maison du Lean (SVG cliquable)
  quiz.js, exam.js    QCM et examen blanc
  moduleQuiz.js       quiz de fin de module
  storage.js          progression (localStorage)
  data/               cours, questions, lexique, muda, outils, formules
  modules/            un fichier par module du parcours
  labs/               simulations et jeux
  views/              onglets Outils, Formules, Flashcards
assets/               favicon et polices
```

## Lancer en local

Les modules ES exigent un serveur HTTP (l'ouverture directe du fichier ne fonctionne pas) :

```bash
python3 -m http.server 8000
# puis ouvrir http://localhost:8000
```

## Déploiement

Le site est statique : il suffit de servir le dossier. En production, il est servi par [Caddy](https://caddyserver.com)
(HTTPS automatique), par exemple :

```
lean.example.com {
	root * /srv/lean
	@private path /.git /.git/*
	respond @private 404
	encode zstd gzip
	file_server
}
```

## Sources et avertissement

Projet personnel et indépendant, sans lien officiel avec l'organisme de formation. Les contenus sont **reformulés**
à partir des supports d'une formation Lean Six Sigma, en conservant les mots et formulations clés. Les schémas usuels du Lean
(Maison du Lean, Yamazumi, kanban, lac et rochers…) sont redessinés ; les cas d'entreprise sont anonymisés et illustrés
par des dessins stylisés. Aucune photo des supports d'origine n'est reprise.

Signaler une erreur : ouvrir une *issue* sur ce dépôt.

## Licence

- **Code** : [MIT](LICENSE).
- **Contenus pédagogiques** (textes, questions, schémas) : [CC BY-NC-SA 4.0](LICENSE-CONTENT.md).
