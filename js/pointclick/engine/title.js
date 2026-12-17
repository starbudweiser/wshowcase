/* Écran titre « Le Seau de Rivebois » : tableau de nuit (assets/pointclick/title/bg.png) animé sur le canevas (neige, étoiles, aurore,
   fenêtres du village, dragon qui passe), logo par langue qui tombe puis brille, menu HTML (souris, flèches + Entrée, Échap).
   Images : tools/intro_build.py (titre). */
import { snd } from './sound.js';
import { Arrivee } from './arrivee.js';

const W = 480, H = 270;
/* fenêtres de la maison de gauche dans title/bg.png : x, y, largeur, hauteur, rayon du halo (à revoir si le tableau change ;
   celles du village sont derrière le menu : allumées, elles passaient pour des caractères parasites) */
const WINDOWS = [[24, 121, 4, 6, 18], [50, 151, 4, 7, 17]];
const R = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };

export class TitleArt {
  constructor(g) {
    this.g = g; this.t = 0; this.logoT = 0; this.ready = false;
    this.snow = Array.from({ length: 90 }, () => ({ x: R(0, W), y: R(0, H), v: R(9, 22), s: Math.random() < 0.25 ? 2 : 1, ph: R(0, 6) }));
    this.stars = Array.from({ length: 28 }, () => ({ x: R(4, W - 4), y: R(3, 58), ph: R(0, 6), f: R(0.6, 1.8) }));
    this.dragonAt = 6; this.dragon = null;
  }
  async load(lang) {
    const g = this.g; this.bg = await g.img('assets/pointclick/title/bg.png');
    await this.setLang(lang);
    this.arr = new Arrivee(g); await this.arr.load();
    this.ready = true; if (g.loader) g.loader.finish();   /* l'écran de chargement s'efface */
  }
  async setLang(lang) { this.logo = await this.g.img(`assets/pointclick/title/logo_${lang === 'fr' ? 'fr' : 'en'}.png`); this.shineCv = null; }
  replayLogo() { this.logoT = 0; }
  update(dt) {
    this.t += dt; this.logoT += dt;
    if (this.arr && this.ready && !this.g.titleIn) this.arr.update(dt);   /* arrivée de Yann et Arnaud : accueil seulement */
    for (const f of this.snow) { f.y += f.v * dt; f.x += Math.sin(this.t * 0.8 + f.ph) * 6 * dt + 3 * dt; if (f.y > H) { f.y = -2; f.x = R(-10, W); } if (f.x > W + 2) f.x = -2; }
    if (!this.dragon && this.t > this.dragonAt) { const l = Math.random() < 0.5; this.dragon = { t: 0, dir: l ? 1 : -1, y: R(26, 70), k: R(0.32, 0.42), sp: ['dragon', 'ember', 'frost', 'moss'][Math.floor(R(0, 4))] }; }
    if (this.dragon) { this.dragon.t += dt; if (this.dragon.t > 9) { this.dragon = null; this.dragonAt = this.t + R(10, 18); } }
  }
  draw(c) {
    const t = this.t;
    if (!this.bg) { c.fillStyle = '#0c1220'; c.fillRect(0, 0, W, H); } else c.drawImage(this.bg, 0, 0);
    if (this.arr && !this.g.titleIn) this.arr.drawDecor(c);
    /* aurore : voiles verts qui ondulent (mélange additif léger) */
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 7; i++) {
      const x = ((i * 83 + t * (6 + i)) % (W + 120)) - 60, a = 0.05 + 0.04 * Math.sin(t * 0.7 + i * 1.7);
      const gr = c.createLinearGradient(0, 0, 0, 70); gr.addColorStop(0, `rgba(80,255,170,0)`); gr.addColorStop(0.45, `rgba(80,255,170,${a})`); gr.addColorStop(1, 'rgba(80,255,170,0)');
      c.fillStyle = gr; c.beginPath(); c.moveTo(x, 0); for (let y = 0; y <= 70; y += 10) c.lineTo(x + Math.sin(y * 0.06 + t * 0.9 + i) * 10, y); for (let y = 70; y >= 0; y -= 10) c.lineTo(x + 26 + Math.sin(y * 0.06 + t * 0.9 + i + 0.6) * 10, y); c.closePath(); c.fill();
    }
    c.restore();
    /* étoiles qui scintillent */
    for (const s of this.stars) { const a = 0.35 + 0.65 * Math.max(0, Math.sin(t * s.f + s.ph)); c.fillStyle = `rgba(255,255,240,${a})`; c.fillRect(Math.round(s.x), Math.round(s.y), 1, 1); }
    /* fenêtres du village : vitres allumées et halo qui vacillent comme à la bougie, chacune à son rythme */
    if (this.bg) WINDOWS.forEach(([x, y, w, h, r], i) => {
      const ph = i * 2.4, a = 0.7 + 0.2 * Math.sin(t * 7 + ph) * Math.sin(t * 2.9 + ph * 2) + 0.1 * Math.sin(t * 1.3 + ph);
      c.save(); c.globalAlpha = a; c.fillStyle = '#ffc45a';
      if (w >= 4) for (const dx of [0, w / 2 + 0.5]) for (const dy of [0, h / 2 + 0.5]) c.fillRect(x + dx, y + dy, w / 2 - 0.5, h / 2 - 0.5);   /* quatre carreaux */
      else c.fillRect(x, y, w, h);
      const cx = x + w / 2, cy = y + h / 2, gr = c.createRadialGradient(cx, cy, 0, cx, cy, r);
      gr.addColorStop(0, 'rgba(255,170,60,0.55)'); gr.addColorStop(0.4, 'rgba(255,140,40,0.22)'); gr.addColorStop(1, 'rgba(255,120,30,0)');
      c.globalCompositeOperation = 'lighter'; c.fillStyle = gr; c.fillRect(cx - r, cy - r, r * 2, r * 2); c.restore();
    });
    /* un dragon traverse le ciel, tête en avant (l'image regarde à gauche : retournée quand il va à droite) ; plus à l'envers (27/11, Stéphan) */
    const d = this.dragon;
    if (d) {
      const nm = d.sp === 'dragon' ? 'dragon' : d.sp, frames = ['up', 'mid1', 'down', 'mid2'].map(q => this.g.spr(nm + '.' + q)), im = frames[Math.floor(t * 8) % 4];
      if (im) { const p = d.t / 9, x = d.dir > 0 ? -40 + p * (W + 80) : W + 40 - p * (W + 80), y = d.y + Math.sin(p * 9) * 5; c.save(); c.translate(Math.round(x), Math.round(y)); c.scale(d.dir > 0 ? -d.k : d.k, d.k); c.drawImage(im, -im.width / 2, -im.height / 2); c.restore(); }
    }
    if (this.arr && !this.g.titleIn) this.arr.draw(c);
    /* neige */
    c.fillStyle = 'rgba(240,246,255,0.85)'; for (const f of this.snow) c.fillRect(Math.round(f.x), Math.round(f.y), f.s, f.s);
    this.drawLogo(c);
  }
  /* logo : chute avec rebond à l'arrivée, puis un reflet passe toutes les 6 s */
  drawLogo(c) {
    const L = this.logo; if (!L) return;
    const T = this.logoT, fall = clamp(T / 0.9, 0, 1), b = 1 - fall, bounce = fall < 1 ? -Math.abs(Math.cos(fall * Math.PI * 2.5)) * b * b * 70 : 0;
    const x = Math.round(W / 2 - L.width / 2), y = Math.round(40 - L.height / 2 + 34 + bounce);
    c.drawImage(L, x, y);
    const p = ((T - 1.2) % 6) / 1.1; if (T < 1.2 || p > 1) return;
    if (!this.shineCv || this.shineCv.width !== L.width) { this.shineCv = document.createElement('canvas'); this.shineCv.width = L.width; this.shineCv.height = L.height; }
    const s = this.shineCv.getContext('2d'); s.globalCompositeOperation = 'source-over'; s.clearRect(0, 0, L.width, L.height); s.drawImage(L, 0, 0);
    s.globalCompositeOperation = 'source-atop'; const sx = -60 + p * (L.width + 120), gr = s.createLinearGradient(sx - 30, 0, sx + 30, L.height);
    gr.addColorStop(0, 'rgba(255,255,230,0)'); gr.addColorStop(0.5, 'rgba(255,255,230,0.75)'); gr.addColorStop(1, 'rgba(255,255,230,0)'); s.fillStyle = gr; s.fillRect(0, 0, L.width, L.height);
    c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.6; c.drawImage(this.shineCv, x, y); c.restore();
  }
}

