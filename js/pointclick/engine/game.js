/* Moteur du jeu d'aventure : scènes, déplacements, verbes, inventaire, dialogues, scripts, sauvegarde.
   Canvas 2D 480×270 (16:9) mis à l'échelle ; l'interface se pose PAR-DESSUS la scène, sans bandeau : pièce des verbes (appui long,
   dessinée en pixel art sur un canvas d'interface à la même résolution), besace et tiroir d'inventaire, étiquette sous le curseur,
   bulles en HTML. Clic court = aller, clic maintenu = pièce des verbes, clic droit = besace (ou reposer l'objet tenu). */
import { Scaler } from './scaler.js';
import { Loading } from './loading.js';
import { COIN, drawCoin, coinSector, drawCharge, crossCursor, itemCursor, bagCanvas } from './coin.js';
import { updateWinks, drawWinks } from './winks.js';
import { updateGlass, drawGlass } from './glass.js';
import { buildSky, drawSky, startNight, updateNight, drawNight, wakeNight, IDLE_NIGHT } from './night.js';
import { lang } from '../host.js';
import { Walk, hitPoly } from './walk.js';
import { snd } from './sound.js';
import { store, sfx } from '../host.js';
import { light, getAch, BLINDS, reach, reached, award } from './ach.js';
import { CHAPTERS } from '../scenes/index.js';
import { loadLang, makeT } from './lang.js';
import { hasSave, loadSave, writeSave, clearSave } from './save.js';
import { makeAmbient } from './ambient.js';
import { playIntro, preloadIntro } from './intro.js';
import { TitleArt, buildMenu } from './title.js';
import { rubLamp } from './genie.js';
import { lofi } from './lofi.js';
import { NarrFace } from './narrface.js';   /* visage du narrateur, en haut à gauche quand il parle */
import { updateFx2, drawFx2, drawFxBack, twinkle, shout } from './fx2.js';
import { drawLightFx } from './lightfx.js';   /* lumière tramée (rendus 90 et 2000), réglages : data/lightfx.js */
import * as SH from '../data/sheets.js';
import * as S2 from '../data/sheets_s2.js';
import { CHAPTERS2 } from '../scenes/index.js';
import { ENVERS } from '../lang/s2_meta.js';
const { SPR, ITEMS } = SH, ANIM = SH.ANIM || {}, HERO = SH.HERO || null, SLEEP = SH.SLEEP || {}, FACE_L = SH.FACE_L || new Set();
Object.assign(ITEMS, S2.ITEMS);

export const W = 480, H = 270;
const HOLD_S = 0.32, CHARGE_S = 0.09, DRAWER_H = 46;   // appui long avant la pièce, délai avant l'anneau de chargement, hauteur du tiroir
const TXT = ['a', 'b', 'c', 'd'];
const S1_CARTES = ['rue', 'mill', 'meadow', 'market', 'gate', 'house', 'ford', 'wood', 'hall', 'party'];
/* premiers lieux de chaque épisode : l'écran reste noir dès le premier instant (jamais le décor avant l'écran titre), puis écran titre, réclame, épisode */
const EP_START = new Set([...S1_CARTES, 's2_11', 's2_12', 's2_13', 's2_14', 's2_15', 's2_16', 's2_17k', 's2_17g', 's2_18', 's2_19', 's2_19h', 's2_20', 's2_21', 's2_22', 's2_23', 's2_24', 's2_25', 's2_26', 's2_27', 's2_28']);   /* épisodes 1 à 10 : assets/pointclick/cards/ */
const COLORS = { hero: '#ffe08a', elf: '#d8c9a0', rider: '#ffe08a', merchant: '#ffa45c', guard: '#9ad0ff', horse: '#f0c890', hen: '#ffffff', blind_pot: '#e6e0a0', blind_sack: '#e6e0a0', blind_hat: '#e6e0a0', giant: '#ffb070', nazim: '#c9a8ff', farmer: '#9fe08a', pmerchant: '#ffa45c', pguard: '#9ad0ff', pgiant: '#ffb070', phorseman: '#ff9a5c', gguard: '#9ad0ff', horseman: '#ff9a5c', follower: '#ffb0c8', butterfly: '#9ad8ff', blind_cabbage: '#e6e0a0', blind_helmet: '#e6e0a0', blind_basket: '#e6e0a0', blind_boot: '#e6e0a0', blind_mushroom: '#e6e0a0', blind_banner: '#e6e0a0', blind_partyhat: '#e6e0a0', narr: '#cfe0ff', genie: '#8fd3ff', arnaud: '#9fe8b0', yann: '#ffb066', pelerin: '#e0c39a', sourciere: '#d9a0ff', interprete: '#fff0c0', colporteur: '#b8d88a', enqueteur: '#c8ccd8' };
Object.assign(COLORS, S2.COLORS);
const ENV = new Set(ENVERS);   /* répliques dites à l'envers (petit homme en rouge) : toujours sous-titrées, animations à l'envers */
/* densité d'une image : 2 pour la saison 2 (960 × 540), 1 sinon ; tailles en unités logiques (480 × 270) */
const isCheese = id => id.startsWith('cheese');
const dn = im => (im && im.dens) || 1, iw = im => im.width / dn(im), ih = im => im.height / dn(im);
/* saison 2 ouverte : fin de la saison 1 atteinte (ou chapitre 10 atteint, pour les parties d'avant le 27/11/2026), ou adresse avec ?s2 (essais en local) */
const TEASERS = { 1: 'assets/pointclick/teaser/s1_fr.mp4', 2: 'assets/pointclick/s2/teaser/teaser_fr.mp4', intro: 'assets/pointclick/teaser/intro_fr.mp4' };
const s2Open = () => store.get('pc.s1done', false) || reached().includes('party') || /[?&]s2\b/.test(location.search), s2All = () => /[?&]s2\b/.test(location.search);
class Cancel {}
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

const AMB = { rue: ['village', 0.5], mill: ['mill', 0.55], meadow: ['camp', 0.5], market: ['market', 0.55], gate: ['gate', 0.45], house: ['house', 0.55], ford: ['swamp', 0.5], wood: ['forest', 0.5], hall: ['hall', 0.45], party: ['party', 0.55] };
export class Game {
  constructor(root) {
    this.root = root; this.imgs = {}; this.st = null; this.scene = null; this.ents = []; this.hot = []; this.waiters = [];
    this.sel = null; this.hover = null; this.hoverItem = null; this.coin = null; this.press = null; this.invOpen = false; this.tok = 0; this.runTok = 0; this.locked = false; this.now = 0; this.fx = {};
    this.wk = null; this.night = null; this.sky = null; this.lastMove = 0; this._mx = null; this._my = null; this.nq = []; this.narr = null; this.lastNarr = -99; this.lastAct = 0; this.idleN = 0; this.sayAu = null; this.voiceOn = store.get('pc.voice', true); this.s2retro = store.get('pc.s2retro', false);
    this.bubbles = []; this.barks = []; this.choice = null; this.skip = false; this.alive = true; this.started = false; this.nextBlip = 0; this.mouse = [0, 0];
  }

  /* ───────── démarrage ───────── */
  async init() {
    this.loader = new Loading(this.root, !String(lang() || document.documentElement.lang).startsWith('en'));   /* écran de chargement, tout de suite */
    setTimeout(() => this.loader && this.loader.finish(), 40000);   /* garde-fou : jamais bloqué */
    await this.setLang(lang(), true);
    this.build(); this.root.append(this.loader.el); this.setTxt(store.get('pc.style', 'd')); this.setCmt(store.get('pc.cmt', true)); this.accTxt = store.get('pc.acctxt', true);
    await Promise.all(Object.values(SPR).map(n => this.img(`assets/pointclick/spr/${n}.png`)));
    try { this.animIdx = await (await fetch('assets/pointclick/anim/index.json')).json(); } catch { this.animIdx = {}; }
    try { this.sleepIdx = await (await fetch('assets/pointclick/sleep/index.json')).json(); } catch { this.sleepIdx = {}; }
    try { this.s2anim = await (await fetch('assets/pointclick/s2/anim.json')).json(); } catch { this.s2anim = {}; } this.s2ready = {};
    this.ro = new ResizeObserver(() => this.fit()); this.ro.observe(this.root); this.fit();
    this.last = performance.now(); const tick = t => { if (!this.alive) return; this.raf = requestAnimationFrame(tick); const dt = Math.min(0.05, (t - this.last) / 1000); this.last = t; try { this.update(dt); this.draw(); } catch (e) { console.error(e); } };
    this.raf = requestAnimationFrame(tick);
    try { this.yann = await (await import('./yann.js')).attach(this); } catch (e) { console.warn(e); }   /* second narrateur, qui coupe la parole au premier */
    this.showTitle();
    if (!store.get('pc.disc')) this.discAfterLoader();   /* avertissement de parodie : une seule fois, juste après l'écran de chargement */
  }
  async discAfterLoader() {
    for (let i = 0; i < 450 && this.alive && this.loader && this.loader.el.isConnected; i++) await new Promise(r => setTimeout(r, 100));
    if (this.alive && !this.discEl) this.showDisclaimer();
  }
  showDisclaimer() {
    if (this.discEl) return; store.set('pc.disc', true); const T = this.T;
    const d = el('div', 'pc-disc'), c = el('div', 'pc-dcard'), bar = el('i');
    c.append(el('h2', '', T('disc.title')), el('p', '', T('disc.1')), el('p', '', T('disc.2')), el('p', '', T('disc.v')), el('p', '', T('disc.u')), el('p', '', T('disc.3')), el('div', 'pc-dfoot', T('disc.ok')), el('div', 'pc-dbar')); c.lastChild.append(bar); d.append(c);
    let tm = 0; const close = () => { clearTimeout(tm); if (this.discEl !== d) return; this.discEl = null; d.classList.remove('on'); setTimeout(() => d.remove(), 650); };
    d.close = close; d.onpointerdown = close; this.discEl = d; this.stage.append(d);
    requestAnimationFrame(() => { d.classList.add('on'); bar.style.transition = 'transform 32s linear'; bar.style.transform = 'scaleX(0)'; }); tm = setTimeout(close, 32000);
  }
  destroy() { document.removeEventListener('pointermove', this._mv); document.removeEventListener('pointerdown', this._pd); document.removeEventListener('keydown', this._pd); this.alive = false; cancelAnimationFrame(this.raf); this.ro && this.ro.disconnect(); snd.stop(); }
  async setLang(l, first) {
    this.dict = await loadLang(l); this.T = makeT(this.dict); this.lang = l;
    if (this.titleArt) this.titleArt.setLang(l);
    if (!first && this.scene && this.scene.hd && this.scene.bgNow) this.applyLook();   /* décor qui porte du texte */
    if (!first) { this.renderPanel(); this.renderLine(); if (this.titleEl) { const ig = this.titleIn; this.showTitle(ig, 'opt'); } }
  }
  img(src) { return this.imgs[src] || (this.imgs[src] = new Promise(res => { const L = this.loader; L && L.add(); const i = new Image(); i.onload = () => { L && L.tick1(); if (src.includes('/s2/') && !src.includes('/s2/90/')) i.dens = 2; this.imgs[src] = i; res(i); }; i.onerror = () => { L && L.tick1(); res(null); }; i.src = src; }).then(i => (this.imgs[src] = i))); }
  /* image d'animation d'un personnage selon son état : repos, parole, déplacement */
  /* image du héros : orientation (profil, face, dos) x état (marche, parole, repos) ; les images manquantes sont ignorées */
  heroFrame(h, moving, s) {
    if (this.scene && this.scene.hd) return S2.heroFrame2(this, h, moving, s);
    if (!HERO) return h.front || h.talk ? 'hero.front' : 'hero.side';
    const ok = n => n && this.spr(n), cyc = (arr, i) => { const f = arr.filter(ok); return f.length ? f[((i % f.length) + f.length) % f.length] : null; };
    const view = h.back ? 'b' : h.front ? 'f' : 's', t = this.now;
    if (moving && h.quarter) { const q = cyc(h.quarter === 'qf' ? HERO.walkQF : HERO.walkQB, Math.floor(h.walkD / (7.5 * s))); if (q) return q; }
    if (moving) return (view === 's' ? cyc(HERO.walk, Math.floor(h.walkD / (8 * s))) || cyc(HERO.walkW8 || [], Math.floor(h.walkD / (5.2 * s))) || cyc(HERO.walkOld, Math.floor(h.walkD / (8 * s))) : view === 'f' ? cyc(HERO.walkF, Math.floor(h.walkD / (7 * s))) : cyc(HERO.walkB, Math.floor(h.walkD / (7 * s)))) || HERO.stand;
    if (h.pose && ok(h.pose)) return h.pose;
    if (view === 'b') return ok(HERO.standB) ? HERO.standB : HERO.stand;
    if (view === 'f') { if (h.talk) return cyc(HERO.talk, Math.floor(t * 6)); if (ok(HERO.blink) && t % 4.3 < 0.13) return HERO.blink; return cyc(HERO.idleFront, Math.floor(t * 0.6 + 0.01)); }
    if (h.talk) return cyc(HERO.talkSide, Math.floor(t * 6)) || HERO.stand;
    return t % 6 < 1.1 && ok(HERO.idleSide[1]) ? HERO.idleSide[1] : HERO.stand;
  }
  /* image d'un personnage : repos, parole, ou marche dans la vue de son déplacement (walk = profil, walkF = face, walkB = dos,
     walkQF / walkQB = trois-quarts, repli sur la vue la plus proche) ; avec A.stride, la marche avance à la distance parcourue
     (stride = pixels par image à l'échelle 1), donc les pieds ne glissent pas, quelle que soit la profondeur */
  /* image n d'une boucle S2 prête (toutes ses images chargées), sinon null */
  life(base, n, rev) { const A = this.s2anim && this.s2anim[base]; if (!A || !this.s2ready[base]) return null; const i = ((n % A.n) + A.n) % A.n; return `s2a:${base}/${rev ? (A.n - 1 - i) % A.n : i}`; }
  lifeAt(base, t, rev) { const A = this.s2anim && this.s2anim[base]; return A ? this.life(base, Math.floor(t * (A.fps || 10)), rev) : null; }
  /* repos : la boucle, puis la pose de départ tenue un moment (durée qui varie d'une fois à l'autre) : jamais un mouvement mécanique */
  lifeIdle(base, t, seed = 0, rev) {
    const A = this.s2anim && this.s2anim[base]; if (!A) return null; const D = A.n / (A.fps || 10), P = D + 2.6;
    const k = Math.floor(t / P), u = t - k * P, o = 2.4 * (((Math.sin((k + 1) * 12.9898 + seed * 78.233) * 43758.5453) % 1 + 1) % 1);   /* départ de la boucle décalé au hasard dans la période */
    return this.life(base, u >= o && u < o + D ? Math.floor((u - o) * (A.fps || 10)) : 0, rev);
  }
  /* charge les images d'une boucle S2 ; elle ne joue qu'une fois complète (pas d'image manquante en cours de lecture) */
  loadLife(base) {
    const A = this.s2anim && this.s2anim[base]; if (!A || this.s2ready[base] !== undefined) return; this.s2ready[base] = false; const low = this.s2low;
    Promise.all(Array.from({ length: A.n }, (_, i) => this.img(this.sprPath(`s2a:${base}/${i}`)))).then(r => { if (this.s2low === low) this.s2ready[base] = r.every(Boolean); else this.s2ready[base] = undefined; });
  }
  frame(e) {
    const L = S2.LIFE[e.spr]; if (L && this.scene && this.scene.hd) {   /* e.rev (petit homme en rouge) : toutes ses boucles à l'envers, sauf e.fwd (sous Wabbajack) */
      const t = this.now + (e.ph || 0), r = (e.rev || e.revLine) && !e.fwd;
      if (S2.LOOP.has(L.idle)) return this.lifeAt(L.idle, t) || e.spr;
      if (e.goal && L.walk) { const w = this.lifeAt(L.walk, t, r); if (w) return w; }   /* en marche : sa boucle de marche */
      const f = e.talk && L.talk ? this.lifeAt(L.talk, t, r) || this.lifeIdle(L.idle, t, e.ph, r) : L.idle && this.lifeIdle(L.idle, t, e.ph, r); return f || e.spr;
    }
    const A = ANIM[e.spr]; if (!A) return e.spr;
    const st = e.animState || (e.goal ? 'walk' : e.talk ? 'talk' : 'idle'), fps = (A.fps && A.fps[st]) || 3;
    let fr = A[st] || A.idle;
    if (st === 'walk') {
      /* sans trois-quarts : profil pour une diagonale douce, face ou dos pour une pente forte (e.vr = pente du déplacement) */
      const v = e.view || 's', steep = (e.vr || 0) > 1.1, alt = [...{ s: ['walk'], f: ['walkF', 'walkQF', 'walk'], b: ['walkB', 'walkQB', 'walk'], qf: steep ? ['walkQF', 'walkF', 'walk'] : ['walkQF', 'walk'], qb: steep ? ['walkQB', 'walkB', 'walk'] : ['walkQB', 'walk'] }[v], 'walkOld'];
      const key = alt.find(k => A[k] && A[k].some(n => this.spr(n))); if (key) fr = A[key].filter(n => this.spr(n));
      if (A.stride && e.walkD != null && key && key !== 'walkOld') return fr[Math.floor(e.walkD / (A.stride * this.sc(e))) % fr.length];
    }
    return fr[Math.floor(this.now * fps + (e.ph || 0)) % fr.length];
  }
  /* image d'une zone du décor animée par images (assets/pointclick/anim/<id>_<n>.png), chargée à la demande */
  animPath(id, i) {   /* saison 2 : boucles de décor en double définition, avec leur version années 90 */
    const A = this.animIdx && this.animIdx[id]; return A && A.s2 ? `assets/pointclick/s2/${this.s2retro ? '90/' : ''}anim_decor/${id}/${i}.${this.s2retro ? 'png' : 'webp'}` : `assets/pointclick/anim/${id}_${i}.png`;
  }
  animImg(id, i) {
    const p = this.animPath(id, i), im = this.imgs[p]; if (im && im.width) return im;
    this._ld = this._ld || {}; if (!this._ld[p]) { this._ld[p] = 1; Promise.resolve(this.img(p)).catch(() => {}); } return null;
  }
  /* saison 2 en rendu années 90 : mêmes images converties comme celles de la saison 1 (s2/90/, tools/s2_retro.py), canevas 480 × 270 */
  get s2low() { return !!(this.s2retro && this.scene && this.scene.hd); }
  sprPath(name) {
    if (name.startsWith('s2:')) return this.s2low ? `assets/pointclick/s2/90/spr/${name.slice(3)}.png` : `assets/pointclick/s2/spr/${name.slice(3)}.webp`;
    if (name.startsWith('s2a:')) return this.s2low ? `assets/pointclick/s2/90/anim/${name.slice(4)}.png` : `assets/pointclick/s2/anim/${name.slice(4)}.webp`;
    return `assets/pointclick/spr/${SPR[name] || name}.png`;
  }
  bgPath(sc) { const b = (sc.bgNow && this.st && sc.bgNow(this)) || sc.bg; return 'assets/pointclick/' + (sc.hd && this.s2retro ? b.replace('s2/', 's2/90/').replace(/\.webp$/, '.png') : b); }   /* bgNow : décor selon l'état (vitres brisées…), gardé au changement de rendu */
  /* bascule années 90 / 2000 en cours de partie : décor et sprites de la scène rechargés dans l'autre rendu */
  async applyLook() {
    const sc = this.scene; if (!sc || !sc.hd) return;
    const bg = await this.img(this.bgPath(sc)); if (bg && this.scene === sc) this.bg = bg;
    await Promise.all([...S2.PRELOAD, ...(sc.preload || []), ...this.ents.map(e => e.spr)].filter(n => n && /^s2a?:/.test(n)).map(n => Promise.resolve(this.img(this.sprPath(n))).catch(() => {})));
    this.s2ready = {}; S2.lifeBases(sc).forEach(b => this.loadLife(b)); this.startVideos(sc);
  }
  /* zones du décor animées par vidéo en boucle (mer, galion…) : HD = vidéo ; années 90 = images converties comme en saison 1 */
  startVideos(sc) {
    (this.vids || []).forEach(v => { if (v.el) { v.el.pause(); v.el.removeAttribute('src'); v.el.load(); } }); this.vids = [];   /* les zones années 90 (v.low) n'ont pas de vidéo */
    for (const V of sc.video || []) {
      if (this.s2low) { if (V.low && this.animIdx) { this.vids.push({ V, low: true }); for (let i = 0; i < V.low.n; i++) Promise.resolve(this.img(`assets/pointclick/s2/90/anim/${V.low.id}/${i}.png`)).catch(() => {}); } continue; }
      const v = document.createElement('video'); Object.assign(v, { muted: true, loop: true, playsInline: true, autoplay: true, preload: 'auto', src: V.src }); v.setAttribute('playsinline', ''); v.muted = true;
      const p = v.play(); if (p && p.catch) p.catch(() => {}); this.vids.push({ V, el: v });
    }
  }
  drawVideos(c) {
    for (const o of this.vids || []) {
      const [x, y, w, h] = o.V.rect;
      if (o.low) { const A = o.V.low, im = this.imgs[`assets/pointclick/s2/90/anim/${A.id}/${Math.floor(this.now * (A.fps || 8)) % A.n}.png`]; if (im && im.width) c.drawImage(im, x, y, w, h); continue; }
      const v = o.el; if (v.readyState < 2) continue;
      const k = this.k, sc = this._vsc || (this._vsc = document.createElement('canvas')), vw = Math.round(w * k), vh = Math.round(h * k); if (sc.width !== vw || sc.height !== vh) { sc.width = vw; sc.height = vh; o.mask = null; }
      const x2 = sc.getContext('2d'); x2.globalCompositeOperation = 'source-over'; x2.clearRect(0, 0, vw, vh);
      const [sx, sy, sw, sh] = o.V.crop || [0, 0, v.videoWidth, v.videoHeight]; x2.drawImage(v, sx, sy, sw, sh, 0, 0, vw, vh);
      if (o.V.feather) { if (!o.mask) o.mask = S2.featherMask(vw, vh, o.V.feather * k, o.V.edges); x2.globalCompositeOperation = 'destination-in'; x2.drawImage(o.mask, 0, 0); }
      c.drawImage(sc, x, y, w, h);
    }
  }
  spr(name) { const i = name && this.imgs[this.sprPath(name)]; return i && i.width ? i : null; }
  heroStand() { return this.scene && this.scene.hd ? S2.HERO2.r : HERO ? HERO.stand : 'hero.side'; }
  /* définition du canevas : 1 = 480 × 270 (saison 1, au pixel près), 2 = 960 × 540 (saison 2) ; les coordonnées logiques ne changent pas */
  setRes(k) { this.k = k; this.cv.width = W * k; this.cv.height = H * k; this.ctx.imageSmoothingEnabled = false; this.ctx.imageSmoothingQuality = 'high'; }
  /* coucher de nuit : clé de la planche d'animation du personnage (null s'il n'en a pas encore), planche chargée, réglages */
  sleepKey(e) { const d = SLEEP[e.spr]; return d && this.sleepIdx && this.sleepIdx[d.k] ? d.k : null; }
  sleepSheet(k) { const i = this.imgs[`assets/pointclick/sleep/${k}.png`]; return i && i.width ? i : null; }
  sleepConf(e) { return SLEEP[e.spr] || {}; }
  /* décor brisé (SH.CASSE) : le coin cassé est peint par-dessus le décor ; image prête dès l'arrivée dans la scène */
  async casseBg(id, bg) { const d = SH.CASSE[id]; if (!d || !bg) return bg; const p = await this.img(d.img); return this.st.flags[d.flag] && p ? this.casseCompose(bg, d, p) : bg; }
  casseCompose(bg, d, p) { const cv = Object.assign(document.createElement('canvas'), { width: bg.width, height: bg.height }), x = cv.getContext('2d'); x.drawImage(bg, 0, 0); x.drawImage(p, d.x * bg.width / W, d.y * bg.height / H, p.width * bg.width / W, p.height * bg.height / H); return cv; }
  casseApply(id) { const d = SH.CASSE[id], p = d && this.imgs[d.img]; if (!d) return; this.st.flags[d.flag] = true; this.save(); if (!p || !p.width) return; this.bg = this.casseCompose(this.bg, d, p); if (this.sky && this.sky.occ) this.sky.occ.getContext('2d').drawImage(p, d.x, d.y); }


