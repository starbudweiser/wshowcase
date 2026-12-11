/* Bonus, scène 3 : la révélation sur la colline. La planche, le plan, puis le sable ; et une poule dans le champ. */
import { dit, scene } from './cercle_commun.js';
const ORDRE = ['cc_traceur', 'cc_plan', 'cc_sable'], CLE = { cc_traceur: 'traceur', cc_plan: 'plan', cc_sable: 'sable' };

export default {
  id: 'cercle_colline', bg: 'bonus/cercle_colline.png', persp: [185, 0.62, 268, 1.0], music: 'party',
  walk: [[[150, 268], [176, 222], [192, 200], [232, 188], [250, 198], [300, 222], [344, 246], [352, 268]]],
  fg: [],
  start: { x: 220, y: 260, dir: 'l' },
  hot: [
    { id: 'cc_estrade', rect: [66, 150, 180, 220], at: [190, 224], dir: 'l' }, { id: 'cc_vue', rect: [90, 95, 400, 160] },
    { id: 'cc_village', rect: [370, 148, 478, 232] }
  ],
  ambient: [{ type: 'flock', n: 3, y0: 30, y1: 60, speed: 7, seed: 5 }],
  ents: [
    { id: 'arnaud', spr: 'arnaud', x: 194, y: 210, hot: true, at: [216, 222], dir: 'r' },
    { id: 'yann', spr: 'yann', x: 250, y: 208, hot: true, at: [236, 226] },
    { id: 'interprete', spr: 'interprete', x: 296, y: 222, hot: true, at: [268, 230], dir: 'l' },
    { id: 'sourciere', spr: 'sourciere', x: 322, y: 242, hot: true, at: [298, 246], dir: 'l' },
    { id: 'pelerin', spr: 'pelerin', x: 158, y: 262, hot: true, at: [186, 262], dir: 'r' },
    { id: 'enqueteur', spr: 'enqueteur', x: 272, y: 264, hot: true, at: [248, 264], dir: 'l' },
    { id: 'farmer', spr: 'farmer', x: 360, y: 264, hot: true, at: [330, 262], dir: 'l' }
  ],

  async enter(g) {
    /* partie reprise ou choisie directement : le héros a forcément ses trois preuves */
    for (const i of ORDRE) if (!g.has(i) && !g.flag('prouve_' + i)) g.give(i);
  },
  tick() { },

  async intro(g) { await g.fade(0, 1200); await g.walkTo(214, 252); await dit(g, 'colline'); },

  async on(g, verb, id, item) {
    if (id !== 'cc_estrade' || !ORDRE.includes(item)) return false;
    const attendu = ORDRE.find(i => !g.flag('prouve_' + i));
    if (item !== attendu) { await scene(g, 'prouve.ordre'); return true; }
    await g.cut(async () => {
      g.sfx('pop'); g.drop(item); g.set('prouve_' + item); await dit(g, 'prouve.' + CLE[item]);
      if (item === 'cc_sable') {
        await dit(g, 'final');
        const poule = await g.img('assets/pointclick/bonus/poule.png');   /* le second dessin apparaît dans le champ */
        await g.fade(1, 500); if (poule) g.bg = g.casseCompose(g.bg, { x: 4, y: 136 }, poule); g.sfx('whoosh'); await g.fade(0, 900);
        await dit(g, 'poule'); g.set('fini'); await g.end('cc.end');
      }
    });
    return true;
  }
};
