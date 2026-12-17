/* Réplique interactive de mISO : Bibliothèque (liste, recherche, filtres, familles, inspecteur, montage et éjection animés, SHA-256, menu contextuel),
   Créer (préréglages, dossier / image vierge / volume, formats, options, progression) et Convertir (file d'images, convertir / extraire / vérifier),
   réglages et « À propos ». Les fichiers, volumes et empreintes sont fictifs : rien n'est lu ni écrit. */
import { css, h, T } from './tk.js';
import { toast, icon, sfx, wait, reduced, wm, brand } from './kit.js';
import { on } from '../core.js';
const CSS = 'css/demos/mISO.css';
const MB = 1e6, GB = 1e9;

const sv = d => `<svg viewBox="0 0 16 16" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">${d}</g></svg>`;
const IC = {
  disc: sv('<circle cx="8" cy="8" r="6.2"/><circle cx="8" cy="8" r="1.6"/>'), eject: sv('<path d="M3.5 10.5 8 4.5l4.5 6Z"/><path d="M3.5 13h9"/>'), pin: sv('<path d="M9.5 2.2 13.8 6.5 11.6 7.4 9.7 10.5 5.5 6.3 8.6 4.4ZM5.5 10.5 2.6 13.4"/>'),
  clock: sv('<circle cx="8" cy="8" r="6"/><path d="M8 4.5V8l2.4 1.6"/>'), search: sv('<circle cx="7" cy="7" r="4.6"/><path d="m10.5 10.5 3.4 3.4"/>'), folderPlus: sv('<path d="M1.8 4.6a1 1 0 0 1 1-1h3.1l1.5 1.6h5.8a1 1 0 0 1 1 1v5.6a1 1 0 0 1-1 1H2.8a1 1 0 0 1-1-1Z"/><path d="M8 7.4v3.2M6.4 9h3.2"/>'),
  sliders: sv('<path d="M2 4.5h7M12 4.5h2M2 11.5h2M7 11.5h7"/><circle cx="10.5" cy="4.5" r="1.5"/><circle cx="5.5" cy="11.5" r="1.5"/>'), refresh: sv('<path d="M13.2 6.4A5.4 5.4 0 0 0 3.2 5.6M2.8 9.6a5.4 5.4 0 0 0 10 .8"/><path d="M13.4 2.8v3.6H9.8M2.6 13.2V9.6h3.6"/>'),
  folder: sv('<path d="M1.8 4.2a1 1 0 0 1 1-1h3.1l1.5 1.6h5.8a1 1 0 0 1 1 1v5.9a1 1 0 0 1-1 1H2.8a1 1 0 0 1-1-1Z"/>'), doc: sv('<path d="M4 1.8h5l3 3v9.4H4Z"/><path d="M9 1.8v3h3"/>')
};
const ico = k => h('span', { html: IC[k], style: { display: 'inline-flex' } });

/* ——— données d'exemple ——— */
const FM = { iso: ['ISO', 'ac'], dmg: ['DMG', 'ok'], cdr: ['CDR', 'ok'], spr: ['SPR', 'ok'], cue: ['CUE', 'ac'], mdf: ['MDF', 'wn'], nrg: ['NRG', 'wn'], ccd: ['CCD', 'wn'], img: ['IMG', ''], vm: ['VM', 'ac'] };
const FAM = { iso: 'iso', dmg: 'dmg', cdr: 'dmg', spr: 'dmg', cue: 'cue', mdf: 'cue', nrg: 'cue', ccd: 'cue', img: 'vm', vm: 'vm' };
const EXT = { iso: 'iso', dmg: 'dmg', img: 'img', cdr: 'cdr', cue: 'cue', sparse: 'sparseimage', vhd: 'vhd', qcow2: 'qcow2' };
const KIND = { iso: 'iso', dmg: 'dmg', img: 'img', cdr: 'cdr', cue: 'cue', sparse: 'spr', vhd: 'vm', qcow2: 'vm' };
const P = (label, detail, size) => ({ label, detail, size });
let uid = 1;
const IMG = (name, k, bytes, fs, o = {}) => ({ id: uid++, name, k, bytes, fs, note: '', enc: false, pin: false, days: 3, sha: null, parts: [], mounted: false, mp: null, ro: true, ...o });
const seedItems = () => [
  IMG('debian-13-arm64-netinst.iso', 'iso', 742.4 * MB, 'ISO 9660 · UDF', { mounted: true, mp: '/Volumes/Debian 13 arm64 n', days: 1, parts: [P('Piste de données 1', 'ISO 9660 · UDF · amorçable (UEFI)', '742,4 Mo')] }),
  IMG('Setup-Toolbox.dmg', 'dmg', 209.5 * MB, 'Apple UDIF · LZFSE', { mounted: true, mp: '/Volumes/Setup Toolbox', ro: false, days: 1, sha: 'a41f09c27be3d85c1190e4aa0f6b72d93c58e1f7a2b0d46e9c3517f8ab20de64', parts: [P('Apple_partition_map', 'Table de partitions', '32 Ko'), P('Setup Toolbox', 'APFS · volume monté', '209,4 Mo')] }),
  IMG('ubuntu-26.04-desktop-amd64.iso', 'iso', 6.1 * GB, 'ISO 9660 · UDF', { pin: true, days: 9, sha: '7c3e9f10b8a24d65e0f1938ac2b7d4560e1fa93c8d27b5e46019a3cf58d2e7b1', parts: [P('Piste de données 1', 'ISO 9660 · UDF · amorçable (UEFI)', '6,1 Go'), P('EFI System', 'FAT · El Torito', '5,2 Mo')] }),
  IMG('fedora-workstation-44-x86_64.iso', 'iso', 2.4 * GB, 'ISO 9660 · UDF', { days: 12, parts: [P('Piste de données 1', 'ISO 9660 · UDF', '2,4 Go')] }),
  IMG('Backup-Documents.dmg', 'dmg', 1.8 * GB, 'Apple UDIF · AES-256', { enc: true, ro: false, days: 5, pin: true, note: 'AES-256' }),
  IMG('Myst-Disc1.cue', 'cue', 698.3 * MB, 'CUE / BIN · 1 + 2 pistes', { days: 20, note: '2 pistes audio', parts: [P('Piste 01', 'Données · MODE1/2352', '612,0 Mo'), P('Piste 02', 'Audio · 44,1 kHz', '43,4 Mo'), P('Piste 03', 'Audio · 44,1 kHz', '42,9 Mo')] }),
  IMG('Install-Office.mdf', 'mdf', 703 * MB, 'MDF / MDS · Alcohol 120 %', { days: 40, note: 'Converti à la volée au montage', parts: [P('Piste 01', 'Données · MODE1/2352', '703,0 Mo')] }),
  IMG('DOS-6.22-disk1.img', 'img', 1.4 * MB, 'FAT12 · disquette 3,5"', { days: 75, parts: [P('Volume FAT12', 'Disquette 1,44 Mo', '1,4 Mo')] }),
  IMG('debian-cloud.qcow2', 'vm', 2.2 * GB, 'QCOW2 · v3', { days: 2, note: 'Via qemu-img', parts: [P('Partition 1', 'EFI System', '256,0 Mo'), P('Partition 2', 'ext4', '1,9 Go')] })
];
const SAMPLE_IMG = [['Myst-Disc2.cue', 'cue', 681.2 * MB], ['Games-Collection.mdf', 'mdf', 703 * MB], ['Retro-Game.nrg', 'nrg', 642 * MB], ['Disc-Master.ccd', 'ccd', 650 * MB], ['Ubuntu-Server.vmdk', 'vm', 3.1 * GB], ['Win-Drivers.iso', 'iso', 1.2 * GB], ['Archive-Photos.dmg', 'dmg', 4.3 * GB], ['Disquette-Utilitaires.img', 'img', 1.4 * MB]];
const SAMPLE_FOLDERS = [['Projet-Photos', 1.2 * GB, 342], ['Documents-Clients', 84.5 * MB, 128], ['Sauvegarde-Jeux', 3.4 * GB, 2210], ['Site-Web', 18.2 * MB, 96]];
const SAMPLE_FILES = [['Rapport-2026.pdf', 4.2 * MB], ['Notes-de-projet.txt', 12 * 1024], ['Présentation.key', 38.7 * MB], ['Contrat-signé.pdf', 1.1 * MB], ['Montage-final.mov', 512 * MB]];
const VOLUMES = [['NO NAME', 'USB · exFAT', 32 * GB], ['SD_BACKUP', 'Carte SD · FAT32', 16 * GB]];
const FS = ['ISOUDF', 'APFS', 'HFS+', 'ExFAT', 'MS-DOS FAT32'];
const FMTS = [['iso', '.ISO', 'ISO 9660 / UDF', 'ISO 9660 / UDF'], ['dmg', '.DMG', 'Apple UDIF', 'Apple UDIF'], ['img', '.IMG', 'Disque brut', 'Raw Disk'], ['cdr', '.CDR', 'Master CD/DVD', 'CD/DVD Master'], ['cue', '.CUE / .BIN', 'Piste brute', 'Raw Track'], ['sparse', '.SPARSE', 'Évolutif Mac', 'Growing Mac']];
const PRESETS = [['iso', 'Archive universelle (.ISO)', 'Universal Archive (.ISO)', { fmt: 'iso', fs: 'ISOUDF', enc: 'none' }], ['dmg', 'Conteneur Mac compressé (.DMG)', 'Compressed Mac Container (.DMG)', { fmt: 'dmg', fs: 'APFS', comp: 'lzfse', enc: 'none' }],
  ['vault', 'Coffre chiffré AES-256 (.DMG)', 'Encrypted AES-256 Vault (.DMG)', { fmt: 'dmg', fs: 'APFS', comp: 'lzfse', enc: 'aes256' }], ['optical', 'Master optique (.CDR / .CUE)', 'Optical Master (.CDR / .CUE)', { fmt: 'cdr', fs: 'HFS+', enc: 'none' }], ['raw', 'Disque brut (.IMG / .SPARSE)', 'Raw Disk (.IMG / .SPARSE)', { fmt: 'img', fs: 'ExFAT', enc: 'none' }]];
