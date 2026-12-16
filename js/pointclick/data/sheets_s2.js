/* Saison 2 (scènes `hd` : canevas 960 × 540, coordonnées logiques 480 × 270 inchangées).
   Sprites pleine couleur à densité 2 (1 pixel d'image = ½ unité logique = 1 pixel du canevas) : assets/pointclick/s2/spr/<nom>.webp (années 90 : s2/90/spr/<nom>.png),
   nommés « s2:<nom> » dans les scènes. Détourage : dev/pointclick/tools/s2_assets.py. */

/* couleur des bulles par personnage (id = « who » des dialogues de crossover/dialogues) */
export const COLORS = {
  sheo: '#e9a2ff', guybrush: '#ffe9a8', swordmaster: '#ff9a7a', parrot: '#9cf08f', lechuck: '#7dffb6',
  max: '#ffffff', sam: '#c8b48a', villager: '#c9a77a', creeper: '#8de07a', indy: '#e0b070', doc: '#e6f0ff', hat: '#c0a070', potions: '#b8c0d0',
  coconut: '#e0d0a0', ni: '#c8e0a0', blackknight: '#b0b0c0', perceval: '#9fc8ff', arthur: '#ffb070', karadoc: '#ff8a80',
  barbarian: '#ffb080', luckdragon: '#f4e8ff', house: '#cfe0ff', hnurse: '#ffffff', hporter: '#ff9a9a', hdesk: '#ffe0a0', hprof: '#f0d860', hguard13: '#ffd060', hguards: '#e8c060', paleo: '#f0d090', trex: '#a0e070', kid: '#ffd080', girl: '#ffb0c8',
  flower: '#ff8070', redman: '#ff6060', agent: '#d0d8ff', loglady: '#e0c8a0', dexter: '#ffa070', sister: '#ffc0a0', morpheus: '#90e0a0',
  agentm: '#a0ffb0', spoonkid: '#e0ffe0', wizard: '#e8e8f8', demon: '#ff7040', halfling: '#c0e890', charmer: '#ffd0a0', joker: '#ffe080',
  nervpaleo: '#d0c0ff', singer: '#ffc0e0', madsci: '#b8f0ff', grandson: '#ffe870', bluegenie: '#8fd8ff', ai: '#fff0a0', turret: '#ffffff'
};

/* objets de la saison 2 (icône de besace et curseur) ; noms `n.<id>` dans lang/s2x_*.js */
export const ITEMS = {
  wabbajack: { spr: 's2:i_wabbajack' },
  cracker: { spr: 's2:i_cracker' }, map: { spr: 's2:i_map' }, grog: { spr: 's2:i_grog' }, rootbeer: { spr: 's2:i_rootbeer' }, cheese_nl: { spr: 's2:i_cheese_nl' },
  marker19h: { spr: 's2:i_marker19h' }, file19h: { spr: 's2:i_file19h' },
  sweetroll: { spr: 's2:i_sweetroll' }, cheese12: { spr: 's2:i_cheese12' },
  shout: { spr: 's2:i_shout' }, septims: { spr: 's2:i_septims' },
  wood13: { spr: 's2:i_wood13' }, waterbucket13: { spr: 's2:i_waterbucket13' }, cheesecube: { spr: 's2:i_cheesecube' }, idol: { spr: 's2:p_idol14' }, cheese14: { spr: 's2:i_cheese14' }, cable15: { spr: 's2:i_cable15' }, cheese15: { spr: 's2:i_cheese15' }, flower16: { spr: 's2:i_flower16' }, cheese16: { spr: 's2:i_cheese16' }, grail17: { spr: 's2:p_grail17' }, cheese17k: { spr: 's2:i_cheese17k' }, lavender: { spr: 's2:i_lavender17' }, cheese17g: { spr: 's2:i_cheese17g' }, cheese18: { spr: 's2:i_cheese18' }, marker19: { spr: 's2:i_marker19' }, potion19: { spr: 's2:i_potion19' }, cheese19: { spr: 's2:p_sandwich19' }, butterfly20: { spr: 's2:i_butterfly20' }, cheese20: { spr: 's2:i_cheese20' }, cheese21: { spr: 's2:i_cheese21' }, coffee22: { spr: 's2:i_coffee22' }, pie22: { spr: 's2:i_pie22' }, cheese22: { spr: 's2:i_cheese22' }, cheese23: { spr: 's2:i_cheese23' }, cheese24: { spr: 's2:i_cheese24' }, ring25: { spr: 's2:p_ring25' }, cheese25: { spr: 's2:i_cheese25' }, cheese26: { spr: 's2:i_cheese26' }, mug26: { spr: 's2:p_mug26' }, bucket26: { spr: 's2:i_waterbucket13' }, cheese27: { spr: 's2:i_cheese27' }, cheese28: { spr: 's2:p_cheese28' }, portalbucket: { spr: 's2:i_waterbucket13' }
};

