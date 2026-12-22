/* Écran d'accueil : un portail s'ouvre au-dessus du village, gueule vers le sol, et crache Yann et Arnaud. Ils se relèvent, se
   chamaillent (le viking se méfie pour son fromage, en paroles) puis partent se chauffer. Mouvements dessinés pour la scène : planches de
   assets/pointclick/title/scene/ (dev/tools/intro_ingame/planches_accueil.py). Le menu reste actif.
   Jouée UNE SEULE FOIS, au premier retour à l'accueil après l'intro (22/12/2026) : avant, le joueur ne sait pas encore d'où ils sortent, et
   le premier lancement était trop chargé. Le reste du temps, l'accueil est calme. */
import { sfx, store } from '../host.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const DIR = 'assets/pointclick/title/scene/', VOIX = 'assets/pointclick/title/voix/';
const YX = 232, AX = 288, SOL = 247, PORTE = [273, 211], CHEMIN = [[250, 246], [258, 240], [266, 232], [270, 226], [268, 219], [272, 213], [273, 210]]   /* le chemin sombre du décor, jusqu'à la porte de la maison du milieu */, PX = 243, PY = 134, H = 72, IPS = 12;
/* [voix, mouvement de celui qui parle (PH : la pose de son médaillon), français, anglais] */
const TOUTES = [
  ['yc1', 'y_parle', 'Arnaud ! Arnaud, un portail ! Comme dans Stargate, mec ! On vient de traverser un putain de portail !', 'Arnaud! Arnaud, a portal! Like in Stargate, man! We just went through a freaking portal!'],
  ['ac1', 'a_parle', 'J’ai surtout traversé quatre mètres de vide. Ça fait trente kilomètres-heure à l’arrivée. Mon coccyx confirme.', 'Mostly I went through four metres of nothing. That is thirty kilometres an hour on arrival. My tailbone confirms.'],
  ['yc2', 'y_montre', 'Non mais regarde ces montagnes, bordel ! Le Seigneur des Anneaux, en vrai ! On est dans le jeu, mec, on est dedans !', 'Look at those mountains, damn it! Lord of the Rings, for real! We are in the game, man, we are inside!'],
  ['ac2', 'a_parle', 'Super. Sauf que le froid, lui, il n’est pas en pixels. Dans quelques minutes, on ne sent plus les doigts.', 'Great. Except the cold is not made of pixels. In a few minutes, we will not feel our fingers.'],
  ['ac3', 'a_parle', 'Bon. Rappelle-moi comment on a atterri ici, en vrai.', 'Right. Remind me how we actually ended up here.'],
  ['yc3', 'y_parle', 'Bah j’ai lu le message à voix haute, quoi ! Celui où c’était écrit : ne pas lire à voix haute ! Moi, on me dit pas ça !', 'Well I read the message aloud, okay! The one saying: do not read aloud! Nobody tells me that!'],
  ['ac4', 'a_parle', 'Et les panneaux « peinture fraîche », tu les touches aussi. Par principe. Pour vérifier.', 'And the "wet paint" signs, you touch those too. On principle. To check.'],
  ['yc4', 'y_parle', 'Mais c’est PH, c’est PH qui m’a envoyé le truc ! Évidemment que c’est un piège, c’est PH !', 'But it is PH, PH sent me the thing! Of course it is a trap, it is PH!'],
  ['ac5', 'a_parle', 'PH. Évidemment. Je ne sais pas pourquoi je pose encore la question.', 'PH. Of course. I do not know why I still ask.'],
  ['yc5', 'y_montre', 'Mais c’est lui ! La neige, c’est lui, le froid, c’est lui, et la gravité, bordel, c’est encore lui !', 'It is him! The snow, him, the cold, him, and gravity, damn it, again him!'],
  ['pc1', 'choque', 'Moi ? J’étais même pas là !', 'Me? I was not even there!'],
  ['yc6', 'y_montre', 'Il écoute ! Mais il écoute, le fourbe ! Espèce de fourbe, va !', 'He is listening! He is listening, the weasel! You weasel!'],
  ['pc2', 'malin', 'Yann, la gravité, c’est Newton. Moi, c’est le bubble tea. Bisous !', 'Yann, gravity is Newton. I am more of a bubble tea guy. Kisses!'],
  ['yc7', 'y_hele', 'PH ! Mais reviens, bordel ! PH !', 'PH! Come back, damn it! PH!'],
  ['yc8', 'y_hele', 'Monsieur ! Monsieur, vous avez une flèche dans le genou, là ! Monsieur !', 'Sir! Sir, you have an arrow in your knee, there! Sir!'],
  ['ac6', 'a_parle', 'Tu n’y touches pas. Un objet planté, ça bouche le trou : on ne retire rien, on stabilise. Premiers secours, première leçon.', 'Do not touch it. An object that is stuck plugs the hole: you remove nothing, you stabilise. First aid, lesson one.'],
  ['yc9', 'y_froid', 'Oh, une maison ! Une lumière ! Avec un peu de chance, y aura du fromage, bordel !', 'Oh, a house! A light! With luck, there will be cheese, damn it!'],
  ['ac7', 'a_froid', 'Le gros à cornes a tout pris. Et pour info, les vikings n’ont jamais porté de casque à cornes. C’est un déguisement.', 'The big one with horns took it all. And for the record, vikings never wore horned helmets. That is a costume.'],
  ['yc10', 'y_froid', 'Ça y est, PH lui a tout vendu, j’en suis sûr, c’est lui !', 'That is it, PH sold him everything, I am sure, it is him!']];
