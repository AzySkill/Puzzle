/**
 * Taquin Puzzle Game
 */
(() => {
  const SIZE = 4;
  const BANDS = ['pink', 'yellow', 'lime', 'cyan'];

  // etat du jeu
  const game = {
    tiles: [],
    moves: 0,
    seconds: 0,
    timer: null,
    isWon: false,
  };

  let gridContainer;
  let movesValue;
  let timeValue;
  let winOverlay;
  let winMeta;
  let draggedIndex = null;

  function countInversions(tiles) {
    const numbers = tiles.filter((n) => n !== 0);
    let inversions = 0;
    for (let i = 0; i < numbers.length; i++) {
      for (let j = i + 1; j < numbers.length; j++) {
        if (numbers[i] > numbers[j]) {
          inversions++;
        }
      }
    }
    return inversions;
  }

  // Regle du 4x4 : soluble si inversions + ligne de la case vide
  // (comptee depuis le bas, 1 = derniere ligne) est impair
  function isSolvable(tiles) {
    const emptyRow = Math.floor(tiles.indexOf(0) / SIZE);
    const emptyRowFromBottom = SIZE - emptyRow;
    return (countInversions(tiles) + emptyRowFromBottom) % 2 === 1;
  }

  // Gagne quand les tuiles sont 1, 2, ..., 15 puis la case vide (0)
  function isWon() {
    const last = game.tiles.length - 1;
    return game.tiles.every((value, index) =>
      index === last ? value === 0 : value === index + 1,
    );
  }

  // Melange de Fisher-Yates, recommence tant que ce n'est pas soluble
  // (ou si la grille est deja rangee)
  function shuffle() {
    do {
      for (let i = game.tiles.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [game.tiles[i], game.tiles[j]] = [game.tiles[j], game.tiles[i]];
      }
    } while (!isSolvable(game.tiles) || isWon());
  }

  // Deux cases sont voisines si elles sont a 1 case d'ecart
  // horizontalement OU verticalement (pas en diagonale)
  function isAdjacent(a, b) {
    const rowDiff = Math.abs(Math.floor(a / SIZE) - Math.floor(b / SIZE));
    const colDiff = Math.abs((a % SIZE) - (b % SIZE));
    return rowDiff + colDiff === 1;
  }

  // Format MM:SS pour le chrono
  function formatTime(totalSeconds) {
    const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
    const seconds = String(totalSeconds % 60).padStart(2, '0');
    return `${minutes}:${seconds}`;
  }

  function startTimer() {
    clearInterval(game.timer);
    game.seconds = 0;
    timeValue.textContent = formatTime(0);
    game.timer = setInterval(() => {
      game.seconds++;
      timeValue.textContent = formatTime(game.seconds);
    }, 1000);
  }

  // Cree une tuile. La case vide n'a AUCUN contenu (le CSS utilise :empty)
  function createTile(value, index) {
    const tile = document.createElement('div');
    tile.classList.add('grid-tile');
    tile.dataset.index = index;

    if (value === 0) {
      return tile;
    }

    tile.textContent = value;
    tile.dataset.band = BANDS[Math.floor((value - 1) / SIZE)];
    tile.classList.toggle('is-home', value === index + 1);

    const emptyIndex = game.tiles.indexOf(0);
    if (!game.isWon && isAdjacent(index, emptyIndex)) {
      tile.classList.add('is-draggable');
      tile.draggable = true;
    }

    return tile;
  }

  // (Re)dessine toute la grille a partir de game.tiles
  function createGrid() {
    gridContainer.innerHTML = '';
    game.tiles.forEach((value, index) => {
      gridContainer.appendChild(createTile(value, index));
    });
    movesValue.textContent = game.moves;
  }

  // Affiche l'ecran "Solved!" et bloque le plateau
  function showWin() {
    game.isWon = true;
    clearInterval(game.timer);
    winMeta.textContent = `${game.moves} moves · ${formatTime(game.seconds)}`;
    winOverlay.hidden = false;
  }

  // Echange la tuile avec la case vide, si le coup est autorise
  function moveTile(index) {
    const emptyIndex = game.tiles.indexOf(0);
    if (game.isWon || !isAdjacent(index, emptyIndex)) {
      return;
    }

    [game.tiles[index], game.tiles[emptyIndex]] = [
      game.tiles[emptyIndex],
      game.tiles[index],
    ];
    game.moves++;

    // Verifier la victoire AVANT de redessiner, pour que plus aucune
    // tuile ne soit deplacable une fois la partie gagnee
    if (isWon()) {
      showWin();
    }
    createGrid();
  }

  // --- Glisser-deposer (ecouteurs poses une seule fois sur la grille) ---

  function handleDragStart(event) {
    const tile = event.target.closest('.grid-tile.is-draggable');
    if (!tile) {
      return;
    }
    draggedIndex = Number(tile.dataset.index);
    tile.classList.add('is-dragging');
    event.dataTransfer.effectAllowed = 'move';
  }

  function handleDragOver(event) {
    const target = event.target.closest('.grid-tile');
    // Seule la case vide accepte le depot
    if (draggedIndex !== null && target && target.textContent === '') {
      event.preventDefault();
      target.classList.add('is-drop-target');
    }
  }

  function handleDragLeave(event) {
    const target = event.target.closest('.grid-tile');
    target?.classList.remove('is-drop-target');
  }

  function handleDrop(event) {
    event.preventDefault();
    const target = event.target.closest('.grid-tile');
    if (draggedIndex !== null && target && target.textContent === '') {
      moveTile(draggedIndex);
    }
    // La grille vient d'etre redessinee : l'ancienne tuile n'existe plus,
    // donc "dragend" n'arrivera pas jusqu'a la grille. On remet a zero ici.
    draggedIndex = null;
  }

  // Appele meme si on lache la tuile en dehors de la grille
  function handleDragEnd() {
    draggedIndex = null;
    gridContainer
      .querySelectorAll('.is-dragging, .is-drop-target')
      .forEach((tile) => {
        tile.classList.remove('is-dragging', 'is-drop-target');
      });
  }

  // Nouvelle partie : remet tout a zero, melange et dessine
  function newGame() {
    game.tiles = [];
    for (let i = 1; i < SIZE * SIZE; i++) {
      game.tiles.push(i);
    }
    game.tiles.push(0);
    game.moves = 0;
    game.isWon = false;

    shuffle();
    winOverlay.hidden = true;
    createGrid();
    startTimer();
  }

  // Wait for the DOM to be fully loaded before running the main function
  document.addEventListener('DOMContentLoaded', () => {
    gridContainer = document.querySelector('#grid-container');
    movesValue = document.querySelector('.stat-moves .stat-value');
    timeValue = document.querySelector('.stat-time .stat-value');
    winOverlay = document.querySelector('.win');
    winMeta = document.querySelector('.win-meta');

    gridContainer.addEventListener('dragstart', handleDragStart);
    gridContainer.addEventListener('dragover', handleDragOver);
    gridContainer.addEventListener('dragleave', handleDragLeave);
    gridContainer.addEventListener('drop', handleDrop);
    gridContainer.addEventListener('dragend', handleDragEnd);

    document.querySelector('#btn-start').addEventListener('click', newGame);
    document.querySelector('.btn-win').addEventListener('click', newGame);

    newGame();
  });

  // Handle unmanaged errors
  window.onerror = (message, source, lineno, colno, error) => {
    console.error(message, source, lineno, colno, error);
    alert('An error occurred, please accept our apologies.');
  };
})();
