/* Réplique interactive de mRING : convertisseur radial au clic droit dans le Finder (Flat Round Design).
   Tout est simulé en mémoire dans le navigateur ; aucun fichier réel n'est lu ni modifié. */
import { h, wm, sfx, toast, icon as appIcon } from './kit.js';
import { cssReady, macMenu, aboutWin } from './mLINKS.js';
import { lang } from '../i18n.js';

const ID = 'mRING', CSS = 'css/demos/mRING.css', BRAND = '#ff6b35';
const L = k => (T[lang()] || T.en)[k];

const T = {
  fr: {
    tag: 'Convertisseur radial au clic droit dans le Finder', coll: 'Fait partie du DESKTOP MAC TOOLKIT.',
    filesH: 'Fichiers Finder (clic ou clic droit)', skinH: 'Skin (100 % flat)', palH: 'Palette',
    lblH: 'Libellés', animH: 'Animation d’apparition', replay: 'Rejouer',
    skins: [['petals', 'Pétales mats'], ['ring', 'Anneau continu'], ['pills', 'Pastilles'], ['instrument', 'Instrument']],
    pals: [['socle', 'Socle'], ['mono', 'Mat mono'], ['warm', 'Chaud'], ['cool', 'Froid'], ['pastel', 'Pastel']],
    lbls: [['curved', 'Courbé'], ['flat', 'Horizontal']],
    anims: [['cascade', 'Cascade'], ['bloom', 'Éclosion'], ['wave', 'Onde'], ['iris', 'Diaphragme'], ['snap', 'Éclair']],
    hint: 'Survolez un pétale pour déplier le 2e anneau · Cliquez pour convertir',
    hintNonMedia: 'Fichier non média : mRING laisse le menu contextuel macOS intact',
    convert: 'CONVERTIR', ready: 'PRÊT', converted: 'Converti en local :',
    noHist: 'Cliquez sur un pétale pour simuler une conversion locale.',
    saved: 'économisés', originalKept: 'Original conservé',
    ctxOpen: 'Ouvrir', ctxInfo: 'Lire les informations', ctxDup: 'Dupliquer', ctxZip: 'Compresser',
    ctxNote: 'mRING n’intercepte que les images, RAW, vidéos et sons. Maintenez ⌘ au clic droit pour forcer ce menu partout.',
    reset: 'Réinitialiser la démo', about: 'À propos de mRING', more: 'Menu',
    types: { image: 'Image', raw: 'RAW', video: 'Vidéo', audio: 'Audio', doc: 'Document' }
  },
  en: {
    tag: 'Radial file converter on Finder right-click', coll: 'Part of the DESKTOP MAC TOOLKIT.',
    filesH: 'Finder files (click or right-click)', skinH: 'Skin (100% flat)', palH: 'Palette',
    lblH: 'Labels', animH: 'Opening animation', replay: 'Replay',
    skins: [['petals', 'Matte Petals'], ['ring', 'Continuous Ring'], ['pills', 'Orbital Pills'], ['instrument', 'Instrument']],
    pals: [['socle', 'Socle'], ['mono', 'Mono Matte'], ['warm', 'Warm'], ['cool', 'Cool'], ['pastel', 'Pastel']],
    lbls: [['curved', 'Curved'], ['flat', 'Horizontal']],
    anims: [['cascade', 'Cascade'], ['bloom', 'Bloom'], ['wave', 'Wave'], ['iris', 'Iris'], ['snap', 'Snap']],
    hint: 'Hover a petal to unfold the 2nd ring · Click to convert',
    hintNonMedia: 'Non-media file: mRING leaves the standard macOS contextual menu intact',
    convert: 'CONVERT', ready: 'READY', converted: 'Converted locally:',
    noHist: 'Click any petal to simulate a local conversion.',
    saved: 'saved', originalKept: 'Original untouched',
    ctxOpen: 'Open', ctxInfo: 'Get Info', ctxDup: 'Duplicate', ctxZip: 'Compress',
    ctxNote: 'mRING only intercepts images, RAW, video and audio. Hold ⌘ while right-clicking to open this menu anywhere.',
    reset: 'Reset demo', about: 'About mRING', more: 'Menu',
    types: { image: 'Image', raw: 'RAW', video: 'Video', audio: 'Audio', doc: 'Document' }
  },
  es: {
    tag: 'Conversor radial con clic derecho en el Finder', coll: 'Parte del DESKTOP MAC TOOLKIT.',
    filesH: 'Archivos Finder (clic o clic derecho)', skinH: 'Skin (100 % flat)', palH: 'Paleta',
    lblH: 'Etiquetas', animH: 'Animación de apertura', replay: 'Repetir',
    skins: [['petals', 'Pétalos mate'], ['ring', 'Anillo continuo'], ['pills', 'Pastillas'], ['instrument', 'Instrumento']],
    pals: [['socle', 'Socle'], ['mono', 'Mate mono'], ['warm', 'Cálido'], ['cool', 'Frío'], ['pastel', 'Pastel']],
    lbls: [['curved', 'Curvado'], ['flat', 'Horizontal']],
    anims: [['cascade', 'Cascada'], ['bloom', 'Floración'], ['wave', 'Onda'], ['iris', 'Diafragma'], ['snap', 'Destello']],
    hint: 'Pasa el puntero sobre un pétalo para abrir el 2.º anillo · Haz clic para convertir',
    hintNonMedia: 'Archivo no multimedia: mRING conserva el menú contextual de macOS',
    convert: 'CONVERTIR', ready: 'LISTO', converted: 'Convertido en local:',
    noHist: 'Haz clic en un pétalo para simular una conversión local.',
    saved: 'ahorrados', originalKept: 'Original intacto',
    ctxOpen: 'Abrir', ctxInfo: 'Obtener información', ctxDup: 'Duplicar', ctxZip: 'Comprimir',
    ctxNote: 'mRING solo intercepta imágenes, RAW, vídeo y audio. Mantén ⌘ al hacer clic derecho para abrir este menú.',
    reset: 'Restablecer demo', about: 'Acerca de mRING', more: 'Menú',
    types: { image: 'Imagen', raw: 'RAW', video: 'Vídeo', audio: 'Audio', doc: 'Documento' }
  },
  it: {
    tag: 'Convertitore radiale con clic destro nel Finder', coll: 'Parte del DESKTOP MAC TOOLKIT.',
    filesH: 'File Finder (clic o clic destro)', skinH: 'Skin (100% flat)', palH: 'Palette',
    lblH: 'Etichette', animH: 'Animazione di apertura', replay: 'Riproduci',
    skins: [['petals', 'Petali opachi'], ['ring', 'Anello continuo'], ['pills', 'Pillole'], ['instrument', 'Strumento']],
    pals: [['socle', 'Socle'], ['mono', 'Mono opaco'], ['warm', 'Caldo'], ['cool', 'Freddo'], ['pastel', 'Pastello']],
    lbls: [['curved', 'Curvo'], ['flat', 'Orizzontale']],
    anims: [['cascade', 'Cascata'], ['bloom', 'Sboccio'], ['wave', 'Onda'], ['iris', 'Diaframma'], ['snap', 'Lampo']],
    hint: 'Passa su un petalo per aprire il 2° anello · Clicca per convertire',
    hintNonMedia: 'File non multimediale: mRING lascia intatto il menu contestuale di macOS',
    convert: 'CONVERTI', ready: 'PRONTO', converted: 'Convertito in locale:',
    noHist: 'Clicca su un petalo per simulare una conversione locale.',
    saved: 'risparmiati', originalKept: 'Originale intatto',
    ctxOpen: 'Apri', ctxInfo: 'Ottieni informazioni', ctxDup: 'Duplica', ctxZip: 'Comprimi',
    ctxNote: 'mRING intercetta solo immagini, RAW, video e audio. Tieni premuto ⌘ al clic destro per aprire questo menu ovunque.',
    reset: 'Ripristina demo', about: 'Informazioni su mRING', more: 'Menu',
    types: { image: 'Immagine', raw: 'RAW', video: 'Video', audio: 'Audio', doc: 'Documento' }
  }
};

