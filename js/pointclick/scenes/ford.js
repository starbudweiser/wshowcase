/* Scène 7 : le gué du cavalier sans tête. Il a perdu sa tête ; une citrouille du champ fera l'affaire. */
import { BLINDS, blindEnt, blindEnter, blindTick, blindOn } from './blind.js';
const BL = BLINDS.ford;

export default {
  id: 'ford', bg: 'ford.png', persp: [190, 0.62, 268, 1.0],
  walk: [[[210, 268], [236, 248], [330, 224], [392, 198], [430, 204], [458, 226], [458, 268]]],
  fg: [{ y: 150, polys: [[[158.2,103.0],[165.0,103.0],[165.0,122.5],[158.2,122.5]],[[180.5,102.5],[187.5,102.5],[187.5,121.2],[180.5,121.2]],[[203.2,96.2],[210.0,96.2],[210.0,120.0],[203.2,120.0]],[[240.5,94.2],[247.5,94.2],[247.5,116.2],[240.5,116.2]],[[287.5,96.2],[296.2,96.2],[296.2,124.5],[287.5,124.5]],[[319.5,106.2],[328.2,106.2],[328.2,133.0],[319.5,133.0]],[[367.0,107.0],[375.0,107.0],[375.0,131.2],[367.0,131.2]],[[161.2,106.5],[182.5,105.2],[206.2,100.8],[243.8,97.5],[291.2,104.5],[323.8,108.8],[371.2,114.8],[371.2,118.2],[323.8,112.2],[291.2,108.0],[243.8,101.0],[206.2,104.2],[182.5,108.8],[161.2,110.0]],[[161.2,112.8],[182.5,112.0],[206.2,109.0],[243.8,105.8],[291.2,112.5],[323.8,117.5],[371.2,122.5],[371.2,125.5],[323.8,120.5],[291.2,115.5],[243.8,108.8],[206.2,112.0],[182.5,115.0],[161.2,115.8]],[[158.2,119.5],[182.5,119.0],[206.2,117.0],[243.8,113.5],[291.2,120.0],[323.8,126.0],[342.5,129.0],[371.2,128.5],[375.0,142.5],[325.0,150.0],[243.8,125.5],[187.5,142.5],[158.2,135.0]]] }],   /* garde-corps avant du pont : les passants lointains marchent derrière */
  start: { x: 240, y: 258, dir: 'r' },
  hot: [
    { id: 'fbridge', rect: [150, 88, 386, 138], at: [380, 200] }, { id: 'fpatch', rect: [0, 132, 230, 262], at: [238, 254], dir: 'l' },
    { id: 'fwater', rect: [160, 112, 292, 182] }, { id: 'ftrees', rect: [0, 0, 130, 132] }, { id: 'fcrows', rect: [40, 78, 140, 124] }
  ],
  ambient: [
    { type: 'dragon', mode: 'perch', kind: 'ember', x: 255, y: 101, dir: -1, scale: 0.6 },
    { type: 'flock', n: 5, y0: 20, y1: 80, speed: 8, seed: 31 },
    { type: 'frames', id: 'ford_water', fps: 12, offset: 2.11, boucle: true },
    { type: 'fish', water: [140, 148, 290, 205], k: 1.3, every: 5, seed: 33 },
    { type: 'frames', id: 'ford_mist', fps: 12, offset: 0.41, boucle: true } ],
  ents: [
    { id: 'horseman', spr: 'horseman', x: 340, y: 216, hot: true, at: [296, 232] },
    blindEnt(BL)
  ],

  async enter(g) {
    blindEnter(g, BL);
    if (g.flag('horsemanHappy')) g.ents = g.ents.filter(e => e.id !== 'horseman');
  },
  tick(g) {
    blindTick(g, BL);
    const h = g.ent('horseman'); if (h) h.bob = (0.5 + 0.5 * Math.sin(g.now * 1.1)) * 0.8;
  },

  async intro(g) {
    await g.fade(0, 900); await g.walkTo(262, 256); g.hero.front = true;
    await g.say('hero', 's7.intro1'); await g.say('hero', 's7.intro2'); g.hero.front = false;
  },

  async on(g, verb, id, item) {
    const F = k => g.flag(k);
    if (await blindOn(g, BL, verb, id, item)) return true;
    switch (id) {
      case 'horseman':
        if (verb === 'talk') { const n = g.count('hmTalks') - 1; await g.say('horseman', 's7.t' + (1 + Math.min(n, 2))); return true; }
        if (verb === 'use' && item === 'pumpkin') { await g.cut(() => this.give(g)); return true; }
        break;
      case 'fpatch':
        if (verb === 'take' || (verb === 'use' && !item)) {
          if (g.has('pumpkin') || F('horsemanHappy')) { await g.say('hero', 's7.take.have'); return true; }
          await g.cut(async () => { await g.say('hero', 's7.take1'); g.sfx('pop'); g.give('pumpkin'); }); return true;
        }
        break;
      case 'fbridge':
        if (verb === 'walk' || verb === 'use') {
          if (!F('horsemanHappy')) { await g.say('hero', 's7.bridge.no'); return true; }
          await g.cut(async () => { await g.say('hero', 's7.bridge.yes'); await g.walkTo(380, 200); await g.fade(1, 900); setTimeout(() => g.goScene('wood', { intro: true }), 0); }); return true;
        }
        break;
    }
    return false;
  },

  /* une citrouille en guise de tête : il galope, ravi, vers l'horizon */
  async give(g) {
    const h = g.ent('horseman'); g.face(h.x);
    await g.say('hero', 's7.give1'); g.drop('pumpkin'); h.spr = 'horseman.pumpkin'; g.sfx('jingle');
    await g.say('horseman', 's7.give2'); await g.say('horseman', 's7.give3');
    g.sfx('whoosh'); await g.walkEnt('horseman', 560, 236, 150);
    g.ents = g.ents.filter(e => e !== h); g.set('horsemanHappy'); await g.say('hero', 's7.give4');
  }
};
