/* « 19 H » (2/3) : la salle des genoux. Douze gardes, la même flèche ; le treizième, au fond, a pris la sienne dans l'autre genou. Il faut
   signer son plâtre (marqueur) pour qu'il rende le dossier, puis, trop chargé pour le brancard, lui confier les meules : elles ne
   quittent jamais l'inventaire, seul h_lent raconte le prêt. Le départ en brancard est le point de non-retour (h_file et h_lent). */
import { zap, twinkle } from '../engine/fx2.js';
import { wabZap, mid } from './s2_common.js';
import { tr } from './s2_19h_common.js';

/* les douze lits, du plus proche au plus loin : x, pieds du lit (y), échelle ; trois visages de gardes, alternés */
const BEDS = [[118.0, 219, 0.58], [147.8, 211, 0.55], [176.6, 204, 0.52], [203.6, 198, 0.492], [229.6, 192, 0.465], [253.8, 186, 0.44], [276.1, 181, 0.416], [297.5, 176, 0.394], [318.0, 171.5, 0.373], [336.6, 167, 0.353], [354.2, 163, 0.334], [371.0, 159.5, 0.317]];
const FACE = i => 's2:p_gbed19h_' + 'abc'[(i * 5 + 1) % 3];
const bedEnt = ([x, y, s], i) => ({ id: 'bed19h' + i, spr: FACE(i), x, y, scale: s, noShadow: true, solid: false, noHot: true, ph: i * 1.37 });