const FILES = [
  { id: 'img', name: 'portrait-studio.png', ext: 'PNG', type: 'image', sizeMB: 4.8, badge: '#0a84ff' },
  { id: 'raw', name: 'A7R5_04812.ARW', ext: 'ARW', type: 'raw', sizeMB: 62.4, badge: '#ff6b35' },
  { id: 'vid', name: 'rush-paris-4k.mov', ext: 'MOV', type: 'video', sizeMB: 184.0, badge: '#af52de' },
  { id: 'aud', name: 'voix-off-master.wav', ext: 'WAV', type: 'audio', sizeMB: 28.6, badge: '#30d158' },
  { id: 'doc', name: 'notes-client.txt', ext: 'TXT', type: 'doc', sizeMB: 0.01, badge: '#8e8e93' }
];

const PETALS = {
  image: [
    { id: 'webp', label: 'WebP', sub: 'Web', ext: 'webp', ratio: 0.24, opts: [{ l: '90 %', r: 0.31 }, { l: '80 %', r: 0.24 }, { l: '1600 px', r: 0.16 }] },
    { id: 'jpg', label: 'JPEG', sub: 'Photo', ext: 'jpg', ratio: 0.34, opts: [{ l: '92 %', r: 0.44 }, { l: '82 %', r: 0.34 }, { l: '1920 px', r: 0.22 }] },
    { id: 'avif', label: 'AVIF', sub: 'Ultra', ext: 'avif', ratio: 0.18, opts: [{ l: '85 %', r: 0.22 }, { l: '70 %', r: 0.18 }, { l: '1200 px', r: 0.11 }] },
    { id: 'heic', label: 'HEIC', sub: 'Apple', ext: 'heic', ratio: 0.28, opts: [{ l: '90 %', r: 0.34 }, { l: '80 %', r: 0.28 }, { l: 'sRGB', r: 0.27 }] },
    { id: 'pdf', label: 'PDF', sub: 'Print', ext: 'pdf', ratio: 0.55, opts: [{ l: '300 dpi', r: 0.68 }, { l: '150 dpi', r: 0.42 }, { l: 'A4', r: 0.50 }] },
    { id: 'ocr', label: 'OCR', sub: 'Vision', ext: 'txt', ratio: 0.01, opts: [{ l: 'Presse-p.', r: 0.01 }, { l: '.txt', r: 0.01 }, { l: 'FR / EN', r: 0.01 }] }
  ],
  raw: [
    { id: 'dng', label: 'DNG', sub: 'Lossless', ext: 'dng', ratio: 0.72, opts: [{ l: 'Sans perte', r: 0.72 }, { l: 'Aperçu max', r: 0.78 }, { l: 'Compact', r: 0.48 }] },
    { id: 'jpg', label: 'JPEG', sub: 'Dével.', ext: 'jpg', ratio: 0.14, opts: [{ l: '95 %', r: 0.18 }, { l: '85 %', r: 0.14 }, { l: '2048 px', r: 0.07 }] },
    { id: 'tiff', label: 'TIFF', sub: '16 bits', ext: 'tiff', ratio: 1.45, opts: [{ l: '16 bits', r: 1.45 }, { l: '8 bits', r: 0.85 }, { l: 'LZW', r: 0.96 }] },
    { id: 'heic', label: 'HEIC', sub: '10 bits', ext: 'heic', ratio: 0.11, opts: [{ l: '10 bits', r: 0.13 }, { l: '8 bits', r: 0.09 }, { l: 'P3', r: 0.12 }] },
    { id: 'webp', label: 'WebP', sub: 'Web', ext: 'webp', ratio: 0.08, opts: [{ l: '90 %', r: 0.10 }, { l: '80 %', r: 0.08 }, { l: '1600 px', r: 0.05 }] },
    { id: 'zip', label: 'ZIP', sub: 'Propre', ext: 'zip', ratio: 0.88, opts: [{ l: 'Sans DS', r: 0.88 }, { l: 'Standard', r: 0.89 }, { l: 'Copier', r: 0.88 }] }
  ],
  video: [
    { id: 'hevc', label: 'HEVC', sub: 'H.265 VT', ext: 'mp4', ratio: 0.22, opts: [{ l: 'Origine', r: 0.28 }, { l: '1080p', r: 0.22 }, { l: '720p', r: 0.14 }] },
    { id: 'mp4', label: 'MP4', sub: 'H.264 VT', ext: 'mp4', ratio: 0.34, opts: [{ l: '1080p', r: 0.34 }, { l: '720p', r: 0.22 }, { l: 'Web', r: 0.18 }] },
    { id: 'prores', label: 'ProRes', sub: 'Proxy', ext: 'mov', ratio: 1.35, opts: [{ l: 'Proxy', r: 0.65 }, { l: 'LT', r: 1.15 }, { l: '422', r: 1.65 }] },
    { id: 'mail', label: '< 25 Mo', sub: 'Envoi', ext: 'mp4', ratio: 0.12, opts: [{ l: '< 25 Mo', r: 0.12 }, { l: '< 10 Mo', r: 0.05 }, { l: 'Discord', r: 0.05 }] },
    { id: 'audio', label: 'Audio', sub: 'M4A/WAV', ext: 'm4a', ratio: 0.04, opts: [{ l: 'M4A', r: 0.04 }, { l: 'WAV', r: 0.18 }, { l: 'MP3', r: 0.05 }] },
    { id: 'gif', label: 'GIF', sub: '15 ips', ext: 'gif', ratio: 0.09, opts: [{ l: '15 ips', r: 0.09 }, { l: '10 ips', r: 0.06 }, { l: '480 px', r: 0.05 }] }
  ],
  audio: [
    { id: 'mp3', label: 'MP3', sub: 'LAME', ext: 'mp3', ratio: 0.18, opts: [{ l: '320 k', r: 0.22 }, { l: '192 k', r: 0.14 }, { l: '128 k', r: 0.09 }] },
    { id: 'm4a', label: 'M4A', sub: 'AAC', ext: 'm4a', ratio: 0.15, opts: [{ l: '256 k', r: 0.18 }, { l: '192 k', r: 0.14 }, { l: '128 k', r: 0.10 }] },
    { id: 'flac', label: 'FLAC', sub: 'Sans perte', ext: 'flac', ratio: 0.56, opts: [{ l: '24 bits', r: 0.62 }, { l: '16 bits', r: 0.50 }, { l: 'Max', r: 0.48 }] },
    { id: 'opus', label: 'OPUS', sub: 'Podcast', ext: 'opus', ratio: 0.08, opts: [{ l: '128 k', r: 0.09 }, { l: '96 k', r: 0.07 }, { l: '64 k', r: 0.05 }] },
    { id: 'lufs', label: '-14 LUFS', sub: 'Norm.', ext: 'wav', ratio: 1.0, opts: [{ l: '-14 LUFS', r: 1.0 }, { l: '-16 LUFS', r: 1.0 }, { l: 'Pic -1', r: 1.0 }] },
    { id: 'mono', label: 'Mono', sub: 'Voix', ext: 'wav', ratio: 0.5, opts: [{ l: '48 kHz', r: 0.5 }, { l: '44.1 kHz', r: 0.46 }, { l: 'MP3 Mono', r: 0.08 }] }
  ]
};