const COMPS = [['lzfse', 'LZFSE rapide (ULFO)', 'Fast LZFSE (ULFO)'], ['zlib', 'Zlib (UDZO)', 'Zlib (UDZO)'], ['bzip2', 'Bzip2 dense (UDBZ)', 'Compact Bzip2 (UDBZ)'], ['none', 'Aucune (lecture seule)', 'None (read-only)'], ['rw', 'Aucune (lecture / écriture)', 'None (read / write)']];
const TARGETS = [['iso', '.ISO', 'Standard universel', 'Universal standard'], ['dmg', '.DMG', 'Compressé LZFSE', 'LZFSE compressed'], ['img', '.IMG', 'Image brute', 'Raw image'], ['cdr', '.CDR', 'Master optique', 'Optical master'], ['vhd', '.VHD', 'Via qemu-img', 'Via qemu-img'], ['qcow2', '.QCOW2', 'Via qemu-img', 'Via qemu-img']];
const SHORT = [['cue', 'CUE / BIN → .ISO', 'convert', 'iso'], ['optical', 'MDF / NRG / CCD → .ISO', 'convert', 'iso'], ['dmg', 'DMG ↔ .ISO / .CDR', 'convert', 'dmg'], ['vm', 'VMDK / QCOW2 → .IMG', 'convert', 'img'], ['extract', ['Extraction sans montage', 'Extract without mounting'], 'extract', 'iso']];

/* ——— utilitaires ——— */
const fmt = n => { const fr = T(1, 0); if (n <= 0) return T('Zéro octet', 'Zero bytes'); const u = fr ? ['octets', 'Ko', 'Mo', 'Go', 'To'] : ['bytes', 'KB', 'MB', 'GB', 'TB']; let i = 0; while (n >= 1000 && i < 4) { n /= 1000; i++; } const s = !i ? String(Math.round(n)) : (i < 3 ? n.toFixed(i < 2 ? 0 : 1) : n.toFixed(1)).replace(/\.0$/, i < 3 ? '' : '.0'); return (fr ? s.replace('.', ',') : s) + ' ' + u[i]; };
const sha = s => { let a = 2166136261, out = ''; while (out.length < 64) { for (const c of s) a = Math.imul(a ^ c.charCodeAt(0), 16777619) >>> 0; out += a.toString(16).padStart(8, '0'); s += '.'; } return out.slice(0, 64); };
const shortSha = s => s.slice(0, 8) + '…' + s.slice(-4);
const base = n => n.replace(/\.[^.]+$/, '');
const tone = it => FM[it.k][1];

export function open(app) {
  css(CSS);
  return wm.open({ id: 'app:' + app.id, appId: app.id, title: app.id, w: 1100, h: 660, minw: 960, minh: 560, bare: true, cls: 'tkwin isow', build: w => build(app, w) });
}

