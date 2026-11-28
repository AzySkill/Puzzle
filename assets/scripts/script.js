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
  
  // Wait for the DOM to be fully loaded before running the main function
  document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM fully loaded and parsed. Todo: the rest.');
  });

  // Handle unmanaged errors
  window.onerror = (message, source, lineno, colno, error) => {
    console.error(message, source, lineno, colno, error);
    alert('An error occurred, please accept our apologies.');
  };
})();
