/* Réplique interactive de mPIXELS (appli invitée), fidèle à la vraie interface.
   Leisure : onglets Prisme / Troupe, pastilles de sujet, arche, titre du style, module, champ de description, bouton rond « Forger » à maintenir appuyé,
   cascade de vignettes inclinées (les 47 styles du module Pixel Art 90–2000). Experte : atelier en 4 étapes, planche de propositions, filtres rétro,
   bibliothèque d'idées, écoles graphiques, historique, catalogue de modules, réglages.
   Les images sont de vraies vignettes de l'appli (objets et lieux de chaque style, idées de la bibliothèque) ; rien n'est généré dans le navigateur. */
import { css, h, T, win, bar, toast, icon, sfx, wait, reduced } from './tk.js';
import { on } from '../core.js';
import { S, L } from './mPIXELS-data.js';
const CSS = 'css/demos/mPIXELS.css', B = 'assets/demos/mPIXELS/', N = S.length;
const mod = i => ((i % N) + N) % N;
const lib = (t, k) => { const a = L[t]; return a[((k % a.length) + a.length) % a.length]; };
const nm = i => T(S[mod(i)][3], S[mod(i)][4]), fam = i => T(S[mod(i)][1], S[mod(i)][2]);
const img = (t, i) => t === 'decor' ? `${B}s/${S[mod(i)][0]}-d.webp` : t === 'object' ? `${B}s/${S[mod(i)][0]}-o.webp` : `${B}lib/${lib(t, i)[0]}.webp`;
const bin = (t, i) => t === 'decor' ? S[mod(i)][7] : t === 'object' ? S[mod(i)][6] : lib(t, i)[5];
const tint = b => `hsl(${(b + .5) / 12 * 360} 74% 73%)`;
const TYPES = () => [['decor', T('Décor', 'Scene'), '#7DD3E8', '#092C36'], ['sprite', T('Personnage', 'Character'), '#8EE6AD', '#0E331C'], ['object', T('Objet / Icône', 'Object / Icon'), '#E2A8F8', '#381147'], ['portrait', 'Portrait', '#B8A9FF', '#20164D']];
const LTYPES = () => [['portrait', T('Personnage', 'Character'), 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm0 2c-4 0-7 2-7 4.5V20h14v-1.5C19 16 16 14 12 14Z'], ['object', T('Objet', 'Object'), 'M12 3 3.5 7.5v9L12 21l8.5-4.5v-9L12 3Zm0 2.2 5.6 3L12 11.2 6.4 8.2 12 5.2ZM5.5 9.6l5.5 3v6.2l-5.5-3V9.6Zm7.5 9.2v-6.2l5.5-3v6.2l-5.5 3Z'], ['decor', T('Lieu', 'Place'), 'M2 19 9 7l4 6 2-3 7 9H2Z']];
const MODS = [['comics-moderne', 'Comics US moderne', 'Modern US Comics', '#f79d9d', '#4a1010', 'Encrage dynamique, noirs profonds et colorisation comics moderne.', 'Dynamic ink, bold blacks and modern comic coloring.'],
  ['dessin-anime', 'Dessin animé', 'Cartoon', '#f9e58c', '#4a3b06', 'Des cartoons des années 1930 à l’animation d’aujourd’hui.', 'From 1930s cartoons to today’s animation.'],
  ['fiche-personnage', 'Fiche Personnage', 'Character Sheet', '#f9cf87', '#422804', 'Fiches de production : turnaround, expressions, tenues.', 'Production sheets: turnaround, expressions, costumes.'],
  ['isometrique-25d', 'Isométrique 2.5D', 'Isometric 2.5D', '#b8a9ff', '#20164d', 'Bâtiments, tuiles et objets en vue isométrique 2:1.', 'Buildings, tiles and props in strict 2:1 isometric view.'],
  ['ligne-claire', 'Ligne claire & BD', 'Ligne Claire Comic', '#7dd3e8', '#092c36', 'Encrage noir régulier, aplats mats et trames BD.', 'Uniform black ink, flat matte colors and comic screens.'],
  ['peinture-matte-90s', 'Peinture matte 90s', '90s Matte Painting', '#e2a8f8', '#381147', 'Décors peints façon aventure PC classique.', 'Hand-painted classic PC adventure scenes.'],
  ['pixel-art-90s', 'Pixel Art 90–2000', '90s–2000s Pixel Art', '#e8a257', '#1c1308', 'Master HD fin avec dégradation rétro SVGA, VGA ou 8-bit.', 'Fine Master HD with SVGA, VGA or 8-bit retro filters.'],
  ['vecteur-plat', 'Vecteur plat & Icônes', 'Flat Vector & Icons', '#8ee6ad', '#0e331c', 'Aplats géométriques nets et export SVG natif.', 'Crisp geometric fills and native SVG export.']];
const FILT = [['hd', 'Master HD', null], ['svga', 'SVGA 98', [200, 24]], ['vga', 'VGA 92', [128, 12]], ['oldie', '8-bit', [64, 4]]];
const POSES = () => [['walk', T('Marche', 'Walk')], ['run', T('Course', 'Run')], ['back', T('De dos', 'Back')], ['sit', T('Assis', 'Sit')], ['pickup', T('Ramasser', 'Pick up')], ['point', T('Désigner', 'Point')], ['surprise', T('Surprise', 'Surprise')], ['happy', T('Clin d’œil', 'Wink')]];
const defText = t => t === 'object' ? T('Une sacoche d’aventurier en cuir patiné, avec boucles en laiton', 'A weathered leather adventurer’s satchel with brass buckles') : t === 'decor' ? T('La place d’un village d’aventure', 'The square of an adventure village') : T('Un personnage d’aventure original, buste', 'An original adventure character, bust');
const CHIPS = () => ({ decor: [[T('Plan large', 'Wide shot'), 'plan large avec profondeur de champ'], [T('Lumière chaude', 'Warm light'), 'lumière chaude de fin de journée']], sprite: [[T('Corps entier', 'Full body'), 'corps entier de la tête aux pieds'], [T('Pose dynamique', 'Dynamic pose'), 'pose dynamique expressive']], object: [[T('Vue 3/4', '3/4 view'), 'vue de trois-quarts centrée'], [T('Matières nettes', 'Crisp materials'), 'textures et reflets nets']], portrait: [[T('De face', 'Front'), 'cadré de face, regard expressif'], [T('Trois-quarts', 'Three-quarter'), 'portrait de trois-quarts']] });
const ico = d => `<svg viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true"><path fill="currentColor" d="${d}"/></svg>`;
const GEAR = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 7h9M17 7h3M4 12h3M11 12h9M4 17h11M19 17h1"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="17" r="2"/></g></svg>';
const cache = new Map();
const load = src => cache.get(src) || (cache.set(src, new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; })), cache.get(src));
const lum = (r, g, b) => .3 * r + .59 * g + .11 * b;

