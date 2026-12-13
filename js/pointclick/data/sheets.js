/* Sprites (assets/pointclick/spr/<fichier>.png, déjà à la taille du jeu : ils se dessinent à l'échelle de perspective) et objets d'inventaire.
   ANIM : animation par images, choisie selon l'état du personnage (idle = repos, talk = parle, walk = se déplace). `fps` = images par seconde. */
const f = (n, files) => files.forEach(x => (SPR[n + '.' + x] = n + '_' + x));
export const SPR = {
  'hero.front': 'hero_front', 'bucket': 'bucket', 'honey': 'honey', 'merchant': 'merchant', 'merchant.bucket': 'merchant_bucket',
  'guard': 'guard', 'hen': 'hen', 'horse': 'horse', 'horse.ride': 'horse_ride', 'carrot': 'carrot', 'cheese': 'cheese',
  'dragon.up': 'dragon_up', 'dragon.down': 'dragon_down', 'dragon.mid1': 'dragon_mid1', 'dragon.mid2': 'dragon_mid2',
  'bird.1': 'bird_1', 'bird.2': 'bird_2', 'bird.3': 'bird_3', 'puff': 'puff', 'fish': 'fish', 'bike.fly': 'bike_fly',
  'giant': 'giant', 'giant.swing': 'giant_swing', 'nazim': 'nazim',
  'blind.pot': 'blind_pot', 'blind.sack': 'blind_sack', 'blind.hat': 'blind_hat', 'lit.pot': 'lit_pot', 'lit.sack': 'lit_sack', 'lit.hat': 'lit_hat',
  /* scènes 4 à 10 */
  'farmer': 'farmer', 'cart': 'cart', 'cabbage': 'cabbage', 'arrow': 'arrow', 'mannequin': 'mannequin', 'horseman': 'horseman', 'horseman.pumpkin': 'horseman_pumpkin', 'pumpkin': 'pumpkin',
  'butterfly': 'butterfly', 'butterfly.2': 'butterfly2', 'follower': 'follower', 'anvil': 'anvil', 'cake': 'cake', 'cake.lit': 'cake_lit',
  'blind.cabbage': 'blind_cabbage', 'lit.cabbage': 'lit_cabbage', 'blind.helmet': 'blind_helmet', 'lit.helmet': 'lit_helmet', 'blind.basket': 'blind_basket', 'lit.basket': 'lit_basket',
  'blind.boot': 'blind_boot', 'lit.boot': 'lit_boot', 'blind.mushroom': 'blind_mushroom', 'lit.mushroom': 'lit_mushroom', 'blind.banner': 'blind_banner', 'lit.banner': 'lit_banner',
  'blind.partyhat': 'blind_partyhat', 'lit.partyhat': 'lit_partyhat'
};
f('hero', ['walkA', 'walkP', 'walkB', 'stand', 'talk', 'idle2']); f('merchant', ['idle2', 'talk1', 'talk2']); f('guard', ['idle2', 'talk', 'walkA', 'walkB']);
f('hen', ['peck', 'walk']); f('horse', ['idle2', 'walkA', 'walkB']); f('giant', ['idle2', 'talk', 'walkA', 'walkB']); f('nazim', ['idle2', 'talk']);
f('genie', ['idle2', 'talk', 'tada', 'flat', 'scorch', 'mound', 'portal']); Object.assign(SPR, { genie: 'genie', lamp: 'lamp' });   /* génie des indices (engine/genie.js) */
f('blind', ['pot2', 'sack2', 'hat2']); f('lit', ['pot2', 'sack2', 'hat2']);

