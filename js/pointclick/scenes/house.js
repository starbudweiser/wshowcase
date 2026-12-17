/* Scène 6 : la maison de la veuve. Le mannequin d'armure bloque la porte et ne bouge que lorsqu'on lui tourne le dos. */
import { BLINDS, blindEnt, blindEnter, blindTick, blindOn } from './blind.js';
const BL = BLINDS.house, MAN = [392, 240], AWAY = [130, 254];

export default {
  id: 'house', interior: true, bg: 'house.png', persp: [205, 1.1, 268, 1.6],
  walk: [[[122, 268], [146, 222], [200, 208], [340, 208], [404, 226], [432, 268]]],   /* le bord gauche longe l'âtre et le panier à bûches (on ne marche plus dans la cheminée) */
  fg: [],
  start: { x: 180, y: 258, dir: 'r' },
  hot: [
    { id: 'hhearth', rect: [0, 40, 128, 214], at: [150, 238], dir: 'l' }, { id: 'htable', rect: [138, 138, 202, 202], at: [190, 214] },
    { id: 'hbed', rect: [188, 124, 312, 186], at: [250, 208] }, { id: 'hwindow', rect: [212, 82, 260, 124], at: [236, 208] },
    { id: 'hshelf', rect: [326, 78, 382, 210], at: [352, 224] }, { id: 'hdoor', rect: [384, 56, 456, 232], at: [414, 240] }
  ],
  ambient: [
    { type: 'frames', id: 'house_fire', fps: 12, offset: 0.0, boucle: true },
    { type: 'frames', id: 'house_candle', fps: 12, offset: 0.73, boucle: true } ],
  ents: [
    { id: 'mannequin', spr: 'mannequin', x: MAN[0], y: MAN[1], hot: true, at: [MAN[0] - 40, MAN[1] + 8] },
    blindEnt(BL)
  ],

  async enter(g) {
    blindEnter(g, BL);
    if (g.flag('armorMoved')) { const m = g.ent('mannequin'); m.x = AWAY[0]; m.y = AWAY[1]; m.at = [AWAY[0] + 44, AWAY[1] + 8]; }
  },
  tick(g) { blindTick(g, BL); },

  async intro(g) {
    await g.fade(0, 900); await g.walkTo(186, 256); g.hero.front = true;
    await g.say('hero', 's6.intro1'); await g.say('hero', 's6.intro2'); g.hero.front = false;
  },

  async on(g, verb, id, item) {
    const F = k => g.flag(k);
    if (await blindOn(g, BL, verb, id, item)) return true;
    switch (id) {
      case 'mannequin':
        if (verb === 'use' || verb === 'take') { await g.say('hero', 's6.man.use'); return true; }
        break;
      case 'hwindow':
        if (verb === 'look') { await g.cut(() => this.lookWindow(g)); return true; }
        break;
      case 'hdoor':
        if (verb === 'walk' || verb === 'use') {
          if (!F('armorMoved')) { await g.say('hero', 's6.door.no'); return true; }
          await g.cut(async () => { await g.say('hero', 's6.door.yes'); await g.walkTo(414, 240); await g.fade(1, 900); setTimeout(() => g.goScene('ford', { intro: true }), 0); }); return true;
        }
        break;
    }
    return false;
  },

  /* on tourne le dos à l'armure : elle se déplace */
  async lookWindow(g) {
    if (g.flag('armorMoved')) { await g.say('hero', 's6.win.again'); return; }
    await g.walkTo(...g.approach({ at: [236, 210] })); g.face(236);   /* pas caché derrière l'homme au baquet */ g.hero.dir = 'r';
    await g.say('hero', 's6.win.1'); g.sfx('clang'); await g.wait(400); g.sfx('clang'); g.sfx('step');
    await g.say('hero', 's6.win.2');
    const m = g.ent('mannequin'); m.x = AWAY[0]; m.y = AWAY[1]; m.at = [AWAY[0] + 40, AWAY[1] + 8]; g.sfx('clang'); g.set('armorMoved');
    await g.wait(500); g.hero.front = true; await g.say('hero', 's6.win.3'); g.hero.front = false;
  }
};
