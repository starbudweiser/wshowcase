/* Réplique interactive de mSCUMM : bibliothèque de jeux d'aventure ScummVM (liste ou grille, recherche, tri, moteurs, favoris, récents), fiche du jeu
   (reprise d'une sauvegarde, configuration, config auto, options détaillées avec rendu, son, disques), analyse d'un dossier, réglages et « À propos ».
   Les titres sont de simples noms de jeux avec des pastilles typographiques ; aucun fichier de jeu n'existe ici et rien n'est lancé. */
import { css, h, T, win, toast, icon, sfx } from './tk.js';
import { brand, wm } from './kit.js';
import { lang } from '../i18n.js';
import { on } from '../core.js';
const CSS = 'css/demos/mSCUMM.css';
const VERSION = '1.0.11';

const CATS = {
  SCUMM: ['#7DD3E8', '#092C36'], SCI: ['#8EE6AD', '#0E331C'], Revolution: ['#B8A9FF', '#20164D'],
  Grim: ['#F9CF87', '#422804'], Mohawk: ['#E2A8F8', '#381147'], Autres: ['#F79D9D', '#4A1010']
};
const ENGINES = ['SCUMM', 'SCI', 'Revolution', 'Grim', 'Mohawk'];
const catName = c => (c === 'Autres' ? T('Autres', 'Other') : c);
const SV = d => `<svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I = {
  grid: SV('<rect x="2" y="2" width="5" height="5" rx="1"/><rect x="9" y="2" width="5" height="5" rx="1"/><rect x="2" y="9" width="5" height="5" rx="1"/><rect x="9" y="9" width="5" height="5" rx="1"/>'),
  star: SV('<path d="m8 1.8 1.8 3.8 4.2.5-3.1 2.9.8 4.1L8 11.1l-3.7 2 .8-4.1L2 6.1l4.2-.5Z"/>'),
  starOn: SV('<path fill="currentColor" d="m8 1.8 1.8 3.8 4.2.5-3.1 2.9.8 4.1L8 11.1l-3.7 2 .8-4.1L2 6.1l4.2-.5Z"/>'),
  clock: SV('<circle cx="8" cy="8" r="6"/><path d="M8 4.5V8l2.4 1.6"/>'),
  search: SV('<circle cx="7" cy="7" r="4.6"/><path d="m10.5 10.5 3.3 3.3"/>'),
  x: SV('<circle cx="8" cy="8" r="6" fill="currentColor" stroke="none"/><path d="m5.8 5.8 4.4 4.4M10.2 5.8l-4.4 4.4" stroke="var(--scm-card)"/>'),
  chev: SV('<path d="m4 6 4 4 4-4"/>'),
  play: '<svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><path fill="currentColor" d="M4.5 2.6v10.8L13 8Z"/></svg>',
  hour: SV('<path d="M4 2h8M4 14h8M5 2c0 4 6 4 6 6s-6 2-6 6M11 2c0 4-6 4-6 6"/>'),
  wand: SV('<path d="m3 13 7-7M9 3l1 2 2 1-2 1-1 2-1-2-2-1 2-1ZM12.5 10.5l.5 1 1 .5-1 .5-.5 1-.5-1-1-.5 1-.5Z"/>'),
  dots: '<svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true"><g fill="currentColor"><circle cx="3.5" cy="8" r="1.3"/><circle cx="8" cy="8" r="1.3"/><circle cx="12.5" cy="8" r="1.3"/></g></svg>',
  plus: SV('<path d="M8 3v10M3 8h10"/>'),
  sliders: SV('<path d="M2 4.5h12M2 11.5h12"/><circle cx="10" cy="4.5" r="1.8" fill="var(--scm-raised)"/><circle cx="6" cy="11.5" r="1.8" fill="var(--scm-raised)"/>'),
  refresh: SV('<path d="M13 8a5 5 0 1 1-1.6-3.7M13 2.5v2.8h-2.8"/>'),
  gear: SV('<circle cx="8" cy="8" r="2.2"/><path d="M8 1.5v2M8 12.5v2M1.5 8h2M12.5 8h2M3.4 3.4l1.4 1.4M11.2 11.2l1.4 1.4M12.6 3.4l-1.4 1.4M4.8 11.2l-1.4 1.4"/>'),
  display: SV('<rect x="1.8" y="2.5" width="12.4" height="8.4" rx="1.4"/><path d="M5.5 13.5h5M8 11v2.5"/>'),
  speaker: SV('<path d="M2.4 6.2h2.2L8 3.4v9.2L4.6 9.8H2.4Z"/><path d="M10.4 5.8a3.2 3.2 0 0 1 0 4.4M12.3 4.2a5.6 5.6 0 0 1 0 7.6"/>'),
  down: SV('<circle cx="8" cy="8" r="6"/><path d="M8 4.8v5.4M5.6 8.2 8 10.6l2.4-2.4"/>'),
  check: SV('<path d="m3.5 8.5 3 3 6-7" stroke-width="2"/>')
};
const ico = k => h('span', { class: 'scm-i', html: I[k] });

/* ——— données d'exemple ——— */
const G = (id, title, eng, extra, lg, folder, min, fav, last, saves, prof, o = {}) => ({ id, title, eng, extra, plat: 'DOS', lg, folder, min, fav, last, saves, prof, ov: {}, ...o });
const sv = (slot, fr, en, d) => ({ slot, n: [fr, en], d });
const NOW = Date.now();
const makeGames = () => [
  G('monkey1', 'The Secret of Monkey Island', 'SCUMM', 'CD Talkie', 'FR', '~/Jeux/ScummVM/monkey1-fr', 860, true, 4, [sv(3, 'Île de Mêlée, le quai', 'Melee Island, the dock', 0), sv(2, 'Manoir du gouverneur', 'Governor’s mansion', 2), sv(1, 'Entrée du village', 'Village entrance', 7)], ['exact', 'Monkey Island 1 · MT-32 · 4:3']),
  G('dott', 'Day of the Tentacle', 'SCUMM', 'CD Talkie', 'FR', '~/Jeux/ScummVM/tentacle-fr', 525, true, 3, [sv(2, 'Le labo du Dr Fred', 'Dr. Fred’s lab', 1), sv(1, 'Le manoir, à l’étage', 'The mansion upstairs', 5)], ['exact', 'Day of the Tentacle · Pixels nets · 4:3', 'Day of the Tentacle · Sharp pixels · 4:3']),
  G('bs1', 'Les Chevaliers de Baphomet', 'Revolution', 'sword1', 'FR', '~/Jeux/ScummVM/baphomet-fr', 670, false, 2, [sv(2, 'Place de Paris', 'Paris square', 3), sv(1, 'Le café', 'The café', 9)], ['exact', 'Broken Sword 1 · Pixels nets · 4:3', 'Broken Sword 1 · Sharp pixels · 4:3']),
  G('grim', 'Grim Fandango', 'Grim', 'grim', 'FR', '~/Jeux/ScummVM/grim-fr', 330, true, 1, [sv(2, 'Le bureau des Départs', 'Department of Death', 4), sv(1, 'Chez Manny', 'Manny’s office', 12)], ['engine', 'Moteur GRIM · OpenGL · 4:3', 'GRIM engine · OpenGL · 4:3'], { ov: { render: 'gouache' } }),
  G('ft', 'Full Throttle', 'SCUMM', 'CD Talkie', 'FR', '~/Jeux/ScummVM/fullthrottle-fr', 195, false, 0, [sv(1, 'Le bar de Mo', 'Mo’s bar', 20)], ['exact', 'Full Throttle · Pixels nets · 4:3', 'Full Throttle · Sharp pixels · 4:3']),
  G('gk1', 'Gabriel Knight: Sins of the Fathers', 'SCI', '', 'EN', '~/Jeux/ScummVM/gk1', 125, false, 0, [sv(1, 'Librairie de Jackson Square', 'Jackson Square bookstore', 30)], ['exact', 'Gabriel Knight 1 · AdLib · 4:3'], { ov: { music: 'adlib' } }),
  G('myst', 'Myst: Masterpiece Edition', 'Mohawk', 'myst', 'FR', '~/Jeux/ScummVM/myst-me', 40, false, 0, [sv(1, 'Bibliothèque de l’île', 'Library on the island', 40)], ['fallback', 'Pixels nets · 4:3', 'Sharp pixels · 4:3'])
];
const POOL = [
  { id: 'samnmax', title: 'Sam & Max Hit the Road', eng: 'SCUMM', extra: 'CD Talkie', lg: 'EN', folder: '~/Jeux/ScummVM/samnmax', prof: ['exact', 'Sam & Max Hit the Road · Pixels nets · 4:3', 'Sam & Max Hit the Road · Sharp pixels · 4:3'] },
  { id: 'sky', title: 'Beneath a Steel Sky', eng: 'Autres', extra: 'sky', lg: 'EN', folder: '~/Jeux/ScummVM/sky', prof: ['engine', 'Moteur SKY · Pixels nets · 4:3', 'SKY engine · Sharp pixels · 4:3'] },
  { id: 'bs2', title: 'Les Chevaliers de Baphomet 2', eng: 'Revolution', extra: 'sword2', lg: 'FR', folder: '~/Jeux/ScummVM/baphomet2-fr', prof: ['exact', 'Broken Sword 2 · Pixels nets · 4:3', 'Broken Sword 2 · Sharp pixels · 4:3'] }
];
const FILTERS = ['options.gfx.sharp', 'options.gfx.bilinear', 'options.gfx.xbrz', 'options.gfx.scalefx', 'options.gfx.crt', 'options.gfx.crt_geom', 'options.gfx.cartoon'];
const L = {
  'options.gfx.sharp': ['Pixels nets', 'Sharp pixels'], 'options.gfx.bilinear': ['Bilinéaire', 'Bilinear'], 'options.gfx.xbrz': ['xBRZ HD', 'xBRZ HD'], 'options.gfx.scalefx': ['ScaleFX', 'ScaleFX'],
  'options.gfx.crt': ['CRT Lottes', 'CRT Lottes'], 'options.gfx.crt_geom': ['CRT Geom', 'CRT Geom'], 'options.gfx.cartoon': ['Cartoon', 'Cartoon']
};
const lb = k => T(...L[k]);
const MUSIC = [['auto', 'Automatique', 'Automatic'], ['mt32', 'MT-32 émulé', 'MT-32 emulated'], ['fluidsynth', 'FluidSynth', 'FluidSynth'], ['adlib', 'AdLib / OPL', 'AdLib / OPL']];
const RENDER = [['classic', 'Classique', 'Classic'], ['gouache', 'Gouache', 'Gouache'], ['hd2d', 'HD-2D', 'HD-2D'], ['gouache_hd2d', 'Gouache+', 'Gouache+']];
const SPEECH = [[0, 'Les deux', 'Both'], [1, 'Voix seules', 'Speech only'], [2, 'Sous-titres seuls', 'Subtitles only']];
const SCALERS = [['normal|1', 'Normal (1×)', 'Normal (1×)'], ['hq|2', 'HQ2x', 'HQ2x'], ['hq|3', 'HQ3x', 'HQ3x'], ['advmame|2', 'AdvMAME 2×', 'AdvMAME 2×'], ['advmame|3', 'AdvMAME 3×', 'AdvMAME 3×'],
  ['supereagle|2', 'SuperEagle', 'SuperEagle'], ['sai|2', '2×SaI', '2×SaI'], ['supersai|2', 'Super2×SaI', 'Super2×SaI'], ['tv|2', 'TV 2×', 'TV 2×'], ['dotmatrix|2', 'DotMatrix', 'DotMatrix']];
const MOUSE = [['none', 'Aucun', 'None'], ['middle', 'Clic molette', 'Middle click'], ['x1', 'Bouton précédent', 'Back button'], ['x2', 'Bouton suivant', 'Forward button']];

const monogram = t => {
  const stop = new Set(['the', 'of', 'and', 'le', 'la', 'les', 'de', 'du', 'des', 'a', 'an']);
  const words = t.split(/[^\p{L}\p{N}]+/u).filter(Boolean), sig = words.filter(w => !stop.has(w.toLowerCase())), pick = sig.length >= 2 ? sig : words;
  return (pick.length >= 2 ? pick[0][0] + pick[1][0] : t.slice(0, 2)).toUpperCase();
};
const mid = (s, n = 26) => (s.length <= n ? s : s.slice(0, Math.ceil(n * .45)) + '…' + s.slice(-Math.floor(n * .5)));
const dateTxt = d => {
  if (d === 0) return T('aujourd’hui', 'today'); if (d === 1) return T('hier', 'yesterday'); if (d === 2 && lang() === 'fr') return 'avant-hier';
  const x = new Date(NOW - d * 864e5), p = n => String(n).padStart(2, '0');
  return lang() === 'fr' ? `${p(x.getDate())}/${p(x.getMonth() + 1)}/${x.getFullYear()}` : `${x.getMonth() + 1}/${x.getDate()}/${String(x.getFullYear()).slice(2)}`;
};
const play = m => (m < 1 ? T('Nouveau', 'New') : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}`);