['frost', 'ember', 'moss', 'gold'].forEach(k => ['up', 'mid1', 'down', 'mid2'].forEach(q => (SPR[k + '.' + q] = 'dragon_' + k + '_' + q)));   /* dragons d'autres espèces (tools/gen_dragons.sh) */
/* clins d'œil (tools/gen_winks.sh) : deux images par personnage */
const WK = ['explorer', 'buster', 'kids', 'barbarian', 'wizard', 'halfling', 'handyman', 'simon', 'pirate', 'graham', 'agent', 'arthur', 'lancelot', 'merlin', 'karadoc', 'perceval', 'mevanwi', 'guenievre', 'leodagan', 'seli', 'tavernier', 'guethenoc', 'roparzh'];
WK.forEach(k => { SPR['wk.' + k] = 'wk_' + k + '_a'; SPR['wk.' + k + '.b'] = 'wk_' + k + '_b'; });
Object.assign(SPR, { 'wk.boulder': 'wk_boulder', 'wk.ghost': 'wk_ghost_a', 'wk.ghost.b': 'wk_ghost_b', 'wk.racer': 'wk_racer_a', 'wk.racer.b': 'wk_racer_b', 'wk.tentacle': 'wk_tentacle_a', 'wk.tentacle.b': 'wk_tentacle_b',
  'wk.owl': 'wk_owl_a', 'wk.owl.b': 'wk_owl_b', 'wk.owl.f': 'wk_owl_f', 'wk.troll': 'wk_troll_a', 'wk.troll.b': 'wk_troll_b', 'wk.horsearmor': 'wk_horsearmor' });
const NEWB = ['cabbage', 'helmet', 'basket', 'boot', 'mushroom', 'banner', 'partyhat'];
NEWB.forEach(k => { SPR['blind.' + k + '2'] = 'blind_' + k + '2'; SPR['lit.' + k + '2'] = 'lit_' + k + '2'; });
/* sprites dont le profil d'origine regarde vers la GAUCHE (tous les autres regardent à droite) : le moteur les retourne d'après
   leur sens de marche réel à l'écran, pour qu'aucun personnage n'avance à reculons (27/11/2026) */
export const FACE_L = new Set(['dragon.up', 'dragon.mid1', 'dragon.down', 'dragon.mid2',
  ...['frost', 'ember', 'moss', 'gold'].flatMap(k => ['up', 'mid1', 'down', 'mid2'].map(q => k + '.' + q)),
  'wk.racer', 'wk.racer.b']);   /* Léodagan et Merlin regardent à droite (retirés le 28/11 : ils marchaient à reculons) */
export const ANIM = {
  'merchant': { idle: ['merchant', 'merchant.idle2'], talk: ['merchant.talk1', 'merchant.talk2', 'merchant'], fps: { idle: 0.7, talk: 6 } },
  'guard': { idle: ['guard', 'guard.idle2'], talk: ['guard', 'guard.talk'], walk: ['guard.walkA', 'guard', 'guard.walkB', 'guard'], fps: { idle: 0.5, talk: 6, walk: 5 } },
  'hen': { idle: ['hen', 'hen.peck'], walk: ['hen.walk', 'hen'], fps: { idle: 1.1, walk: 6 } },
  'horse': { idle: ['horse', 'horse.idle2'], walk: ['horse.walkA', 'horse', 'horse.walkB', 'horse'], fps: { idle: 0.5, walk: 5 } },
  'giant': { idle: ['giant', 'giant.idle2'], talk: ['giant.talk', 'giant'], walk: ['giant.walkA', 'giant', 'giant.walkB', 'giant'], fps: { idle: 0.45, talk: 6, walk: 3 } },
  'nazim': { idle: ['nazim', 'nazim.idle2'], talk: ['nazim.talk', 'nazim'], fps: { idle: 0.5, talk: 6 } },
  'genie': { idle: ['genie', 'genie', 'genie.idle2'], talk: ['genie.talk', 'genie'], fps: { idle: 0.4, talk: 6 } },
  's2:genie': { idle: ['s2:genie', 's2:genie', 's2:genie_idle2'], talk: ['s2:genie_talk', 's2:genie'], fps: { idle: 0.4, talk: 6 } },
  's2:gtoon': { idle: ['s2:gtoon'], talk: ['s2:gtoon_talk', 's2:gtoon'], fps: { idle: 0.4, talk: 6 } },   /* chapitre 27 : en dessin animé */
  'blind.pot': { idle: ['blind.pot', 'blind.pot2'], fps: { idle: 1.6 } }, 'blind.sack': { idle: ['blind.sack', 'blind.sack2'], fps: { idle: 1.6 } }, 'blind.hat': { idle: ['blind.hat', 'blind.hat2'], fps: { idle: 1.6 } },
  'lit.pot': { idle: ['lit.pot', 'lit.pot2'], walk: ['lit.pot', 'lit.pot2'], fps: { idle: 5, walk: 6 } },
  'lit.sack': { idle: ['lit.sack', 'lit.sack2'], walk: ['lit.sack', 'lit.sack2'], fps: { idle: 5, walk: 6 } },
  'lit.hat': { idle: ['lit.hat', 'lit.hat2'], walk: ['lit.hat', 'lit.hat2'], fps: { idle: 5, walk: 6 } }
};
WK.forEach(k => { ANIM['wk.' + k] = { idle: ['wk.' + k], walk: ['wk.' + k, 'wk.' + k + '.b'], fps: { idle: 1, walk: 6 } }; });
Object.assign(ANIM, { 'wk.ghost': { idle: ['wk.ghost', 'wk.ghost.b'], walk: ['wk.ghost', 'wk.ghost.b'], fps: { idle: 3, walk: 3 } }, 'wk.racer': { idle: ['wk.racer', 'wk.racer.b'], walk: ['wk.racer', 'wk.racer.b'], fps: { idle: 8, walk: 8 } },
  'wk.tentacle': { idle: ['wk.tentacle'], walk: ['wk.tentacle', 'wk.tentacle.b'], fps: { idle: 1, walk: 5 } }, 'wk.owl': { idle: ['wk.owl', 'wk.owl.b'], walk: ['wk.owl', 'wk.owl.b'], fps: { idle: 6, walk: 6 } },
  'wk.troll': { idle: ['wk.troll', 'wk.troll.b'], walk: ['wk.troll', 'wk.troll.b'], fps: { idle: 2, walk: 2 } } });
