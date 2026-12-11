/* Visage du narrateur (04/12/2026) : médaillon en haut à gauche, à côté de son texte, tant qu'il parle (narrate() et say('narr', …)).
   Portraits de Stéphan en pixel art, tools/gen_narrateur.sh puis narrateur_build.py : assets/pointclick/narr/<s1|s2>/<expression>_<état>.png,
   état 0 = bouche fermée, 1 = entrouverte, 2 = grande ouverte, b = yeux fermés. Version s1 (années 90, petite image agrandie au pixel)
   en saison 1 et dans la saison 2 rendue « années 90 » ; version s2 (années 2000, lissée) sinon.
   Bouche : volume de la voix en cours, mesuré sur le mp3 joué (décodé une fois, enveloppe à 50 images/s) ; sans voix ou sans mesure
   possible (fichier ouvert hors serveur), battement de syllabes simulé pendant la durée du texte. Clignements au hasard. Expression par réplique. */
const EXPR = ['neutral', 'brow', 'smirk', 'weary', 'surprise'], STATES = ['0', '1', '2', 'b'];
const FPS = 50;
/* gestes (tools/gen_narrateur_gestes.sh) : de temps en temps, il se sert de ses mains en parlant, mains près du visage (dans le cadre) ;
   images g_<geste>_<0|1|2>.png, la bouche continue de suivre la voix pendant le geste */
const GEST = ['point', 'shrug', 'facepalm', 'chin', 'glasses', 'finger'];
const GEST_BY_EXPR = { neutral: ['finger', 'point', 'chin'], brow: ['glasses', 'chin', 'point'], smirk: ['point', 'finger', 'glasses'], weary: ['facepalm', 'shrug'], surprise: ['shrug', 'finger'] };
const GEST_BY_KEY = { 'nar.fail': 'facepalm', 'nar.idle': 'shrug', 'nar.back': 'point' };   /* geste imposé pour une réplique ; sinon au hasard */
const GEST_P = 0.45;   /* part des répliques assez longues (2,4 s et plus) qui ont un geste */
export function gestFor(key, expr, dur, rnd = Math.random) {
  if (key && GEST_BY_KEY[key]) return GEST_BY_KEY[key];
  if (dur < 2.4 || rnd() > GEST_P) return null;
  const L = GEST_BY_EXPR[expr] || GEST; return L[Math.floor(rnd() * L.length)];
}
/* expression par clé de réplique (exacte), puis par motif ; défaut : neutre */
const BY_KEY = {
  'nar.lit': 'surprise', 'nar.back': 'smirk', 'nar.idle': 'weary', 'wink.dexter': 'brow',
};
const BY_RULE = [
  [/^nar\.fail/, 'weary'], [/\.idle\d*$/, 'weary'], [/\.enter$/, 'smirk'], [/^wink\./, 'smirk'], [/^nar\.lit/, 'surprise'],
  [/(wow|surpri|oh)\b/i, 'surprise'], [/\.narr$/, 'brow'], [/\.end\./, 'smirk'],
];
export function exprFor(key) {
  if (!key) return 'neutral'; if (BY_KEY[key]) return BY_KEY[key];
  for (const [re, e] of BY_RULE) if (re.test(key)) return e;
  let h = 0; for (const c of key) h = (h * 31 + c.charCodeAt(0)) >>> 0;   /* sinon : une expression stable par réplique, neutre une fois sur deux */
  return h % 2 ? 'neutral' : ['brow', 'smirk', 'weary'][(h >> 1) % 3];
}
const envs = new Map();   /* adresse du mp3 -> Promise<Uint8Array | null> (volume 0-255 par 1/50 s) */
let actx = null;
function envelope(url) {
  if (envs.has(url)) return envs.get(url);
  const p = fetch(url).then(r => r.ok ? r.arrayBuffer() : null).then(buf => {
    if (!buf) return null; actx = actx || new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 1, 22050);
    return actx.decodeAudioData(buf);
  }).then(ab => {
    if (!ab) return null; const d = ab.getChannelData(0), hop = Math.round(ab.sampleRate / FPS), n = Math.ceil(d.length / hop), v = new Float32Array(n); let mx = 1e-4;
    for (let i = 0; i < n; i++) { let s = 0; const a = i * hop, b = Math.min(d.length, a + hop); for (let j = a; j < b; j++) s += d[j] * d[j]; v[i] = Math.sqrt(s / Math.max(1, b - a)); if (v[i] > mx) mx = v[i]; }
    const o = new Uint8Array(n); for (let i = 0; i < n; i++) o[i] = Math.min(255, Math.round(255 * v[i] / (mx * 0.8))); return o;
  }).catch(() => null);
  envs.set(url, p); return p;
}

