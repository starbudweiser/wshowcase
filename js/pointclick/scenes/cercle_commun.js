/* Bonus « Le Cercle de Rivebois » : jouer un échange écrit (textes dev/tools/saison1/cercle_textes.py). */
import { DIAL } from '../data/cercle.js';
export async function dit(g, k) { for (let i = 0; i < DIAL[k].length; i++) await g.say(DIAL[k][i], `cc.${k}.${i}`); }
export const scene = (g, k) => g.cut(() => dit(g, k));