NEWB.forEach(k => {
  ANIM['blind.' + k] = { idle: ['blind.' + k, 'blind.' + k + '2'], fps: { idle: 1.6 } };
  ANIM['lit.' + k] = { idle: ['lit.' + k, 'lit.' + k + '2'], walk: ['lit.' + k, 'lit.' + k + '2'], fps: { idle: 5, walk: 6 } };
});
/* le héros : marche en 4 temps, debout de profil, face (repos / parole) */
/* animations détaillées du héros (tools/gen_hero.sh) : marche de profil en 8 phases, de face, de dos, parole, gestes, portrait ; repli sur les anciennes images si une manque */
['w1', 'w2', 'w3', 'w4', 'w5', 'w6', 'w7', 'w8', 'sIdle', 'sTalk1', 'sTalk2', 'sReach', 'sPick', 'fWalkA', 'fWalkP', 'fWalkB', 'fBlink', 'fTalk2', 'fShrug', 'fSurprise', 'bStand', 'bWalkA', 'bWalkB', 'pNeutral', 'pTalk', 'pBlink', 'pSleepy', 'pKnock1', 'pKnock2', 'pPoint', 'pPointT', 'pShrug', 'pShrugT', 'pPlead', 'pPleadT', 'pThink', 'pThinkT', 'pWave', 'pWaveT', 'pLean', 'pLeanT'].forEach(k => (SPR['hero.' + k] = 'hero_' + k));
/* nuit du héros, vue de face (tools/hero_nuit_sprites.py) : approche (en pied, genoux, taille), portrait, gestes avec image intermédiaire (…A),
   frappe en 3 temps ; HERO_N = visage [centre x, centre y, largeur] en pixels du sprite, pour enchaîner l'approche à taille de visage égale */