const PALETTES = {
  socle: ['#0a84ff', '#ff6b35', '#30d158', '#af52de', '#ff9f0a', '#5ac8fa'],
  mono: ['#ff6b35', '#ff6b35', '#ff6b35', '#ff6b35', '#ff6b35', '#ff6b35'],
  warm: ['#ff6b35', '#ff9f0a', '#e85d04', '#d97706', '#f43f5e', '#c2641a'],
  cool: ['#0a84ff', '#06b6d4', '#3b82f6', '#6366f1', '#14b8a6', '#38bdf8'],
  pastel: ['#f28482', '#84a59d', '#f6bd60', '#9b89b3', '#669bbc', '#e5989b']
};

const PALETTES_LIGHT = {
  socle: ['#c2641a', '#2d6a4f', '#9b4d12', '#6b4c9a', '#b45309', '#2b6cb0'],
  mono: ['#c2641a', '#c2641a', '#c2641a', '#c2641a', '#c2641a', '#c2641a'],
  warm: ['#c2641a', '#d97706', '#b45309', '#be123c', '#9a3412', '#a16207'],
  cool: ['#1d6f8a', '#2b6cb0', '#0f766e', '#4338ca', '#0369a1', '#3b82f6'],
  pastel: ['#c96d6a', '#5c8279', '#c48d36', '#7b6894', '#4d7c99', '#b87073']
};

