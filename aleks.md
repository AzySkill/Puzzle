# Journal de bord : Taquin en JavaScript

Projet basé sur le template [efp-be/puzzle-game](https://github.com/efp-be/puzzle-game).

- Dépôt : https://github.com/AzySkill/Puzzle
- Démo en ligne : https://azyskill.github.io/Puzzle/

## Comment je travaille

- J'écris le code **seul** dans `assets/scripts/script.js`.
- Claude (une IA) **vérifie** mon code et m'aide à comprendre les bugs que je lui signale.
- Si je bloque **3 fois sur la même ligne de code**, Claude me donne la bonne version et me l'explique. Chaque fois que ça arrive, c'est indiqué ci-dessous avec la mention **« 🤖 Code donné par Claude »**, pour que ce soit clair ce qui vient de moi et ce qui ne vient pas de moi.
- Après chaque modification, on fait un commit et un push sur GitHub, pour que l'historique montre ma progression étape par étape.

## Avancement

### Fonctionnalités obligatoires

- [x] Préparer le fichier : constantes, objet `game`, variables du DOM
- [x] Créer la grille de tuiles dans `#grid-container`
- [x] Mélanger les tuiles (mélange résoluble, avec les inversions)
- [x] Case vide sans contenu (`:empty`)
- [x] `is-draggable` sur les tuiles à côté de la case vide
- [x] Glisser-déposer une tuile sur la case vide
- [x] Détecter la victoire et afficher un message
- [x] Bouton « Start a new game »

### Améliorations

- [x] Niveau 1 : coups, chrono `MM:SS`, écran « Solved! », plateau verrouillé
- [ ] Niveau 2 : clic / tap, `is-home`, `data-band`, score + local storage, animation de coup invalide (fait : `is-home`, `data-band`, `is-dragging`, `is-drop-target`)
- [ ] Niveau 3 : clavier, choix de la taille, état du jeu dans un objet (fait : état du jeu dans l'objet `game`)
- [ ] Boss final : tests Playwright

## Ce que j'ai fait

<!-- Une section par étape : ce que j'ai fait, comment ça marche, ce que j'ai appris. -->

### Étape 1 : préparation du fichier `script.js` (28/11/2026)

- **Constantes** `SIZE = 4` (grille 4×4) et `BANDS` (les couleurs des lignes : `pink`, `yellow`, `lime`, `cyan`). Elles sont en majuscules parce que leur valeur ne change jamais.
- **Objet `game`** : il regroupe l'état de la partie (`tiles`, `moves`, `seconds`, `timer`, `isWon`). L'état est gardé en mémoire et pas dans la page (amélioration niveau 3).
- **Variables pour les éléments de la page** : `gridContainer`, `movesValue`, `timeValue`, `winOverlay`, `winMeta`. Elles sont déclarées vides et seront remplies une fois la page chargée, pour ne chercher chaque élément qu'une seule fois.
- **`draggedIndex`** : retiendra la position de la tuile en train d'être glissée (pour le glisser-déposer).
- J'ai gardé les deux blocs du prof : `DOMContentLoaded` (lancer le code quand la page est prête) et `window.onerror` (gestion des erreurs imprévues).

### Étape 2 : compter les inversions (28/11/2026)

- **Fonction `countInversions(tiles)`** : elle reçoit le tableau des tuiles (0 = case vide) et renvoie le nombre d'inversions.
- `filter((n) => n !== 0)` retire la case vide, qui ne compte pas.
- Deux boucles `for` imbriquées comparent chaque tuile avec toutes celles qui viennent **après** elle : si un nombre plus grand est placé avant un plus petit, c'est une inversion.
- Elle servira à vérifier que le mélange peut être résolu.

## Bugs rencontrés

<!-- Pour chaque bug : le problème, la cause, la solution, et qui a trouvé la solution. -->

| Bug                                                              | Cause                                                                                | Solution                                                     | Trouvé par     |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------------------ | ------------------------------------------------------------ | -------------- |
| Erreur de syntaxe à la fin du fichier, le script ne se lance pas | Une accolade `};` en trop, et la fonction `(() => { ... })` fermée sans être appelée | Fermer dans l'ordre inverse et appeler la fonction : `})();` | Moi (2ᵉ essai) |
| J'avais supprimé `DOMContentLoaded` et `window.onerror`          | Effacés en écrivant mon code                                                         | Remis en bas du fichier                                      | Moi            |
| `npm run check` : erreur de format                               | Espaces en trop en début de ligne (lignes 4 et 16)                                   | Enlever les espaces, ou lancer `npm.cmd run format`          | Moi            |

## Code donné par Claude

<!-- Seulement après 3 essais ratés sur la même ligne : le code, l'explication, et pourquoi mes essais ne marchaient pas. -->

### 🤖 Code donné par Claude : remise à zéro de `draggedIndex` dans `handleDrop` (14/12/2026)

Je lui ai demandé de le faire directement, sans passer par les 3 essais, pour gagner du temps avant le rendu.

```js
draggedIndex = null;
```

- **Le bug** : après un dépôt réussi, `moveTile` redessine toute la grille avec `createGrid`. La tuile qu'on avait glissée est supprimée de la page, donc l'événement `dragend` part d'un élément qui n'existe plus et ne remonte jamais jusqu'à `gridContainer`. `handleDragEnd` ne s'exécute pas, et `draggedIndex` garde l'ancienne position.
- **La solution** : remettre `draggedIndex` à `null` à la fin de `handleDrop`, comme le fait `handleDragEnd`.