['Ap1', 'Ap2', 'Ap3', 'Neutral', 'Talk', 'Blink', 'PointA', 'Point', 'ShrugA', 'Shrug', 'PleadA', 'Plead', 'ThinkA', 'Think', 'WaveA', 'Wave', 'KnockA', 'KnockB', 'KnockC'].forEach(k => (SPR['hero.n' + k] = 'hero_n' + k));
/* portraits de l'elfe de maison (nettoyage de la vitre, tools/saison1/elfe_clean_sprites.py) */
['neutral', 'talk', 'blink', 'knockA', 'knockB', 'knockC'].forEach(k => (SPR['elf.' + k] = 'elf_n' + k));
export const HERO_N = {'nAp1': [319.5, 119.5, 50], 'nAp2': [318.0, 161.5, 87], 'nAp3': [319.0, 215.0, 111], 'nNeutral': [151.0, 104.5, 71]};
export const HERO = {
  walk: ['hero.w1', 'hero.w2', 'hero.w3', 'hero.w4', 'hero.w5', 'hero.w6', 'hero.w7', 'hero.w8'], walkOld: ['hero.walkA', 'hero.walkP', 'hero.walkB', 'hero.walkP'],
  walkF: ['hero.fWalkA', 'hero.fWalkP', 'hero.fWalkB', 'hero.fWalkP'], walkB: ['hero.bWalkA', 'hero.bStand', 'hero.bWalkB', 'hero.bStand'],
  stand: 'hero.stand', standB: 'hero.bStand', idleSide: ['hero.stand', 'hero.sIdle'], talkSide: ['hero.sTalk1', 'hero.sTalk2', 'hero.sTalk1', 'hero.stand'],
  idleFront: ['hero.front', 'hero.idle2'], talk: ['hero.front', 'hero.talk', 'hero.fTalk2', 'hero.talk'], blink: 'hero.fBlink',
  portrait: { neutral: 'hero.pNeutral', talk: 'hero.pTalk', blink: 'hero.pBlink', sleepy: 'hero.pSleepy' }
};
/* cycles de marche par vidéo LTX (24/11/2026, tools/gen_walk_ltx.sh + tools/walk_cycle.py) : 8 images d'un même mouvement continu,
   même cadre et même palette (les cycles faits pose par pose en FLUX boitaient et changeaient d'une image à l'autre).
   Sprites spr/lw_<cycle>_<n>.png ; vues : profil (walk), face (walkF), dos (walkB), trois-quarts (walkQF / walkQB), miroir à gauche ;
   stride = pixels parcourus par image à l'échelle 1 (la marche avance à la distance, pas au temps). Repli sur les anciennes images
   tant qu'un cycle manque. */
const LW = (c, n = 8) => Array.from({ length: n }, (_, i) => { const k = 'lw.' + c + '.' + i; SPR[k] = 'lw_' + c + '_' + i; return k; });
HERO.walkQF = LW('hero_qf'); HERO.walkQB = LW('hero_qb');
const lw = (spr, views, stride, fps) => { const A = ANIM[spr] || (ANIM[spr] = { idle: [spr] }); if (A.walk) A.walkOld = A.walk; Object.entries(views).forEach(([v, c]) => (A[v] = LW(c))); A.stride = stride; if (fps) A.fps = Object.assign({}, A.fps, { walk: fps }); };
lw('guard', { walk: 'guard_s', walkF: 'guard_f', walkB: 'guard_b' }, 9);
lw('follower', { walk: 'follower_s', walkF: 'follower_f', walkB: 'follower_b' }, 9);
lw('giant', { walk: 'giant_s' }, 15);
lw('horse.ride', { walk: 'ride_s' }, 11);
lw('horseman', { walk: 'horseman_g' }, 0, 12);   /* galop : au temps (12 images/s), il file à 150 px/s */
/* héros de profil, de face et de dos (les anciennes marches pose par pose : hauteur qui variait, bouclier qui disparaissait de dos) */
HERO.walkW8 = HERO.walk; HERO.walk = LW('hero_s'); HERO.walkF = LW('hero_f'); HERO.walkB = LW('hero_b');
/* caméos des clins d'œil (au temps : ils traversent l'écran à vitesse fixe) ; le ptérosaure et le hibou gardent leurs 2 images (en vol,
   la vidéo les faisait changer de taille) */
['explorer', 'kids', 'barbarian', 'wizard', 'halfling', 'simon', 'pirate', 'graham', 'agent', 'arthur', 'lancelot', 'karadoc', 'perceval', 'mevanwi',
  'guenievre', 'leodagan', 'seli', 'tavernier', 'guethenoc', 'roparzh', 'troll', 'buster', 'handyman', 'merlin'].forEach(k => lw('wk.' + k, { walk: 'wk_' + k }, 0, 10));