/* version courte (22/12/2026) : 7 répliques, 40 s au lieu de 1 min 42 ; les autres restent ci-dessus et dans les fichiers de voix */
const REPLIQUES = ['yc1', 'ac1', 'ac3', 'yc4', 'yc5', 'pc2', 'yc9'].map(k => TOUTES.find(r => r[0] === k));
const T_DIALOGUE = 10;

export class Arrivee {
  constructor(g) { this.g = g; this.im = {}; this.man = {}; this.joue = false; this.tv = 0; this.t = -1.5; this.i = -1; this.debut = 0; this.fin = 0; this.au = null; this.sons = new Set(); this.marche = 0; this.ph = 0; this.phFin = 0; this.el = null; }
  async load() {
    try { this.man = await (await fetch(DIR + 'index.json')).json(); } catch { return; }
    await Promise.all([...Object.keys(this.man).map(async n => { this.im[n] = await this.g.img(DIR + n + '.png'); }),
      ...['ei_portail', 'ei_yann_vol', 'ei_arnaud_vol'].map(async n => { this.im[n] = await this.g.img(`assets/pointclick/spr/${n}.png`); }),
      ...['choque', 'malin', 'rire'].flatMap(p => '012'.split('').map(async m => { this.im[`ph_${p}_${m}`] = await this.g.img(`assets/pointclick/yann/img/s1/ph_${p}_${m}.png`); }))]);
  }
  son(nom, t, vol, cle = nom) {
    if (this.t < t || this.sons.has(cle)) return; this.sons.add(cle);
    if (!sfx.on) return; const a = new Audio(`assets/pointclick/sfx/${nom}.mp3`); a.volume = vol; a.play().catch(() => {});
  }
  stop() { if (this.au) { this.au.pause(); this.au = null; } this.rm(); }
  rm() { if (this.el) { this.el.remove(); this.el = null; } }
  /* sous-titre en HTML (net à l'écran, désactivable dans les options) */
  txt(cle, fr, en) {
    this.rm(); const g = this.g; if (g.accTxt === false || !g.stage) return;
    const q = cle[0], d = document.createElement('div'); d.className = 'acc-t ' + q; d.dataset.nom = q === 'y' ? 'YANN' : q === 'a' ? 'ARNAUD' : 'PH'; d.textContent = g.lang === 'fr' ? fr : en;
    d.style.left = clamp((q === 'p' ? PX : q === 'y' ? YX : AX) / 480 * 100, 20, 80) + '%'; d.style.top = ((q === 'p' ? PY - 20 : SOL - H - 10) / 270 * 100) + '%';
    g.stage.append(d); this.el = d;
  }
  /* à jouer : l'intro a été vue, l'arrivée pas encore, et le trio n'est pas coupé dans les options */
  due() { return !this.joue && store.get('pc.intro') && !store.get('pc.arrivee') && localStorage.getItem('trio.mode') !== 'non'; }
  enCours() { return this.joue && !(this.marche && this.t > this.marche + 9); }
  update(dt) {
    this.tv += dt;
    if (!this.joue) { if (!this.due() || this.g.discEl || (this.g.loader && this.g.loader.el.isConnected)) return; this.joue = true; store.set('pc.arrivee', true); }
    this.t += dt;
    this.son('portail_ouverture', 0, 0.35); this.son('portail_flash', 1.2, 0.25);
    if (this.t < T_DIALOGUE || this.marche) return;
    if (this.i >= 0 && this.t < this.fin) return;
    this.stop();
    if (++this.i >= REPLIQUES.length) { this.marche = this.t + 0.7; return; }
    const [cle, , fr, en] = REPLIQUES[this.i]; this.txt(cle, fr, en);
    if (cle === 'pc2') { this.ph = this.t; this.phFin = 1e9; this.son('portail_flash', 0, 0.2, 'ph'); }   /* le portail se rouvre : PH passe la tête */
    if (cle === 'yc9') { this.phFin = this.t + 0.3; this.son('portail_flash', 0, 0.2, 'adieu'); } this.debut = this.t; this.fin = this.t + Math.max(1.6, fr.length * 0.055);
    if (this.g.voiceOn && this.g.lang === 'fr') {
      const a = new Audio(VOIX + cle + '.mp3'); a.volume = 0.45;   /* au loin */
      a.onloadedmetadata = () => { this.fin = this.t + a.duration + 0.1; }; a.play().catch(() => {}); this.au = a;
    }
  }
  /* image i de la planche nom, pieds en (x, y) */
  plan(c, nom, i, x, y, k = 1, al = 1) {
    const m = this.man[nom], im = this.im[nom]; if (!m || !im) return;
    const f = Math.max(0, Math.min(m.n - 1, Math.floor(i)));
    c.globalAlpha = al; c.drawImage(im, f * m.w, 0, m.w, m.h, Math.round(x + m.ax * k), Math.round(y + m.ay * k), Math.round(m.w * k), Math.round(m.h * k)); c.globalAlpha = 1;
  }
  ombre(c, x, y, l, al = 0.45) { c.fillStyle = `rgba(8,14,34,${al})`; c.beginPath(); c.ellipse(x, y - 1, l, 3.5, 0, 0, 7); c.fill(); }
  poudre(c, x, s) { if (s < 0 || s > 0.8) return; c.fillStyle = `rgba(230,240,255,${0.85 * (1 - s / 0.8)})`; for (let i = -5; i <= 5; i++) c.fillRect(Math.round(x + i * 5 * (1 + s * 1.6)), Math.round(SOL - 3 - (5 - Math.abs(i)) * s * 8), 2, 2); }
  portail(c, t, o = clamp(t / 1.1) * (1 - clamp((t - 2.9) / 0.7))) {
    const im = this.im.ei_portail; if (o <= 0 || !im) return;
    const w = 56 * o;
    c.save(); c.globalCompositeOperation = 'lighter';
    let g = c.createRadialGradient(PX, PY + 6, 2, PX, PY + 6, 56 * o); g.addColorStop(0, `rgba(255,110,30,${0.55 * o})`); g.addColorStop(1, 'rgba(255,60,0,0)');
    c.fillStyle = g; c.fillRect(PX - 64, PY - 50, 128, 120);
    g = c.createRadialGradient(PX + 17, SOL, 4, PX + 17, SOL, 80); g.addColorStop(0, `rgba(255,100,30,${0.38 * o})`); g.addColorStop(1, 'rgba(255,60,0,0)');   /* lueur sur la neige */
    c.save(); c.translate(0, SOL); c.scale(1, 0.3); c.translate(0, -SOL); c.fillStyle = g; c.fillRect(PX - 70, SOL - 90, 180, 180); c.restore(); c.restore();
    c.save(); c.translate(PX, PY); c.scale(1, 0.46); c.rotate(t * 2.2); c.drawImage(im, -w / 2, -w / 2 * im.height / im.width, w, w * im.height / im.width); c.restore();
  }
  /* PH : le portail se rouvre et son médaillon (cadre blanc et noir comme celui du trio) en jaillit, éclairé par la lueur du portail */
  visitePH(c, t) {
    if (!this.ph) return;
    const o = clamp((t - this.ph) / 0.4) * (1 - clamp((t - this.phFin) / 0.4)); if (o <= 0) return;
    this.portail(c, t, o);
    const r = REPLIQUES[this.i], parle = r && r[0][0] === 'p'; if (parle) this.phVu = r[1];
    const pose = this.phVu || 'choque', bouche = parle ? [0, 1, 2, 1][Math.floor(t * 9) % 4] : 0, im = this.im[`ph_${pose}_${bouche}`]; if (!im) return;
    const e = clamp((t - this.ph - 0.15) / 0.35), pop = (1 + 2.7 * Math.pow(e - 1, 3) + 1.7 * Math.pow(e - 1, 2)) * (1 - clamp((t - this.phFin + 0.15) / 0.35));   /* sort en rebondissant */
    if (pop <= 0) return;
    const w = 34 * pop, cx = PX + 6, cy = PY + 20 + Math.sin(t * 2.4) * 1.2;
    c.save(); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.translate(cx, cy); c.rotate(-0.06 + Math.sin(t * 2.1) * 0.025);
    c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(0, 0, w * .3, 0, 0, w * 1.1); g.addColorStop(0, 'rgba(255,110,30,.35)'); g.addColorStop(1, 'rgba(255,80,0,0)'); c.fillStyle = g; c.fillRect(-w * 1.2, -w * 1.2, w * 2.4, w * 2.4); c.globalCompositeOperation = 'source-over';
    c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(-w / 2 - 1, -w / 2 + 2, w + 4, w + 4);
    c.fillStyle = '#14100c'; c.fillRect(-w / 2 - 2, -w / 2 - 2, w + 4, w + 4); c.fillStyle = '#fff'; c.fillRect(-w / 2 - 1, -w / 2 - 1, w + 2, w + 2);
    c.drawImage(im, -w / 2, -w / 2, w, w);
    c.globalCompositeOperation = 'multiply'; c.fillStyle = 'rgba(255,205,165,.3)'; c.fillRect(-w / 2, -w / 2, w, w); c.restore();
  }
  chute(c, nom, x, d, sens) {   /* 0,6 s entre le portail et la neige */
    const im = this.im[nom]; if (!im || d < 0 || d >= 0.6) return;
    const p = d / 0.6, k = (H / 94) * (0.45 + 0.55 * Math.min(1, p * 2));
    c.save(); c.translate(Math.round(lerp(PX, x, p)), Math.round(lerp(PY + 6, SOL - 12, p * p))); c.rotate(sens * p * 1.3); c.drawImage(im, -im.width * k / 2, -im.height * k / 2, im.width * k, im.height * k); c.restore();
  }
  /* quel mouvement pour ce personnage à l'instant t : [planche, image] */
  etat(qui, t) {
    const y = qui === 'y', r = this.i >= 0 && this.i < REPLIQUES.length ? REPLIQUES[this.i] : null;
    if (y) {
      if (t < 2.4) return ['y_chute', 0];
      if (t < 5.4) return ['y_chute', (t - 2.4) * IPS];
      if (t < 9.4) return ['releve', (t - 5.4) * IPS];
    } else {
      if (t < 5) return ['a_releve', 0];
      if (t < 9) return ['a_releve', (t - 5) * IPS];
    }
    if (r && r[0][0] === qui) { const m = this.man[r[1]]; return [r[1], m ? (t - this.debut) / (this.fin - this.debut) * m.n : 0]; }
    return [y ? 'y_parle' : 'a_parle', 0];
  }
  bonhomme(c, qui, x, t) {
    const [nom, i] = this.etat(qui, t), debout = t >= (qui === 'y' ? 8.6 : 8.2), parle = this.i >= 0 && this.i < REPLIQUES.length && REPLIQUES[this.i][0][0] === qui;
    this.ombre(c, x, SOL, debout ? 13 : 28);
    this.plan(c, nom, i, x, SOL - (debout && !parle && (t + (qui === 'y' ? 0 : 1.3)) % 2.6 < 1.3 ? 1 : 0));   /* respiration */
  }
  /* position le long du chemin (0 à 1) : [x, y, échelle] ; l'échelle suit la perspective (hauteur de la porte ≈ un cinquième de celle du premier plan) */
  surChemin(x0, q, dx) {
    const pts = [[x0, SOL], ...CHEMIN.map(([x, y], n) => [x + (n > 3 ? dx : dx * 3), y])], L = [0];
    for (let n = 1; n < pts.length; n++) L.push(L[n - 1] + Math.hypot(pts[n][0] - pts[n - 1][0], pts[n][1] - pts[n - 1][1]));
    const d = q * L[L.length - 1]; let n = 1; while (n < L.length - 1 && L[n] < d) n++;
    const u = clamp((d - L[n - 1]) / (L[n] - L[n - 1])), x = lerp(pts[n - 1][0], pts[n][0], u), y = lerp(pts[n - 1][1], pts[n][1], u);
    return [x, y, 1 - 0.82 * (SOL - y) / (SOL - 210)];
  }
  depart(c, qui, x0, retard, t) {
    const d = t - this.marche - retard, nom = `${qui}_marche`, m = this.man[nom]; if (!m) return;
    if (d < 0) { this.bonhomme(c, qui, x0, t); return; }
    const dx = qui === 'y' ? -2 : 2, DUREE = 7;
    let i = d * IPS; if (i > m.n - 1) { const b = 14, q = (i - (m.n - 1)) % (2 * b); i = m.n - 1 - (q < b ? q : 2 * b - q); }   /* la marche continue : va-et-vient sur les derniers pas */
    const p = clamp((d - 1.2) / DUREE); if (p >= 1) return;
    const [x, y, k] = this.surChemin(x0, p, dx), al = 1 - clamp((p - 0.9) / 0.1);
    c.fillStyle = 'rgba(20,30,60,0.4)'; for (let q = 0.03; q < p; q += 0.05) { const f = this.surChemin(x0, q, dx); c.fillRect(Math.round(f[0] + (Math.round(q * 100) % 2 ? 2 : -2) * f[2]), Math.round(f[1] - 1), Math.max(1, Math.round(3 * f[2])), 1); }   /* traces de pas */
    this.ombre(c, x, y, 13 * k, 0.45 * al);
    this.plan(c, nom, i, x, y, k, al);
  }
  /* dessiné juste après le décor : le viking et le soldat respirent, discrètement (planches_souffle.py) */
  drawDecor(c) {
    c.save(); c.imageSmoothingEnabled = false;
    for (const [nom, ox, oy] of [['soldat', 0, 0], ['viking_respire', 40, 80]]) {
      const m = this.man[nom], im = this.im[nom]; if (!m || !im) continue;
      const f = Math.floor(this.tv * (m.fps || IPS)) % m.n; c.drawImage(im, f * m.w, 0, m.w, m.h, ox + m.ax, oy + m.ay, m.w, m.h);
    }
    c.restore();
  }
  draw(c) {
    const t = this.t; if (t < 0 || !this.joue) return;
    c.save(); c.imageSmoothingEnabled = false;
    this.portail(c, t);
    this.visitePH(c, t);
    if (this.marche) {
      this.depart(c, 'y', YX, 0.8, t); this.depart(c, 'a', AX, 0, t);
      const l = clamp((t - this.marche - 8.4) / 0.6); if (l > 0) {   /* la fenêtre s'allume : ils sont au chaud */
        const a = l * (0.75 + 0.15 * Math.sin(t * 7)); c.fillStyle = `rgba(255,196,90,${a})`; c.fillRect(267, 204, 3, 4); c.fillRect(277, 204, 3, 4);
        c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(PORTE[0], PORTE[1] - 5, 0, PORTE[0], PORTE[1] - 5, 18); g.addColorStop(0, `rgba(255,150,40,${0.45 * a})`); g.addColorStop(1, 'rgba(255,120,30,0)'); c.fillStyle = g; c.fillRect(PORTE[0] - 18, PORTE[1] - 24, 36, 36);
      }
    } else {
      this.chute(c, 'ei_arnaud_vol', AX, t - 1.9, 1); this.chute(c, 'ei_yann_vol', YX, t - 1.2, -1);
      if (t >= 2.5) this.bonhomme(c, 'a', AX, t);
      if (t >= 1.8) this.bonhomme(c, 'y', YX, t);
      this.poudre(c, YX, t - 1.8); this.poudre(c, AX, t - 2.5);
    }
    c.restore();
  }
}