/* héros S2 : six vues en pied (poses fixes de repli) ; cycles LTX : marche (profils, face, dos), repos vivant et parole par vue */
export const HERO2 = { l: 's2:hero_pl', r: 's2:hero_pr', ql: 's2:hero_ql', qr: 's2:hero_qr', f: 's2:hero_f', b: 's2:hero_b' };
export const HERO_LIFE = { walk: { r: 'hero_wr', l: 'hero_wl', f: 'hero_wf', b: 'hero_wb' }, idle: { ql: 'hero_iql', qr: 'hero_iqr', f: 'hero_if' }, talk: { ql: 'hero_tql', qr: 'hero_tqr', f: 'hero_tf' } };
export function heroFrame2(g, h, moving, s) {
  if (h.forceSpr) {   /* forme imposée par une scène (héros en cubes du chapitre 13) ; forceLife : ses boucles de repos et de parole (héros au seau de l'épilogue) */
    const L = h.forceLife; if (L && !moving) { const f = (h.talk && L.talk && g.lifeAt(L.talk, g.now)) || (L.idle && g.lifeIdle(L.idle, g.now, 1)); if (f) return f; }
    return h.forceSpr;
  }
  /* scene.hero2 / heroLife : autre jeu de vues et de boucles (héros en dessin animé du chapitre 27) ; heroMirror : vue tirée
     d'une autre en miroir ({ l: 'r', ql: 'qr' }) ; g.toonOff rend le héros peint un instant */
  const sc = !g.toonOff && g.scene && g.scene.hero2 ? g.scene : null, H2 = sc ? sc.hero2 : HERO2, HL = sc ? sc.heroLife : HERO_LIFE, M = sc && sc.heroMirror;
  if (h.wab && !moving) { const P = g.wabPose(h); if (P) { h.flip = !!P.mirror && h.dir === 'l'; return P.spr; } }
  if (moving) {
    let v = h.back || h.quarter === 'qb' ? 'b' : h.front ? 'f' : h.dir === 'l' ? 'l' : 'r'; if (M && M[v]) { h.flip = true; v = M[v]; }
    const base = HL.walk[v], A = g.s2anim && g.s2anim[base];
    const f = A && g.life(base, Math.floor(h.walkD / ((A.stride || 9) * s))); if (f) return f;
    return v === 'b' ? H2.b : v === 'f' ? H2.f : H2[v];
  }
  let view = h.back ? 'b' : h.front ? 'f' : h.dir === 'l' ? 'ql' : 'qr'; if (view === 'b') return H2.b;
  if (M && M[view]) { h.flip = true; view = M[view]; }
  const f = (h.talk && g.lifeAt(HL.talk[view], g.now)) || g.lifeIdle(HL.idle[view], g.now, 1);   /* parle, sinon repos vivant */
  return f || H2[view];
}
/* côté vers lequel regarde l'image d'origine (non retournée) ; absent = de face, jamais retourné. Sert à tourner le personnage vers celui à
   qui il parle (game.js : turnEnt) et dans le sens de sa marche. */
