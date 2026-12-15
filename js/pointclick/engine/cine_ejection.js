/* Cinématique « crachés par le portail » (intro) : Yann puis Arnaud jaillissent d'un portail d'Oblivion dans la salle de création.
   Tout est fonction du temps `t` (aucun état caché) : la même image sort dans le jeu et à la capture (dev/tools/intro_ingame/capture.py).
   Rendu 90 (480 × 270). Perspective mesurée sur la salle 3D : un humain de 1,80 m fait 1,2 × (y_pieds − 147) px. */
const W = 480, H = 270;
export const DUR = 9;
const DIR = 'assets/pointclick/';
export const FILES = {
  bg: 'intro_ingame/salle_90.png', levier: 'spr/ei_levier.png', portail: 'spr/ei_portail.png',
  yVol: 'spr/ei_yann_vol.png', ySol: 'spr/ei_yann_sol.png', yAssis: 'spr/ei_yann_assis.png', yDebout: 'spr/ei_yann_debout.png',
  aVol: 'spr/ei_arnaud_vol.png', aSol: 'spr/ei_arnaud_sol.png', aDebout: 'spr/ei_arnaud_34.png'
};
export const load = img => Promise.all(Object.entries(FILES).map(async ([k, p]) => [k, await img(DIR + p)])).then(Object.fromEntries);
/* instants (s) : repris par la bande-son */
export const T = { open: 0.5, yOut: 1.7, yHit: 2.45, aOut: 3.2, aHit: 3.95, close: 4.7, ySit: 5.3, yUp: 6.6, aUp: 7.3 };

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const K = y => 1.25 * 1.2 * (y - 147) / 94;          /* 1,25 : réglage de Stéphan du 13/12 (Yann 123 px, Arnaud 132 px) */
const PX = 62, PY = 232, PC = 165;                     /* portail : pied et hauteur du centre */

/* sprite posé par son bas-centre ; sx/sy : écrasement-étirement */
function put(c, im, x, y, { k = 1, rot = 0, flip = false, sx = 1, sy = 1, alpha = 1 } = {}) {
  if (!im) return;
  const w = im.width * k, h = im.height * k;
  c.save(); c.globalAlpha = alpha;
  c.translate(Math.round(x), Math.round(y - h / 2)); c.rotate(rot); c.scale((flip ? -1 : 1) * sx, sy);
  c.drawImage(im, -w / 2, -h / 2 + h * (1 - sy) / (2 * sy), w, h); c.restore();
}
function shadow(c, x, y, rx, a) {
  c.save(); c.fillStyle = `rgba(8,4,10,${a})`; c.beginPath(); c.ellipse(x, y - 1, rx, rx * 0.16, 0, 0, 7); c.fill(); c.restore();
}
function dust(c, x, y, age, seed, n = 26) {
  if (age < 0 || age > 0.9) return;
  for (let i = 0; i < n; i++) {
    const a = rnd(seed + i), b = rnd(seed + i + 50), dir = a < 0.5 ? -1 : 1;
    const px = x + dir * (8 + b * 46) * ease(age / 0.9 * 1.6), py = y - 2 - rnd(seed + i + 90) * 16 * Math.sin(clamp(age / 0.9) * 3.1);
    const s = age < 0.45 ? 3 : 2;
    c.fillStyle = `rgba(${168 + b * 40 | 0},${146 + b * 30 | 0},${122 + b * 20 | 0},${(0.85 - age).toFixed(2)})`;
    c.fillRect(px | 0, py | 0, s, s);
  }
}
function portal(c, im, t, open) {
  if (open <= 0) return;
  const k = 1.12, w = im.width * k, h = im.height * k, cy = PY - h / 2;
  const s = open < 1 ? open * (1 + 0.25 * Math.sin(open * 3.14)) : 1;
  c.save(); c.translate(PX, cy); c.scale(s, s);
  c.drawImage(im, -w / 2, -h / 2, w, h);
  /* le tourbillon tourne : seul l'intérieur de l'anneau, tourné dans son ellipse */
  const rx = w * 0.33, ry = h * 0.36;
  c.save(); c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, 7); c.clip();
  c.scale(1, ry / rx); c.rotate(t * 2.6); c.scale(1.18, 1.18 * rx / ry); c.drawImage(im, -w / 2, -h / 2, w, h); c.restore();
  c.globalCompositeOperation = 'lighter';
  const g = c.createRadialGradient(0, 0, 4, 0, 0, rx * 1.5);
  g.addColorStop(0, `rgba(255,150,50,${0.28 + 0.14 * Math.sin(t * 11)})`); g.addColorStop(1, 'rgba(255,60,0,0)');
  c.fillStyle = g; c.fillRect(-rx * 1.6, -ry * 1.6, rx * 3.2, ry * 3.2);
  c.restore();
  for (let i = 0; i < 34; i++) {                       /* braises qui s'échappent */
    const life = (t * (0.5 + rnd(i) * 0.7) + rnd(i + 3)) % 1;
    const px = PX + (rnd(i + 7) - 0.5) * w * s + life * 46 * (rnd(i + 9) - 0.2), py = cy + (rnd(i + 11) - 0.5) * h * s - life * 26;
    c.fillStyle = `rgba(255,${120 + rnd(i + 5) * 110 | 0},40,${(1 - life).toFixed(2)})`; c.fillRect(px | 0, py | 0, rnd(i + 2) > 0.7 ? 2 : 1, 1);
  }
}
/* vol en cloche depuis le cœur du portail jusqu'au point de chute, puis rebond et glissade */
function flight(c, t, out, hit, x1, y1, vol, sol, rotA, seed) {
  if (t < out) return false;
  if (t < hit) {
    const u = (t - out) / (hit - out), g = clamp(u * 4);
    const x = lerp(PX + 8, x1, u), y = lerp(PC + 24, y1, u * u) - Math.sin(u * Math.PI) * 30;
    shadow(c, x, y1, 26 * u + 6, 0.35 * u);
    put(c, vol, x, y, { k: K(y1) * (0.35 + 0.65 * g), rot: lerp(rotA, -rotA * 0.6, u) });
    return true;
  }
  const a = t - hit, bounce = a < 0.28 ? Math.sin(a / 0.28 * Math.PI) * 9 : 0, slide = 20 * ease(a / 0.5);
  const sq = a < 0.12 ? 1 - 0.18 * (1 - a / 0.12) : 1;
  shadow(c, x1 + slide, y1, 34, 0.45);
  put(c, sol, x1 + slide, y1 - bounce, { k: K(y1), sy: sq, sx: 2 - sq });
  dust(c, x1 + slide, y1, a, seed);
  return true;
}

