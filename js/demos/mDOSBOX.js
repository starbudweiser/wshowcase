/* Réplique interactive de mDOSBOX : bibliothèque de jeux DOS (recherche, filtres, favoris), fiche de réglages (vidéo, audio, processeur, lecteurs),
   lancement simulé d'une fenêtre DOSBox Staging (jeu, invite C:\>, mappeur), Config Auto, éditeur .conf avec journal, captures et sauvegardes,
   ajout et scan de jeux, réglages (apparence, moteur, ROMs, mises à jour). Les jeux sont des titres DOS connus présentés en pastilles
   typographiques : aucune jaquette, aucun fichier de jeu. Rien n'est lancé pour de vrai. */
import { css, h, T } from './tk.js';
import { toast, icon, sfx, wait, reduced, wm, brand } from './kit.js';
const CSS = 'css/demos/mDOSBOX.css';

/* ——— pictogrammes ——— */
const IC = {
  terminal: '<rect x="1.5" y="2.5" width="13" height="11" rx="2.5"/><path d="M4.5 6l2.2 2-2.2 2M8.5 10.5h3"/>',
  folderSearch: '<path d="M1.5 4.5A1.5 1.5 0 0 1 3 3h2.8l1.4 1.5H13A1.5 1.5 0 0 1 14.5 6v6a1.5 1.5 0 0 1-1.5 1.5H3A1.5 1.5 0 0 1 1.5 12z"/><circle cx="9" cy="8.8" r="1.7"/><path d="M10.3 10.1l1.4 1.4"/>',
  plus: '<path d="M8 3v10M3 8h10"/>',
  sliders: '<path d="M2 5h7.5M13 5h1M2 11h1.5M7.5 11H14"/><circle cx="11.3" cy="5" r="1.6"/><circle cx="5.5" cy="11" r="1.6"/>',
  search: '<circle cx="7" cy="7" r="4.5"/><path d="M10.5 10.5L14 14"/>',
  display: '<rect x="1.5" y="2.5" width="13" height="9" rx="2"/><path d="M5.5 14h5M8 11.5V14"/>',
  speaker: '<path d="M2.5 6h2.5l3.5-3v10L5 10H2.5z"/><path d="M11 5.5a3.5 3.5 0 0 1 0 5M12.8 3.8a6 6 0 0 1 0 8.4"/>',
  cpu: '<rect x="4" y="4" width="8" height="8" rx="1.5"/><rect x="6.5" y="6.5" width="3" height="3"/><path d="M6 1.5V4M10 1.5V4M6 12v2.5M10 12v2.5M1.5 6H4M1.5 10H4M12 6h2.5M12 10h2.5"/>',
  drive: '<rect x="2" y="9" width="12" height="4.5" rx="1.5"/><path d="M3.5 9l1.5-5.5h6L12.5 9"/><circle cx="11.5" cy="11.2" r=".5"/>',
  play: '<path d="M4.5 2.5l9 5.5-9 5.5z" fill="currentColor" stroke="none"/>',
  stop: '<rect x="3.5" y="3.5" width="9" height="9" rx="1.5" fill="currentColor" stroke="none"/>',
  wand: '<path d="M2.5 13.5L10.5 5.5M10 2l.7 1.6 1.6.7-1.6.7L10 6.6l-.7-1.6L7.7 4.3l1.6-.7zM13 8.5l.5 1 1 .5-1 .5-.5 1-.5-1-1-.5 1-.5z"/>',
  dots: '<circle cx="3.5" cy="8" r="1.1" fill="currentColor"/><circle cx="8" cy="8" r="1.1" fill="currentColor"/><circle cx="12.5" cy="8" r="1.1" fill="currentColor"/>',
  folder: '<path d="M1.5 4.5A1.5 1.5 0 0 1 3 3h2.8l1.4 1.5H13A1.5 1.5 0 0 1 14.5 6v6a1.5 1.5 0 0 1-1.5 1.5H3A1.5 1.5 0 0 1 1.5 12z"/>',
  archive: '<rect x="2" y="3" width="12" height="3.5" rx="1"/><path d="M3 6.5v6a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1v-6M6.5 9h3"/>',
  disc: '<circle cx="8" cy="8" r="6"/><circle cx="8" cy="8" r="1.8"/>',
  photo: '<rect x="1.5" y="3" width="13" height="10" rx="2"/><circle cx="5.5" cy="6.5" r="1.2"/><path d="M2 12l4-3.5 3 2.5 2-1.5 3 2.5"/>',
  film: '<rect x="2" y="2.5" width="12" height="11" rx="2"/><path d="M5 2.5v11M11 2.5v11M2 6h3M2 10h3M11 6h3M11 10h3"/>',
  check: '<path d="M3.5 8.5l3 3 6-7"/>',
  gear: '<circle cx="8" cy="8" r="2"/><path d="M8 1.5v2M8 12.5v2M1.5 8h2M12.5 8h2M3.4 3.4l1.4 1.4M11.2 11.2l1.4 1.4M12.6 3.4l-1.4 1.4M4.8 11.2l-1.4 1.4"/>',
  refresh: '<path d="M13.5 8A5.5 5.5 0 1 1 11.9 4.1M13.5 2.5v3h-3"/>'
};
const ic = (n, s = 14) => h('span', { class: 'dsb-ic', 'aria-hidden': 'true', html: `<svg viewBox="0 0 16 16" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${IC[n]}</svg>` });

/* ——— options (libellés de l'appli) ——— */
const SHADERS = [['crtAuto', 'CRT Adaptatif (VGA)', 'Adaptive CRT (VGA)', 'crt-auto'], ['vgaRestore', 'Restauration VGA 24-bit', 'VGA 24-bit Restore', 'mdosbox/vga-restore'], ['gouacheHdr', 'Gouache HDR', 'Gouache HDR', 'mdosbox/gouache-hdr'],
  ['hd2dLiving', 'HD-2D Lumière Vivante', 'HD-2D Living Light', 'mdosbox/hd2d-living'], ['gouacheHd2d', 'Gouache + HD-2D', 'Gouache + HD-2D', 'mdosbox/gouache-hd2d'], ['crtEasy', 'CRT EasyMode', 'CRT EasyMode', 'crt/crt-easymode'],
  ['sharp', 'Sharp (Pixels nets)', 'Sharp (Crisp Pixels)', 'sharp'], ['none', 'Aucun shader', 'No Shader', 'none']];
const ASPECTS = [['authentic', '4:3 authentique', 'Authentic 4:3'], ['integer', 'Entier (pixel parfait)', 'Integer (Pixel Perfect)'], ['stretch', 'Remplir l’écran', 'Fill Screen']];
const CARDS = [['sb16', 'Sound Blaster 16', 'Sound Blaster 16', 'SB16'], ['sbpro2', 'Sound Blaster Pro 2', 'Sound Blaster Pro 2', 'SB Pro'], ['adlib', 'AdLib OPL2', 'AdLib OPL2', 'AdLib'], ['gus', 'Gravis UltraSound', 'Gravis UltraSound', 'GUS'], ['none', 'Haut-parleur PC seul', 'PC Speaker Only', 'PC Spk']];
const MIDIS = [['fluidsynth', 'FluidSynth (SoundFont)', 'FluidSynth (SoundFont)', 'SC-55'], ['mt32', 'Roland MT-32 / CM-32L', 'Roland MT-32 / CM-32L', 'MT-32'], ['coreaudio', 'CoreAudio macOS', 'macOS CoreAudio', 'MIDI'], ['none', 'Désactivé', 'Disabled', null]];
const FXS = [['medium', 'Réverbération moyenne', 'Medium Reverb', 'reverb = medium, chorus = normal, crossfeed = light'], ['light', 'Chœur léger · Stéréo', 'Light Chorus · Stereo'], ['vintage', 'Filtre passe-bas vintage', 'Vintage Low-Pass Filter'], ['none', 'Brut sans effet', 'Dry (No Effects)']];
const CORES = [['dynamic', 'Dynamique · ARM64', 'Dynamic · ARM64'], ['normal', 'Normal · Précis', 'Normal · Accurate'], ['auto', 'Automatique', 'Automatic']];
const ARCHS = [['pentium', 'Pentium 100 MHz', 'Pentium 100 MHz', 'pentium_mmx'], ['486dx2', '486 DX2 66 MHz', '486 DX2 66 MHz', '486'], ['386dx', '386 DX 33 MHz', '386 DX 33 MHz', '386'], ['286', '286 12 MHz', '286 12 MHz', '386']];
const CYCLES = [['max', 'Auto (max 100 %)'], ['3000', '3 000 cycles (286)'], ['6000', '6 000 cycles (386)'], ['12000', '12 000 cycles (486)'], ['20000', '20 000 cycles (486 DX2)'], ['30000', '30 000 cycles (Pentium)']];
const RAMS = [4, 8, 16, 32, 64];
const COLORS = { coral: ['#F79D9D', '#4A1010'], cyan: ['#7DD3E8', '#092C36'], peach: ['#F9CF87', '#422804'], lav: ['#B8A9FF', '#20164D'], lilac: ['#E2A8F8', '#381147'], mint: ['#8EE6AD', '#0E331C'] };
const PRESETS = [
  ['auto', 'Automatique (Pentium + SB16)', 'Automatic (Pentium + SB16)', { shader: 'crtAuto', snd: 'sb16', midi: 'fluidsynth', fx: 'medium', core: 'dynamic', arch: 'pentium', cyc: 'max', ram: 16, xms: 1, ems: 1 }],
  ['vgaSb16', 'VGA + Sound Blaster 16 (486 DX2)', 'VGA + Sound Blaster 16 (486 DX2)', { shader: 'crtAuto', snd: 'sb16', midi: 'fluidsynth', fx: 'medium', core: 'normal', arch: '486dx2', cyc: '15000', ram: 16, xms: 1, ems: 1 }],
  ['vgaMt32', 'VGA + Roland MT-32 (386 DX)', 'VGA + Roland MT-32 (386 DX)', { shader: 'crtAuto', snd: 'sbpro2', midi: 'mt32', fx: 'light', core: 'normal', arch: '386dx', cyc: '8000', ram: 8, xms: 1, ems: 1 }],
  ['adlib286', 'EGA/VGA + AdLib (286)', 'EGA/VGA + AdLib (286)', { shader: 'crtAuto', snd: 'adlib', midi: 'none', fx: 'vintage', core: 'normal', arch: '286', cyc: '3000', ram: 4, xms: 0, ems: 0 }],
  ['pentiumSc55', 'SVGA + FluidSynth SC-55 (Pentium)', 'SVGA + FluidSynth SC-55 (Pentium)', { shader: 'sharp', snd: 'sb16', midi: 'fluidsynth', fx: 'light', core: 'dynamic', arch: 'pentium', cyc: 'max', ram: 32, xms: 1, ems: 1 }]
];
const opt = (list, v) => list.find(o => o[0] === v) || list[0];
const lab = o => T(o[1], o[2] ?? o[1]);