export function open(app) {
  css(CSS);
  return win(app, 1160, 740, w => build(app, w), 'scm-w');
}

function build(app, w) {
  const games = makeGames(), pool = POOL.slice();
  const st = { side: 'all', eng: null, q: '', sort: 'recent', view: 'list', sel: 'monkey1', running: null, scanning: false };
  const S0 = { theme: document.documentElement.dataset.theme === 'light' ? 'light' : 'dark', gfx: 'opengl', filter: 0, render: 'classic', aspect: true, full: false, music: 'mt32', speech: 0, sf: '', f5: 'middle', panel: 'x1', trans: false, autoDetect: true, autoConfig: true, dir: '~/Jeux/ScummVM', saves: '~/Documents/mSCUMM/Sauvegardes', autoUpd: true, upd: 'idle', db: 'idle', lang: 'system' };
  const root = h('div', { class: 'scm' }), tb = h('div', { class: 'scm-tb', 'data-drag': '' }), side = h('aside', { class: 'scm-side scm-panel scm-raised' }), listP = h('section', { class: 'scm-list scm-panel' }), det = h('aside', { class: 'scm-det scm-panel scm-raised' });
  const alive = () => root.isConnected, timers = new Set();
  const later = (f, ms) => { const t = setTimeout(() => { timers.delete(t); alive() && f(); }, ms); timers.add(t); };
  const say = body => toast({ icon: icon(app.id), title: 'mSCUMM', body });
  const byId = id => games.find(g => g.id === id);
  const get = (g, k) => (g.ov[k] !== undefined ? g.ov[k] : S0[k]);
  const lab = (arr, v) => { const r = arr.find(x => x[0] === v); return r ? T(r[1], r[2]) : v; };
  const prof = g => T(g.prof[1], g.prof[2] || g.prof[1]);
  const setTheme = () => { const sand = S0.theme === 'light' || (S0.theme === 'auto' && document.documentElement.dataset.theme === 'light'); root.classList.toggle('sand', sand); w.el.classList.toggle('sand', sand); };
  setTheme();
  const btn = (cls, kids, f, label) => h('button', { class: cls, 'aria-label': label || null, onclick: e => { e.stopPropagation(); sfx.click(); f(e); } }, ...[].concat(kids));
  const tag = c => h('span', { class: 'scm-tag', style: `--pf:${CATS[c][0]};--pi:${CATS[c][1]}` }, catName(c));
  const mono = (g, n) => h('span', { class: 'scm-mono s' + n, style: `--pf:${CATS[g.eng][0]};--pi:${CATS[g.eng][1]}` }, monogram(g.title));
  const engDisp = g => g.eng === 'Autres' ? g.extra.toUpperCase() : g.eng === 'SCUMM' ? 'SCUMM' + (g.extra ? ` (${g.extra})` : '') : (g.extra || g.eng).toUpperCase();
  const dispSum = g => {
    const r = get(g, 'render'), f = get(g, 'filter'), a = get(g, 'aspect');
    const m = r === 'gouache' ? T('Gouache', 'Gouache') : r === 'hd2d' ? 'HD-2D' : r === 'gouache_hd2d' ? 'Gouache+' : lb(FILTERS[f]);
    return a ? m + ' · 4:3' : m;
  };

  /* ——— fenêtres internes ——— */
  const sheet = (cls, ...kids) => { const m = h('div', { class: 'scm-scrim', onclick: e => e.target === m && m.remove() }, h('div', { class: 'scm-sheet ' + cls }, ...kids)); root.append(m); return m; };
  const sw = (on, f, label) => { const b = h('button', { class: 'scm-sw' + (on ? ' on' : ''), role: 'switch', 'aria-checked': String(!!on), 'aria-label': label || null, onclick: () => { on = !on; b.classList.toggle('on', on); b.setAttribute('aria-checked', String(on)); sfx.tick(); f(on); } }, h('i')); return b; };
  const pills = (opts, val, f) => { const box = h('div', { class: 'scm-pills' }); const fill = () => box.replaceChildren(...opts.map(([v, fr, en]) => h('button', { class: v === val ? 'on' : '', onclick: () => { val = v; sfx.tick(); f(v); fill(); } }, T(fr, en)))); fill(); return box; };
  const select = (opts, val, f, label, wd) => h('select', { class: 'scm-sel', 'aria-label': label, style: wd ? `width:${wd}px` : null, onchange: e => { sfx.tick(); f(e.target.value); } }, ...opts.map(([v, fr, en]) => h('option', { value: v, selected: String(v) === String(val) || null }, T(fr, en))));
  const confirmBox = (text, okLabel, danger, f) => { const m = sheet('dlg', h('p', {}, text), h('div', { class: 'scm-foot' }, btn('scm-b', T('Annuler', 'Cancel'), () => m.remove()), btn('scm-b ' + (danger ? 'dg' : 'pri'), okLabel, () => { m.remove(); f(); }))); };

  /* ——— lancement simulé ——— */
  const launch = (g, slot) => {
    if (st.running) return; st.sel = g.id; st.running = g.id; sfx.click(); drawAll();
    say(slot ? T(`Lancement de ${g.title}, sauvegarde ${slot} (simulation).`, `Starting ${g.title}, save ${slot} (simulation).`) : T(`Lancement de ${g.title} (simulation).`, `Starting ${g.title} (simulation).`));
    later(() => { g.min += 4; g.last = Date.now(); st.running = null; drawAll(); }, 6500);
  };

  /* ——— barre de titre ——— */
  const drawTb = () => {
    const g = st.running && byId(st.running);
    tb.replaceChildren(wm.lights(w), btn('scm-tbname', [h('span', { class: 'scm-sicon' }, 'S'), h('b', { html: brand('mSCUMM', 'var(--scm-brandM)') })], about, T('À propos de mSCUMM', 'About mSCUMM')), h('span', { class: 'scm-sp' }),
      h('span', { class: 'scm-status' + (g ? ' run' : '') }, h('i'), g ? T(`Jeu en cours : ${g.title}`, `Running: ${g.title}`) : T('ScummVM 2026.4.0 · Tous les moteurs stables', 'ScummVM 2026.4.0 · All stable engines')));
  };

  /* ——— panneau latéral ——— */
  const shown = () => {
    let l = games.filter(g => (st.side === 'all' || (st.side === 'fav' && g.fav) || (st.side === 'recent' && g.last > 0)) && (!st.eng || g.eng === st.eng));
    const q = st.q.trim().toLowerCase(); if (q) l = l.filter(g => g.title.toLowerCase().includes(q) || engDisp(g).toLowerCase().includes(q) || g.eng.toLowerCase().includes(q));
    return l.sort((a, b) => st.sort === 'alpha' ? a.title.localeCompare(b.title) : st.sort === 'engine' ? a.eng.localeCompare(b.eng) || a.title.localeCompare(b.title) : b.last - a.last);
  };
  const drawSide = () => {
    const nav = (id, k, fr, en, n) => h('button', { class: 'scm-nav' + (st.side === id ? ' on' : ''), onclick: () => { st.side = id; sfx.tick(); drawSide(); drawList(); } }, ico(k), h('span', {}, T(fr, en)), h('em', {}, String(n)));
    const pill = (c, label) => h('button', { class: 'scm-eng' + (st.eng === c ? ' on' : ''), onclick: () => { st.eng = st.eng === c ? null : c; sfx.tick(); drawSide(); drawList(); } }, label);
    side.replaceChildren(
      h('div', { class: 'scm-logo' }, h('div', {}, h('span', { class: 'sc' }, 'Scumm'), h('span', { class: 'vm' }, 'VM')), h('hr')),
      h('div', { class: 'scm-grp' }, h('small', {}, T('BIBLIOTHÈQUE', 'LIBRARY')),
        nav('all', 'grid', 'Tous les jeux', 'All games', games.length), nav('fav', 'star', 'Favoris', 'Favorites', games.filter(g => g.fav).length), nav('recent', 'clock', 'Récents', 'Recent', games.filter(g => g.last > 0).length)),
      h('div', { class: 'scm-grp' }, h('small', {}, T('MOTEURS', 'ENGINES')), h('div', { class: 'scm-engs' }, pill(null, T('Tous', 'All')), ...ENGINES.map(c => pill(c, c)))),
      h('span', { class: 'scm-sp' }),
      h('div', { class: 'scm-folder' }, h('small', {}, T('DOSSIER LOCAL', 'LOCAL FOLDER')), h('code', {}, mid(S0.dir, 28)),
        btn('scm-b' + (st.scanning ? ' off' : ''), [st.scanning ? h('span', { class: 'scm-spin' }) : ico('refresh'), T('Analyser le dossier', 'Scan folder')], () => { if (!st.scanning) autoScan(); })),
      h('div', { class: 'scm-bottom' }, btn('scm-b add', [ico('plus'), T('Ajouter un jeu…', 'Add game…')], () => scanSheet()), btn('scm-b sq', ico('sliders'), settings, T('Réglages', 'Settings'))));
  };
  const autoScan = () => {
    st.scanning = true; drawSide();
    later(() => {
      st.scanning = false;
      if (!pool.length) say(T('Dossier analysé : aucun nouveau jeu détecté.', 'Folder scanned: no new games detected.'));
      else { const n = pool.length; addPool(pool.slice()); say(T(`${n} jeu(x) détecté(s) et configuré(s) automatiquement.`, `${n} game(s) auto-detected and configured.`)); }
      drawAll();
    }, 1500);
  };
  const addPool = items => items.forEach(p => { pool.splice(pool.indexOf(p), 1); games.push({ ...p, plat: 'DOS', min: 0, fav: false, last: 0, saves: [], ov: {} }); });

  /* ——— bibliothèque ——— */
  const search = h('input', { placeholder: T('Rechercher un jeu ou un moteur…', 'Search a game or engine…'), 'aria-label': T('Rechercher un jeu ou un moteur', 'Search a game or engine'), oninput: e => { st.q = e.target.value; drawList(); } });
  const drawList = () => {
    search.placeholder = T('Rechercher un jeu ou un moteur…', 'Search a game or engine…'); search.value = st.q;
    const l = shown(), n = l.length;
    const row = g => h('div', { class: 'scm-row' + (st.sel === g.id ? ' on' : ''), tabindex: '0', onclick: () => { st.sel = g.id; sfx.tick(); drawList(); drawDet(); }, ondblclick: () => launch(g, g.saves[0] && g.saves[0].slot) },
      mono(g, 40), h('div', { class: 'scm-ti' }, h('b', { title: g.title }, g.title), h('small', {}, [g.plat, g.lg, g.saves.length === 1 ? T('1 sauv.', '1 save') : g.saves.length > 1 ? T(`${g.saves.length} sauv.`, `${g.saves.length} saves`) : ''].filter(Boolean).join(' · '))),
      h('div', { class: 'scm-rt' }, tag(g.eng), h('small', {}, play(g.min))));
    const card = g => h('div', { class: 'scm-card' + (st.sel === g.id ? ' on' : ''), tabindex: '0', onclick: () => { st.sel = g.id; sfx.tick(); drawList(); drawDet(); }, ondblclick: () => launch(g, g.saves[0] && g.saves[0].slot) },
      h('div', { class: 'scm-ch' }, mono(g, 42), h('div', { class: 'scm-ti' }, h('b', { title: g.title }, g.title), h('small', {}, g.plat + ' · ' + g.lg))), h('div', { class: 'scm-cf' }, tag(g.eng), h('small', {}, play(g.min))));
    const seg = (id, fr, en) => h('button', { class: st.view === id ? 'on' : '', onclick: () => { st.view = id; sfx.tick(); drawList(); } }, T(fr, en));
    const sortTxt = { recent: T('Tri : Récents', 'Sort: Recent'), alpha: T('Tri : A → Z', 'Sort: A → Z'), engine: T('Tri : Moteur', 'Sort: Engine') }[st.sort];
    listP.replaceChildren(
      h('div', { class: 'scm-lh' }, h('div', {}, h('b', {}, T('Bibliothèque', 'Library')), h('small', {}, n === 0 ? T('Aucun jeu détecté', 'No games detected') : n === 1 ? T('1 jeu détecté', '1 game detected') : T(`${n} jeux détectés`, `${n} games detected`))), h('div', { class: 'scm-seg' }, seg('list', 'Liste', 'List'), seg('grid', 'Grille', 'Grid'))),
      h('div', { class: 'scm-sr' }, h('label', { class: 'scm-search' }, ico('search'), search, st.q ? btn('scm-clear', ico('x'), () => { st.q = ''; drawList(); search.focus(); }, T('Effacer la recherche', 'Clear search')) : null),
        btn('scm-b sort', [sortTxt, ico('chev')], () => { st.sort = { recent: 'alpha', alpha: 'engine', engine: 'recent' }[st.sort]; drawList(); })),
      !games.length ? h('div', { class: 'scm-empty' }, h('span', { class: 'scm-sicon big' }, 'S'), h('b', {}, T('Votre bibliothèque est vide', 'Your library is empty')), h('p', {}, T('Choisissez le dossier qui contient vos jeux ScummVM pour les détecter automatiquement. Aucun fichier d’origine n’est modifié.', 'Choose the folder containing your ScummVM games to detect them automatically. Original game files are never modified.')), btn('scm-b pri big', T('Choisir un dossier de jeux…', 'Choose a games folder…'), () => scanSheet()))
        : !n ? h('div', { class: 'scm-empty' }, h('p', {}, T('Aucun jeu ne correspond à ce filtre.', 'No games match this filter.')))
        : h('div', { class: 'scm-rows' + (st.view === 'grid' ? ' grid' : '') }, ...l.map(st.view === 'grid' ? card : row)),
      h('div', { class: 'scm-lf' }, h('span', {}, T(`${n} sur ${games.length} affichés`, `${n} of ${games.length} shown`)), h('span', {}, T('ScummVM 2026.4.0 · Apple Silicon natif', 'ScummVM 2026.4.0 · Native Apple Silicon'))));
  };

  /* ——— fiche du jeu ——— */
  const menu = (anchor, items) => {
    document.querySelectorAll('.scm-menu').forEach(x => x.remove());
    const r = anchor.getBoundingClientRect(), wr = root.getBoundingClientRect(), k = wr.width / root.offsetWidth || 1;
    const m = h('div', { class: 'scm-menu', style: `left:${(r.right - wr.left) / k - 220}px;top:${(r.bottom - wr.top) / k + 4}px` }, ...items.map(it => it === '-' ? h('hr') : h('button', { class: it[2] || '', onclick: () => { m.remove(); sfx.click(); it[1](); } }, it[0])));
    root.append(m); const away = e => { if (!m.contains(e.target)) { m.remove(); document.removeEventListener('pointerdown', away, true); } }; setTimeout(() => document.addEventListener('pointerdown', away, true));
  };
  const drawDet = () => {
    const g = byId(st.sel);
    if (!g) return det.replaceChildren(h('div', { class: 'scm-empty' }, h('p', {}, T('Sélectionnez un jeu dans la bibliothèque.', 'Select a game from the library.'))));
    const run = st.running === g.id, busy = !!st.running, latest = g.saves[0];
    const kv = (k, v, m) => h('div', { class: 'scm-kv' }, h('span', {}, k), h('b', { class: m ? 'm' : '', title: v }, v));
    const badge = { exact: T('Profil optimal · Exact', 'Optimal profile · Exact'), engine: T('Profil optimal · Moteur', 'Optimal profile · Engine'), fallback: T('Profil standard', 'Standard profile') }[g.prof[0]];
    const more = btn('scm-b sq', ico('dots'), () => menu(more, [[T('Afficher dans le Finder', 'Show in Finder'), () => say(T('Le Finder n’est pas disponible dans la démo.', 'Finder is not available in the demo.'))], '-',
      [T('Retirer de la bibliothèque', 'Remove from library'), () => confirmBox(T('Retirer ce jeu de la bibliothèque ? Favori et temps de jeu seront perdus (les fichiers du jeu restent).', 'Remove this game from the library? Favorite and play time will be lost (game files stay).'), T('Retirer de la bibliothèque', 'Remove from library'), true, () => { games.splice(games.indexOf(g), 1); pool.push({ id: g.id, title: g.title, eng: g.eng, extra: g.extra, lg: g.lg, folder: g.folder, prof: g.prof }); st.sel = null; drawAll(); }), 'dg']]), T('Plus d’actions', 'More actions'));
    det.replaceChildren(h('div', { class: 'scm-dscroll' },
      h('div', { class: 'scm-dh' }, mono(g, 54), h('div', {}, h('b', {}, g.title), h('small', {}, g.plat + ' · ' + g.lg))),
      h('div', { class: 'scm-act' },
        btn('scm-b pri main' + (busy ? ' off' : ''), [run ? ico('hour') : h('span', { class: 'scm-i', html: I.play }), run ? T('Jeu en cours…', 'Running…') : latest ? T(`Reprendre · Slot ${latest.slot}`, `Resume · Slot ${latest.slot}`) : T('Lancer le jeu', 'Play game')], () => !busy && launch(g, latest && latest.slot)),
        btn('scm-b sq big' + (g.fav ? ' on' : ''), ico(g.fav ? 'starOn' : 'star'), () => { g.fav = !g.fav; drawAll(); }, g.fav ? T('Retirer des favoris', 'Remove from favorites') : T('Ajouter aux favoris', 'Add to favorites'))),
      h('div', { class: 'scm-box' }, h('small', {}, T('SAUVEGARDES LOCALES', 'LOCAL SAVES')),
        ...(g.saves.length ? g.saves.slice(0, 4).map(s => btn('scm-save' + (busy ? ' off' : ''), [h('span', {}, `Slot ${s.slot} — ${T(...s.n)}`), h('em', {}, dateTxt(s.d))], () => !busy && launch(g, s.slot))) : [h('p', { class: 'dim' }, T('Aucune sauvegarde locale pour ce jeu.', 'No local saves for this game.'))])),
      h('div', { class: 'scm-box' }, h('small', {}, T('CONFIGURATION DU JEU', 'GAME SETTINGS')),
        kv(T('Moteur', 'Engine'), engDisp(g)), kv(T('Affichage', 'Display'), dispSum(g)), kv('Audio', lab(MUSIC, get(g, 'music'))), kv(T('Dossier', 'Folder'), mid(g.folder, 24), true),
        h('p', { class: 'ok' }, `${badge} · ${prof(g)}`),
        btn('scm-b acc', [ico('wand'), T('Config auto', 'Auto-config')], () => { g.ov = { render: g.eng === 'Grim' ? 'gouache' : 'classic', filter: 0, aspect: true, music: g.eng === 'SCI' ? 'adlib' : 'mt32' }; if (g.prof[0] === 'fallback') g.prof = ['exact', g.prof[1], g.prof[2]]; say(T(`Configuration optimale appliquée à ${g.title}.`, `Optimal config applied to ${g.title}.`)); drawDet(); }),
        h('div', { class: 'scm-two' }, btn('scm-b', T('Options de ce jeu…', 'Game options…'), () => options(g)), more))));
  };

  /* ——— options d'un jeu ——— */
  const options = g => {
    const d = { gfx: get(g, 'gfx'), filter: get(g, 'filter'), scaler: get(g, 'scaler') || 'normal|1', render: get(g, 'render'), aspect: get(g, 'aspect'), full: get(g, 'full'), music: get(g, 'music'), speech: get(g, 'speech'), gui: get(g, 'gui') || 0 };
    let cds = (g.ov.cds || []).slice(); const cdBox = h('div', { class: 'scm-cds' });
    const fillCds = () => cdBox.replaceChildren(...(cds.length ? cds.map((p, i) => h('div', { class: 'scm-cd' }, h('b', {}, `CD ${i + 1}`), h('code', {}, p), btn('scm-b sq sm', '✕', () => { cds.splice(i, 1); fillCds(); }, T('Retirer ce disque', 'Remove this disc')))) : [h('p', { class: 'dim' }, T('Aucun disque additionnel configuré (les dossiers CD1…CD9 et .iso/.bin du dossier du jeu sont aussi détectés automatiquement).', 'No extra discs configured (CD1…CD9 folders and .iso/.bin files inside the game folder are also mounted automatically).'))]));
    const row = (label, ctl) => h('div', { class: 'scm-or' }, h('span', {}, label), ctl);
    const base = g.folder.split('/').pop();
    fillCds();
    const m = sheet('opt', h('div', { class: 'scm-oscroll' }, h('h4', {}, T(`Options — ${g.title}`, `Options — ${g.title}`)),
      h('div', { class: 'scm-group' },
        row(T('Rendu vidéo', 'Video renderer'), pills([['opengl', 'OpenGL', 'OpenGL'], ['surfacesdl', 'Logiciel', 'Software']], d.gfx, v => d.gfx = v)),
        row(T('Mise à l’échelle', 'Scaling'), select(FILTERS.map((k, i) => [i, ...L[k]]), d.filter, v => d.filter = +v, T('Mise à l’échelle', 'Scaling'), 180)),
        row(T('Scaler ScummVM', 'ScummVM Scaler'), select(SCALERS, d.scaler, v => d.scaler = v, T('Scaler ScummVM', 'ScummVM Scaler'), 180)),
        row(T('Rendu mSCUMM', 'mSCUMM Renderer'), pills(RENDER, d.render, v => d.render = v)),
        row(T('Correction du ratio 4:3', '4:3 aspect ratio correction'), sw(d.aspect, v => d.aspect = v, T('Correction du ratio 4:3', '4:3 aspect ratio correction'))),
        row(T('Lancer en plein écran', 'Launch in fullscreen'), sw(d.full, v => d.full = v, T('Lancer en plein écran', 'Launch in fullscreen'))),
        g.eng === 'SCUMM' ? row(T('Menus du jeu', 'In-game menus'), pills([[0, 'Modernes (mSCUMM)', 'Modern (mSCUMM)'], [1, 'Origine', 'Original']], d.gui, v => d.gui = v)) : null,
        row(T('Synthèse audio / MIDI', 'Audio / MIDI synthesis'), pills(MUSIC, d.music, v => d.music = v)),
        row(T('Voix et sous-titres', 'Speech and subtitles'), pills(SPEECH, d.speech, v => d.speech = v))),
      h('div', { class: 'scm-group cd' }, h('div', { class: 'scm-cdh' }, h('b', {}, T('Disques / Multi-CD (dossiers ou .iso / .bin)', 'Discs / Multi-CD (folders or .iso / .bin)')),
        btn('scm-b sm', T('Détecter', 'Detect'), () => { if (!cds.length) { cds = [`~/Jeux/ScummVM/${base}/CD1`, `~/Jeux/ScummVM/${base}/CD2`]; } fillCds(); }), btn('scm-b sm', T('+ Dossier', '+ Folder'), () => { cds.push(`~/Jeux/ScummVM/${base}/CD${cds.length + 1}`); fillCds(); }), btn('scm-b sm', T('+ Image disque', '+ Disc image'), () => { cds.push(`~/Jeux/ScummVM/${base}-cd${cds.length + 1}.iso`); fillCds(); })), cdBox)),
      h('div', { class: 'scm-ofoot' }, btn('scm-link', T('Valeurs par défaut', 'Reset defaults'), () => { g.ov = {}; m.remove(); drawDet(); }), h('span', { class: 'scm-sp' }),
        btn('scm-b', T('Annuler', 'Cancel'), () => m.remove()), btn('scm-b pri', T('Enregistrer', 'Save'), () => { g.ov = { ...d, cds }; m.remove(); say(T('Options enregistrées.', 'Options saved.')); drawDet(); })));
  };

  /* ——— analyse d'un dossier ——— */
  const scanSheet = () => {
    const items = [...games.map(g => ({ ...g, have: true })), ...pool.map(p => ({ ...p, have: false }))].sort((a, b) => a.have - b.have);
    const picked = new Set(pool.map(p => p.id)); const area = h('div', { class: 'scm-sarea' }), foot = h('div', { class: 'scm-foot' }), found = h('small', {});
    let busy = true, folder = S0.dir;
    const pathEl = h('code', { class: 'scm-path' });
    const draw = () => {
      pathEl.textContent = mid(folder, 40);
      if (busy) { area.replaceChildren(h('div', { class: 'scm-scan' }, h('div', { class: 'scm-logo mini' }, h('div', {}, h('span', { class: 'sc' }, 'Scumm'), h('span', { class: 'vm' }, 'VM'))), h('div', { class: 'scm-sline' }, h('span', { class: 'scm-spin' }), h('span', {}, T('Analyse du dossier en cours…', 'Scanning folder…'))))); }
      else {
        const nn = pool.length; found.textContent = (nn === 0 ? T('Aucun nouveau jeu reconnu dans ce dossier.', 'No new games detected in this folder.') : nn === 1 ? T('1 nouveau jeu reconnu', '1 new game detected') : T(`${nn} nouveaux jeux reconnus`, `${nn} new games detected`)).toUpperCase();
        area.replaceChildren(found, h('div', { class: 'scm-found' }, ...items.map(it => h('button', { class: 'scm-fr' + (it.have ? ' have' : '') + (picked.has(it.id) ? ' on' : ''), disabled: it.have || null, onclick: () => { picked.has(it.id) ? picked.delete(it.id) : picked.add(it.id); sfx.tick(); draw(); } },
          h('span', { class: 'scm-cb' }, picked.has(it.id) && !it.have ? h('span', { html: I.check }) : null), h('span', { class: 'scm-mono s34', style: `--pf:${CATS[it.eng][0]};--pi:${CATS[it.eng][1]}` }, it.title.slice(0, 2).toUpperCase()),
          h('span', { class: 'scm-ti' }, h('b', {}, it.title), h('small', {}, `${(it.extra && it.eng !== 'SCUMM' ? it.extra : it.eng).toUpperCase()} · ${it.lg} · ${prof(it)}`)),
          it.have ? h('em', { class: 'dim' }, T('Déjà présent', 'Already added')) : tag(it.eng)))));
      }
      const n = [...picked].filter(id => pool.some(p => p.id === id)).length;
      foot.replaceChildren(btn('scm-b', T('Annuler', 'Cancel'), () => m.remove()), btn('scm-b pri' + (busy || !n ? ' off' : ''), n === 1 ? T('Ajouter 1 jeu à la bibliothèque', 'Add 1 game to library') : T(`Ajouter ${n} jeux à la bibliothèque`, `Add ${n} games to library`), () => {
        if (busy || !n) return; const add = pool.filter(p => picked.has(p.id)); addPool(add); if (S0.autoConfig) say(T(`${add.length} jeu(x) détecté(s) et configuré(s) automatiquement.`, `${add.length} game(s) auto-detected and configured.`)); st.sel = add[0].id; m.remove(); drawAll();
      }));
    };
    const run = () => { busy = true; draw(); later(() => { busy = false; draw(); }, 1400); };
    const m = sheet('scan', h('div', {}, h('h4', {}, T('Analyser un dossier de jeux', 'Scan a games folder')), h('p', { class: 'dim' }, T('Détection directe par le moteur ScummVM 2026.4.0. Aucun fichier de jeu n’est déplacé ni modifié.', 'Direct detection through the embedded ScummVM 2026.4.0 engine. No game files are moved or altered.'))),
      h('div', { class: 'scm-pick' }, pathEl, btn('scm-b', T('Choisir un dossier…', 'Choose folder…'), () => { folder = folder === '~/Jeux/ScummVM' ? '~/Jeux/Aventure' : '~/Jeux/ScummVM'; run(); }), btn('scm-b', T('Réanalyser', 'Rescan'), run)), area, foot);
    run();
  };

  /* ——— réglages ——— */
  const settings = () => {
    let tab = 'general'; const body = h('div', { class: 'scm-sbody' }), tabs = h('div', { class: 'scm-tabs' });
    const sec = (title, ...rows) => h('div', { class: 'scm-sec' }, h('small', {}, title.toUpperCase()), h('div', { class: 'scm-group' }, ...rows.filter(Boolean)));
    const row = (label, hint, ctl, mono) => h('div', { class: 'scm-sr2' }, h('div', {}, h('b', {}, label), hint ? h('small', {}, hint) : null, mono ? h('code', {}, mono) : null), ctl);
    const small = (label, f) => btn('scm-b sm', label, f);
    const drawTabs = () => tabs.replaceChildren(...[['general', 'gear', 'Général', 'General'], ['display', 'display', 'Affichage', 'Display'], ['audio', 'speaker', 'Audio', 'Audio'], ['updates', 'down', 'Mises à jour', 'Updates']].map(([id, k, fr, en]) => h('button', { class: tab === id ? 'on' : '', onclick: () => { tab = id; sfx.tick(); drawTabs(); drawBody(); } }, ico(k), h('span', {}, T(fr, en)))));
    const dbTxt = () => S0.db === 'updating' ? T('Interrogation de la base distante…', 'Querying remote database…') : S0.db === 'done' ? T('Base v7 déjà à jour.', 'Database v7 is up to date.') : T('Base v7 (14/12/2026) · 64 jeux · 11 moteurs', 'Database v7 (12/14/2026) · 64 games · 11 engines');
    const updTxt = () => S0.upd === 'checking' ? T('Vérification en cours…', 'Checking…') : T(`mSCUMM ${VERSION} est à jour.`, `mSCUMM ${VERSION} is up to date.`);
    const drawBody = () => {
      const tabsMap = {
        general: () => [
          sec(T('Apparence et langue', 'Appearance and language'),
            row(T('Thème', 'Theme'), T('Sombre par défaut ou clair sable.', 'Dark by default or light sand.'), pills([['dark', 'Sombre', 'Dark'], ['light', 'Clair sable', 'Light sand'], ['auto', 'Auto', 'Auto']], S0.theme, v => { S0.theme = v; setTheme(); })),
            row(T('Langue de l’interface', 'Interface language'), T('Suit le système (FR, EN, ES, IT).', 'Follows the system (FR, EN, ES, IT).'), select([['system', 'Système', 'System'], ['fr', 'Français', 'Français'], ['en', 'English', 'English'], ['es', 'Español', 'Español'], ['it', 'Italiano', 'Italiano']], S0.lang, v => {
              S0.lang = v; if (v !== 'system') say(T('Dans la démo, la langue suit celle du Mac (Réglages système).', 'In the demo, the language follows the Mac (System Settings).'));
            }, T('Langue de l’interface', 'Interface language'), 140))),
          sec(T('Bibliothèque locale', 'Local library'),
            row(T('Dossier des jeux', 'Games folder'), null, small(T('Choisir…', 'Choose…'), () => { S0.dir = S0.dir === '~/Jeux/ScummVM' ? '~/Jeux/Aventure' : '~/Jeux/ScummVM'; drawSide(); drawBody(); }), S0.dir),
            row(T('Dossier des sauvegardes', 'Saves folder'), null, h('div', { class: 'scm-two' }, small(T('Choisir…', 'Choose…'), () => { S0.saves = S0.saves.includes('Sauvegardes') ? '~/Documents/mSCUMM/Saves-ScummVM' : '~/Documents/mSCUMM/Sauvegardes'; drawBody(); }), small(T('Ouvrir', 'Open'), () => say(T('Le Finder n’est pas disponible dans la démo.', 'Finder is not available in the demo.')))), S0.saves)),
          sec(T('Base de configurations optimales', 'Optimal configuration database'),
            row(T('Auto-détection au lancement', 'Auto-detect on launch'), T('Analyse automatiquement le dossier des jeux à l’ouverture.', 'Automatically scans your games folder when opening the app.'), sw(S0.autoDetect, v => S0.autoDetect = v, T('Auto-détection au lancement', 'Auto-detect on launch'))),
            row(T('Configuration auto des jeux détectés', 'Auto-configure detected games'), T('Applique le profil optimal (vidéo, 4:3, MIDI, voix) à chaque jeu trouvé.', 'Applies optimal settings (video, 4:3, MIDI, speech) to each detected game.'), sw(S0.autoConfig, v => S0.autoConfig = v, T('Configuration auto des jeux détectés', 'Auto-configure detected games'))),
            h('div', { class: 'scm-sr2' }, h('small', { class: 'ok' }, dbTxt()), h('div', { class: 'scm-two' }, small(T('Optimiser tous les jeux', 'Optimize all games'), () => { games.forEach(g => { g.ov = { render: g.eng === 'Grim' ? 'gouache' : 'classic', filter: 0, aspect: true, music: g.eng === 'SCI' ? 'adlib' : 'mt32' }; if (g.prof[0] === 'fallback') g.prof = ['exact', g.prof[1], g.prof[2]]; }); say(T(`Configuration optimale appliquée à ${games.length} jeu(x).`, `Optimal config applied to ${games.length} game(s).`)); drawDet(); }),
              small(T('Mettre à jour la base', 'Update database'), () => { S0.db = 'updating'; drawBody(); later(() => { S0.db = 'done'; drawBody(); }, 1100); }))))],
        display: () => [sec(T('Rendu vidéo par défaut', 'Default video rendering'),
          row(T('Rendu vidéo', 'Video renderer'), null, pills([['opengl', 'OpenGL', 'OpenGL'], ['surfacesdl', 'Logiciel', 'Software']], S0.gfx, v => { S0.gfx = v; })),
          row(T('Mise à l’échelle', 'Scaling'), null, pills([[0, 'Pixels nets', 'Sharp pixels'], [1, 'Bilinéaire', 'Bilinear'], [4, 'CRT Lottes', 'CRT Lottes']], S0.filter, v => { S0.filter = v; drawDet(); })),
          row(T('Rendu mSCUMM', 'mSCUMM Renderer'), T('Dédithering Gouache HDR et éclairage 2.5D temps réel (⌥G en jeu).', 'Gouache HDR de-dithering and real-time 2.5D relighting (⌥G in game).'), pills(RENDER, S0.render, v => { S0.render = v; drawDet(); })),
          row(T('Correction du ratio 4:3', '4:3 aspect ratio correction'), T('Rétablit les proportions des écrans 320×200.', 'Restores original 320×200 CRT proportions.'), sw(S0.aspect, v => { S0.aspect = v; drawDet(); }, T('Correction du ratio 4:3', '4:3 aspect ratio correction'))),
          row(T('Lancer en plein écran', 'Launch in fullscreen'), null, sw(S0.full, v => S0.full = v, T('Lancer en plein écran', 'Launch in fullscreen'))))],
        audio: () => [sec(T('Synthèse musicale et audio', 'Music synthesis and audio'),
          row(T('Synthèse audio / MIDI', 'Audio / MIDI synthesis'), null, pills(MUSIC, S0.music, v => { S0.music = v; drawDet(); })),
          row(T('Banque SoundFont (.sf2)', 'SoundFont bank (.sf2)'), null, small(T('Choisir…', 'Choose…'), () => { S0.sf = S0.sf ? '' : '~/Musique/SoundFonts/GeneralUser-GS.sf2'; drawBody(); }), S0.sf || T('Aucune banque sélectionnée', 'No SoundFont selected')),
          row(T('Voix et sous-titres', 'Speech and subtitles'), null, pills(SPEECH, S0.speech, v => S0.speech = v)),
          row(T('Bouton de souris pour F5', 'Mouse button for F5'), T('Ouvre le menu de sauvegarde du jeu', 'Opens the game’s save menu'), select(MOUSE, S0.f5, v => S0.f5 = v, T('Bouton de souris pour F5', 'Mouse button for F5'), 180)),
          row(T('Bouton de souris pour les réglages', 'Mouse button for settings'), T('Panneau des rendus en pleine partie, aussi avec ⌥G', 'In-game rendering panel, also with ⌥G'), select(MOUSE, S0.panel, v => S0.panel = v, T('Bouton de souris pour les réglages', 'Mouse button for settings'), 180)),
          row(T('Traduction en direct', 'Live translation'), T('Traduit en français les jeux SCUMM et Sierra en anglais, hors ligne', 'Translates English SCUMM and Sierra games into French, offline'), sw(S0.trans, v => S0.trans = v, T('Traduction en direct', 'Live translation'))))],
        updates: () => [sec(T('Mises à jour de mSCUMM', 'mSCUMM updates'),
          row(T('Installer automatiquement', 'Install automatically'), T('Vérifie chaque jour les releases signées GitHub (jamais pendant un jeu).', 'Checks daily for signed GitHub releases (never during a game).'), sw(S0.autoUpd, v => S0.autoUpd = v, T('Installer automatiquement', 'Install automatically'))),
          h('div', { class: 'scm-sr2' }, h('small', { class: 'ok' }, updTxt()), small(T('Vérifier maintenant', 'Check now'), () => { S0.upd = 'checking'; drawBody(); later(() => { S0.upd = 'idle'; drawBody(); }, 1000); }))),
          h('div', { class: 'scm-about' }, btn('scm-link', T('À propos de mSCUMM', 'About mSCUMM'), () => { m.remove(); about(); }))]
      };
      body.replaceChildren(...tabsMap[tab]());
    };
    const m = sheet('set', h('div', { class: 'scm-stb' }, h('span', { class: 'scm-sicon' }, 'S'), h('b', { html: T('Réglages — ', 'Settings — ') + brand('mSCUMM', 'var(--scm-brandM)') }), h('span', { class: 'scm-sp' }), btn('scm-b sm', T('Fermer', 'Close'), () => m.remove())), tabs, h('div', { class: 'scm-ssc' }, body));
    drawTabs(); drawBody();
  };

  /* ——— À propos ——— */
  const about = () => { const m = sheet('about', h('img', { src: icon(app.id), alt: '', class: 'scm-aic' }), h('h3', { html: brand('mSCUMM', 'var(--scm-brandM)') }), h('p', { class: 'dim' }, T(`Version ${VERSION}`, `Version ${VERSION}`)),
    h('p', {}, T('Lanceur natif et fork personnel de ScummVM 2026.4.0 pour macOS et les tablettes Android.', 'Native launcher and personal fork of ScummVM 2026.4.0 for macOS and Android tablets.')), h('p', {}, h('b', {}, 'Starbudweiser, Antigravity (Google) & Claude Code (Anthropic)')),
    h('p', {}, T('Licence GPL-3.0. © 2026 Starbudweiser. DESKTOP MAC TOOLKIT.', 'GPL-3.0 License. © 2026 Starbudweiser. DESKTOP MAC TOOLKIT.')), h('p', { class: 'dim' }, T('Fourni en l’état, sans garantie.', 'Provided as is, without warranty.')),
    h('p', { class: 'dim' }, T('Basé sur ScummVM 2026.4.0, sans affiliation avec l’équipe ScummVM.', 'Based on ScummVM 2026.4.0, not affiliated with the ScummVM team.')),
    h('a', { href: 'https://github.com/sponsors/starbudweiser', target: '_blank', rel: 'noopener' }, '♥ ' + T('Soutenir le projet', 'Support the project')), btn('scm-b', T('Fermer', 'Close'), () => m.remove())); };

  const drawAll = () => { drawTb(); drawSide(); drawList(); drawDet(); };
  on('lang', () => { if (alive()) { search.placeholder = ''; drawAll(); } });
  root.append(tb, h('div', { class: 'scm-main' }, side, listP, det));
  drawAll();
  return root;
}