export const FACING = {
  ...Object.fromEntries('guybrush swordmaster sam villager creeper boy15 student16 coconut ni h_guard kid loglady halfling charmer madsci agentm spoonkid house max morpheus guybrush_d villager_d max_d paleo_d charmer_d madsci_d p_boy18 p_cat24 rabbit17 luckdragon p_horses17 p_chicken11'.split(' ').map(n => ['s2:' + n, 'r'])),
  ...Object.fromEntries('indy potions perceval karadoc h_porter paleo flower agent dexter grandson bluegenie turret parrot trex p_goat20 p_sheep13 sheep13 raptors20 bk owl16 p_car12 p_cart15 p_cart15n p_cart15s p_guard17 h_desk wizard wizard_d indy_d doc_d coconut_d perceval_d barbarian_d h_nurse_d h_porter_d kid_d redman_d dexter_d'.split(' ').map(n => ['s2:' + n, 'l']))
};
/* poses du tir au Wabbajack : sprite et bout du bâton (fractions de l'image, pieds au milieu du bas) ; secours : le bâton tenu devant lui */
export const HERO_WAB = { r: { spr: 's2:hero_wab_r', tip: [0.922, 0.109] }, l: { spr: 's2:hero_wab_l', tip: [0.061, 0.134] }, b: { spr: 's2:hero_wab_b', tip: [0.586, 0.04] }, toon: { spr: 's2:toon_wab_r', tip: [0.882, 0.112], mirror: true } };
/* personnages : sprite de base -> boucles LTX (repos vivant, parole) ; anim.json donne le nombre d'images et la cadence */
export const LIFE = {
  's2:guybrush': { idle: 'guybrush_i', talk: 'guybrush_t' }, 's2:swordmaster': { idle: 'swordmaster_i', talk: 'swordmaster_t' },
  's2:lechuck': { idle: 'lechuck2_i', talk: 'lechuck2_t' }, 's2:sheo': { idle: 'sheo_i', talk: 'sheo_t' }, 's2:parrot': { idle: 'parrot_i', talk: 'parrot_t' },
  's2:h_nurse': { idle: 'h_nurse_i', talk: 'h_nurse_t' }, 's2:h_porter': { idle: 'h_porter_i', talk: 'h_porter_t' }, 's2:h_desk': { idle: 'h_desk_i', talk: 'h_desk_t' },
  's2:h_prof': { idle: 'h_prof_i', talk: 'h_prof_t' }, 's2:h_guard': { idle: 'h_guard_i', talk: 'h_guard_t' }, 's2:p_profchicken19h': { idle: 'h_chicken_i', talk: 'h_chicken_t' },
  's2:p_gbed19h_a': { idle: 'gbed_a_i' }, 's2:p_gbed19h_b': { idle: 'gbed_b_i' }, 's2:p_gbed19h_c': { idle: 'gbed_c_i' },
  's2:max': { idle: 'max_i', talk: 'max_t' }, 's2:max_d': { idle: 'max_di', talk: 'max_dt' }, 's2:indy_d': { idle: 'indy_di', talk: 'indy_dt' }, 's2:doc_d': { idle: 'doc_di', talk: 'doc_dt' }, 's2:coconut_d': { idle: 'coconut_di', talk: 'coconut_dt' }, 's2:perceval_d': { idle: 'perceval_di', talk: 'perceval_dt' }, 's2:barbarian_d': { idle: 'barbarian_di', talk: 'barbarian_dt' }, 's2:h_nurse_d': { idle: 'h_nurse_di', talk: 'h_nurse_dt' }, 's2:h_porter_d': { idle: 'h_porter_di', talk: 'h_porter_dt' }, 's2:paleo_d': { idle: 'paleo_di', talk: 'paleo_dt' }, 's2:kid_d': { idle: 'kid_di', talk: 'kid_dt' }, 's2:redman_d': { idle: 'redman_di', talk: 'redman_dt' }, 's2:dexter_d': { idle: 'dexter_di', talk: 'dexter_dt' }, 's2:charmer_d': { idle: 'charmer_di', talk: 'charmer_dt' }, 's2:madsci_d': { idle: 'madsci_di', talk: 'madsci_dt' }, 's2:sam': { idle: 'sam_i', talk: 'sam_t' },
  's2:villager': { idle: 'villager_i', talk: 'villager_t' }, 's2:creeper': { idle: 'creeper_i', walk: 'creeper_w' },
  's2:indy': { idle: 'indy_i', talk: 'indy_t' }, 's2:p_snakepit14': { idle: 'snakepit14_i' },
  's2:doc': { idle: 'doc_i', talk: 'doc_t' }, 's2:boy15': { idle: 'boy15_i' },
  's2:hat16': { idle: 'hat_i', talk: 'hat_t' }, 's2:potions': { idle: 'potions_i', talk: 'potions_t' }, 's2:bat16': { idle: 'bat16_i' }, 's2:owl16': { idle: 'owl16_i' },
  's2:arthur': { idle: 'arthur_i', talk: 'arthur_t' }, 's2:perceval': { idle: 'perceval_i', talk: 'perceval_t' }, 's2:karadoc': { idle: 'karadoc_i', talk: 'karadoc_t' },
  's2:coconut': { idle: 'coconut_i', talk: 'coconut_t' }, 's2:ni': { idle: 'ni_i', talk: 'ni_t' }, 's2:bk': { idle: 'bk_i', talk: 'bk_t' }, 's2:rabbit17': { idle: 'rabbit17_i' },
  's2:barbarian': { idle: 'barbarian_i', talk: 'barbarian_t' }, 's2:luckdragon': { idle: 'luckdragon_i', talk: 'luckdragon_t' }, 's2:house': { idle: 'house_i', talk: 'house_t' }, 's2:paleo': { idle: 'paleo_i', talk: 'paleo_t' }, 's2:trex': { idle: 'trex_i', talk: 'trex_t' }, 's2:kid': { idle: 'kid_i', talk: 'kid_t' }, 's2:girl': { idle: 'girl_i', talk: 'girl_t' }, 's2:flower': { idle: 'flower_i' }, 's2:redman': { idle: 'redman_i', talk: 'redman_t' }, 's2:loglady': { idle: 'loglady_i', talk: 'loglady_t' }, 's2:agent': { idle: 'agent_i', talk: 'agent_t' }, 's2:dexter': { idle: 'dexter_i', talk: 'dexter_t' }, 's2:sister': { idle: 'sister_i', talk: 'sister_t' }, 's2:morpheus': { idle: 'morph_i', talk: 'morph_t' }, 's2:agentm': { idle: 'agentm_i', talk: 'agentm_t' }, 's2:spoonkid': { idle: 'spoonkid_i' }, 's2:wizard': { idle: 'wizard_i', talk: 'wizard_t' }, 's2:demon': { idle: 'demon_i' }, 's2:halfling': { idle: 'halfling_i', talk: 'halfling_t' }, 's2:charmer': { idle: 'charmer_i', talk: 'charmer_t' }, 's2:joker': { idle: 'joker_i', talk: 'joker_t' }, 's2:nervpaleo': { idle: 'nervpaleo_i', talk: 'nervpaleo_t' }, 's2:singer': { idle: 'singer_i', talk: 'singer_t' }, 's2:madsci': { idle: 'madsci_i', talk: 'madsci_t' }, 's2:grandson': { idle: 'grandson_i', talk: 'grandson_t' }, 's2:bluegenie': { idle: 'bluegenie_i', talk: 'bluegenie_t' }, 's2:turret': { idle: 'turret_i' }, 's2:guybrush_d': { idle: 'guybrush_di', talk: 'guybrush_dt' }, 's2:villager_d': { idle: 'villager_di', talk: 'villager_dt' }, 's2:wizard_d': { idle: 'wizard_di', talk: 'wizard_dt' }
};
/* boucles jouées sans pause (un grouillement ne s'arrête jamais) */
export const LOOP = new Set(['snakepit14_i']);
export const lifeBases = sc => [...new Set([...Object.values(HERO_LIFE).flatMap(o => Object.values(o)), ...(sc.ents || []).flatMap(e => Object.values(LIFE[e.spr] || {}))])];
export const PRELOAD = [...Object.values(HERO2), ...Object.values(HERO_WAB).map(p => p.spr), ...Object.values(ITEMS).map(i => i.spr)];