function build(app, w) {
  const light = document.documentElement.dataset.theme === 'light';
  const st = { tab: 'lib', filter: 'all', fam: null, q: '', items: seedItems(), sel: null, busy: null, copied: false, err: null, theme: light ? 'light' : 'dark', presence: 'both', reveal: true, auto: true, cache: 1.34 * GB,
    cr: { preset: 'iso', mode: 'files', src: [], blank: 512, vol: 0, volName: 'MISO_DISC', fmt: 'iso', fs: 'ISOUDF', comp: 'lzfse', enc: 'none', pwd: '', mount: true, sha: true, lib: true, name: 'Nouvelle-Image', dir: '/Users/Shared/Demo/Desktop', work: null },
    cv: { q: [], op: 'convert', target: 'iso', dir: '/Users/Shared/Demo/Desktop', lib: true, mount: false, wav: true, run: false, cancel: false, short: 'cue' } };
  st.sel = st.items[0].id;
  const root = h('div', { class: 'tk iso' + (light ? ' sand' : '') });
  if (light) w.el.classList.add('sand');
  const bar = h('div', { class: 'iso-bar', 'data-drag': '' }), body = h('div', { class: 'iso-body' }), errBox = h('div');
  root.append(bar, errBox, body);
  const alive = () => root.isConnected;
  const pause = ms => wait(reduced() ? Math.min(ms, 40) : ms);
  const say = text => toast({ icon: icon(app.id), title: 'mISO', body: text });
  const get = id => st.items.find(i => i.id === id);
  const cur = () => get(st.sel) || visible()[0] || null;
  const mounted = () => st.items.filter(i => i.mounted);
  const setTheme = t => { st.theme = t; const l = t === 'light'; root.classList.toggle('sand', l); w.el.classList.toggle('sand', l); };
  const B = (label, cls, f, extra = {}) => h('button', { class: 'iso-b ' + (cls || ''), onclick: e => { e.stopPropagation(); sfx.click(); f(e); }, ...extra }, label);
  const fail = msg => { st.err = msg; sfx.error && sfx.error(); drawErr(); };
  const drawErr = () => errBox.replaceChildren(...(st.err ? [h('div', { class: 'iso-err', role: 'alert' }, h('span', {}, '⚠ ' + st.err), h('button', { 'aria-label': T('Fermer', 'Close'), onclick: () => { st.err = null; drawErr(); } }, '✕'))] : []));

  /* ——— fenêtres internes ——— */
  const modal = (cls, ...kids) => { const m = h('div', { class: 'iso-mod', onclick: e => e.target === m && m.remove() }, h('div', { class: 'iso-dlg ' + cls, role: 'dialog' }, ...kids)); root.append(m); return m; };
  const sheet = (title, content, ...btns) => { const m = modal('', h('h4', {}, title), content, h('div', { class: 'row' }, ...btns.map(([l, c, f]) => B(l, c, () => { if (f && f(m) === false) return; m.remove(); })))); return m; };
  const picker = (title, items, multi, ok) => {
    const sel = new Set(); let m;
    const okBtn = B(T('Ouvrir', 'Open'), 'pri', () => { if (!sel.size) return; m.remove(); ok([...sel]); }, { disabled: true });
    const list = h('div', { class: 'pl' }, ...items.map((it, i) => { const b = h('button', { class: 'iso-pk', onclick: () => { sfx.tick(); if (!multi) sel.clear(); sel.has(i) ? sel.delete(i) : sel.add(i); [...list.children].forEach((c, j) => c.classList.toggle('on', sel.has(j))); okBtn.disabled = !sel.size; if (!multi && sel.size) okBtn.click(); } }, it.tile ? h('div', { class: 'iso-tile ' + it.tone }, it.tile) : h('span', { html: IC[it.glyph], style: { width: '30px', display: 'inline-flex', justifyContent: 'center', color: 'var(--act)' } }), h('div', {}, h('b', {}, it.name), h('small', {}, it.sub)), h('em', {}, it.size)); return b; }));
    m = modal('', h('h4', {}, title), list, h('div', { class: 'row' }, B(T('Annuler', 'Cancel'), '', () => m.remove()), multi ? okBtn : null));
    return m;
  };
  const pathPicker = (title, cur, ok) => {
    const inp = h('input', { class: 'iso-in mono', value: cur, 'aria-label': title }), spots = ['Desktop', 'Documents', 'Downloads'];
    const row = h('div', { class: 'iso-g2' }, ...spots.map(s => B(s, 'md', () => { inp.value = '/Users/Shared/Demo/' + s; })));
    return sheet(title, h('div', { style: { display: 'flex', flexDirection: 'column', gap: '10px' } }, inp, row), [T('Annuler', 'Cancel')], [T('Choisir', 'Choose'), 'pri', () => { ok(inp.value.trim() || cur); }]);
  };

  /* ——— montage, éjection, SHA ——— */
  const doMount = async it => {
    if (it.mounted || st.busy) return;
    if (it.enc && !it.unlocked) {
      const pw = h('input', { class: 'iso-in', type: 'password', 'aria-label': T('Mot de passe', 'Password') }), msg = h('p', { style: { color: 'var(--dgsoft)', minHeight: '1.3em' } });
      sheet(T('Image disque chiffrée', 'Encrypted disk image'), h('div', { style: { display: 'flex', flexDirection: 'column', gap: '10px' } }, h('p', {}, T(`Saisissez le mot de passe pour monter « ${it.name} » :`, `Enter the password to mount “${it.name}”:`)), pw, msg),
        [T('Annuler', 'Cancel')], [T('Monter', 'Mount'), 'pri', () => { if (!pw.value) { msg.textContent = T('Saisissez un mot de passe.', 'Enter a password.'); return false; } it.unlocked = true; setTimeout(() => doMount(it), 60); }]);
      setTimeout(() => pw.focus(), 50); return;
    }
    st.busy = { id: it.id, p: 0, label: T('Montage…', 'Mounting…') }; drawLib();
    for (let i = 1; i <= 8; i++) { await pause(90); if (!alive()) return; st.busy.p = i / 8; drawInsp(); }
    it.mounted = true; it.mp = '/Volumes/' + (it.vol || base(it.name).replace(/[-_]/g, ' ').slice(0, 24)); it.days = 0; st.busy = null; sfx.click(); drawAll();
    if (st.reveal) say(T(`Volume monté et ouvert dans le Finder : ${it.mp}`, `Volume mounted and opened in Finder: ${it.mp}`)); else say(T(`Volume monté : ${it.mp}`, `Volume mounted: ${it.mp}`));
  };
  const eject = it => { it.mounted = false; it.mp = null; sfx.click(); drawAll(); say(T(`Volume éjecté : ${it.name}`, `Volume ejected: ${it.name}`)); };
  const ejectAll = () => { const n = mounted(); n.forEach(i => { i.mounted = false; i.mp = null; }); sfx.click(); drawAll(); say(T(`${n.length} volume(s) éjecté(s).`, `${n.length} volume(s) ejected.`)); };
  const computeSha = async it => {
    if (st.busy) return; st.busy = { id: it.id, p: 0, label: T('Calcul de l’empreinte…', 'Computing checksum…') }; drawInsp();
    for (let i = 1; i <= 12; i++) { await pause(110); if (!alive()) return; st.busy.p = i / 12; drawInsp(); }
    it.sha = sha(it.name); st.busy = null; drawLib(); say(T(`SHA-256 calculée : ${shortSha(it.sha)}`, `SHA-256 computed: ${shortSha(it.sha)}`));
  };
  const toConvert = (it, op) => {
    if (!st.cv.q.some(q => q.name === it.name)) st.cv.q.push({ name: it.name, k: it.k, bytes: it.bytes, status: 'pending', p: 0, lib: it.id });
    st.cv.op = op; st.cv.short = op === 'extract' ? 'extract' : null; st.tab = 'cv'; drawAll();
  };
  const addToLib = (name, k, bytes, fs, o = {}) => { const it = IMG(name, k, bytes, fs, { days: 0, ...o }); st.items.unshift(it); return it; };

  /* ——— menu contextuel ——— */
  const ctx = (e, it) => {
    e.preventDefault(); e.stopPropagation(); st.sel = it.id; drawLib(); closeCtx();
    const r = root.getBoundingClientRect(), item = (l, f, c) => h('button', { class: c || '', onclick: () => { closeCtx(); sfx.click(); f(); } }, l);
    const m = h('div', { class: 'iso-ctx', style: { left: Math.min(e.clientX - r.left, r.width - 230) + 'px', top: Math.min(e.clientY - r.top, r.height - 220) + 'px' } },
      ...(it.mounted ? [item(T('Éjecter le volume', 'Eject Volume'), () => eject(it)), item(T('Ouvrir Finder', 'Open Finder'), () => say(T(`Finder : ${it.mp}`, `Finder: ${it.mp}`)))] : [item(T('Monter l’image', 'Mount Image'), () => doMount(it)), item(T('Afficher dans le Finder', 'Show in Finder'), () => say(T(`Finder : ${it.name}`, `Finder: ${it.name}`)))]),
      h('hr'), item(T('Convertir…', 'Convert…'), () => toConvert(it, 'convert')), item(it.pin ? T('Désépingler', 'Unpin') : T('Épingler', 'Pin'), () => { it.pin = !it.pin; drawAll(); }), h('hr'),
      item(T('Retirer de la bibliothèque', 'Remove from library'), () => { st.items = st.items.filter(x => x !== it); if (st.sel === it.id) st.sel = null; drawAll(); }, 'dg'));
    m.dataset.ctx = '1'; root.append(m);
  };
  const closeCtx = () => root.querySelectorAll('.iso-ctx').forEach(x => x.remove());
  root.addEventListener('pointerdown', e => { if (!e.target.closest('.iso-ctx')) closeCtx(); });

  /* ——— ouverture de fichiers ——— */
  const openFile = () => picker(T('Monter un fichier', 'Mount a file'), SAMPLE_IMG.map(([n, k, b]) => ({ name: n, sub: T('Dans Téléchargements', 'In Downloads'), size: fmt(b), tile: FM[k][0], tone: FM[k][1] })), false, ([i]) => {
    const [n, k, b] = SAMPLE_IMG[i]; let it = st.items.find(x => x.name === n);
    if (!it) { it = addToLib(n, k, b, k === 'vm' ? 'VMDK · v4' : k === 'iso' ? 'ISO 9660 · UDF' : T('Format optique', 'Optical format'), { parts: [P(T('Piste 01', 'Track 01'), T('Données', 'Data'), fmt(b * .98))] }); }
    st.tab = 'lib'; st.filter = 'all'; st.fam = null; st.q = ''; st.sel = it.id; drawAll(); doMount(it);
  });

  /* ——— barre ——— */
  const drawBar = () => {
    const m = mounted(), tot = m.reduce((a, i) => a + i.bytes, 0);
    const txt = !m.length ? T('Aucune montée', 'None mounted') : m.length === 1 ? T(`1 montée · ${fmt(tot)}`, `1 mounted · ${fmt(tot)}`) : T(`${m.length} montées · ${fmt(tot)}`, `${m.length} mounted · ${fmt(tot)}`);
    bar.replaceChildren(w.el ? wm.lights(w) : '', h('b', { html: brand(app.id, 'var(--act)') }),
      h('div', { class: 'iso-seg' }, ...[['lib', 'Bibliothèque', 'Library'], ['cr', 'Créer', 'Create'], ['cv', 'Convertir', 'Convert']].map(([id, fr, en]) => h('button', { class: st.tab === id ? 'on' : '', onclick: () => { st.tab = id; sfx.tick(); closeCtx(); drawAll(); } }, T(fr, en)))),
      h('div', { class: 'iso-sp' }), h('div', { class: 'iso-stat' + (m.length ? ' on' : ''), 'aria-live': 'polite' }, h('i'), txt),
      B([ico('folderPlus'), T('Ouvrir…', 'Open…')], '', openFile), B(ico('sliders'), 'sq', settings, { 'aria-label': T('Réglages', 'Settings') }));
  };

  /* ——— bibliothèque ——— */
  const visible = () => {
    const q = st.q.trim().toLowerCase(), cut = 30;
    return st.items.filter(i => (st.filter === 'all' || (st.filter === 'mounted' && i.mounted) || (st.filter === 'pinned' && i.pin) || (st.filter === 'recent' && i.days <= cut)) && (!st.fam || FAM[i.k] === st.fam)
      && (!q || `${i.name} .${i.name.split('.').pop()} ${i.fs} ${i.mp || ''} ${i.note}`.toLowerCase().includes(q)));
  };
  const side = h('aside', { class: 'iso-side' }), center = h('div', { class: 'iso-lib' }), insp = h('aside', { class: 'iso-insp' });
  const drawSide = () => {
    const nav = (id, g, fr, en, n, okc) => h('button', { class: 'iso-row' + (st.filter === id ? ' on' : ''), onclick: () => { st.filter = id; sfx.tick(); drawLib(); } }, ico(g), h('span', {}, T(fr, en)), h('em', { class: okc && n ? 'ok' : '' }, String(n)));
    side.replaceChildren(
      h('div', {}, h('span', { class: 'iso-eb' }, T('Images disque', 'Disk Images')), h('div', { class: 'iso-nav' }, nav('all', 'disc', 'Toutes les images', 'All Images', st.items.length), nav('mounted', 'eject', 'Montées', 'Mounted', mounted().length, 1), nav('pinned', 'pin', 'Épinglées', 'Pinned', st.items.filter(i => i.pin).length), nav('recent', 'clock', 'Récentes', 'Recent', st.items.filter(i => i.days <= 30).length))),
      h('div', {}, h('span', { class: 'iso-eb' }, T('Familles de formats', 'Format Families')), h('div', { class: 'iso-fam' }, ...[['iso', 'ISO · UDF'], ['dmg', 'DMG · CDR'], ['cue', 'CUE · BIN'], ['vm', 'IMG · VM']].map(([id, l]) => h('button', { class: 'iso-pill' + (st.fam === id ? ' on' : ''), onclick: () => { st.fam = st.fam === id ? null : id; sfx.tick(); drawLib(); } }, l)))),
      h('div', { class: 'iso-grow' }),
      h('div', { class: 'iso-drop', role: 'button', tabindex: 0, onclick: openFile, onkeydown: e => e.key === 'Enter' && openFile() }, ico('disc'), h('b', {}, T('Déposez une image ou un dossier', 'Drop an image or folder')), h('small', {}, T('Image disque → montage immédiat\nDossier → nouvelle image', 'Disk image → mount immediately\nFolder → create new image'))),
      h('div', { class: 'iso-cta' }, B(T('CRÉER UNE IMAGE', 'CREATE IMAGE'), 'act lg', () => { st.tab = 'cr'; drawAll(); }), B(T('Monter un fichier…', 'Mount a file…'), 'md', openFile)));
  };
  const drawList = () => {
    const l = visible(), ej = mounted().length;
    const items = l.map(it => {
      const sub = it.mounted ? `${it.fs} · ${it.mp}` : it.note ? `${it.fs} · ${it.note}` : it.fs;
      return h('div', { class: 'iso-item' + (cur() === it ? ' sel' : ''), tabindex: 0, onclick: () => { st.sel = it.id; drawLib(); }, oncontextmenu: e => ctx(e, it), ondblclick: () => it.mounted ? say(T(`Finder : ${it.mp}`, `Finder: ${it.mp}`)) : doMount(it), onkeydown: e => e.key === 'Enter' && (st.sel = it.id, drawLib()) },
        h('div', { class: 'iso-tile ' + tone(it) }, FM[it.k][0]),
        h('div', { class: 'iso-nm' }, h('div', {}, h('b', { title: it.name }, it.name), it.pin ? h('span', { class: 'iso-pin', html: IC.pin }) : null, it.enc ? h('span', { class: 'iso-tag' }, T('Chiffrée', 'Encrypted')) : null), h('small', {}, sub)),
        h('span', { class: 'iso-sz' }, fmt(it.bytes)),
        it.mounted ? h('span', { class: 'iso-mnt' }, T('Montée', 'Mounted')) : h('button', { class: 'iso-mnt', onclick: e => { e.stopPropagation(); sfx.click(); st.sel = it.id; doMount(it); } }, T('Monter', 'Mount')));
    });
    const mnt = l.filter(i => i.mounted).length;
    center.replaceChildren(
      h('div', { class: 'iso-tools' },
        h('label', { class: 'iso-search' }, h('span', { html: IC.search, style: { display: 'flex' } }), h('input', { value: st.q, placeholder: T('Rechercher par nom, format (.ISO, .CUE, .DMG, .CHD…) ou volume', 'Search by name, format (.ISO, .CUE, .DMG, .CHD…) or volume'), 'aria-label': T('Rechercher', 'Search'), oninput: e => { st.q = e.target.value; drawList(); drawInsp(); } }), st.q ? h('button', { 'aria-label': T('Effacer', 'Clear'), onclick: () => { st.q = ''; drawLib(); } }, '✕') : null),
        B([ico('eject'), ej ? T(`Tout éjecter (${ej})`, `Eject All (${ej})`) : T('Tout éjecter', 'Eject All')], 'md', ejectAll, { disabled: !ej })),
      l.length ? h('div', { class: 'iso-list' }, ...items) : h('div', { class: 'iso-empty' }, ico('disc'), h('b', {}, st.items.length ? T('Aucune image ne correspond au filtre actif.', 'No image matches the current filter.') : T('Aucune image dans la bibliothèque', 'No disk images in the library')),
        st.items.length ? null : h('p', {}, T('Glissez-déposez une image disque (.ISO, .DMG, .IMG, .CUE, .MDF, .NRG, .VMDK…) ou cliquez sur « Monter un fichier… ».', 'Drag and drop a disk image (.ISO, .DMG, .IMG, .CUE, .MDF, .NRG, .VMDK…) or click “Mount a file…”.'))),
      h('div', { class: 'iso-foot' }, h('span', {}, l.length === 1 ? T(`1 image · ${mnt} montée`, `1 image · ${mnt} mounted`) : T(`${l.length} images · ${mnt} montées`, `${l.length} images · ${mnt} mounted`)), h('span', {}, '.ISO · .DMG · .IMG · .CDR · .CUE/.BIN · .MDF · .NRG · .CCD · .ISZ · .VHD · .QCOW2')));
  };
  const drawInsp = () => {
    const it = cur(), kv = (l, v, c = '') => h('div', {}, h('span', {}, l), h('b', { class: c, title: v }, v));
    if (!it) { insp.replaceChildren(h('div', { class: 'iso-none' }, T('Sélectionnez une image pour voir ses détails, ses partitions et ses actions.', 'Select an image to inspect its details, partitions and actions.'))); return; }
    const busy = st.busy && st.busy.id === it.id ? st.busy : null, ext = it.name.split('.').pop().toUpperCase();
    insp.replaceChildren(
      h('div', { class: 'hd' }, h('div', { class: 'iso-tile ac' }, FM[it.k][0]), h('div', {}, h('b', { title: it.name }, it.name), h('small', { title: it.name }, h('bdo', { dir: 'ltr' }, '~/Downloads/' + it.name)))),
      h('div', { class: 'iso-kv' }, kv(T('État', 'Status'), it.mounted ? T('Montée', 'Mounted') : T('Non montée', 'Not mounted'), it.mounted ? 'ok' : ''), kv('Format', `.${ext} · ${it.fs}`), kv(T('Taille', 'Size'), fmt(it.bytes), 'ac'),
        kv(T('Accès', 'Access'), it.mounted ? (it.ro ? T('Lecture seule', 'Read-only') : T('Lecture / Écriture', 'Read / Write')) : T('Non montée', 'Not mounted')), kv('Volume', it.mp || '—', 'mono'),
        h('div', {}, h('span', {}, 'SHA-256'), it.sha ? h('button', { class: 'sha', title: it.sha, style: st.copied ? { color: 'var(--oksoft)' } : {}, onclick: () => { try { navigator.clipboard.writeText(it.sha); } catch (e) { } st.copied = true; sfx.tick(); drawInsp(); setTimeout(() => { st.copied = false; alive() && drawInsp(); }, 2000); } }, st.copied ? T('Empreinte SHA-256 copiée', 'SHA-256 checksum copied') : shortSha(it.sha)) : h('i', {}, T('Non calculée', 'Not computed')))),
      h('div', { class: 'iso-parts' }, h('span', { class: 'iso-eb', style: { margin: 0 } }, T(`Partitions et pistes (${it.parts.length})`, `Partitions & Tracks (${it.parts.length})`)),
        it.parts.length ? h('div', { class: 'l' }, ...it.parts.map(p => h('div', { class: 'iso-part' }, h('div', {}, h('b', {}, p.label), h('small', {}, p.detail)), h('span', {}, p.size)))) : h('div', { class: 'iso-part none' }, T('Inspectez ou montez l’image pour lire ses pistes.', 'Inspect or mount the image to list tracks.'))),
      ...(busy ? [h('div', { class: 'iso-prog', role: 'progressbar', 'aria-label': busy.label }, h('i', { style: { width: Math.round(busy.p * 100) + '%' } }))] : []),
      h('div', { class: 'iso-acts' }, it.mounted ? B(T('Éjecter le volume', 'Eject Volume'), 'md', () => eject(it)) : B(T('MONTER L’IMAGE', 'MOUNT IMAGE'), 'pri lg', () => doMount(it), { disabled: !!st.busy }),
        h('div', { class: 'iso-g2' }, B(T('Ouvrir Finder', 'Open Finder'), 'md', () => say(it.mounted ? T(`Finder : ${it.mp}`, `Finder: ${it.mp}`) : T(`Finder : ~/Downloads/${it.name}`, `Finder: ~/Downloads/${it.name}`))), B(T('Convertir…', 'Convert…'), 'md', () => toConvert(it, 'convert')),
          B(T('Vérifier SHA', 'Verify SHA'), 'md', () => computeSha(it), { disabled: !!st.busy }), B(T('Extraire…', 'Extract…'), 'md', () => toConvert(it, 'extract')))));
  };
  const drawLib = () => { drawBar(); drawSide(); drawList(); drawInsp(); };

  /* ——— Créer ——— */
  const cr = st.cr, crSide = h('aside', { class: 'iso-side' }), crWork = h('div', { class: 'iso-work' });
  const destPath = () => `${cr.dir}/${cr.name}.${EXT[cr.fmt]}`;
  const crSummary = () => cr.mode === 'blank' ? T(`Image vierge (${cr.blank} Mo) → .${cr.fmt.toUpperCase()}`, `Blank image (${cr.blank} MB) → .${cr.fmt.toUpperCase()}`)
    : cr.mode === 'volume' ? T(`Volume : ${VOLUMES[cr.vol][0]} (${fmt(VOLUMES[cr.vol][2])}) → .${cr.fmt.toUpperCase()}`, `Volume: ${VOLUMES[cr.vol][0]} (${fmt(VOLUMES[cr.vol][2])}) → .${cr.fmt.toUpperCase()}`)
      : T(`Source : ${cr.src.length} élément${cr.src.length === 1 ? '' : 's'} (${fmt(cr.src.reduce((a, s) => a + s.bytes, 0))}) → .${cr.fmt.toUpperCase()}`, `Source: ${cr.src.length} item${cr.src.length === 1 ? '' : 's'} (${fmt(cr.src.reduce((a, s) => a + s.bytes, 0))}) → .${cr.fmt.toUpperCase()}`);
  const applyPreset = id => { const p = PRESETS.find(x => x[0] === id); cr.preset = id; Object.assign(cr, { comp: 'lzfse', enc: 'none', ...p[3] }); sfx.tick(); drawCr(); };
  const addSrc = dir => picker(dir ? T('Ajouter un dossier', 'Add a folder') : T('Ajouter des fichiers', 'Add files'),
    (dir ? SAMPLE_FOLDERS.map(([n, b, c]) => ({ name: n, sub: T(`${c} éléments`, `${c} items`), size: fmt(b), glyph: 'folder' })) : SAMPLE_FILES.map(([n, b]) => ({ name: n, sub: T('Document', 'Document'), size: fmt(b), glyph: 'doc' }))), !dir, ids => {
      ids.forEach(i => { const s = dir ? SAMPLE_FOLDERS[i] : SAMPLE_FILES[i]; if (!cr.src.some(x => x.name === s[0])) cr.src.push({ name: s[0], dir, bytes: s[1], count: dir ? s[2] : 1 }); }); st.err = null; drawErr(); drawCr();
    });
  const runCreate = async () => {
    if (cr.work) return;
    if (cr.mode === 'files' && !cr.src.length) return fail(T('Ajoutez au moins un dossier ou un fichier source.', 'Add at least one source folder or file.'));
    if ((cr.fmt === 'dmg' || cr.fmt === 'sparse') && cr.enc !== 'none' && !cr.pwd) return fail(T('Saisissez un mot de passe pour activer le chiffrement.', 'Enter a password to enable encryption.'));
    st.err = null; drawErr();
    cr.work = { p: 0, label: T('Création de l’image…', 'Creating image…') }; drawCr();
    for (let i = 1; i <= 20; i++) { await pause(110); if (!alive()) return; cr.work.p = i / 20; cr.work.label = i < 14 ? T('Copie des fichiers…', 'Copying files…') : i < 19 ? T('Finalisation de l’image…', 'Finalizing image…') : T('Empreinte SHA-256…', 'SHA-256 checksum…'); drawCr(); }
    const raw = cr.mode === 'blank' ? cr.blank * MB : cr.mode === 'volume' ? VOLUMES[cr.vol][2] * .4 : cr.src.reduce((a, s) => a + s.bytes, 0);
    const bytes = Math.max(1 * MB, Math.round(raw * (cr.fmt === 'dmg' ? (cr.comp === 'lzfse' ? .62 : cr.comp === 'zlib' ? .55 : cr.comp === 'bzip2' ? .5 : 1) : 1.02)));
    const name = `${cr.name}.${EXT[cr.fmt]}`; cr.work = null;
    if (cr.lib) { const it = addToLib(name, KIND[cr.fmt], bytes, cr.fmt === 'iso' ? 'ISO 9660 · UDF' : cr.fmt === 'dmg' ? 'Apple UDIF · ' + (cr.enc !== 'none' ? 'AES-' + cr.enc.slice(3) : cr.comp.toUpperCase()) : cr.fmt === 'cue' ? 'CUE / BIN' : cr.fs, { enc: cr.enc !== 'none' && (cr.fmt === 'dmg' || cr.fmt === 'sparse'), note: cr.enc !== 'none' ? 'AES-' + cr.enc.slice(3) : '', ro: cr.fmt === 'iso', sha: cr.sha ? sha(name) : null, vol: cr.volName, parts: [P(cr.volName, cr.fs, fmt(bytes))], unlocked: true }); st.sel = it.id; if (cr.mount) { it.mounted = true; it.mp = '/Volumes/' + cr.volName; } }
    sfx.click(); drawAll(); toast({ icon: icon(app.id), title: 'mISO', body: T(`Image créée : ${name}`, `Image created: ${name}`), onclick: () => { st.tab = 'lib'; drawAll(); } });
  };
  const ck = (label, on, f) => { const b = h('button', { class: 'iso-ck' + (on ? ' on' : ''), role: 'checkbox', 'aria-checked': String(!!on), onclick: () => { sfx.tick(); f(!on); } }, h('i'), label); return b; };
  const drawCr = () => {
    crSide.replaceChildren(h('div', {}, h('span', { class: 'iso-eb' }, T('Préréglages rapides', 'Quick Presets')), h('div', { class: 'iso-nav' }, ...PRESETS.map(([id, fr, en]) => h('button', { class: 'iso-row' + (cr.preset === id ? ' on' : ''), onclick: () => applyPreset(id) }, h('span', { style: { whiteSpace: 'normal' } }, T(fr, en)))))), h('div', { class: 'iso-grow' }),
      h('div', { class: 'iso-note' }, h('b', {}, T('Aucun fichier d’origine n’est modifié.', 'Original files are never modified.')), h('small', {}, T('La création copie les sources dans la nouvelle image disque.', 'Creation copies your sources into the new disk image.'))));
    const src = cr.mode === 'files' ? h('div', { style: { display: 'contents' } },
      h('div', { class: 'iso-src' }, cr.src.length ? cr.src.map(s => h('div', { class: 'iso-srow' }, h('span', { html: IC[s.dir ? 'folder' : 'doc'], style: { display: 'flex' } }), h('div', {}, h('b', {}, s.name), h('small', {}, (s.dir ? T(`${s.count} éléments · `, `${s.count} items · `) : '') + fmt(s.bytes))), h('button', { class: 'x', 'aria-label': T('Retirer', 'Remove'), onclick: () => { cr.src = cr.src.filter(x => x !== s); drawCr(); } }, T('Retirer', 'Remove')))) : h('div', { class: 'em' }, ico('folderPlus'), T('Ajoutez un dossier ou des fichiers, ou déposez-les ici.', 'Add a folder or files, or drop them here.'))),
      h('div', { class: 'iso-2' }, B(T('Ajouter un dossier…', 'Add Folder…'), 'md', () => addSrc(true)), B(T('Ajouter des fichiers…', 'Add Files…'), 'md', () => addSrc(false))))
      : cr.mode === 'blank' ? h('div', { class: 'iso-src', style: { padding: '14px', gap: '6px', justifyContent: 'flex-start' } }, h('label', { class: 'iso-lb' }, T('Capacité de l’image vierge (Mo)', 'Blank image capacity (MB)')), h('input', { class: 'iso-in', type: 'number', min: 1, step: 64, value: cr.blank, 'aria-label': T('Capacité en Mo', 'Capacity in MB'), oninput: e => { cr.blank = Math.max(1, +e.target.value || 1); sumEl.textContent = crSummary(); } }))
        : h('div', { class: 'iso-src', style: { padding: '14px', gap: '6px', justifyContent: 'flex-start' } }, h('label', { class: 'iso-lb' }, T('Volume source à capturer', 'Source volume to capture')), h('select', { class: 'iso-sel', 'aria-label': T('Volume source', 'Source volume'), onchange: e => { cr.vol = +e.target.value; sumEl.textContent = crSummary(); } }, ...VOLUMES.map((v, i) => h('option', { value: i, selected: cr.vol === i }, `${v[0]} · ${v[1]} · ${fmt(v[2])}`))));
    const sumEl = h('div', { class: 'sm' }, crSummary()), destIn = h('input', { class: 'iso-in mono', value: destPath(), 'aria-label': T('Enregistrer sous', 'Save as'), onchange: e => { const v = e.target.value, i = v.lastIndexOf('/'); if (i > 0) cr.dir = v.slice(0, i); cr.name = base(v.slice(i + 1)) || cr.name; } });
    const sel = (opts, val, fn, dis, aria) => h('select', { class: 'iso-sel', disabled: dis, 'aria-label': aria, onchange: e => fn(e.target.value) }, ...opts.map(([v, l]) => h('option', { value: v, selected: v === val }, l)));
    const encOn = cr.fmt === 'dmg' || cr.fmt === 'sparse';
    crWork.replaceChildren(h('div', {}, h('h2', {}, T('Créer une image disque', 'Create a Disk Image')), h('p', {}, T('Empaquetez un dossier, créez un volume vierge ou capturez un volume existant dans le format de votre choix.', 'Package a folder, create a blank volume or capture an existing volume in your chosen format.'))),
      h('div', { class: 'iso-cols' },
        h('div', { class: 'iso-pn' }, h('h3', {}, T('1. Source et destination', '1. Source & Destination')),
          h('div', { class: 'iso-mode' }, ...[['files', 'Dossier / fichiers', 'Folder / Files'], ['blank', 'Image vierge', 'Blank Image'], ['volume', 'Depuis un volume', 'From Volume']].map(([id, fr, en]) => h('button', { class: cr.mode === id ? 'on' : '', onclick: () => { cr.mode = id; sfx.tick(); drawCr(); } }, T(fr, en)))), src,
          h('div', {}, h('label', { class: 'iso-lb' }, T('Enregistrer sous', 'Save As')), h('div', { class: 'iso-fld' }, h('div', {}, destIn), B(T('Choisir…', 'Choose…'), 'md', () => pathPicker(T('Enregistrer sous', 'Save As'), cr.dir, v => { cr.dir = v; drawCr(); }), { style: { minHeight: '36px' } })))),
        h('div', { class: 'iso-pn' }, h('h3', {}, T('2. Format et options', '2. Format & Options')),
          h('div', { class: 'iso-fmt' }, ...FMTS.map(([id, l, fr, en]) => h('button', { class: 'iso-card' + (cr.fmt === id ? ' on' : ''), onclick: () => { cr.fmt = id; if (id === 'iso') cr.fs = 'ISOUDF'; else if (cr.fs === 'ISOUDF') cr.fs = 'APFS'; if (id !== 'dmg' && id !== 'sparse') cr.enc = 'none'; sfx.tick(); drawCr(); } }, h('b', {}, l), h('small', {}, T(fr, en))))),
          h('div', {}, h('label', { class: 'iso-lb' }, T('Nom du volume', 'Volume Name')), h('input', { class: 'iso-in', value: cr.volName, 'aria-label': T('Nom du volume', 'Volume name'), oninput: e => { cr.volName = e.target.value; } })),
          h('div', { class: 'iso-2' }, h('div', {}, h('label', { class: 'iso-lb' }, T('Système de fichiers', 'File System')), sel(FS.map(f => [f, f]), cr.fs, v => { cr.fs = v; }, false, T('Système de fichiers', 'File system'))), h('div', {}, h('label', { class: 'iso-lb' }, T('Compression', 'Compression')), sel(COMPS.map(([v, fr, en]) => [v, T(fr, en)]), cr.comp, v => { cr.comp = v; }, cr.fmt !== 'dmg', T('Compression', 'Compression')))),
          encOn ? h('div', { class: 'iso-2' }, h('div', {}, h('label', { class: 'iso-lb' }, T('Chiffrement', 'Encryption')), sel([['none', T('Aucun', 'None')], ['aes128', 'AES-128'], ['aes256', 'AES-256']], cr.enc, v => { cr.enc = v; drawCr(); }, false, T('Chiffrement', 'Encryption'))),
            cr.enc !== 'none' ? h('div', {}, h('label', { class: 'iso-lb' }, T('Mot de passe du chiffrement', 'Encryption Password')), h('input', { class: 'iso-in', type: 'password', value: cr.pwd, 'aria-label': T('Mot de passe', 'Password'), oninput: e => { cr.pwd = e.target.value; } })) : null) : null,
          h('div', { class: 'iso-cks' }, ck(T('Monter l’image automatiquement après création', 'Mount image automatically after creation'), cr.mount, v => { cr.mount = v; drawCr(); }), ck(T('Calculer et enregistrer l’empreinte SHA-256', 'Compute and save SHA-256 checksum'), cr.sha, v => { cr.sha = v; drawCr(); }), ck(T('Ajouter à la bibliothèque mISO', 'Add to mISO library'), cr.lib, v => { cr.lib = v; drawCr(); })))),
      h('div', { class: 'iso-bot' }, cr.work ? h('div', { class: 'pg' }, h('div', {}, h('span', {}, cr.work.label), h('b', {}, Math.round(cr.work.p * 100) + ' %')), h('div', { class: 'iso-prog', role: 'progressbar' }, h('i', { style: { width: Math.round(cr.work.p * 100) + '%' } }))) : sumEl,
        h('div', { class: 'iso-sp' }), B(T('Réinitialiser', 'Reset'), 'lg', () => { cr.src = []; cr.pwd = ''; st.err = null; drawErr(); drawCr(); }, { disabled: !!cr.work }), B(T('CRÉER L’IMAGE', 'CREATE IMAGE'), 'act lg', runCreate, { disabled: !!cr.work })));
  };

  /* ——— Convertir ——— */
  const cv = st.cv, cvSide = h('aside', { class: 'iso-side' }), cvWork = h('div', { class: 'iso-work' });
  const addImages = () => picker(T('Ajouter des images', 'Add Images'), SAMPLE_IMG.map(([n, k, b]) => ({ name: n, sub: T('Dans Téléchargements', 'In Downloads'), size: fmt(b), tile: FM[k][0], tone: FM[k][1] })), true, ids => {
    ids.forEach(i => { const [n, k, b] = SAMPLE_IMG[i]; if (!cv.q.some(x => x.name === n)) cv.q.push({ name: n, k, bytes: b, status: 'pending', p: 0 }); }); drawCv();
  });
  const runCv = async () => {
    if (cv.run || !cv.q.length) return; cv.run = true; cv.cancel = false; cv.q.forEach(q => { q.status = 'pending'; q.p = 0; q.out = null; }); drawCv();
    for (const q of cv.q) {
      if (cv.cancel) break; q.status = 'running';
      for (let i = 1; i <= 10; i++) { await pause(cv.op === 'verify' ? 120 : 150); if (!alive()) return; if (cv.cancel) break; q.p = i / 10; drawCvQ(); updPg(); }
      if (cv.cancel) { q.status = 'pending'; q.p = 0; break; }
      q.status = 'done'; q.p = 1;
      if (cv.op === 'convert') {
        const nm = `${base(q.name)}.${EXT[cv.target]}`, k = KIND[cv.target], bytes = q.bytes * (cv.target === 'dmg' ? .7 : cv.target === 'qcow2' ? .55 : 1); q.out = nm;
        if (cv.lib) { const it = addToLib(nm, k, bytes, cv.target === 'iso' ? 'ISO 9660 · UDF' : cv.target === 'dmg' ? 'Apple UDIF · LZFSE' : cv.target === 'img' ? T('Disque brut', 'Raw disk') : cv.target.toUpperCase(), { sha: sha(nm), parts: [P(T('Piste de données 1', 'Data track 1'), T('Converti par mISO', 'Converted by mISO'), fmt(bytes))] }); if (cv.mount && ['iso', 'dmg', 'img', 'cdr'].includes(cv.target)) { it.mounted = true; it.mp = '/Volumes/' + base(nm).replace(/[-_]/g, ' ').slice(0, 24); } }
      } else if (cv.op === 'verify') { q.sha = sha(q.name); const lib = st.items.find(x => x.name === q.name); if (lib) lib.sha = q.sha; }
      else q.out = base(q.name);
      drawCvQ();
    }
    cv.run = false; const done = cv.q.filter(q => q.status === 'done').length; sfx.click(); drawAll();
    if (cv.cancel) say(T('Opération annulée.', 'Operation cancelled.')); else say(cv.op === 'convert' ? T(`${done} image(s) convertie(s) dans ${cv.dir}`, `${done} image(s) converted in ${cv.dir}`) : cv.op === 'extract' ? T(`Contenu extrait dans ${cv.dir}`, `Contents extracted to ${cv.dir}`) : T(`${done} empreinte(s) SHA-256 calculée(s).`, `${done} SHA-256 checksum(s) computed.`));
  };
  const cvList = h('div', { class: 'iso-q' }), pg = { t: h('span'), p: h('b'), i: h('i') };
  const updPg = () => { const d = cv.q.filter(q => q.status === 'done').length, tot = cv.q.length ? Math.round(cv.q.reduce((a, q) => a + q.p, 0) / cv.q.length * 100) : 0; pg.t.textContent = T(`${d} / ${cv.q.length} · en cours…`, `${d} / ${cv.q.length} · working…`); pg.p.textContent = tot + ' %'; pg.i.style.width = tot + '%'; };
  const stLabel = q => q.status === 'done' ? T('Terminé', 'Done') : q.status === 'running' ? T(`En cours · ${Math.round(q.p * 100)} %`, `Running · ${Math.round(q.p * 100)}%`) : T('En attente', 'Pending');
  const drawCvQ = () => {
    cvList.replaceChildren(...(cv.q.length ? cv.q.map(q => h('div', { class: 'iso-qr' }, h('div', { class: 'iso-tile ' + FM[q.k][1], style: { width: '30px', height: '30px', fontSize: '10px' } }, FM[q.k][0]),
      h('div', {}, h('b', {}, q.name), h('small', {}, q.sha ? 'SHA-256 ' + shortSha(q.sha) : `.${q.name.split('.').pop().toUpperCase()} · ${fmt(q.bytes)}` + (q.out && cv.op === 'convert' ? ` → ${q.out}` : ''))),
      h('span', { class: 'iso-st ' + (q.status === 'running' ? 'run' : q.status === 'done' ? 'done' : '') }, stLabel(q)),
      cv.run ? null : h('button', { class: 'x', style: { background: 'none', color: 'var(--tm)', padding: '3px 6px' }, 'aria-label': T('Retirer', 'Remove'), onclick: () => { cv.q = cv.q.filter(x => x !== q); drawCv(); } }, '✕'))) : [h('div', { class: 'em' }, ico('refresh'), T('Ajoutez ou déposez une ou plusieurs images à convertir, extraire ou vérifier.', 'Add or drop one or more images to convert, extract or verify.'))]));
  };
  const drawCv = () => {
    cvSide.replaceChildren(h('div', {}, h('span', { class: 'iso-eb' }, T('Conversions courantes', 'Common Conversions')), h('div', { class: 'iso-nav' }, ...SHORT.map(([id, l, op, tg]) => h('button', { class: 'iso-row' + (cv.short === id ? ' on' : ''), onclick: () => { cv.short = id; cv.op = op; cv.target = tg; sfx.tick(); drawCv(); } }, h('span', {}, Array.isArray(l) ? T(l[0], l[1]) : l))))), h('div', { class: 'iso-grow' }),
      h('div', { class: 'iso-note' }, h('b', {}, T('Fichiers sources préservés.', 'Source files are kept untouched.')), h('small', {}, T('Chaque conversion produit un nouveau fichier dans le dossier cible.', 'Each conversion writes a new file in the destination folder.'))));
    const opb = (id, fr, en) => h('button', { class: cv.op === id ? 'on' : '', disabled: cv.run, onclick: () => { cv.op = id; cv.short = null; sfx.tick(); drawCv(); } }, T(fr, en));
    const cta = cv.op === 'convert' ? T('LANCER LA CONVERSION', 'START CONVERSION') : cv.op === 'extract' ? T('EXTRAIRE LE CONTENU', 'EXTRACT CONTENTS') : T('VÉRIFIER L’INTÉGRITÉ', 'VERIFY INTEGRITY');
    drawCvQ(); updPg();
    cvWork.replaceChildren(h('div', {}, h('h2', {}, T('Convertir et extraire des images disque', 'Convert & Extract Disk Images')), h('p', {}, T('Transformez un format propriétaire ou virtuel vers .ISO, .DMG, .IMG ou extrayez directement son contenu.', 'Convert proprietary or virtual formats to .ISO, .DMG, .IMG or extract their contents directly.'))),
      h('div', { class: 'iso-cols' },
        h('div', { class: 'iso-pn' }, h('h3', {}, T(`1. File d’images source (${cv.q.length})`, `1. Source Queue (${cv.q.length})`)), cvList, h('div', { class: 'iso-2' }, B(T('Ajouter des images…', 'Add Images…'), 'md', addImages, { disabled: cv.run }), B(T('Vider la file', 'Clear Queue'), 'md', () => { cv.q = []; drawCv(); }, { disabled: cv.run || !cv.q.length }))),
        h('div', { class: 'iso-pn' }, h('h3', {}, T('2. Opération et cible', '2. Operation & Target')),
          h('div', { class: 'iso-op' }, opb('convert', 'Convertir', 'Convert'), opb('extract', 'Extraire le contenu', 'Extract Contents'), opb('verify', 'Vérifier SHA-256', 'Verify SHA-256')),
          cv.op === 'convert' ? h('div', { class: 'iso-fmt' }, ...TARGETS.map(([id, l, fr, en]) => h('button', { class: 'iso-card' + (cv.target === id ? ' on' : ''), disabled: cv.run, onclick: () => { cv.target = id; cv.short = null; sfx.tick(); drawCv(); } }, h('b', {}, l), h('small', {}, T(fr, en)))))
            : h('div', { class: 'iso-hint' }, cv.op === 'extract' ? T('Le contenu de chaque image est copié dans un dossier du dossier de destination, sans montage.', 'The contents of each image are copied into a folder inside the destination folder, without mounting.') : T('mISO calcule l’empreinte SHA-256 de chaque image de la file et l’enregistre dans la bibliothèque.', 'mISO computes the SHA-256 checksum of every image in the queue and saves it to the library.')),
          cv.op !== 'verify' ? h('div', {}, h('label', { class: 'iso-lb' }, T('Dossier de destination', 'Destination Folder')), h('div', { class: 'iso-fld' }, h('div', {}, h('input', { class: 'iso-in mono', value: cv.dir, 'aria-label': T('Dossier de destination', 'Destination folder'), onchange: e => { cv.dir = e.target.value || cv.dir; } })), B(T('Choisir…', 'Choose…'), 'md', () => pathPicker(T('Dossier de destination', 'Destination Folder'), cv.dir, v => { cv.dir = v; drawCv(); }), { style: { minHeight: '36px' } }))) : null,
          cv.op === 'convert' ? h('div', { class: 'iso-cks' }, ck(T('Ajouter les images converties à la bibliothèque', 'Add converted images to library'), cv.lib, v => { cv.lib = v; drawCv(); }), ck(T('Monter automatiquement après conversion', 'Mount automatically after conversion'), cv.mount, v => { cv.mount = v; drawCv(); }), ck(T('Extraire aussi les pistes audio (.WAV) des .CUE', 'Also extract .WAV audio tracks from .CUE sheets'), cv.wav, v => { cv.wav = v; drawCv(); })) : null)),
      h('div', { class: 'iso-bot' }, cv.run ? h('div', { class: 'pg' }, h('div', {}, pg.t, pg.p), h('div', { class: 'iso-prog', role: 'progressbar' }, pg.i)) : h('div', { class: 'sm' }, cv.q.length ? T(`${cv.q.length} image(s) dans la file`, `${cv.q.length} image(s) in the queue`) : ''),
        h('div', { class: 'iso-sp' }), cv.run ? B(T('Annuler', 'Cancel'), 'lg', () => { cv.cancel = true; }) : null, B(cta, 'act lg', runCv, { disabled: cv.run || !cv.q.length })));
  };

  /* ——— réglages et À propos ——— */
  const swt = (on, f) => { const b = h('button', { class: 'iso-sw' + (on ? ' on' : ''), role: 'switch', 'aria-checked': String(!!on), onclick: () => { on = !on; b.classList.toggle('on', on); b.setAttribute('aria-checked', String(on)); sfx.tick(); f(on); } }, h('i')); return b; };
  const segs = (opts, val, f) => { const d = h('div', { class: 'iso-seg', style: { margin: 0 } }); const paint = () => [...d.children].forEach((b, i) => b.classList.toggle('on', opts[i][0] === val)); opts.forEach(([v, l]) => d.append(h('button', { onclick: () => { val = v; sfx.tick(); paint(); f(v); } }, l))); paint(); return d; };
  const row = (a, b, ctl) => h('div', { class: 'r' }, h('div', {}, h('b', {}, a), b ? h('small', {}, b) : null), ctl);
  const settings = () => {
    const cacheTxt = h('small', {}, T(`${fmt(st.cache)} utilisés dans ~/Library/Caches/mISO`, `${fmt(st.cache)} used in ~/Library/Caches/mISO`));
    const upd = h('small', {}, T('Version installée : ', 'Installed version: ') + (app.version || '1.0.0'));
    const m = modal('', h('h4', {}, T('Réglages — mISO', 'Settings — mISO')), h('div', { class: 'iso-set' },
      h('div', { class: 'g' }, h('h5', {}, T('Général et apparence', 'General & Appearance')),
        row(T('Présence système', 'System Presence'), T('Affichage dans le Dock et la barre de menus', 'Show in Dock and menu bar'), segs([['both', T('Les deux', 'Both')], ['dock', 'Dock'], ['menubar', T('Barre menus', 'Menu Bar')]], st.presence, v => { st.presence = v; })),
        row(T('Thème', 'Theme'), null, segs([['dark', T('Sombre', 'Dark')], ['light', T('Clair', 'Light')]], st.theme, v => setTheme(v))),
        row(T('Langue de l’interface', 'Interface Language'), T('Suit la langue du site.', 'Follows the site language.'), h('span', { class: 'ok' }, T('Français', 'English')))),
      h('div', { class: 'g' }, h('h5', {}, T('Intégration Finder et montage', 'Finder Integration & Mounting')),
        row(T('Menu contextuel Finder (1er niveau)', 'Finder Context Menu (Top Level)'), T('Extension FinderSync · Monter / Convertir / Créer au clic droit', 'FinderSync Extension · Mount / Convert / Create on right-click'), h('div', { style: { display: 'flex', gap: '8px', alignItems: 'center' } }, h('span', { class: 'ok' }, '✓ ' + T('Active', 'Active')), B(T('Extensions…', 'Extensions…'), 'md', () => say(T('Réglages Système › Extensions (démonstration).', 'System Settings › Extensions (demo).'))))),
        row(T('Service système macOS (Actions rapides)', 'macOS System Service (Quick Actions)'), T('Enregistré dans macOS Services pour tous les formats reconnus', 'Registered in macOS Services for all supported formats'), h('span', { class: 'ok' }, T('Enregistré', 'Registered'))),
        row(T('Ouvrir le volume dans le Finder après montage', 'Reveal volume in Finder after mounting'), null, swt(st.reveal, v => { st.reveal = v; })),
        row(T('Cache des conversions à la volée (.CUE, .MDF, .NRG)', 'On-the-fly conversion cache (.CUE, .MDF, .NRG)'), null, B(T('Vider le cache', 'Clear Cache'), 'md', () => { st.cache = 0; cacheTxt.textContent = T('0 octet utilisé dans ~/Library/Caches/mISO', '0 bytes used in ~/Library/Caches/mISO'); say(T('Cache vidé.', 'Cache cleared.')); })), h('div', {}, cacheTxt)),
      h('div', { class: 'g' }, h('h5', {}, T('Moteurs de formats détectés', 'Detected Format Engines')),
        ...[['macOS hdiutil / diskutil', '.ISO .DMG .IMG .CDR .TOAST .SPARSE', 'b'], ['Swift (CUE/MDF/NRG/ISZ/ECM)', '.CUE/.BIN .MDF .NRG .CCD .ISZ .ECM', 'b'], ['qemu-img (VHD/VMDK/QCOW2)', '.VHD .VHDX .VMDK .QCOW2 .VDI', 'd'], ['7zz (extraction NTFS/ext4)', '.ISO .UDF .DMG .VHD .WIM .NTFS', 'd'], ['chdman (MAME .CHD)', '.CHD', 'o'], ['xorriso (ISO amorçables)', 'El Torito / UEFI', 'o']].map(([n, s, k]) => row(n, s, h('span', { class: k === 'o' ? 'wn' : 'ok' }, k === 'b' ? T('Intégré', 'Built-in') : k === 'd' ? T('Détecté', 'Detected') : T('Optionnel', 'Optional')))),
        B(T('Actualiser', 'Refresh'), 'md', () => say(T('Moteurs actualisés : 4 disponibles, 2 optionnels.', 'Engines refreshed: 4 available, 2 optional.')), { style: { alignSelf: 'flex-start' } })),
      h('div', { class: 'g' }, h('h5', {}, T('Mises à jour', 'Updates')),
        row(T('Installer automatiquement les mises à jour', 'Install updates automatically'), T('Vérification quotidienne · signature Developer ID contrôlée', 'Daily check · Developer ID signature verified'), swt(st.auto, v => { st.auto = v; })),
        row(upd, null, B(T('Rechercher une mise à jour', 'Check for Updates'), 'md', async e => { const b = e.currentTarget; b.disabled = true; b.textContent = T('Recherche…', 'Checking…'); await pause(900); if (!b.isConnected) return; b.disabled = false; b.textContent = T('Rechercher une mise à jour', 'Check for Updates'); say(T('mISO est à jour.', 'mISO is up to date.')); }))), ),
      h('div', { class: 'row' }, B(T('À propos de mISO', 'About mISO'), '', () => { m.remove(); about(); }), B(T('Fermer', 'Close'), 'pri', () => m.remove())));
    m.firstChild.style.width = 'min(620px,94%)';
  };
  const about = () => modal('iso-about', h('img', { src: icon(app.id), alt: '' }), h('h4', { html: brand(app.id, 'var(--act)') }), h('p', {}, T('Version ', 'Version ') + (app.version || '1.0.0')),
    h('p', {}, T('Créez, montez, convertissez et inspectez vos images disque dans tous les formats courants sur macOS.', 'Create, mount, convert and inspect your disk images in all common formats on macOS.')), h('p', { style: { fontSize: '12px' } }, T('Licence MIT. © 2026 Starbudweiser. Fait partie du DESKTOP MAC TOOLKIT.', 'MIT License. © 2026 Starbudweiser. Part of the DESKTOP MAC TOOLKIT.')),
    h('div', { class: 'row', style: { justifyContent: 'center' } }, B(T('Fermer', 'Close'), 'pri', () => root.querySelector('.iso-mod')?.remove())));

  /* ——— assemblage ——— */
  const libView = [side, center, insp], crView = [crSide, crWork], cvView = [cvSide, cvWork];
  const drawAll = () => {
    closeCtx(); drawBar();
    if (st.tab === 'lib') { body.replaceChildren(...libView); drawSide(); drawList(); drawInsp(); }
    else if (st.tab === 'cr') { body.replaceChildren(...crView); drawCr(); }
    else { body.replaceChildren(...cvView); drawCv(); }
  };
  on('lang', () => alive() && drawAll());
  drawAll(); drawErr();
  return root;
}