/* ——— base de jeux (profils de Config Auto, d'après la base embarquée de l'appli) ——— */
const D = (key, title, studio, year, genre, color, exe, shader, snd, midi, fx, core, arch, cyc, ram, xms, ems, args = '') => ({ key, title, studio, year, genre, color, exe, shader, snd, midi, fx, core, arch, cyc, ram, xms, ems, args });
const DB = [
  D('doom2', 'DOOM II: Hell on Earth', 'id Software', 1994, 'FPS', 'coral', 'DOOM2.EXE', 'crtAuto', 'sb16', 'fluidsynth', 'medium', 'dynamic', 'pentium', 'max', 16, 1, 1),
  D('monkey2', 'Monkey Island 2', 'LucasArts', 1991, 'Aventure', 'cyan', 'MONKEY2.EXE', 'crtAuto', 'sbpro2', 'mt32', 'light', 'normal', '386dx', '6000', 8, 1, 1, 'r'),
  D('dune2', 'Dune II: Battle for Arrakis', 'Westwood Studios', 1992, 'Stratégie', 'peach', 'DUNE2.EXE', 'sharp', 'sbpro2', 'mt32', 'light', 'normal', '486dx2', '12000', 16, 1, 1),
  D('pop', 'Prince of Persia', 'Brøderbund', 1990, 'Plateforme', 'lav', 'PRINCE.EXE', 'crtAuto', 'adlib', 'none', 'vintage', 'normal', '286', '3000', 4, 0, 0, 'vga adlib'),
  D('uvii', 'Ultima VII: The Black Gate', 'Origin Systems', 1992, 'RPG', 'lilac', 'ULTIMA7.COM', 'crtAuto', 'sb16', 'mt32', 'medium', 'normal', '486dx2', '18000', 16, 1, 0),
  D('hospital', 'Theme Hospital', 'Bullfrog', 1997, 'Gestion', 'mint', 'HOSPITAL.EXE', 'sharp', 'sb16', 'fluidsynth', 'light', 'dynamic', 'pentium', 'max', 32, 1, 1),
  D('dott', 'Day of the Tentacle', 'LucasArts', 1993, 'Aventure', 'lilac', 'TENTACLE.EXE', 'crtAuto', 'sb16', 'fluidsynth', 'light', 'normal', '486dx2', '12000', 16, 1, 1),
  D('samnmax', 'Sam & Max Hit the Road', 'LucasArts', 1993, 'Aventure', 'cyan', 'SAMNMAX.EXE', 'crtAuto', 'sb16', 'fluidsynth', 'light', 'normal', '486dx2', '12000', 16, 1, 1),
  D('civ', 'Sid Meier’s Civilization', 'MicroProse', 1991, 'Stratégie', 'mint', 'CIV.EXE', 'crtAuto', 'sbpro2', 'mt32', 'light', 'normal', '386dx', '8000', 8, 1, 1),
  D('lemmings', 'Lemmings', 'DMA Design', 1991, 'Réflexion', 'mint', 'VGALEMMI.EXE', 'crtAuto', 'sbpro2', 'none', 'vintage', 'normal', '286', '3000', 4, 1, 1),
  D('sc2000', 'SimCity 2000', 'Maxis', 1993, 'Gestion', 'mint', 'SC2000.EXE', 'sharp', 'sb16', 'fluidsynth', 'light', 'dynamic', '486dx2', '25000', 16, 1, 1)
];
const GENRES = { Aventure: 'Adventure', 'Stratégie': 'Strategy', Plateforme: 'Platformer', Gestion: 'Management', 'Réflexion': 'Puzzle' };
const genre = g => T(g, GENRES[g] || g);
/* Dossiers que la démo peut « trouver » (ajout et scan). */
const POOL = [
  { key: 'dott', folder: '~/DOS/TENTACLE', exes: ['TENTACLE.EXE', 'SETUP.EXE'], kind: 'folder' },
  { key: 'samnmax', folder: '~/Downloads/SAMNMAX.zip', exes: ['SAMNMAX.EXE'], kind: 'zip' },
  { key: 'civ', folder: '~/DOS/CIV', exes: ['CIV.EXE', 'INSTALL.EXE'], kind: 'folder' },
  { key: 'lemmings', folder: '~/GOG Games/Lemmings', exes: ['VGALEMMI.EXE', 'LEMMINGS.EXE'], kind: 'gog' },
  { key: 'sc2000', folder: '~/DOS/SC2000', exes: ['SC2000.EXE'], kind: 'folder' }
];

const slug = g => g.exe.replace(/\.[^.]+$/, '').toLowerCase().replace(/[^a-z0-9]/g, '');
const cyclesLabel = c => (CYCLES.find(x => x[0] === c) || [0, /^\d+$/.test(c) ? c.replace(/\B(?=(\d{3})+$)/g, ' ') + ' cycles' : c])[1];
const ramLabel = g => `${g.ram} ${T('Mo', 'MB')} · ${[g.xms && 'XMS', g.ems && 'EMS'].filter(Boolean).join(' + ') || 'Conv.'}`;
const ago = ts => { const m = Math.max(0, (Date.now() - ts) / 6e4); if (m < 1) return T('à l’instant', 'just now'); if (m < 60) { const n = Math.floor(m); return T(`il y a ${n} min`, `${n}m ago`); }
  if (m < 1440) { const n = Math.floor(m / 60); return T(`il y a ${n} h`, `${n}h ago`); } const n = Math.floor(m / 1440); return T(`il y a ${n} j`, `${n}d ago`); };
const playtime = s => { const m = Math.floor(s / 60), hh = Math.floor(m / 60); return hh > 0 ? `${hh} h ${String(m % 60).padStart(2, '0')}` : `${Math.max(1, m)} ${T('min', 'min')}`; };
const bytes = n => { const u = T('o,Ko,Mo,Go', 'B,KB,MB,GB').split(','); let i = 0; while (n >= 1000 && i < 3) { n /= 1000; i++; } const s = i ? n.toFixed(1) : String(Math.round(n)); return T(s.replace('.', ','), s) + ' ' + u[i]; };
const when = ts => new Intl.DateTimeFormat(T('fr-FR', 'en-US'), { dateStyle: 'short', timeStyle: 'short' }).format(ts);
const monogram = t => { const w = t.split(/[^A-Za-z0-9]+/).filter(Boolean); return (w.length >= 2 ? w[0][0] + w[1][0] : (w[0] || 'DS').slice(0, 2)).toUpperCase(); };
let uid = 0;
const make = (e, o = {}) => ({ id: ++uid, key: e.key, title: e.title, studio: e.studio, year: e.year, genre: e.genre, color: e.color, folder: '~/DOS/' + e.exe.replace(/\.[^.]+$/, ''), exe: e.exe, args: e.args, cd: null, autoCD: null,
  shader: e.shader, aspect: 'authentic', full: false, vsync: true, snd: e.snd, midi: e.midi, fx: e.fx, vol: 85, core: e.core, arch: e.arch, cyc: e.cyc, ram: e.ram, xms: !!e.xms, ems: !!e.ems,
  fav: false, play: 0, last: null, caps: [], snaps: [], ost: [], notes: '', conf: null, ...o });

export function open(app) {
  css(CSS);
  return wm.open({ id: 'app:' + app.id, appId: app.id, title: app.id, w: 1140, h: 700, minw: 900, minh: 560, bare: true, cls: 'tkwin dsbw', build: w => build(app, w) });
}

