/* Écran d'accueil : un portail s'ouvre au-dessus du village, gueule vers le sol, et crache Yann et Arnaud. Ils se relèvent, se
   chamaillent (le viking se méfie pour son fromage) puis partent se chauffer. Mouvements dessinés pour la scène : planches de
   assets/pointclick/title/scene/ (dev/tools/intro_ingame/planches_accueil.py). Une fois par chargement de page ; le menu reste actif. */
import { sfx } from '../host.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const DIR = 'assets/pointclick/title/scene/', VOIX = 'assets/pointclick/title/voix/';
const YX = 232, AX = 288, SOL = 247, PORTE = [273, 211], CHEMIN = [[250, 246], [258, 240], [266, 232], [270, 226], [268, 219], [272, 213], [273, 210]]   /* le chemin sombre du décor, jusqu'à la porte de la maison du milieu */, PX = 243, PY = 134, H = 72, IPS = 12;
/* [voix, mouvement de celui qui parle (PH : sa tête à la sortie du portail), français, anglais] */
const REPLIQUES = [
  ['yb1', 'y_parle', 'Arnaud ! Arnaud, on a traversé un portail !', 'Arnaud! Arnaud, we went through a portal!'],
  ['ab1', 'a_parle', 'J’ai vu. J’ai surtout vu le sol.', 'I saw. Mostly I saw the ground.'],
  ['yb2', 'y_montre', 'Regarde ces montagnes ! On est dans le jeu !', 'Look at those mountains! We are in the game!'],
  ['ab2', 'a_parle', 'L’hypothermie aussi est dans le jeu ?', 'Is hypothermia in the game too?'],
  ['ab3', 'a_parle', 'Tu as lu à voix haute un message marqué « NE PAS LIRE À VOIX HAUTE » !', 'You read aloud a message marked "DO NOT READ ALOUD"!'],
  ['yb4', 'y_parle', 'Mais c’est PH qui me l’a envoyé !', 'But PH sent it to me!'],
  ['ab4', 'a_parle', 'PH. Évidemment.', 'PH. Of course.'],
  ['yb5', 'y_montre', 'C’est toujours lui ! La neige, c’est lui. La flèche, c’est lui. Le sol, c’est lui !', 'It is always him! The snow, him. The arrow, him. The ground, him!'],
  ['pb1', 'ph_surpris', 'Moi ? J’étais même pas là !', 'Me? I was not even there!'],
  ['yb6', 'y_montre', 'PH ! Espèce de fourbe ! Tu frises l’indécence !', 'PH! You weasel! This borders on indecency!'],
  ['pb2', 'ph_malin', 'Tu peux te calmer ? Scientifiquement, c’est toi qui as lu.', 'Can you calm down? Scientifically, you read it.'],
  ['ab5', 'a_compte', 'Point un, il a raison. Point deux, ça m’énerve.', 'One, he is right. Two, that annoys me.'],
  ['pb3', 'ph_joie', 'Bon, je vous laisse, j’ai un bubble tea qui m’attend. Bisous !', 'Well, I will leave you, a bubble tea is waiting. Kisses!'],
  ['yb7', 'y_hele', 'PH ! Reviens ! PH !', 'PH! Come back! PH!'],
  ['yb8', 'y_hele', 'Monsieur ! Vous avez une flèche dans la jambe !', 'Sir! You have an arrow in your leg!'],
  ['ab6', 'a_parle', 'Ne lui parle pas. C’est comme ça que commencent les quêtes.', 'Do not talk to him. That is how quests start.'],
  ['yb9', 'y_froid', 'Il y a une maison. Avec un peu de chance, du fromage.', 'There is a house. With luck, some cheese.'],
  ['ab7', 'a_froid', 'Le gros à cornes a tout pris.', 'The big one with horns took it all.'],
  ['yb10', 'y_froid', 'Il a parlé à PH. C’est sûr.', 'He talked to PH. For sure.']];
const T_DIALOGUE = 10;

