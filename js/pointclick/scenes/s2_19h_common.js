/* Saison 2, bonus « 19 H » : outils des trois salles. Les soignants parlent français dans les deux versions ; en anglais seulement, le
   narrateur traduit de travers juste après (clés .tr). */
export const tr = (g, key) => (g.lang === 'fr' ? null : g.say('narr', key));
/* décor de rechange (vitres brisées, lits vides, trou au plafond) : image entière, années 90 comprises */
export async function setBg(g, bg) { const im = await g.img(g.bgPath({ hd: true, bg })); if (im) g.bg = im; }