/* menu de l'écran titre : liste verticale, scènes sur deux colonnes au-delà de 4 ; o = { inGame, hasSave, chapters: [{id,label,go,locked}], items callbacks } */
export function buildMenu(g, o) {
  const T = g.T, root = el('div', 'pc-title pc-tmenu');
  const box = el('div', 'pc-tm'), foot = el('div', 'pc-tfoot');
  root.append(box, foot);
  let list = [], sel = 0, page = o.page || 'main', rows = 0;
  const render = () => {
    root.classList.toggle('bande', !o.inGame && page === 'main'); box.innerHTML = ''; list = []; rows = 0; box.classList.remove('grid'); box.classList.toggle('opt', page === 'opt');
    const add = (label, fn, cls) => { const b = el('button', 'pc-ti' + (cls ? ' ' + cls : ''), label); if (cls !== 'lock') { b.onclick = () => { snd.unlock(); snd.click(); fn(b); }; b.onmouseenter = () => focus(list.indexOf(b)); } box.append(b); list.push(b); return b; };
    if (page === 'main') {
      if (o.inGame) add(T('ui.resume'), o.resume);
      if (!o.inGame && o.hasSave) add(T('ui.continue'), o.cont);
      add(T('ui.new'), o.newGame);
      if (o.chapters.filter(c => !c.locked).length > 1) add(T('ui.chapters'), () => { page = 'chap'; sel = 0; render(); });
      if (o.chapters2) add(T('ui.season2'), () => { page = 'chap2'; sel = 0; render(); });
      else if (o.s2Locked) add(T('ui.season2.lock'), null, 'lock');   /* grisée tant que la saison 1 n'est pas finie */
      if (o.teaser1) add(T('ui.teaser'), o.teaser1);   /* bande-annonce de la saison 1 */
      add(T('ui.options'), () => { page = 'opt'; sel = 0; render(); });
    } else if (page === 'opt') {
      add(T('ui.fullscreen'), o.fullscreen);
      if (o.filter) add(T('ui.filter') + ' : ' + T('ui.filter.' + o.filter()), b => { o.nextFilter(); b.textContent = T('ui.filter') + ' : ' + T('ui.filter.' + o.filter()); });
      const txt = () => T('ui.txt') + ' : ' + T('ui.txt.' + o.txt());
      add(txt(), b => { o.nextTxt(); b.textContent = txt(); });
      const tog = (k, get, set) => add(T(get() ? k + 'On' : k + 'Off'), b => { set(!get()); b.textContent = T(get() ? k + 'On' : k + 'Off'); });
      tog('ui.cmt', o.cmt, o.setCmt);
      if (o.acc && !o.inGame) { const acc = () => (g.lang === 'fr' ? 'Sous-titres de l’accueil : ' : 'Home screen subtitles: ') + (o.acc() ? (g.lang === 'fr' ? 'oui' : 'on') : (g.lang === 'fr' ? 'non' : 'off')); add(acc(), b => { o.setAcc(!o.acc()); b.textContent = acc(); }); }
      if (o.chat && g.lang === 'fr') { const chat = () => 'Bavardage : ' + { tout: 'tout', forts: 'les moments forts', non: 'silence' }[o.chat()]; add(chat(), b => { o.nextChat(); b.textContent = chat(); }); }
      tog('ui.music', o.music, o.setMusic); tog('ui.voice', o.voice, o.setVoice); tog('ui.amb', o.amb, o.setAmb);
      if (o.retro) tog('ui.retro', o.retro, o.setRetro);   /* saison 2 : rendu années 90 ou années 2000 */
      add(g.lang === 'fr' ? 'English' : 'Français', o.toggleLang);
      if (o.disc) add(T('ui.disc'), o.disc);
      add(T('ui.back'), () => { page = 'main'; sel = 0; render(); }, 'back');
    } else if (page === 'chap' || page === 'chap2') {
      const chs = page === 'chap' ? o.chapters : o.chapters2, n = chs.length; box.classList.remove('dense');
      if (n > 4) { rows = Math.ceil(n / 2); box.classList.add('grid'); box.style.setProperty('--rows', rows); if (n > 12) box.classList.add('dense'); }   /* 1 à 5 à gauche, 6 à 10 à droite */
      if (page === 'chap2' && o.teaser) add(T('ui.teaser'), o.teaser);   /* bande-annonce de la saison 2, en tête de la liste */
      chs.forEach(c => add(c.label, c.go, c.locked ? 'lock' : ''));
      add(T('ui.back'), () => { page = 'main'; sel = 0; render(); }, 'back');
    }
    focus(Math.min(sel, list.length - 1)); if (!ok(sel)) focus(list.findIndex((b, k) => ok(k)));
    foot.innerHTML = ''; foot.append(el('span', 'pc-tach' + (o.achDone ? ' done' : ''), o.ach), el('span', '', T('ui.credits')));
  };
  const ok = i => list[i] && !list[i].classList.contains('lock');   /* scène verrouillée : jamais sélectionnée */
  const focus = i => { sel = Math.max(0, i); list.forEach((b, k) => b.classList.toggle('on', k === sel)); };
  root.key = e => {
    const k = e.key;
    if (k === 'ArrowDown' || k === 'ArrowUp') { e.preventDefault(); let t = sel; do t = (t + (k === 'ArrowDown' ? 1 : list.length - 1)) % list.length; while (!ok(t)); focus(t); snd.click(); }
    else if (rows && (k === 'ArrowLeft' || k === 'ArrowRight') && sel < list.length - 1) {
      e.preventDefault(); const t = sel + (k === 'ArrowRight' ? rows : -rows);
      if (ok(t) && t < list.length - 1) { focus(t); snd.click(); }
    }
    else if (k === 'Enter' || k === ' ') { e.preventDefault(); if (list[sel]) list[sel].click(); }
    else if (k === 'Escape') { if (page !== 'main') { page = 'main'; sel = 0; render(); } else if (o.inGame) o.resume(); }
  };
  root.rerender = render;
  render();
  return root;
}
