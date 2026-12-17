/* Lancement autonome du jeu (index.html de ce dépôt), sans le faux Mac du site.
   Sur le site, c'est boot.js qui ouvre le jeu dans une fenêtre. */
import { Game } from './engine/game.js';

const root = document.getElementById('jeu');
const game = new Game(root);
window.pcGame = game;
game.init();
addEventListener('keydown', e => { if (!e.metaKey && !e.ctrlKey && !e.altKey) game.key(e); });