function build(app, w) {
  const now = Date.now(), DAY = 864e5, E = k => DB.find(x => x.key === k);
  const games = [
    make(E('doom2'), { args: '-file SIGIL.WAD', fav: true, play: 760 * 60, last: now - 1 * DAY, folder: '~/DOS/DOOM2' }),
    make(E('monkey2'), { fav: true, play: 245 * 60, last: now - 3 * DAY, folder: '~/DOS/MONKEY2' }),
    make(E('dune2'), { play: 150 * 60, last: now - 40 * DAY, folder: '~/DOS/DUNE2', autoCD: 'DUNE2.iso' }),
    make(E('pop'), { play: 70 * 60, last: now - 6 * DAY, folder: '~/DOS/PRINCE' }),
    make(E('uvii'), { fav: true, play: 380 * 60, last: now - 70 * DAY, folder: '~/DOS/ULTIMA7' }),
    make(E('hospital'), { folder: '~/DOS/HOSPITAL' })
  ];
  const st = { games, sel: games[0].id, q: '', filter: 'all', mode: 'lib', banner: null, err: null, scanning: false, scanMsg: '', run: null, roms: false, sf2: 'TimGM6mb', have: new Set(['TimGM6mb']), dl: {},
    set: { theme: 'auto', round: 'round', dosFolder: '~/DOS', hide: false, source: 'bundled', ext: '', defShader: 'crtAuto', defFull: false, autoUpd: true }, stab: 'general', upd: 'idle',
    sec: null, saved: false, ocr: null, notesFlash: false, logs: {} };
  const root = h('div', { class: 'dsb' }), bar = h('div', { class: 'dsb-bar', 'data-drag': '' }), work = h('div', { class: 'dsb-work' });
  const side = h('aside', { class: 'dsb-side dsb-panel' }), main = h('section', { class: 'dsb-main' });
  const alive = () => root.isConnected;
  const pause = ms => wait(reduced() ? Math.min(ms, 40) : ms);
  const say = text => toast({ icon: icon(app.id), title: 'mDOSBOX', body: text });
  const sel = () => st.games.find(g => g.id === st.sel);
  const engineOk = () => st.set.source === 'bundled' || !!st.set.ext;
  const logs = g => st.logs[g.id] || (st.logs[g.id] = []);

  /* ——— thème et arrondis ——— */
  const applyLook = () => {
    const sand = st.set.theme === 'light' || (st.set.theme === 'auto' && document.documentElement.dataset.theme === 'light');
    root.classList.toggle('sand', sand); w.el.classList.toggle('sand', sand);
    const r = { soft: [8, 6, 7], round: [12, 9, 11], extra: [18, 13, 15] }[st.set.round];
    root.style.setProperty('--rc', r[0] + 'px'); root.style.setProperty('--rb', r[1] + 'px'); root.style.setProperty('--rr', r[2] + 'px');
  };

  /* ——— éléments d'interface ——— */
  let menuEls = [];
  const closeMenu = () => { menuEls.forEach(e => e.remove()); menuEls = []; };
  const menu = (anchor, items, align = 'left') => {
    closeMenu();
    const back = h('div', { class: 'dsb-mback', onclick: closeMenu, oncontextmenu: e => { e.preventDefault(); closeMenu(); } });
    const m = h('div', { class: 'dsb-menu', role: 'menu' }, ...items.map(it => it === '-' ? h('hr') : h('button', { role: 'menuitem', class: 'dsb-mi' + (it.danger ? ' dg' : ''), onclick: e => { e.stopPropagation(); closeMenu(); sfx.tick(); it.f(); } }, h('i', {}, it.on ? '✓' : ''), it.l)));
    root.append(back, m); menuEls = [back, m];
    const rr = root.getBoundingClientRect(), ar = anchor.getBoundingClientRect(), k = rr.width / root.offsetWidth || 1;
    let x = (align === 'right' ? ar.right - rr.left : ar.left - rr.left) / k - (align === 'right' ? m.offsetWidth : 0), y = (ar.bottom - rr.top) / k + 4;
    if (y + m.offsetHeight > root.offsetHeight - 8) y = (ar.top - rr.top) / k - m.offsetHeight - 4;
    m.style.left = Math.max(8, Math.min(x, root.offsetWidth - m.offsetWidth - 8)) + 'px'; m.style.top = Math.max(8, y) + 'px';
  };
  const btn = (label, cls, f, aria) => h('button', { class: 'dsb-btn ' + (cls || ''), 'aria-label': aria, onclick: e => { e.stopPropagation(); sfx.click(); f(e); } }, label);
  const picker = (label, items, mono) => { const b = h('button', { class: 'dsb-pick' + (mono ? ' mono' : ''), onclick: () => menu(b, items, 'right') }, h('span', {}, label), mono ? null : h('em', {}, '▾')); return b; };
  const list = (opts, cur, f, text = lab) => opts.map(o => ({ l: text(o), on: o[0] === cur, f: () => f(o[0]) }));
  const sheet = (cls, ...kids) => { const m = h('div', { class: 'dsb-scrim', onclick: e => e.target === m && m.remove() }, h('div', { class: 'dsb-sheet ' + cls, role: 'dialog' }, ...kids)); root.append(m); return m; };
  const confirm = (title, msg, ok, danger, f) => { const m = sheet('sm', h('h4', {}, title), h('p', { class: 'dsb-dim' }, msg), h('div', { class: 'dsb-foot' }, btn(T('Annuler', 'Cancel'), '', () => m.remove()), btn(ok, danger ? 'dg' : 'pri', () => { m.remove(); f(); }))); };
  const sw = (on, f) => { const b = h('button', { class: 'dsb-sw' + (on ? ' on' : ''), role: 'switch', 'aria-checked': String(!!on), onclick: () => { on = !on; b.classList.toggle('on', on); b.setAttribute('aria-checked', String(on)); sfx.tick(); f(on); } }, h('i')); return b; };
  const seg = (items, cur, f) => { const e = h('div', { class: 'dsb-seg' }); const fill = () => e.replaceChildren(...items.map(([v, l]) => h('button', { class: v === cur ? 'on' : '', onclick: () => { cur = v; sfx.tick(); f(v); fill(); } }, l))); fill(); return e; };
  const mut = (g, f) => { f(g); g.conf = null; st.err = null; paint(); };

  /* ——— barre de titre ——— */
  const status = () => {
    const g = sel();
    if (st.mode === 'conf' && g) return [T(`Profil ${g.title} · ${slug(g)}.conf`, `Profile ${g.title} · ${slug(g)}.conf`), 'ok'];
    if (st.mode === 'media' && g) return [T(`Captures & sauvegardes · ${g.title}`, `Captures & Saves · ${g.title}`), 'ok'];
    if (st.run && st.run.kind === 'game') return [T(`En cours : ${st.games.find(x => x.id === st.run.id).title}`, `Running: ${st.games.find(x => x.id === st.run.id).title}`), 'run'];
    if (!engineOk()) return [T('Moteur DOSBox Staging introuvable', 'DOSBox Staging engine not found'), 'warn'];
    return [T(`DOSBox Staging 0.83.1 · ${st.set.source === 'bundled' ? 'Embarqué (Apple Silicon)' : 'Externe'}`, `DOSBox Staging 0.83.1 · ${st.set.source === 'bundled' ? 'Bundled (Apple Silicon)' : 'External'}`), 'ok'];
  };
  const drawBar = () => {
    const [txt, kind] = status();
    bar.replaceChildren(wm.lights(w), h('b', { class: 'dsb-name', html: brand(app.id, 'var(--brandm)') }), h('span', { class: 'dsb-stat' }, h('i', { class: kind }), h('span', {}, txt)), h('span', { class: 'dsb-sp' }),
      ...(st.mode !== 'lib' ? [btn(T('← Retour à la fiche', '← Back to Game'), '', () => { st.mode = 'lib'; paint(); })] : [
        btn([ic('terminal', 13), T('Invite C:\\>', 'C:\\> Prompt')], '', () => launch(null, 'prompt')),
        btn([st.scanning ? h('i', { class: 'dsb-spin' }) : ic('folderSearch', 13), st.scanning ? T('Analyse du dossier DOS…', 'Scanning DOS folder…') : T('Scanner un dossier…', 'Scan Folder…')], st.scanning ? 'off' : '', scan),
        btn([ic('plus', 13), T('Ajouter un jeu', 'Add Game')], '', () => addSheet()),
        btn(ic('sliders', 14), 'sq', () => settings(), T('Réglages', 'Settings'))]));
  };

  /* ——— barre latérale ——— */
  const search = h('input', { placeholder: T('Rechercher un jeu…', 'Search games…'), 'aria-label': T('Rechercher un jeu', 'Search games'), oninput: e => { st.q = e.target.value; drawList(); } });
  const fits = (g, f) => f === 'all' || (f === 'fav' && g.fav) || (f === 'recent' && g.last && Date.now() - g.last < 14 * DAY) || (f === 'mt32' && g.midi === 'mt32');
  const shown = () => st.games.filter(g => fits(g, st.filter) && (!st.q.trim() || (g.title + ' ' + g.studio).toLowerCase().includes(st.q.trim().toLowerCase())));
  const pills = h('div', { class: 'dsb-pills' }), head = h('div', { class: 'dsb-lib' }), rows = h('div', { class: 'dsb-rows' }), sum = h('div', { class: 'dsb-sum' });
  const pastel = (c, cls) => h('span', { class: 'dsb-tile ' + (cls || ''), style: { background: COLORS[c][0], color: COLORS[c][1] } });
  const drawList = () => {
    const sb = side.querySelector('.dsb-sbody'); if (sb) sb.hidden = !st.games.length; const em = side.querySelector('.dsb-empty'); if (em) em.hidden = !!st.games.length;
    pills.replaceChildren(...[['all', T('Tous', 'All')], ['fav', T('Favoris', 'Favorites')], ['recent', T('Récents', 'Recent')], ['mt32', 'MT-32']].map(([f, l]) => h('button', { class: 'dsb-pill' + (st.filter === f ? ' on' : ''), onclick: () => { st.filter = f; sfx.tick(); drawList(); } }, h('span', {}, l), h('em', {}, String(st.games.filter(g => fits(g, f)).length)))));
    const l = shown(); head.replaceChildren(h('span', {}, T('BIBLIOTHÈQUE', 'LIBRARY')), h('span', {}, l.length === 1 ? T('1 jeu', '1 game') : T(`${l.length} jeux`, `${l.length} games`)));
    rows.replaceChildren(...l.map(g => { const t = pastel(g.color); t.textContent = monogram(g.title);
      return h('button', { class: 'dsb-row' + (g.id === st.sel ? ' on' : ''), title: g.title, onclick: () => { if (st.sel !== g.id) { st.sel = g.id; st.banner = null; st.err = null; st.ocr = null; sfx.tick(); paint(); } } }, t,
        h('span', { class: 'dsb-rt' }, h('b', {}, g.title), h('small', {}, `${g.year} · ${genre(g.genre)}`)), h('span', { class: 'dsb-badge' }, opt(MIDIS, g.midi)[3] || opt(CARDS, g.snd)[3])); }));
  };
  const drawSum = () => {
    const ok = engineOk(), sf = st.sf2;
    sum.replaceChildren(h('b', {}, ok ? T('Moteur prêt', 'Engine Ready') : T('Moteur manquant', 'Engine Missing')),
      h('small', {}, !ok ? T('Choisissez un binaire dans Réglages > Moteur', 'Pick a binary in Settings > Engine') : st.roms && sf ? T(`ROM MT-32 · SoundFont ${sf}`, `MT-32 ROM · SoundFont ${sf}`) : sf ? T(`SoundFont ${sf} · ROM MT-32 absente`, `SoundFont ${sf} · MT-32 ROM missing`) : T('DOSBox Staging 0.83.1 · Audio intégré', 'DOSBox Staging 0.83.1 · Built-in Audio')),
      btn(st.games.length ? T('Ouvrir le dossier DOS', 'Open DOS Folder') : T('Configurer les ROMs', 'Configure ROMs'), '', () => st.games.length ? say(T(`Dossier ${st.set.dosFolder} ouvert dans le Finder (simulation).`, `${st.set.dosFolder} opened in Finder (simulation).`)) : settings('audio')));
  };
  side.append(h('div', { class: 'dsb-sbody' }, h('div', { class: 'dsb-search' }, ic('search', 13), search), pills, head, rows),
    h('div', { class: 'dsb-empty', hidden: true }, h('b', {}, T('Bibliothèque vide', 'Empty Library')), h('p', {}, T('Vos jeux DOS et leurs profils DOSBox Staging apparaîtront ici.', 'Your DOS games and DOSBox Staging profiles will appear here.'))), sum);

  /* ——— fiche d'un jeu ——— */
  const card = (icn, color, title, sub, ...rows) => h('div', { class: 'dsb-card' }, h('div', { class: 'dsb-ch' }, h('span', { class: 'dsb-tile sm', style: { background: COLORS[color][0], color: COLORS[color][1] } }, ic(icn, 15)), h('div', {}, h('b', {}, title), h('small', {}, sub))), h('div', { class: 'dsb-kvs' }, ...rows));
  const kv = (label, val) => h('div', { class: 'dsb-kv' }, h('span', {}, label), val);
  const link = (t, f) => h('button', { class: 'dsb-lnk', onclick: f }, t);
  const mono = t => h('span', { class: 'dsb-mono', title: t }, t);
  const gameView = g => {
    const running = st.run && st.run.kind === 'game' && st.run.id === g.id, doc = g.autoCD ? `CD D:\\ (${g.autoCD})` : '';
    const hero = h('div', { class: 'dsb-hero dsb-card' }, (() => { const t = pastel(g.color, 'lg'); t.textContent = monogram(g.title); return t; })(),
      h('div', { class: 'dsb-ht' }, h('div', { class: 'dsb-h1' }, h('b', {}, g.title), h('span', { class: 'dsb-chip' }, `${genre(g.genre)} · ${g.year}`), g.play > 0 ? h('span', { class: 'dsb-chip ok' }, playtime(g.play)) : null),
        h('div', { class: 'dsb-h2' }, g.studio ? [h('span', {}, g.studio), h('span', {}, '·')] : null, h('span', { class: 'dsb-mono acc' }, g.folder), h('span', {}, '·'), h('span', {}, g.last ? T(`Dernier lancement : ${ago(g.last)}`, `Last played: ${ago(g.last)}`) : T('Jamais lancé', 'Never played')))),
      h('div', { class: 'dsb-acts' }, btn([ic(running ? 'stop' : 'play', 11), running ? T('Arrêter', 'Stop') : T('Lancer', 'Launch')], 'pri big', () => running ? stop() : launch(g, 'game')),
        btn([ic('wand', 13), T('Config Auto', 'Auto Config')], 'big', () => autoConfig(g)), btn(T('Éditer .conf', 'Edit .conf'), 'big', () => { st.mode = 'conf'; st.sec = null; paint(); }),
        (() => { const b = h('button', { class: 'dsb-btn big sq', 'aria-label': T('Plus d’actions', 'More actions'), title: T('Plus d’actions', 'More actions'), onclick: () => menu(b, [
          { l: g.fav ? T('Retirer des favoris', 'Remove from Favorites') : T('Ajouter aux favoris', 'Add to Favorites'), f: () => { g.fav = !g.fav; paint(); } },
          { l: T('Afficher le dossier dans le Finder', 'Reveal Folder in Finder'), f: () => say(T(`${g.folder} affiché dans le Finder (simulation).`, `${g.folder} revealed in Finder (simulation).`)) },
          { l: T('Dupliquer le profil', 'Duplicate Profile'), f: () => { const c = make(E(g.key) || DB[0], { ...g, id: ++uid, title: g.title + T(' (copie)', ' (copy)'), fav: false, play: 0, last: null, caps: [], snaps: [], ost: [], notes: '' }); st.games.splice(st.games.indexOf(g) + 1, 0, c); st.sel = c.id; paint(); say(T('Profil dupliqué.', 'Profile duplicated.')); } },
          '-', { l: T('Supprimer de la bibliothèque', 'Remove from Library'), danger: true, f: () => confirm(T('Supprimer de la bibliothèque ?', 'Remove from Library?'), T(`« ${g.title} » quitte la bibliothèque. Les fichiers du jeu ne sont pas touchés.`, `“${g.title}” leaves the library. The game files are not touched.`), T('Supprimer', 'Remove'), true, () => remove(g)) }], 'right') }, ic('dots', 15)); return b; })()));
    const banner = st.scanning ? h('div', { class: 'dsb-note' }, h('i', { class: 'dsb-spin' }), h('span', {}, st.scanMsg || T('Analyse du dossier DOS…', 'Scanning DOS folder…')))
      : st.err ? h('div', { class: 'dsb-note' }, h('i', { class: 'dg' }, '⚠'), h('span', {}, st.err)) : st.banner ? h('div', { class: 'dsb-note' }, h('i', { class: 'ok' }, ic('wand', 13)), h('span', {}, st.banner)) : null;
    const vol = h('span', { class: 'dsb-vv' }, `${g.vol} %`);
    const cards = h('div', { class: 'dsb-grid' },
      card('display', 'cyan', T('Vidéo & écran CRT', 'Video & CRT Display'), T('Rendu OpenGL et filtres adaptatifs', 'OpenGL rendering and adaptive filters'),
        kv(T('Shader GL', 'GL Shader'), picker(lab(opt(SHADERS, g.shader)), list(SHADERS, g.shader, v => mut(g, x => x.shader = v)))),
        kv(T('Ratio d’image', 'Aspect Ratio'), picker(lab(opt(ASPECTS, g.aspect)), list(ASPECTS, g.aspect, v => mut(g, x => x.aspect = v)))),
        kv(T('Affichage', 'Display'), link(g.full ? T('Plein écran · Retina', 'Fullscreen · Retina') : T('Fenêtre 1280 × 960 · 60 Hz', 'Window 1280 × 960 · 60 Hz'), () => mut(g, x => x.full = !x.full))),
        kv(T('Synchronisation', 'Synchronization'), link(g.vsync ? T('VSync actif · Pixels nets', 'VSync On · Sharp Pixels') : T('VSync désactivé · Basse latence', 'VSync Off · Low Latency'), () => mut(g, x => x.vsync = !x.vsync)))),
      card('speaker', 'lav', 'Audio & MIDI', T('Cartes son et synthétiseurs intégrés', 'Sound cards and built-in synthesizers'),
        kv(T('Carte son', 'Sound Card'), picker(lab(opt(CARDS, g.snd)), list(CARDS, g.snd, v => mut(g, x => x.snd = v)))),
        kv(T('Synthé MIDI', 'MIDI Synth'), picker(lab(opt(MIDIS, g.midi)), list(MIDIS, g.midi, v => mut(g, x => x.midi = v)))),
        kv(T('Effets & mixage', 'Effects & Mixing'), picker(lab(opt(FXS, g.fx)), list(FXS, g.fx, v => mut(g, x => x.fx = v)))),
        kv(T('Volume principal', 'Master Volume'), h('span', { class: 'dsb-vol' }, h('input', { type: 'range', min: 0, max: 100, step: 5, value: g.vol, 'aria-label': T('Volume principal', 'Master Volume'), oninput: e => { g.vol = +e.target.value; g.conf = null; vol.textContent = g.vol + ' %'; e.target.style.setProperty('--v', g.vol + '%'); }, style: { '--v': g.vol + '%' } }), vol))),
      card('cpu', 'peach', T('Processeur & mémoire', 'Processor & Memory'), T('Cadence CPU et mémoire étendue', 'CPU speed and extended memory'),
        kv(T('Cœur d’émulation', 'Emulation Core'), picker(lab(opt(CORES, g.core)), list(CORES, g.core, v => mut(g, x => x.core = v)))),
        kv(T('Architecture', 'Architecture'), picker(lab(opt(ARCHS, g.arch)), list(ARCHS, g.arch, v => mut(g, x => x.arch = v)))),
        kv(T('Cycles CPU', 'CPU Cycles'), picker(cyclesLabel(g.cyc), CYCLES.map(c => ({ l: c[1], on: c[0] === g.cyc, f: () => mut(g, x => x.cyc = c[0]) })))),
        kv(T('Mémoire RAM', 'RAM Memory'), picker(ramLabel(g), RAMS.map(r => ({ l: `${r} ${T('Mo', 'MB')}`, on: r === g.ram, f: () => mut(g, x => x.ram = r) }))))),
      card('drive', 'mint', T('Lecteurs & lancement', 'Drives & Launch'), T('Montages autoexec et exécutable', 'Autoexec mounts and executable'),
        kv(T('Lecteur C:\\', 'Drive C:\\'), mono(g.folder)),
        kv(T('Lecteur D:\\ (CD)', 'Drive D:\\ (CD)'), (() => { const b = h('button', { class: 'dsb-lnk mono', onclick: () => menu(b, [{ l: T('Aucun disque', 'No disc'), on: !g.cd, f: () => mut(g, x => x.cd = null) }, ...[g.autoCD || slug(g).toUpperCase() + '.iso', slug(g).toUpperCase() + '_CD1.cue'].map(n => ({ l: n, on: g.cd === n, f: () => mut(g, x => x.cd = n) }))], 'right') }, g.cd || T('Aucun disque', 'No disc')); return b; })()),
        kv(T('Exécutable', 'Executable'), mono(g.exe || 'C:\\>')), kv(T('Arguments', 'Arguments'), mono(g.args || T('Aucun', 'None')))));
    const foot = h('div', { class: 'dsb-footer dsb-card' }, h('div', { class: 'dsb-fl' }, h('span', { class: 'dsb-dot' }), doc ? [h('span', { class: 'dim' }, T('Docteur DOS :', 'DOS Doctor:')), h('b', { class: 'acc' }, doc)] : [h('span', { class: 'dim' }, T('Manette :', 'Controller:')), h('b', {}, T('Détection SDL2 active', 'SDL2 detection active'))],
      h('span', { class: 'dim sp2' }, T('Captures :', 'Captures:')), h('b', {}, T(`${g.caps.filter(c => c.kind === 'image').length} écrans · ${g.caps.filter(c => c.kind === 'video').length} vidéos`, `${g.caps.filter(c => c.kind === 'image').length} screenshots · ${g.caps.filter(c => c.kind === 'video').length} videos`))),
      h('div', { class: 'dsb-fr' }, btn(T('Mapper clavier', 'Key Mapper'), 'sm', () => launch(g, 'mapper')), btn(T('Captures & saves', 'Captures & Saves'), 'sm', () => { st.mode = 'media'; st.ocr = null; paint(); }), btn(T('Journal', 'Log'), 'sm', () => { st.mode = 'conf'; st.sec = null; paint(); })));
    return [hero, banner, cards, foot];
  };

  /* ——— premier lancement (bibliothèque vide) ——— */
  const welcome = () => {
    const tile = (n, c, t, s) => h('button', { class: 'dsb-itile dsb-card', onclick: () => addSheet() }, h('span', { class: 'dsb-tile', style: { background: COLORS[c][0], color: COLORS[c][1] } }, ic(n, 16)), h('b', {}, t), h('small', {}, s));
    return [h('div', { class: 'dsb-welcome' }, h('span', { class: 'dsb-wic' }, ic('terminal', 36)), h('b', { class: 'dsb-wt', html: brand(app.id, 'var(--brandm)') }),
      h('p', {}, T('Ajoutez un dossier de jeu, une archive .ZIP ou une image disque .ISO pour créer un profil DOSBox Staging prêt à lancer avec CRT adaptatif et MIDI.', 'Add a game folder, a .ZIP archive or an .ISO disc image to create a ready-to-play DOSBox Staging profile with adaptive CRT and MIDI.')),
      h('div', { class: 'dsb-wrow' }, btn(T('+ Ajouter un premier jeu', '+ Add Your First Game'), 'pri big', () => addSheet()), btn(T('Scanner un dossier…', 'Scan Folder…'), 'big', scan), btn(T('Ouvrir l’invite C:\\>', 'Open C:\\> Prompt'), 'big', () => launch(null, 'prompt'))),
      h('small', { class: 'dsb-qi' }, T('IMPORTER EN UN CLIC', 'ONE-CLICK IMPORT')),
      h('div', { class: 'dsb-wrow' }, tile('folder', 'cyan', T('Dossier DOS', 'DOS Folder'), T('Monté sur C:\\', 'Mounted on C:\\')), tile('archive', 'peach', T('Archive .ZIP', '.ZIP Archive'), T('Extraction auto', 'Auto extract')),
        tile('disc', 'lav', T('CD .ISO / .CUE', 'CD .ISO / .CUE'), T('Monté sur D:\\', 'Mounted on D:\\')), tile('play', 'mint', T('Dossier GOG', 'GOG Folder'), T('Import .conf auto', 'Auto .conf import'))))];
  };

  /* ——— Config Auto ——— */
  const autoConfig = g => {
    const e = E(g.key);
    if (!e) { st.banner = T('Jeu non identifié dans la base : réglages équilibrés appliqués', 'Game not found in database: balanced defaults applied'); Object.assign(g, PRESETS[0][3]); g.conf = null; paint(); return; }
    let fb = false, midi = e.midi; if (midi === 'mt32' && !st.roms) { fb = true; }
    Object.assign(g, { shader: e.shader, aspect: 'authentic', snd: e.snd, midi, fx: e.fx, core: e.core, arch: e.arch, cyc: e.cyc, ram: e.ram, xms: !!e.xms, ems: !!e.ems, conf: null });
    if (e.args && !g.args) g.args = e.args;
    st.banner = T(`Config Auto : ${e.title} (${e.year})`, `Auto Config: ${e.title} (${e.year})`) + (fb ? ' · ' + T('ROM MT-32 absente : FluidSynth utilisé à la place', 'MT-32 ROM missing: FluidSynth used instead') : '');
    st.err = null; sfx.tick(); paint();
  };
  const remove = g => { const i = st.games.indexOf(g); st.games.splice(i, 1); if (st.run && st.run.id === g.id) stop(); if (st.sel === g.id) st.sel = (st.games[i] || st.games[i - 1] || {}).id ?? null; st.mode = 'lib'; st.banner = null; paint(); };

  /* ——— lancement simulé : fenêtre DOSBox Staging ——— */
  let dosEl = null;
  const closeDos = () => { if (dosEl) { dosEl.remove(); dosEl = null; } };
  const stop = () => {
    const r = st.run; if (!r) return; st.run = null; closeDos();
    const g = st.games.find(x => x.id === r.id);
    if (g && r.kind === 'game') { const s = Math.round((Date.now() - r.t0) / 1000); g.play += s; g.last = Date.now(); logs(g).push(T(`Session terminée · ${s} s`, `Session ended · ${s} s`), 'DOSBOX: Exit (code 0)'); say(T(`${g.title} fermé.`, `${g.title} closed.`)); }
    root.classList.remove('hid'); paint();
  };
  const launch = async (g, kind) => {
    if (st.run) { dosEl && dosEl.focus(); return; }
    if (!engineOk()) { st.err = T('Le binaire DOSBox Staging est introuvable. Vérifiez Réglages > Moteur.', 'DOSBox Staging binary not found. Check Settings > Engine.'); if (!g) { say(st.err); } paint(); return; }
    st.err = null; const run = st.run = { id: g ? g.id : 0, kind, t0: Date.now() };
    if (g) { const L = logs(g); L.push(T(`Lancement : DOSBox Staging 0.83.1 · ${slug(g)}.conf${kind === 'mapper' ? ' -startmapper' : ''}`, `Launching: DOSBox Staging 0.83.1 · ${slug(g)}.conf${kind === 'mapper' ? ' -startmapper' : ''}`), 'DOSBOX: DOSBox Staging version 0.83.1 (macOS arm64)', `MIXER: Master volume ${g.vol} %`,
      g.midi === 'fluidsynth' ? `FLUIDSYNTH: Loaded SoundFont ${st.sf2}.sf2` : g.midi === 'mt32' ? (st.roms ? 'MT32: Loaded Roland MT-32 ROMs' : 'MT32: ROMs not found, falling back to FluidSynth') : `MIDI: ${opt(MIDIS, g.midi)[1]}`,
      `MOUNT: Drive C is mounted as local directory ${g.folder}/`, `SBLASTER: ${opt(CARDS, g.snd)[1]} on port 220, IRQ 7, DMA 1`); }
    if (st.set.hide && kind === 'game') root.classList.add('hid');
    sfx.click(); say(kind === 'prompt' ? T('DOSBox Staging lancé sur l’invite C:\\>.', 'DOSBox Staging started at the C:\\> prompt.') : kind === 'mapper' ? T('Mappeur clavier lancé.', 'Key mapper started.') : T(`${g.title} lancé dans DOSBox Staging.`, `${g.title} launched in DOSBox Staging.`)); paint();
    openDos(kind, g, run);
  };
  const openDos = async (kind, g, run) => {
    const lines = [], scr = h('div', { class: 'dsb-text' }), live = () => alive() && st.run === run && dosEl;
    const fx = kind !== 'game' ? 'crt' : { sharp: '', none: '', crtAuto: 'crt', crtEasy: 'crt', vgaRestore: 'crt soft', gouacheHdr: 'warm', hd2dLiving: 'warm', gouacheHd2d: 'warm' }[g.shader] || '';
    const cap = (kindc) => { if (!g) return; const n = g.caps.filter(c => c.kind === kindc).length + 1, vid = kindc === 'video'; g.caps.push({ kind: kindc, name: `${slug(g)}_${String(n).padStart(3, '0')}.${vid ? 'mp4' : 'png'}`, ts: Date.now(), size: vid ? 4.2e6 + n * 6e5 : 5.4e5 + n * 4e4 }); logs(g).push(vid ? 'CAPTURE: Started video capture' : 'CAPTURE: Captured screenshot'); say(vid ? T('Vidéo enregistrée.', 'Video saved.') : T('Capture d’écran enregistrée.', 'Screenshot saved.')); };
    const wav = () => { if (!g) return; const n = g.ost.length + 1; g.ost.push({ name: `${slug(g)}_music_${String(n).padStart(3, '0')}.wav`, ts: Date.now(), size: 1.1e7 + n * 2e6 }); logs(g).push('CAPTURE: Started audio capture (WAV)'); say(T('Musique enregistrée en WAV.', 'Music recorded to WAV.')); };
    const title = kind === 'prompt' ? 'C:\\' : g.exe.replace(/\.[^.]+$/, '');
    const keys = kind === 'game' ? h('div', { class: 'dsb-keys' }, ...[[T('Capture', 'Screenshot'), 'Ctrl+F5', () => cap('image')], [T('Vidéo', 'Video'), 'Ctrl+Alt+F5', () => cap('video')], [T('Audio WAV', 'Audio WAV'), 'Ctrl+F6', wav]].map(([l, k, f]) => h('button', { class: 'dsb-key', onclick: () => { sfx.tick(); f(); } }, h('b', {}, k), l))) : null;
    const crt = h('div', { class: 'dsb-crt ' + fx + (g && g.aspect === 'stretch' ? ' wide' : '') }, scr);
    const el = dosEl = h('div', { class: 'dsb-dos' + (g && g.full && kind === 'game' ? ' full' : ''), tabindex: '-1', role: 'dialog', 'aria-label': 'DOSBox Staging' },
      h('div', { class: 'dsb-dtb' }, h('button', { class: 'dsb-x', 'aria-label': T('Fermer DOSBox', 'Close DOSBox'), onclick: stop }), h('span', {}, `DOSBox Staging 0.83.1, Program: ${title}${kind === 'prompt' ? '' : ', Cpu speed: ' + (g.cyc === 'max' ? 'max 100% cycles' : g.cyc + ' cycles')}`)), crt, keys);
    root.append(el);
    const render = () => { scr.replaceChildren(...lines.map(l => h('div', {}, l || ' ')), ...(kind === 'prompt' ? [h('div', {}, prompt.text() , h('span', { class: 'dsb-cur' }))] : [])); crt.scrollTop = crt.scrollHeight; };
    const prompt = { buf: '', cwd: '', text() { return `C:\\${this.cwd}>${this.buf}`; } };
    const type = async arr => { for (const l of arr) { lines.push(l); render(); await pause(240); if (!live()) return false; } return true; };
    el.addEventListener('keydown', e => {
      if (kind === 'game' && (e.key === 'F5' || e.key === 'F6') && e.ctrlKey) { e.preventDefault(); e.key === 'F6' ? wav() : cap(e.altKey ? 'video' : 'image'); return; }
      if (kind !== 'prompt') return; e.preventDefault();
      if (e.key === 'Backspace') prompt.buf = prompt.buf.slice(0, -1);
      else if (e.key === 'Enter') { const raw = prompt.buf.trim(), c = raw.toLowerCase().split(/\s+/); lines.push(prompt.text()); prompt.buf = '';
        if (c[0] === 'dir') lines.push(' Volume in drive C is DOS', ' Directory of C:\\' + prompt.cwd, '', ...(prompt.cwd ? ['TXT  README   1 204  01-01-1995'] : st.games.map(x => x.folder.split('/').pop().toUpperCase().padEnd(14) + '<DIR>')), '');
        else if (c[0] === 'ver') lines.push('DOSBox Staging version 0.83.1', '');
        else if (c[0] === 'cls') lines.length = 0;
        else if (c[0] === 'help') lines.push('DIR  CD  VER  CLS  MOUNT  EXIT', '');
        else if (c[0] === 'cd') { const t = (c[1] || '').toUpperCase(); if (!t || t === '\\') prompt.cwd = ''; else if (st.games.some(x => x.folder.split('/').pop().toUpperCase() === t)) prompt.cwd = t; else lines.push('Invalid directory.'); }
        else if (c[0] === 'exit') { stop(); return; } else if (raw) lines.push('Illegal command: ' + raw + '.');
      } else if (e.key.length === 1 && !e.metaKey && !e.ctrlKey) prompt.buf += e.key.toUpperCase();
      render();
    });
    el.addEventListener('click', () => el.focus());
    setTimeout(() => el.focus({ preventScroll: true }), 0);
    if (kind === 'prompt') { lines.push('Welcome to DOSBox Staging v0.83.1', 'For a short introduction for new users type: INTRO', 'For supported shell commands type: HELP', '', 'Z:\\>MOUNT C ' + st.set.dosFolder, 'Drive C is mounted as local directory ' + st.set.dosFolder + '/', '', 'Z:\\>C:'); render(); }
    else if (kind === 'mapper') { const names = ['Esc', 'F1', 'F2', 'F3', 'F4', '1', '2', '3', '4', '5', 'Q', 'W', 'E', 'R', 'T', 'A', 'S', 'D', 'F', 'G', 'Ctrl', 'Alt', 'Space', '←', '→'], info = h('div', { class: 'dsb-minfo' }, T('Choisissez une touche à relier.', 'Pick a key to bind.'));
      crt.replaceChildren(h('div', { class: 'dsb-map' }, h('div', { class: 'dsb-mgrid' }, ...names.map(n => { const b = h('button', { class: 'dsb-mkey', onclick: () => { crt.querySelectorAll('.dsb-mkey.on').forEach(x => x.classList.remove('on')); b.classList.add('on'); info.textContent = `key_${n.toLowerCase()} → ${T('Événement', 'Event')} : ${T('Touche du jeu', 'Game key')} ${n}`; } }, n); return b; })), info,
        h('div', { class: 'dsb-mbar' }, ...[[T('Ajouter', 'Add'), () => { info.textContent = T('Appuyez sur une touche du clavier…', 'Press a keyboard key…'); }], [T('Supprimer', 'Del'), () => { info.textContent = T('Liaison supprimée.', 'Binding removed.'); }], [T('Enregistrer', 'Save'), () => { logs(g).push('MAPPER: Saved ' + slug(g) + '.map'); say(T('Raccourcis enregistrés.', 'Key bindings saved.')); }], [T('Quitter', 'Exit'), stop]].map(([l, f]) => h('button', { class: 'dsb-mbtn', onclick: f }, l)))));
    } else {
      const ok = await type(['DOSBox Staging 0.83.1', `MOUNT C ${g.folder}`, `Drive C is mounted as local directory ${g.folder}/`, ...(g.cd || g.autoCD ? [`IMGMOUNT D ${g.cd || g.autoCD} -t iso`] : []), 'C:', `${g.exe}${g.args ? ' ' + g.args : ''}`]); if (!ok) return;
      await pause(500); if (!live()) return;
      crt.replaceChildren(h('div', { class: 'dsb-splash' }, h('b', { style: { color: COLORS[g.color][0] } }, g.title.toUpperCase()), h('span', {}, `${g.studio} · ${g.year}`), h('small', {}, T('Appuyez sur une touche pour commencer', 'Press any key to start'))));
    }
  };

  /* ——— éditeur .conf et journal ——— */
  const kvl = (k, v) => (k.length >= 18 ? k + ' = ' : k.padEnd(18) + '= ') + v;
  const confOf = g => {
    if (g.conf != null) return g.conf;
    const P = '~/Library/Application Support/mDOSBOX', sf = st.sf2 ? `${P}/SoundFonts/${st.sf2}.sf2` : null, cd = g.cd || g.autoCD;
    const fx = { medium: ['medium', 'normal', 'light'], light: ['small', 'light', 'light'], vintage: ['tiny', 'off', 'off'], none: ['off', 'off', 'off'] }[g.fx];
    const midi = g.midi === 'fluidsynth' ? (sf ? 'fluidsynth' : 'coreaudio') : g.midi;
    const o = [`# Généré par mDOSBOX pour ${g.title}`, '', '[sdl]', kvl('output', 'opengl'), kvl('fullscreen', g.full), kvl('window_size', '1280x960'), kvl('vsync', g.vsync ? 'on' : 'off'), '', '[mouse]', kvl('mouse_capture', 'onclick'), kvl('mouse_middle_release', 'on'), '',
      '[dosbox]', kvl('machine', 'svga_s3'), kvl('memsize', g.ram), '', '[capture]', kvl('capture_dir', `${P}/Captures/${slug(g)}`), '', '[dos]', kvl('xms', !!g.xms), kvl('ems', !!g.ems), kvl('umb', true), '', '[render]', kvl('shader', opt(SHADERS, g.shader)[3]),
      ...(g.aspect === 'stretch' ? [kvl('aspect', false), kvl('integer_scaling', 'off'), kvl('viewport', 'stretch')] : [kvl('aspect', true), kvl('integer_scaling', g.aspect === 'integer' ? 'auto' : 'off'), kvl('viewport', 'fit')]), '',
      '[cpu]', kvl('core', g.core), kvl('cputype', opt(ARCHS, g.arch)[3]), kvl('cpu_cycles', g.cyc), kvl('cpu_cycles_protected', 'auto'), '', '[mixer]', kvl('rate', 48000), kvl('reverb', fx[0]), kvl('chorus', fx[1]), kvl('crossfeed', fx[2]), '', '[midi]', kvl('mididevice', midi), '',
      ...(sf ? ['[fluidsynth]', kvl('soundfont', sf), ''] : []), '[mt32]', kvl('model', 'auto'), kvl('romdir', `${P}/ROMs`), '', '[sblaster]', ...({ sb16: [kvl('sbtype', 'sb16'), kvl('oplmode', 'auto')], sbpro2: [kvl('sbtype', 'sbpro2'), kvl('oplmode', 'opl3')], adlib: [kvl('sbtype', 'none'), kvl('oplmode', 'opl2')], gus: [kvl('sbtype', 'sb16'), kvl('oplmode', 'auto')], none: [kvl('sbtype', 'none'), kvl('oplmode', 'none')] }[g.snd]), '',
      '[gus]', kvl('gus', g.snd === 'gus'), '', '[joystick]', kvl('joysticktype', 'auto'), kvl('timed', true), '', '[autoexec]', ...(g.vol !== 100 ? [`mixer master ${g.vol}:${g.vol} /noshow`] : []), `mount c "${g.folder}"`, ...(cd ? [`imgmount d "${g.folder}/${cd}" -t iso`] : []), 'c:', `${g.exe}${g.args ? ' ' + g.args : ''}`, 'if errorlevel 1 pause', 'exit', ''];
    return o.join('\n');
  };
  const sectionsOf = text => { const out = []; text.split('\n').forEach((l, i) => { const t = l.trim(); if (/^\[.+\]$/.test(t)) out.push({ name: t, start: i, n: 0 }); else if (t && !t.startsWith('#') && out.length) out[out.length - 1].n++; }); return out; };
  const confView = g => {
    let text = confOf(g);
    const ta = h('textarea', { class: 'dsb-ta', spellcheck: 'false', 'aria-label': T('Fichier .conf', '.conf file'), oninput: e => { text = e.target.value; fill(); } }); ta.value = text;
    const secs = h('div', { class: 'dsb-secs' }), flash = h('span', { class: 'dsb-saved' }, T('Enregistré', 'Saved')); flash.hidden = !st.saved;
    const fill = () => secs.replaceChildren(...sectionsOf(text).map(s => h('button', { class: 'dsb-sec' + (st.sec === s.name ? ' on' : ''), onclick: () => { st.sec = s.name; fill(); const lh = parseFloat(getComputedStyle(ta).lineHeight) || 18; ta.scrollTop = Math.max(0, s.start * lh - 6); const pos = text.split('\n').slice(0, s.start).join('\n').length + (s.start ? 1 : 0); ta.focus({ preventScroll: true }); ta.setSelectionRange(pos, pos + s.name.length); } }, h('span', {}, s.name), h('em', {}, String(s.n)))));
    fill();
    const L = logs(g), log = h('div', { class: 'dsb-log' }), drawLog = () => { log.replaceChildren(...(L.length ? L.map(l => { const u = l.toUpperCase(); return h('div', { class: /ERROR|ERR:|FAIL/.test(u) ? 'dg' : /MOUNT|FLUIDSYNTH|MT32/.test(u) ? 'ok' : /DOSBOX|LANCEMENT|LAUNCHING/.test(u) ? 'tx' : '' }, l); }) : [h('div', {}, T('Aucune sortie enregistrée pour ce jeu. Lancez le jeu pour voir le journal en direct.', 'No output recorded for this game yet. Launch the game to view live logs.'))])); };
    drawLog();
    const cp = h('button', { class: 'dsb-btn sm', disabled: !L.length || null, onclick: () => { sfx.click(); say(T('Journal copié.', 'Log copied.')); } }, T('Copier', 'Copy')), cl = h('button', { class: 'dsb-btn sm', disabled: !L.length || null, onclick: () => { sfx.click(); L.length = 0; confView.refresh(); } }, T('Effacer', 'Clear'));
    confView.refresh = () => { drawLog(); cp.disabled = cl.disabled = !L.length; };
    return h('div', { class: 'dsb-conf' }, h('div', { class: 'dsb-card dsb-cside' }, h('small', { class: 'dsb-cap' }, T('SECTIONS .CONF', '.CONF SECTIONS')), secs),
      h('div', { class: 'dsb-ccol' }, h('div', { class: 'dsb-editor' }, h('div', { class: 'dsb-etop' }, h('span', { class: 'dsb-mono acc' }, `~/Library/Application Support/mDOSBOX/Profiles/${slug(g)}.conf`), h('span', { class: 'dsb-sp' }), flash,
        btn(T('Réinitialiser', 'Reset'), 'sm', () => { g.conf = null; st.saved = false; paint(); }), btn(T('Enregistrer', 'Save'), 'pri sm', () => { g.conf = text; st.saved = true; flash.hidden = false; setTimeout(() => { st.saved = false; flash.hidden = true; }, 2000); })), ta),
        h('div', { class: 'dsb-card dsb-logc' }, h('div', { class: 'dsb-lh' }, h('b', {}, T('Journal DOSBox Staging', 'DOSBox Staging Log')), h('span', { class: 'dsb-sp' }), cp, cl), log)));
  };

  /* ——— captures et sauvegardes ——— */
  const mediaView = g => {
    const imgs = g.caps.filter(c => c.kind === 'image').length, vids = g.caps.length - imgs;
    const shots = g.caps.length ? h('div', { class: 'dsb-shots' }, ...g.caps.map(c => { const t = pastel(g.color, 'shot'); t.textContent = monogram(g.title);
      return h('div', { class: 'dsb-shot dsb-card' }, h('div', { class: 'dsb-thumb' }, t, h('span', { class: 'dsb-ext' }, c.name.split('.').pop().toUpperCase()), ic(c.kind === 'video' ? 'film' : 'photo', 18)),
        h('div', { class: 'dsb-sf' }, h('div', {}, h('b', {}, c.name), h('small', {}, `${when(c.ts)} · ${bytes(c.size)}`)), c.kind === 'image' ? btn('OCR', 'sm', () => ocr(g, c)) : null, btn(c.kind === 'video' ? T('Lire', 'Play') : T('Ouvrir', 'Open'), 'sm', () => say(T(`${c.name} ouvert dans Aperçu (simulation).`, `${c.name} opened in Preview (simulation).`))))); }))
      : h('div', { class: 'dsb-card dsb-nil' }, ic('photo', 24), h('span', {}, T('Aucune capture enregistrée pour ce jeu.', 'No captures recorded for this game yet.')));
    const ocrBox = st.ocr ? h('div', { class: 'dsb-card dsb-ocr' }, h('div', { class: 'dsb-lh' }, h('b', { class: 'acc' }, T('Texte extrait (Vision OCR)', 'Extracted Text (Vision OCR)')), h('span', { class: 'dsb-sp' }), st.ocr.text ? btn(T('Copier', 'Copy'), 'sm', () => say(T('Texte copié.', 'Text copied.'))) : null, btn('✕', 'sm sq', () => { st.ocr = null; paint(); })),
      st.ocr.text ? h('pre', {}, st.ocr.text) : h('i', { class: 'dsb-spin' })) : null;
    const notes = h('textarea', { class: 'dsb-notes', placeholder: T('Notes, codes, indices ou plans pour ce jeu…', 'Notes, codes, clues or maps for this game…'), 'aria-label': T('Carnet d’Enquête', 'Investigation Notebook'), oninput: e => { g.notes = e.target.value; } }); notes.value = g.notes;
    const nf = h('span', { class: 'dsb-saved' }, T('Enregistré', 'Saved')); nf.hidden = true;
    const snaps = h('div', { class: 'dsb-list' });
    const fillSnaps = () => snaps.replaceChildren(...(g.snaps.length ? g.snaps.map(s => h('div', { class: 'dsb-srow' }, h('div', {}, h('b', {}, s.name), h('small', {}, `${when(s.ts)} · ${bytes(s.size)}`)), h('span', { class: 'dsb-two' },
      btn(T('Restaurer', 'Restore'), 'sm', () => confirm(T('Restaurer cet instantané ?', 'Restore this snapshot?'), T('Les fichiers de l’instantané remplaceront ceux du dossier du jeu.', 'Files from the snapshot will overwrite files in the game folder.'), T('Restaurer', 'Restore'), true, () => say(T(`Instantané restauré dans ${g.folder}.`, `Snapshot restored to ${g.folder}.`)))),
      btn(T('Supprimer', 'Delete'), 'sm dg', () => { g.snaps = g.snaps.filter(x => x !== s); fillSnaps(); })))) : [h('p', { class: 'dsb-nil2' }, T('Aucun instantané créé pour ce jeu.', 'No snapshots created for this game yet.'))]));
    fillSnaps();
    const ost = g.ost.length ? g.ost.map(o => h('div', { class: 'dsb-srow' }, h('b', {}, o.name), h('span', { class: 'dsb-two' }, h('small', {}, bytes(o.size)), btn(T('Lire', 'Play'), 'sm', () => say(T(`${o.name} lu (simulation).`, `${o.name} playing (simulation).`)))))) : [h('p', { class: 'dsb-nil2' }, T('Aucun enregistrement audio pour ce jeu.', 'No audio recordings for this game.'))];
    return h('div', { class: 'dsb-media' }, h('div', { class: 'dsb-card dsb-mh' }, h('b', {}, T('Captures d’écran et vidéos', 'Screenshots & Videos')), h('small', {}, T('Raccourcis en jeu : Ctrl+F5 (capture) · Ctrl+Alt+F5 (vidéo)', 'In-game shortcuts: Ctrl+F5 (screenshot) · Ctrl+Alt+F5 (video)')), h('span', { class: 'dsb-sp' }),
      h('span', { class: 'dsb-chip ok' }, T(`${imgs} écrans · ${vids} vidéos`, `${imgs} screenshots · ${vids} videos`)), btn(T('Ouvrir dans le Finder', 'Reveal in Finder'), 'sm', () => say(T('Dossier des captures ouvert dans le Finder (simulation).', 'Captures folder opened in Finder (simulation).')))),
      shots, ocrBox, h('div', { class: 'dsb-two2' },
        h('div', { class: 'dsb-card dsb-pad' }, h('div', { class: 'dsb-lh' }, h('div', {}, h('b', {}, T('Instantanés des sauvegardes', 'Save Snapshots')), h('small', {}, T('Archives .ZIP du dossier de jeu', '.ZIP archives of the game folder'))), h('span', { class: 'dsb-sp' }),
          btn(T('+ Instantané de sauvegarde', '+ Save Snapshot'), 'pri sm', () => { g.snaps.unshift({ name: `${slug(g)}_${new Date().toISOString().slice(0, 16).replace(/[-:T]/g, '')}.zip`, ts: Date.now(), size: 1.4e6 + g.snaps.length * 2e5 }); fillSnaps(); say(T('Instantané créé.', 'Snapshot created.')); })), snaps),
        h('div', { class: 'dsb-col2' }, h('div', { class: 'dsb-card dsb-pad dsb-nb' }, h('div', { class: 'dsb-lh' }, h('b', {}, T('Carnet d’Enquête', 'Investigation Notebook')), h('span', { class: 'dsb-sp' }), nf, btn(T('Enregistrer', 'Save'), 'sm', () => { nf.hidden = false; setTimeout(() => nf.hidden = true, 2000); })), notes),
          h('div', { class: 'dsb-card dsb-pad' }, h('div', {}, h('b', {}, T('Enregistrements audio OST (.WAV)', 'OST Audio Recordings (.WAV)')), h('small', {}, T('En jeu : Ctrl+F6 pour enregistrer la musique en WAV', 'In-game: Ctrl+F6 to record music to WAV'))), h('div', { class: 'dsb-list' }, ...ost)))));
  };
  const ocr = async (g, c) => { st.ocr = { text: '' }; paint(); await pause(900); if (!alive() || !st.ocr) return; st.ocr.text = [g.title.toUpperCase(), '', T('NOUVELLE PARTIE', 'NEW GAME'), T('CHARGER', 'LOAD GAME'), T('OPTIONS', 'OPTIONS'), T('QUITTER', 'QUIT')].join('\n'); paint(); };

  /* ——— ajout d'un jeu ——— */
  const addSheet = () => {
    const f = { src: null, title: '', studio: '', exe: '', preset: 'auto', genre: '', year: '', cd: '', color: 'cyan', note: null, db: null };
    const free = () => POOL.filter(p => !st.games.some(g => g.key === p.key));
    const body = h('div', { class: 'dsb-add' }), m = sheet('add', body);
    const detect = () => !f.src ? T('Les exécutables .EXE, .COM et .BAT sont détectés automatiquement.', '.EXE, .COM and .BAT executables are detected automatically.') : f.src.exes.length ? T(`${f.src.exes.length} exécutable(s) détecté(s) : ${f.src.exes.join(', ')}`, `${f.src.exes.length} executable(s) found: ${f.src.exes.join(', ')}`) : T('Aucun exécutable trouvé dans ce dossier (vous pourrez lancer l’invite DOS).', 'No executable found in this folder (you can still open the DOS prompt).');
    const field = (l, el) => h('label', { class: 'dsb-field' }, h('small', {}, l), el);
    const input = (key, ph) => h('input', { class: 'dsb-in', placeholder: ph, value: f[key], 'aria-label': ph, oninput: e => { f[key] = e.target.value; upd(); } });
    let go; const upd = () => { go.disabled = !f.src || !f.title.trim(); go.classList.toggle('off', go.disabled); };
    const pickSrc = a => menu(a, free().length ? free().map(p => ({ l: p.folder, f: () => { f.src = p; f.title = p.folder.split('/').pop().replace(/\.zip$/i, '').replace(/^./, c => c.toUpperCase()).replace(/(?<=.)./g, c => c.toLowerCase()); f.exe = p.exes[0]; f.note = null; f.db = null; draw(); } })) : [{ l: T('Aucun nouveau dossier dans la démo', 'No new folder in the demo'), f: () => {} }], 'right');
    const auto = () => { const e = E(f.src ? f.src.key : '');
      if (e) { f.db = e; f.title = e.title; f.studio = e.studio; f.genre = e.genre; f.year = String(e.year); f.color = e.color; f.exe = f.src.exes.includes(e.exe) ? e.exe : f.exe; f.note = T(`Config Auto : ${e.title} (${e.year})`, `Auto Config: ${e.title} (${e.year})`); } else f.note = T('Jeu non identifié dans la base : réglages équilibrés appliqués', 'Game not found in database: balanced defaults applied'); sfx.tick(); draw(); };
    const draw = () => {
      let a, ab; const dropBtn = btn(T('Choisir…', 'Choose…'), '', () => pickSrc(dropBtn));
      go = btn(T('Ajouter à la bibliothèque', 'Add to Library'), 'pri big', () => {
        const e = f.db, pr = PRESETS.find(p => p[0] === f.preset)[3];
        const g = make(e || { key: '', title: f.title, studio: f.studio, year: +f.year || 1994, genre: f.genre || 'DOS', color: f.color, exe: f.exe || '', args: '', ...pr }, { title: f.title.trim(), studio: f.studio, year: +f.year || (e ? e.year : 1994), genre: f.genre || (e ? e.genre : 'DOS'), color: f.color, folder: f.src.folder.replace(/\.zip$/i, ''), exe: f.exe, cd: f.cd || null });
        if (!e) Object.assign(g, pr); st.games.push(g); st.sel = g.id; st.filter = 'all'; st.q = ''; search.value = ''; st.banner = null; m.remove(); paint(); say(T(`« ${g.title} » ajouté à la bibliothèque.`, `“${g.title}” added to the library.`)); });
      body.replaceChildren(h('div', {}, h('h3', {}, T('Ajouter un jeu DOS', 'Add a DOS Game')), h('p', { class: 'dsb-dim' }, T('Choisissez un dossier ou une archive. Aucun fichier d’origine n’est modifié.', 'Choose a folder or archive. Original files are never modified.'))),
        h('div', { class: 'dsb-drop' }, pastel('cyan', 'md'), h('div', {}, h('b', {}, f.src ? f.src.folder : T('Sélectionnez un dossier DOS, une archive .ZIP ou un dossier GOG', 'Select a DOS folder, .ZIP archive or GOG folder')), h('small', {}, detect())),
          btn([ic('wand', 13), T('Config Auto', 'Auto Config')], f.src ? '' : 'off', () => f.src && auto()), dropBtn),
        f.note ? h('div', { class: 'dsb-note' }, h('i', { class: 'ok' }, ic('check', 13)), h('span', {}, f.note)) : null,
        h('div', { class: 'dsb-form' },
          field(T('Nom du jeu', 'Game Title'), input('title', T('Ex. Monkey Island 2', 'e.g. Monkey Island 2'))),
          field(T('Éditeur / Studio', 'Publisher / Studio'), input('studio', T('Ex. LucasArts', 'e.g. LucasArts'))),
          field(T('Exécutable de lancement', 'Launch Executable'), (a = h('button', { class: 'dsb-pick wide', onclick: () => menu(a, [{ l: T('Invite C:\\> (aucun exécutable)', 'C:\\> Prompt (no executable)'), on: !f.exe, f: () => { f.exe = ''; draw(); } }, ...(f.src ? f.src.exes : []).map(x => ({ l: x, on: f.exe === x, f: () => { f.exe = x; draw(); } }))]) }, h('span', {}, f.exe || T('Invite C:\\> (aucun exécutable)', 'C:\\> Prompt (no executable)')), h('em', {}, '▾')))),
          field(T('Préréglage matériel', 'Hardware Preset'), (ab = h('button', { class: 'dsb-pick wide', onclick: () => menu(ab, PRESETS.map(p => ({ l: lab(p), on: f.preset === p[0], f: () => { f.preset = p[0]; f.db = null; draw(); } }))) }, h('span', {}, lab(PRESETS.find(p => p[0] === f.preset))), h('em', {}, '▾')))),
          h('div', { class: 'dsb-two3' }, field(T('Genre', 'Genre'), input('genre', 'FPS')), field(T('Année', 'Year'), input('year', '1994'))),
          field(T('Image CD-ROM D:\\ (facultatif)', 'CD-ROM Image D:\\ (optional)'), (() => { const b = h('button', { class: 'dsb-pick wide', onclick: () => menu(b, [{ l: T('Aucun fichier .ISO ou .CUE', 'No .ISO or .CUE file'), on: !f.cd, f: () => { f.cd = ''; draw(); } }, ...['GAME_CD1.iso', 'GAME_CD2.cue'].map(n => ({ l: n, on: f.cd === n, f: () => { f.cd = n; draw(); } }))]) }, h('span', {}, f.cd || T('Aucun fichier .ISO ou .CUE', 'No .ISO or .CUE file')), h('em', {}, '▾')); return b; })()),
          h('div', { class: 'dsb-field' }, h('small', {}, T('Couleur de la tuile', 'Tile Color')), h('div', { class: 'dsb-colors' }, ...Object.keys(COLORS).map(c => h('button', { class: 'dsb-col' + (f.color === c ? ' on' : ''), 'aria-label': c, 'aria-pressed': String(f.color === c), style: { background: COLORS[c][0], color: COLORS[c][1] }, onclick: () => { f.color = c; sfx.tick(); draw(); } }, f.color === c ? ic('check', 14) : null))))),
        h('div', { class: 'dsb-foot sp' }, h('small', { class: 'dsb-dim' }, T('Un fichier .conf isolé est créé pour ce jeu.', 'An isolated .conf file is created for this game.')), h('span', { class: 'dsb-two' }, btn(T('Annuler', 'Cancel'), 'big', () => m.remove()), go)));
      upd();
    };
    draw();
  };

  /* ——— scan d'un dossier ——— */
  const scan = async () => {
    if (st.scanning) return; st.scanning = true; st.banner = null; st.err = null; st.scanMsg = T('Analyse du dossier DOS…', 'Scanning DOS folder…'); paint();
    const found = POOL.filter(p => !st.games.some(g => g.key === p.key)).slice(0, 3);
    for (const p of [{ exes: ['README.TXT'] }, ...found]) { st.scanMsg = T(`Analyse : ${(p.folder || '~/DOS/DOCS').split('/').pop()}…`, `Scanning: ${(p.folder || '~/DOS/DOCS').split('/').pop()}…`); drawBar(); drawMain(); await pause(650); if (!alive()) return; }
    found.forEach(p => { const e = E(p.key), g = make(e, { folder: p.folder.replace(/\.zip$/i, '') }); st.games.push(g); st.sel = g.id; });
    st.scanning = false; st.banner = found.length ? T(`${found.length} jeu(x) détecté(s) et auto-configuré(s)`, `${found.length} game(s) detected and auto-configured`) : T('Aucun nouveau jeu MS-DOS détecté dans ce dossier', 'No new MS-DOS games found in this folder');
    if (found.length) say(T(`${found.length} jeux ajoutés à la bibliothèque.`, `${found.length} games added to the library.`)); paint();
  };

  /* ——— réglages ——— */
  const settings = (tab) => {
    if (tab) st.stab = tab;
    const body = h('div', { class: 'dsb-sbodyset' }), tabs = h('div', { class: 'dsb-tabs' }), m = sheet('set', tabs, body);
    const grp = (title, ...rows) => h('div', {}, h('small', { class: 'dsb-cap' }, title), h('div', { class: 'dsb-group' }, ...rows));
    const row = (t, sub, ctl) => h('div', { class: 'dsb-srow2' }, h('div', {}, h('b', {}, t), sub ? h('small', {}, sub) : null), ctl);
    const paintTabs = () => tabs.replaceChildren(...[['general', 'gear', T('Général', 'General')], ['engine', 'cpu', T('Moteur', 'Engine')], ['audio', 'speaker', T('Audio & ROMs', 'Audio & ROMs')], ['updates', 'refresh', T('Mises à jour', 'Updates')]].map(([id, i, l]) =>
      h('button', { class: 'dsb-tab' + (st.stab === id ? ' on' : ''), onclick: () => { st.stab = id; sfx.tick(); paintSet(); } }, ic(i, 17), h('span', {}, l))), h('button', { class: 'dsb-btn sm sq dsb-xs', 'aria-label': T('Fermer', 'Close'), onclick: () => m.remove() }, '✕'));
    const pickFrom = (label, items, f, mono) => { const b = h('button', { class: 'dsb-pick' + (mono ? ' mono' : ''), onclick: () => menu(b, items.map(i => ({ l: i[1], on: i[0] === label[0], f: () => f(i[0]) })), 'right') }, h('span', {}, label[1]), mono ? null : h('em', {}, '▾')); return b; };
    const tabs_ = {
      general: () => [grp(T('Apparence', 'Appearance'), row(T('Thème', 'Theme'), null, seg([['light', T('Clair', 'Light')], ['dark', T('Sombre', 'Dark')], ['auto', 'Auto']], st.set.theme, v => { st.set.theme = v; applyLook(); })),
        row(T('Arrondis des cartes', 'Card Roundness'), null, seg([['soft', T('Doux', 'Soft')], ['round', T('Rond', 'Round')], ['extra', T('Très rond', 'Extra Round')]], st.set.round, v => { st.set.round = v; applyLook(); }))),
        grp(T('Bibliothèque', 'Library'), row(T('Dossier DOS par défaut', 'Default DOS Folder'), st.set.dosFolder, btn(T('Choisir…', 'Choose…'), 'sm', e => menu(e.currentTarget, ['~/DOS', '~/Games/DOS', '~/Documents/Jeux DOS'].map(p => ({ l: p, on: st.set.dosFolder === p, f: () => { st.set.dosFolder = p; paintSet(); } })), 'right'))),
          row(T('Masquer mDOSBOX pendant le jeu', 'Hide mDOSBOX while playing'), T('Réaffiche la fenêtre dès la fermeture de DOSBox', 'Shows the window again when DOSBox exits'), sw(st.set.hide, v => st.set.hide = v)))],
      engine: () => [grp(T('Moteur DOSBox Staging', 'DOSBox Staging Engine'), row(T('Source du binaire', 'Binary Source'), null, seg([['bundled', T('Embarqué', 'Bundled')], ['external', T('Externe', 'External')]], st.set.source, v => { st.set.source = v; paint(); paintSet(); })),
        row(T('Version embarquée', 'Bundled Version'), '0.83.1', h('span', { class: 'dsb-chip ok' }, T('Vérifié', 'Verified'))),
        row(T('Binaire externe (optionnel)', 'External Binary (optional)'), st.set.ext || T('Aucun binaire sélectionné', 'No binary selected'), btn(T('Choisir…', 'Choose…'), 'sm', e => menu(e.currentTarget, ['/opt/homebrew/bin/dosbox'].map(p => ({ l: p, on: st.set.ext === p, f: () => { st.set.ext = p; paint(); paintSet(); } })), 'right')))),
        grp(T('Valeurs par défaut des nouveaux jeux', 'Defaults for New Games'), row(T('Shader GL par défaut', 'Default GL Shader'), null, pickFrom([st.set.defShader, lab(opt(SHADERS, st.set.defShader))], SHADERS.map(s => [s[0], lab(s)]), v => { st.set.defShader = v; paintSet(); })),
          row(T('Démarrer en plein écran', 'Start in Fullscreen'), null, sw(st.set.defFull, v => st.set.defFull = v)))],
      audio: () => [grp(T('ROMs Roland MT-32 / CM-32L', 'Roland MT-32 / CM-32L ROMs'), row(T('ROMs Roland MT-32 / CM-32L', 'Roland MT-32 / CM-32L ROMs'), null, h('span', { class: 'dsb-chip ' + (st.roms ? 'ok' : 'wn') }, st.roms ? T('Installées (2 fichiers)', 'Installed (2 files)') : T('Absentes', 'Missing'))),
        row(T('Importer des fichiers ROM', 'Import ROM Files'), T('Copie locale sans modifier vos originaux', 'Copied locally without altering original files'), btn(T('Importer…', 'Import…'), 'sm', () => { st.roms = true; drawSum(); paintSet(); say(T('ROMs MT-32 importées (simulation).', 'MT-32 ROMs imported (simulation).')); }))),
        grp(T('SoundFonts FluidSynth (.SF2)', 'FluidSynth SoundFonts (.SF2)'), row(T('SoundFont par défaut', 'Default SoundFont'), null, pickFrom([st.sf2, st.sf2 || T('Aucun SoundFont (.SF2)', 'No SoundFont (.SF2)')], [...st.have].map(x => [x, x]), v => { st.sf2 = v; drawSum(); paintSet(); })),
          row(T('Ajouter un SoundFont .SF2', 'Add a .SF2 SoundFont'), null, btn(T('Importer .SF2…', 'Import .SF2…'), 'sm', () => { st.have.add('CustomBank'); paintSet(); say(T('SoundFont ajouté (simulation).', 'SoundFont added (simulation).')); }))),
        grp(T('Banques audio MIDI (.SF2)', 'MIDI Audio Banks (.SF2)'), ...[['TimGM6mb', 'Banque General MIDI légère incluse d’office', 'Lightweight General MIDI bank bundled by default'], ['GeneralUser GS', 'Banque Roland SC-55 / GS haute fidélité', 'High-fidelity Roland SC-55 / GS bank'], ['FluidR3 GM', 'Banque symphonique General MIDI complète', 'Full symphonic General MIDI bank']].map(([id, fr, en]) =>
          row(id, T(fr, en), st.sf2 === id ? h('span', { class: 'dsb-chip ac' }, T('Actif', 'Active')) : st.dl[id] != null ? h('span', { class: 'dsb-chip' }, `${st.dl[id]} %`) : st.have.has(id) ? btn(T('Utiliser', 'Use'), 'sm', () => { st.sf2 = id; drawSum(); paintSet(); }) : btn(T('Télécharger', 'Download'), 'sm', async () => { st.dl[id] = 0; paintSet(); for (let p = 0; p < 100; p += 20) { await pause(260); st.dl[id] = p; if (!alive() || !m.isConnected) return; paintSet(); } delete st.dl[id]; st.have.add(id); paintSet(); }))))],
      updates: () => [grp(T('Mises à jour de mDOSBOX', 'mDOSBOX Updates'), row(T('Installer automatiquement', 'Install automatically'), T('Recherche quotidienne via GitHub Releases (jamais en jeu)', 'Daily check via GitHub Releases (never while playing)'), sw(st.set.autoUpd, v => st.set.autoUpd = v)),
        row(T('Version actuelle : 1.1.0 (1)', 'Current version: 1.1.0 (1)'), st.upd === 'busy' ? T('Recherche en cours…', 'Checking…') : st.upd === 'done' ? T('Votre application est à jour.', 'Your app is up to date.') : null,
          btn(T('Rechercher', 'Check Now'), 'pri sm' + (st.upd === 'busy' ? ' off' : ''), async () => { if (st.upd === 'busy') return; st.upd = 'busy'; paintSet(); await pause(1400); st.upd = 'done'; if (m.isConnected) paintSet(); })))]
    };
    const paintSet = () => { paintTabs(); body.replaceChildren(...tabs_[st.stab]()); };
    paintSet();
  };

  /* ——— assemblage ——— */
  const drawMain = () => {
    const g = sel(); main.className = 'dsb-main' + (st.mode !== 'lib' ? ' alt' : '');
    if (!g) main.replaceChildren(...welcome());
    else main.replaceChildren(...(st.mode === 'conf' ? [confView(g)] : st.mode === 'media' ? [mediaView(g)] : gameView(g)).filter(Boolean));
  };
  const paint = () => { closeMenu(); drawBar(); drawList(); drawSum(); drawMain(); side.hidden = st.mode !== 'lib'; };
  work.append(side, main); root.append(bar, work);
  applyLook(); paint();
  return root;
}