export class NarrFace {
  constructor(g) {
    this.g = g; this.el = document.createElement('div'); this.el.className = 'pc-nface'; this.cv = document.createElement('canvas'); this.el.append(this.cv);
    this.cx = this.cv.getContext('2d'); this.on = null; this.ver = null; this.drawn = '';
  }
  ver_() { const g = this.g; return g.scene && g.scene.hd && !g.s2retro ? 's2' : 's1'; }
  img(e, s) { return this.g.imgs[`assets/pointclick/narr/${this.ver}/${e}_${s}.png`]; }
  preload() { for (const v of ['s1', 's2']) { for (const e of EXPR) for (const s of STATES) this.g.img(`assets/pointclick/narr/${v}/${e}_${s}.png`); for (const k of GEST) for (const s of '012') this.g.img(`assets/pointclick/narr/${v}/g_${k}_${s}.png`); for (const k of 'rl') for (const s of STATES) this.g.img(`assets/pointclick/narr/${v}/side_${k}_${s}.png`); } }
  /* b = bulle de texte (le médaillon reste tant qu'elle est affichée), au = voix (ou null), key = clé de la réplique,
     side = 'r' | 'l' quand il répond à un personnage (tête tournée vers lui ; sur une longue réplique, il revient ensuite vers le joueur) */
  show(b, au, key, text, side) {
    const g = this.g; if (!this.el.isConnected) g.ov.append(this.el);
    this.ver = this.ver_(); this.el.classList.toggle('s1', this.ver === 's1'); this.el.classList.toggle('s2', this.ver === 's2');
    const e = exprFor(key); this.on = { b, au, e, t0: g.now, dur: Math.max(1.7, (text || '').length * 0.06), env: null, m: 0, mT: 0, blink: 0, nextBlink: g.now + 1 + Math.random() * 2.5 };
    const D = this.on.dur;
    if (side) this.on.side = { k: side, t2: D > 3.6 ? g.now + D * (0.45 + Math.random() * 0.2) : Infinity };   /* tourné vers le personnage, puis vers le joueur */
    const gk = (!side || D > 5) && gestFor(key, e, side ? D * 0.4 : D); if (gk) { const t1 = (side ? this.on.side.t2 : g.now) + 0.3 + Math.random() * 0.9; this.on.gest = { k: gk, t1, t2: t1 + 1.6 + Math.random() * 1.1 }; }
    b.classList.add('pc-nb'); b.dataset.nom = g.lang === 'fr' ? 'NARRATEUR' : 'NARRATOR'; const on = this.on;
    if (au && au.src) envelope(au.src).then(v => { on.env = v; });
    this.el.classList.add('show'); this.drawn = '';
  }
  hide() { if (!this.on) return; this.on = null; this.el.classList.remove('show'); }
  update() {
    const g = this.g, o = this.on; if (!o) return;
    if (!o.b.isConnected) { this.hide(); return; }
    const t = g.now, au = o.au, playing = au && !au.paused && !au.ended && !au.error;
    let lv = 0;
    if (playing && o.env) { const i = Math.floor(au.currentTime * FPS); lv = ((o.env[i] || 0) + (o.env[i + 1] || 0)) / 510; }
    else if (playing && !o.env) lv = 0.25 + 0.6 * Math.abs(Math.sin(t * 13.7) * Math.sin(t * 5.3));   /* mesure pas encore prête */
    else if (!au && t - o.t0 < o.dur) lv = Math.max(0, Math.sin(t * 15.1) * Math.sin(t * 6.7 + 1));   /* voix coupée : syllabes simulées */
    const want = lv < 0.16 ? 0 : lv < 0.48 ? 1 : 2;
    if (want !== o.m && t - o.mT > 0.06) { o.m = want; o.mT = t; }   /* chaque position de bouche tient au moins 60 ms */
    if (t > o.nextBlink) { o.blink = t + 0.13; o.nextBlink = t + 2 + Math.random() * 3.5; }
    const G = o.gest, gi = G && t >= G.t1 && t < G.t2 && this.img('g_' + G.k, String(o.m));
    const sd = !gi && o.side && t < o.side.t2 && this.img('side_' + o.side.k, '0'), sdOk = sd && sd.width;
    const st = gi ? String(o.m) : t < o.blink && o.m === 0 ? 'b' : String(o.m), ex = gi && gi.width ? 'g_' + G.k : sdOk ? 'side_' + o.side.k : o.e;   /* pendant un geste : pas de clignement */
    const im = this.img(ex, st) || this.img(ex, '0') || this.img('neutral', st) || this.img('neutral', '0');
    const id = this.ver + ex + st;
    if (im && im.width && id !== this.drawn) {
      if (this.cv.width !== im.width) { this.cv.width = im.width; this.cv.height = im.height; }
      this.cx.clearRect(0, 0, im.width, im.height); this.cx.drawImage(im, 0, 0); this.drawn = id;
    }
  }
}