/* ombre de contact (ellipse douce) */
let shadow = null;
/* pieds d'une image (mis en cache) : vide transparent sous les pieds (part de la hauteur, gardé si < 20 %), centre et demi-largeur des
   semelles (rangées opaques du bas, sur 6 % de la hauteur), en parts de la largeur */
const FEET = new WeakMap();
export function feet(im) {
  let f = FEET.get(im); if (f !== undefined) return f; f = null;
  try {
    const W = im.width, H = im.height, k = Math.min(1, 256 / H), w = Math.max(1, Math.round(W * k)), h = Math.max(1, Math.round(H * k)), cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const x = cv.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, w, h); const d = x.getImageData(0, 0, w, h).data, op = (i, j) => d[(j * w + i) * 4 + 3] > 110;
    let yb = -1; for (let j = h - 1; j >= 0 && yb < 0; j--) { let n = 0; for (let i = 0; i < w; i++) if (op(i, j)) n++; if (n >= Math.max(2, w * 0.01)) yb = j; }
    if (yb > 0) { let x0 = w, x1 = -1; const band = Math.max(2, Math.round(h * 0.06)); for (let j = yb; j > yb - band && j >= 0; j--) for (let i = 0; i < w; i++) if (op(i, j)) { if (i < x0) x0 = i; if (i > x1) x1 = i; }
      const pad = (h - 1 - yb) / h; if (x1 >= x0 && pad < 0.2) f = { pad, cx: (x0 + x1 + 1) / 2 / w, hw: (x1 - x0 + 1) / 2 / w }; }
  } catch { f = null; }
  FEET.set(im, f); return f;
}
/* ombre de contact tirée de l'image (08/12/2026) : sous chaque colonne des pieds (bande du bas, 12 % de la hauteur), une touche sombre
   qui finit au point le plus bas de la semelle, puis floutée : chaque pied, même posé en arrière, a son ombre. Même cadre que l'image. */
