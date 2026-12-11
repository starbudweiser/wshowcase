/* Bonus, scène 2 : le lendemain, les visiteurs. Cinq choses à observer, dans l'ordre qu'on veut, puis Arnaud emmène sur la colline. */
import { dit, scene } from './cercle_commun.js';
const FAIT = ['pendule', 'rumeur', 'mouches', 'aveugle', 'yannParti'];

export default {
  id: 'cercle_jour', bg: 'bonus/cercle_jour.png', persp: [155, 0.55, 268, 1.0], music: 'market',
  walk: [[[97, 197], [217, 206], [233, 160], [260, 160], [277, 206], [390, 206], [412, 232], [314, 232], [300, 268], [187, 268], [174, 232], [98, 230]]],
  fg: [],
  start: { x: 244, y: 262, dir: 'r' },
  hot: [
    { id: 'cc_dessin', rect: [88, 95, 400, 150], at: [246, 168] }, { id: 'cc_etal', rect: [400, 152, 476, 228], at: [386, 216], dir: 'r' },
    { id: 'cc_tente', rect: [0, 165, 86, 236], at: [108, 222], dir: 'l' }, { id: 'cc_mouches', rect: [150, 176, 214, 200], at: [200, 210] },
    { id: 'cc_porcherie', rect: [322, 164, 366, 184], at: [330, 208] }
  ],
  ambient: [{ type: 'flock', n: 5, y0: 20, y1: 80, speed: 9, seed: 31 }, { type: 'dragon', mode: 'fly', kind: 'moss', y: 34, scale: 0.5 }],
  ents: [
    { id: 'yann', spr: 'yann', x: 247, y: 170, hot: true, at: [244, 188] },
    { id: 'farmer', spr: 'farmer', x: 106, y: 212, hot: true, at: [130, 222] },
    { id: 'sourciere', spr: 'sourciere', x: 140, y: 226, hot: true, at: [166, 232] },
    { id: 'interprete', spr: 'interprete', x: 190, y: 214, hot: true, at: [214, 222] },
    { id: 'pelerin', spr: 'pelerin', x: 308, y: 216, hot: true, at: [286, 224] },
    { id: 'colporteur', spr: 'colporteur', x: 368, y: 222, hot: true, at: [346, 228] },
    { id: 'enqueteur', spr: 'enqueteur', x: 282, y: 230, hot: true, at: [258, 238] },
    { id: 'arnaud', spr: 'arnaud', x: 214, y: 258, hot: true, at: [236, 262], dir: 'r' }
  ],

  async enter(g) { if (g.flag('yannParti')) this.yannAilleurs(g); },
  yannAilleurs(g) { const e = g.ent('yann'); if (e) { e.x = 110; e.y = 200; e.at = [134, 210]; } },
  tick() { },

  async intro(g) { await g.fade(0, 1000); await g.walkTo(246, 256); await dit(g, 'jour'); },

  async on(g, verb, id, item) {
    const F = k => g.flag(k);   /* pas de compteur sans fin : le vérificateur anti-blocage explore chaque état */
    if (id === 'cc_mouches') {
      if (item === 'cc_loupe') { if (F('mouches')) return false; await g.cut(async () => { await dit(g, 'mouches'); g.drop('cc_loupe'); g.give('cc_toile'); g.set('mouches'); }); return true; }
      if (verb === 'look' || verb === 'take') { if (F('mouches')) return false; await scene(g, 'mouches.sans'); return true; }
    }
    if (id === 'cc_porcherie' && verb === 'look') { g.set('vuCochon'); return false; }
    if (id === 'sourciere') {
      if (verb === 'talk') {
        if (!F('pendule')) { if (!F('sourc1')) { await g.cut(async () => { await dit(g, 'sourc1'); g.set('sourc1'); }); } else await g.cut(async () => { await dit(g, 'sourc.test'); g.set('pendule'); }); }
        else if (F('vuCochon') && !F('aveugle')) await g.cut(async () => { await dit(g, 'aveugle'); g.set('aveugle'); });
        else await scene(g, 'sourc.apres');
        return true;
      }
    }
    if (id === 'colporteur' && verb === 'talk') { if (!F('r1')) await g.cut(async () => { await dit(g, 'colp1'); g.set('r1'); }); else await scene(g, 'colp2'); return true; }
    if (id === 'pelerin' && verb === 'talk') {
      if (F('r1') && !F('r2')) await g.cut(async () => { await dit(g, 'peler.rumeur'); g.set('r2'); });
      else if (!F('vuPelerin')) await g.cut(async () => { await dit(g, 'peler1'); g.set('vuPelerin'); });
      else await scene(g, 'peler2');
      return true;
    }
    if (id === 'interprete' && verb === 'talk') {
      if (F('r2') && !F('rumeur')) await g.cut(async () => { await dit(g, 'interp.rumeur'); g.set('rumeur'); });
      else if (!F('vuInterp')) await g.cut(async () => { await dit(g, 'interp1'); g.set('vuInterp'); });
      else await scene(g, 'interp2');
      return true;
    }
    if (id === 'enqueteur' && verb === 'talk') {
      if (!F('enq1')) await g.cut(async () => { await dit(g, 'enq1'); g.set('enq1'); });
      else if (!F('loupe')) await g.cut(async () => { await dit(g, 'enq2'); g.give('cc_loupe'); g.set('loupe'); });
      else return false;
      return true;
    }
    if (id === 'yann' && verb === 'talk') {
      if (F('yannParti')) { await scene(g, 'yann.loin'); return true; }
      const k = (F('yannDit') || 0) + 1;
      if (k < 4) { await g.cut(async () => { await dit(g, 'yann' + k); g.set('yannDit', k); }); return true; }
      await g.cut(async () => { await dit(g, 'yann.part'); await g.walkEnt('yann', 150, 206, 46); this.yannAilleurs(g); g.set('yannParti'); }); return true;
    }
    if (id === 'arnaud' && verb === 'talk') {
      if (!FAIT.every(F)) { await scene(g, 'colline.non'); return true; }
      await g.cut(async () => { await dit(g, 'colline.go'); await g.fade(1, 1200); setTimeout(() => g.goScene('cercle_colline', { intro: true }), 0); }); return true;
    }
    return false;
  }
};
