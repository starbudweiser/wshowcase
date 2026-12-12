/* Bonus, scène 1 : le champ d'orge la nuit. Accord du fermier, planche à corde, ruban, piquet, tracé par le centre, signature. */
import { dit, scene } from './cercle_commun.js';
const CENTRE = [300, 240];
const POSABLES = ['cc_pot', 'cc_planche', 'cc_corde', 'cc_chocolatine', 'cc_sable'];

export default {
  id: 'cercle_nuit', bg: 'bonus/cercle_nuit.png', moon: [372, 43, 27], persp: [150, 0.5, 268, 1.0], music: 'meadow',
  walk: [[[106, 198], [112, 204], [160, 228], [205, 248], [290, 248], [372, 218], [462, 148], [476, 152], [432, 200], [396, 236], [372, 268], [18, 268], [18, 262], [104, 262], [106, 224]]],   /* le puits (8-76 x 168-228) et la pompe ne se montent plus : la bande de gauche passait sur la margelle */
  fg: [],
  start: { x: 190, y: 258, dir: 'r' },
  hot: [
    { id: 'cc_lune', rect: [345, 15, 400, 72] }, { id: 'cc_ferme', rect: [0, 55, 122, 142], at: [112, 204] },
    { id: 'cc_epouvantail', rect: [232, 106, 270, 148], at: [300, 236] }, { id: 'cc_puits', rect: [8, 168, 76, 228], at: [110, 222], dir: 'l' },
    { id: 'cc_champ', rect: [112, 150, 440, 218], at: [250, 244] }
  ],
  ambient: [
    { type: 'puffs', x: 60, y: 34, h: 26, wind: 5, n: 6 }, { type: 'puffs', x: 90, y: 24, h: 24, wind: 5, n: 5 }
  ],
  ents: [
    { id: 'farmer', spr: 'farmer', x: 121, y: 214, hot: true, at: [140, 232] },
    { id: 'arnaud', spr: 'arnaud', x: 252, y: 253, hot: true, at: [224, 255], dir: 'l' },
    { id: 'guard', spr: 'guard', x: 374, y: 228, hot: true, at: [346, 240] },
    { id: 'cc_pot', spr: 'cc_pot_d', x: 30.0, y: 258, z: -42, scale: 1, noShadow: true, hit: [12, 216, 48, 258], hot: true, at: [46,  262] },
    { id: 'cc_corde', spr: 'cc_corde_d', x: 128.0, y: 262, z: -38, scale: 1, noShadow: true, hit: [101, 224, 155, 262], hot: true, at: [150,  264] },
    { id: 'cc_sable', spr: 'cc_sable_d', x: 68.0, y: 260, z: -50, scale: 1, noShadow: true, hit: [40, 210, 96, 260], hot: true, at: [82,  264] },
    { id: 'cc_planche', spr: 'cc_planche_d', x: 390.0, y: 258, z: -32, scale: 1, noShadow: true, hit: [334, 226, 446, 258], hot: true, at: [372,  262] },
    { id: 'cc_chocolatine', spr: 'cc_chocolatine_d', x: 447.0, y: 258, z: -29, scale: 1, noShadow: true, hit: [428, 229, 466, 258], hot: true, at: [424,  262] }
  ],

  async enter(g) {
    const F = k => g.flag(k);
    g.ents = g.ents.filter(e => !(POSABLES.includes(e.id) && F('pris_' + e.id)));
    if (F('piquet')) this.plante(g);
  },
  plante(g) { const e = g.ent('guard'); if (e) { e.x = CENTRE[0]; e.y = CENTRE[1] - 4; e.at = [CENTRE[0] - 30, CENTRE[1] + 6]; } },
  tick() { },

  async intro(g) { await g.fade(0, 1200); await g.walkTo(214, 256); await dit(g, 'ouvre'); },

  async ramasse(g, id) {
    const e = g.ent(id); if (!e) return;
    g.sfx('pop'); g.ents = g.ents.filter(x => x !== e); g.set('pris_' + id);
    g.give(id);
    if (g.has('cc_planche') && g.has('cc_corde')) { g.drop('cc_planche'); g.drop('cc_corde'); g.give('cc_traceur'); await dit(g, 'traceur'); }
    else if (id === 'cc_planche') await dit(g, 'planche');
  },

  async on(g, verb, id, item) {
    const F = k => g.flag(k);
    if (POSABLES.includes(id) && (verb === 'take' || (verb === 'use' && !item))) { await g.cut(() => this.ramasse(g, id)); return true; }
    if (id === 'cc_epouvantail' && (verb === 'take' || verb === 'use') && !item) {
      if (F('ruban') || g.has('cc_plan')) return false;
      await g.cut(async () => { g.sfx('pop'); g.give('cc_plan'); }); return true;
    }
    if (id === 'arnaud') {
      if (verb === 'talk') { await scene(g, g.count('parleArnaud') % 2 ? 'arnaud1' : 'arnaud2'); return true; }
      if (verb === 'use' && item === 'cc_plan') { await g.cut(async () => { await dit(g, 'plan'); g.give('cc_ruban'); g.set('ruban'); }); return true; }
    }
    if (id === 'farmer') {
      if (verb === 'use' && item === 'cc_pot') { await g.cut(async () => { await dit(g, 'fermier.oui'); g.drop('cc_pot'); g.set('accord'); }); return true; }
      if (verb === 'talk') { await scene(g, F('accord') ? 'fermier.apres' : 'fermier.non'); return true; }
    }
    if (id === 'guard') {
      if (verb === 'use' && item === 'cc_chocolatine') {
        await g.cut(async () => { await dit(g, 'garde.oui'); g.drop('cc_chocolatine'); g.set('piquet'); await g.walkEnt('guard', CENTRE[0], CENTRE[1] - 4, 34); this.plante(g); }); return true;
      }
      if (verb === 'talk' && !F('piquet')) { await scene(g, 'garde.non'); return true; }
      if (verb === 'use' && item === 'cc_traceur' && F('piquet')) {   /* tracer en partant du centre : c'est la bonne façon */
        if (!F('accord')) { await scene(g, 'champ.accord'); return true; }
        if (!g.has('cc_ruban')) { await scene(g, 'champ.non'); return true; }
        if (F('trace')) return false;
        await g.cut(async () => { await g.fade(1, 700); g.sfx('whoosh'); await g.wait(900); g.sfx('whoosh'); await g.wait(900); await g.fade(0, 700); g.set('trace'); await dit(g, 'trace.ok'); }); return true;
      }
    }
    if (id === 'cc_champ') {
      if (item === 'cc_sable') {
        if (!F('trace')) { await scene(g, 'champ.non'); return true; }
        await g.cut(async () => { await dit(g, 'signe'); g.drop('cc_sable'); g.set('signe'); await g.fade(1, 1200); setTimeout(() => g.goScene('cercle_jour', { intro: true }), 0); }); return true;
      }
      if (item === 'cc_traceur') {
        if (!F('accord')) await scene(g, 'champ.accord');
        else if (!F('piquet') || !g.has('cc_ruban')) await scene(g, 'champ.non');
        else if (!F('trace')) await scene(g, 'trace.faux');
        else return false;
        return true;
      }
    }
    return false;
  }
};
