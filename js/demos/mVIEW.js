/* Réplique interactive de mVIEW : visionneuse multi-fenêtres (Flat Mat). Chaque image a sa fenêtre, avec zoom, position, rotation et vignettes ;
   mosaïque, côte à côte, zoom lié, informations, réglages et « À propos ». Les images sont générées ; rien n'est lu, écrit ni envoyé. */
import { h, css, wm, sfx, brand, toast, icon as appIcon, clamp } from './kit.js';
import { cssReady, macMenu, aboutWin } from './mLINKS.js';
import { lang } from '../i18n.js';

const ID = 'mVIEW', CSS = 'css/demos/mVIEW.css', BRAND = '#f08a52';
const L = k => (T[lang()] || T.en)[k];
const T = {
  fr: { win: 'Fenêtre', dup: 'Dupliquer dans une nouvelle fenêtre', side: 'Placer côte à côte', tile: 'Mosaïque de toutes les fenêtres', link: 'Lier zoom et position', thumbs: 'Barre de vignettes', set: 'Réglages…', about: 'À propos de mVIEW',
    prev: 'Image précédente', next: 'Image suivante', zo: 'Zoom arrière', fit: 'Ajuster', zi: 'Zoom avant', rl: 'Pivoter à gauche', rr: 'Pivoter à droite', info: 'Informations', print: 'Imprimer',
    fitp: 'Ajusté', name: 'Nom', size: 'Taille', dims: 'Dimensions', format: 'Format', profile: 'Profil', modified: 'Modifié', printed: 'Impression simulée dans la démo.', tag: "Visionneuse d'images multi-fenêtres", coll: 'Fait partie du DESKTOP MAC TOOLKIT.',
    stitle: 'Réglages', t1: 'Général', t2: 'Fichiers par défaut', t3: 'Mises à jour', bg: "Fond de l'image", auto: 'Auto', light: 'Clair', dark: 'Sombre', checker: 'Damier', quit: 'Quitter après la dernière fenêtre',
    intro: "Choisis les extensions que mVIEW doit ouvrir par double-clic, à la place d'Aperçu ou d'un autre lecteur.", use: 'Utiliser mVIEW pour la sélection', done: n => n + ' extensions s’ouvrent maintenant avec mVIEW.', prevapp: 'Aperçu',
    upd: 'Installer automatiquement les mises à jour', check: 'Rechercher une mise à jour', uptodate: 'mVIEW est à jour (version %).', hint: 'Cherche une fois par jour et installe sans intervention.' },
  en: { win: 'Window', dup: 'Duplicate in New Window', side: 'Arrange Side by Side', tile: 'Tile All Windows', link: 'Link Zoom and Position', thumbs: 'Thumbnail Bar', set: 'Settings…', about: 'About mVIEW',
    prev: 'Previous image', next: 'Next image', zo: 'Zoom Out', fit: 'Fit', zi: 'Zoom In', rl: 'Rotate Left', rr: 'Rotate Right', info: 'Info', print: 'Print',
    fitp: 'Fit', name: 'Name', size: 'Size', dims: 'Dimensions', format: 'Format', profile: 'Profile', modified: 'Modified', printed: 'Printing is simulated in this demo.', tag: 'Multi-window image viewer', coll: 'Part of the DESKTOP MAC TOOLKIT.',
    stitle: 'Settings', t1: 'General', t2: 'Default apps', t3: 'Updates', bg: 'Image background', auto: 'Auto', light: 'Light', dark: 'Dark', checker: 'Checkerboard', quit: 'Quit after the last window',
    intro: 'Pick the extensions mVIEW should open on double-click, instead of Preview or another viewer.', use: 'Use mVIEW for the selection', done: n => n + ' extensions now open with mVIEW.', prevapp: 'Preview',
    upd: 'Install updates automatically', check: 'Check for updates', uptodate: 'mVIEW is up to date (version %).', hint: 'Checks once a day and installs without asking.' }
};
const FILES = [['aube', '1,4 Mo'], ['crepuscule', '1,1 Mo'], ['dunes', '1,6 Mo'], ['lac', '1,2 Mo'], ['sommet', '1,3 Mo'], ['vallee', '1,5 Mo']];
const src = n => `assets/demos/mVIEW-${n}.webp`;
const IC = {
  prev: 'M15 5l-7 7 7 7', next: 'M9 5l7 7-7 7', zo: 'M11 4.5a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13M20 20l-4.2-4.2M8 11h6', zi: 'M11 4.5a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13M20 20l-4.2-4.2M8 11h6M11 8v6',
  fit: 'M4 9V5h4M16 5h4v4M20 15v4h-4M8 19H4v-4', rl: 'M5 11a7 7 0 1 1 2 5M5 6v5h5', rr: 'M19 11a7 7 0 1 0-2 5M19 6v5h-5', info: 'M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17M12 11v5.5M12 7.8v.2', print: 'M7 9V4h10v5M7 17H5v-6h14v6h-2M7 14h10v6H7z', more: 'M6 12h.1M12 12h.1M18 12h.1'
};
const svg = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${IC[k]}"/></svg>`;