const SVG_NS = 'http://www.w3.org/2000/svg';
const MORE_SVG = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 12h.1M12 12h.1M18 12h.1"/></svg>';

function defaultState() {
  return {
    fileId: 'img', skin: 'petals', palette: 'socle', labels: 'curved', anim: 'cascade',
    activePetal: -1, activeSub: -1, animNonce: 0,
    history: [], savedMB: 0
  };
}

let st = defaultState();

export async function open(app) {
  await cssReady(CSS);
  const id = 'app:' + ID;
  if (wm.wins.has(id)) { wm.focus(id); return; }
  wm.open({
    id, appId: app.id, title: ID, x: 150, y: 70, w: 920, h: 615, bare: true, minw: 540, minh: 430, cls: 'mrg-win',
    build: w => build(app, w)
  });
}

function isLight() {
  return document.documentElement.getAttribute('data-theme') === 'light';
}

function fmtSize(mb) {
  if (mb < 0.05) return Math.max(1, Math.round(mb * 1024)) + ' Ko';
  if (mb < 1) return Math.round(mb * 1024) + ' Ko';
  return (mb >= 100 ? Math.round(mb) : mb.toFixed(1).replace('.', ',')) + ' Mo';
}

function pt(cx, cy, r, a) {
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
}

/* Géométrie exacte à fente parallèle constante + congés tangents C1 (identique à mRING natif). */
function parallelSectorPath(cx, cy, rIn, rOut, a0, a1, gapPx, cr) {
  const half = gapPx / 2;
  const dIn = half / rIn;
  const dOut = half / rOut;
  const sIn = a0 + dIn, eIn = a1 - dIn;
  const sOut = a0 + dOut, eOut = a1 - dOut;
  if (eIn <= sIn || eOut <= sOut) return '';

  const c = Math.min(cr, (rOut - rIn) * 0.35, (eIn - sIn) * rIn * 0.35);
  const angIn = c / rIn, angOut = c / rOut;

  const p1 = pt(cx, cy, rIn, sIn + angIn);
  const p2 = pt(cx, cy, rIn, eIn - angIn);
  const c2 = pt(cx, cy, rIn, eIn);
  const p3 = pt(cx, cy, rIn + c, eIn);
  const p4 = pt(cx, cy, rOut - c, eOut);
  const c4 = pt(cx, cy, rOut, eOut);
  const p5 = pt(cx, cy, rOut, eOut - angOut);
  const p6 = pt(cx, cy, rOut, sOut + angOut);
  const c6 = pt(cx, cy, rOut, sOut);
  const p7 = pt(cx, cy, rOut - c, sOut);
  const p8 = pt(cx, cy, rIn + c, sIn);
  const c8 = pt(cx, cy, rIn, sIn);

  const large = (eOut - sOut) > Math.PI ? 1 : 0;
  return [
    `M ${p1[0].toFixed(2)} ${p1[1].toFixed(2)}`,
    `A ${rIn} ${rIn} 0 ${large} 1 ${p2[0].toFixed(2)} ${p2[1].toFixed(2)}`,
    `Q ${c2[0].toFixed(2)} ${c2[1].toFixed(2)} ${p3[0].toFixed(2)} ${p3[1].toFixed(2)}`,
    `L ${p4[0].toFixed(2)} ${p4[1].toFixed(2)}`,
    `Q ${c4[0].toFixed(2)} ${c4[1].toFixed(2)} ${p5[0].toFixed(2)} ${p5[1].toFixed(2)}`,
    `A ${rOut} ${rOut} 0 ${large} 0 ${p6[0].toFixed(2)} ${p6[1].toFixed(2)}`,
    `Q ${c6[0].toFixed(2)} ${c6[1].toFixed(2)} ${p7[0].toFixed(2)} ${p7[1].toFixed(2)}`,
    `L ${p8[0].toFixed(2)} ${p8[1].toFixed(2)}`,
    `Q ${c8[0].toFixed(2)} ${c8[1].toFixed(2)} ${p1[0].toFixed(2)} ${p1[1].toFixed(2)}`,
    'Z'
  ].join(' ');
}