export default {
  id: 's2_19hb', hd: true, bg: 's2/d_19hb_empty.webp', music: 's2_19h_hopital', amb: ['house', 0.15], steps: 'stone',
  persp: [150, 0.46, 268, 0.88], walkK: 1.9, blockR: [16, 6],
  light: { tint: '#9ad8e8', k: 0.12, lamps: [{ x: 108, y: 76, r: 90, col: '#ffcf80', k: 0.45 }, { x: 218, y: 80, r: 80, col: '#ffcf80', k: 0.4 }, { x: 293, y: 82, r: 70, col: '#ffcf80', k: 0.35 }] },
  walk: [[[4, 268], [4, 184], [70, 176], [84, 196], [92, 226], [146, 226], [200, 214], [262, 200], [330, 186], [400, 172], [440, 160], [474, 158], [476, 268]]],
  start: { x: 40, y: 232, dir: 'r' },
  fx: { lights: [[108, 76, 20], [218, 80, 18], [293, 82, 15], [346, 84, 12], [397, 86, 10]].map(([x, y, r]) => ({ x, y, r, col: '#ffcf80', a: 0.5, fl: 0.06 })) },
  hot: [
    { id: 'guards19h', rect: [84, 110, 428, 176], at: [240, 218], dir: 'b' }, { id: 'door19hb', rect: [0, 36, 78, 172], at: [48, 188], dir: 'b' }
  ],
  preload: ['s2:i_sweetroll', 's2:p_lit19h'],
  ents: [
    ...BEDS.map(bedEnt),
    { id: 'hguard13', spr: 's2:h_guard', x: 404, y: 178, hot: true, at: [372, 200], flip: true, name: 'n.hguard13' },
    { id: 'hporter', spr: 's2:h_porter', x: 454, y: 252, kz: 1.0, hot: true, at: [404, 258], name: 'n.hporter' },
    { id: 'stretcher19h', spr: 's2:p_stretcher19h', x: 262, y: 258, kz: 0.86, hot: true, at: [200, 264], block: [56, 8], name: 'n.stretcher19h' }
  ],

  async enter(g, how) {
    g.cinePos = { ...(g.cinePos || {}), hguards: [230, 108], hprof: [300, 14] };
    if (g.flag('h_lent')) this.empty(g);
    if (how.intro) g.fx.fade = { from: 1, to: 1, t0: g.now, ms: 0.01, a: 1 };
  },
  empty(g) { BEDS.forEach((b, i) => { g.ent('bed19h' + i).spr = 's2:p_lit19h'; }); g.hot = g.hot.filter(h => h.id !== 'guards19h'); },
  async intro(g) {
    await g.fade(0, 500);
    if (!g.flag('h_ward')) { g.set('h_ward'); await g.say('narr', 'c19h.ward.1'); await g.say('hguards', 'c19h.ward.2'); await g.say('hero', 'c19h.ward.3'); }
  },

  async on(g, verb, id, item) {
    const F = k => g.flag(k);
    if (verb === 'use' && (item === 'wabbajack' || (id === 'wabbajack' && item))) { await g.cut(() => this.wab(g, item === 'wabbajack' ? id : item)); return true; }
    switch (id) {
      case 'guards19h':
        if (verb === 'look') { await g.say('hero', 'c19h.look.guards'); return true; }
        if (verb === 'talk') { await g.say('hguards', 'c19h.ward.2'); await g.say('hero', 'c19h.ward.3'); return true; }
        break;
      case 'hguard13':
        if (verb === 'look') { await g.say('hero', 'c19h.look.guard13'); return true; }
        if (verb === 'use' && item === 'marker19h') { await g.cut(() => this.sign(g)); return true; }
        if (verb === 'talk' || (verb === 'use' && !item)) { await g.cut(() => this.guard(g)); return true; }
        break;
      case 'hporter':
        if (verb === 'look') { await g.say('hero', 'c19h.look.porter'); return true; }
        if (verb === 'talk') { await g.cut(() => this.go(g)); return true; }
        break;
      case 'stretcher19h':
        if (verb === 'look') { await g.say('hero', 'c19h.look.stretcher'); return true; }
        if (verb === 'use' || verb === 'walk') { if (verb === 'walk' && !F('h_lent')) return false; await g.cut(() => this.go(g)); return true; }
        break;
      case 'file19h': if (verb === 'look') { await g.say('hero', 'c19h.file.1'); await g.say('hero', 'c19h.file.2'); return true; } break;
      case 'marker19h': if (verb === 'look') { await g.say('hero', 'c19h.look.marker'); return true; } break;
      case 'door19hb':
        if (verb === 'look') { await g.say('hero', 'look.door19hb'); return true; }
        if (verb === 'use' || verb === 'walk') { await g.fade(1, 500); setTimeout(() => g.goScene('s2_19h', { intro: true }), 0); return true; }
        break;
    }
    return false;
  },

  /* le treizième garde : méfiant avant la sonnerie ; puis l'autre genou ; puis, après h_heavy, les meules */
  async guard(g) {
    const F = k => g.flag(k);
    if (F('h_heavy') && !F('h_lent')) { await this.lend(g); return; }
    if (F('h_lent')) { await g.say('hguard13', 'c19h.lend.5'); return; }
    if (F('h_file')) { await g.say('hero', 'c19h.file.2'); return; }
    if (!F('h_eyes')) { g.set('h_eyes'); await g.say('hguard13', 'c19h.g13.eyes.1'); await g.say('hero', 'c19h.g13.eyes.2'); }
    if (!F('h_ring')) { await g.say('hguard13', 'c19h.g13.early'); return; }
    await g.say('hguard13', 'c19h.g13.1'); await g.say('hguards', 'c19h.g13.2'); await g.say('hguard13', 'c19h.g13.3'); await g.say('hero', 'c19h.g13.4'); g.set('h_guard13'); await g.say('hguard13', 'c19h.g13.5');
  },
  /* « genou comme les autres » : il rend le dossier */
  async sign(g) {
    if (g.flag('h_file')) { await g.say('hero', 'c19h.file.2'); return; }
    if (!g.flag('h_guard13')) { await this.guard(g); return; }
    const E = g.ent('hguard13'); await g.say('hero', 'c19h.sign.1'); twinkle(g, E.x, E.y - 30, '#ffffff'); await g.say('hguards', 'c19h.sign.2'); await g.say('hguard13', 'c19h.sign.3');
    g.give('file19h'); g.set('h_file'); await g.say('hero', 'c19h.file.1'); await g.say('hero', 'c19h.file.2');
  },
  /* le brancard : pas sans dossier ; surchargé tant que les meules sont sur lui ; puis la course */
  async go(g) {
    const F = k => g.flag(k);
    if (!F('h_file')) { await g.say('hporter', 'c19h.gur.nofile'); await g.say('hero', 'c19h.gur.nofile.h'); return; }
    if (!F('h_lent')) {
      if (!F('h_heavy')) { for (const [w, k] of [['hero', 1], ['hporter', 2], ['hporter', 3], ['hero', 4], ['hporter', 5]]) await g.say(w, 'c19h.gur.' + k); await tr(g, 'c19h.gur.tr'); g.set('h_heavy'); } else await g.say('hporter', 'c19h.gur.2');
      await g.say('hero', 'c19h.gur.6'); return;
    }
    g.set('h_ride'); await g.say('hporter', 'c19h.ride.1'); g.sfx('whoosh'); await g.fade(1, 700); setTimeout(() => g.goScene('s2_19hc', { intro: true }), 0);
  },
  /* les meules confiées : goûtées, les plâtres tombent, les lits se vident */
  async lend(g) {
    await g.say('hero', 'c19h.lend.1'); await g.say('hguard13', 'c19h.lend.2'); await g.say('hguards', 'c19h.lend.3');
    await g.fade(1, 600); this.empty(g); g.set('h_lent'); await g.fade(0, 600);
    for (const [x, y, k] of BEDS) twinkle(g, x, y - 90 * k, '#ffe9a8');
    await g.say('narr', 'c19h.lend.4'); await g.say('hguard13', 'c19h.lend.5'); await g.say('hprof', 'c19h.lend.6'); await tr(g, 'c19h.lend.tr'); await g.say('hguard13', 'c19h.lend.7');
  },

  async wab(g, id) {
    const e = g.ent(id);
    if (id === 'hero') { await g.say('hero', 'wab.self'); return; }
    switch (id) {
      case 'guards19h': {   /* douze brioches, le temps d'une réplique */
        if (g.flag('h_lent')) break; const had = this.rolls; if (had) break;
        g.face(240); await zap(g, 240, 130, { peak: () => {}, cols: ['#ffd6ea', '#ffffff'] }); BEDS.forEach(([x, y, k], i) => { const b = g.ent('bed19h' + i); b.old = b.spr; b.spr = 's2:p_lit19h'; }); this.rolls = BEDS.map(([x, y, k], i) => { const r = { id: 'roll' + i, spr: 's2:i_sweetroll', x, y: y + 0.5, bob: 78 * k, scale: 0.62 * k, noShadow: true, noHot: true, visible: true }; g.ents.push(r); return r; });
        await g.say('hero', 'c19h.wk.guards'); await zap(g, 240, 130, { peak: () => { g.ents = g.ents.filter(x => !this.rolls.includes(x)); this.rolls = null; BEDS.forEach((b, i) => { const e = g.ent('bed19h' + i); e.spr = e.old; }); } }); g.chk(); return;
      }
      case 'hporter': {
        const k = e.kz; await wabZap(g, e, () => { e.kz = 0.3; }); await g.say('hero', 'c19h.wk.porter.1');
        await zap(g, ...mid(g, e), { peak: () => { e.kz = k; } }); g.chk(); await g.say('hporter', 'c19h.wk.porter.2'); return;
      }
    }
    await wabZap(g, e, null); await g.say('hero', 'wab.none');
  }
};