export class Arrivee {
  constructor(g) { this.g = g; this.im = {}; this.man = {}; this.t = -1.5; this.i = -1; this.debut = 0; this.fin = 0; this.au = null; this.sons = new Set(); this.marche = 0; this.viking = 0; this.ph = 0; this.phFin = 0; this.el = null; }
  async load() {
    try { this.man = await (await fetch(DIR + 'index.json')).json(); } catch { return; }
    await Promise.all([...Object.keys(this.man).map(async n => { this.im[n] = await this.g.img(DIR + n + '.png'); }),
      ...['ei_portail', 'ei_yann_vol', 'ei_arnaud_vol'].map(async n => { this.im[n] = await this.g.img(`assets/pointclick/spr/${n}.png`); }),
      ...['ph_surpris', 'ph_malin', 'ph_joie'].map(async n => { this.im[n] = await this.g.img(DIR + n + '.png'); })]);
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
    const q = cle[0], d = document.createElement('div'); d.className = 'acc-t ' + q; d.textContent = g.lang === 'fr' ? fr : en;
    d.style.left = clamp((q === 'p' ? PX : q === 'y' ? YX : AX) / 480 * 100, 20, 80) + '%'; d.style.top = ((q === 'p' ? PY - 16 : SOL - H - 9) / 270 * 100) + '%';
    g.stage.append(d); this.el = d;
  }
  update(dt) {
    this.t += dt;
    this.son('portail_ouverture', 0, 0.35); this.son('portail_flash', 1.2, 0.25);
    if (this.t < T_DIALOGUE || this.marche) return;
    if (this.i >= 0 && this.t < this.fin) return;
    this.stop();
    if (++this.i >= REPLIQUES.length) { this.marche = this.t + 0.7; return; }
    const [cle, , fr, en] = REPLIQUES[this.i]; this.txt(cle, fr, en);
    if (cle === 'pb1') { this.ph = this.t; this.phFin = 1e9; this.son('portail_flash', 0, 0.2, 'ph'); }   /* le portail se rouvre : PH passe la tête */
    if (cle === 'yb7') { this.phFin = this.t + 0.3; this.son('portail_flash', 0, 0.2, 'adieu'); } this.debut = this.t; this.fin = this.t + Math.max(2.3, fr.length * 0.065);
    if (cle === 'yb9') this.viking = this.t + 1.2;   /* « du fromage » : le viking serre le sien */
    if (this.g.voiceOn && this.g.lang === 'fr') {
      const a = new Audio(VOIX + cle + '.mp3'); a.volume = 0.45;   /* au loin */
      a.onloadedmetadata = () => { this.fin = Math.max(this.fin, this.t + a.duration + 0.35); }; a.play().catch(() => {}); this.au = a;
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
  /* PH : le portail se rouvre, sa tête en sort, il repart */
  visitePH(c, t) {
    if (!this.ph) return;
    const o = clamp((t - this.ph) / 0.4) * (1 - clamp((t - this.phFin) / 0.5)); if (o <= 0) return;
    this.portail(c, t, o);
    const r = REPLIQUES[this.i], nom = r && r[0][0] === 'p' ? r[1] : this.phVu || 'ph_surpris', im = this.im[nom]; if (!im) return; this.phVu = nom;
    const k = clamp((t - this.ph - 0.2) / 0.3) * (1 - clamp((t - this.phFin + 0.2) / 0.3)); if (k <= 0) return;
    const parle = r && r[0][0] === 'p', dy = parle && Math.floor(t * 7) % 2 ? 1 : 0;
    c.save(); c.beginPath(); c.rect(PX - 40, PY - 4, 80, 66); c.clip();   /* il sort par la gueule, tournée vers le sol */
    c.drawImage(im, Math.round(PX - im.width / 2), Math.round(PY - 4 - im.height * (1 - k) + dy)); c.restore();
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
  /* dessiné juste après le décor : le viking */
  drawDecor(c) {
    if (!this.viking || this.t < this.viking) return;
    const m = this.man.viking, im = this.im.viking; if (!m || !im) return;
    const f = Math.min(m.n - 1, Math.floor((this.t - this.viking) * IPS));
    c.save(); c.imageSmoothingEnabled = false; c.drawImage(im, f * m.w, 0, m.w, m.h, 40 + m.ax, 80 + m.ay, m.w, m.h); c.restore();
  }
  draw(c) {
    const t = this.t; if (t < 0) return;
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