  /* ───────── interface HTML ───────── */
  build() {
    const r = this.root; r.innerHTML = ''; r.classList.add('pc');
    this.stage = el('div', 'pc-stage'); this.view = this.stage;
    this.cv = el('canvas'); this.cv.width = W; this.cv.height = H; this.ctx = this.cv.getContext('2d'); this.ctx.imageSmoothingEnabled = false; this.k = 1;
    this.ov = el('div', 'pc-ov'); this.askEl = el('div', 'pc-ask'); this.nface = new NarrFace(this); this.nface.preload();
    this.out = el('canvas', 'pc-out'); this.scaler = Scaler.create(this.cv, this.out); this.filter = store.get('pc.filter', 'sharp'); if (this.scaler) { this.scaler.mode = this.filter; this.cv.classList.add('pc-src'); }
    this.ambient = el('canvas', 'pc-ambient'); this.ambient.width = 48; this.ambient.height = 27; this.actx = this.ambient.getContext('2d'); this.ambT = 0;
    /* canvas d'interface à la résolution du jeu (pièce des verbes, anneau de l'appui long), au-dessus du tiroir */
    this.uiCv = el('canvas', 'pc-ui'); this.uiCv.width = W; this.uiCv.height = H; this.uctx = this.uiCv.getContext('2d'); this.uctx.imageSmoothingEnabled = false; this.uiDirty = false;
    this.labelEl = el('div', 'pc-label'); this.labelEl.hidden = true;
    /* tiroir d'inventaire (monte du bas) : 8 emplacements + boutons système */
    this.drawer = el('div', 'pc-drawer'); this.invEl = el('div', 'pc-inv'); const sys = el('div', 'pc-sys');
    this.menuBtn = el('button', 'pc-menu', '≡'); this.menuBtn.title = 'Menu'; this.menuBtn.onclick = () => this.showTitle(true);
    this.musicBtn = el('button', 'pc-menu pc-music', '♪'); this.musicBtn.onclick = () => this.setMusic(snd.musicOn === false);
    this.voiceBtn = el('button', 'pc-menu pc-voice', '❝'); this.voiceBtn.onclick = () => this.setVoice(!this.voiceOn);
    this.fsBtn = el('button', 'pc-menu pc-fs', '⛶'); this.fsBtn.onclick = () => this.toggleFullscreen();
    this.ambBtn = el('button', 'pc-menu pc-amb', '≈'); this.ambBtn.onclick = () => this.setAmbience(!this.ambOn);
    sys.append(this.voiceBtn, this.musicBtn, this.ambBtn, this.fsBtn, this.menuBtn); this.drawer.append(this.invEl, sys);
    /* besace (coin bas gauche) et menu (coin haut droit), discrets, masqués pendant les cinématiques */
    this.bagBtn = el('button', 'pc-bag'); const bc = el('canvas'); bc.width = 16; bc.height = 16; bc.getContext('2d').drawImage(bagCanvas(), 0, 0); this.bagBtn.append(bc);
    this.bagBtn.onclick = () => { snd.unlock(); if (this.sel && !this.invOpen) { this.toggleInv(true); return; } this.toggleInv(); };
    this.cornerBtn = el('button', 'pc-corner', '≡'); this.cornerBtn.onclick = () => this.showTitle(true);
    this.stage.append(...(this.scaler ? [this.out] : []), this.cv, this.ov, this.askEl, this.drawer, this.bagBtn, this.cornerBtn, this.uiCv, this.labelEl);
    this.setVoice(this.voiceOn, true); this.ambOn = store.get('pc.amb', true); this.setAmbience(this.ambOn, true); this.ambNext = 0; this.ambT = 0;
    this._mv = e => { const d = this._mx === null ? 0 : Math.hypot(e.clientX - this._mx, e.clientY - this._my); this._mx = e.clientX; this._my = e.clientY; if (d > 2) { this.lastMove = this.now; if (this.night) wakeNight(this); } };
    this._pd = () => { this.lastMove = this.now; if (this.night) wakeNight(this); };
    document.addEventListener('pointermove', this._mv); document.addEventListener('pointerdown', this._pd); document.addEventListener('keydown', this._pd); this.setMusic(store.get('pc.music', true), true);
    r.append(this.ambient, this.stage);
    this.renderPanel();
    const cv = this.cv, st = this.stage;
    cv.addEventListener('pointermove', e => { this.mouse = this.pos(e); if (!this.coinOpen() && !this.press) this.setHover(this.pick(...this.mouse)); });
    cv.addEventListener('pointerdown', e => this.onDown(e));
    /* pièce restée ouverte (relâchée sans viser) : le clic suivant choisit un verbe ou la referme, sans rien déclencher dessous */
    st.addEventListener('pointerdown', e => { if (!this.coinOpen() || this.press) return; e.stopPropagation(); e.preventDefault(); this.mouse = this.pos(e); const v = e.button === 2 ? null : coinSector(this.coin, ...this.mouse); if (v) this.coinPick(v); else this.closeCoin(); }, true);
    st.addEventListener('pointermove', e => { this.mouse = this.pos(e); if (this.coinOpen()) this.coinMove(); else if (this.invOpen && this.sel && this.mouse[1] < H - DRAWER_H - 12) this.toggleInv(false); this.placeLabel(); });
    st.addEventListener('pointerup', e => this.onUp(e)); st.addEventListener('pointercancel', e => this.onUp(e));
    st.addEventListener('pointerleave', () => { if (this.press) return; this.hoverItem = null; this.setHover(null); this.renderLine(); });
    st.addEventListener('contextmenu', e => { e.preventDefault(); this.onRight(); });
    this.ov.addEventListener('pointerdown', () => { this.skip = true; });
    /* un balayage dans le jeu ne doit pas changer de bureau du faux Mac */
    ['touchstart', 'touchend'].forEach(n => this.root.addEventListener(n, e => e.stopPropagation(), { passive: true }));
  }
  fit() {
    const rw = this.root.clientWidth, rh = this.root.clientHeight; if (!rw || !rh) return;
    const w = Math.min(rw, rh * 16 / 9), u = w / W;
    this.root.style.setProperty('--u', u.toFixed(4)); this.stage.style.width = w + 'px'; this.stage.style.height = (w * 9 / 16) + 'px';
    if (this.scaler) this.scaler.resize(w, w * 9 / 16);
    const k = clamp(Math.round(u), 1, 4); if (k !== this.curK) { this.curK = k; this.updCursor(); }
  }
  pos(e) { const r = this.stage.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; }
  renderPanel() { this.renderInv(); this.bagBtn.title = this.T('ui.inv'); this.cornerBtn.title = this.menuBtn.title = this.T('ui.menu'); }
  /* tiroir : toutes les meules tiennent dans une seule case (une par épisode, elles remplissaient la besace). La case donne celle que le
     décor attend (scene.cheeses), sinon la dernière ramassée. Au-delà de 8 cases, la dernière passe à la page suivante. */
  invList() {
    const inv = this.st ? this.st.inv : [], ch = inv.filter(isCheese), want = (this.scene && this.scene.cheeses) || [];
    const head = want.find(x => ch.includes(x)) || ch[ch.length - 1];
    return { list: inv.filter(x => !isCheese(x) || x === head), head, n: ch.length };
  }
  renderInv() {
    this.invEl.innerHTML = ''; const { list, head, n } = this.invList(), paged = list.length > 8, per = paged ? 7 : 8;
    const pages = Math.max(1, Math.ceil(list.length / per)); this.invPage = (this.invPage || 0) % pages;
    for (let i = 0; i < per; i++) {
      const id = list[this.invPage * per + i], b = el('button', 'pc-slot' + (id && this.sel === id ? ' held' : '')); b.disabled = !id;
      if (id) {
        const c = document.createElement('canvas'); c.width = 40; c.height = 34; const im = this.spr(ITEMS[id].spr); if (im) { const k = Math.min(38 / im.width, 32 / im.height); const w = im.width * k, h = im.height * k; const x = c.getContext('2d'); x.imageSmoothingEnabled = dn(im) > 1; x.imageSmoothingQuality = 'high'; x.drawImage(im, (40 - w) / 2, 34 - h - 1, w, h); } b.append(c);
        if (id === head && n > 1) b.append(el('span', 'pc-n', '×' + n));
        b.addEventListener('pointerdown', e => { e.preventDefault(); this.slotDown(e, id); });
        b.addEventListener('pointerenter', () => { this.hoverItem = id; this.renderLine(); });
        b.addEventListener('pointerleave', () => { if (this.hoverItem === id) { this.hoverItem = null; this.renderLine(); } });
      }
      this.invEl.append(b);
    }
    if (paged) {
      const m = el('button', 'pc-slot pc-more', '▸'); m.title = (this.invPage + 1) + '/' + pages;
      m.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); this.invPage = (this.invPage + 1) % pages; this.hoverItem = null; snd.click(); this.renderInv(); this.renderLine(); });
      this.invEl.append(m);
    }
  }
  toggleInv(open = !this.invOpen) {
    if (open === this.invOpen) return; if (open) { this.invPage = 0; this.renderInv(); } this.invOpen = open; this.root.classList.toggle('pc-inv-open', open); snd.click();
    this.drawer.classList.toggle('open', open); this.bagBtn.classList.toggle('on', open); if (!open) this.hoverItem = null; this.renderLine();
  }
  /* objet tenu : le curseur devient l'objet ; null = le reposer dans la besace */
  setSel(id) { this.sel = id; this.root.classList.toggle('holding', !!id); this.renderInv(); this.updCursor(); this.renderLine(); }
  updCursor() {
    const k = this.curK || 2, it = this.sel && ITEMS[this.sel];
    this.stage.style.cursor = it ? itemCursor(this.spr(it.spr), this.sel, k) : crossCursor(!!this.hover, k);
  }
  /* étiquette sous le curseur : nom de ce qu'on survole, « Utiliser X avec Y », ou le verbe visé sur la pièce */
  renderLine() {
    const T = this.T, L = this.labelEl; if (!L || !T) return;
    const c = this.coinOpen() ? this.coin : null; let s = '';
    if (this.locked || this.titleEl || this.askEl.childElementCount || this.night) s = '';
    else if (c) { const nm = c.item ? T('n.' + c.item) : T(c.tg.name || 'n.' + c.tg.id); s = c.hi ? T('v.' + c.hi) + ' ' + nm : nm; }
    else {
      const nm = this.hoverItem ? T('n.' + this.hoverItem) : this.hover ? T(this.hover.name || 'n.' + this.hover.id) : '';
      s = this.sel ? T('v.use') + ' ' + T('n.' + this.sel) + ' ' + T('ui.with') + (nm && this.hoverItem !== this.sel ? ' ' + nm : '') : nm;
      if (!this.sel && this.hoverItem && isCheese(this.hoverItem)) { const k = this.invList().n; if (k > 1) s += ' (×' + k + ')'; }
    }
    L.textContent = s; L.hidden = !s; if (s) this.placeLabel();
  }
  placeLabel() {
    const L = this.labelEl; if (!L || L.hidden) return; const sw = this.stage.clientWidth, k = sw / W, c = this.coinOpen() ? this.coin : null;
    let x = c ? c.cx : this.mouse[0], y = c ? c.cy - COIN.R - 3 : this.mouse[1] - 9;
    if (y < 13) y = c ? c.cy + COIN.R + 14 : this.mouse[1] + 24;
    L.style.left = clamp(x * k, L.offsetWidth / 2 + 4, sw - L.offsetWidth / 2 - 4) + 'px'; L.style.top = y * k + 'px';
  }
  setHover(t) { const k = t ? t.id : null; if ((this.hover && this.hover.id) === k) return; this.hover = t; if (!this.sel) this.updCursor(); this.renderLine(); }

  /* ───────── écran-titre et menu (composants Socle) ───────── */
  showTitle(inGame, page) {
    this.hideTitle(); const T = this.T;
    if (!this.titleArt) { this.titleArt = new TitleArt(this); this.titleArt.load(this.lang); } else if (!inGame) this.titleArt.replayLogo();
    this.titleOn = true; this.titleIn = !!inGame;
    if (!inGame) { snd.music(snd.musicOn !== false, 'title'); if (!this.introPre) this.introPre = preloadIntro(this); }
    const rs = reached(), ac = getAch(), n = ac.lit.filter(x => BLINDS.includes(x)).length, L = ['sharp', 'nearest', 'smooth', 'scale2x', 'scale4x'];
    const d = buildMenu(this, {
      inGame: !!inGame, hasSave: hasSave(), page,
      resume: () => this.hideTitle(), cont: () => this.continueGame(), newGame: () => this.newGame(),
      chapters: CHAPTERS.filter(x => !x.extra || (store.get('pc.s1done') && this.lang === 'fr')).map((x, i) => x.extra ? { id: x.id, label: T('ch.' + x.id), go: () => this.startAt(x) } : rs.includes(x.id) ? { id: x.id, label: T('ch.' + x.id), go: () => this.startAt(x) } : { id: x.id, label: (i + 1) + '. ???', locked: true }),   /* scènes pas encore atteintes : grisées, titre caché */
      chapters2: s2Open() ? this.s2Chapters(rs) : null, s2Locked: !s2Open(),
      teaser: s2Open() && this.teaserOk() ? async () => { this.hideTitle(); await this.playTeaser(); if (inGame) { this.musicOverride(null); this.showTitle(true, 'chap2'); } else this.showTitle(false, 'chap2'); } : null,
      teaser1: this.teaserOk() ? async () => { this.hideTitle(); await this.playTeaser(1); if (inGame) this.musicOverride(null); this.showTitle(inGame); } : null,
      fullscreen: () => this.toggleFullscreen(), disc: () => this.showDisclaimer(),
      chat: this.yann && (() => this.yann.chat()), nextChat: () => this.yann.nextChat(),
      cmt: () => this.cmt, setCmt: v => this.setCmt(v), acc: () => this.accTxt, setAcc: v => { this.accTxt = !!v; store.set('pc.acctxt', this.accTxt); if (!v && this.titleArt && this.titleArt.arr) this.titleArt.arr.rm(); },
      txt: () => this.txt, nextTxt: () => this.setTxt(TXT[(TXT.indexOf(this.txt) + 1) % TXT.length]),
      filter: this.scaler ? () => this.filter : null, nextFilter: () => this.setFilter(L[(L.indexOf(this.filter) + 1) % L.length], true),
      music: () => snd.musicOn !== false, setMusic: v => { this.setMusic(v); if (v && !inGame) snd.music(true, 'title'); },
      voice: () => this.voiceOn, setVoice: v => this.setVoice(v), amb: () => this.ambOn, setAmb: v => this.setAmbience(v),
      retro: () => this.s2retro,   /* toujours visible : on peut choisir le rendu de la saison 2 avant d'y arriver */
      setRetro: v => { this.s2retro = !!v; store.set('pc.s2retro', !!v); this.applyLook(); },
      toggleLang: () => this.setLang(this.lang === 'fr' ? 'en' : 'fr'),
      ach: T('ach.menu', { n, t: BLINDS.length }), achDone: ac.done.includes('fiatlux')
    });
    this.stage.append(d); this.titleEl = d;
  }
  /* chapitres de la saison 2 : ceux de la langue du jeu (17 = Kaamelott en français, Sacré Graal en anglais), puis l'autre version en bonus ;
     ouverts quand atteints (le 11 dès la fin de la saison 1), tous avec ?s2 ; chapitres pas encore construits grisés */
  s2Chapters(rs) {
    const T = this.T, l = this.lang === 'fr' ? 'fr' : 'en', main = CHAPTERS2.filter(c => !c.extra && (!c.lang || c.lang === l)), bonus = CHAPTERS2.filter(c => c.extra || (c.lang && c.lang !== l));
    const open = c => c.built && (s2All() || rs.includes(c.id) || c.id === 's2_11' || (c.bonusOf && rs.includes(c.bonusOf)) || (c.extra && rs.includes(c.extra)));
    return [...main, ...bonus.map(c => ({ ...c, bonus: true }))].map(c => open(c) ? { id: c.id, label: (c.bonus ? T('ui.bonus') + ' ' : '') + T('ch.' + c.id), go: () => this.startAt(c) } : { id: c.id, label: (c.bonus ? T('ui.bonus') + ' ' : '') + (c.built ? T('ch.' + c.id).replace(/\. .*/, '. ???') : T('ch.' + c.id) + ' ' + T('ui.soon')), locked: true });
  }
  /* musique remplacée le temps d'un gag (le gyrophare qui joue l'air de chez le héros) ; null = retour à celle de la scène */
  musicOverride(id) { snd.music(snd.musicOn !== false, id || (this.scene && (this.scene.music || this.scene.id))); }
  /* commutateur de musique (bouton ♪ du panneau et bouton du menu), préférence mémorisée */
  setMusic(on, quiet) {
    snd.musicOn = !!on; store.set('pc.music', !!on); if (!quiet) snd.music(!!on);
    this.musicBtn.classList.toggle('off', !on); this.musicBtn.title = this.T ? this.T(on ? 'ui.musicOn' : 'ui.musicOff') : '';
  }
  /* voix : un mp3 par réplique (assets/pointclick/voice/<fr|en>/<clé>[.v<n>].mp3), interrupteur ❝ mémorisé */
  setVoice(on, quiet) {
    this.voiceOn = !!on; store.set('pc.voice', !!on); this.voiceBtn.classList.toggle('off', !on); this.voiceBtn.title = this.T ? this.T(on ? 'ui.voiceOn' : 'ui.voiceOff') : '';
    if (!on && !quiet) { for (const a of [this.sayAu, this.narr && this.narr.au]) if (a) a.pause(); }
  }
  /* une seule voix à la fois : dialogue (haute priorité) > aboiements des aveugles et narrateur (basse priorité, jamais en même temps qu'un dialogue) */
  static playing(a) { return !!a && !a.paused && !a.ended && !a.error; }
  hiBusy() { const gl = this.gl && this.gl.run; return Game.playing(this.sayAu) || (this.night && this.night.say && Game.playing(this.night.say.au)) || !!(gl && gl.say && Game.playing(gl.say.au)); }
  lowBusy() { return (this.narr && Game.playing(this.narr.au)) || this.barks.some(k => Game.playing(k.au)); }
  hushNarr() { const n = this.narr; if (n) { n.b.remove(); if (n.au) n.au.pause(); this.narr = null; this.lastNarr = this.now; } }
  voicePlay(key, idx, who) {
    if (!this.voiceOn || !key || key[0] === '=' || this.teaserEl) return null;   /* jamais par-dessus une bande-annonce */
    if (who && who.startsWith('blind_') && /^blind\.(talk\.n|wow\d)$/.test(key)) key += '@' + who.slice(6);   /* une seule voix par aveugle : sa propre prise (tools/voices_manifest.mjs) */
    try { const a = new Audio(`assets/pointclick/voice/${this.lang === 'fr' ? 'fr' : 'en'}/${key}${idx >= 0 ? '.v' + idx : ''}.mp3`); a.volume = this.vvol ?? 0.95; const hd = !!(this.scene && this.scene.hd), bl = who && who.startsWith('blind_') && this.ent(who), kind = bl && /^blind\./.test(bl.spr || '') ? who.slice(6) : null;
      this.hushVoices(); (this.live || (this.live = new Set())).add(a);   /* garde-fou : jamais deux voix en même temps */
      if (!hd || kind) lofi(a, this.vvol ?? 0.95, kind, hd);   /* saison 1 : son « années 90 » (lofi.js) ; aveugle encore coiffé de son objet : voix étouffée selon l'objet */ a.play().catch(() => {}); return a; } catch { return null; }
  }
  hushVoices() { if (this.live) { this.live.forEach(o => o.pause()); this.live.clear(); } }
  /* le narrateur : commentaires sarcastiques qui ne bloquent jamais le jeu (file d'attente, un seul à la fois) */
  narrate(key, o = {}) {
    if (!this.T.has(key) || this.nq.some(q => q.key === key) || this.nq.length > 2) return;
    this.nq.push({ key, force: !!o.force, t: this.now + (o.delay || 0) });
  }
  pumpNarr() {
    if (this.night || (this.gl && this.gl.run) || this.cine) return;
    const n = this.narr;
    if (n && (this.bubbles.length || this.locked || this.hiBusy()) && !Game.playing(n.au)) { this.hushNarr(); return; }   /* jamais en pleine phrase : il finit, le dialogue attend */
    if (n) { const playing = n.au && !n.au.ended && !n.au.error && !n.au.paused; if (this.now > n.end && !playing) { n.b.remove(); this.narr = null; this.lastNarr = this.now; } return; }
    if (!this.started || this.titleEl || this.locked || this.coinOpen() || this.bubbles.length || this.barks.length || this.hiBusy() || this.lowBusy() || this.sayWait > 0) return;
    if (!this.nq.length && this.now - this.lastAct > 45 && this.scene && !this.cineEnd) {   /* jamais de remarque d'attente entre deux cinématiques (elle serait coupée aussitôt) */ this.lastAct = this.now; const k = (this.scene && this.scene.idleKey && this.scene.idleKey(this)) || 'nar.' + this.st.scene + '.idle'; this.narrate(this.idleN++ % 3 === 2 || !this.T.has(k) ? 'nar.idle' : k); }
    const q = this.nq[0]; if (!q || this.now < q.t || (!q.force && this.now - this.lastNarr < 8)) return; this.nq.shift();
    const text = this.T(q.key), idx = this.T.idx, b = el('div', 'pc-b pc-narr', text); b.style.color = COLORS.narr; this.ov.append(b);
    this.narr = { b, au: this.voicePlay(q.key, idx), end: this.now + Math.max(3, text.length * 0.065) }; this.nface.show(b, this.narr.au, q.key, text);
    if (this.narr.au) this.narr.au.addEventListener('loadedmetadata', () => { if (this.narr) this.narr.end = Math.max(this.narr.end, this.now + this.narr.au.duration + 0.3); });
  }
  hideTitle() { if (this.titleEl) { this.titleEl.remove(); this.titleEl = null; } if (this.titleArt && this.titleArt.arr) this.titleArt.arr.stop(); if (this.titleOn) { this.titleOn = false; if (this.titleIn && this.started && this.scene) snd.music(snd.musicOn !== false, this.scene.music || this.scene.id); } }

  /* ───────── parties ───────── */
  async newGame() {
    this.bonusRun = false; this.hideTitle(); clearSave(); this.cancelAll(); this.cutN = 0; this.saveLater = false; this.locked = false; this.sel = null; this.fx = {};
    this.st = { scene: 'rue', flags: {}, inv: ['lamp'], hero: null }; this.started = true;
    /* intro « Quinze ans plus tard » (intro.js) : aucune scène chargée pendant qu'elle se joue */
    this.scene = null; this.bg = null; this.ents = []; this.hero = null; this.hot = []; this.amb = null; this.night = null; this.ambId = null; snd.ambStop(); this.clearBarks(); this.hushNarr(); this.renderPanel(); this.renderLine();
    /* enlèvement de Yann et d'Arnaud (vidéo, zapping compris), puis carton titre ; un clic la passe (14/12) */
    await this.playTeaser('intro');
    if (!this.alive) return;
    store.set('pc.intro', true);   /* le joueur sait d'où sortent Yann et Arnaud : leur arrivée peut se jouer à l'accueil (arrivee.js) */
    const done = await playIntro(this);
    if (!this.alive) return; this.lastAct = this.now;   /* l'intro n'est pas de l'inactivité du joueur */
    const go = this.goScene('rue', { intro: done ? 'cart' : true }); this.fade(0, 900); await go;
  }
  /* passe l'intro : plans dessinés (intro.js) ou arrivée de la charrette dans la rue (rue.js) */
  /* bandes-annonces (vidéos, voix française : jouées seulement en français) : celle de la saison 1 seulement depuis le menu (22/12/2026),
     celle de la saison 2 à la fin de la saison 1 (à défaut à la première entrée dans la saison 2) ; les deux se revoient au menu.
     Un clic, Échap, Espace ou Entrée la passe ; vidéo absente ou refusée par le navigateur : on continue sans elle.
     La musique est coupée pendant la vidéo ; c'est l'appelant qui la relance. */
  teaserOk() { return this.lang === 'fr'; }
  teaserFirst(n = 2) { const k = 'pc.s' + n + 'teaser'; if (!this.teaserOk() || store.get(k)) return false; store.set(k, true); return true; }   /* une seule fois chacune */
  async playTeaser(n = 2) {
    if (!this.teaserOk() || this.teaserEl) return;
    const d = el('div', 'pc-teaser'), v = document.createElement('video'), hint = el('div', 'pc-teaser-skip', this.T('ui.teaser.skip'));
    v.src = TEASERS[n]; v.playsInline = true; v.preload = 'auto'; v.muted = !sfx.on; v.volume = Math.min(1, Math.max(0, sfx.vol + 0.2));
    d.append(v, hint); snd.music(false); this.clearBarks(); this.hushVoices();
    await new Promise(res => {
      let done = false, tm = 0; const end = () => { if (done) return; done = true; clearTimeout(tm); v.pause(); res(); };
      d.end = end; d.onpointerdown = e => { e.stopPropagation(); e.preventDefault(); end(); }; v.onended = end; v.onerror = end;
      v.onloadedmetadata = () => { clearTimeout(tm); tm = setTimeout(end, (v.duration + 8) * 1000); }; tm = setTimeout(end, 90000);   /* filet : jamais bloqué */
      this.teaserEl = d; this.stage.append(d); requestAnimationFrame(() => d.classList.add('on'));
      v.play().catch(() => { v.muted = true; v.play().catch(end); });   /* son refusé sans geste de l'utilisateur : en muet plutôt que rien */
    });
    d.remove(); this.teaserEl = null; try { v.removeAttribute('src'); v.load(); } catch { }
  }
  cineSkip() {
    if (this.cine) { this.cine.skipped = true; this.cancelAll(); return; }
    if (this.cineEnd) { const f = this.cineEnd; this.cineEnd = null; this.cancelAll(); f(); }
  }
  /* sélecteur de scène : repart au début d'un chapitre déjà atteint, avec l'état attendu à son entrée */
  async startAt(ch) {
    this.hideTitle(); this.bonusRun = !!ch.extra; if (!this.bonusRun) clearSave(); this.cancelAll(); this.cutN = 0; this.saveLater = false; this.locked = false; this.sel = null; this.fx = {};
    this.st = { scene: ch.id, flags: { ...ch.flags }, inv: ['lamp', ...ch.inv.filter(x => x !== 'lamp')], hero: null }; snd.music(snd.musicOn !== false, ch.music || ch.id); this.started = true;
    await this.goScene(ch.id, { intro: true });
  }
  async continueGame() {
    const s = loadSave(); if (!s) return this.newGame();
    this.bonusRun = false; this.hideTitle(); this.cancelAll(); this.cutN = 0; this.saveLater = false; this.locked = false; this.sel = null; this.fx = {}; this.st = { scene: s.scene, flags: s.flags || {}, inv: s.inv || [], hero: s.hero || null }; if (!this.st.inv.includes('lamp')) this.st.inv.unshift('lamp');   /* sauvegardes d'avant le génie */
    snd.music(snd.musicOn !== false); this.started = true; await this.goScene(s.scene, { restored: true });
  }
  /* jamais de sauvegarde au milieu d'une cinématique (objet retiré, drapeau pas encore posé : partie bloquée après rechargement) : elle attend la fin */
  save() { if (this.bonusRun) return;   /* bonus : la partie en cours n'est jamais remplacée */ if (this.cutN > 0) { this.saveLater = true; return; } if (this.st && this.started) writeSave({ scene: this.st.scene, flags: this.st.flags, inv: this.st.inv, hero: this.hero ? { x: this.hero.x, y: this.hero.y, dir: this.hero.dir } : null }); }
  async goScene(id, how = {}) {
    const epStart = !!how.intro && !how.restored && EP_START.has(id);
    if (epStart) this.fx.fade = { from: 1, to: 1, t0: this.now, ms: 0.01, a: 1 };   /* avant tout chargement : le décor de l'épisode n'est jamais vu avant son écran titre */
    const sc = (await import(`../scenes/${id}.js`)).default; this.st.scene = id;
    if (epStart && !sc.intro) this.fade(0, 400);
    const bg = await this.casseBg(id, await this.img(this.bgPath(sc))); this.scene = sc; this.bg = bg; this.ambNext = this.now + 4; this.wk = null; this.wkAt = Math.max(this.wkAt ?? 0, this.now + 45); this.night = null; this.sky = sc.interior || sc.hd ? null : ((k, m) => { if (k && m) { k.moon = [m[0], m[1]]; k.moonR = m[2]; k.moonClear = true; k.painted = true; try { const o = k.occ.getContext('2d'); o.save(); o.globalCompositeOperation = 'destination-out'; o.beginPath(); o.arc(m[0], m[1], m[2] + 3, 0, 7); o.fill(); o.restore(); } catch (e) { /* le vélo passe devant la lune peinte : le disque n'est plus un obstacle */ } } return k; })(buildSky(bg), sc.moon);   /* sc.moon = [x, y, rayon] : la lune déjà peinte dans le décor sert de lune de nuit (pas de seconde lune) */ this.lastMove = this.now;
    if (sc.hd) { await Promise.all([...S2.PRELOAD, ...(sc.preload || []), ...(sc.ents || []).map(e => e.spr)].filter(n => n && /^s2a?:/.test(n)).map(n => Promise.resolve(this.img(this.sprPath(n))).catch(() => {})));
      this.s2ready = {}; S2.lifeBases(sc).forEach(b => this.loadLife(b)); this.startVideos(sc); }
    this.walk = new Walk(sc.walk.map(p => p.slice()), W, H, sc.noWalk); this.fgExtra = null;
    this.hot = sc.hot || []; this.amb = makeAmbient(sc.ambient);
    await Promise.all((sc.ambient || []).filter(o => o.type === 'frames' && this.animIdx[o.id]).flatMap(o => Array.from({ length: this.animIdx[o.id].n }, (_, i) => Promise.resolve(this.img(this.animPath(o.id, i))).catch(() => {}))));
    this.ents = (sc.ents || []).map(e => ({ visible: true, ph: Math.random() * 5, ...e }));
    this.ents.forEach(e => { const k = this.sleepKey(e), t = this.sleepConf(e).thr; if (k) Promise.resolve(this.img(`assets/pointclick/sleep/${k}.png`)).catch(() => {}); if (k && t) Promise.resolve(this.img(t.img)).catch(() => {}); });   /* planches du coucher de nuit, prêtes bien avant la nuit */
    const st = how.restored && this.st.hero ? this.st.hero : sc.start;
    this.hero = { id: 'hero', who: 'hero', spr: this.heroStand(), x: st.x, y: st.y, dir: st.dir || 'r', path: [], walkD: 0, hot: true, isHero: true, visible: true };
    this.ents.push(this.hero);
    this.clearBarks(); this.hover = null; this.renderPanel(); this.renderLine();
    if (this.started) snd.music(snd.musicOn !== false, sc.music || id);
    if (this.started) reach(id);
    if (sc.enter) await sc.enter(this, how);
    this.save();
    this.lastAct = this.now; if (how.restored) this.narrate('nar.back', { delay: 1.5, force: true });
    const ep = S1_CARTES.indexOf(id) + 1;   /* saison 1 : vignette d'ouverture de l'épisode, comme en saison 2 (14/12/2026) */
    if (how.intro && sc.intro && ep) this.fx.fade = { from: 1, to: 1, t0: this.now, ms: 0.01, a: 1 };
    if (how.intro && sc.intro) this.run(async () => { await this.cut(async () => { if (ep) await this.card(`assets/pointclick/cards/${id}.png`, this.T('ch.' + id), { titre: `assets/pointclick/cards/${this.lang === 'fr' ? 'fr' : 'en'}_${ep}.png` }); await sc.intro(this, how); }); this.lastAct = this.now; this.narrate('nar.' + id + '.enter', { force: true, delay: 1.2 }); });
  }

  /* ───────── API pour les scènes ───────── */
  flag(k) { return this.st.flags[k]; }
  set(k, v = true) { this.st.flags[k] = v; this.save(); if (v === true) this.narrate('nar.' + this.st.scene + '.' + k); }
  count(k, d = 1) { this.st.flags[k] = (this.st.flags[k] || 0) + d; this.save(); return this.st.flags[k]; }
  has(id) { return this.st.inv.includes(id); }
  give(id) { if (!this.has(id)) { this.st.inv.push(id); const b = this.bagBtn; b.classList.remove('pulse'); void b.offsetWidth; b.classList.add('pulse'); } this.renderInv(); this.save(); }
  drop(id) { this.st.inv = this.st.inv.filter(x => x !== id); if (this.sel === id) this.setSel(null); this.renderInv(); this.save(); }
  ent(id) { return this.ents.find(e => e.id === id); }
  addWalk(poly) { this.walk.add(poly); }
  sfx(n, ...a) { snd[n] && snd[n](...a); }
  chk() { if (this.runTok !== this.tok) throw new Cancel(); }
  until(cond) { return new Promise(res => this.waiters.push({ cond, res })); }
  async wait(ms) { this.chk(); const end = this.now + ms / 1000; await this.until(() => this.now >= end); this.chk(); }
  async cut(fn) { this.cutN = (this.cutN || 0) + 1; this.locked = true; this.renderLine(); try { await fn(); } finally { if (--this.cutN <= 0) { this.cutN = 0; this.locked = false; this.renderLine(); if (this.saveLater) { this.saveLater = false; this.save(); } } } }
  cancelAll() { this.tok++; if (this.sayAu) { this.sayAu.pause(); this.sayAu = null; } this.waiters.splice(0).forEach(w => w.res()); this.clearBubbles(); if (this.hero) this.hero.path = []; this.askEl.innerHTML = ''; this.choice = null; }
  async run(fn) {
    const tok = ++this.tok; this.runTok = tok;
    try { await fn(); } catch (e) { if (!(e instanceof Cancel)) console.error(e); }
    finally { if (this.runTok === tok && !this.locked) { this.clearBubbles(); this.ents.forEach(e => { e.talk = false; }); } }
  }
  input(fn) { this.lastAct = this.now; if (this.night) { wakeNight(this); return; } if (this.locked || !this.started || this.titleEl) return; this.cancelAll(); this.run(fn); }
  persp(y) { const p = this.scene.persp; return clamp(p[1] + (p[3] - p[1]) * (y - p[0]) / (p[2] - p[0]), Math.min(p[1], p[3]) * 0.8, Math.max(p[1], p[3])); }
  /* échelle d'un acteur : fixe (scale), relative à la profondeur (kz × perspective : il grandit en s'approchant), ou perspective seule */
  sc(e) { return e.scale ?? (e.kz ? e.kz * this.persp(e.y) : this.persp(e.y)); }
  /* vue selon la direction du déplacement : profil (s), face (f), dos (b), trois-quarts avant (qf) ou arrière (qb) */
  viewOf(dx, dy) { const ax = Math.abs(dx), ay = Math.abs(dy); return ay > ax * 2.2 ? (dy > 0 ? 'f' : 'b') : ay > ax * 0.45 ? (dy > 0 ? 'qf' : 'qb') : 's'; }
  async walkTo(x, y) { this.chk(); this.hero.path = this.walk.path([this.hero.x, this.hero.y], [x, y], this.blockers()); await this.until(() => !this.hero.path.length); this.chk(); }
  face(x, y) {
    const h = this.hero, dx = x - h.x; h.front = false; h.back = false;
    if (y !== undefined) { const dy = y - h.y; if (dy < -22 && Math.abs(dx) < Math.abs(dy) * 0.9 && this.spr('hero.bStand')) { h.back = true; return; } }
    if (Math.abs(dx) > 3 || y === undefined) h.dir = dx >= 0 ? 'r' : 'l';
  }
  /* saison 2 : un personnage vu de profil ou de trois quarts se tourne vers x (miroir selon le côté où regarde son image, S2.FACING) */
  turnEnt(e, x) { const f = e && this.scene && this.scene.hd && !e.noTurn && !e.isHero && S2.FACING[e.spr]; if (f && Math.abs(x - e.x) > 8) e.flip = (x < e.x) !== (f === 'l'); }
  /* celui qui parle et celui qui écoute se regardent : le personnage se tourne vers le héros (ou vers e.lookAt), le héros vers lui
     (sauf s'il est de face ou de dos, position voulue par la scène) */
  faceOff(e) {
    const h = this.hero; if (!h || !e) return;
    if (e.isHero) {   /* le héros parle : celui à qui il répond (dernier à avoir parlé, moins de 6 s) se tourne vers lui (04/12) */
      const L = this.lastSay && !['narr', 'hero'].includes(this.lastSay.who) && this.now - this.lastSay.t < 6 && this.ent(this.lastSay.who);
      if (L && !L.isHero && L.visible !== false && !L.goal) this.turnEnt(L, h.x); return;
    }
    if (e.visible === false || e.goal) return;
    const o = e.lookAt && this.ent(e.lookAt); this.turnEnt(e, o && o.visible !== false ? o.x : h.x);
    if (!o && !h.path.length && !h.front && !h.back && !h.forceSpr && h.visible !== false && Math.abs(e.x - h.x) > 10) h.dir = e.x > h.x ? 'r' : 'l';
  }
  /* boîte du dessin réel d'un acteur (transparence exclue), élévation comprise */
  bodyBox(e) {
    const im = this.spr(this.frame(e)) || this.spr(e.spr); if (!im) return null; const m = this.mask(im);
    if (!m.bb) { let x0 = m.w, y0 = m.h, x1 = 0, y1 = 0; for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (m.a[y * m.w + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } m.bb = x1 >= x0 ? [x0, y0, x1 + 1, y1 + 1] : [0, 0, m.w, m.h]; }
    const s = this.sc(e) / dn(im), [x0, y0, x1, y1] = e.flip ? [m.w - m.bb[2], m.bb[1], m.w - m.bb[0], m.bb[3]] : m.bb, X = e.x - m.w * s / 2, Y = e.y - (e.bob || 0) - (e.float || 0) - m.h * s;
    return [X + x0 * s, Y + y0 * s, X + x1 * s, Y + y1 * s];
  }
  /* pose de tir du Wabbajack : { spr, tip } selon la vue (S2.HERO_WAB), null si la forme du moment n'en a pas */
  wabPose(h) { if (h.forceSpr) return null; const toon = this.scene.hero2 && !this.toonOff, k = toon ? 'toon' : h.back ? 'b' : h.dir, P = S2.HERO_WAB[k]; return P && this.spr(P.spr) ? P : null; }
  wabTip() { const h = this.hero, P = this.wabPose(h); if (!P) return (h.wab && h.wab.tip) || [h.x, h.y - 40]; const im = this.spr(P.spr), s = this.persp(h.y), w = iw(im) * s, hh = ih(im) * s, m = P.mirror && h.dir === 'l' ? -1 : 1; return [h.x + (P.tip[0] - 0.5) * w * m, h.y - (1 - P.tip[1]) * hh]; }
  /* boîte du héros debout en p */
  heroBox(p) { const im = this.spr(this.heroStand()); if (!im) return [p[0] - 12, p[1] - 60, p[0] + 12, p[1]]; const s = this.persp(p[1]), w = iw(im) * s * 0.4; return [p[0] - w, p[1] - ih(im) * s, p[0] + w, p[1]]; }
  /* Wabbajack : se placer de côté, à bonne distance, sans rien cacher de la cible (la métamorphose doit se voir) */
  wabSpot(tg) {
    const e = tg.isEnt && this.ent(tg.id); if (e && e.isHero) return [e.x, e.y]; const T = (e && this.bodyBox(e)) || tg.rect || (tg.cx !== undefined ? [tg.cx - 14, tg.cy - 14, tg.cx + 14, tg.cy + 14] : null);
    if (!T || T[2] - T[0] > 150) return this.approach(tg);
    const h = this.hero, cx = (T[0] + T[2]) / 2, others = this.ents.filter(o => !o.isHero && o !== e && o.visible !== false && o.spr && !o.fly);
    let best = null, bc = 1e9;
    for (let y = Math.max(140, h.y - 70); y <= 268; y += 6) for (let x = 24; x <= W - 24; x += 6) {
      if (!this.walk.inside(x, y)) continue; const b = this.heroBox([x, y]), gap = Math.max(T[0] - b[2], b[0] - T[2]); if (gap < 40 || Math.abs(x - cx) > 240) continue;
      let c = Math.hypot(x - h.x, (y - h.y) * 1.6) * 0.35 + Math.abs(gap - 66) * 1.3 + Math.abs(y - tg.at[1]) * 0.6; if (c >= bc) continue;
      for (const o of others) { const [f, ff, fe] = this.cover([x, y], o); c += o.y + (o.z || 0) >= y ? (f * 3 + ff * 2) * 300 : (o.y > y - 14 ? f * 150 : 0) + (o.hot && !o.noHot ? fe * (fe > 0.12 ? 520 : 260) : 0); if (c >= bc) break; }
      if (c < bc) { bc = c; best = [x, y]; }
    }
    return best || this.approach(tg);
  }
  /* place libre pour un personnage qui surgit près du héros : sur la zone de marche, sans chevaucher personne */
  freeSpot(e, side = 0) {
    const h = this.hero, H = this.heroBox([h.x, h.y]), im = this.spr(e.spr), R = this.ents.filter(o => o !== e && !o.isHero && o.visible !== false && o.spr && !o.fly).map(o => this.bodyBox(o)).filter(Boolean); let best = null, bc = 1e9;
    for (let y = Math.max(160, h.y - 30); y <= Math.min(264, h.y + 36); y += 6) for (let x = 40; x <= W - 40; x += 6) {
      const s = e.scale ?? (e.kz || 1) * this.persp(y), w = im ? iw(im) * s * 0.45 : 20, b = [x - w, y - (im ? ih(im) * s : 90), x + w, y], ov = r => Math.max(0, Math.min(b[2], r[2]) - Math.max(b[0], r[0])) * Math.max(0, Math.min(b[3], r[3]) - Math.max(b[1], r[1])) / ((b[2] - b[0]) * (b[3] - b[1]));
      let c = Math.abs(Math.abs(x - h.x) - 78) + Math.abs(y - h.y) * 1.2 + (this.walk.inside(x, y) ? 0 : 60) + ov(H) * 900 + (side && (x > h.x) !== side > 0 ? 25 : 0); if (c >= bc) continue;
      for (const r of R) { const o = ov(r); c += o * 700; if (o && r[3] < y && (r[2] - r[0]) * (r[3] - r[1]) < 2600) c += 110 * Math.min(1, o * (b[2] - b[0]) * (b[3] - b[1]) / Math.max(1, (r[2] - r[0]) * (r[3] - r[1])));   /* ni devant un petit objet */ if (c >= bc) break; }
      if (c < bc) { bc = c; best = [x, y]; }
    }
    return best || [h.x + (h.x < 240 ? 80 : -80), h.y];
  }
  async walkEnt(id, x, y, speed = 40) { const e = this.ent(id); e.goal = [x, y, speed]; await this.until(() => !e.goal); this.chk(); }
  async say(who, key, vars) {
    this.chk();
    if (this.voiceOn) { this.sayWait = (this.sayWait || 0) + 1; try { await this.until(() => !this.hiBusy() && !this.lowBusy()); } finally { this.sayWait--; } this.chk(); }   /* on ne coupe jamais la parole : la voix en cours (narrateur, aboiement, Yann) finit d'abord */
    this.clearBarks(); this.hushNarr();
    if (this.gl && this.gl.run) { await this.until(() => !(this.gl && this.gl.run)); this.chk(); }   /* le héros en plein écran (nettoyage de l'écran) : aucun dialogue ne se superpose, il attend la fin */
    if (this.voiceOn && this.hiBusy()) { const w0 = this.now; await this.until(() => !this.hiBusy() || this.now - w0 > 9); this.chk(); }
    const text = key.startsWith('=') ? key.slice(1) : this.T(key, vars), e = who === 'narr' ? null : this.ent(who);
    const b = el('div', 'pc-b', text); b.style.color = COLORS[who] || '#fff'; this.nameTag(b, who); this.ov.append(b); this.bubbles.push(b);
    const env = ENV.has(key);   /* dite à l'envers : sous-titre façon télévision en bas de l'écran, toujours affiché, et le personnage s'anime à l'envers */
    if (env) { b.classList.add('pc-sub'); this.placeBubble(b, W / 2, H - 8); } else if (who === 'narr' && !this.cinePos?.narr) b.classList.add('pc-narr'); else { const [ax, ay] = (this.cinePos && this.cinePos[who]) || (e ? this.headPos(e) : [W / 2, 40]); this.placeBubble(b, ax, ay); }
    if (e) { this.faceOff(e); e.talk = who; e.revLine = env && !e.isHero; }   /* le héros dit sa réplique à l'envers (voix retournée) mais s'anime à l'endroit */
    const au = this.voicePlay(key, key[0] === '=' ? -1 : this.T.idx, who); this.sayAu = au; if (who === 'narr' && !env && !this.cinePos?.narr) { const L = this.now - (this.lastSay?.t ?? -99) < 4 && this.lastSay.who !== 'narr' && this.ent(this.lastSay.who); this.nface.show(b, au, key, text, L ? (L.x < 40 ? 'l' : 'r') : null); }   /* il répond à un personnage : tête tournée vers lui */
    this.skip = false; const t0 = this.now, end = t0 + Math.max(1.7, text.length * 0.06); this.sayT0 = t0;
    const talking = () => au && !au.ended && !au.error && !au.paused && this.voiceOn;
    await this.until(() => (this.now >= end && !talking()) || (this.skip && this.now - t0 > 0.6)); this.skip = false; if (au) au.pause(); this.sayAu = null;
    b.remove(); this.bubbles = this.bubbles.filter(x => x !== b); if (e) { e.talk = false; e.revLine = false; } this.lastSay = { who, t: this.now }; this.chk();
  }
  headPos(e) { const im = this.spr(e.spr), s = this.sc(e); return [e.x, e.y - (e.float || 0) - (im ? ih(im) * s : 40) - 3]; }
  placeBubble(b, x, y) {
    const sw = this.stage.clientWidth, k = sw / W; b.style.left = x * k + 'px'; b.style.top = y * k + 'px';
    const w = b.offsetWidth, l = clamp(x * k, w / 2 + 6, sw - w / 2 - 6); b.style.left = l + 'px'; b.style.setProperty('--tail', clamp(x * k - l + w / 2, 14, w - 14) + 'px'); if (y * k - b.offsetHeight < 4) b.style.top = (b.offsetHeight + 6) + 'px';
  }
  /* style des textes (Options) : a = au-dessus des personnages (LucasArts), b = sous-titres en bas, c = bulles parchemin, d = cartouches de BD (par défaut depuis le 11/12) */
  /* texte du narrateur et des commentateurs (Options) : cartouches BD, ou les médaillons seuls */
  setCmt(v) { this.cmt = !!v; store.set('pc.cmt', this.cmt); this.stage.classList.toggle('cmt-off', !this.cmt); }
  setTxt(v) { this.txt = TXT.includes(v) ? v : 'd'; store.set('pc.style', this.txt); for (const t of TXT) this.stage.classList.toggle('txt-' + t, t === this.txt); }
  nameTag(b, who) { b.style.setProperty('--who', b.style.color || '#fff'); const k = 'n.' + who, i = this.T.idx; if (who !== 'narr' && this.T.has(k)) { const n = this.T(k); b.dataset.name = n.charAt(0).toUpperCase() + n.slice(1); } this.T.idx = i; }   /* T() remet idx à zéro : sans ça, la variante dite perdait sa voix */
  clearBubbles() { this.bubbles.forEach(b => b.remove()); this.bubbles = []; }
  /* réplique lancée en passant, sans bloquer le jeu (les aveugles qui répètent « Pourquoi il fait si sombre ? ») */
  bark(who, key, ms = 2800, force = false) {
    const e = this.ent(who); if (!e || (this.gl && this.gl.run && this.gl.run.hk > 0) || (this.locked && !force) || this.titleEl || this.coinOpen() || this.hiBusy() || this.lowBusy() || this.narr || this.sayWait > 0) return;
    const b = el('div', 'pc-b', this.T(key)); b.style.color = COLORS[who] || '#fff'; this.nameTag(b, who); this.ov.append(b);
    const [ax, ay] = this.headPos(e); this.placeBubble(b, ax, ay); const au = this.voicePlay(key, this.T.idx, who), bk = { b, who, end: this.now + ms / 1000, au }; this.barks.push(bk); if (au) au.addEventListener('loadedmetadata', () => { bk.end = Math.max(bk.end, this.now + au.duration + 0.2); });
  }
  clearBarks() { this.barks.forEach(k => { k.b.remove(); if (k.au) k.au.pause(); }); this.barks = []; }
  toast(title, text, ms = 4200) {
    const t = el('div', 'pc-toast'); t.append(el('b', '', title), el('span', '', text)); this.stage.append(t); snd.jingle();
    setTimeout(() => t.classList.add('out'), ms); setTimeout(() => t.remove(), ms + 600);
  }
  /* vignette d'ouverture d'un chapitre de la saison 2 : l'illustration plein écran (dessinée sur le canevas) et le titre ; un clic
     la passe. En rendu années 90, sa version convertie comme en saison 1. o.upgrade (début de la saison 2, rendu années 2000) : faux
     CD-ROM d'installation des années 90 (cdInstall), puis la vignette jaillit en HD, des gros pixels jusqu'à la pleine définition. */
  async card(src, title, o = {}) {
    this.chk(); const lowSrc = src.replace('s2/cards/', 's2/90/cards/').replace(/\.webp$/, '.png'), up = o.upgrade && !this.s2low;
    const [hi, lo] = await Promise.all([this.s2low ? null : this.img(src), this.s2low ? this.img(lowSrc) : null]);
    const tid = String(o.id || this.st.scene).replace('s2_', ''), tlang = this.lang === 'fr' ? 'fr' : 'en', tim = await this.img(o.titre ? o.titre : this.s2low ? `assets/pointclick/s2/90/titles/${tlang}_${tid}.png` : `assets/pointclick/s2/titles/${tlang}_${tid}.webp`); this.chk();
    const d = el('div', 'pc-s2card'); if (tim) d.setAttribute('aria-label', title); else d.append(el('h2', '', title)); d.onpointerdown = () => { this.skip = true; };
    try {
      if (up && hi) {
        await this.cdInstall(); this.cardFx = { im: hi, a: 1, mosaic: 40, ring: this.now }; this.stage.append(d);
        this.fx.fade = { from: 0, to: 0, t0: this.now, ms: 0.01, a: 0 };
        for (let i = 0; i < 40; i++) { const an = Math.random() * Math.PI * 2, r = 20 + Math.random() * 160; twinkle(this, W / 2 + Math.cos(an) * r, H / 2 + Math.sin(an) * r * 0.6, ['#ffffff', '#bfe6ff', '#ffe9a8', '#ffb0f0'][i % 4]); }
        const t0 = this.now; await this.until(() => { const u = Math.min(1, (this.now - t0) / 1.5); this.cardFx.mosaic = 1 + 39 * Math.pow(1 - u, 2.4); return u >= 1; });
        this.cardFx.mosaic = 1; requestAnimationFrame(() => d.classList.add('on')); this.sfx('jingle');
      } else {
        this.cardFx = { im: this.s2low ? lo : hi, a: 0 }; this.stage.append(d);
        const t0 = this.now; requestAnimationFrame(() => d.classList.add('on'));
        await this.until(() => { this.cardFx.a = Math.min(1, (this.now - t0) / 0.6); return this.cardFx.a >= 1; }); this.chk();
      }
      if (tim) this.cardFx.title = { im: tim, t0: this.now, cx: tid === '28' ? 0.79 : 0.5 };   /* 28 : à droite, pour laisser voir la meule */   /* titre dessiné (même lettrage que l'écran titre) : il tombe, rebondit, puis un reflet passe */
      this.skip = false; const t1 = this.now; await this.until(() => this.now - t1 > (up ? 3 : 4.5) || (this.skip && this.now - t1 > 0.6)); this.skip = false; this.chk();
      if (o.between) {   /* écran titre, puis (réclame) sur fond noir, puis seulement l'épisode : la vignette s'éteint sur le noir, pas sur le décor */
        this.fx.fade = { from: 1, to: 1, t0: this.now, ms: 0.01, a: 1 }; d.classList.remove('on'); const tb = this.now;
        await this.until(() => { this.cardFx.a = Math.max(0, 1 - (this.now - tb) / 0.5); return this.cardFx.a <= 0; }); this.chk();
        await o.between(); this.chk();
      }
      d.classList.remove('on'); const t2 = this.now, a2 = o.between ? 0 : 1; this.fade(0, 800);   /* déjà éteinte avant la réclame : elle ne réapparaît pas (22/12) */
      await this.until(() => { const u = Math.min(1, (this.now - t2) / 0.8); this.cardFx.a = a2 * (1 - u); return u >= 1; }); this.clairA = this.now;
    } finally { d.remove(); this.cardFx = null; }
  }
  /* faux CD-ROM des années 90 : fenêtre d'installation grise, le disque glisse dans la fenêtre et tourne, la barre de progression
     accélère (et cale à 99 %), puis la fenêtre est aspirée dans le disque qui fonce vers nous ; éclair blanc, onde de choc. Un clic abrège. */
  async cdInstall() {
    const T = this.T, o = el('div', 'pc-cd'), win = el('div', 'pc-cdwin'), bar = el('div', 'pc-cdbar'), fill = el('i'), disc = el('div', 'pc-cddisc');
    const head = el('div', 'pc-cdhead'); head.append(el('span', '', T('cd.title')));
    const body = el('div', 'pc-cdbody'), txt = el('div', 'pc-cdtxt'), st = el('p', 'pc-cdst', T('cd.insert')), pc = el('p', 'pc-cdpc', '');
    bar.append(fill); txt.append(el('b', '', T('cd.name')), st, bar, pc); body.append(disc, txt); win.append(head, body);
    const flash = el('div', 'pc-cdflash'); o.append(win, flash); o.onpointerdown = () => { this.skip = true; }; this.stage.append(o);
    const steps = [1, 2, 3, 4, 5, 6].map(i => T('cd.s' + i)), set = (u) => { fill.style.width = (u * 100).toFixed(1) + '%'; pc.textContent = Math.floor(u * 100) + ' %'; };
    try {
      this.skip = false; requestAnimationFrame(() => o.classList.add('on')); await this.wait(500);
      this.sfx('click'); disc.classList.add('in'); await this.wait(900); disc.classList.add('spin'); this.sfx('fileFx', 'cd_seek', 0.5);
      const t0 = this.now, dur = 5.2; let k = -1;
      await this.until(() => {
        const t = (this.now - t0) / dur, u = t < 0.82 ? 0.99 * (1 - Math.pow(1 - t / 0.82, 1.7)) : t < 0.97 ? 0.99 : 1;   /* accélère, cale à 99 %, puis 100 % */
        set(u); const i = Math.min(steps.length - 1, Math.floor(Math.min(t, 0.999) * steps.length)); if (i !== k) { k = i; st.textContent = steps[i]; }
        if (t > 0.5) disc.classList.add('fast');
        return t >= 1 || this.skip;
      });
      set(1); st.textContent = T('cd.done'); this.skip = false; await this.wait(450);
      this.sfx('fileFx', 'cd_pop', 0.6); o.classList.add('suck'); await this.wait(650);
      this.sfx('fileFx', 'cd_boom', 0.55); o.classList.add('flash'); await this.wait(220);
    } finally { o.classList.add('gone'); setTimeout(() => o.remove(), 900); this.skip = false; }
  }
  drawCard(c) {
    const C = this.cardFx; if (!C || !C.im) return;
    c.save(); c.globalAlpha = C.a;
    if (C.mosaic > 1.05) {   /* gros pixels qui s'affinent jusqu'à la pleine définition */
      const b = C.mosaic, w = Math.max(1, Math.ceil(W / b)), h = Math.max(1, Math.ceil(H / b));
      const m = this.mosCv || (this.mosCv = document.createElement('canvas')); if (m.width !== w || m.height !== h) { m.width = w; m.height = h; }
      const x = m.getContext('2d'); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(C.im, 0, 0, w, h);
      c.imageSmoothingEnabled = false; c.drawImage(m, 0, 0, w, h, 0, 0, w * b, h * b);
    } else { c.imageSmoothingEnabled = dn(C.im) > 1; c.drawImage(C.im, 0, 0, W, H); }
    if (C.title) this.drawCardTitle(c, C.title);
    if (C.ring) {   /* onde de choc lumineuse depuis le centre */
      const u = (this.now - C.ring) / 1.1;
      if (u < 1) { c.globalCompositeOperation = 'lighter'; for (const [k, col] of [[1, '200,235,255'], [0.75, '255,230,170']]) { const r = 10 + u * k * 330; c.strokeStyle = `rgba(${col},${(1 - u) * 0.9})`; c.lineWidth = 14 * (1 - u) + 1; c.beginPath(); c.ellipse(W / 2, H / 2, r, r * 0.62, 0, 0, Math.PI * 2); c.stroke(); }
        c.fillStyle = `rgba(255,255,255,${Math.max(0, 0.7 - u * 1.6)})`; c.fillRect(0, 0, W, H); }
    }
    c.restore();
  }
  drawCardTitle(c, L) {
    const T = this.now - L.t0, im = L.im, w = iw(im), h = ih(im), fall = clamp(T / 0.9, 0, 1), b = 1 - fall, bounce = fall < 1 ? -Math.abs(Math.cos(fall * Math.PI * 2.5)) * b * b * 90 : 0;
    const low = !(dn(im) > 1), x = Math.round(Math.min(W * L.cx - w / 2, W - 6 - w)), y = Math.round(H - 8 - h), yb = y + (low ? Math.round(bounce) : bounce), a = c.globalAlpha;
    const gr = c.createLinearGradient(0, y - 30, 0, H); gr.addColorStop(0, 'rgba(6,3,2,0)'); gr.addColorStop(1, 'rgba(6,3,2,0.62)'); c.globalAlpha = a * Math.min(1, T / 0.4); c.fillStyle = gr; c.fillRect(0, y - 30, W, H - y + 30);
    c.globalAlpha = a * Math.min(1, T / 0.2); c.imageSmoothingEnabled = !low; c.drawImage(im, x, yb, w, h);
    const p = (T - 1.3) / 1.1; if (p < 0 || p > 1) return;
    const cv = L.cv || (L.cv = document.createElement('canvas')); if (cv.width !== im.width) { cv.width = im.width; cv.height = im.height; }
    const s = cv.getContext('2d'); s.globalCompositeOperation = 'source-over'; s.clearRect(0, 0, cv.width, cv.height); s.drawImage(im, 0, 0);
    s.globalCompositeOperation = 'source-in'; const k = dn(im), sx = -60 * k + p * (cv.width + 120 * k), g = s.createLinearGradient(sx - 30 * k, 0, sx + 30 * k, cv.height * 0.4);
    g.addColorStop(0, 'rgba(255,255,230,0)'); g.addColorStop(0.5, 'rgba(255,255,230,0.6)'); g.addColorStop(1, 'rgba(255,255,230,0)'); s.fillStyle = g; s.fillRect(0, 0, cv.width, cv.height);
    c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = a * 0.6; c.drawImage(cv, x, yb, w, h); c.restore();
  }
  /* un aveugle a retrouvé la lumière : compte, toast, succès */
  award(id) { if (award(id)) this.toast(this.T('ach.' + id + '.title'), this.T('ach.' + id + '.text')); }
  lightUp(sceneId) {
    const r = light(sceneId), T = this.T; this.narrate('nar.lit');
    this.toast(T('ach.lit.title'), T('ach.lit', { n: r.count, t: r.total }));
    if (r.first) setTimeout(() => this.toast(T('ach.fiat.title'), T('ach.fiat.text')), 2600);
  }
  /* choix de dialogue : renvoie l'indice choisi */
  async ask(keys) {
    this.chk(); this.askEl.innerHTML = ''; this.choice = null; if (this.sel) this.setSel(null); this.toggleInv(false); this.closeCoin();
    keys.forEach((k, i) => { const b = el('button', 'pc-opt', this.T(k)); b.onclick = () => { this.choice = i; }; this.askEl.append(b); }); this.renderLine();
    await this.until(() => this.choice !== null); const c = this.choice; this.choice = null; this.askEl.innerHTML = ''; this.chk(); return c;
  }
  shake(ms = 500, amp = 3) { this.fx.shake = { end: this.now + ms / 1000, amp }; }
  /* une mise en scène annulée pendant un fondu (chapitre choisi au menu) s'arrête là : sinon sa suite rallumait l'écran noir de l'épisode suivant (22/12) */
  fade(to, ms = 600) {
    if (!to && !this.fx.fade && this.now - (this.clairA ?? -9) < 0.5) return Promise.resolve();   /* l'écran titre vient de révéler le décor : pas de second fondu depuis le noir (clignotement) */
    const tk = this.tok, scene = this.cutN > 0 && this.runTok === tk, from = this.fx.fade ? this.fx.fade.a : (to ? 0 : 1); this.fx.fade = { from, to, t0: this.now, ms: ms / 1000, a: from };
    const p = this.until(() => !this.fx.fade || this.fx.fade.a === to).then(() => { if (scene && this.tok !== tk) throw new Cancel(); });
    p.catch(() => {}); return p;   /* fondu lancé sans être attendu : pas d'erreur orpheline */
  }
  /* objet lancé : de (x0,y0) vers (x1,y1) avec un arc */
  async fly(sprName, [x0, y0], [x1, y1], ms = 500, arc = 30, spin = 0, scale = 1) {
    const e = { id: 'fly', spr: sprName, x: x0, y: y0, scale, visible: true, fly: true, rot: 0, noHot: true, flip: FACE_L.has(sprName) && x1 > x0 }; this.ents.push(e);   /* un dragon vole tête en avant */
    const t0 = this.now, d = ms / 1000;
    await this.until(() => { const t = Math.min(1, (this.now - t0) / d); e.x = x0 + (x1 - x0) * t; e.y = y0 + (y1 - y0) * t - Math.sin(t * Math.PI) * arc; e.rot = spin * t; return t >= 1; });
    this.ents = this.ents.filter(x => x !== e); this.chk();
  }
  async end(pre) { /* fin du jeu : textes `<pre>.title` et `<pre>.sub` */
    if (this.scene && !this.scene.hd) store.set('pc.s1done', true);
    await this.fade(1, 1200); const bonus = this.bonusRun;
    if (!bonus && this.scene && !this.scene.hd && this.teaserFirst(2)) { await this.playTeaser(2); this.musicOverride(null); }   /* fin de la saison 1 : la bande-annonce de la suite */ if (!bonus) clearSave(); const suite = !bonus && this.scene && !this.scene.hd && CHAPTERS2.find(x => x.id === 's2_11'); this.started = false; const d = el('div', 'pc-title socle'), c = el('div', 'pc-card'); const T = this.T;
    c.append(el('h1', '', T(pre + '.title')), el('p', '', T(pre + '.sub')), el('p', 'pc-fine', T('end.love')));
    const row = el('div', 'pc-btns'), a = el('button', 'sbtn acc', T(bonus ? 'end.replay' : 'end.again')); a.onclick = () => { d.remove(); bonus ? this.startAt(String(this.st && this.st.scene).startsWith('cercle_') ? CHAPTERS.find(x => x.extra) : CHAPTERS2.find(x => x.extra && this.st && this.st.scene.startsWith(x.id)) || CHAPTERS2.find(x => x.extra)) : this.newGame(); }; row.append(a); if (suite) {   /* fin de la saison 1 : ce n'est pas la fin du jeu, la suite d'abord (10/12) */ const s = el('button', 'sbtn acc', T('end.s2')); s.onclick = () => { d.remove(); this.titleEl = null; this.hushVoices(); this.startAt(suite); }; a.classList.remove('acc'); row.prepend(s); } if (bonus) { const m = el('button', 'sbtn', T('end.menu')); m.onclick = () => { d.remove(); this.titleEl = null; this.bonusRun = false; this.showTitle(); }; row.append(m); } c.append(row); d.append(c); this.stage.append(d); this.titleEl = d; snd.jingle();
  }

  /* plein écran (la fenêtre de jeu remplit l'écran, la scène s'agrandit au maximum) et choix de l'agrandisseur d'image */
  toggleFullscreen() {
    const r = this.root, d = document;
    if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen).call(d);
    else (r.requestFullscreen || r.webkitRequestFullscreen || (() => {})).call(r);
  }
  setFilter(f, quiet) {
    this.filter = f; store.set('pc.filter', f); if (this.scaler) this.scaler.mode = f;
    if (!quiet) this.toast(this.T('ui.filter'), this.T('ui.filter.' + f));
  }
  cycleFilter() { const L = ['sharp', 'nearest', 'smooth', 'scale2x', 'scale4x']; this.setFilter(L[(L.indexOf(this.filter) + 1) % L.length]); }
  /* ambiances sonores du décor (boucles + sons ponctuels), interrupteur ≈ mémorisé */
  setAmbience(on, quiet) { this.ambId = null; this.ambOn = !!on; store.set('pc.amb', !!on); this.ambBtn.classList.toggle('off', !on); this.ambBtn.title = this.T ? this.T(on ? 'ui.ambOn' : 'ui.ambOff') : ''; snd.ambSwitch(on); if (!quiet && on) this.ambT = -9; }
  updateAmbience() {
    if (!this.scene || !this.started) return; const n = this.night, deep = n && n.level >= 2 && n.st !== 'wake', sc = this.scene.id, A = deep ? ['night', 0.55] : this.scene.amb || AMB[sc];
    if (A && A[0] !== this.ambId) { this.ambId = A[0]; snd.ambient(A[0], A[1]); } else if (!A && this.ambId) { this.ambId = null; snd.ambStop(); }   /* scène sans ambiance (saison 2) : on coupe celle d'avant */
    if (this.now - this.ambT > 0.3) { this.ambT = this.now; snd.ambVol(this.hiBusy() || this.lowBusy() ? 0.5 : 1); }
    if (this.now >= this.ambNext) { this.ambNext = this.now + 5 + Math.random() * 9; if (!this.hiBusy() && !this.lowBusy() && !this.titleEl) { const k = snd.oneshotFor(sc, deep, !!this.scene.interior); if (k) snd.oneshot(k); } }
  }
  /* centre d'une zone cliquable (rectangle ou polygone) : sert à tourner le héros vers elle */
  center(h) { if (h.rect) return { cx: (h.rect[0] + h.rect[2]) / 2, cy: (h.rect[1] + h.rect[3]) / 2 }; const p = h.poly || [], n = p.length || 1; return { cx: p.reduce((a, q) => a + q[0], 0) / n, cy: p.reduce((a, q) => a + q[1], 0) / n }; }
  /* obstacles mobiles pour la recherche de chemin : les personnages et objets posés au sol */
  blockers() { return this.ents.filter(e => !e.isHero && e.visible !== false && !e.noHot && !e.nhide && e.solid !== false && e.hot).map(e => [e.x, e.y, ...(e.block || this.scene.blockR || [9, 4])]); }   /* e.block : emprise au sol d'un grand objet (voiture, charrette) */

  /* ───────── actions ───────── */
  pick(x, y) {
    for (const a of this.amb || []) if (a.hit && a.hit(x, y)) return { id: a.id, name: 'n.' + a.id };
    const es = this.ents.filter(e => e.visible !== false && e.hot && !e.noHot).sort((a, b) => b.y - a.y);
    for (const e of es) { const r = e.hit || this.entRect(e); if (r && x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3]) return { id: e.id, name: e.name || 'n.' + e.id, at: e.at || [e.x, e.y + 4], isEnt: true, cx: e.x, cy: e.y - 24 }; }
    for (let i = this.hot.length - 1; i >= 0; i--) { const h = this.hot[i], r = h.rect; if (r ? (x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3]) : hitPoly(x, y, h.poly)) return { id: h.id, name: 'n.' + h.id, at: h.at, dir: h.dir, rect: h.rect, ...this.center(h) }; }
    return null;
  }
  entRect(e) { const im = this.spr(e.spr); if (!im) return null; const s = this.sc(e), w = iw(im) * s, h = ih(im) * s; return [e.x - w / 2, e.y - h, e.x + w / 2, e.y]; }
  /* clic sur la scène : sol = aller (tout de suite) ; objet tenu = l'utiliser ; sinon on attend : relâché vite = aller vers,
     maintenu = pièce des verbes */
  onDown(e) {
    if (this.teaserEl) return;
    if (this.cine || this.cineEnd) { if (e.button !== 2) this.cineSkip(); return; }
    /* pendant une réplique, un clic ne fait que la passer (et seulement après un court délai de lecture) : il ne lance pas une autre action */
    if (this.bubbles.length && !this.titleEl && e.button !== 2) { if (this.now - (this.sayT0 || 0) > 0.6) this.skip = true; return; }
    if (e.button === 2 || this.locked || this.titleEl) { if (this.locked) this.skip = true; return; }
    snd.unlock(); this.mouse = this.pos(e);
    if (this.night) { wakeNight(this); return; }
    if (!this.started) return;
    const p = this.mouse, tg = this.pick(...p);
    if (this.invOpen) this.toggleInv(false);
    this.setHover(tg);
    if (this.sel) { if (!tg) return this.input(() => this.walkTo(p[0], p[1])); const it = this.sel; this.setSel(null); return this.input(() => this.act('use', tg, it)); }
    if (!tg) return this.input(() => this.walkTo(p[0], p[1]));
    this.startPress(e, tg, null);
  }
  /* clic sur un emplacement du tiroir : objet tenu = « utiliser avec » (ou le reposer) ; sinon relâché vite = le prendre en main,
     maintenu = pièce des verbes de l'objet */
  slotDown(e, id) {
    if (e.button === 2 || this.locked || !this.started || this.titleEl) return; snd.unlock();
    if (this.night) { wakeNight(this); return; }
    if (this.sel) return this.onItem(id);
    this.startPress(e, null, id, this.slotCenter(e.currentTarget));
  }
  slotCenter(b) { const r = this.stage.getBoundingClientRect(), q = b.getBoundingClientRect(); return [(q.left + q.width / 2 - r.left) / r.width * W, (q.top + q.height / 2 - r.top) / r.height * H]; }
  startPress(e, tg, item, anchor) {
    try { e.target.setPointerCapture(e.pointerId); } catch {}
    const p = this.pos(e); this.press = { id: e.pointerId, t0: this.now, tg, item, touch: e.pointerType === 'touch', anchor: anchor || p };
    if (this.press.touch) this.openCoin();                    // au doigt, pas d'attente : la pièce s'ouvre au toucher et reste ouverte
  }
  coinOpen() { return !!this.coin && this.coin.closeT == null; }
  openCoin() {
    const pr = this.press; if (!pr || this.coinOpen()) return; const m = COIN.R + 3, [ax, ay] = pr.anchor;
    this.coin = { cx: clamp(Math.round(ax), m, W - m), cy: clamp(Math.round(ay), m, H - m), t0: this.now, tg: pr.tg, item: pr.item, hi: null, armed: false, ox: this.mouse[0], oy: this.mouse[1] };
    this.clearBarks(); this.hushNarr(); snd.coin(); this.renderLine();
  }
  /* le verbe visé ne s'allume qu'une fois le curseur déplacé depuis l'ouverture (pièce recentrée près d'un bord : pas de choix involontaire) */
  coinMove() {
    const c = this.coin, [x, y] = this.mouse; if (!c.armed && Math.hypot(x - c.ox, y - c.oy) >= 3) c.armed = true;
    const v = c.armed ? coinSector(c, x, y) : null; if (v !== c.hi) { c.hi = v; if (v) snd.click(); this.renderLine(); }
  }
  onUp(e) {
    const pr = this.press; if (!pr || pr.id !== e.pointerId) return; this.press = null;
    if (this.coinOpen()) { const c = this.coin; if (c.hi && e.type !== 'pointercancel') return this.coinPick(c.hi); if (!c.armed) return; return this.closeCoin(); }
    if (e.type === 'pointercancel' || this.locked || this.titleEl) return;
    if (pr.item) return this.onItem(pr.item);
    this.quick(pr.tg);
  }
  /* clic court sur une zone : y aller ; sur le héros ou sur un élément lointain (ciel, montagne), le regarder */
  quick(tg) {
    if (!tg) return;
    if (tg.id === 'hero' || (!tg.at && !tg.isEnt)) return this.input(() => this.act('look', tg));
    this.input(() => this.act('walk', tg));
  }
  coinPick(v) {
    const c = this.coin; if (!c) return; this.closeCoin();
    if (c.item) { if (v === 'use') { if (c.item === 'lamp') return this.input(() => rubLamp(this)); this.setSel(c.item); return; } return this.input(() => this.act(v, { id: c.item, name: 'n.' + c.item, isItem: true })); }
    const tg = c.tg; this.input(() => this.act(tg.id === 'hero' && v === 'use' ? 'look' : v, tg));
  }
  closeCoin() { if (this.coinOpen()) { this.coin.closeT = this.now; this.coin.hi = null; } this.renderLine(); }
  /* clic droit : refermer la pièce, sinon reposer l'objet tenu, sinon ouvrir / fermer la besace */
  onRight() {
    if (this.coinOpen()) return this.closeCoin();
    if (this.locked || this.titleEl || !this.started || this._noUi) { if (this.locked) this.skip = true; return; }
    if (this.sel) return this.setSel(null);
    this.toggleInv();
  }
  onItem(id) {
    snd.click();
    if (this.locked) return;
    if (!this.sel && id === 'lamp') { this.toggleInv(false); return this.input(() => rubLamp(this)); }   // la lampe se frotte d'un clic : le génie des indices
    if (!this.sel) return this.setSel(id);                    // le tiroir reste ouvert : il se referme quand le curseur remonte dans la scène
    if (this.sel === id) return this.setSel(null);
    const it = this.sel; this.setSel(null); this.input(() => this.act('use', { id, name: 'n.' + id, isItem: true }, it));
  }
  faceTg(tg) { const e = tg.isEnt && this.ent(tg.id); if (e && e.isHero) { e.back = false; e.front = true; } else if (e) { this.face(e.x, e.y - 24); if (!e.isHero) this.turnEnt(e, this.hero.x); } else if (tg.cx !== undefined) this.face(tg.cx, tg.cy); else if (tg.at) this.face(tg.at[0] + (tg.dir === 'l' ? -9 : 9)); }
  /* masque d'opacité d'une image (mis en cache) */
  mask(im) { const c = this.mcache || (this.mcache = new Map()); let m = c.get(im); if (m) return m;
    const cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height; const x = cv.getContext('2d'); x.drawImage(im, 0, 0);
    const d = x.getImageData(0, 0, im.width, im.height).data, a = new Uint8Array(im.width * im.height); for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3] > 128 ? 1 : 0;
    m = { w: im.width, h: im.height, a }; c.set(im, m); return m; }
  /* part du corps du héros, debout en p, que recouvre le personnage e (au pixel près, d'après la transparence réelle des deux images) */
  cover(p, e) {   /* -> [part du corps, part des pieds (bas du corps), part du personnage e que le héros recouvre] */
    const hi = this.spr(this.heroStand()), ei = this.spr(this.frame(e)) || this.spr(e.spr); if (!hi || !ei) return [0, 0, 0];
    const hs = this.persp(p[1]) / dn(hi), es = this.sc(e) / dn(ei), Hm = this.mask(hi), Em = this.mask(ei);
    const hx0 = p[0] - hi.width * hs / 2, hy0 = p[1] - hi.height * hs, ex0 = e.x - ei.width * es / 2, ey0 = e.y - (e.bob || 0) - ei.height * es, fy = p[1] - hi.height * hs * 0.2;
    if (hx0 > ex0 + ei.width * es || ex0 > hx0 + hi.width * hs || hy0 > e.y || ey0 > p[1]) return [0, 0, 0];
    let n = 0, k = 0, nf = 0, kf = 0; if (Em.n == null) Em.n = Em.a.reduce((t, v) => t + v, 0);
    for (let y = hy0; y < p[1]; y += 1.5) for (let x = hx0; x < hx0 + hi.width * hs; x += 1.5) {
      const u = Math.floor((x - hx0) / hs), v = Math.floor((y - hy0) / hs); if (!Hm.a[v * Hm.w + u]) continue; n++; const foot = y >= fy; if (foot) nf++;
      let eu = Math.floor((x - ex0) / es); const ev = Math.floor((y - ey0) / es); if (e.flip) eu = Em.w - 1 - eu;
      if (eu >= 0 && ev >= 0 && eu < Em.w && ev < Em.h && Em.a[ev * Em.w + eu]) { k++; if (foot) kf++; } }
    return [n ? k / n : 0, nf ? kf / nf : 0, Math.min(1, k * 2.25 / Math.max(4, Em.n * es * es))];
  }
  /* où se placer pour agir : le point prévu, sauf si le héros y serait caché par un personnage (plus bas à l'écran, donc dessiné devant lui)
     ou fondu dans son corps (même profondeur) ; alors le point libre le plus proche, sur la zone de marche */
  approach(tg, tol = 0.04) {
    const at = tg.at; if (!at) return at;
    const others = this.ents.filter(e => !e.isHero && e.visible !== false && !e.noHot && e.spr);
    /* gêne visuelle en p : caché par un personnage devant lui (jambes et pieds comptent double), ou fondu dans un personnage juste derrière */
    const tgE = tg.isEnt && this.ent(tg.id), tall = e => { const b = this.bodyBox(e); return b && b[3] - b[1] > 34; }, wide = e => { const b = this.bodyBox(e); return b && b[2] - b[0] > 84; };
    const over = p => others.reduce((t, e) => { const [f, ff, fe] = this.cover(p, e); if (!f) return t; return t + (e.y + (e.z || 0) >= p[1] ? f * 3 + ff * 2 : (e === tgE && tall(e) && !wide(e) ? f * 4 : e.y > p[1] - 20 ? f * 1.5 : 0) + (e.hot && !e.noHot ? Math.max(0, fe - 0.06) * (tall(e) ? 1.2 : 0.45) : 0)); }, 0);   /* la cible : on lui parle à côté, jamais par-dessus ; ce qui se clique reste visible */
    if (over(at) < tol) return at;
    let best = at, bc = 600 * over(at);
    for (let dy = -8; dy <= 12; dy += 4) for (let dx = -84; dx <= 84; dx += 4) { const p = [at[0] + dx, at[1] + dy], d = Math.abs(dx) + Math.abs(dy) * 2; if (d >= bc || p[0] < 26 || p[0] > W - 26 || !this.walk.inside(p[0], p[1])) continue; const c = d + 600 * over(p); if (c < bc) { bc = c; best = p; } }
    return best;
  }
  async act(verb, tg, item) {
    this.tgAt = tg.isItem ? null : [tg.cx ?? this.hero.x, tg.cy ?? this.hero.y - 40];
    if (!tg.at && !tg.isItem && !tg.isEnt && verb !== 'look' && verb !== 'walk') { const done = this.scene.on && await this.scene.on(this, verb, tg.id, item); if (!done) await this.fallbackFar(verb, tg, item); return; }
    if (verb === 'walk') { if (!tg.at) { await this.say('hero', 'def.far'); return; } await this.walkTo(...this.approach(tg, tg.isEnt ? 0.04 : 0.3));   /* une sortie : on va jusqu'à la porte, sauf si quelqu'un la cache ou la garde (on s'arrête à côté) */ this.faceTg(tg); if (this.scene.on) await this.scene.on(this, 'walk', tg.id); return; }
    if (verb !== 'look' && !tg.isItem && tg.at) { await this.walkTo(...(item === 'wabbajack' && this.scene.hd ? this.wabSpot(tg) : this.approach(tg))); this.faceTg(tg); if ((verb === 'take' || verb === 'use') && this.spr('hero.sReach') && !this.hero.back) { this.hero.pose = 'hero.sReach'; setTimeout(() => { if (this.hero) this.hero.pose = null; }, 1100); } } else if (verb === 'look' && !tg.isItem) this.faceTg(tg);
    const sc = this.scene; let done = false;
    if (sc.on) done = await sc.on(this, verb, tg.id, item);
    if (!done) await this.fallback(verb, tg, item);
    this.save();
  }
  /* cible hors d'atteinte : réplique propre à l'objet tenu (flèche brandie vers la tour), sinon à la cible, sinon « trop loin » */
  async fallbackFar(verb, tg, item) {
    const T = this.T, use = 'use.' + tg.id, k = verb === 'talk' ? ['talk.' + tg.id] : verb === 'take' ? ['take.' + tg.id] : item ? [`use.${item}.${tg.id}`, `use.${tg.id}.${item}`, use] : [use];
    await this.say('hero', k.find(x => T.has(x)) || 'def.far');
  }
  async fallback(verb, tg, item) {
    const T = this.T; let k;
    if (item === 'shout' && this.scene && this.scene.hd) {   /* le Cri sur ce qui n'y réagit pas : l'onde part quand même */
      const e = this.ent(tg.id), h = this.hero, x = e ? e.x : tg.cx ?? h.x + 40, y = e ? e.y - 30 : tg.cy ?? h.y - 40; this.face(x); shout(this, h.x + (h.dir === 'l' ? -14 : 14), h.y - 50, h.dir === 'l' ? -1 : 1); this.shake(400, 3);
      await this.say('hero', [`use.shout.${tg.id}`, 's2.shout.none'].find(x2 => T.has(x2))); return;
    }
    if (verb === 'look') k = ['look.' + tg.id, 'def.look'];
    else if (verb === 'take') k = tg.isItem ? ['def.takeItem'] : ['take.' + tg.id, 'def.take'];
    else if (verb === 'talk') k = ['talk.' + tg.id, 'def.talk'];
    else if (item) k = [`use.${item}.${tg.id}`, `use.${tg.id}.${item}`, item === tg.id ? 'def.useSelf' : 'def.useWith'];
    else k = ['use.' + tg.id, 'def.use'];
    const key = k.find(x => T.has(x)); await this.say('hero', key); if (key.startsWith('def.') && Math.random() < 0.4 && this.now - this.lastNarr > 20) this.narrate('nar.fail');
  }
  key(e) {
    if (this.discEl) { if (['Escape', ' ', 'Enter'].includes(e.key)) { e.preventDefault(); this.discEl.close(); } return; }
    if (this.teaserEl) { if (['Escape', ' ', 'Enter'].includes(e.key)) { e.preventDefault(); this.teaserEl.end(); } return; }   /* bande-annonce : Échap la passe sans sauter l'intro du chapitre */
    if (this.titleEl) { if (this.titleEl.key) this.titleEl.key(e); return; }
    if (this.cine || this.cineEnd) { if (e.key === 'Escape') this.cineSkip(); else if (e.key === ' ' || e.key === 'Enter') { this.skip = true; e.preventDefault(); } return; }
    const k = e.key;
    if (k === ' ' || k === 'Enter') { this.skip = true; e.preventDefault(); }
    else if (k === 'i' || k === 'I' || k === 'Tab') { e.preventDefault(); if (!this._noUi) this.toggleInv(); }
    else if (k === 'f' || k === 'F') this.toggleFullscreen();
    else if (k === 'g' || k === 'G') this.cycleFilter();
    else if (k === 'Escape') {
      if (this.coinOpen()) this.closeCoin(); else if (this.sel) this.setSel(null); else if (this.invOpen) this.toggleInv(false);
      else if (!(document.fullscreenElement || document.webkitFullscreenElement)) this.showTitle(true);
    }
  }

  /* ───────── mise à jour et rendu ───────── */
  update(dt) {
    this.now += dt; const h = this.hero;
    if (h && this.scene) {
      let moving = false;
      if (h.path.length) {
        const [tx, ty] = h.path[0], dx = tx - h.x, dy = ty - h.y, dist = Math.hypot(dx, dy), s = this.persp(h.y), step = (78 * s * dt + 6 * dt) * (this.scene.walkK || 1); moving = true;
        /* vue selon la direction : profil, trois-quarts (s'il a ces images), face ou dos */
        const q4 = HERO.walkQF && this.spr(HERO.walkQF[0]) && this.spr(HERO.walkQB[0]), v = q4 ? this.viewOf(dx, dy) : (Math.abs(dy) > Math.abs(dx) * 1.6 ? (dy > 0 ? 'f' : 'b') : 's');
        if (Math.abs(dx) > 0.2) h.dir = dx > 0 ? 'r' : 'l';
        if ((v === 'f' || v === 'b') && this.spr('hero.fWalkA') && this.spr('hero.bWalkA')) { h.front = v === 'f'; h.back = v === 'b'; h.quarter = null; }
        else if (v === 'qf' || v === 'qb') { h.front = false; h.back = false; h.quarter = v; }
        else if (Math.abs(dx) > 0.2) { h.front = false; h.back = false; h.quarter = null; }
        if (dist <= step) { h.x = tx; h.y = ty; h.path.shift(); } else { h.x += dx / dist * step; h.y += dy / dist * step; }
        h.walkD += step;
      }
      const s = this.persp(h.y);
      if (!moving) h.quarter = null;   /* à l'arrêt : profil, face ou dos (pas de pose de repos en trois-quarts) */
      h.flip = !this.scene.hd && h.dir === 'l' && !h.front && !h.back;   /* S2 : vues gauche et droite dessinées, pas de miroir */
      if (moving) h.pose = null;
      h.spr = this.heroFrame(h, moving, s);
      if (moving && this.scene.hd) {   /* S2 : le cycle LTX porte le mouvement ; un pas sonore à chaque appui (deux par cycle), selon le sol (scene.steps) */
        h.bob = 0; const A = this.s2anim && this.s2anim[S2.HERO_LIFE.walk[h.back ? 'b' : h.front ? 'f' : h.dir === 'l' ? 'l' : 'r']], ph = A && A.stride ? Math.floor(h.walkD / (A.stride * s * A.n / 2)) : Math.floor(this.now / 0.42);
        if (ph !== h.stepPh) { h.stepPh = ph; if (this.scene.steps) snd.stepFile(this.scene.steps, 6, 0.3 + 0.3 * s); else snd.step(); }
      }   /* S2 : le cycle de marche LTX porte le mouvement */
      else if (moving) { h.bob = Math.abs(Math.sin(h.walkD / (5.2 * s) * Math.PI / 2)) * (this.spr('hero.w1') ? 0.7 : 1.2) * s; if (this.now >= (h.stepT || 0)) { snd.step(); h.stepT = this.now + 0.3; } } else h.bob = 0;
    }
    this.ents.forEach(e => {
      /* déplacement scripté : la vitesse suit la profondeur (plus lent au fond, sauf e.rawSpeed), la vue suit la direction */
      if (e.goal) {
        const [gx, gy, sp] = e.goal, dx = gx - e.x, dy = gy - e.y, d = Math.hypot(dx, dy);
        if (e.goalS0 == null) e.goalS0 = this.persp(e.y);
        const st = sp * dt * (e.rawSpeed ? 1 : this.persp(e.y) / e.goalS0);
        if (d <= st) { e.x = gx; e.y = gy; e.goal = null; e.goalS0 = null; } else {
          e.x += dx / d * st; e.y += dy / d * st; e.walkD = (e.walkD || 0) + st;
          const walker = ANIM[e.spr] && ANIM[e.spr].walk;
          if (walker && d > 0.5) { e.view = e.fixView || this.viewOf(dx, dy); e.vr = Math.abs(dy) / Math.max(0.01, Math.abs(dx)); }
          /* il regarde où il va : profil retourné selon le sens de marche et le côté où regarde son image d'origine (FACE_L) ;
             saison 1 : aussi les personnages à une seule image ; saison 2 : vues gauche et droite dessinées, pas de miroir */
          if ((walker || !this.scene.hd) && !e.noTurn && d > 0.5 && Math.abs(dx) > 0.3 && e.view !== 'f' && e.view !== 'b') e.flip = (dx < 0) !== FACE_L.has(e.spr); else if (this.scene.hd && d > 0.5 && Math.abs(dx) > 0.3) this.turnEnt(e, gx);
        }
      } else if (e.goalS0 != null) e.goalS0 = null;
    });
    for (let i = this.barks.length - 1; i >= 0; i--) { const k = this.barks[i], e = this.ent(k.who); if (!e || this.now > k.end) { k.b.remove(); if (!e && k.au) k.au.pause(); this.barks.splice(i, 1); } else { const [ax, ay] = this.headPos(e); this.placeBubble(k.b, ax, ay); } }
    if (this.cine) this.cine.update(dt);
    updateFx2(this, dt);
    if (this.titleOn && this.titleArt) this.titleArt.update(dt);
    if (this.scene && this.scene.tick) this.scene.tick(this, dt);
    const s1 = !(this.scene && this.scene.hd);   /* clins d'œil, vitrail et nuit : faits pour la saison 1 */
    if (!this.cine && s1) { updateWinks(this, dt); updateGlass(this, dt); } this.updateAmbience();
    if (this.night) updateNight(this, dt); else if (s1 && this.started && !this.titleEl && this.alive && !this.cine && !this.cineEnd) { if (this.locked || this.bubbles.length || this.barks.length || this.narr) this.lastMove = Math.max(this.lastMove, this.now - IDLE_NIGHT + 25); else if (this.now - this.lastMove > IDLE_NIGHT && !(this.gl && this.gl.run) && document.visibilityState === 'visible' && this.hero) startNight(this); }
    this.pumpNarr(); this.nface.update(); this.updateUi();
    for (let i = this.waiters.length - 1; i >= 0; i--) { const w = this.waiters[i]; if (w.cond()) { this.waiters.splice(i, 1); w.res(); } }
    const f = this.fx.fade; if (f) { const t = clamp((this.now - f.t0) / f.ms, 0, 1); f.a = f.from + (f.to - f.from) * t; if (t >= 1) { f.a = f.to; if (f.to === 0) delete this.fx.fade; } }
  }
  /* interface par-dessus la scène : masquée hors du jeu libre ; appui long -> pièce ; astuce de la pièce à la première prise en main */
  updateUi() {
    const no = !this.started || this.locked || !!this.titleEl || !!this.titleOn || !!this.cine || !!this.cineEnd || this.askEl.childElementCount > 0 || !!this.night || !!(this.gl && this.gl.run);
    if (no !== this._noUi) { this._noUi = no; this.root.classList.toggle('pc-noui', no); if (no) { this.toggleInv(false); this.closeCoin(); this.press = null; } this.renderLine(); }
    if (this.press && !this.coinOpen() && this.now - this.press.t0 >= HOLD_S) this.openCoin();
    if (!no && this.scene && !this.tipDone) { this.tipDone = true; if (!store.get('pc.coinTip', false)) { store.set('pc.coinTip', true); setTimeout(() => { if (this.alive && !this.titleEl) this.toast(this.T('ui.coin.title'), this.T('ui.coin.tip'), 8000); }, 900); } }
  }
  drawUi() {
    const u = this.uctx, charging = this.press && !this.coin && !this.press.touch && this.now - this.press.t0 > CHARGE_S;
    if (!this.coin && !charging) { if (this.uiDirty) { u.clearRect(0, 0, W, H); this.uiDirty = false; } return; }
    u.clearRect(0, 0, W, H); this.uiDirty = true;
    if (charging) drawCharge(u, this.press.anchor[0], this.press.anchor[1], clamp((this.now - this.press.t0 - CHARGE_S) / (HOLD_S - CHARGE_S), 0, 1));
    if (this.coin && !drawCoin(u, this.coin, this.now)) { this.coin = null; this.renderLine(); }
  }
  draw() {
    this.drawUi();
    const c = this.ctx, k = this.scene && this.scene.hd && !this.s2low && !this.titleOn && !this.cine ? 2 : 1;
    if (k !== this.k) this.setRes(k);
    if (c) c.setTransform(this.k, 0, 0, this.k, 0, 0);
    if (c && this.titleOn && this.titleArt && !this.cine) { this.titleArt.draw(c); if (this.actx && this.now - this.ambT > 0.12) { this.ambT = this.now; this.actx.drawImage(this.cv, 0, 0, 48, 27); } if (this.scaler) this.scaler.render(); return; }
    if (c && this.cine) { this.cine.draw(c); if (this.fx.fade) { c.fillStyle = `rgba(0,0,0,${this.fx.fade.a})`; c.fillRect(0, 0, W, H); } if (this.actx && this.now - this.ambT > 0.12) { this.ambT = this.now; this.actx.drawImage(this.cv, 0, 0, 48, 27); } if (this.scaler) this.scaler.render(); return; }
    if (!c || !this.scene || !this.bg || !this.bg.width) { if (c) { c.fillStyle = '#000'; c.fillRect(0, 0, W, H); if (this.scaler) this.scaler.render(); } return; }
    c.save(); const sh = this.fx.shake; if (sh && this.now < sh.end) c.translate(Math.round((Math.random() - .5) * sh.amp * 2), Math.round((Math.random() - .5) * sh.amp * 2));
    if (this.bg) c.drawImage(this.bg, 0, 0, W, H);
    if (this.sky) drawSky(c, this.sky, this.now);
    if (this.amb) this.amb.forEach(a => a.draw(this, c, this.now));
    if (this.scene.hd) { this.drawVideos(c); drawFxBack(this, c); if (this.scene.drawBack) this.scene.drawBack(this, c); }   /* drawBack : dessin d'une scène sur le décor, derrière les acteurs (alphabet du chapitre 21) */
    /* avant-plans du décor : { polys, y } se range en profondeur avec les acteurs (cache ce qui est derrière sa ligne de sol y,
       pas ce qui passe devant) ; un simple polygone reste devant tout le monde ; this.fgExtra : avant-plans posés par un script */
    const fg = [...(this.scene.fg || []), ...(this.fgExtra || [])], occ = fg.filter(o => !Array.isArray(o)).map(o => ({ occ: o, y: o.y, z: 0 }));
    [...this.ents.filter(e => e.visible !== false), ...occ].sort((a, b) => (a.y + (a.z || 0)) - (b.y + (b.z || 0))).forEach(e => (e.occ ? this.drawOcc(e.occ.polys) : this.drawEnt(e)));
    fg.filter(o => Array.isArray(o)).forEach(p => this.drawOcc([p]));
    drawFx2(this, c);
    drawLightFx(this, c, this.now - (this._lfxT ?? this.now)); this._lfxT = this.now;   /* scènes réglées seulement (data/lightfx.js) */
    if (this.scene && this.scene.draw) this.scene.draw(this, c);   /* dessin propre à une scène, par-dessus les acteurs (indicateur « Caché ») */
    c.restore();
    if (!this.scene.hd) { drawWinks(this, c); drawNight(this, c); drawGlass(this, c); }
    if (this.overFx) this.overFx(c);   /* plein écran par-dessus la scène (faux écran de chargement du génie) */
    if (this.fx.fade) { c.fillStyle = `rgba(0,0,0,${this.fx.fade.a})`; c.fillRect(0, 0, W, H); }
    if (this.cardFx) { this.drawCard(c); drawFx2(this, c); }   /* vignette par-dessus le fondu, avec ses étincelles (redessinées devant elle) */
    if (this.actx && this.now - this.ambT > 0.12) { this.ambT = this.now; this.actx.drawImage(this.cv, 0, 0, 48, 27); }
    if (this.scaler) this.scaler.render();
  }
  /* redessine le décor dans ces polygones : ce qu'il contient repasse devant les acteurs déjà dessinés */
  drawOcc(polys) { const c = this.ctx; c.save(); c.beginPath(); polys.forEach(p => { p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); }); c.clip(); c.drawImage(this.bg, 0, 0, W, H); c.restore(); }
  drawEnt(e) {
    if (e.sleepF != null) { const k = this.sleepKey(e), sh = k && this.sleepSheet(k); if (sh) return this.drawSleep(e, this.sleepIdx[k], sh); }
    const im = this.spr(this.frame(e)) || this.spr(e.spr); if (!im) return; const c = this.ctx, s = this.sc(e), w = iw(im) * s, h = ih(im) * s;
    if (this.scene && this.scene.hd && !e.fly) return this.drawEnt2(e, im, s, w, h);
    c.save(); c.imageSmoothingEnabled = dn(im) > 1; if (e.alpha !== undefined) c.globalAlpha = e.alpha; if (e.clipY != null) { c.beginPath(); c.rect(0, 0, W, Math.round(e.clipY)); c.clip(); }   /* clipY : caché sous cette ligne (le génie qui sort de terre) */
    c.translate(Math.round(e.x), Math.round(e.y - (e.bob || 0) - (e.float ? e.float + Math.sin(this.now * 2.4) * 2 : 0)));   /* float : flotte au-dessus du sol */
    if (e.nrot) c.translate(0, Math.min(1, Math.abs(e.nrot) / 1.5708) * Math.max(0, h - w) / 2);
    if (e.rot || e.nrot) { c.translate(0, -h / 2); c.rotate((e.rot || 0) + (e.nrot || 0)); c.translate(0, h / 2); }
    if (e.flip) c.scale(-1, 1);
    if (e.talk) c.scale(1, 1 + 0.018 * Math.sin(this.now * 26));
    if (dn(im) > 1) c.drawImage(im, -w / 2, -h, w, h); else c.drawImage(im, Math.round(-w / 2), Math.round(-h), Math.round(w), Math.round(h)); c.restore();
  }
  /* acteur de la saison 2 : ombre douce au sol, puis le sprite éclairé par le décor (scene.light : teinte de nuit, lumière chaude
     d'une lanterne selon la distance) ; e.noLight pour ce qui émet sa propre lumière (fantôme), e.noShadow pour ce qui n'est pas au sol */
  drawEnt2(e, im, s, w, h) {
    const c = this.ctx, a = e.alpha ?? 1, fl = e.float ? e.float + Math.sin(this.now * 2.4) * 2 : 0, low = !(dn(im) > 1);
    /* pieds posés sur la ligne de sol (08/12/2026) : le vide transparent sous les pieds de l'image est rattrapé (sinon le personnage flotte
       au-dessus de son ombre) ; ombre en deux couches : contact sombre sous les semelles (largeur des pieds, pas de la cape ni du bâton),
       puis ombre douce plus large */
    const F = !e.noShadow && !e.float && !low ? S2.feet(im) : null, pad = F ? F.pad * h : 0;
    if (!e.noShadow && a > 0.05) { const sh = S2.shadowImg(); c.save(); c.imageSmoothingEnabled = true;
      const SS = F && S2.soleShadow(im);
      if (SS) { /* ombre douce légère autour des pieds, puis ombre de contact sous chaque semelle (même cadre que l'image, retournée avec elle) */
        const fx = e.x + (F.cx - 0.5) * w * (e.flip ? -1 : 1), frx = Math.max(w * 0.12, F.hw * w * 1.35), cy = e.y - h * 0.025;
        c.globalAlpha = a * 0.3; c.drawImage(sh, fx - frx * 1.4, cy - frx * 0.3, frx * 2.8, frx * 0.6);
        c.globalAlpha = a * 0.9; c.translate(e.x, e.y); if (e.flip) c.scale(-1, 1); c.drawImage(SS, -w * (SS.kx || 1) / 2, -h, w * (SS.kx || 1), h * (SS.k || 1)); }
      else { const rx = w * (e.float ? 0.42 : 0.36), ry = rx * 0.24; c.globalAlpha = a * (e.float ? 0.16 : 0.42); c.drawImage(sh, e.x - rx, e.y - ry, rx * 2, ry * 2); }
      c.restore(); }
    let src = im, L = this.scene.light; const dyn = this.ents.filter(o => o.light && o !== e && o.visible !== false && (o.alpha ?? 1) > 0.2);
    if (dyn.length) L = { ...(L || {}), lamps: [...((L && L.lamps) || []), ...dyn.map(o => ({ x: o.x, y: o.y - (o.float || 0), ...o.light }))] };   /* lumière portée par un personnage (fantôme) */
    const scr = this.scratch || (this.scratch = [document.createElement('canvas'), document.createElement('canvas')]);
    if (L && !e.noLight && !low) src = S2.lit(im, L, e, scr);
    if (e.tint) src = S2.tinted(src, e.tint, e.tintK ?? 0.75, scr[1]);   /* couleur imposée (mouton du Wabbajack), luminosité gardée */
    c.save(); c.imageSmoothingEnabled = !low; c.globalAlpha = a;
    if (e.clip) { c.beginPath(); e.clip.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.clip(); }   /* e.clip : visible seulement dans ce polygone (serpents au fond d'une fosse) */
    if (e.clipY != null) { c.beginPath(); c.rect(0, 0, W, e.clipY); c.clip(); }
    c.translate(low ? Math.round(e.x) : e.x, (low ? Math.round(e.y - (e.bob || 0) - fl) : e.y - (e.bob || 0) - fl));
    if (e.rot) { c.translate(0, -h / 2); c.rotate(e.rot); c.translate(0, h / 2); }
    if (e.flip) c.scale(-1, 1);
    if (low) c.drawImage(src, Math.round(-w / 2), Math.round(-h), Math.round(w), Math.round(h)); else c.drawImage(src, -w / 2, -h + pad, w, h);
    c.restore();
  }
  /* image e.sleepF de la planche du coucher : cadre fixe ancré au sol (ax, ay) ; e.sleepDy l'enfonce (Nazim dans sa fosse), e.sleepClip coupe sous le rebord */
  drawSleep(e, A, sh) {
    const c = this.ctx, s = this.sc(e), i = Math.max(0, Math.min(A.n - 1, e.sleepF | 0)), sx = (i % A.cols) * A.w, sy = Math.floor(i / A.cols) * A.h;
    c.save(); if (e.alpha !== undefined) c.globalAlpha = e.alpha;
    if (e.sleepClip != null) { c.beginPath(); c.rect(0, 0, W, Math.round(e.sleepClip)); c.clip(); }
    c.translate(Math.round(e.x), Math.round(e.y + (e.sleepDy || 0) * s));
    c.drawImage(sh, sx, sy, A.w, A.h, Math.round(-A.ax * s), Math.round(-A.ay * s), Math.round(A.w * s), Math.round(A.h * s)); c.restore();
  }
}
