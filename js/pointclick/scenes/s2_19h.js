/* Saison 2, bonus du chapitre 19 : « 19 H » (1/3). L'accueil d'un hôpital où les dossiers ont été inversés : le standardiste a vendu
   celui du héros à un garde et ne dira lequel que contre une sonnerie qui tue (le Cri). Marqueur sur le comptoir. Sortie vers la
   salle des genoux, libre dans les deux sens. Coordonnées logiques 480 × 270 (décor 960 × 540). */
import { zap, twinkle, hit, shout } from '../engine/fx2.js';
import { wabZap, mid, wakeIn } from './s2_common.js';
import { tr, setBg } from './s2_19h_common.js';

const COUNTER = [[310, 132], [336, 127], [480, 151], [480, 270], [467, 270], [326, 211], [315, 210]];
const MIC = [[332, 133], [335, 98], [345, 83], [360, 85], [358, 100], [345, 112], [348, 128], [362, 130], [362, 135]];
const STAMP = [[422, 144], [422, 118], [446, 118], [446, 146]], POT = [[454, 153], [454, 108], [480, 108], [480, 153]];

export default {
  id: 's2_19h', hd: true, bg: 's2/d_19ha.webp', music: 's2_19h_hopital', amb: ['house', 0.2], steps: 'stone',
  persp: [186, 0.56, 268, 0.86], walkK: 1.9, blockR: [16, 6],
  light: { tint: '#ffe8c8', k: 0.05 },
  walk: [[[4, 268], [4, 200], [26, 192], [150, 190], [308, 178], [308, 214], [326, 222], [430, 268]]],
  fg: [{ y: 266, polys: [COUNTER, MIC, STAMP, POT] }],
  start: { x: 88, y: 240, dir: 'r' },
  hot: [
    { id: 'door19h', rect: [26, 26, 152, 186], at: [90, 198], dir: 'b' }, { id: 'switch19h', rect: [374, 56, 474, 124], at: [306, 218], dir: 'r' },
    { id: 'ladle19h', rect: [420, 116, 448, 148], at: [314, 226], dir: 'r' }, { id: 'window19h', rect: [218, 8, 348, 118], at: [250, 190], dir: 'b' }
  ],
  preload: ['s2:h_nurse_d', 's2:h_porter_d', 's2:p_magpie19h', 's2:i_marker19h'],
  ents: [
    { id: 'hnurse', spr: 's2:h_nurse', x: 178, y: 214, kz: 0.94, hot: true, at: [140, 232], name: 'n.hnurse' },
    { id: 'hporter', spr: 's2:h_porter', x: 242, y: 220, kz: 1.06, hot: true, at: [298, 240], flip: true, name: 'n.hporter' },
    { id: 'hdesk', spr: 's2:h_desk', x: 392, y: 226, bob: 18, kz: 0.9, hot: true, at: [306, 226], noShadow: true, solid: false, name: 'n.hdesk' },
    { id: 'marker19h', spr: 's2:i_marker19h', x: 376, y: 268, bob: 126, scale: 0.22, noShadow: true, hot: true, solid: false, at: [320, 230], name: 'n.marker19h' }
  ],

  bgNow: g => (g.flag('h_ring') ? 's2/d_19ha_broken.webp' : null),
  async enter(g, how) {
    if (g.has('marker19h')) g.ent('marker19h').visible = false;
    if (g.flag('h_ring')) await setBg(g, 's2/d_19ha_broken.webp');
    if (how.intro && g.flag('h_start')) return;
    if (how.intro) g.fx.fade = { from: 1, to: 1, t0: g.now, ms: 0.01, a: 1 };
  },
  async intro(g) {
    if (g.flag('h_start')) { await g.fade(0, 500); return; }
    g.set('h_start'); g.hero.front = true;
    const up = await wakeIn(g, { x: 210, y: 246, down: { hnurse: 's2:h_nurse_d', hporter: 's2:h_porter_d' } }); g.cinePos = { hero: [210, 154] };   /* 06/12 : endormi, dessiné dans le décor */
    await g.card('assets/pointclick/s2/cards/r_19h.webp', g.T('ch.s2_19h'));
    await g.say('hnurse', 'c19h.wake.1'); await g.say('hporter', 'c19h.wake.2'); await tr(g, 'c19h.wake.tr');
    await g.say('hero', 'c19h.wake.3'); await g.say('hnurse', 'c19h.wake.4'); g.cinePos = null; await up(); await g.say('narr', 'c19h.wake.5');
  },

  async on(g, verb, id, item) {
    const F = k => g.flag(k), e = g.ent(id);
    if (verb === 'use' && (item === 'wabbajack' || (id === 'wabbajack' && item))) { await g.cut(() => this.wab(g, item === 'wabbajack' ? id : item)); return true; }
    switch (id) {
      case 'hnurse':
        if (verb === 'look') { await g.say('hero', 'c19h.look.nurse'); return true; }
        if (verb === 'use' && item === 'potion19') { await g.say('hero', 'c19h.potion.1'); await g.say('hnurse', 'c19h.potion.2'); await tr(g, 'c19h.potion.tr'); return true; }
        if (verb === 'talk') {
          if (!F('h_mixup')) {
            await g.cut(async () => {
              await g.say('hero', 'c19h.talk.nurse.1'); await g.say('hnurse', 'c19h.talk.nurse.2'); await g.say('hnurse', 'c19h.talk.nurse.3'); await tr(g, 'c19h.talk.nurse.tr');
              await g.say('hero', 'c19h.talk.nurse.4'); await g.say('hnurse', 'c19h.talk.nurse.5'); g.set('h_mixup'); await g.say('hero', 'c19h.talk.nurse.6');
            }); return true;
          }
          if (F('h_ring')) { await g.say('hero', 'c19h.english.1'); await g.say('hnurse', 'c19h.english.2'); await g.say('hnurse', 'c19h.english.3'); await g.say('narr', 'c19h.english.4'); return true; }
          await g.say('hnurse', 'c19h.talk.nurse.5'); await g.say('hero', 'c19h.talk.nurse.6'); return true;
        }
        break;
      case 'hporter':
        if (verb === 'look') { await g.say('hero', 'c19h.look.porter'); return true; }
        if (verb === 'talk') { for (const [w, k] of [['hnurse', 1], ['hporter', 2], ['hnurse', 3], ['hporter', 4]]) await g.say(w, 'c19h.duo.' + k); await tr(g, 'c19h.duo.tr'); await g.say('hero', 'c19h.duo.5'); return true; }
        break;
      case 'hdesk':
        if (verb === 'look') { await g.say('hero', 'c19h.look.desk'); return true; }
        if (verb === 'use' && item === 'shout') { await g.cut(() => this.ring(g)); return true; }
        if (verb === 'talk') { await g.cut(() => this.desk(g)); return true; }
        break;
      case 'switch19h':
        if (verb === 'look') { await g.say('hero', 'c19h.look.switch'); return true; }
        if (verb === 'use' && item === 'shout') { await g.cut(() => this.ring(g)); return true; }
        break;
      case 'ladle19h':
        if (verb === 'look') { await g.say('hero', 'look.ladle19h'); return true; }
        if (verb === 'talk' || verb === 'use' || verb === 'take') {
          await g.cut(async () => { await g.say('hero', 'c19h.ladle.1'); await g.say('hdesk', 'c19h.ladle.2'); await g.say('hero', 'c19h.ladle.3'); await g.say('hdesk', 'c19h.ladle.4'); await tr(g, 'c19h.ladle.tr'); await g.say('hero', 'c19h.ladle.5'); }); return true;
        }
        break;
      case 'marker19h':
        if (verb === 'look') { await g.say('hero', 'c19h.look.marker'); return true; }
        if (e && e.visible !== false && (verb === 'take' || (verb === 'use' && !item))) {
          await g.cut(async () => { await g.say('hero', 'c19h.marker.1'); await g.say('hdesk', 'c19h.marker.2'); await tr(g, 'c19h.marker.tr'); e.visible = false; g.sfx('pop'); g.give('marker19h'); g.set('h_marker'); await g.say('hero', 'c19h.marker.3'); }); return true;
        }
        break;
      case 'file19h': if (verb === 'look') { await g.say('hero', 'c19h.file.1'); return true; } break;
      case 'window19h': if (verb === 'look') { await g.say('hero', F('h_ring') ? 'look.window19hb' : 'look.window19h'); return true; } break;
      case 'door19h':
        if (verb === 'look') { await g.say('hero', 'c19h.look.door1'); return true; }
        if (verb === 'use' || verb === 'walk') { await g.fade(1, 500); setTimeout(() => g.goScene('s2_19hb', { intro: true }), 0); return true; }
        break;
    }
    return false;
  },

  /* le standardiste : nom, double négation, puis le marché (une sonnerie contre le nom du garde) */
  async desk(g) {
    if (g.flag('h_ring')) { await g.say('hdesk', 'c19h.ring.6'); await g.say('hero', 'c19h.ring.7'); return; }
    if (g.flag('h_deal')) { await g.say('hdesk', 'c19h.talk.desk.again'); await g.say('hero', 'c19h.talk.desk.again.h'); return; }
    for (const [w, k] of [['hdesk', 1], ['hero', 2], ['hdesk', 3], ['hero', 4], ['hdesk', 5], ['hdesk', 6], ['hero', 7], ['hdesk', 8]]) await g.say(w, 'c19h.talk.desk.' + k);
    await tr(g, 'c19h.talk.desk.tr'); g.set('h_deal'); await g.say('hero', 'c19h.talk.desk.9');
  },
  /* le Cri dans le micro : la sonnerie qui tue ; les vitres tombent */
  async ring(g) {
    if (g.flag('h_ring')) { await g.say('hdesk', 'c19h.ring.3'); return; }
    if (!g.flag('h_deal')) { await g.say('hero', 's19h.shout.early'); return; }
    await g.walkTo(306, 222); g.face(400);
    await g.say('hero', 'c19h.ring.1'); const h = g.hero; shout(g, ...mid(g, h), 1); g.sfx('shout'); g.shake(900, 5); await g.say('hero', 'c19h.ring.2');
    g.sfx('clang'); for (const x of [250, 318, 412]) hit(g, x, 70, '#cfe4ff'); await setBg(g, 's2/d_19ha_broken.webp'); g.set('h_ring');
    await g.say('hdesk', 'c19h.ring.3'); await g.say('hnurse', 'c19h.ring.4'); await g.say('hdesk', 'c19h.ring.5'); await g.say('hdesk', 'c19h.ring.6'); await tr(g, 'c19h.ring.tr');
    await g.say('hero', 'c19h.ring.7');
  },

  async wab(g, id) {
    const e = g.ent(id);
    if (id === 'hero') { await g.say('hero', 'wab.self'); return; }
    switch (id) {
      case 'hnurse': {   /* il flotte, toujours aussi sûr de lui */
        await wabZap(g, e, () => { e.float = 34; }, ['#9cf0ff', '#ffffff', '#c77dff']); await g.say('hero', 'c19h.wk.nurse.1');
        await zap(g, ...mid(g, e), { peak: () => { e.float = 0; } }); g.chk(); await g.say('hnurse', 'c19h.wk.nurse.2'); return;
      }
      case 'hporter': {   /* il tient dans la poche */
        const k = e.kz; await wabZap(g, e, () => { e.kz = 0.3; }); await g.say('hero', 'c19h.wk.porter.1');
        await zap(g, ...mid(g, e), { peak: () => { e.kz = k; } }); g.chk(); await g.say('hporter', 'c19h.wk.porter.2'); return;
      }
      case 'hdesk': {   /* une pie */
        const s = e.spr; await wabZap(g, e, () => { e.spr = 's2:p_magpie19h'; e.kz = 0.5; e.bob = 84; }, ['#222244', '#ffffff']); await g.say('hero', 'c19h.wk.desk.1');
        await zap(g, ...mid(g, e), { peak: () => { e.spr = s; e.kz = 0.9; e.bob = 18; } }); g.chk(); await g.say('hdesk', 'c19h.wk.desk.2'); return;
      }
    }
    await wabZap(g, e, null); await g.say('hero', 'wab.none');
  }
};
