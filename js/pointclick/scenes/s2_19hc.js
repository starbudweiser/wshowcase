/* « 19 H » (3/3) : le couloir et le bloc. Le brancard débouche, un géant est passé par le plafond ; le Professeur refuse de signer
   (il plâtre le dossier, puis le recasse). Wabbajack : un poulet, que l'équipe ne remarque pas ; il signe d'une patte. La meule est en
   plâtre et n'entre pas dans l'inventaire. Fin : retour à l'écran titre. Coordonnées logiques 480 × 270 (décor 960 × 540). */
import { zap, twinkle, hit, splinters } from '../engine/fx2.js';
import { wabZap, sheoPops, mid } from './s2_common.js';
import { tr, setBg } from './s2_19h_common.js';

const PODIUM = [[282, 132], [320, 132], [352, 150], [347, 206], [346, 212], [318, 219], [282, 210], [286, 202]];

export default {
  id: 's2_19hc', hd: true, bg: 's2/d_19hc.webp', music: 's2_19h_hopital', amb: ['house', 0.2], steps: 'stone',
  persp: [150, 0.42, 268, 0.88], walkK: 1.9, blockR: [16, 6],
  light: { tint: '#ffe8c8', k: 0.05 },
  walk: [[[8, 268], [40, 178], [48, 148], [92, 148], [150, 176], [218, 208], [246, 214], [320, 228], [390, 244], [430, 262], [430, 268]]],
  fg: [{ y: 219, polys: [PODIUM] }],
  start: { x: 136, y: 240, dir: 'r' },
  hot: [{ id: 'hole19h', rect: [46, 0, 202, 66], at: [120, 220], dir: 'b' }],
  preload: ['s2:p_profchicken19h', 's2:p_plaster19h'],
  ents: [
    { id: 'wheel19h', spr: 's2:p_plaster19h', x: 410, y: 180, bob: 34, scale: 0.3, noShadow: true, hot: true, solid: false, at: [448, 262], name: 'n.wheel19h' },
    { id: 'hprof', spr: 's2:h_prof', x: 348, y: 228, kz: 0.96, hot: true, at: [292, 250], flip: true, name: 'n.hprof' },
    { id: 'hnurse', spr: 's2:h_nurse', x: 240, y: 236, kz: 0.94, hot: true, at: [206, 246], name: 'n.hnurse' },
    { id: 'hporter', spr: 's2:h_porter', x: 66, y: 228, kz: 1.06, hot: true, at: [100, 246], name: 'n.hporter' },
    { id: 'sheo', spr: 's2:sheo', x: 300, y: 240, hot: false, visible: false, aura: { col: '#c77dff', r: 0.6, a: 0.35, wisps: 3 } }
  ],

  bgNow: g => (g.flag('h_hole') ? 's2/d_19hc_hole.webp' : null),
  async enter(g, how) {
    g.cinePos = null;
    if (g.flag('h_chicken')) this.chicken(g);
    if (g.flag('h_hole')) await setBg(g, 's2/d_19hc_hole.webp');
    if (how.intro) g.fx.fade = { from: 1, to: 1, t0: g.now, ms: 0.01, a: 1 };
  },
  chicken(g) { Object.assign(g.ent('hprof'), { spr: 's2:p_profchicken19h', kz: 0.62 }); },
  async intro(g) {
    await g.fade(0, 400);
    if (g.flag('h_hole')) return;
    await g.say('hero', 'c19h.ride.2'); g.shake(900, 6); g.sfx('clang'); hit(g, 120, 40, '#cfc0a0'); splinters(g, 120, 50); await setBg(g, 's2/d_19hc_hole.webp'); g.set('h_hole');
    await g.say('hporter', 'c19h.ride.3'); await g.say('hnurse', 'c19h.ride.4'); await g.say('hporter', 'c19h.ride.5'); await g.say('hnurse', 'c19h.ride.6'); await tr(g, 'c19h.ride.tr');
    await g.say('hprof', 'c19h.op.1'); await g.say('hero', 'c19h.op.2');
  },

  async on(g, verb, id, item) {
    const F = k => g.flag(k), e = g.ent(id);
    if (verb === 'use' && (item === 'wabbajack' || (id === 'wabbajack' && item))) { await g.cut(() => this.wab(g, item === 'wabbajack' ? id : item)); return true; }
    switch (id) {
      case 'hprof':
        if (verb === 'look') { await g.say('hero', F('h_chicken') ? 'c19h.wab.4' : 'c19h.look.prof'); return true; }
        if (verb === 'use' && item === 'file19h') { await g.cut(() => (F('h_chicken') ? this.sign(g) : this.refuse(g))); return true; }
        if (verb === 'talk') {
          if (F('h_chicken')) { await g.say('hprof', 'c19h.sign2.2'); return true; }
          if (!F('h_knee')) { g.set('h_knee'); await g.say('hprof', 'c19h.op.3'); await g.say('hero', 'c19h.op.4'); await g.say('hprof', 'c19h.op.5'); await tr(g, 'c19h.op.tr'); return true; }
          await g.say('hero', 'c19h.op.heal.1'); await g.say('hprof', 'c19h.op.heal.2'); await tr(g, 'c19h.op.heal.tr'); return true;
        }
        break;
      case 'wheel19h':
        if (verb === 'look') { await g.say('hero', 'c19h.look.wheel'); return true; }
        if (verb === 'take' || (verb === 'use' && !item)) { if (!F('h_signed')) { await g.say('hero', 's19h.wheel.wait'); return true; } await g.cut(() => this.end(g)); return true; }
        break;
      case 'hnurse':
        if (verb === 'look') { await g.say('hero', 'c19h.look.nurse'); return true; }
        if (verb === 'talk') { await g.say('hnurse', F('h_chicken') ? 'c19h.wab.2' : 'c19h.ring.4'); return true; }
        if (verb === 'use' && item === 'potion19') { await g.say('hero', 'c19h.potion.1'); await g.say('hnurse', 'c19h.potion.2'); await tr(g, 'c19h.potion.tr'); return true; }
        break;
      case 'hporter':
        if (verb === 'look') { await g.say('hero', 'c19h.look.porter'); return true; }
        if (verb === 'talk') { await g.say('hporter', F('h_chicken') ? 'c19h.wab.3' : 'c19h.ride.3'); return true; }
        break;
      case 'hole19h': if (verb === 'look') { await g.say('hero', 'look.hole19h'); return true; } break;
      case 'file19h': if (verb === 'look') { await g.say('hero', 'c19h.file.1'); return true; } break;
      case 'marker19h': if (verb === 'look') { await g.say('hero', 'c19h.look.marker'); return true; } break;
    }
    return false;
  },

  /* sans Wabbajack : il plâtre le dossier, puis le recasse ; on peut recommencer */
  async refuse(g) {
    const P = g.ent('hprof'); await g.say('hprof', 'c19h.op.refuse.1'); twinkle(g, P.x, P.y - 50, '#ffffff'); g.sfx('pop'); await g.say('hero', 'c19h.op.refuse.2'); await g.say('hero', 'c19h.op.refuse.3');
  },
  /* la signature d'une patte */
  async sign(g) {
    const P = g.ent('hprof'); await g.say('hero', 'c19h.sign2.1'); twinkle(g, P.x, P.y - 12, '#ffd166'); await g.say('hprof', 'c19h.sign2.2'); await g.say('hnurse', 'c19h.sign2.3');
    g.drop('file19h'); g.set('h_signed'); await g.say('hero', 'c19h.sign2.4');
  },
  /* la meule en plâtre ; le Professeur reprend forme, Sheogorath surgit : fin de l'épisode */
  async end(g) {
    const P = g.ent('hprof'), W = g.ent('wheel19h'); W.visible = false; g.sfx('pop'); await g.say('hero', 'c19h.end.1');
    await zap(g, ...mid(g, P), { peak: () => { Object.assign(P, { spr: 's2:h_prof', kz: 0.96 }); } }); g.chk(); await g.say('hprof', 'c19h.end.2');
    await sheoPops(g, 'c19h.end.3', false); await g.say('hero', 'c19h.end.4'); await g.say('sheo', 'c19h.end.5');
    if (g.lang === 'fr') await g.say('narr', 'c19h.end.6'); else { await g.say('narr', 'c19h.end.tr'); await g.say('hero', 'c19h.end.7'); }
    g.hero.forceSpr = null; g.cinePos = null; g.end('s2h');
  },

  async wab(g, id) {
    const e = g.ent(id);
    if (id === 'hero') { await g.say('hero', 'wab.self'); return; }
    switch (id) {
      case 'hprof': {   /* un poulet : personne ne remarque, la visite est meilleure */
        if (g.flag('h_chicken')) break;
        await wabZap(g, e, () => this.chicken(g), ['#ffd6ea', '#ffffff', '#ffd166']); g.set('h_chicken');
        await g.say('hprof', 'c19h.wab.1'); await tr(g, 'c19h.wab.tr'); await g.say('hnurse', 'c19h.wab.2'); await g.say('hporter', 'c19h.wab.3'); await g.say('hero', 'c19h.wab.4'); return;
      }
      case 'hnurse': {
        await wabZap(g, e, () => { e.float = 34; }, ['#9cf0ff', '#ffffff', '#c77dff']); await g.say('hero', 'c19h.wk.nurse.1');
        await zap(g, ...mid(g, e), { peak: () => { e.float = 0; } }); g.chk(); await g.say('hnurse', 'c19h.wk.nurse.2'); return;
      }
      case 'hporter': {
        const k = e.kz; await wabZap(g, e, () => { e.kz = 0.3; }); await g.say('hero', 'c19h.wk.porter.1');
        await zap(g, ...mid(g, e), { peak: () => { e.kz = k; } }); g.chk(); await g.say('hporter', 'c19h.wk.porter.2'); return;
      }
    }
    await wabZap(g, e, null); await g.say('hero', 'wab.none');
  }
};