/* à l'arrêt (quand ils parlent) : l'image du cycle aux pieds les plus rapprochés, au lieu d'une pose figée en plein pas */
const WKSTAND = { explorer: 3, kids: 1, barbarian: 2, wizard: 2, halfling: 4, simon: 3, pirate: 2, graham: 4, agent: 1, arthur: 0, lancelot: 7, karadoc: 5, perceval: 3, mevanwi: 0, guenievre: 0, leodagan: 2, seli: 4, tavernier: 3, guethenoc: 6, roparzh: 5, troll: 0, buster: 5, handyman: 4, merlin: 3 };
Object.entries(WKSTAND).forEach(([k, n]) => { ANIM['wk.' + k].idleOld = ANIM['wk.' + k].idle; ANIM['wk.' + k].idle = ['lw.wk_' + k + '.' + n]; });
/* aveuglés qui ont retrouvé la vue : sautillement de joie, sur place comme en partant */
['pot', 'sack', 'hat', 'cabbage', 'helmet', 'basket', 'boot', 'mushroom', 'banner', 'partyhat'].forEach(k => { lw('lit.' + k, { walk: 'lit_' + k, idle: 'lit_' + k }, 0, 9); ANIM['lit.' + k].fps.idle = 9; });
export const ITEMS = { bucket: { spr: 'bucket' }, honey: { spr: 'honey' }, carrot: { spr: 'carrot' }, cheese: { spr: 'cheese' }, cabbage: { spr: 'cabbage' }, arrow: { spr: 'arrow' }, pumpkin: { spr: 'pumpkin' }, anvil: { spr: 'anvil' }, lamp: { spr: 'lamp' } };
/* bonus « Le Cercle de Rivebois » */
const CC_OBJ = ['cc_pot', 'cc_planche', 'cc_corde', 'cc_traceur', 'cc_plan', 'cc_ruban', 'cc_chocolatine', 'cc_sable', 'cc_loupe', 'cc_toile'];
CC_OBJ.forEach(k => { ITEMS[k] = { spr: k }; SPR[k] = k; });
['pot', 'corde', 'sable', 'planche', 'chocolatine'].forEach(k => { SPR['cc_' + k + '_d'] = 'cc_' + k + '_d'; });   /* les mêmes objets posés dans le décor de nuit : taille vraie, ombre peinte (dev/tools/saison1/cercle_objets_decor.py) ; l'icône d'inventaire reste cc_<objet> */
const CC_PERS = ['arnaud', 'yann', 'pelerin', 'sourciere', 'interprete', 'colporteur', 'enqueteur'];
CC_PERS.forEach(k => { SPR[k] = k; SPR[k + '.idle2'] = k + '_idle2'; SPR[k + '.talk'] = k + '_talk'; });

/* coucher de nuit (tools/sleep_frames.py) : planche assets/pointclick/sleep/<clé>.png de chaque sprite qui sait se coucher, dormir et se réveiller ;
   z = place des « z z z » au-dessus de la tête endormie, en pixels du sprite depuis le point d'ancrage au sol ;
   thr : le géant lance son gourdin avant de dormir (planche : il le lâche à l'image thr.at du passage thr.seg) ; hand = sa main à cet instant, en pixels
   de la planche depuis le point d'ancrage ; back = passages joués si on le réveille après le lancer (il sort un gourdin de son dos) ; par décor, to = point d'impact et casse = décor qui se brise (CASSE), sinon il le lance hors écran */