const P = { thumbs: true, link: false, bg: 'auto', quit: true, auto: true, assoc: null };
const views = new Map();                      // fenêtres d'images : id → vue
let seq = 0;

export async function open(app) {
  await cssReady(CSS);
  const live = [...views.values()].filter(v => wm.wins.has(v.id));
  if (live.length) { wm.focus(live[live.length - 1].id); return; }
  views.clear();
  viewer(app, { i: 0, x: 190, y: 90, w: 900, h: 600 });
}

function viewer(app, o) {
  const id = 'app:' + ID + (seq ? ':' + seq : ''); seq++;
  const v = { id, app, i: o.i, zoom: o.zoom || 0, px: o.px ?? .5, py: o.py ?? .5, rot: o.rot || 0, info: false };
  views.set(id, v);
  const win = wm.open({ id, appId: app.id, title: FILES[v.i][0] + '.jpg', x: o.x, y: o.y, w: o.w, h: o.h, bare: true, minw: 380, minh: 300, cls: 'mvw-win', onclose: () => { views.delete(id); }, build: w => build(v, w) });
  return win;
}

function build(v, w) {
  const root = h('div', { class: 'mvw', tabindex: '0' });
  const title = h('span', { class: 'mvw-title' });
  const btn = (k, fn) => h('button', { type: 'button', class: 'mvw-b', title: L(k), 'aria-label': L(k), html: svg(k), onclick: e => { sfx.tick(); fn(e.currentTarget); } });
  const grp = (...k) => h('span', { class: 'mvw-grp' }, ...k);
  const more = h('button', { type: 'button', class: 'mvw-b', 'aria-label': L('win'), html: svg('more'), onclick: () => menu(v, more) });
  const bar = h('div', { class: 'mvw-bar', 'data-drag': '' }, wm.lights(w), title,
    h('span', { class: 'mvw-tools', 'data-nodrag': '' }, grp(btn('prev', () => go(v, -1)), btn('next', () => go(v, 1))),
      grp(btn('zo', () => zoom(v, .8)), btn('fit', () => { v.zoom = 0; v.px = v.py = .5; paint(v); spread(v); }), btn('zi', () => zoom(v, 1.25))),
      grp(btn('rl', () => turn(v, -1)), btn('rr', () => turn(v, 1))), grp(btn('info', () => { v.info = !v.info; paint(v); }), btn('print', () => toast({ icon: appIcon(ID), title: ID, body: L('printed') })), more)));
  const img = h('img', { alt: '', draggable: 'false' });
  const pill = h('div', { class: 'mvw-pill' }), info = h('div', { class: 'mvw-info' }), cv = h('div', { class: 'mvw-cv' }, img, pill, info);
  const strip = h('div', { class: 'mvw-strip' }, ...FILES.map(([n], i) => h('button', { type: 'button', 'aria-label': n + '.jpg', onclick: () => { sfx.tick(); v.i = i; v.zoom = 0; v.rot = 0; v.px = v.py = .5; paint(v); } }, h('img', { src: src(n), alt: '' }))));
  root.append(bar, cv, strip);
  Object.assign(v, { win: w, root, title, img, pill, infoEl: info, cv, strip });
  let drag = null;
  cv.addEventListener('pointerdown', e => { if (!v.zoom || e.target.closest('.mvw-info')) return; drag = { x: e.clientX, y: e.clientY, px: v.px, py: v.py }; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => { if (!drag) return; const r = img.getBoundingClientRect(); v.px = clamp(drag.px - (e.clientX - drag.x) / r.width, 0, 1); v.py = clamp(drag.py - (e.clientY - drag.y) / r.height, 0, 1); paint(v); spread(v); });
  cv.addEventListener('pointerup', () => { drag = null; });
  cv.addEventListener('wheel', e => { e.preventDefault(); zoom(v, Math.exp(-e.deltaY * .002)); }, { passive: false });
  cv.addEventListener('dblclick', () => { v.zoom = v.zoom ? 0 : 1; v.px = v.py = .5; paint(v); spread(v); });
  root.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') go(v, -1); else if (e.key === 'ArrowRight') go(v, 1); else if (e.key === '+' || e.key === '=') zoom(v, 1.25); else if (e.key === '-') zoom(v, .8); else if (e.key === '0') { v.zoom = 0; paint(v); spread(v); } else return;
    e.preventDefault(); e.stopPropagation();
  });
  new ResizeObserver(() => paint(v)).observe(cv);
  requestAnimationFrame(() => { paint(v); root.focus({ preventScroll: true }); });
  return root;
}
/* échelle : pixels écran par pixel image (image de 2400 × 1600) */
const IW = 2400, IH = 1600;
const fitScale = v => { const r = v.rot % 2; return Math.min(v.cv.clientWidth / (r ? IH : IW), v.cv.clientHeight / (r ? IW : IH), 1) || .1; };
function paint(v) {
  const [name, weight] = FILES[v.i], s = v.zoom || fitScale(v), dw = IW * s, dh = IH * s;
  v.img.src !== new URL(src(name), document.baseURI).href && (v.img.src = src(name));
  const turned = v.rot % 2, ox = (.5 - v.px) * (turned ? dh : dw), oy = (.5 - v.py) * (turned ? dw : dh);
  Object.assign(v.img.style, { width: dw + 'px', height: dh + 'px', transform: `translate(-50%,-50%) translate(${v.zoom ? ox : 0}px,${v.zoom ? oy : 0}px) rotate(${v.rot * 90}deg)` });
  v.cv.classList.toggle('pan', !!v.zoom); v.cv.dataset.bg = P.bg;
  v.title.textContent = name + '.jpg'; v.pill.textContent = `${name}.jpg  •  ${v.i + 1} / ${FILES.length}  •  ${v.zoom ? '' : L('fitp') + ' · '}${Math.round(s * 100)} %`;
  v.infoEl.hidden = !v.info; v.infoEl.innerHTML = '';
  if (v.info) [['name', name + '.jpg'], ['size', weight], ['dims', IW + ' × ' + IH], ['format', 'JPEG'], ['profile', 'sRGB IEC61966-2.1'], ['modified', lang() === 'fr' ? '1 déc. 2026' : 'Dec 1, 2026']].forEach(([k, val]) => v.infoEl.append(h('div', {}, h('span', {}, L(k)), h('b', {}, val))));
  v.strip.hidden = !P.thumbs; [...v.strip.children].forEach((b, i) => b.classList.toggle('on', i === v.i));
}
const go = (v, d) => { v.i = (v.i + d + FILES.length) % FILES.length; v.zoom = 0; v.rot = 0; v.px = v.py = .5; paint(v); };
const turn = (v, d) => { v.rot = (v.rot + d + 4) % 4; v.zoom = 0; paint(v); };
function zoom(v, f) { v.zoom = clamp((v.zoom || fitScale(v)) * f, .05, 8); paint(v); spread(v); }
function spread(from) {
  if (!P.link) return; const rel = from.zoom ? from.zoom / fitScale(from) : 0;
  views.forEach(v => { if (v !== from) { v.zoom = rel ? rel * fitScale(v) : 0; v.px = from.px; v.py = from.py; paint(v); } });
}
const place = (v, x, y, w, ht) => { Object.assign(v.win, { x, y, w, h: ht }); Object.assign(v.win.el.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: ht + 'px' }); };
function arrange(side) {
  const list = [...views.values()].filter(v => wm.wins.has(v.id)); if (!list.length) return;
  const n = list.length, cols = side ? (n <= 4 ? n : Math.ceil(n / 2)) : Math.ceil(Math.sqrt(n)), rows = Math.ceil(n / cols);
  const W = 1580, H = 712, X = 10, Y = 92;
  list.forEach((v, i) => place(v, X + (i % cols) * W / cols, Y + Math.floor(i / cols) * H / rows, W / cols - 4, H / rows - 4));
}
function menu(v, anchor) {
  macMenu(anchor, [
    { label: L('dup'), key: '⌘D', fn: () => { const n = views.size; viewer(v.app, { i: v.i, zoom: v.zoom, px: v.px, py: v.py, rot: v.rot, x: v.win.x + 40 * n, y: Math.min(v.win.y + 34 * n, 260), w: Math.min(v.win.w, 620), h: Math.min(v.win.h, 440) }); } },
    { label: L('side'), key: '⌃⌘S', disabled: views.size < 2, fn: () => arrange(true) },
    { label: L('tile'), key: '⌃⌘T', disabled: views.size < 2, fn: () => arrange(false) },
    { label: L('link'), key: '⌃⌘L', check: P.link, disabled: views.size < 2, fn: () => { P.link = !P.link; spread(v); } },
    { sep: 1 },
    { label: L('thumbs'), key: '⌥⌘T', check: P.thumbs, fn: () => { P.thumbs = !P.thumbs; views.forEach(paint); } },
    { sep: 1 },
    { label: L('set'), key: '⌘,', fn: () => settings(v.app) },
    { label: L('about'), fn: () => aboutWin(v.app, { brandColor: BRAND, tagline: () => L('tag'), credit: () => L('coll') }) }
  ]);
}