function elSvg(tag, attrs = {}, text = '') {
  const n = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, String(v));
  if (text) n.textContent = text;
  return n;
}

function build(app, w) {
  const root = h('div', { class: 'mrg', tabindex: '0' });
  const pill = h('span', { class: 'mrg-pill' });

  const more = h('button', {
    type: 'button', class: 'mrg-btn ic', 'aria-label': L('more'), html: MORE_SVG,
    onclick: () => macMenu(more, [
      { label: L('reset'), fn: () => { st = defaultState(); paint(true); } },
      { sep: 1 },
      { label: L('about'), fn: () => aboutWin(app, { brandColor: BRAND, tagline: () => L('tag'), credit: () => L('coll') }) }
    ])
  });

  const bar = h('div', { class: 'mrg-bar', 'data-drag': '' },
    wm.lights(w),
    h('span', { class: 'mrg-brand' }, h('b', {}, 'm'), 'RING'),
    pill,
    h('div', { class: 'mrg-bar-r', 'data-nodrag': '' },
      h('button', { type: 'button', class: 'mrg-btn pri', onclick: () => { sfx.tick(); st.activePetal = -1; st.activeSub = -1; st.animNonce++; paint(true); } }, '↻ ' + L('replay')),
      more
    )
  );

  const side = h('div', { class: 'mrg-side' });
  const topBar = h('div', { class: 'mrg-top' });
  const stage = h('div', { class: 'mrg-stage' });
  const foot = h('div', { class: 'mrg-foot' });
  const main = h('div', { class: 'mrg-main' }, topBar, stage, foot);

  root.append(bar, h('div', { class: 'mrg-body' }, side, main));

  const curFile = () => FILES.find(f => f.id === st.fileId) || FILES[0];

  function triggerConvert(petal, opt) {
    const file = curFile();
    const ratio = opt ? opt.r : petal.ratio;
    const outMB = Math.max(0.01, file.sizeMB * ratio);
    const deltaMB = Math.max(0, file.sizeMB - outMB);
    const pct = Math.round((1 - ratio) * 100);
    const stem = file.name.replace(/\.[^.]+$/, '');
    const outName = `${stem}.${petal.ext}`;
    const tag = opt ? `${petal.label} · ${opt.l}` : petal.label;
    sfx.tick();
    st.history.unshift({ outName, tag, outMB, pct });
    st.history = st.history.slice(0, 6);
    st.savedMB += deltaMB;
    toast({
      icon: appIcon(ID), title: ID,
      body: `${L('converted')} ${outName} (${fmtSize(outMB)}${pct > 0 ? `, -${pct} %` : ''}) · ${L('originalKept')}`
    });
    paintFoot();
  }

  function paintSide() {
    side.innerHTML = '';
    const types = L('types');

    const filesSec = h('div', { class: 'mrg-sec' },
      h('div', { class: 'mrg-lbl' }, L('filesH')),
      h('div', { class: 'mrg-files' }, ...FILES.map(f => {
        const btn = h('button', {
          type: 'button',
          class: 'mrg-file' + (st.fileId === f.id ? ' on' : ''),
          onclick: () => { sfx.tick(); st.fileId = f.id; st.activePetal = -1; st.activeSub = -1; st.animNonce++; paint(true); },
          oncontextmenu: e => { e.preventDefault(); sfx.tick(); st.fileId = f.id; st.activePetal = -1; st.activeSub = -1; st.animNonce++; paint(true); }
        },
          h('span', { class: 'mrg-fbadge', style: 'background:' + f.badge }, f.ext),
          h('div', { class: 'mrg-fmeta' },
            h('div', { class: 'mrg-fname' }, f.name),
            h('div', { class: 'mrg-fsub' }, `${types[f.type]} · ${fmtSize(f.sizeMB)}`)
          ),
          h('span', { class: 'mrg-ftag' }, f.type === 'doc' ? 'macOS' : 'mRING')
        );
        return btn;
      }))
    );

    const chips = (label, items, cur, cols, onPick) => h('div', { class: 'mrg-sec' },
      h('div', { class: 'mrg-lbl' }, label),
      h('div', { class: cols === 3 ? 'mrg-grid3' : 'mrg-grid2' }, ...items.map(([id, lb]) =>
        h('button', { type: 'button', class: 'mrg-chip' + (cur === id ? ' on' : ''), onclick: () => { sfx.tick(); onPick(id); } }, lb)
      ))
    );

    side.append(
      filesSec,
      chips(L('skinH'), L('skins'), st.skin, 2, v => { st.skin = v; paint(false); }),
      chips(L('palH'), L('pals'), st.palette, 3, v => { st.palette = v; paint(false); }),
      chips(L('lblH'), L('lbls'), st.labels, 2, v => { st.labels = v; paint(false); }),
      chips(L('animH'), L('anims'), st.anim, 3, v => { st.anim = v; st.activePetal = -1; st.activeSub = -1; st.animNonce++; paint(true); })
    );
  }

  function paintTop() {
    const file = curFile();
    const types = L('types');
    pill.textContent = `${types[file.type]} · ${file.name}`;
    topBar.innerHTML = '';
    topBar.append(
      h('div', { class: 'mrg-hint' },
        file.type === 'doc'
          ? L('hintNonMedia')
          : h('span', {}, h('b', {}, file.name), ' · ', L('hint'))
      )
    );
  }

  function paintWheel(animate) {
    stage.innerHTML = '';
    const file = curFile();

    if (file.type === 'doc') {
      stage.append(h('div', { class: 'mrg-ctx' },
        h('div', { class: 'mrg-ctx-hd' }, h('b', {}, file.name), h('span', {}, 'Finder')),
        h('div', { class: 'mrg-ctx-item', onclick: () => sfx.tick() }, L('ctxOpen')),
        h('div', { class: 'mrg-ctx-item', onclick: () => sfx.tick() }, L('ctxInfo')),
        h('div', { class: 'mrg-ctx-sep' }),
        h('div', { class: 'mrg-ctx-item', onclick: () => sfx.tick() }, L('ctxDup')),
        h('div', { class: 'mrg-ctx-item', onclick: () => sfx.tick() }, L('ctxZip')),
        h('div', { class: 'mrg-ctx-note' }, h('b', {}, 'mRING'), ' — ', L('ctxNote'))
      ));
      return;
    }

    const petals = PETALS[file.type] || PETALS.image;
    const light = isLight();
    const pal = (light ? PALETTES_LIGHT : PALETTES)[st.palette] || PALETTES.socle;
    const bg = light ? '#f7f1e3' : '#1c1c20';
    const subBg = light ? '#efe6d4' : '#24242a';
    const stroke = light ? '#d2c4a6' : 'rgba(255,255,255,0.10)';
    const hubBg = light ? '#faf5ea' : '#141418';
    const textMain = light ? '#2b2619' : '#f5f5f7';
    const textMuted = light ? '#5c533d' : '#98989f';
    const cx = 195, cy = 195;
    const n = petals.length;
    const step = (Math.PI * 2) / n;
    const startOffset = -Math.PI / 2 - step / 2;

    const wrap = h('div', { class: 'mrg-wheel-wrap' + (animate ? ` mrg-wheel-open mrg-anim-${st.anim}` : '') });
    const svg = elSvg('svg', { class: 'mrg-svg', viewBox: '0 0 390 390' });
    const defs = elSvg('defs');
    svg.append(defs);

    const rIn = 62, rOut = 128, rSubIn = 135, rSubOut = 182;
    const gap = st.skin === 'ring' ? 0.6 : st.skin === 'instrument' ? 3 : 4.5;
    const corner = st.skin === 'ring' ? 0 : st.skin === 'instrument' ? 3 : 10;

    /* 2e anneau (uniquement si un pétale est survolé) */
    if (st.activePetal >= 0 && st.activePetal < n) {
      const p = petals[st.activePetal];
      const baseMid = startOffset + st.activePetal * step + step / 2;
      const subSpan = step * 1.48;
      const subStep = subSpan / p.opts.length;
      const subStart = baseMid - subSpan / 2;
      const col = pal[st.activePetal % pal.length];

      p.opts.forEach((opt, j) => {
        const sa0 = subStart + j * subStep;
        const sa1 = sa0 + subStep;
        const g = elSvg('g', { class: 'mrg-sub-g' });
        const isHot = st.activeSub === j;
        const d = parallelSectorPath(cx, cy, rSubIn, rSubOut, sa0, sa1, 4, 8);
        g.append(elSvg('path', {
          d,
          fill: isHot ? col : subBg,
          stroke: isHot ? col : stroke,
          'stroke-width': 1.2
        }));
        const mid = (sa0 + sa1) / 2;
        const [lx, ly] = pt(cx, cy, (rSubIn + rSubOut) / 2, mid);
        g.append(elSvg('text', {
          x: lx.toFixed(1), y: (ly + 3.5).toFixed(1),
          'text-anchor': 'middle',
          fill: isHot ? '#ffffff' : textMain,
          'font-size': 10.5, 'font-weight': 700
        }, opt.l));

        g.addEventListener('mouseenter', () => {
          if (st.activeSub !== j) { st.activeSub = j; paintWheel(false); }
        });
        g.addEventListener('click', e => { e.stopPropagation(); triggerConvert(p, opt); });
        svg.append(g);
      });
    }

    /* 1er anneau (pétales) */
    petals.forEach((p, i) => {
      const a0 = startOffset + i * step;
      const a1 = a0 + step;
      const mid = (a0 + a1) / 2;
      const isHot = st.activePetal === i;
      const col = pal[i % pal.length];

      const g = elSvg('g', { class: 'mrg-petal-g' });
      if (animate) {
        const delay = st.anim === 'cascade' ? i * 32 : st.anim === 'wave' ? Math.abs(i - 2.5) * 35 : st.anim === 'iris' ? i * 24 : 0;
        g.style.animationDelay = delay + 'ms';
      }

      if (st.skin === 'pills') {
        const [px, py] = pt(cx, cy, 98, mid);
        g.append(elSvg('circle', {
          cx: px.toFixed(1), cy: py.toFixed(1), r: 30,
          fill: isHot ? col : bg,
          stroke: isHot ? col : stroke,
          'stroke-width': 1.4
        }));
        g.append(elSvg('text', {
          x: px.toFixed(1), y: (py - 1).toFixed(1), 'text-anchor': 'middle',
          fill: isHot ? '#ffffff' : textMain, 'font-size': 11.5, 'font-weight': 750
        }, p.label));
        g.append(elSvg('text', {
          x: px.toFixed(1), y: (py + 12).toFixed(1), 'text-anchor': 'middle',
          fill: isHot ? 'rgba(255,255,255,0.85)' : textMuted, 'font-size': 9.5, 'font-weight': 600
        }, p.sub));
      } else {
        const d = parallelSectorPath(cx, cy, rIn, rOut, a0, a1, gap, corner);
        g.append(elSvg('path', {
          d,
          fill: isHot ? col : bg,
          stroke: isHot ? col : stroke,
          'stroke-width': st.skin === 'instrument' ? 1.5 : 1.15
        }));

        if (st.skin === 'instrument') {
          const [t1x, t1y] = pt(cx, cy, rOut - 6, mid);
          const [t2x, t2y] = pt(cx, cy, rOut - 1, mid);
          g.append(elSvg('line', {
            x1: t1x.toFixed(1), y1: t1y.toFixed(1), x2: t2x.toFixed(1), y2: t2y.toFixed(1),
            stroke: isHot ? '#ffffff' : col, 'stroke-width': 2.2, 'stroke-linecap': 'round'
          }));
        }

        if (st.labels === 'curved') {
          const rTxt = (rIn + rOut) / 2 + 2;
          const deg = ((mid * 180) / Math.PI + 360) % 360;
          const flip = deg > 15 && deg < 165;
          const pad = 0.09;
          const pA = pt(cx, cy, rTxt, flip ? a1 - pad : a0 + pad);
          const pB = pt(cx, cy, rTxt, flip ? a0 + pad : a1 - pad);
          const pid = `mrg-arc-${st.animNonce}-${i}`;
          defs.append(elSvg('path', {
            id: pid,
            d: `M ${pA[0].toFixed(1)} ${pA[1].toFixed(1)} A ${rTxt} ${rTxt} 0 0 ${flip ? 0 : 1} ${pB[0].toFixed(1)} ${pB[1].toFixed(1)}`
          }));
          const t = elSvg('text', {
            fill: isHot ? '#ffffff' : textMain, 'font-size': 12, 'font-weight': 750, 'letter-spacing': '0.2px'
          });
          const tp = elSvg('textPath', { href: '#' + pid, startOffset: '50%', 'text-anchor': 'middle' }, p.label);
          t.append(tp);
          g.append(t);

          const [sx, sy] = pt(cx, cy, rIn + 19, mid);
          g.append(elSvg('text', {
            x: sx.toFixed(1), y: (sy + 3).toFixed(1), 'text-anchor': 'middle',
            fill: isHot ? 'rgba(255,255,255,0.85)' : textMuted, 'font-size': 9.2, 'font-weight': 600
          }, p.sub));
        } else {
          const [lx, ly] = pt(cx, cy, (rIn + rOut) / 2, mid);
          g.append(elSvg('text', {
            x: lx.toFixed(1), y: (ly - 1).toFixed(1), 'text-anchor': 'middle',
            fill: isHot ? '#ffffff' : textMain, 'font-size': 12, 'font-weight': 750
          }, p.label));
          g.append(elSvg('text', {
            x: lx.toFixed(1), y: (ly + 12).toFixed(1), 'text-anchor': 'middle',
            fill: isHot ? 'rgba(255,255,255,0.85)' : textMuted, 'font-size': 9.5, 'font-weight': 600
          }, p.sub));
        }
      }

      g.addEventListener('mouseenter', () => {
        if (st.activePetal !== i || st.activeSub !== -1) {
          st.activePetal = i; st.activeSub = -1;
          paintWheel(false);
        }
      });
      g.addEventListener('click', e => { e.stopPropagation(); triggerConvert(p, null); });
      svg.append(g);
    });

    /* Moyeu central */
    const hub = elSvg('g', { class: 'mrg-hub-g' });
    hub.append(elSvg('circle', {
      cx, cy, r: 54,
      fill: hubBg, stroke, 'stroke-width': 1.25
    }));

    if (st.activePetal >= 0 && st.activePetal < n) {
      const p = petals[st.activePetal];
      const opt = st.activeSub >= 0 ? p.opts[st.activeSub] : null;
      const ratio = opt ? opt.r : p.ratio;
      const estMB = Math.max(0.01, file.sizeMB * ratio);
      const pct = Math.round((1 - ratio) * 100);
      const col = pal[st.activePetal % pal.length];

      hub.append(elSvg('text', { x: cx, y: cy - 17, 'text-anchor': 'middle', fill: textMuted, 'font-size': 8.5, 'font-weight': 700, 'letter-spacing': '0.6px' }, L('convert')));
      hub.append(elSvg('text', { x: cx, y: cy + 3, 'text-anchor': 'middle', fill: textMain, 'font-size': 14.5, 'font-weight': 800 }, opt ? opt.l : p.label));
      hub.append(elSvg('text', { x: cx, y: cy + 20, 'text-anchor': 'middle', fill: col, 'font-size': 10, 'font-weight': 700 },
        `~${fmtSize(estMB)}${pct > 0 ? ` (-${pct} %)` : ''}`));
    } else {
      hub.append(elSvg('text', { x: cx, y: cy - 15, 'text-anchor': 'middle', fill: textMuted, 'font-size': 8.5, 'font-weight': 700, 'letter-spacing': '0.6px' }, L('ready')));
      hub.append(elSvg('text', { x: cx, y: cy + 4, 'text-anchor': 'middle', fill: textMain, 'font-size': 13, 'font-weight': 800 }, file.ext));
      hub.append(elSvg('text', { x: cx, y: cy + 20, 'text-anchor': 'middle', fill: textMuted, 'font-size': 10, 'font-weight': 600 }, fmtSize(file.sizeMB)));
    }
    svg.append(hub);

    wrap.addEventListener('mouseleave', () => {
      if (st.activePetal !== -1 || st.activeSub !== -1) {
        st.activePetal = -1; st.activeSub = -1;
        paintWheel(false);
      }
    });

    wrap.append(svg);
    stage.append(wrap);
  }

  function paintFoot() {
    foot.innerHTML = '';
    const last = st.history[0];
    const hist = h('div', { class: 'mrg-hist' },
      h('span', { class: 'mrg-hist-dot', style: last ? '' : 'opacity:.35' }),
      h('span', { class: 'mrg-hist-txt' }, last
        ? h('span', {}, h('b', {}, last.outName), ` (${last.tag} · ${fmtSize(last.outMB)}${last.pct > 0 ? `, -${last.pct} %` : ''})`)
        : L('noHist'))
    );
    foot.append(hist);
    if (st.savedMB > 0.01) {
      foot.append(h('span', { class: 'mrg-saved' }, `−${fmtSize(st.savedMB)} ${L('saved')}`));
    }
  }

  function paint(animate) {
    paintSide();
    paintTop();
    paintWheel(animate);
    paintFoot();
  }

  const obs = new MutationObserver(() => {
    if (!root.isConnected) { obs.disconnect(); return; }
    paintWheel(false);
  });
  obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  paint(true);
  return root;
}