const SOLE = new WeakMap();
export function soleShadow(im) {
  let r = SOLE.get(im); if (r !== undefined) return r; r = null;
  try {
    const H0 = im.height, k = Math.min(1, 220 / H0), w = Math.max(1, Math.round(im.width * k)), h = Math.max(1, Math.round(H0 * k)), wi = w;
    const M = Math.max(4, Math.round(h * 0.06)), H2 = h + M, cv = document.createElement('canvas'), S = Math.max(14, Math.round(wi * 0.2)), W2 = wi + 2 * S; cv.width = W2; cv.height = H2; const x = cv.getContext('2d', { willReadFrequently: true }); x.drawImage(im, S, 0, wi, h);   /* S, M : marges de côté et sous le cadre, où l'ombre peut déborder */
    const d = x.getImageData(0, 0, W2, h).data, A = new Float32Array(W2 * H2), op = (i, j) => d[(j * W2 + i) * 4 + 3] > 110;
    let yb = -1; for (let j = h - 1; j >= 0 && yb < 0; j--) { let n = 0; for (let i = 0; i < W2; i++) if (op(i, j)) n++; if (n >= 2) yb = j; }
    if (yb > h * 0.5) {
      /* points d'appui : bas de la silhouette colonne par colonne ; on garde les colonnes qui sont au plus bas de leur voisinage (pied, roue,
         pied de meuble, même plus haut à l'écran), pas l'ourlet d'une cape ni un bras qui pend au-dessus d'un pied voisin */
      const t = Math.max(1.5, h * 0.022), env = new Int32Array(W2).fill(-1), Rw = Math.max(3, Math.round(wi * 0.1)), lo = yb - h * 0.4;
      for (let i = 0; i < W2; i++) for (let j = h - 1; j >= lo; j--) if (op(i, j)) { env[i] = j; break; }
      for (let i = 0; i < W2; i++) { const b = env[i]; if (b < 0) continue; let m = b; for (let q = Math.max(0, i - Rw); q <= Math.min(W2 - 1, i + Rw); q++) m = Math.max(m, env[q]);
        if (b < m - t * 0.9) continue;
        for (let j = Math.max(0, Math.round(b - t)); j <= Math.min(H2 - 1, Math.round(b + t * 0.35)); j++) A[j * W2 + i] = 1; }
      const R = Math.max(1, Math.round(t * 0.8)), blur = (src, dx, dy) => { const o = new Float32Array(W2 * H2); for (let j = 0; j < H2; j++) for (let i = 0; i < W2; i++) { let sm = 0, n = 0; for (let q = -R; q <= R; q++) { const ii = i + q * dx, jj = j + q * dy; if (ii >= 0 && ii < W2 && jj >= 0 && jj < H2) { sm += src[jj * W2 + ii]; n++; } } o[j * W2 + i] = sm / n; } return o; };
      const B = blur(blur(blur(blur(A, 1, 0), 0, 1), 1, 0), 0, 1), out = x.createImageData(W2, H2);
      for (let q = 0; q < W2 * H2; q++) { out.data[q * 4] = 8; out.data[q * 4 + 1] = 6; out.data[q * 4 + 2] = 14; out.data[q * 4 + 3] = Math.round(Math.min(1, B[q] * 2) * 255); }
      x.clearRect(0, 0, W2, H2); x.putImageData(out, 0, 0); cv.k = H2 / h; cv.kx = W2 / wi; r = cv;   /* cv.k : hauteur du cadre de l'ombre / hauteur de l'image */
    }
  } catch { r = null; }
  SOLE.set(im, r); return r;
}
export function shadowImg() {
  if (shadow) return shadow; shadow = document.createElement('canvas'); shadow.width = 64; shadow.height = 64; const x = shadow.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(8,6,14,.95)'); g.addColorStop(0.55, 'rgba(8,6,14,.5)'); g.addColorStop(1, 'rgba(8,6,14,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return shadow;
}
/* éclairage d'un sprite par le décor : teinte d'ambiance (multiplication), puis lumière chaude d'une source (lanterne, fenêtre) qui
   frappe le côté tourné vers elle, d'autant plus forte qu'il en est proche ; la transparence d'origine est rétablie à la fin */
export function lit(im, L, e, [a]) {
  const w = im.width, h = im.height; if (a.width !== w || a.height !== h) { a.width = w; a.height = h; }
  const x = a.getContext('2d'); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.clearRect(0, 0, w, h); x.drawImage(im, 0, 0);
  if (L.tint) { x.globalCompositeOperation = 'multiply'; x.globalAlpha = L.k ?? 0.35; x.fillStyle = L.tint; x.fillRect(0, 0, w, h); }
  for (const S of L.lamps || []) {
    const d = Math.hypot(e.x - S.x, (e.y - S.y) * 0.8), f = Math.max(0, 1 - d / S.r); if (f <= 0) continue;
    const toR = S.x > e.x !== !!e.flip, g = x.createLinearGradient(toR ? w : 0, 0, toR ? 0 : w, 0); g.addColorStop(0, S.col); g.addColorStop(1, 'rgba(0,0,0,0)');
    x.globalCompositeOperation = 'soft-light'; x.globalAlpha = Math.min(1, f * (S.k ?? 0.8)); x.fillStyle = g; x.fillRect(0, 0, w, h);
  }
  x.globalCompositeOperation = 'destination-in'; x.globalAlpha = 1; x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-over';
  return a;
}
/* recoloration d'un sprite : mode « color » (teinte et saturation imposées, luminosité d'origine gardée), transparence rétablie */
export function tinted(im, col, k, b) {
  const w = im.width, h = im.height; if (b.width !== w || b.height !== h) { b.width = w; b.height = h; }
  const x = b.getContext('2d'); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.clearRect(0, 0, w, h); x.drawImage(im, 0, 0);
  x.globalCompositeOperation = 'color'; x.globalAlpha = k; x.fillStyle = col; x.fillRect(0, 0, w, h);
  x.globalCompositeOperation = 'destination-in'; x.globalAlpha = 1; x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-over';
  return b;
}
/* masque de fondu des bords d'une zone vidéo (edges : côtés à fondre, parmi 'l', 'r', 't', 'b') */
export function featherMask(w, h, f, edges = 'lrtb') {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'destination-out';
  const G = (x0, y0, x1, y1, rx, ry, rw, rh) => { const g = x.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(rx, ry, rw, rh); };
  if (edges.includes('l')) G(0, 0, f, 0, 0, 0, f, h); if (edges.includes('r')) G(w, 0, w - f, 0, w - f, 0, f, h);
  if (edges.includes('t')) G(0, 0, 0, f, 0, 0, w, f); if (edges.includes('b')) G(0, h, 0, h - f, 0, h - f, w, f);
  return c;
}
