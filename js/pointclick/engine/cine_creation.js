/* Cinématique « la création du héros » (scénario dev/docs/video_intro/04_script.md, 14 cases), dans la salle de création.
   Monde dessiné en 480 × 270 (rendu 90), puis cadré par la caméra de chaque plan sur un canevas 960 × 540 (sous-titres en net).
   Tout est fonction du temps : même image dans le jeu et à la capture (dev/tools/intro_ingame/capture.py).
   La durée de chaque plan suit celle des voix (assets/pointclick/intro_ingame/voix.json). CUES : la liste des sons à mixer. */
const W = 480, H = 270, DIR = 'assets/pointclick/';
export let DUR = 1;
export const SIZE = [960, 540];
export const CUES = [];

const SPR = { levier: 'ei_levier', yann: 'ic_yann', yMain: 'ic_yann_main', arnaud: 'ic_arnaud', narr: 'ic_narr', elfe: 'ic_elfe', foreur: 'ic_foreur', foreurT: 'ic_foreur_t',
  geant: 'ic_geant', geantSol: 'ic_geant_sol', hero: 'ic_hero', heroSeau: 'ic_hero_seau', seau: 'ic_seau', pNarr: 'ic_p_narr', pYann: 'ic_yann_pleure', pArnaud: 'ic_p_arnaud' };
const TXT = {
  n01: 'Messieurs. Il me faut un héros. Quelque chose de sobre.', y02: 'Sobre ! Compte sur moi, mon pote.', y03: 'Un elfe. Grand, beau, trois mille ans. Moi, quoi.',
  a04: 'Des oreilles en latex et une facture. Suivant.', y05: 'Le foreur ! Armageddon, bordel ! Il sauve la planète et on chiale tous !',
  a06: 'Pour fendre ce caillou, il faut une bombe un milliard de fois plus grosse\nque la plus grosse jamais testée. Il gratte.', y07: 'Alors plus GRAND !',
  a08: 'Deux fois plus grand, huit fois plus lourd,\ndes os quatre fois plus solides. Galilée, 1638.', a10: 'Bon. Un type normal. Aucun pouvoir, aucune prophétie.',
  n12: 'Parfait. On le garde.', y12: 'C’est l’Élu !', a12: 'C’est un seau.', n13: 'Le Seau de Rivebois.', a14: 'Il voit rien.', n14: 'Depuis deux saisons.' };
const COL = { n: '#f2e2b0', y: '#ffb066', a: '#9fd0ff' };

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

let shots = [], voix = {};
const cue = (t, f, g = 1, rate = 1) => CUES.push({ t: +t.toFixed(3), f, g, rate });

/* découpage : [durée mini, répliques [clé, départ], dessin] ; la durée s'allonge pour laisser finir les voix */
function plan() {
  const list = [
    [5, [['n01', 0.8]], s1], [3.6, [['y02', 0.7]], s2], [5, [['y03', 1.1]], s3], [6, [['a04', 2.4]], s4], [5.5, [['y05', 0.9]], s5],
    [6, [['a06', 0.9]], s6], [5, [['y07', 0.5]], s7], [8, [['a08', 0.5]], s8], [3.4, [], s9], [5.4, [['a10', 0.6]], s10],
    [4, [], s11], [6, [['n12', 0.4], ['y12', 0], ['a12', 0]], s12], [4, [['n13', 0.8]], s13], [6.5, [['a14', 2.9], ['n14', 0]], s14]];
  let t = 0; shots = []; CUES.length = 0;
  list.forEach(([min, lines, draw], i) => {
    let end = 0; const said = [];
    for (const [k, at] of lines) { const start = at || end + 0.35, d = voix[k] || 2; said.push({ k, start, d }); end = start + d; }
    const d = Math.max(min, end + 0.6);
    for (const l of said) cue(t + l.start, `voix/${l.k}.mp3`, 1);
    shots.push({ n: i + 1, t0: t, d, said, draw }); t += d;
  });
  DUR = t;
  const at = (n, dt) => shots[n - 1].t0 + dt;
  cue(at(2, 1.6), 'levier', 0.7); cue(at(3, 0.15), 'apparait', 0.7); cue(at(4, 1.4), 'ploc', 0.8); cue(at(5, 0.15), 'apparait', 0.7);
  cue(at(6, 0.2), 'ting', 0.6); cue(at(7, 1.0), 'levier', 0.8); cue(at(7, 1.3), 'grandit', 0.9); cue(at(8, shots[7].d - 1.0), 'craque', 0.8);
  cue(at(9, 0.55), 'fracas', 1); cue(at(10, shots[9].d - 1.6), 'levier', 0.8); cue(at(10, shots[9].d - 1.3), 'apparait', 0.7);
  cue(at(11, 2.0), 'bong', 1); cue(at(14, 2.2), 'bong', 0.9);
  cue(0, 'musique', 0.22); cue(at(13, 0), 'fanfare', 0.5);
}