export function open(app) {
  css(CSS);
  return win(app, 1120, 720, w => {
    const st = { ui: 'leisure', tab: 'prism', type: 'object', si: 0, pos: 0, text: '', src: null, cut: .5, busy: false, res: null, recents: [], poses: false, status: 'local', theme: 'dark', proj: T('Projet sans titre', 'Untitled project') };
    const ex = { type: 'object', school: null, recipe: null, text: defText('object'), edited: false, chips: new Set(), idea: 'random', n: 4, big: false, view: 'grid', insp: [], props: [], sel: 0, filter: 'hd', onDecor: false, pxgrid: false, zoom: 1, busy: false, prog: 0, cancel: false, counter: 1, ideas: 0, lots: [{ type: 'object', si: 5, id: 6431, t: T('Sacoche de cuir', 'Leather satchel'), keep: true }, { type: 'decor', si: 12, id: 6440, t: T('Place du village', 'Village square'), keep: false }, { type: 'object', si: 31, id: 6447, t: T('Sacoche d’aventurier', 'Adventurer satchel'), keep: true }], swatch: [] };
    const root = h('div', { class: 'tk mpx' }), body = h('div', { class: 'mpx-body' });
    let pops = null;
    const t$ = () => LTYPES().find(x => x[0] === st.type);
    const stat = () => ({ local: T('Prêt · Local', 'Ready · Local'), cloud: T('Prêt · Cloud', 'Ready · Cloud'), agent: T('Prêt · Agent', 'Ready · Agent') }[st.status]);
    const note = b => toast({ icon: icon('mPIXELS'), title: 'mPIXELS', body: b });

    /* ---------- petits outils : menu déroulant, fenêtre de dialogue ---------- */
    const closePop = () => { pops && pops.remove(); pops = null; };
    root.addEventListener('pointerdown', e => { if (pops && !pops.contains(e.target)) closePop(); }, true);
    const pop = (anchor, items) => {
      closePop(); const r = anchor.getBoundingClientRect(), q = root.getBoundingClientRect(), sc = q.width / root.offsetWidth || 1;
      pops = h('div', { class: 'mpx-pop', role: 'menu' }, ...items.map(it => it === '-' ? h('hr') : h('button', { role: 'menuitem', class: it[2] ? 'on' : '', onclick: () => { closePop(); sfx.tick(); it[1] && it[1](); } }, h('i', {}, it[2] ? '✓' : ''), it[0])));
      root.append(pops); const pw = pops.offsetWidth;
      pops.style.left = Math.max(6, Math.min(root.offsetWidth - pw - 6, (r.left - q.left) / sc)) + 'px'; pops.style.top = ((r.bottom - q.top) / sc + 4) + 'px';
      const ph = pops.offsetHeight, top = (r.bottom - q.top) / sc + 4; if (top + ph > root.offsetHeight - 6) pops.style.top = Math.max(6, (r.top - q.top) / sc - ph - 4) + 'px';
    };
    const modal = (title, content, opt = {}) => {
      const m = h('div', { class: 'tk-modal', onclick: e => e.target === m && m.remove() }, h('div', { class: 'tk-dlg mpx-dlg' + (opt.wide ? ' wide' : ''), role: 'dialog', 'aria-label': title },
        h('div', { class: 'mpx-dh' }, h('h4', {}, title), h('button', { class: 'mpx-x', 'aria-label': T('Fermer', 'Close'), onclick: () => m.remove() }, '✕')), content,
        (opt.btns || []).length ? h('div', { class: 'row' }, ...opt.btns.map(([l, c, f]) => h('button', { class: 'tk-btn ' + (c || ''), onclick: () => { if (f && f() === false) return; m.remove(); } }, l))) : null));
      root.append(m); return m;
    };

    /* ---------- couleur, fond et sujet de l'écran Leisure ---------- */
    const cur = () => st.res && st.res.type === st.type && st.res.si === st.si ? st.res : null;
    const sw = (id, labels, active, fn, cls = '') => h('div', { class: 'mpx-tabs ' + cls, role: 'tablist' }, ...labels.map(([k, l]) => h('button', { role: 'tab', 'aria-selected': String(k === active), class: k === active ? 'on' : '', onclick: () => { if (k !== active) { sfx.tick(); fn(k); } } }, l)));

    /* =============================== LEISURE : PRISME =============================== */
    const R = {}; // références du Prisme
    const pr = () => {
      const pebs = h('div', { class: 'mpx-pebs' }), arch = h('div', { class: 'mpx-arch' }), archw = h('div', { class: 'mpx-archw' }, arch);
      R.pebs = pebs; R.arch = arch; R.archw = archw;
      R.imA = h('img', { alt: '', draggable: 'false' }); R.imB = h('img', { class: 'src', alt: '', draggable: 'false' }); R.cutL = h('div', { class: 'mpx-cut' }, h('b', {}, '‹ ›'));
      R.veil = h('div', { class: 'mpx-veil' }, h('i'), h('b', {}, '1/4')); R.shine = h('span', { class: 'mpx-shine' });
      arch.append(R.imA, R.imB, R.cutL, R.shine, R.veil);
      arch.addEventListener('pointermove', e => { if (reduced() || st.dragCut) return; const b = arch.getBoundingClientRect(); archw.style.transform = `perspective(700px) rotateY(${((e.clientX - b.left) / b.width - .5) * 8}deg) rotateX(${-((e.clientY - b.top) / b.height - .5) * 6}deg)`; });
      arch.addEventListener('pointerleave', () => { archw.style.transform = ''; });
      arch.addEventListener('pointerdown', e => { if (!st.src) return; st.dragCut = true; arch.setPointerCapture(e.pointerId); const mv = ev => { const b = arch.getBoundingClientRect(); st.cut = Math.min(1, Math.max(0, (ev.clientX - b.left) / b.width)); cutSync(); }; mv(e); arch.onpointermove = mv; arch.onpointerup = () => { st.dragCut = false; arch.onpointermove = null; }; });
      arch.addEventListener('dragover', e => { e.preventDefault(); });
      arch.addEventListener('drop', e => { e.preventDefault(); const f = [...(e.dataTransfer?.files || [])].find(x => x.type.startsWith('image/')); if (f) setSrc(URL.createObjectURL(f)); });
      R.t1 = h('h2', {}); R.t2 = h('div', { class: 'mpx-sub' });
      R.chip = h('button', { class: 'mpx-modchip', onclick: e => pop(e.currentTarget, MODS.map(m => [T(m[1], m[2]), () => m[0] === 'pixel-art-90s' ? null : note(T('Seul le module Pixel Art 90–2000 est calculé dans cette démo.', 'Only the Pixel Art 90–2000 module is rendered in this demo.')), m[0] === 'pixel-art-90s'])) }, 'Pixel Art 90–2000');
      R.input = h('input', { class: 'mpx-desc', type: 'text', placeholder: T('Décrivez, ou déposez une image sur l’arche', 'Describe it, or drop an image on the arch'), 'aria-label': T('Description', 'Description'), oninput: e => { st.text = e.target.value; } });
      R.title = h('div', { class: 'mpx-title' }, R.t1, R.t2, h('div', { class: 'mpx-row' }, R.chip, R.input));
      R.wheel = h('div', { class: 'mpx-wheel', tabindex: '0', role: 'listbox', 'aria-label': T('Styles', 'Styles') }); R.ths = S.map((s, i) => { const im = h('img', { alt: '', draggable: 'false', loading: 'lazy' }); const b = h('button', { class: 'mpx-th', role: 'option', 'aria-label': nm(i), title: nm(i), onclick: () => { if (R.moved) return; go(i); } }, im); R.wheel.append(b); b._im = im; return b; });
      wheelInput();
      /* forge */
      R.ring = h('div', { class: 'mpx-ring' }); R.fl1 = h('b', {}); R.fl2 = h('small', {}); R.sparks = h('div', { class: 'mpx-sparks' });
      R.btn = h('button', { class: 'mpx-forge', 'aria-label': T('Forger (maintenir)', 'Forge (hold)') }, R.ring, h('div', { class: 'mpx-fin' }, R.fl1, R.fl2), R.sparks);
      R.dots = h('div', { class: 'mpx-dots' }, ...[0, 1, 2, 3].map(() => h('i'))); R.hint = h('p', { class: 'mpx-hint' }); R.vars = h('div', { class: 'mpx-vars' });
      forgeInput();
      R.tray = h('div', { class: 'mpx-tray' });
      const left = h('div', { class: 'mpx-left' }, pebs), right = h('div', { class: 'mpx-right' }, R.btn, R.dots, R.hint, R.vars);
      R.top = h('div', { class: 'mpx-top' }, left, archw, right);
      R.sx = h('div', { class: 'mpx-prism' }, R.top, R.title, R.wheel, R.tray);
      return R.sx;
    };
    const setSrc = u => { st.src = u; st.cut = .5; st.type = 'portrait'; st.res = null; sfx.tick(); syncP(); };
    const cutSync = () => { R.imB.style.clipPath = `inset(0 ${(1 - st.cut) * 100}% 0 0)`; R.cutL.style.left = st.cut * 100 + '%'; };
    const rpebs = () => {
      R.pebs.replaceChildren(...[...LTYPES().map(([k, l, p]) => h('button', { class: 'mpx-peb' + (st.type === k ? ' on' : ''), 'aria-label': l, 'aria-pressed': String(st.type === k), onclick: () => { st.type = k; sfx.tick(); syncP(); } },
        st.src && k === 'portrait' ? h('img', { src: st.src, alt: '', draggable: 'false' }) : h('span', { html: `<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path fill="currentColor" d="${p}"/></svg>` }), h('em', {}, l))),
        h('button', { class: 'mpx-plus', 'aria-label': T('Choisir une image', 'Choose an image'), title: T('Choisir une image', 'Choose an image'), onclick: pickSrc, html: st.src ? '<svg viewBox="0 0 24 24" width="20" height="20"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3M18 3v4h-4M6 21v-4h4"/></svg>' : '<svg viewBox="0 0 24 24" width="22" height="22"><path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" d="M12 5v14M5 12h14"/></svg>' }),
        st.src ? h('button', { class: 'mpx-rm', onclick: () => { st.src = null; sfx.tick(); syncP(); } }, T('Retirer l’image', 'Remove image')) : null].filter(Boolean));
    };
    const pickSrc = () => modal(T('Choisir une image', 'Choose an image'), h('div', { class: 'mpx-pick' }, h('img', { src: B + 'src/portrait-neutre.webp', alt: '' }), h('p', {}, T('Dans l’appli, un sélecteur de fichiers s’ouvre ici (ou on dépose l’image directement sur l’arche). Pour la démo, voici une photo d’exemple : l’arche la compare au style choisi.', 'In the app, a file picker opens here (or you drop the image straight onto the arch). For this demo, here is a sample photo: the arch compares it with the chosen style.'))),
      { btns: [[T('Annuler', 'Cancel')], [T('Utiliser cette image', 'Use this image'), 'pri', () => setSrc(B + 'src/portrait-neutre.webp')]] });
    const syncP = () => {
      if (!R.arch) return; const t = st.type, i = st.si, r = cur(), b = r ? r.vi[r.sel] : null;
      const a = b ? b.si : i, tn = tint(r ? bin(t, a) : bin(t, i));
      R.sx.style.setProperty('--tint', tn); R.lei.style.setProperty('--tint', tn);
      R.imA.src = img(t, a); R.imB.src = st.src || ''; R.imB.style.display = st.src ? '' : 'none'; R.cutL.style.display = st.src ? '' : 'none'; cutSync();
      R.t1.textContent = nm(i); R.t2.textContent = `${fam(i)} · ${S[i][5]} · ${T(`style ${i + 1} sur ${N}`, `style ${i + 1} of ${N}`)}`;
      R.ths.forEach((th, k) => { const im = th._im, s = img(t, k); if (im.getAttribute('src') !== s) im.src = s; th.classList.toggle('on', k === i); th.setAttribute('aria-selected', String(k === i)); });
      rpebs(); fsync(); layout(); rtray(); rvars();
    };
    const rvars = () => { R.vars.replaceChildren(); const r = cur(); if (!r || r.vi.length < 2) return; R.vars.append(...r.vi.map((v, k) => h('button', { class: k === r.sel ? 'on' : '', 'aria-label': T('Variante ', 'Variant ') + (k + 1), onclick: () => { r.sel = k; sfx.tick(); syncP(); } }, h('img', { src: img(st.type, v.si), alt: '', draggable: 'false' })))); };
    const rtray = () => { R.tray.replaceChildren(...st.recents.slice(0, 5).map((b, k) => h('button', { class: 'mpx-tr', style: { '--k': k, '--r': ((k % 3) - 1) * 8 + 'deg' }, title: b.text || nm(b.si), 'aria-label': nm(b.si), onclick: () => { st.type = b.type; st.si = b.si; st.pos = b.si; st.res = b; sfx.tick(); syncP(); } }, h('img', { src: img(b.type, b.vi[0].si), alt: '', draggable: 'false' })))); };
    /* mise en page : tailles de l'arche, positions des vignettes sur la roue */
    const layout = () => {
      const W = R.sx.clientWidth, H = R.sx.clientHeight; if (!W) return;
      const ah = Math.max(240, Math.min(H * .5, 380)), aw = Math.min(ah * .82, W * .44);
      R.archw.style.cssText += `;width:${aw + 4.4}px;height:${ah + 4.4}px;border-radius:${aw / 2 + 2}px ${aw / 2 + 2}px 36px 36px`;
      R.arch.style.cssText += `;border-radius:${aw / 2}px ${aw / 2}px 34px 34px`;
      const wr = R.wheel.getBoundingClientRect(), WW = R.wheel.clientWidth, WH = R.wheel.clientHeight, rad = Math.max(WW * .62, 620), step = Math.min(.19, 150 / rad + .02), size = Math.min(104, Math.max(62, WH * .52));
      R.ths.forEach((th, i) => {
        const d = i - st.pos, a = d * step;
        if (Math.abs(a) >= 1.1) { th.style.display = 'none'; return; }
        const near = Math.max(0, 1 - Math.abs(d)), onx = i === st.si, x = WW / 2 + Math.sin(a) * rad + Math.max(-1, Math.min(1, d)) * 22, y = size * .68 + 10 + (1 - Math.cos(a)) * rad * .55;
        th.style.cssText = `display:block;width:${size}px;height:${size}px;left:${x - size / 2}px;top:${y - size / 2}px;transform:rotate(${a * .45}rad) scale(${1 + near * .24});z-index:${Math.round(100 - Math.abs(d))}` + (st.drag ? ';transition:none' : '');
      });
    };
    const go = i => { st.si = mod(Math.max(0, Math.min(N - 1, i))); st.pos = st.si; sfx.tick(); st.res = st.res; R.archw.classList.remove('sw'); void R.archw.offsetWidth; if (!reduced()) R.archw.classList.add('sw'); syncP(); };
    const wheelInput = () => {
      const wl = R.wheel; let x0 = 0, p0 = 0, id = null, t = 0;
      wl.addEventListener('pointerdown', e => { x0 = e.clientX; p0 = st.pos; id = e.pointerId; R.moved = false; });
      wl.addEventListener('pointermove', e => { if (id !== e.pointerId) return; const dx = e.clientX - x0; if (Math.abs(dx) > 6) { if (!R.moved) wl.setPointerCapture(id); R.moved = true; st.drag = true; st.pos = Math.min(N - 1, Math.max(0, p0 - dx / 110)); layout(); } });
      const end = () => { if (id == null) return; id = null; if (R.moved) { st.drag = false; go(Math.round(st.pos)); setTimeout(() => { R.moved = false; }, 0); } };
      wl.addEventListener('pointerup', end); wl.addEventListener('pointercancel', end);
      wl.addEventListener('wheel', e => { e.preventDefault(); st.drag = true; const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY; st.pos = Math.min(N - 1, Math.max(0, st.pos + d / 90)); layout(); clearTimeout(t); t = setTimeout(() => { st.drag = false; go(Math.round(st.pos)); }, 180); }, { passive: false });
      wl.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') { e.preventDefault(); go(st.si - 1); } if (e.key === 'ArrowRight') { e.preventDefault(); go(st.si + 1); } });
    };
    /* forge : maintenir pour obtenir plus de variantes */
    const cnt = s => s >= 1.5 ? 4 : s > .9 ? 3 : s > .45 ? 2 : 1;
    const fsync = (held = null) => {
      const n = held == null ? 0 : cnt(held), p = held == null ? 0 : Math.min(1, held / 1.5);
      R.btn.style.setProperty('--p', p * 100 + '%'); R.btn.classList.toggle('held', held != null); R.btn.classList.toggle('busy', st.busy); R.btn.disabled = false;
      R.fl1.textContent = st.busy ? T('Ça forge…', 'Forging…') : T('Forger', 'Forge'); R.fl2.textContent = T('maintenir', 'hold');
      [...R.dots.children].forEach((d, k) => d.classList.toggle('on', k < n)); R.hint.textContent = n > 0 ? T(`Variantes : ${n}. Relâchez.`, `Variants: ${n}. Release.`) : T('Plus vous tenez, plus il y a de variantes.', 'The longer you hold, the more variants you get.');
      R.veil.style.display = st.busy ? '' : 'none';
    };
    const forgeInput = () => {
      let t0 = 0, raf = 0, down = false;
      const tick = () => { if (!down) return; fsync((performance.now() - t0) / 1000); raf = requestAnimationFrame(tick); };
      R.btn.addEventListener('pointerdown', e => { if (st.busy) return; down = true; t0 = performance.now(); R.btn.setPointerCapture(e.pointerId); sfx.tick(); tick(); });
      const up = () => { if (!down) return; down = false; cancelAnimationFrame(raf); const n = cnt((performance.now() - t0) / 1000); fsync(); spark(); forge(n); };
      R.btn.addEventListener('pointerup', up); R.btn.addEventListener('pointercancel', () => { down = false; fsync(); });
      R.btn.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat && !st.busy) { e.preventDefault(); spark(); forge(1); } });
    };
    const spark = () => { if (reduced()) return; R.sparks.replaceChildren(...Array.from({ length: 26 }, (_, i) => h('i', { style: { '--a': (i / 26 * 360 + (i % 3) * 7) + 'deg', '--d': (74 + (i % 5) * 13) + 'px' } }))); R.sparks.classList.remove('go'); void R.sparks.offsetWidth; R.sparks.classList.add('go'); };
    const forge = async n => {
      st.busy = true; st.res = null; sfx.click(); fsync(); const si = st.si, ty = st.type;
      for (let k = 1; k <= n; k++) { R.veil.lastChild.textContent = `${k}/${n}`; await wait(reduced() ? 0 : 650); if (!root.isConnected) return; }
      st.busy = false; if (st.si !== si || st.type !== ty) { st.si = si; st.type = ty; st.pos = si; }
      const batch = { type: ty, si, text: st.text, sel: 0, vi: Array.from({ length: n }, (_, k) => ({ si: si + k })) };
      st.res = batch; st.recents.unshift(batch); st.recents = st.recents.slice(0, 5); sfx.done(); syncP();
    };

    /* =============================== LEISURE : TROUPE =============================== */
    const troupe = () => {
      const has = st.type === 'portrait' && (st.res || st.src), chr = st.src || (cur() ? img('portrait', cur().vi[cur().sel].si) : st.res && st.res.type === 'portrait' ? img('portrait', st.res.vi[0].si) : null);
      const empty = h('div', { class: 'mpx-tempty' }, chr ? h('img', { src: chr, alt: '' }) : null,
        h('p', {}, chr ? (st.poses ? T('Les poses se dessinent par groupes de trois, avec le modèle local de votre Mac.', 'Poses are drawn in groups of three, with the local model on your Mac.') : T('Ce personnage n’a pas encore de poses.', 'This character has no poses yet.')) : T('Forgez un personnage dans Prisme, ou ajoutez-en l’image : ses poses apparaîtront ici.', 'Forge a character in Prism, or add its image: its poses will appear here.')),
        chr ? h('button', { class: 'mpx-cta', disabled: st.poses ? '' : null, onclick: async () => { st.poses = true; sfx.click(); drawT(); for (let k = 1; k <= 3; k++) { await wait(reduced() ? 0 : 900); if (!root.isConnected) return; } st.poses = false; sfx.done(); note(T('La démo ne calcule pas les poses : l’appli les dessine par groupes de trois et les range sur la planche.', 'The demo does not draw poses: the app draws them in groups of three and lays them on the board.')); drawT(); } }, st.poses ? [h('i', { class: 'mpx-spin' }), T('Poses en cours…', 'Drawing poses…')] : T('Dessiner ses poses', 'Draw its poses')) : h('button', { class: 'mpx-cta', onclick: () => { st.tab = 'prism'; sfx.tick(); drawL(); } }, T('Aller à Prisme', 'Go to Prism')));
      const port = (g, l) => h('button', { class: 'mpx-port', disabled: '' }, h('span', { html: g }), l);
      return h('div', { class: 'mpx-troupe' }, h('div', { class: 'mpx-tstage' }, empty),
        h('div', { class: 'mpx-dock' }, h('div', { class: 'mpx-board' }, h('span', {}, T('Cliquez la pose au premier plan pour la poser sur la planche.', 'Click the front pose to lay it on the board.'))), port('<svg viewBox="0 0 24 24" width="20" height="20"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" d="M12 15V4m-4 4 4-4 4 4M5 13v6h14v-6"/></svg>', T('Planche + JSON', 'Board + JSON')), port('<svg viewBox="0 0 24 24" width="20" height="20"><path fill="none" stroke="currentColor" stroke-width="1.8" d="M3 7h6l2 2h10v10H3z"/></svg>', 'Finder')));
    };
    const drawT = () => { if (st.tab === 'troupe') { R.tbody.replaceChildren(troupe()); } };
    const drawL = () => {
      R.tabs.replaceWith(R.tabs = sw('t', [['prism', T('Prisme', 'Prism')], ['troupe', 'Troupe']], st.tab, k => { st.tab = k; drawL(); }, 'mpx-pt'));
      if (st.tab === 'prism') { R.tbody.replaceChildren(R.sx); requestAnimationFrame(() => { syncP(); }); } else R.tbody.replaceChildren(troupe());
    };
    const mrings = () => h('div', { class: 'mpx-rings', 'aria-hidden': 'true' }, h('i'), h('i'), h('i'), ...Array.from({ length: 14 }, (_, i) => h('s', { style: { left: (i * 61.8 % 100) + '%', '--s': (7 + (i * 3) % 9) + 's', '--d': (-i * 1.3) + 's' } })));
    const lei = () => {
      R.sx = null; R.tabs = h('div'); R.tbody = h('div', { class: 'mpx-tbody' });
      R.lei = h('div', { class: 'mpx-lei' }, mrings(), R.tabs, R.tbody); pr(); R.sx = R.sx; drawL(); return R.lei;
    };

    /* ================================ EXPERTE ================================ */
    const tc = () => TYPES().find(t => t[0] === ex.type);
    const baseSi = () => ex.school ?? 0;
    const pIm = p => img(p.type, p.si);
    const paint = async (box, src, fk) => {
      const f = FILT.find(x => x[0] === fk), im = await load(src); if (!im || !box.isConnected) return;
      if (!f[2]) { box.replaceChildren(h('img', { src, alt: '', draggable: 'false' })); return; }
      const [wd, lv] = f[2], c = h('canvas', { width: wd, height: wd, 'aria-hidden': 'true' }), x = c.getContext('2d'); x.imageSmoothingEnabled = true; x.drawImage(im, 0, 0, wd, wd);
      const d = x.getImageData(0, 0, wd, wd), q = v => Math.round(v / 255 * (lv - 1)) / (lv - 1) * 255; for (let i = 0; i < d.data.length; i += 4) { d.data[i] = q(d.data[i]); d.data[i + 1] = q(d.data[i + 1]); d.data[i + 2] = q(d.data[i + 2]); } x.putImageData(d, 0, 0); box.replaceChildren(c);
    };
    const swatches = async src => { const im = await load(src); if (!im) return []; const c = document.createElement('canvas'); c.width = c.height = 24; const x = c.getContext('2d'); x.drawImage(im, 0, 0, 24, 24); const d = x.getImageData(0, 0, 24, 24).data, a = []; for (let i = 0; i < d.length; i += 4) a.push([d[i], d[i + 1], d[i + 2]]); a.sort((p, q) => lum(...q) - lum(...p)); return Array.from({ length: 8 }, (_, k) => a[Math.floor((k + .5) * a.length / 8)]); };
    const E = {};
    const eTypes = () => E.types.replaceChildren(...TYPES().map(([k, l, c, ink]) => h('button', { class: 'mpx-type' + (ex.type === k ? ' on' : ''), style: ex.type === k ? { background: c, color: ink } : {}, 'aria-pressed': String(ex.type === k), onclick: () => { ex.type = k; ex.chips.clear(); if (!ex.edited) E.ta.value = ex.text = defText(k); sfx.tick(); eAll(); } }, l)));
    const eChips = () => E.chips.replaceChildren(...CHIPS()[ex.type].map(([l, v]) => h('button', { class: 'mpx-ch' + (ex.chips.has(l) ? ' on' : ''), 'aria-pressed': String(ex.chips.has(l)), onclick: () => { ex.chips.has(l) ? ex.chips.delete(l) : ex.chips.add(l); sfx.tick(); eChips(); } }, (ex.chips.has(l) ? '✓ ' : '+ ') + l)));
    const ideas = () => { const a = L[ex.type] || L.sprite; return [0, 1, 2].map(k => a[(ex.ideas + k) % a.length]); };
    const eIdeas = () => E.ideas.replaceChildren(...ideas().map(id => h('button', { class: 'mpx-idea', onclick: () => { ex.text = E.ta.value = T(id[3], id[4]); ex.edited = true; sfx.tick(); } }, T(id[1], id[2]))));
    const eFoot = () => {
      const cloud = st.status === 'cloud', n = ex.n;
      E.nbtn.textContent = T(`${n} choix`, `${n} choices`) + ' ⌄'; E.go.replaceChildren(ex.busy ? T(`Création en cours (${ex.prog}/${n})...`, `Creating (${ex.prog}/${n})...`) : T(`Créer ${n} propositions`, `Create ${n} proposals`)); E.go.disabled = ex.busy;
      E.cancel.style.display = ex.busy ? '' : 'none'; E.nbtn.disabled = ex.busy;
      E.sub.textContent = cloud ? T(`Mode Cloud · coût estimé ~${(n * .04).toFixed(2).replace('.', ',')} € pour ce lot`, `Cloud mode · estimated cost ~€${(n * .04).toFixed(2)} for this batch`) : st.status === 'agent' ? T('Mode Agent / CLI externe', 'External Agent / CLI mode') : n > 1 ? T('Aperçus rapides 512 px · Finalisation HD', 'Quick 512 px previews · HD finishing') : T('Gratuit sur votre Mac · calcul local (file calcul-lourd)', 'Free on your Mac · local compute (heavy-job queue)');
    };
    const ePanel = () => {
      const sc = ex.school;
      E.mod.replaceChildren(h('span', { html: '<svg viewBox="0 0 24 24" width="17" height="17"><path fill="currentColor" d="M4 4h7v7H4zm9 0h7v7h-7zM4 13h7v7H4zm9 0h7v7h-7z"/></svg>' }), h('b', {}, 'Pixel Art 90–2000'), h('i', {}, '⌄'));
      E.school.replaceChildren(h('span', { html: '<svg viewBox="0 0 24 24" width="15" height="15"><path fill="none" stroke="currentColor" stroke-width="1.8" d="M12 3a9 9 0 1 0 0 18c1.3 0 2-.8 2-1.8 0-1.2-1-1.4-1-2.4 0-.8.7-1.3 1.6-1.3H17a4 4 0 0 0 4-4C21 6.7 17 3 12 3Z"/></svg>' }), h('span', {}, T('École : ', 'School: ') + (sc == null ? T('Style du module', 'Module style') : nm(sc))), h('i', {}, '›'));
      E.recipe.textContent = T('Recette : ', 'Recipe: ') + (ex.recipe || T('Libre', 'Free')) + ' ⌄';
      eTypes(); eChips(); eIdeas(); eFoot(); E.insp.replaceChildren(...ex.insp.map((s, k) => h('button', { class: 'mpx-in', 'aria-label': T('Retirer', 'Remove'), title: T('Retirer', 'Remove'), onclick: () => { ex.insp.splice(k, 1); sfx.tick(); ePanel(); } }, h('img', { src: s, alt: '' }))), h('button', { class: 'mpx-add', onclick: () => { if (ex.insp.length >= 4) return note(T('4 images au maximum.', '4 images at most.')); ex.insp.push(B + 'src/portrait-neutre.webp'); sfx.tick(); note(T('1 image de référence ajoutée (photo d’exemple).', '1 reference image added (sample photo).')); ePanel(); } }, h('b', {}, '+'), h('span', {}, T('Ajouter', 'Add'))));
      E.like.textContent = T('Imiter une création', 'Imitate a creation');
    };
    const eFilters = () => E.filters.replaceChildren(...FILT.map(([k, l]) => h('button', { class: 'mpx-pill' + (ex.filter === k ? ' on' : ''), onclick: () => { ex.filter = k; sfx.tick(); eFilters(); eBoard(); } }, l)));
    const eTools = () => {
      E.tools.replaceChildren(h('div', { class: 'mpx-vw' }, ...[['grid', T('Vue grille', 'Grid view'), 'M4 4h7v7H4zm9 0h7v7h-7zM4 13h7v7H4zm9 0h7v7h-7z'], ['one', T('Vue unique', 'Single view'), 'M5 5h14v14H5z']].map(([k, l, p]) => h('button', { class: ex.view === k ? 'on' : '', 'aria-label': l, title: l, onclick: () => { ex.view = k; sfx.tick(); eTools(); eBoard(); }, html: `<svg viewBox="0 0 24 24" width="15" height="15"><path fill="none" stroke="currentColor" stroke-width="2" d="${p}"/></svg>` }))),
        ...[['onDecor', T('Sur décor', 'On scene')], ['pxgrid', T('Grille', 'Grid')]].map(([k, l]) => h('button', { class: 'mpx-pill' + (ex[k] ? ' on' : ''), 'aria-pressed': String(ex[k]), onclick: () => { ex[k] = !ex[k]; sfx.tick(); eTools(); eBoard(); } }, l)),
        ...[[1, T('Ajusté', 'Fit')], [2, '×2'], [4, '×4']].map(([z, l]) => h('button', { class: 'mpx-pill' + (ex.zoom === z ? ' on' : ''), onclick: () => { ex.zoom = z; sfx.tick(); eTools(); eBoard(); } }, l)));
    };
    const eBoard = () => {
      if (!ex.props.length) { E.board.className = 'mpx-board2 empty'; E.board.replaceChildren(h('div', { class: 'mpx-empty' }, h('b', {}, T('Prêt à créer', 'Ready to create')), h('p', {}, T('Choisissez un style, décrivez votre idée et cliquez sur Créer pour comparer plusieurs propositions.', 'Pick a style, describe your idea and click Create to compare several proposals.')))); eBottom(); return; }
      const list = ex.view === 'one' ? [[ex.props[ex.sel], ex.sel]] : ex.props.map((p, k) => [p, k]);
      E.board.className = 'mpx-board2 c' + (list.length > 2 ? 2 : list.length);
      E.board.replaceChildren(...list.map(([p, k]) => { const lbl = 'ABCD'[k], bx = h('div', { class: 'mpx-im' + (ex.pxgrid ? ' pg' : '') + (ex.onDecor ? ' bgd' : ''), style: ex.onDecor ? { '--bg': `url(${img('decor', p.si + 3)})` } : {} }), ph = h('div', { class: 'mpx-pic', style: { '--z': ex.zoom } }, bx); paint(bx, pIm(p), ex.filter);
        return h('div', { class: 'mpx-prop' + (ex.sel === k ? ' on' : ''), tabindex: '0', onclick: () => { if (ex.sel !== k) { ex.sel = k; sfx.tick(); eBoard(); } }, ondblclick: () => { ex.view = ex.view === 'one' ? 'grid' : 'one'; ex.sel = k; eTools(); eBoard(); } },
          h('span', { class: 'mpx-lb' }, T('Proposition ', 'Proposal ') + lbl), ex.sel === k ? h('span', { class: 'mpx-chosen' }, '✓ ' + T('Choisie', 'Chosen')) : null, ph, h('div', { class: 'mpx-pf' }, h('span', {}, '#' + p.id), p.fast ? h('span', { class: 'mpx-fast' }, '⚡ ' + T('Aperçu rapide', 'Quick preview')) : h('span', {}, 'Master HD'))); }));
      eBottom();
    };
    const eBottom = async () => {
      const p = ex.props[ex.sel]; E.bot.replaceChildren(); if (!p) { E.bot.style.visibility = 'hidden'; return; } E.bot.style.visibility = '';
      const sw2 = h('div', { class: 'mpx-sws' }); E.bot.append(h('div', { class: 'mpx-bn' }, h('b', {}, T('Proposition ', 'Proposal ') + 'ABCD'[ex.sel]), h('span', {}, p.fast ? '512 × 512' : '2048 × 2048')), sw2,
        h('span', { class: 'tk-sp' }), h('button', { class: 'mpx-bt', onclick: () => pickSchool(p.si, s => { p.si = s; sfx.done(); note(T(`Proposition ${'ABCD'[ex.sel]} envoyée vers ${nm(s)}.`, `Proposal ${'ABCD'[ex.sel]} sent to ${nm(s)}.`)); eBoard(); }, T('Vers autre style…', 'To another style…'), p.type) }, T('Vers autre style...', 'To another style...')),
        h('button', { class: 'mpx-bt', onclick: () => poseSheet() }, T('Planche de poses', 'Pose sheet')), h('button', { class: 'mpx-bt', onclick: () => gen(p.si) }, T(`${ex.n} variantes comme celle-ci`, `${ex.n} variants like this one`)),
        p.fast ? h('button', { class: 'mpx-bt', onclick: () => finalize(p) }, T('Finaliser en HD', 'Finish in HD')) : null,
        h('button', { class: 'mpx-bt pri', onclick: () => { sfx.done(); note(T(`Proposition ${'ABCD'[ex.sel]} exportée en PNG ${p.fast ? '512' : '2048'} px.`, `Proposal ${'ABCD'[ex.sel]} exported as a ${p.fast ? '512' : '2048'} px PNG.`)); } }, T('Exporter (.PNG)', 'Export (.PNG)')));
      const sws = await swatches(pIm(p)); if (!sw2.isConnected) return; sw2.replaceChildren(...sws.map(c => h('i', { style: { background: `rgb(${c})` } })));
    };
    const finalize = async p => { sfx.click(); note(T('Finalisation Master HD…', 'Finishing Master HD…')); await wait(reduced() ? 0 : 1400); if (!root.isConnected) return; p.fast = false; sfx.done(); note(T(`Proposition ${'ABCD'[ex.props.indexOf(p)]} finalisée en Master HD`, `Proposal ${'ABCD'[ex.props.indexOf(p)]} finished in Master HD`)); eBoard(); };
    const gen = async from => {
      if (ex.busy) return;
      const run = async () => {
        ex.busy = true; ex.cancel = false; ex.prog = 0; ex.props = []; ex.sel = 0; eFoot(); eBoard(); const n = ex.n, b = from ?? baseSi(), type = ex.type;
        for (let k = 1; k <= n; k++) { await wait(reduced() ? 0 : 600); if (!root.isConnected) return; if (ex.cancel) break; ex.prog = k; ex.props.push({ type, si: b + (from == null ? k - 1 : k - 1), id: 6450 + ex.counter++, fast: k > 1 || n === 1 }); eFoot(); eBoard(); }
        ex.busy = false; if (ex.cancel) { note(T('Génération annulée.', 'Generation cancelled.')); } else { if (ex.props[0]) ex.props[0].fast = false; ex.lots.unshift({ type, si: b, id: ex.props[0].id, t: ex.text.slice(0, 40), keep: false }); sfx.done(); }
        eFoot(); eBoard();
      };
      if (st.status === 'cloud') dialogC(T('Confirmer la génération Cloud', 'Confirm Cloud generation'), T(`Ce lot de ${ex.n} propositions utilise un moteur Cloud (coût estimé : ~${(ex.n * .04).toFixed(2).replace('.', ',')} €). Continuer ?`, `This batch of ${ex.n} proposals uses a Cloud engine (estimated cost: ~€${(ex.n * .04).toFixed(2)}). Continue?`), [T('Annuler', 'Cancel')], [T('Lancer', 'Launch'), 'pri', run]); else run();
    };
    const dialogC = (t, p, a, b) => modal(t, h('p', {}, p), { btns: [a, b] });
    /* écoles graphiques */
    const pickSchool = (curSi, fn, title, type = ex.type, modBtn = false) => {
      let sel = curSi, fm = 'all'; const fams = [...new Set(S.map(s => T(s[1], s[2])))];
      const grid = h('div', { class: 'mpx-sg' }), chips = h('div', { class: 'mpx-sf' });
      const draw = () => { chips.replaceChildren(...[['all', T('Toutes les familles', 'All families')], ...fams.map(f => [f, f])].map(([k, l]) => h('button', { class: 'mpx-pill sm' + (fm === k ? ' on' : ''), onclick: () => { fm = k; draw(); } }, l)));
        grid.replaceChildren(...S.map((s, i) => [s, i]).filter(([s]) => fm === 'all' || T(s[1], s[2]) === fm).map(([s, i]) => h('button', { class: 'mpx-sc' + (sel === i ? ' on' : ''), onclick: () => { sel = i; sfx.tick(); draw(); }, ondblclick: () => { m.remove(); fn(i); } }, h('img', { src: img(type === 'sprite' ? 'portrait' : type, i), alt: '', loading: 'lazy', draggable: 'false' }), h('span', {}, T(s[3], s[4])), h('small', {}, s[5])))); };
      const m = modal(title || T('Écoles graphiques', 'Art schools'), h('div', {}, h('p', { class: 'tk-dim' }, T('Choisissez une école. Double-clic pour l’adopter.', 'Pick a school. Double-click to adopt it.')), chips, grid), { wide: true, btns: [...(modBtn ? [[T('Style du module', 'Module style'), '', () => { ex.school = null; ePanel(); }]] : []), [T('Utiliser cette école', 'Use this school'), 'pri', () => { if (sel == null) { return false; } fn(sel); }]] });
      draw();
    };
    /* bibliothèque de prompts */
    const library = () => {
      let t = ex.type, fl = 'all', picked = null; const list = h('div', { class: 'mpx-lg' }), tabs = h('div', { class: 'mpx-sf' }), pv = h('p', { class: 'mpx-lp tk-dim' }, T('Un clic montre le prompt, un double-clic l’utilise. Il reste modifiable.', 'One click shows the prompt, a double-click uses it. It stays editable.'));
      const use = id => { ex.text = E.ta.value = T(id[3], id[4]); ex.edited = true; m.remove(); sfx.done(); };
      const draw = () => { tabs.replaceChildren(...TYPES().map(([k, l]) => h('button', { class: 'mpx-pill sm' + (t === k ? ' on' : ''), onclick: () => { t = k; picked = null; draw(); } }, l)));
        list.replaceChildren(...L[t].map(id => h('button', { class: 'mpx-lc' + (picked === id ? ' on' : ''), onclick: () => { picked = id; pv.textContent = T(id[3], id[4]); draw(); }, ondblclick: () => use(id) }, h('img', { src: `${B}lib/${id[0]}.webp`, alt: '', loading: 'lazy', draggable: 'false' }), h('span', {}, T(id[1], id[2])))));
      };
      const m = modal(T('Bibliothèque de prompts', 'Prompt library'), h('div', {}, tabs, list, pv), { wide: true, btns: [[T('Fermer', 'Close')], [T('Utiliser ce prompt', 'Use this prompt'), 'pri', () => { if (!picked) return false; use(picked); }]] }); draw();
    };
    const poseSheet = () => {
      const p = ex.props[ex.sel]; let sel = new Set(['walk', 'run', 'back']); const g = h('div', { class: 'mpx-pg' }), prog = h('div', { class: 'tk-bar2' }, h('i'));
      const draw = () => g.replaceChildren(...POSES().map(([k, l]) => h('button', { class: 'mpx-pose' + (sel.has(k) ? ' on' : ''), onclick: () => { sel.has(k) ? sel.delete(k) : sel.add(k); sfx.tick(); draw(); } }, h('span', {}, sel.has(k) ? '✓' : '+'), l)));
      const m = modal(T('Planche de poses', 'Pose sheet'), h('div', {}, h('div', { class: 'mpx-pv' }, h('img', { src: pIm(p), alt: '' }), h('p', { class: 'tk-dim' }, T('L’image choisie sert de modèle. Les poses sont dessinées par groupes de trois, puis découpées sur fond transparent.', 'The chosen image is the model. Poses are drawn in groups of three, then cut out on a transparent background.'))), g, prog), { wide: true, btns: [[T('Fermer', 'Close')], [T('Dessiner les poses', 'Draw the poses'), 'pri', () => { if (!sel.size) return false; run(); return false; }]] });
      const run = async () => { const bt = m.querySelector('.tk-btn.pri'); bt.disabled = true; bt.textContent = T(`${sel.size} poses en cours…`, `${sel.size} poses in progress…`); for (let k = 1; k <= 10; k++) { await wait(reduced() ? 0 : 260); if (!m.isConnected) return; prog.firstChild.style.width = k * 10 + '%'; } m.remove(); sfx.done(); note(T('La démo ne calcule pas les poses : l’appli les dessine puis les range dans un dossier.', 'The demo does not draw poses: the app draws them and files them in a folder.')); };
      draw();
    };
    const history = () => {
      let fl = 'all'; const g = h('div', { class: 'mpx-hg' }), tabs = h('div', { class: 'mpx-sf' });
      const draw = () => { tabs.replaceChildren(...[['all', T('Tous', 'All')], ['fav', T('Retenus', 'Kept')], ['mcp', T('Via Agent MCP', 'Via MCP agent')]].map(([k, l]) => h('button', { class: 'mpx-pill sm' + (fl === k ? ' on' : ''), onclick: () => { fl = k; draw(); } }, l)));
        const rows = ex.lots.filter(l => fl === 'all' || (fl === 'fav' && l.keep)); g.replaceChildren(...(rows.length ? rows.map(l => h('div', { class: 'mpx-hr' }, h('img', { src: img(l.type, l.si), alt: '' }), h('div', {}, h('b', {}, l.t || nm(l.si)), h('small', {}, `#${l.id} · ${nm(l.si)}`)), h('span', { class: 'tk-sp' }),
          h('button', { class: 'mpx-bt', onclick: () => { l.keep = !l.keep; sfx.tick(); draw(); } }, l.keep ? '★ ' + T('Retenu', 'Kept') : '☆ ' + T('Retenir', 'Keep')), h('button', { class: 'mpx-bt pri', onclick: () => { ex.type = l.type; ex.school = l.si; ex.props = [{ type: l.type, si: l.si, id: l.id, fast: false }, { type: l.type, si: l.si + 1, id: l.id + 1, fast: true }]; ex.sel = 0; m.remove(); sfx.tick(); eAll(); } }, T('Rouvrir', 'Reopen')))) : [h('p', { class: 'tk-dim' }, T('Aucun lot pour l’instant.', 'No batches yet.'))])); };
      const m = modal(T('Historique & Bible', 'History & Bible'), h('div', {}, h('div', { class: 'mpx-hh' }, h('b', {}, T('Bible du projet', 'Project bible')), h('span', { class: 'tk-dim' }, st.proj)), h('p', { class: 'tk-dim' }, T('Cliquez sur un lot pour rouvrir son Master HD, changer le filtre ou ré-exporter sans recalcul.', 'Click a batch to reopen its Master HD, change the filter or re-export without recomputing.')), tabs, g), { wide: true }); draw();
    };
    const catalog = () => modal(T('Catalogue des modules', 'Module catalog'), h('div', {}, h('p', { class: 'tk-dim' }, T('Modules de rendu d’assets (.mpixelsmod) : tous partagent la même interface guidée en 4 étapes.', 'Asset render modules (.mpixelsmod): they all share the same guided 4-step interface.')),
      h('div', { class: 'mpx-mg' }, ...MODS.map(m => h('div', { class: 'mpx-mc', style: { '--c': m[3], '--k': m[4] } }, h('b', {}, T(m[1], m[2])), h('p', {}, T(m[5], m[6])), h('div', { class: 'mpx-mr' }, h('em', {}, '● ' + T('Installé et actif', 'Installed and active')), h('button', { class: 'mpx-bt', onclick: () => { sfx.tick(); m[0] === 'pixel-art-90s' ? null : note(T('Seul le module Pixel Art 90–2000 est calculé dans cette démo.', 'Only the Pixel Art 90–2000 module is rendered in this demo.')); } }, T('Ouvrir', 'Open'))))))), { wide: true, btns: [[T('Importer un plugin (.mpixelsmod)', 'Import a plugin (.mpixelsmod)'), '', () => { note(T('Un sélecteur de fichiers s’ouvre dans l’appli.', 'A file picker opens in the app.')); return false; }], [T('Fermer', 'Close'), 'pri']] });
    const adventure = () => {
      let si = baseSi(); const shelf = h('div', { class: 'mpx-shelf' }), say = h('p', { class: 'mpx-say' });
      const draw = () => { say.replaceChildren(T('Je veux ', 'I want '), h('b', {}, T('une idée', 'an idea')), T(' façon ', ' in the style of '), h('b', {}, nm(si)), T(' à partir de ', ' from '), h('b', {}, T('mon texte', 'my text')));
        shelf.replaceChildren(...S.map((s, i) => h('button', { class: 'mpx-sc' + (si === i ? ' on' : ''), onclick: () => { si = i; sfx.tick(); draw(); } }, h('img', { src: img(ex.type === 'sprite' ? 'portrait' : ex.type, i), alt: '', loading: 'lazy', draggable: 'false' }), h('span', {}, nm(i))))); };
      const m = modal(T('Présentation Aventure', 'Adventure view'), h('div', {}, say, h('p', { class: 'tk-dim' }, T('Logithèque de styles', 'Style shelf')), shelf), { wide: true, btns: [[T('Présentation classique', 'Classic view')], [T('Créer', 'Create'), 'pri', () => { ex.school = si; ePanel(); setTimeout(() => gen(), 50); }]] }); draw();
    };
    const settings = () => {
      let tab = 'gen'; const c = h('div', { class: 'mpx-set' }), tb = h('div', { class: 'mpx-sf' });
      const row = (a, b, ctl) => h('div', { class: 'mpx-sr' }, h('div', {}, h('b', {}, a), b ? h('small', {}, b) : null), ctl);
      const seg = (k, opts, v, fn) => h('div', { class: 'mpx-tabs sm' }, ...opts.map(([x, l]) => h('button', { class: v === x ? 'on' : '', onclick: () => { sfx.tick(); fn(x); draw(); } }, l)));
      const draw = () => { tb.replaceChildren(...[['gen', T('Apparence & Général', 'Appearance & General')], ['eng', T('Moteurs & Modèles', 'Engines & Models')], ['mcp', T('Agents MCP & CLI', 'MCP & CLI agents')], ['upd', T('Mises à jour', 'Updates')]].map(([k, l]) => h('button', { class: 'mpx-pill sm' + (tab === k ? ' on' : ''), onclick: () => { tab = k; draw(); } }, l)));
        const eng = { local: [T('Gratuit sur votre Mac (Apple Silicon), sans internet ni clé API.', 'Free on your Apple Silicon Mac, no internet or API key.')], cloud: [T('Génération rapide sur serveurs distants. Coût confirmé avant calcul.', 'Fast generation on remote servers. Cost confirmed before compute.')], agent: [T('Délègue la génération à votre propre commande CLI ou agent MCP.', 'Delegates generation to your own CLI command or MCP agent.')] };
        c.replaceChildren(...(tab === 'gen' ? [row(T('Interface', 'Interface'), T('Un style, une image, une forge. / Tous les réglages de l’atelier.', 'One style, one image, one forge. / All the studio settings.'), seg('ui', [['leisure', 'Leisure'], ['expert', T('Experte', 'Expert')]], st.ui, k => { st.ui = k; setUI(); })),
          row(T('Thème de l’interface', 'Interface theme'), T('Sombre neutre ou clair sable', 'Neutral dark or light sand'), seg('th', [['dark', T('Sombre', 'Dark')], ['light', T('Clair sable', 'Light sand')]], st.theme, k => { st.theme = k; root.classList.toggle('mpx-light', k === 'light'); })),
          row(T('Présence sur le Mac', 'Presence on the Mac'), T('Icône de barre de menus et/ou Dock', 'Menu bar icon and/or Dock'), seg('pr', [['m', T('Barre de menus', 'Menu bar')], ['d', 'Dock'], ['b', T('Les deux', 'Both')]], st.pres || 'b', k => { st.pres = k; })),
          row(T('Langue de l’interface', 'Interface language'), T('Français, English, Español, Italiano', 'Français, English, Español, Italiano'), h('span', { class: 'tk-chip' }, T('Système', 'System')))] :
          tab === 'eng' ? [row(T('Mode de génération actif', 'Active generation mode'), eng[st.status][0], seg('en', [['local', 'Local'], ['cloud', 'Cloud'], ['agent', 'Agent / CLI']], st.status, k => { st.status = k; eFoot(); topSync(); })),
            row('FLUX 3 Klein · Master HD', T('Modèle local, déjà en cache sur ce Mac', 'Local model, already cached on this Mac'), h('span', { class: 'tk-chip ok' }, T('En cache', 'Cached'))), row('Z-Image Turbo · ' + T('Rapide (4 étapes)', 'Fast (4 steps)'), T('Aperçus des choix multiples en quelques secondes', 'Previews of multiple choices in seconds'), h('span', { class: 'tk-chip ok' }, T('En cache', 'Cached'))), row(T('Dossier d’installation des modèles', 'Models install folder'), T('Détecté automatiquement', 'Detected automatically'), h('button', { class: 'mpx-bt', onclick: () => note(T('Le dossier s’ouvre dans le Finder.', 'The folder opens in Finder.')) }, T('Ouvrir', 'Open')))] :
          tab === 'mcp' ? [row('Claude Code', T('Agent MCP : pilote mPIXELS par ses outils', 'MCP agent: drives mPIXELS through its tools'), h('span', { class: 'tk-chip ok' }, T('Connecté', 'Connected'))), row(T('Commande de génération CLI', 'CLI generation command'), 'flux-image --prompt {prompt} --out {out}', h('button', { class: 'mpx-bt', onclick: () => note(T('Copié.', 'Copied.')) }, T('Copier', 'Copy'))), row(T('Kit prompt agent', 'Agent prompt kit'), T('Copie les consignes à donner à un agent', 'Copies the instructions to give an agent'), h('button', { class: 'mpx-bt', onclick: () => note(T('Kit prompt agent copié dans le presse-papiers', 'Agent prompt kit copied to the clipboard')) }, T('Copier', 'Copy')))] :
          [row(T('Installer les mises à jour automatiquement', 'Install updates automatically'), T('Vérification quotidienne sur GitHub Releases, signature Developer ID contrôlée.', 'Daily check on GitHub Releases, Developer ID signature verified.'), h('span', { class: 'tk-chip ac' }, T('Activé', 'On'))), row(T('Version actuelle : 1.3.2', 'Current version: 1.3.2'), null, h('button', { class: 'mpx-bt', onclick: async e => { const b = e.currentTarget; b.textContent = T('Recherche en cours...', 'Checking...'); await wait(reduced() ? 0 : 900); if (!b.isConnected) return; b.textContent = T('mPIXELS est à jour.', 'mPIXELS is up to date.'); sfx.done(); } }, T('Rechercher maintenant', 'Check now')))])); };
      modal(T('Réglages de mPIXELS', 'mPIXELS settings'), h('div', {}, tb, c), { wide: true, btns: [[T('Fermer', 'Close'), 'pri']] }); draw();
    };

    /* ---------- barre de titre et bascule d'interface ---------- */
    const setUI = () => { closePop(); body.replaceChildren(st.ui === 'leisure' ? R.lei : E.root); topSync(); if (st.ui === 'leisure') requestAnimationFrame(() => syncP()); else eAll(); };
    const eAll = () => { ePanel(); eFilters(); eTools(); eBoard(); };
    const topSync = () => {
      const bx = [];
      if (st.ui === 'expert') bx.push(h('button', { class: 'mpx-tb', onclick: catalog }, h('span', { html: '<svg viewBox="0 0 24 24" width="14" height="14"><path fill="none" stroke="currentColor" stroke-width="2" d="M4 4h7v7H4zm9 0h7v7h-7zM4 13h7v7H4zm9 0h7v7h-7z"/></svg>' }), T('Modules', 'Modules')),
        h('button', { class: 'mpx-tb', onclick: e => pop(e.currentTarget, [[st.proj, null, true], [T('Aventure de démo', 'Demo adventure'), () => { st.proj = T('Aventure de démo', 'Demo adventure'); topSync(); }], '-', [T('Nouveau projet…', 'New project…'), () => { const i = h('input', { class: 'tk-in', value: '', placeholder: T('Nom du projet', 'Project name'), 'aria-label': T('Nom du projet', 'Project name') }); modal(T('Nouveau projet', 'New project'), i, { btns: [[T('Annuler', 'Cancel')], [T('Créer', 'Create'), 'pri', () => { st.proj = i.value.trim() || T('Projet sans titre', 'Untitled project'); ex.props = []; ex.sel = 0; topSync(); eBoard(); }]] }); i.focus(); }]]) }, st.proj + ' ⌄'),
        h('button', { class: 'mpx-tb', onclick: adventure }, T('Présentation Aventure', 'Adventure view')), h('button', { class: 'mpx-tb', onclick: history }, h('span', { html: '<svg viewBox="0 0 24 24" width="14" height="14"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="8"/><path d="M12 7v5l3 2"/></g></svg>' }), T('Historique', 'History')),
        h('button', { class: 'mpx-tb ok', onclick: e => pop(e.currentTarget, [['Local', () => { st.status = 'local'; topSync(); eFoot(); }, st.status === 'local'], ['Cloud', () => { st.status = 'cloud'; topSync(); eFoot(); }, st.status === 'cloud'], ['Agent / CLI', () => { st.status = 'agent'; topSync(); eFoot(); }, st.status === 'agent']]) }, h('i', { class: 'mpx-led' }), stat() + ' ⌄'));
      const ts = h('div', { class: 'mpx-ui', role: 'group' }, h('button', { class: st.ui === 'leisure' ? 'on lei' : '', onclick: () => { if (st.ui !== 'leisure') { st.ui = 'leisure'; sfx.tick(); setUI(); } } }, st.ui === 'leisure' ? '▲ Leisure' : 'Leisure'), h('button', { class: st.ui === 'expert' ? 'on' : '', onclick: () => { if (st.ui !== 'expert') { st.ui = 'expert'; sfx.tick(); setUI(); } } }, st.ui === 'expert' ? [h('span', { html: GEAR.replace('16', '12').replace('16', '12') }), ' ', T('Experte', 'Expert')] : T('Experte', 'Expert')));
      const gear = h('button', { class: 'mpx-gear', 'aria-label': T('Réglages', 'Settings'), title: T('Réglages', 'Settings'), onclick: settings, html: GEAR });
      st.topRow = st.topRow || h('div', { class: 'mpx-topr' }); st.topRow.replaceChildren(h('span', { class: 'tk-sp' }), ...bx, ts, gear);
    };

    /* ---------- l'atelier Experte : construction ---------- */
    const expert = () => {
      E.mod = h('button', { class: 'mpx-modcard', onclick: e => pop(e.currentTarget, MODS.map(m => [T(m[1], m[2]), () => m[0] === 'pixel-art-90s' ? null : note(T('Seul le module Pixel Art 90–2000 est calculé dans cette démo.', 'Only the Pixel Art 90–2000 module is rendered in this demo.')), m[0] === 'pixel-art-90s']).concat(['-', [T('Catalogue & importer un module...', 'Catalog & import a module...'), catalog]])) });
      E.school = h('button', { class: 'mpx-school', onclick: () => pickSchool(ex.school, i => { ex.school = i; ePanel(); }, null, ex.type, true) });
      E.recipe = h('button', { class: 'mpx-sm', onclick: e => pop(e.currentTarget, [[T('Libre', 'Free'), () => { ex.recipe = null; ePanel(); }, !ex.recipe], '-', [T('Portrait HD', 'HD portrait'), () => rec('Portrait HD', 'portrait')], [T('Botte cuir', 'Leather boot'), () => rec(T('Botte cuir', 'Leather boot'), 'object')], [T('Décor village', 'Village scene'), () => rec(T('Décor village', 'Village scene'), 'decor')]]) });
      const rec = (n, t) => { ex.recipe = n; ex.type = t; ex.edited = false; ex.text = E.ta.value = defText(t); ex.chips.clear(); ePanel(); };
      E.types = h('div', { class: 'mpx-types' }); E.chips = h('div', { class: 'mpx-chs' }); E.ideas = h('div', { class: 'mpx-ideas' }); E.insp = h('div', { class: 'mpx-insp' });
      E.ta = h('textarea', { class: 'mpx-ta', rows: '4', 'aria-label': T('Décrivez votre idée', 'Describe your idea'), oninput: e => { ex.text = e.target.value; ex.edited = true; } }); E.ta.value = ex.text;
      E.big = h('button', { class: 'mpx-sm', onclick: () => { ex.bigOn = !ex.bigOn; E.ta.rows = ex.bigOn ? 9 : 4; E.big.textContent = ex.bigOn ? T('Réduire', 'Collapse') : T('Agrandir', 'Expand'); sfx.tick(); } }, T('Agrandir', 'Expand'));
      E.like = h('button', { class: 'mpx-sm', onclick: () => modal(T('Imiter une de mes créations', 'Imitate one of my creations'), h('div', {}, h('p', { class: 'tk-dim' }, T('La nouvelle image reprendra le cadrage, les couleurs et la lumière de la création choisie.', 'The new image will take on the framing, colors and light of the chosen creation.')), h('div', { class: 'mpx-hg' }, ...(ex.lots.length ? ex.lots.slice(0, 4).map(l => h('button', { class: 'mpx-hr', onclick: e => { ex.insp = [img(l.type, l.si)]; e.target.closest('.tk-modal').remove(); sfx.done(); ePanel(); } }, h('img', { src: img(l.type, l.si), alt: '' }), h('div', {}, h('b', {}, l.t || nm(l.si)), h('small', {}, '#' + l.id)))) : [h('p', { class: 'tk-dim' }, T('Aucune création pour l’instant.', 'No creations yet.'))]))), { wide: true, btns: [[T('Ne rien imiter', 'Imitate nothing'), '', () => { ex.insp = []; ePanel(); }], [T('Fermer', 'Close'), 'pri']] }) });
      E.nbtn = h('button', { class: 'mpx-n', onclick: e => pop(e.currentTarget, [1, 2, 4].map(k => [T(`${k} choix`, `${k} choices`), () => { ex.n = k; eFoot(); }, ex.n === k])) });
      E.go = h('button', { class: 'mpx-create', onclick: () => gen() }); E.cancel = h('button', { class: 'mpx-sm', onclick: () => { ex.cancel = true; sfx.tick(); } }, T('Annuler', 'Cancel')); E.sub = h('p', { class: 'mpx-gs' });
      const sec = (n, t, ...r) => h('div', { class: 'mpx-sh' }, h('i', {}, n), h('b', {}, t), h('span', { class: 'tk-sp' }), ...r);
      const left = h('aside', { class: 'mpx-panel' }, h('div', { class: 'mpx-scroll' }, E.mod, E.school, sec(1, T('Quoi créer ?', 'What to create?'), E.recipe), E.types, sec(2, T('Décrivez votre idée', 'Describe your idea'), E.big), E.ta, E.chips,
        h('div', { class: 'mpx-sh sm' }, h('b', {}, '⌄ ' + T('Idées prêtes', 'Ready ideas')), h('span', { class: 'tk-sp' }), ...[['random', T('Au hasard', 'Random')], ['gal', T('Galerie', 'Gallery')]].map(([k, l]) => h('button', { class: 'mpx-sm' + (ex.idea === k ? ' on' : ''), onclick: e => { ex.idea = k; if (k === 'random') { ex.ideas = (ex.ideas + 3) % 12; eIdeas(); sfx.tick(); } else library(); const p = e.currentTarget.parentNode; [...p.querySelectorAll('.mpx-sm')].forEach(b => b.classList.toggle('on', b === e.currentTarget)); } }, l))), E.ideas, h('button', { class: 'mpx-more', onclick: library }, T('Voir d’autres idées', 'See more ideas')),
        sec(3, T('Images d’inspiration', 'Inspiration images'), E.like), E.insp), h('div', { class: 'mpx-foot' }, h('div', { class: 'mpx-fr' }, E.nbtn, E.go), E.cancel, E.sub));
      E.filters = h('div', { class: 'mpx-flt' }); E.tools = h('div', { class: 'mpx-tl' });
      E.board = h('div', { class: 'mpx-board2' }); E.bot = h('div', { class: 'mpx-bot' });
      const right = h('section', { class: 'mpx-rt' }, h('div', { class: 'mpx-rh' }, h('span', { class: 'tk-dim' }, T('Rendu :', 'Render:')), E.filters, h('span', { class: 'tk-sp' }), E.tools), E.board, E.bot);
      E.root = h('div', { class: 'mpx-expert' }, left, right); return E.root;
    };

    /* ---------- assemblage ---------- */
    const lw = lei(); expert(); topSync();
    root.append(bar(app, w, st.topRow), body); body.append(lw);
    new ResizeObserver(() => requestAnimationFrame(() => { if (st.ui === 'leisure' && st.tab === 'prism') layout(); })).observe(body);
    on('lang', () => { if (!root.isConnected) return; lei(); expert(); setUI(); });
    requestAnimationFrame(() => { syncP(); });
    return root;
  });
}
