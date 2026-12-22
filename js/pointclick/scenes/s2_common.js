/* Saison 2 : outils communs aux scènes (Wabbajack, apparitions de Sheogorath, passage au chapitre suivant). */
import { zap, confetti } from '../engine/fx2.js';
import { CHAPTERS2 } from './index.js';
import { LIFE } from '../data/sheets_s2.js';

/* départ de l'arc : fx2 (zap) prend lui-même le bout du bâton brandi ; ici, une simple marque « tiré par le héros » */
export function tip(g) { return [g.hero.x, g.hero.y - 40]; }
/* centre d'un personnage ou d'un objet (dessin réel, élévation comprise) */
export function mid(g, e) { const r = g.bodyBox(e); return r ? [(r[0] + r[2]) / 2, (r[1] + r[3]) / 2] : [e.x, e.y - 20]; }

/* éclair du Wabbajack sur e ; sans e : sur le point visé du décor (g.tgAt), sinon sur l'objet tenu ; peak() au plus épais de la fumée */
export async function wabZap(g, e, peak, cols) { const at = e ? mid(g, e) : g.tgAt || [g.hero.x + (g.hero.dir === 'l' ? -30 : 30), g.hero.y - 46]; g.face(at[0]); await zap(g, ...at, { from: tip(g), peak, cols }); g.chk(); }

/* métamorphose passagère : le sprite change le temps des répliques, puis reprend sa forme dans un second éclair */
export async function wabSwap(g, e, spr, lines, back = 's12.wk.back', o = {}) {
  const old = e.spr, fl = e.flip, sc = e.scale;
  await wabZap(g, e, () => { e.spr = spr; if (o.flip !== undefined) e.flip = o.flip; if (o.scale !== undefined) e.scale = o.scale; });
  for (const [w, k] of lines) await g.say(w, k);
  await g.wait(400); await zap(g, ...mid(g, e), { peak: () => { e.spr = old; e.flip = fl; e.scale = sc; } }); g.chk();
  if (back) await g.say('hero', back);
}

/* Sheogorath surgit (éclair violet et doré, confettis), dit sa réplique ; s'en va en fumée si leave */
export async function sheoPops(g, key, leave = true) {
  const S = g.ent('sheo'), h = g.hero; if (!S) { await g.say('sheo', key); return; }
  [S.x, S.y] = g.freeSpot(S); S.flip = S.x > h.x;
  await zap(g, S.x, S.y - 45, { peak: () => { S.visible = true; confetti(g, S.x, S.y - 70); }, cols: ['#c77dff', '#ffd166', '#e9a2ff', '#ffffff'] }); g.chk();
  g.face(S.x); await g.say('sheo', key);
  if (leave) { await zap(g, S.x, S.y - 45, { peak: () => { S.visible = false; }, cols: ['#c77dff', '#ffd166', '#e9a2ff'] }); g.chk(); }
}

/* fin d'un chapitre : le prochain chapitre construit de la langue du jeu, sinon « À suivre » */
export function nextChapter(g, cur) {
  const i = CHAPTERS2.findIndex(c => c.id === cur), nx = CHAPTERS2.slice(i + 1).find(c => c.built && !c.extra && (!c.lang || c.lang === (g.lang === 'fr' ? 'fr' : 'en')));
  g.cinePos = null; setTimeout(() => (nx ? g.goScene(nx.id, { intro: true }) : g.end('s2end')), 0);
}
/* réveil dessiné DANS le décor (05/12, retour de Stéphan) : le décor passe à sa variante « héros endormi » (s2/<décor>_wake.webp, portion du décor
   régénérée avec le héros, recollée à bord fondu), le héros est caché, ses bulles partent de sa tête (o.x, o.y) ; renvoie la fonction qui le relève */
export async function wakeIn(g, o) {
  const sc = g.scene, h = g.hero, x0 = h.x, y0 = h.y, wb = sc.bg.replace(/\.webp$/, '_wake.webp');
  sc.bgNow = () => wb; const im = await g.img(g.bgPath(sc)); g.chk(); if (im) g.bg = im;
  /* o.down : { id: sprite } — ceux qui lui parlent baissent la tête vers lui pendant le réveil (vue et boucles chargées à la demande) */
  const back = Object.entries(o.down || {}).map(([id, spr]) => { const e = g.ent(id); if (!e) return null; const old = e.spr;
    Promise.resolve(g.img(g.sprPath(spr))).catch(() => {}); Object.values(LIFE[spr] || {}).forEach(b => g.loadLife(b)); e.spr = spr; return () => { e.spr = old; }; }).filter(Boolean);
  /* o.move : { id: [x, y] } — déplacé pendant le réveil (pour ne pas se tenir sur le héros couché), remis en place dans le fondu */
  Object.entries(o.move || {}).forEach(([id, [x, y]]) => { const e = g.ent(id); if (!e) return; const p0 = { x: e.x, y: e.y }; Object.assign(e, { x, y }); back.push(() => Object.assign(e, p0)); });
  Object.assign(h, { visible: false, x: o.x, y: o.y });
  return async () => {   /* il se lève pendant un court fondu au noir (le décor endormi et le décor vide ne se raccordent pas au pixel) */
    await g.fade(1, 300); back.forEach(f => f()); delete sc.bgNow; const b = await g.img(g.bgPath(sc)); g.chk(); if (b) g.bg = b; Object.assign(h, { visible: true, x: o.x0 ?? x0, y: o.y0 ?? y0 }); g.sfx('whoosh'); await g.fade(0, 300);
  };
}