export async function load(img) {
  voix = await (await fetch('/' + DIR + 'intro_ingame/voix.json', { cache: 'no-store' })).json();
  const font = new FontFace('Sous', `url(/${DIR}VT323-Regular.ttf)`); await font.load(); document.fonts.add(font);
  plan();
  const im = Object.fromEntries(await Promise.all(Object.entries(SPR).map(async ([k, n]) => [k, await img(`${DIR}spr/${n}.png`)])));
  im.bg = await img(DIR + 'intro_ingame/salle_90.png');
  return im;
}

/* ---------- briques ---------- */
function put(c, im, x, y, { flip = false, sx = 1, sy = 1, rot = 0, alpha = 1, k = 1 } = {}) {
  const w = im.width * k, h = im.height * k;
  c.save(); c.globalAlpha = alpha; c.translate(Math.round(x), Math.round(y)); c.rotate(rot); c.scale((flip ? -1 : 1) * sx, sy); c.drawImage(im, -w / 2, -h, w, h); c.restore();
}
function shadow(c, x, y, rx, a = 0.45) { c.fillStyle = `rgba(8,4,10,${a})`; c.beginPath(); c.ellipse(x, y - 1, rx, rx * 0.16, 0, 0, 7); c.fill(); }
function char(c, im, x, y, o = {}) { shadow(c, x, y, im.width * 0.34); put(c, im, x, y, o); }
/* respiration, et petit rebond quand il parle */
const live = (ctx, who, phase = 0) => {
  const talk = ctx.said.some(l => l.k[0] === who && ctx.t >= l.start && ctx.t < l.start + l.d);
  return { sy: 1 + 0.008 * Math.sin(ctx.g * 2.3 + phase) + (talk ? 0.022 * Math.abs(Math.sin(ctx.g * 9.5)) : 0), rot: talk ? 0.018 * Math.sin(ctx.g * 4.6) : 0 };
};
function dust(c, x, y, age, seed, n = 40, spread = 70) {
  if (age < 0 || age > 1.3) return;
  for (let i = 0; i < n; i++) {
    const dir = rnd(seed + i) < 0.5 ? -1 : 1, b = rnd(seed + i + 50);
    const px = x + dir * (6 + b * spread) * ease(age * 1.5), py = y - 2 - rnd(seed + i + 90) * 30 * Math.sin(clamp(age / 1.3) * 3.1);
    c.fillStyle = `rgba(${165 + b * 40 | 0},${145 + b * 30 | 0},${120 + b * 20 | 0},${clamp(1 - age / 1.3).toFixed(2)})`; c.fillRect(px | 0, py | 0, b > 0.6 ? 4 : 2, b > 0.6 ? 3 : 2);
  }
}
/* apparition sur le socle : colonne de lumière et pixels qui montent */
function appear(c, im, x, y, t, o = {}) {
  const u = clamp(t / 0.55);
  if (t < 0) return;
  if (u < 1) {
    c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(120,190,255,${0.5 * (1 - u)})`; c.fillRect(x - 30 * (1 - u) - 4, 0, 60 * (1 - u) + 8, y); c.restore();
    c.save(); c.beginPath(); c.rect(x - im.width, y - im.height * ease(u), im.width * 2, im.height); c.clip(); put(c, im, x, y, o); c.restore();
  } else put(c, im, x, y, o);
  if (t < 1) for (let i = 0; i < 36; i++) { const a = clamp(t * (0.8 + rnd(i))); c.fillStyle = `rgba(170,220,255,${1 - a})`; c.fillRect((x + (rnd(i + 3) - 0.5) * 70) | 0, (y - a * 110 * rnd(i + 7)) | 0, 2, 2); }
}
function room(c, ctx, { bucket = true, lever = 0 } = {}) {
  c.drawImage(ctx.im.bg, 0, 0, W, H);
  c.save(); c.translate(307, 155); c.rotate(lever); c.drawImage(ctx.im.levier, -ctx.im.levier.width / 2, -ctx.im.levier.height); c.restore();
  if (bucket) put(c, ctx.im.seau, 209, 41);
}
/* places (réglées par Stéphan le 13/12) */
const YX = 133, YY = 248, AX = 277, AY = 250, NX = 433, NY = 291, DX = 209, DY = 190;
const narr = (c, ctx) => put(c, ctx.im.narr, NX, NY, live(ctx, 'n'));
const duo = (c, ctx, o = {}) => {
  char(c, ctx.im.yann, o.yx ?? YX, o.yy ?? YY, live(ctx, 'y'));
  char(c, ctx.im.arnaud, o.ax ?? AX, o.ay ?? AY, { flip: true, ...live(ctx, 'a', 1) });
};
/* Yann au levier : Arnaud s'écarte */
const auLevier = (c, ctx, pull) => {
  char(c, ctx.im.arnaud, 356, 250, { flip: true, ...live(ctx, 'a', 1) });
  char(c, ctx.im.yMain, 276, 214, { ...live(ctx, 'y'), rot: -0.12 * pull });
};
/* caméra : [zoom, centre x, centre y] */
const cam = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
const WIDE = [1, 240, 135];

/* ---------- les plans ---------- */
function s1(c, ctx) { room(c, ctx); duo(c, ctx); narr(c, ctx); return cam(WIDE, [1.1, 232, 142], ease(ctx.t / ctx.d)); }
function s2(c, ctx) { const p = ease((ctx.t - 1.6) / 0.4); room(c, ctx, { lever: 0.6 * p }); auLevier(c, ctx, p); return cam([1.7, 292, 160], [1.8, 292, 158], ctx.t / ctx.d); }
function s3(c, ctx) { room(c, ctx); shadow(c, DX, DY, 22); appear(c, ctx.im.elfe, DX, DY, ctx.t - 0.15, live(ctx, 'z')); duo(c, ctx); return cam([1.55, 205, 165], [1.7, 205, 158], ctx.t / ctx.d); }
function s4(c, ctx) {
  room(c, ctx); put(c, ctx.im.elfe, DX, DY); duo(c, ctx);
  const f = ctx.t - 0.7;                                   /* l'oreille se détache et tombe */
  const ex = DX - 9, ey = DY - ctx.im.elfe.height + 14, fall = clamp(f / 0.7);
  const x = ex - 14 * fall, y = f < 0 ? ey : lerp(ey, DY - 2, fall * fall);
  c.fillStyle = '#e8b48c'; c.save(); c.translate(x, y); c.rotate(f > 0 && fall < 1 ? f * 9 : -0.5); c.beginPath(); c.moveTo(-9, 2); c.lineTo(3, -5); c.lineTo(4, 4); c.fill(); c.strokeStyle = '#5a2e1c'; c.lineWidth = 1; c.stroke(); c.restore();
  if (ctx.t < 2.2) return [3.4, DX - 8, lerp(ey + 12, DY - 22, ease((ctx.t - 0.8) / 0.7))];
  return cam([1.7, AX - 10, 168], [1.8, AX - 10, 166], (ctx.t - 2.2) / (ctx.d - 2.2));
}
function s5(c, ctx) { room(c, ctx); shadow(c, DX, DY + 2, 30); appear(c, ctx.im.foreur, DX, DY + 2, ctx.t - 0.15); duo(c, ctx); return cam([1.75, 200, 150], [1.9, 200, 140], ctx.t / ctx.d); }
function s6(c, ctx) {
  room(c, ctx); shadow(c, DX, DY + 2, 30); put(c, ctx.im.foreurT, DX, DY + 2); duo(c, ctx);
  if (ctx.t > 0.2 && ctx.t < 0.7) { const r = 7 * (1 - (ctx.t - 0.2) / 0.5); c.strokeStyle = '#fff'; c.beginPath(); c.moveTo(DX - r, DY - 5); c.lineTo(DX + r, DY - 5); c.moveTo(DX, DY - 5 - r); c.lineTo(DX, DY - 5 + r); c.stroke(); }
  return cam([1.5, 214, 146], [1.6, 220, 148], ease(ctx.t / ctx.d));
}
function s7(c, ctx) {
  if (ctx.t < 1.1) { room(c, ctx, { lever: -0.2 + 1.1 * ease((ctx.t - 0.8) / 0.3) }); auLevier(c, ctx, ease((ctx.t - 0.8) / 0.3)); return [2.6, 295, 160]; }
  const u = ease((ctx.t - 1.3) / 1.4), sh = u > 0 && u < 1 ? 3 : 0;
  room(c, ctx, { lever: 0.9 }); shadow(c, DX, DY, 20 + 40 * u);
  put(c, ctx.im.geant, DX + Math.sin(ctx.g * 60) * sh, DY, { k: lerp(0.5, 1, u) }); duo(c, ctx);
  return [1, 240 + Math.sin(ctx.g * 71) * sh, 135 + Math.cos(ctx.g * 53) * sh];
}
function s8(c, ctx) {
  room(c, ctx); shadow(c, DX, DY, 60);
  const w = ease((ctx.t - 2.5) / (ctx.d - 2.5));
  put(c, ctx.im.geant, DX, DY, { rot: Math.sin(ctx.g * 3.1) * 0.075 * w }); duo(c, ctx);
  return cam([1.65, AX - 14, 170], [1.1, 238, 132], ease((ctx.t - ctx.d * 0.55) / 1.2));
}
function s9(c, ctx) {
  room(c, ctx);
  const fall = clamp(ctx.t / 0.55);
  if (fall < 1) { shadow(c, DX, DY, 60); put(c, ctx.im.geant, DX - 20 * fall, DY + 30 * fall * fall, { rot: -1.35 * fall * fall }); }
  else { shadow(c, DX - 4, 232, 90); put(c, ctx.im.geantSol, DX - 4, 232); }
  duo(c, ctx, { yx: 66, ax: 362 });
  dust(c, DX - 4, 232, ctx.t - 0.55, 10, 110, 190);
  const sh = ctx.t > 0.55 && ctx.t < 1.1 ? 6 * (1 - (ctx.t - 0.55) / 0.55) : 0;
  return [1, 240 + Math.sin(ctx.g * 90) * sh, 135 + Math.cos(ctx.g * 77) * sh];
}
function s10(c, ctx) {
  const pull = ease((ctx.t - (ctx.d - 1.6)) / 0.3), ap = ctx.t - (ctx.d - 1.3);
  room(c, ctx, { lever: 0.9 - 0.45 * pull });
  if (ap >= 0) { shadow(c, DX, DY, 18); appear(c, ctx.im.hero, DX, DY, ap); }
  char(c, ctx.im.yann, YX, YY, live(ctx, 'y'));
  char(c, ctx.im.arnaud, 290, 222, { ...live(ctx, 'a', 1) });
  if (ctx.t < ctx.d - 1.7) return cam([1.65, 296, 156], [1.72, 296, 154], ctx.t / ctx.d);
  return cam([1.6, 248, 165], [1.7, 230, 160], ease(ap));
}
function s11(c, ctx) {
  const hit = 2.0, f = clamp((ctx.t - 1.45) / (hit - 1.45)), headY = DY - ctx.im.hero.height + 26;
  room(c, ctx, { bucket: false, lever: 0.45 }); duo(c, ctx); shadow(c, DX, DY, 20);
  if (ctx.t < hit) {
    put(c, ctx.im.hero, DX, DY, { sy: 1 + 0.008 * Math.sin(ctx.g * 2) });
    const wob = ctx.t > 0.7 && ctx.t < 1.45 ? Math.sin(ctx.t * 34) * 0.16 : 0;      /* le seau vacille, puis tombe */
    put(c, ctx.im.seau, DX, lerp(41, headY, f * f), { rot: wob + f * Math.PI });
  } else {
    const a = ctx.t - hit, sq = a < 0.25 ? 0.14 * (1 - a / 0.25) : 0;
    put(c, ctx.im.heroSeau, DX, DY, { sy: 1 - sq, sx: 1 + sq, rot: a < 0.7 ? Math.sin(a * 24) * 0.05 * (1 - a / 0.7) : 0 });
    dust(c, DX, DY - ctx.im.hero.height + 10, a, 77, 18, 30);
  }
  const sh = ctx.t > hit && ctx.t < hit + 0.3 ? 5 : 0;
  return [1.55, DX + 4 + Math.sin(ctx.g * 90) * sh, 118 + 22 * ease(f)];
}
function s12(c, ctx) {                                       /* trois portraits en trois cases */
  c.fillStyle = '#120d10'; c.fillRect(0, 0, W, H);
  [[ctx.im.pNarr, 'n', 8], [ctx.im.pYann, 'y', 166], [ctx.im.pArnaud, 'a', 324]].forEach(([im, who, x], i) => {
    const u = ease((ctx.t - i * 0.18) / 0.3); if (u <= 0) return;
    const y = 36 + (1 - u) * 30;
    c.save(); c.beginPath(); c.rect(x, y, 148, 190); c.clip();
    c.drawImage(ctx.im.bg, x - 4, -30, 480 * 1.3, 270 * 1.3); c.fillStyle = 'rgba(12,8,14,.55)'; c.fillRect(x, y, 148, 190);
    const o = live(ctx, who, i), k = Math.min(1, 190 / im.height);
    put(c, im, x + 74, y + 192, { sy: o.sy, rot: o.rot, k });
    c.restore(); c.strokeStyle = COL[who]; c.lineWidth = 2; c.strokeRect(x + 1, y + 1, 146, 188);
  });
  return WIDE;
}
function s13(c, ctx) {
  room(c, ctx, { bucket: false, lever: 0.45 }); shadow(c, DX, DY, 20); put(c, ctx.im.heroSeau, DX, DY); duo(c, ctx); narr(c, ctx);
  c.fillStyle = `rgba(8,5,12,${0.78 * ease(ctx.t / 0.5)})`; c.fillRect(0, 0, W, H);
  return WIDE;
}
function s14(c, ctx) {
  room(c, ctx, { bucket: false, lever: 0.45 });
  const u = clamp((ctx.t - 0.4) / 1.8), back = clamp((ctx.t - 2.2) / 0.5);
  const x = lerp(DX, 372, u) - 16 * ease(back), y = lerp(DY, 214, u) - (u > 0 && u < 1 ? Math.abs(Math.sin(ctx.t * 11)) * 4 : 0);
  duo(c, ctx, { yx: 120, ax: 262 });
  shadow(c, x, 214, 20); put(c, ctx.im.heroSeau, x, y, { flip: false, rot: u > 0 && u < 1 ? Math.sin(ctx.t * 11) * 0.05 : -0.16 * ease(back) });
  dust(c, 388, 120, ctx.t - 2.2, 33, 20, 24);
  narr(c, ctx);
  const sh = ctx.t > 2.2 && ctx.t < 2.45 ? 4 : 0;
  return [1.12 + 0.1 * ease(u), 262 + Math.sin(ctx.g * 90) * sh, 150];
}

/* ---------- image finale ---------- */
let world = null;
export function draw(c, im, g) {
  if (!world) { world = document.createElement('canvas'); world.width = W; world.height = H; }
  const s = shots.find(s => g >= s.t0 && g < s.t0 + s.d) || shots[shots.length - 1];
  const ctx = { im, g, t: g - s.t0, d: s.d, said: s.said }, w = world.getContext('2d');
  w.setTransform(1, 0, 0, 1, 0, 0); w.imageSmoothingEnabled = false; w.clearRect(0, 0, W, H);
  const [z, cx, cy] = s.draw(w, ctx);
  const sw = W / z, sh = H / z, sx = clamp(cx - sw / 2, 0, W - sw), sy = clamp(cy - sh / 2, 0, H - sh);
  c.imageSmoothingEnabled = false; c.fillStyle = '#000'; c.fillRect(0, 0, 960, 540); c.drawImage(world, sx, sy, sw, sh, 0, 0, 960, 540);
  c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
  const text = (str, x, y, size, col) => { c.font = `${size}px Sous`; c.lineWidth = size / 6; c.strokeStyle = '#140b10'; c.strokeText(str, x, y); c.fillStyle = col; c.fillText(str, x, y); };
  if (s.n === 13) {
    const a = ease((ctx.t - 0.5) / 0.6); c.globalAlpha = a;
    text('LE SEAU DE RIVEBOIS', 480, 265, 96, '#f4d27a'); text('Deux saisons', 480, 335, 46, '#f2e2d0'); c.globalAlpha = 1;
  }
  const l = s.said.find(l => ctx.t >= l.start && ctx.t < l.start + l.d + 0.35);
  if (l && s.n !== 13) {
    const lines = TXT[l.k].replace(/\n/g, ' ').match(/.{1,54}(\s|$)/g).map(x => x.trim()), y0 = s.n === 12 ? 505 : 46;
    lines.forEach((str, i) => text(str, 480, y0 + i * 34, 36, COL[l.k[0]]));
  }
  const fade = Math.max(1 - g / 0.35, (g - (DUR - 0.5)) / 0.5);
  if (fade > 0) { c.fillStyle = `rgba(0,0,0,${clamp(fade)})`; c.fillRect(0, 0, 960, 540); }
}