const EXTS = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'heic', 'tiff', 'bmp', 'ico', 'icns', 'avif', 'dng', 'cr3', 'nef', 'arw', 'pdf'];
function settings(app) {
  let tab = 0, msg = '';
  if (!P.assoc) P.assoc = Object.fromEntries(EXTS.map(e => [e, { on: e !== 'pdf', mine: false }]));
  wm.open({ id: 'app:' + ID + ':settings', appId: app.id, title: L('stitle'), w: 600, h: 500, resizable: false, cls: 'mvw-set', build: w => {
    const box = h('div', { class: 'mvw mvw-sbox' });
    const check = (label, on, fn, hint) => h('div', { class: 'mvw-row' }, h('button', { type: 'button', class: 'mvw-ck' + (on ? ' on' : ''), role: 'checkbox', 'aria-checked': String(on), onclick: () => { sfx.tick(); fn(); draw(); } }, h('i'), label), hint ? h('small', {}, hint) : null);
    const seg = (opts, cur, fn) => h('span', { class: 'mvw-seg' }, ...opts.map(([k, l]) => h('button', { type: 'button', class: k === cur ? 'on' : '', onclick: () => { sfx.tick(); fn(k); draw(); } }, l)));
    function draw() {
      box.innerHTML = '';
      box.append(h('div', { class: 'mvw-tabs' }, seg([[0, L('t1')], [1, L('t2')], [2, L('t3')]], tab, k => { tab = k; msg = ''; })));
      if (tab === 0) box.append(h('div', { class: 'mvw-row' }, h('span', {}, L('bg')), seg(['auto', 'light', 'dark', 'checker'].map(k => [k, L(k)]), P.bg, k => { P.bg = k; views.forEach(paint); })),
        check(L('thumbs'), P.thumbs, () => { P.thumbs = !P.thumbs; views.forEach(paint); }), check(L('quit'), P.quit, () => { P.quit = !P.quit; }));
      if (tab === 1) box.append(h('p', {}, L('intro')), h('div', { class: 'mvw-table' }, ...EXTS.map(e => check(h('span', { class: 'mvw-ext' }, h('code', {}, '.' + e), h('em', { class: P.assoc[e].mine ? 'mine' : '' }, P.assoc[e].mine ? 'mVIEW ✓' : L('prevapp'))), P.assoc[e].on, () => { P.assoc[e].on = !P.assoc[e].on; }))),
        h('button', { type: 'button', class: 'mvw-pri', onclick: () => { let n = 0; EXTS.forEach(e => { if (P.assoc[e].on) { P.assoc[e].mine = true; n++; } }); msg = L('done')(n); sfx.tick(); draw(); } }, L('use')), h('small', {}, msg));
      if (tab === 2) box.append(check(L('upd'), P.auto, () => { P.auto = !P.auto; }, L('hint')), h('button', { type: 'button', class: 'mvw-pri', onclick: () => { msg = L('uptodate').replace('%', app.version || '1.3.1'); sfx.tick(); draw(); } }, L('check')), h('small', {}, msg));
    }
    draw(); return box;
  } });
}