export const SLEEP = {
  'giant': { k: 'giant', z: [-80, -45], thr: { seg: 'down1', at: 2, back: [], hand: [-86, -152], img: 'assets/pointclick/sleep/gourdin.png', targets: { meadow: { to: [70, 92], casse: 'meadow' } } } },
  'nazim': { k: 'nazim', z: [-38, -20] },
  /* secondaires, version simple (tools/sleep_simple.py) : le garde (rue, porte, fête), la fermière, le cheval du moulin, la poule, le cavalier du gué */
  'guard': { k: 'guard', z: [44, -26] }, 'farmer': { k: 'farmer', z: [-42, -26] }, 'horse': { k: 'horse', z: [40, -30] },
  'hen': { k: 'hen', z: [2, -24] }, 'horseman': { k: 'horseman', z: [10, -84] },
  'horseman.pumpkin': { k: 'horseman_pumpkin', z: [14, -66] },   /* fête : il pose sa citrouille sur la crinière pour dormir */
  /* lot 2 (16/11) : le marchand (rue, fête), la compagne d'armes de la grande salle (elle dort assise contre son sac) */
  'merchant': { k: 'merchant', z: [-38, -26] }, 'follower': { k: 'follower', z: [-4, -48] },
  // lot 3 : les 10 clins d'œil « Pourquoi il fait si sombre ? » (tête à gauche, objet gardé sur les yeux)
  'blind.pot': { k: 'blind_pot', z: [-28, -28] },
  'blind.sack': { k: 'blind_sack', z: [-28, -29] },
  'blind.hat': { k: 'blind_hat', z: [-39, -28] },
  'blind.cabbage': { k: 'blind_cabbage', z: [-40, -54] },
  'blind.helmet': { k: 'blind_helmet', z: [-35, -29] },
  'blind.basket': { k: 'blind_basket', z: [-30, -37] },
  'blind.boot': { k: 'blind_boot', z: [-36, -31] },
  'blind.mushroom': { k: 'blind_mushroom', z: [-31, -28] },
  'blind.banner': { k: 'blind_banner', z: [-33, -28] },
  'blind.partyhat': { k: 'blind_partyhat', z: [-34, -29] },
  // papillon géant du bois : il se pose sur son champignon (scenes/wood.js) ; ses deux images de vol mènent à la même planche
  'butterfly': { k: 'butterfly', z: [8, -26] }, 'butterfly.2': { k: 'butterfly', z: [8, -26] }
};
/* décor brisé par le gourdin du géant (tools/decor_casse.py) : la tour de guet de la prairie s'effondre ; reste détruite pour toute la partie
   (drapeau sauvegardé) ; les nuits suivantes, le géant lance son gourdin hors écran */
export const CASSE = { meadow: { flag: 'casseMeadow', img: 'assets/pointclick/sleep/casse_meadow.png', x: 10, y: 22, dust: [32, 30, 108, 168] } };
/* intro « Quinze ans plus tard » (engine/intro.js, arrivée dans scenes/rue.js) : cheval et charrette en cycle de pas, passagers vus de profil */
export const INTRO_CART_N = 12;
for (let i = 0; i < INTRO_CART_N; i++) SPR['intro.cart.' + i] = '../intro/cart/' + String(i).padStart(2, '0');
Object.assign(SPR, { 'intro.cart': '../intro/cart/00', 'intro.comp_s': '../intro/comp_s', 'intro.thief_s': '../intro/thief_s' });
ANIM['intro.cart'] = { idle: ['intro.cart.0'], walk: Array.from({ length: INTRO_CART_N }, (_, i) => 'intro.cart.' + i), fps: { idle: 1, walk: 12 } };
/* charrette avec passagers assis dedans (24/11/2026, LTX, tools/gen_cart2.sh + intro_cart.py) : c3 = trois passagers (héros endormi),
   c2 = deux passagers après l'éjection du héros, de profil (walk) ou de trois-quarts arrière (walkQB, montée vers le pont) */
[['c3', 'cart3'], ['c2', 'cart2'], ['r2', 'rear2']].forEach(([k, d]) => { for (let i = 0; i < 12; i++) SPR['intro.' + k + '.' + i] = '../intro/' + d + '/' + String(i).padStart(2, '0'); });
const CYC = k => Array.from({ length: 12 }, (_, i) => 'intro.' + k + '.' + i);
ANIM['intro.c3'] = { idle: ['intro.c3.0'], walk: CYC('c3'), fps: { idle: 1, walk: 12 } };
ANIM['intro.c2'] = { idle: ['intro.c2.0'], walk: CYC('c2'), walkQB: CYC('r2'), fps: { idle: 1, walk: 12 } };
SPR['intro.c3'] = '../intro/cart3/00'; SPR['intro.c2'] = '../intro/cart2/00';

/* bonus : repos et parole pour tous ; marche pour Yann et Arnaud */
CC_PERS.forEach(k => { ANIM[k] = { idle: [k, k, k + '.idle2'], talk: [k + '.talk', k], fps: { idle: 0.6, talk: 6 } }; });
['arnaud', 'yann'].forEach(k => { SPR[k + '.walkA'] = k + '_walkA'; SPR[k + '.walkB'] = k + '_walkB'; SPR[k + '.walkP'] = k + '_walkP'; ANIM[k].walk = [k + '.walkA', k + '.walkP', k + '.walkB', k + '.walkP']; ANIM[k].fps.walk = 6; });
