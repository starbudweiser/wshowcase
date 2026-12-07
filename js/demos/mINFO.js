/* Réplique interactive de mINFO 1.1.0 : inspecteur de fichiers vidéo, audio et image.
   Vues Essentiel / Complet / Brut, comparaison A/B, export, réglages (thème, police très lisible, tailles, VFR, unités).
   Textes repris de Sources/mINFOCore/L10n.swift, mesures et couleurs de Sources/mINFO (Flat Round 12). Fichiers fictifs : rien n'est lu ni écrit. */
import { h, css, wm, sfx, brand, toast, icon, download } from './kit.js';
import { win } from './tk.js';
import { lang } from '../i18n.js';

const CSS = 'css/demos/mINFO.css';

export function open(app) {
  css(CSS);
  return win(app, 1140, 700, w => {
    const st = { files: [], sel: 0, view: 'ess', cmp: false, a: 0, b: 1, diffOnly: false, q: '', theme: 'auto', legible: false, text: 1, zoom: 1, vfr: true, binary: false };
    const fr = () => lang() === 'fr';
    const t = (a, b) => (fr() ? a : b);
    const dec = s => (fr() ? String(s).replace('.', ',') : String(s));
    const bytes = n => {
      const base = st.binary ? 1024 : 1000;
      const u = st.binary ? (fr() ? ['o', 'Kio', 'Mio', 'Gio'] : ['B', 'KiB', 'MiB', 'GiB']) : (fr() ? ['o', 'ko', 'Mo', 'Go'] : ['B', 'kB', 'MB', 'GB']);
      let i = 0; while (n >= base && i < 3) { n /= base; i++; }
      return dec(i > 1 ? n.toFixed(2) : Math.round(n)) + ' ' + u[i];
    };

    /* ——— fichiers fictifs ——— */
    const SAMPLES = [
      { name: 'Interview_4K_HDR.mov', dir: 'Rushes', kind: 'video', cont: 'MPEG-4', size: 4820000000, dur: '06:12', vc: 'HEVC (hvc1)', res: [3840, 2160], fps: '25.000', depth: '4:2:0 · 10 bits', space: 'BT.2020', hdr: 'HLG', vbr: '102 Mb/s', total: '104 Mb/s', ac: 'PCM', ch: 2, sr: '48.0 kHz', abr: '2 304 kb/s', app: 'QuickTime', tc: '01:00:00:00' },
      { name: 'Interview_export_web.mp4', dir: 'Exports', kind: 'video', cont: 'MPEG-4', size: 412000000, dur: '06:12', vc: 'AVC (avc1)', res: [1920, 1080], fps: '25.000', depth: '4:2:0 · 8 bits', space: 'BT.709', vbr: '8 610 kb/s', total: '8 860 kb/s', ac: 'AAC', ch: 2, sr: '48.0 kHz', abr: '256 kb/s', app: 'Lavf63.1.102' },
      { name: 'Capture_ecran.mkv', dir: 'Captures', kind: 'video', cont: 'Matroska', size: 186000000, dur: '02:47', vc: 'AVC', res: [2560, 1440], fps: '47.318', variable: true, depth: '4:2:0 · 8 bits', space: 'BT.709', vbr: '8 640 kb/s', total: '8 910 kb/s', ac: 'Opus', ch: 2, sr: '48.0 kHz', abr: '160 kb/s', app: 'OBS Studio', subs: 2, chapters: 4 },
      { name: 'Voix_off.wav', dir: 'Audio', kind: 'audio', cont: 'Wave', size: 53600000, dur: '03:06', total: '2 304 kb/s', ac: 'PCM', ch: 2, sr: '48.0 kHz', bits: '24 bits', abr: '2 304 kb/s' },
      { name: 'Affiche.png', dir: 'Visuels', kind: 'image', cont: 'PNG', size: 2480000, res: [3000, 4000], depth: 'RGB · 8 bits', space: 'sRGB IEC61966-2.1', alpha: true, dpi: '300 dpi' }
    ];
    const ext = f => f.name.split('.').pop().toUpperCase();
    const path = f => `/Volumes/Media/${f.dir}/${f.name}`;
    const defn = f => `${f.res[0]} × ${f.res[1]}`;
    const color = f => (ext(f) === 'MKV' ? 'mkv' : { video: 'vid', audio: 'aud', image: 'gen' }[f.kind]);
    const warn = f => st.vfr && f.variable;
    const sideSub = f => f.kind === 'video' ? `${f.res[1]}p · ${f.vc.split(' ')[0]} · ${bytes(f.size)}` : f.kind === 'audio' ? `${f.ac} · ${f.sr} · ${f.bits} · ${f.ch} ch` : `${defn(f)} · ${bytes(f.size)}`;
    const sideBadge = f => (warn(f) ? 'VFR' : f.hdr || null);
    const alertText = f => warn(f) ? '⚠ ' + t('Cadence variable (VFR) détectée', 'Variable frame rate (VFR) detected')
      : '✓ ' + (f.hdr ? t(`HDR détecté : ${f.hdr}`, `HDR detected: ${f.hdr}`) : f.kind === 'audio' ? t('Audio sans perte', 'Lossless audio') : f.kind === 'image' ? t('Image lue sans perte', 'Image inspected') : t('Cadence constante · prêt pour diffusion', 'Constant frame rate · ready for delivery'));
    const chips = f => {
      const c = [[f.kind === 'image' ? 'Format' : t('Conteneur', 'Container'), f.kind === 'image' ? ext(f) : f.cont]];
      if (f.kind === 'audio') c.push(['Codec', f.ac], [t('Échantillonnage', 'Sample rate'), f.sr], [t('Canaux', 'Channels'), String(f.ch)]);
      if (f.res) c.push([t('Définition', 'Resolution'), defn(f)]);
      if (f.fps) c.push([t('Cadence', 'Frame rate'), `${f.fps} ${t('ips', 'fps')}${f.variable ? ' (VFR)' : ''}`]);
      if (f.depth) c.push([t('Couleur', 'Color'), f.depth]);
      if (f.dur) c.push([t('Durée', 'Duration'), f.dur]);
      c.push([t('Taille', 'Size'), bytes(f.size)]);
      return c;
    };
    /* Cartes par piste : [libellé, valeur, 'hi' | 'wn' | '', étendue] */
    const cards = f => {
      const out = [];
      const track = c => `${t('Piste 1', 'Track 1')} · ${c.split(' ')[0]}`;
      if (f.kind === 'video') out.push(['vid', 'V', t('Vidéo', 'Video'), track(f.vc), [
        ['Codec', f.vc, 'hi'], [t('Définition', 'Resolution'), `${defn(f)} (${f.res[1] === 2160 ? '4K UHD' : f.res[1] === 1440 ? 'QHD' : 'Full HD'} · 16:9)`],
        [t('Cadence', 'Frame rate'), `${f.fps} ${t('ips', 'fps')} (${f.variable ? 'variable' : 'constant'})`, warn(f) ? 'wn' : ''],
        [t('Débit', 'Bitrate'), f.vbr], [t('Chrominance', 'Chroma'), f.depth], ...(f.hdr ? [['HDR', f.hdr, 'hi']] : []),
        [t('Espace couleur', 'Color space'), f.space, '', true], [t('Profil', 'Profile'), f.hdr ? 'Main 10@L5.1' : 'High@L5', '', true], [t('Balayage', 'Scan type'), 'Progressive', '', true]]]);
      if (f.ac) out.push(['aud', 'A', 'Audio', track(f.ac), [['Codec', f.ac, 'hi'], [t('Canaux', 'Channels'), `${f.ch} (L R)`], [t('Échantillonnage', 'Sampling'), f.sr + (f.bits ? ' · ' + f.bits : '')], [t('Débit', 'Bitrate'), f.abr], [t('Langue', 'Language'), t('français', 'French'), '', true]]]);
      if (f.kind === 'image') out.push(['gen', 'I', 'Image', ext(f), [[t('Définition', 'Resolution'), defn(f), 'hi'], [t('Chrominance', 'Chroma'), f.depth], [t('Transparence', 'Alpha channel'), f.alpha ? t('Oui', 'Yes') : t('Non', 'No')], [t('Profil couleur', 'Color profile'), f.space], [t('Résolution', 'DPI'), f.dpi, '', true]]]);
      out.push(['gen', 'G', t('Général', 'General'), t('Conteneur', 'Container'), [['Format', `${f.cont} (.${ext(f)})`], [t('Taille', 'Size'), `${bytes(f.size)} (${f.size.toLocaleString(fr() ? 'fr-FR' : 'en-US')} ${t('o', 'B')})`],
        ...(f.dur ? [[t('Durée', 'Duration'), `00:${f.dur}.000`], [t('Débit global', 'Overall bitrate'), f.total]] : []), ...(f.app ? [[t('Logiciel', 'Writing app'), f.app]] : [])]]);
      if (f.subs || f.tc) out.push(['sub', 'S', t('Sous-titres & Chapitres', 'Subtitles & Chapters'), f.subs ? t(`${f.subs} sous-titres`, `${f.subs} subtitles`) : 'Timecode',
        f.subs ? [[t('Sous-titre 1', 'Subtitle 1'), `SRT · ${t('français', 'French')}`], [t('Sous-titre 2', 'Subtitle 2'), `SRT · ${t('anglais', 'English')}`], [t('Chapitres', 'Chapters'), String(f.chapters)]] : [['Timecode', f.tc]]]);
      return out;
    };
    const raw = f => cards(f).map(([, , title, , rows]) => title + '\n' + rows.map(r => r[0].padEnd(36) + ': ' + r[1]).join('\n')).join('\n\n');
    const exportText = (f, k) => k === 'sum' ? [`${f.name} — ${chips(f).map(c => c[1]).join(' · ')}`, ...(f.vc ? [`${t('Vidéo', 'Video')} : ${[f.vc, defn(f), f.fps + t(' ips', ' fps'), f.depth, f.space].join(' · ')}`] : []), ...(f.ac ? [`Audio : ${f.ac} · ${f.sr} · ${f.ch} ch`] : [])].join('\n')
      : k === 'txt' ? raw(f)
      : k === 'json' ? JSON.stringify({ media: { '@ref': path(f), track: cards(f).map(([, , title, , rows]) => ({ '@type': title, ...Object.fromEntries(rows.map(r => [r[0], r[1]])) })) } }, null, 2)
      : [`# ${f.name}`, '', '`' + path(f) + '`', '', ...cards(f).flatMap(([, , title, sub, rows]) => [`## ${title} (${sub})`, '', `| ${t('Propriété', 'Property')} | ${t('Valeur', 'Value')} |`, '| --- | --- |', ...rows.map(r => `| ${r[0]} | ${r[1]} |`), ''])].join('\n');
    const diffRows = (a, b) => {
      const rows = [];
      const add = (l, x, y) => { if (x || y) rows.push({ l, a: x || '—', b: y || '—', d: (x || '—') !== (y || '—') }); };
      add(t('Conteneur', 'Container'), a.cont, b.cont);
      const pct = Math.round((b.size - a.size) / a.size * 100);
      rows.push({ l: t('Taille', 'Size'), a: bytes(a.size), b: bytes(b.size) + (a.size === b.size ? '' : ` (${pct > 0 ? '+' : ''}${pct} %)`), d: a.size !== b.size, better: pct < 0 });
      add('Codec', a.vc, b.vc); add(t('Définition', 'Resolution'), a.res && defn(a), b.res && defn(b)); add(t('Cadence', 'Frame rate'), a.fps, b.fps);
      add(t('Chrominance', 'Chroma'), a.depth, b.depth); add(t('Espace couleur', 'Color space'), a.space, b.space); add(t('Débit global', 'Overall bitrate'), a.total, b.total);
      add('Audio', a.ac, b.ac); add(t('Échantillonnage', 'Sampling'), a.sr, b.sr);
      return rows;
    };

    /* ——— interface ——— */
    const root = h('div', { class: 'tk mi' });
    const box = h('div', { class: 'mi-app' });
    root.append(box);
    const lights = wm.lights(w);
    const copy = (text, msg) => { navigator.clipboard?.writeText(text).catch(() => {}); sfx.click(); toast(msg); };
    const btn = (label, fn, cls = '') => h('button', { class: 'mi-btn ' + cls, onclick: fn }, label);
    const seg = (items, value, fn) => h('div', { class: 'mi-seg' }, items.map(([v, l]) => h('button', { class: v === value ? 'on' : '', 'aria-pressed': String(v === value), onclick: () => { sfx.tick(); fn(v); } }, l)));
    const title = (s = 15) => h('b', { class: 'mi-name', style: { fontSize: s + 'px' }, html: '<em>m</em>INFO' });
    const views = () => [['ess', t('Essentiel', 'Essential')], ['full', t('Complet', 'Complete')], ['raw', t('Brut', 'Raw')]];
    const set = patch => { Object.assign(st, patch); draw(); };
    const load = () => { st.files = SAMPLES.slice(); st.sel = 0; sfx.pop(); draw(); };
    const remove = f => { st.files = st.files.filter(x => x !== f); st.sel = 0; st.a = 0; st.b = 1; if (st.files.length < 2) st.cmp = false; draw(); };

    const topbar = () => {
      const bar = h('div', { class: 'mi-top', 'data-drag': '' }, h('div', { class: 'mi-id' }, lights, title()));
      if (!st.files.length) return bar.append(h('span', { class: 'mi-sp' }), btn(t('Réglages', 'Settings'), settings)), bar;
      if (st.cmp) {
        bar.append(seg([['insp', t('Inspecteur', 'Inspector')], ['cmp', t('Comparaison', 'Compare') + ' (2)']], 'cmp', v => set({ cmp: v === 'cmp' })), h('span', { class: 'mi-sp' }),
          btn(t('Afficher les différences seules', 'Show differences only'), () => set({ diffOnly: !st.diffOnly }), st.diffOnly ? 'on' : ''),
          btn(t('Copier le tableau', 'Copy table'), () => copy(diffRows(st.files[st.a], st.files[st.b]).filter(r => !st.diffOnly || r.d).map(r => `| ${r.l} | ${r.a} | ${r.b} |`).join('\n'), t('Tableau copié', 'Table copied'))));
      } else {
        bar.append(seg(views(), st.view, v => set({ view: v })), h('span', { class: 'mi-sp' }));
        if (st.files.length > 1) bar.append(btn(t('Comparer', 'Compare'), () => { st.a = st.sel; st.b = st.sel === 0 ? 1 : 0; set({ cmp: true }); }));
        bar.append(btn(t('Copier le résumé', 'Copy summary'), () => copy(exportText(st.files[st.sel], 'sum'), t('Résumé copié', 'Summary copied'))), btn(t('Exporter…', 'Export…'), exportSheet));
      }
      bar.append(h('button', { class: 'mi-btn mi-gear', title: t('Réglages', 'Settings'), 'aria-label': t('Réglages', 'Settings'), onclick: settings }, '⚙︎'));
      return bar;
    };

    const fileRow = (f, i) => {
      const letter = st.cmp ? (i === st.a ? 'A' : i === st.b ? 'B' : null) : null;
      const on = st.cmp ? !!letter : i === st.sel;
      const badge = sideBadge(f);
      return h('button', { class: 'mi-file' + (on ? ' on' : ''), title: f.name, onclick: () => { sfx.tick(); if (!st.cmp) set({ sel: i }); else if (!letter) set({ b: i }); }, oncontextmenu: e => { e.preventDefault(); e.stopPropagation(); remove(f); toast(t('Retiré de la liste', 'Removed from the list')); } },
        h('i', { class: 'mi-ico ' + color(f) }, letter || ext(f).slice(0, 4)), h('span', {}, h('b', {}, f.name), h('small', {}, sideSub(f))), badge ? h('em', { class: warn(f) ? 'wn' : 'mk' }, badge) : null);
    };
    const sidebar = () => {
      const list = h('div', { class: 'mi-list' });
      const fill = () => { list.innerHTML = ''; st.files.forEach((f, i) => { if (st.cmp || f.name.toLowerCase().includes(st.q.toLowerCase())) list.append(fileRow(f, i)); }); };
      fill();
      return h('aside', { class: 'mi-side' },
        st.cmp ? null : h('input', { class: 'mi-find', type: 'search', value: st.q, placeholder: t('Filtrer les fichiers…', 'Filter files…'), 'aria-label': t('Filtrer les fichiers…', 'Filter files…'), oninput: e => { st.q = e.target.value; fill(); } }),
        h('div', { class: 'mi-sh' }, h('span', {}, st.cmp ? t('Fichiers comparés', 'Compared files') : t('Fichiers ouverts', 'Opened files')), h('span', {}, String(st.cmp ? 2 : st.files.length))),
        list,
        h('div', { class: 'mi-foot' }, st.cmp ? btn(t('Inverser A ↔ B', 'Swap A ↔ B'), () => set({ a: st.b, b: st.a }), 'wide')
          : [h('p', { class: 'mi-drop' }, t('Glissez-déposez des fichiers vidéo, audio ou image', 'Drop video, audio, or image files here')), btn(t('Ouvrir des fichiers…', 'Open files…'), load, 'pri wide')]));
    };

    const inspector = () => {
      const f = st.files[st.sel];
      const hero = h('div', { class: 'mi-card mi-hero' },
        h('div', { class: 'mi-hl' }, h('div', {}, h('h3', {}, f.name), h('button', { class: 'mi-path', title: t('Afficher dans le Finder', 'Reveal in Finder'), onclick: () => toast(t('Afficher dans le Finder (simulé)', 'Reveal in Finder (simulated)')) }, path(f))), h('span', { class: 'mi-pill ' + (warn(f) ? 'wn' : 'ok') }, alertText(f))),
        h('div', { class: 'mi-chips' }, chips(f).map(([l, v]) => h('span', {}, h('small', {}, l), h('b', {}, v)))));
      const body = st.view === 'raw' ? h('pre', { class: 'mi-raw' }, raw(f))
        : h('div', { class: 'mi-scroll' }, h('div', { class: 'mi-grid' }, cards(f).map(([c, letter, name, sub, rows]) => h('div', { class: 'mi-card' },
          h('div', { class: 'mi-ch' }, h('i', { class: 'mi-ico ' + c }, letter), h('b', {}, name), h('small', {}, sub)),
          rows.filter(r => st.view === 'full' || !r[3]).map(([l, v, k]) => h('div', { class: 'mi-prop' }, h('span', {}, l), h('b', { class: k || '' }, v)))))));
      const n = st.files.length, count = n === 1 ? t('1 fichier chargé', '1 file loaded') : t(`${n} fichiers chargés`, `${n} files loaded`);
      const parts = f.kind === 'image' ? '1 image' : [f.vc ? t('1 vidéo', '1 video') : null, '1 audio', f.subs ? t(`${f.subs} sous-titres`, `${f.subs} subtitles`) : null].filter(Boolean).join(' · ');
      return [hero, body, h('div', { class: 'mi-status' }, h('span', {}, `${count} · ${parts}`), h('span', {}, t('Aucun fichier d’origine n’est modifié', 'Original files are never modified')))];
    };

    const compare = () => {
      const a = st.files[st.a], b = st.files[st.b], all = diffRows(a, b), n = all.filter(r => r.d).length;
      return [
        h('div', { class: 'mi-card mi-hl' }, h('div', {}, h('h3', {}, t('Comparaison technique', 'Technical comparison')), h('p', { class: 'mi-acc' }, n ? t(`${n} différences relevées sur ${all.length} propriétés clés`, `${n} differences across ${all.length} key properties`) : t('Aucune différence relevée sur les propriétés clés', 'No differences found across key properties'))),
          h('span', { class: 'mi-pill ' + (n ? 'wn' : 'ok') }, n ? '⚠ ' + t('Spécifications différentes entre A et B', 'Specifications differ between A and B') : '✓ ' + t('Spécifications principales identiques', 'Main specifications match'))),
        h('div', { class: 'mi-card mi-tab' }, h('div', { class: 'mi-tr mi-th' }, h('span', {}, t('Propriété', 'Property')), h('span', {}, 'A · ' + a.name), h('span', {}, 'B · ' + b.name)),
          h('div', { class: 'mi-scroll' }, all.filter(r => !st.diffOnly || r.d).map(r => h('div', { class: 'mi-tr' + (r.d ? ' diff' : '') }, h('span', {}, r.l), h('span', {}, r.a), h('span', { class: r.better ? 'ok' : r.d ? 'wn' : '' }, r.b))))),
        h('div', { class: 'mi-status' }, h('span', {}, t('Texte pêche = différence · menthe = gain de poids', 'Peach text = difference · mint = size reduction')), h('span', {}, t('Aucun fichier d’origine n’est modifié', 'Original files are never modified')))
      ];
    };

    const empty = () => h('div', { class: 'mi-panel mi-empty' },
      h('img', { src: icon(app.id), alt: '' }), title(22),
      h('p', {}, t('Ouvrez ou glissez-déposez un fichier vidéo, audio ou image pour inspecter ses pistes, codecs, cadences et métadonnées en un clin d’œil.', 'Open or drag and drop a video, audio, or image file to inspect its tracks, codecs, frame rates, and metadata at a glance.')),
      h('div', { class: 'mi-zone' }, btn(t('Ouvrir des fichiers…', 'Open files…'), load, 'pri round'), h('small', {}, t('ou glissez un dossier complet ici · aucun fichier n’est modifié', 'or drop an entire folder here · original files are never modified')),
        h('div', { class: 'mi-formats' }, [['vid', 'MOV · MP4 · MXF'], ['mkv', 'MKV · WebM · ProRes'], ['aud', 'WAV · FLAC · AAC · MP3'], ['gen', 'PNG · HEIC · EXR · TIFF']].map(([c, l]) => h('span', { class: c }, l)))));

    /* ——— feuilles ——— */
    const sheet = (cls, ...kids) => {
      const m = h('div', { class: 'mi-veil', onclick: e => e.target === m && m.remove() }, h('div', { class: 'mi-sheet ' + cls }, ...kids));
      box.append(m); sfx.open(); return m;
    };
    function exportSheet() {
      const f = st.files[st.sel]; let k = 'sum';
      const tiles = h('div', { class: 'mi-tiles' }), pre = h('pre', { class: 'mi-raw' });
      const paint = () => {
        tiles.innerHTML = ''; pre.textContent = exportText(f, k);
        [['sum', t('Résumé', 'Summary'), t('Texte court', 'Short text')], ['txt', t('Texte', 'Text'), t('.TXT complet', 'Full .TXT')], ['json', 'JSON', t('.JSON structuré', 'Structured .JSON')], ['md', 'Markdown', t('.MD tableau', '.MD table')]]
          .forEach(([id, l, s]) => tiles.append(h('button', { class: id === k ? 'on' : '', onclick: () => { k = id; sfx.tick(); paint(); } }, h('b', {}, l), h('small', {}, s))));
      };
      paint();
      const m = sheet('exp', h('h4', {}, t('Exporter la fiche technique', 'Export technical sheet')), h('p', {}, `${f.name} · ${t('choisissez le format de sortie', 'choose an output format')}`), tiles, pre,
        h('div', { class: 'mi-actions' }, btn(t('Annuler', 'Cancel'), () => m.remove()), btn(t('Copier', 'Copy'), () => copy(pre.textContent, t('Copié', 'Copied'))),
          btn(t('Enregistrer le fichier…', 'Save file…'), () => { m.remove(); toast(t('Enregistrement simulé dans la démo', 'Saving is simulated in the demo')); }, 'pri')));
    }
    function settings() {
      const row = (l, sub, ctl, stacked) => h('div', { class: 'mi-row' + (stacked ? ' stack' : '') }, h('span', {}, h('b', {}, l), sub ? h('small', {}, sub) : null), ctl);
      const toggle = (k, l) => h('button', { class: 'mi-sw' + (st[k] ? ' on' : ''), role: 'switch', 'aria-checked': String(st[k]), 'aria-label': l, onclick: () => { st[k] = !st[k]; sfx.tick(); redo(); } }, h('i'));
      const choose = k => v => { st[k] = v; redo(); };
      const pct = list => list.map(v => [v, Math.round(v * 100) + ' %']);
      let m;
      const redo = () => { const top = m.querySelector('.mi-body').scrollTop; m.remove(); draw(); build(); m.querySelector('.mi-body').scrollTop = top; };
      const build = () => {
        const sec = (l, ...rows) => [h('h5', {}, l), h('div', { class: 'mi-group' }, ...rows)];
        const legible = t('Police très lisible', 'Highly legible font'), vfr = t('Signaler les cadences variables (VFR)', 'Flag variable frame rates (VFR)'), bin = t('Unités de taille binaires (Gio / Mio)', 'Binary size units (GiB / MiB)');
        m = sheet('set', h('div', { class: 'mi-shead' }, h('h4', {}, t('Réglages', 'Settings')), h('button', { class: 'mi-btn', 'aria-label': t('Fermer', 'Close'), onclick: () => m.remove() }, '✕')), h('div', { class: 'mi-body' },
          sec(t('Apparence', 'Appearance'),
            row(t('Thème', 'Theme'), t('Sombre commun ou clair sable', 'Shared dark or sand light'), seg([['light', t('Clair', 'Light')], ['dark', t('Sombre', 'Dark')], ['auto', 'Auto']], st.theme, choose('theme'))),
            row(legible, null, toggle('legible', legible)),
            row(t('Taille du texte', 'Text size'), null, seg(pct([1, 1.15, 1.3, 1.5]), st.text, choose('text')), true),
            row(t('Taille de l’interface (⌥ + / ⌥ − / ⌥ 0)', 'Interface size (⌥ + / ⌥ − / ⌥ 0)'), null, seg(pct([0.9, 1, 1.15, 1.3, 1.5]), st.zoom, choose('zoom')), true),
            row(t('Vue par défaut à l’ouverture', 'Default view on open'), null, seg(views(), st.view, choose('view')))),
          sec(t('Analyse & alertes', 'Analysis & alerts'),
            row(vfr, t('Affiche un avertissement pastel sur les fichiers VFR', 'Shows a pastel warning badge on VFR files'), toggle('vfr', vfr)),
            row(bin, t('Désactivé : unités décimales macOS (Go / Mo)', 'Off: macOS decimal units (GB / MB)'), toggle('binary', bin))),
          sec(t('Mises à jour', 'Updates'), row(`Version ${app.version || '1.1.0'}`, null, btn(t('Télécharger', 'Download'), () => download(app), 'pri')))));
      };
      build();
    }

    function draw() {
      root.classList.toggle('sand', st.theme === 'light'); root.classList.toggle('dark', st.theme === 'dark');
      root.classList.toggle('legible', st.legible);
      root.style.setProperty('--ts', st.text); box.style.zoom = st.zoom;
      box.innerHTML = '';
      box.append(topbar(), st.files.length ? h('div', { class: 'mi-body-row' }, sidebar(), h('section', { class: 'mi-panel' }, st.cmp ? compare() : inspector())) : empty());
    }
    root.addEventListener('dragover', e => e.preventDefault());
    root.addEventListener('drop', e => { e.preventDefault(); load(); });
    draw();
    return root;
  }, 'miw');
}