export function draw(c, im, t) {
  c.imageSmoothingEnabled = false;
  /* secousse aux chutes et à l'ouverture */
  let shake = 0;
  for (const [h, a] of [[T.open, 2], [T.yHit, 5], [T.aHit, 4]]) if (t >= h && t < h + 0.3) shake += a * (1 - (t - h) / 0.3);
  c.save(); c.translate(Math.round(Math.sin(t * 90) * shake), Math.round(Math.cos(t * 77) * shake * 0.6));
  c.drawImage(im.bg, 0, 0, W, H);
  put(c, im.levier, 307, 156);

  const open = ease((t - T.open) / 0.8) * (1 - ease((t - T.close) / 0.55));
  if (open > 0) {                                        /* la salle s'embrase */
    c.save(); c.globalCompositeOperation = 'lighter';
    const g = c.createRadialGradient(PX, PC, 10, PX, PC, 260);
    g.addColorStop(0, `rgba(255,80,20,${(0.26 + 0.06 * Math.sin(t * 13)) * open})`); g.addColorStop(1, 'rgba(255,40,0,0)');
    c.fillStyle = g; c.fillRect(-8, -8, W + 16, H + 16); c.restore();
    shadow(c, PX, PY, 42 * open, 0.5);
  }
  portal(c, im.portail, t, open);

  /* Arnaud (chute à gauche, se relève en dernier, tourné vers Yann) */
  const AX = 160, AY = 250, YX = 300, YY = 246;
  const drawArnaud = () => {
    if (t >= T.aUp) {
      const u = clamp((t - T.aUp) / 0.35), sy = 0.72 + 0.28 * ease(u) + 0.05 * Math.sin(u * Math.PI);
      shadow(c, AX + 20, AY, 18, 0.45); put(c, im.aDebout, AX + 20, AY, { k: K(AY), sy: sy + 0.008 * Math.sin(t * 2.4) });
      dust(c, AX + 20, AY, t - T.aUp, 300, 10);
    } else flight(c, t, T.aOut, T.aHit, AX, AY, im.aVol, im.aSol, 0.35, 200);
  };
  /* Yann : au sol, assis, debout tourné vers Arnaud */
  const drawYann = () => {
    if (t >= T.yUp) {
      const u = clamp((t - T.yUp) / 0.35), sy = 0.72 + 0.28 * ease(u) + 0.05 * Math.sin(u * Math.PI);
      shadow(c, YX, YY, 18, 0.45); put(c, im.yDebout, YX, YY, { k: K(YY), flip: true, sy: sy + 0.008 * Math.sin(t * 2.1 + 1) });
      dust(c, YX, YY, t - T.yUp, 400, 10);
    } else if (t >= T.ySit) {
      const u = clamp((t - T.ySit) / 0.25);
      shadow(c, YX, YY, 30, 0.45); put(c, im.yAssis, YX, YY, { k: K(YY), sy: 0.85 + 0.15 * ease(u), flip: t > T.ySit + 0.75 });   /* il cherche autour de lui */
    } else flight(c, t, T.yOut, T.yHit, YX - 40, YY, im.yVol, im.ySol, -0.4, 100);
  };
  drawYann(); drawArnaud();
  c.restore();
  if (t < 0.4) { c.fillStyle = `rgba(0,0,0,${1 - t / 0.4})`; c.fillRect(0, 0, W, H); }
}
