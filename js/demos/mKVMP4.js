/* Réplique interactive de mKVMP4 : conversion de MKV en MP4 sans réencoder la vidéo.
   File d'attente (fichiers seuls ou dossiers entiers, parcourus avec leurs sous-dossiers), analyse des pistes, modes Rapide et
   Compatibilité parfaite, choix audio et sous-titres, chapitres, destination (avec contrôle de la place libre), fichiers en parallèle,
   mise à la corbeille après succès, onglets de la file, panneau de détail piste par piste, pause / reprise / arrêt, réglages, FAQ.
   Textes repris de Sources/Core/L10n.swift, mesures et couleurs de Sources/App (Socle standard). Fichiers fictifs : rien n'est lu ni écrit. */
import { h, css, wm, sfx, brand, toast, icon, reduced } from './kit.js';
import { win } from './tk.js';
import { lang } from '../i18n.js';

const CSS = 'css/demos/mKVMP4.css';

/* Pictogrammes (équivalents des symboles SF de l'appli). */
const P = {
  plus: '<path d="M12 5v14M5 12h14"/>',
  folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  trash: '<path d="M4 7h16M10 7V4.5h4V7M6.5 7l.8 12.5h9.4L17.5 7M10 10.5v6M14 10.5v6"/>',
  film: '<rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="M7 5v14M17 5v14M3 9.5h4M3 14.5h4M17 9.5h4M17 14.5h4"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  warn: '<path d="M12 3.8L2.8 20h18.4z"/><path d="M12 10v4.6M12 17.3v.2"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  sync: '<path d="M4.5 10a7.8 7.8 0 0 1 14-2.6L20 9M19.5 14a7.8 7.8 0 0 1-14 2.6L4 15M20 4v5h-5M4 20v-5h5"/>',
  pause: '<path d="M8.5 5.5v13M15.5 5.5v13" stroke-width="2.6"/>',
  play: '<path d="M7.5 5.5v13l11-6.5z" fill="currentColor"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.4a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.1-2.4 3.7M12 16.8v.2"/>',
  sliders: '<path d="M4 7h9M17 7h3M4 12h3M11 12h9M4 17h11M19 17h1"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="17" r="2"/>',
  updown: '<path d="M8 9.5l4-4 4 4M8 14.5l4 4 4-4"/>',
  chev: '<path d="M9 6l6 6-6 6"/>',
  disk: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M7 14h.01M11 14h6"/>'
};
const ic = (n, cls = '') => h('span', { class: 'kv-ic ' + cls, html: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${P[n]}</svg>` });
/* Motif du logo (flèches et triangle de lecture), redessiné d'après Theme.swift. */
const motif = (arrows, play) => `<svg viewBox="100 100 824 824" aria-hidden="true"><g fill="none" stroke="${arrows}" stroke-width="62" stroke-linecap="round"><path d="M270.6 423.8A258 258 0 0 1 699.8 334.1"/><path d="M753.4 600.2A258 258 0 0 1 324.2 689.9"/></g><g stroke-linejoin="round"><path d="M765 405L646 380L746 276Z" fill="${arrows}" stroke="${arrows}" stroke-width="30"/><path d="M259 619L378 644L278 748Z" fill="${arrows}" stroke="${arrows}" stroke-width="30"/><path d="M444 400L640 512L444 624Z" fill="${play}" stroke="${play}" stroke-width="38"/></g></svg>`;

/* Noms des formats, comme Format.codec. */
const CODEC = { h264: 'H.264', hevc: 'HEVC', mpeg4: 'MPEG-4', mpeg2video: 'MPEG-2', av1: 'AV1', vp9: 'VP9', vc1: 'VC-1', ac3: 'AC-3', eac3: 'E-AC-3', aac: 'AAC', mp3: 'MP3',
  dts: 'DTS', truehd: 'TrueHD', flac: 'FLAC', opus: 'Opus', vorbis: 'Vorbis', subrip: 'SRT', ass: 'ASS', ssa: 'SSA', webvtt: 'WebVTT', hdmv_pgs_subtitle: 'PGS', dvd_subtitle: 'VobSub' };
const codec = c => CODEC[c] || (c.startsWith('pcm_') ? 'PCM' : c.toUpperCase());
const chans = n => ({ 1: '1.0', 2: '2.0', 6: '5.1', 8: '7.1' }[n] || n + ' ch');
const SOLID = new Set(['h264', 'hevc', 'mpeg4', 'av1']), TEXT = new Set(['subrip', 'srt', 'ass', 'ssa', 'webvtt', 'mov_text', 'text']), IMAGE = new Set(['hdmv_pgs_subtitle', 'dvd_subtitle', 'dvb_subtitle', 'xsub']);

export function open(app) {
  css(CSS);
  return win(app, 1100, 680, w => {
    /* ——— langue de la démo (réglage « Langue » ; es / it retombent sur l'anglais) ——— */
    let L = 'auto';
    const fr = () => (L === 'auto' ? lang() === 'fr' : L === 'fr');
    const t = (a, b) => (fr() ? a : b);
    const nf = (n, d = 1) => { const s = n.toFixed(d); return fr() ? s.replace('.', ',') : s; };
    const size = b => { const u = fr() ? ['o', 'Ko', 'Mo', 'Go', 'To'] : ['bytes', 'KB', 'MB', 'GB', 'TB']; let i = 0, n = b; while (n >= 1000 && i < 4) { n /= 1000; i++; } const s = i < 3 || n >= 100 ? String(Math.round(n)) : nf(n).replace(/[.,]0$/, ''); return s + ' ' + u[i]; };
    const dur = s => { s = Math.max(1, Math.round(s)); const p = n => String(n).padStart(2, '0'); return s < 60 ? `${s} s` : s < 3600 ? `${Math.floor(s / 60)} min ${p(s % 60)} s` : `${Math.floor(s / 3600)} h ${p(Math.floor(s % 3600 / 60))}`; };
    const langName = c => ({ fre: ['français', 'French'], eng: ['anglais', 'English'], jpn: ['japonais', 'Japanese'], ger: ['allemand', 'German'], '': ['langue inconnue', 'unknown language'] }[c] || [c, c])[fr() ? 0 : 1];

    /* ——— bibliothèque fictive : /Volumes/Films ——— */
    const SERIES = () => [t('Séries', 'Series'), t('Les Carnets de Bord S01', 'Logbook S01')], TODO = () => [t('À convertir', 'To convert')], LIVE = () => ['Concerts'], LIVE2 = () => ['Concerts', 'Live 2024'];
    const V = (c, w_, h_, fps) => ({ c, w: w_, h: h_, fps });
    const LIB = () => {
      const ep = (n, gb) => ({ dir: SERIES(), name: t('Les.Carnets.de.Bord', 'Logbook') + `.S01E0${n}.mkv`, gb, dur: 2880, v: V('h264', 1920, 1080, 25), a: [['ac3', 6, 'fre', 448], ['ac3', 2, 'eng', 192]], s: [['subrip', 'fre'], ['subrip', 'eng']], ch: 6 });
      return [
        ...[2.1, 2.3, 2.2, 2.2, 2.4, 2.3].map((g, i) => ep(i + 1, g)),
        { dir: TODO(), name: t('Voyage.au.Japon.2160p.mkv', 'Journey.to.Japan.2160p.mkv'), gb: 18.4, dur: 5400, v: V('hevc', 3840, 2160, 23.976), a: [['eac3', 6, 'jpn', 640], ['eac3', 6, 'fre', 640]], s: [['subrip', 'fre'], ['subrip', 'eng'], ['subrip', 'jpn']], ch: 12, exists: true },
        { dir: TODO(), name: t('Documentaire.Les.Glaciers.mkv', 'Documentary.The.Glaciers.mkv'), gb: 11.2, dur: 5100, v: V('vc1', 1920, 1080, 25), a: [['ac3', 2, 'fre', 192]], s: [], ch: 0 },
        { dir: TODO(), name: t('Court.Metrage.Anime.mkv', 'Animated.Short.mkv'), gb: 1.6, dur: 1260, v: V('h264', 1920, 1080, 24), a: [['opus', 2, 'jpn', 160]], s: [['ass', 'fre'], ['ass', 'eng']], ch: 4 },
        { dir: TODO(), name: t('Film.Noir.1948.mkv', 'Film.Noir.1948.mkv'), gb: 3.4, dur: 5700, v: V('mpeg2video', 720, 576, 25), a: [['flac', 1, 'eng', 0]], s: [['subrip', 'fre'], ['dvd_subtitle', 'eng']], ch: 10 },
        { dir: TODO(), name: t('Archive.Famille.2009.mkv', 'Family.Archive.2009.mkv'), gb: 0.7, dur: 1900, v: V('h264', 1920, 1080, 25), a: [['ac3', 2, 'fre', 192]], s: [], ch: 0, fail: 'incomplete' },
        { dir: TODO(), name: t('Telechargement.Interrompu.mkv', 'Interrupted.Download.mkv'), gb: 1.1, dur: 0, fail: 'unreadable' },
        { dir: LIVE(), name: 'Concert.Montreux.Live.mkv', gb: 8.7, dur: 6200, v: V('h264', 1920, 1080, 25), a: [['pcm_s24le', 6, 'eng', 0], ['ac3', 2, 'fre', 384]], s: [['hdmv_pgs_subtitle', 'fre']], ch: 14 },
        { dir: LIVE2(), name: 'Jazz.Festival.Night.1.mkv', gb: 14.6, dur: 5300, v: V('hevc', 3840, 2160, 50), a: [['truehd', 8, 'eng', 0], ['ac3', 6, 'eng', 640]], s: [['subrip', 'eng']], ch: 18 },
        { dir: LIVE2(), name: 'Jazz.Festival.Night.2.mkv', gb: 13.9, dur: 5050, v: V('hevc', 3840, 2160, 50), a: [['truehd', 8, 'eng', 0], ['ac3', 6, 'eng', 640]], s: [['subrip', 'eng']], ch: 16 }
      ].map(f => ({ ...f, path: '/Volumes/Films/' + f.dir.join('/') + '/' + f.name }));
    };
    const FOLDERS = () => [{ dir: [], name: 'Films' }, { dir: SERIES().slice(0, 1), name: SERIES()[0] }, { dir: SERIES(), name: SERIES()[1] }, { dir: TODO(), name: TODO()[0] }, { dir: LIVE(), name: 'Concerts' }, { dir: LIVE2(), name: 'Live 2024' }];
    const inside = (dir, lib) => lib.filter(f => dir.every((d, i) => f.dir[i] === d));
    /* Destinations : disque de la source ou dossier choisi, avec leur place libre (qui diminue à mesure que les MP4 s'écrivent). */
    const DEST = () => ({ '': { label: t('À côté de la source', 'Next to the source'), disk: 'films' }, movies: { label: 'Movies', path: '/Users/vous/Movies', disk: 'mac' }, usb: { label: t('CLE USB', 'USB KEY'), path: t('/Volumes/CLE USB/Films', '/Volumes/USB KEY/Films'), disk: 'usb' }, desk: { label: t('Bureau', 'Desktop'), path: '/Users/vous/Desktop', disk: 'mac' } });
    const free = { films: 1.4e12, mac: 245e9, usb: 16e9 };
    const diskName = k => ({ films: 'Films', mac: 'Macintosh HD', usb: t('CLE USB', 'USB KEY') }[k]);

    /* ——— état ——— */
    let seq = 0;
    const st = {
      items: [], filter: 'all', sel: null, running: false, paused: false, batch: new Set(), startedAt: 0,
      opts: { mode: 'fast', audio: 'all', subs: 'embed', chapters: true, bitrate: 256, stereo: true, faststart: true },
      parallel: 2, trash: false, dest: '', chosen: [], exists: 'number', dates: true, autostart: false, notify: true, awake: true, autoInstall: true, appearance: 'auto', upd: 'idle'
    };
    const root = h('div', { class: 'tk kv' });
    const alive = () => root.isConnected;
    const pause_ = ms => new Promise(r => setTimeout(r, reduced() ? Math.min(ms, 60) : ms));
    const destOf = () => DEST()[st.dest] || DEST()[''];

    /* ——— plan piste par piste (Planner.swift) ——— */
    const copies = (c, mode) => mode === 'fast' ? ['aac', 'ac3', 'eac3', 'mp3', 'alac', 'mp2'].includes(c) : c === 'aac';
    const planOf = it => {
      if (it.used) return it.used;
      if (!it.info) return null;
      const o = st.opts, f = it.info, tracks = [], res = [];
      tracks.push({ kind: 'video', c: f.v.c, f: f.v, action: 'copy' });
      if (!SOLID.has(f.v.c)) res.push(['video', f.v.c]);
      f.a.forEach(([c, ch, lg, br], i) => {
        if (o.audio === 'first' && i > 0) return tracks.push({ kind: 'audio', c, ch, lg, br, action: 'drop' });
        tracks.push({ kind: 'audio', c, ch, lg, br, action: copies(c, o.mode) ? 'copy' : 'toAAC', stereo: o.mode === 'compatible' && o.stereo && ch > 2 });
      });
      f.s.forEach(([c, lg]) => {
        let action = 'drop';
        if (TEXT.has(c)) action = { embed: 'embed', files: 'file', both: 'embedAndFile', none: 'drop' }[o.subs];
        else if (o.subs !== 'none') { const k = IMAGE.has(c) ? 'image' : 'other'; if (!res.some(r => r[0] === k && r[1] === c)) res.push([k, c]); }
        tracks.push({ kind: 'sub', c, lg, action });
      });
      const keep = o.chapters || f.ch === 0;
      return { tracks, res, keep, chapters: f.ch, mode: o.mode, loses: tracks.some(x => x.action === 'drop') || !keep, converts: tracks.some(x => x.action === 'toAAC' || x.stereo) };
    };
    const resText = r => r[0] === 'video' ? [t(`Vidéo ${codec(r[1])}`, `${codec(r[1])} video`), t(`La vidéo ${codec(r[1])} est copiée telle quelle. Certains lecteurs ne la lisent pas dans un MP4.`, `${codec(r[1])} video is copied as is. Some players cannot play it in an MP4.`)]
      : r[0] === 'image' ? [t(`Sous-titres ${codec(r[1])}`, `${codec(r[1])} subtitles`), t(`Les sous-titres ${codec(r[1])} sont des images. Le MP4 ne les reprend pas.`, `${codec(r[1])} subtitles are pictures. The MP4 does not include them.`)]
      : [t(`Sous-titres ${codec(r[1])}`, `${codec(r[1])} subtitles`), t(`Les sous-titres ${codec(r[1])} ne sont pas pris en charge. Le MP4 ne les reprend pas.`, `${codec(r[1])} subtitles are not supported. The MP4 does not include them.`)];
    const failText = f => ({
      unreadable: [t('Fichier illisible', 'Unreadable file'), t('Impossible de lire ce fichier. Vérifiez qu’il existe encore et qu’il s’ouvre dans un lecteur.', 'This file cannot be read. Check that it still exists and opens in a player.')],
      incomplete: [t('Fichier incomplet', 'Incomplete file'), t('La fin du fichier manque ou est abîmée. Récupérez une copie complète puis recommencez.', 'The end of the file is missing or damaged. Get a complete copy and try again.')],
      noSpace: [t('Disque plein', 'Disk full'), t('Il n’y a pas assez de place sur le disque de destination.', 'There is not enough room on the destination disk.')]
    }[f]);
    const tracksText = p => { const parts = [codec(p.tracks[0].c)]; const au = p.tracks.filter(x => x.kind === 'audio' && x.action !== 'drop'); const a = au.find(x => x.action === 'toAAC') || au[0]; if (a) parts.push(a.action === 'toAAC' ? `${codec(a.c)} → AAC` : codec(a.c)); return parts.join(' · '); };
    const subCount = n => n === 0 ? t('Sans sous-titres', 'No subtitles') : n === 1 ? t('1 sous-titre', '1 subtitle') : t(`${n} sous-titres`, `${n} subtitles`);

    /* ——— file ——— */
    const finished = s => s === 'done' || s === 'warning' || s === 'skipped';
    const matches = (it, f) => f === 'all' ? true : f === 'pending' ? ['ready', 'running', 'probing'].includes(it.state) : f === 'done' ? finished(it.state)
      : it.state === 'failed' || it.state === 'warning' || (it.state === 'ready' && (planOf(it)?.res.length || 0) > 0);
    const filtered = f => st.items.filter(it => matches(it, f));
    let probing = 0;
    const add = files => {
      const known = new Set(st.items.map(i => i.path));
      const fresh = files.filter(f => !known.has(f.path)).map(f => ({ id: ++seq, path: f.path, name: f.name, dir: f.dir, bytes: Math.round(f.gb * 1e9), src: f, state: 'probing', frac: 0 }));
      if (!fresh.length) { say(t('Ces fichiers sont déjà dans la file.', 'These files are already in the queue.')); return 0; }
      st.items.push(...fresh);
      if (st.running) fresh.forEach(i => st.batch.add(i.id));
      sfx.pop(); draw(); probe();
      return fresh.length;
    };
    const probe = () => {
      while (probing < 4) {
        const it = st.items.find(i => i.state === 'probing' && !i.probing); if (!it) break;
        it.probing = true; probing++;
        setTimeout(() => {
          probing--; if (!alive()) return; it.probing = false;
          if (!st.items.includes(it)) return probe();
          const f = it.src;
          if (f.fail === 'unreadable') { it.state = 'failed'; it.failure = 'unreadable'; it.info = null; }
          else { it.info = { v: f.v, a: f.a, s: f.s, ch: f.ch, dur: f.dur }; it.state = 'ready'; }
          draw(); probe();
          if (st.autostart && !st.running && !st.items.some(i => i.state === 'probing')) start();
        }, 380 + Math.random() * 520);
      }
    };
    const removeItem = id => { st.items = st.items.filter(i => i.id !== id); if (st.sel === id) st.sel = null; st.batch.delete(id); draw(); };
    const retry = id => { const it = st.items.find(i => i.id === id); if (!it || it.state === 'running' || it.state === 'probing') return; Object.assign(it, { used: null, output: null, failure: it.info ? null : it.failure, mkvKept: false, trashed: false, frac: 0, failAt: 0, noSpace: false }); it.state = it.info ? 'ready' : 'probing'; if (!it.info) probe(); if (st.running) st.batch.add(id); sfx.click(); draw(); if (st.running) pump(); };
    const reveal = it => say(t(`Afficher dans le Finder : ${it.output ? it.output.split('/').pop() : it.name} (simulé)`, `Show in Finder: ${it.output ? it.output.split('/').pop() : it.name} (simulated)`));

    /* ——— conversion simulée ——— */
    const SCALE = 6; // secondes affichées par seconde réelle
    const folderOf = it => st.dest ? destOf().path : '/Volumes/Films/' + it.dir.join('/');
    const diskOf = () => destOf().disk;
    const canStart = () => !st.running && st.items.some(i => i.state === 'ready' || i.state === 'probing');
    const start = () => {
      if (!canStart()) return;
      const need = st.items.filter(i => i.state === 'ready').reduce((a, i) => a + i.bytes, 0), disk = diskOf(), dn = diskName(disk);
      if (need > free[disk]) {
        return modal(t('Place insuffisante', 'Not enough room'), h('p', {}, t(`Il faut environ ${size(need)} sur « ${dn} », qui a ${size(free[disk])} de libre. Les fichiers qui ne tiennent pas échoueront.`, `About ${size(need)} is needed on “${dn}”, which has ${size(free[disk])} free. Files that do not fit will fail.`)),
          [[t('Annuler', 'Cancel'), ''], [t('Convertir quand même', 'Convert anyway'), 'pri', go]]);
      }
      go();
    };
    const go = () => {
      st.running = true; st.paused = false; st.startedAt = performance.now(); st.batch = new Set(st.items.filter(i => i.state === 'ready' || i.state === 'probing').map(i => i.id));
      sfx.click(); pump(); loop();
    };
    const pump = () => {
      if (!st.running || st.paused) return;
      while (st.items.filter(i => i.state === 'running').length < st.parallel) {
        const it = st.items.find(i => i.state === 'ready' && st.batch.has(i.id)); if (!it) break;
        const p = planOf(it);
        it.used = p;
        // MP4 déjà présent : numéroté ou ignoré selon le réglage.
        const base = it.name.replace(/\.mkv$/i, '');
        if (it.src.exists && !st.dest && st.exists === 'skip') { it.state = 'skipped'; it.output = folderOf(it) + '/' + base + '.mp4'; continue; }
        it.output = folderOf(it) + '/' + base + (it.src.exists && !st.dest ? ' (2)' : '') + '.mp4';
        const factor = p.converts ? (p.mode === 'compatible' ? 2.4 : 1.8) : 1;
        it.shown = Math.max(3, it.bytes / 1e9 * 2.2 * factor); // durée affichée, en secondes
        it.wall = Math.max(1.4, it.shown / SCALE);
        it.speed = it.info.dur / it.shown;
        it.frac = 0; it.state = 'running';
        if (it.src.fail === 'incomplete') it.failAt = .55 + Math.random() * .2;
        const reserved = st.items.filter(i => i.state === 'running' && i !== it && !i.noSpace).reduce((a, i) => a + i.bytes * .96, 0);
        if (free[diskOf()] - reserved < it.bytes * .96) it.failAt = Math.min(it.failAt || 1, .35 + Math.random() * .3), it.noSpace = true;
      }
      draw();
      if (!st.items.some(i => i.state === 'running') && !st.items.some(i => st.batch.has(i.id) && (i.state === 'ready' || i.state === 'probing'))) finish();
    };
    let raf = 0, last = 0;
    const loop = () => {
      cancelAnimationFrame(raf); last = performance.now();
      const step = now => {
        if (!alive() || !st.running) return;
        const dt = Math.min(.1, (now - last) / 1000); last = now;
        if (!st.paused) {
          let ended = false;
          for (const it of st.items.filter(i => i.state === 'running')) {
            it.frac = Math.min(1, it.frac + dt / it.wall);
            if (it.failAt && it.frac >= it.failAt) { it.state = 'failed'; it.failure = it.noSpace ? 'noSpace' : 'incomplete'; it.output = null; it.used = null; ended = true; continue; }
            if (it.frac >= 1) {
              it.state = it.used.res.length ? 'warning' : 'done';
              it.seconds = it.shown; it.outBytes = Math.round(it.bytes * (it.used.converts ? .93 : .965));
              free[diskOf()] = Math.max(0, free[diskOf()] - it.outBytes);
              if (st.trash) { if (it.used.loses) it.mkvKept = true; else it.trashed = true; }
              ended = true;
            }
          }
          if (ended) { sfx.tick(); pump(); }
          drawLive();
        }
        raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    };
    const finish = () => {
      const mine = st.items.filter(i => st.batch.has(i.id));
      st.running = false; st.paused = false; st.batch = new Set(); cancelAnimationFrame(raf); draw();
      if (!mine.length) return;
      sfx.done();
      const ok = mine.filter(i => finished(i.state)).length, check = mine.length - ok + mine.filter(i => i.state === 'warning').length, trashed = mine.filter(i => i.trashed).length;
      if (st.notify) toast({ icon: icon(app.id), title: t('Conversion terminée', 'Conversion finished'), body: t(`File terminée : ${ok} convertis, ${check} à vérifier`, `Queue finished: ${ok} converted, ${check} to check`) + (trashed ? t(` · ${trashed} MKV à la corbeille`, ` · ${trashed} MKV moved to the Trash`) : ''), ms: 8000 });
    };
    const stop = () => {
      if (!st.running) return;
      st.items.filter(i => i.state === 'running').forEach(i => { i.state = 'ready'; i.frac = 0; i.used = null; i.output = null; i.failAt = 0; i.noSpace = false; });
      st.running = false; st.paused = false; st.batch = new Set(); cancelAnimationFrame(raf); sfx.close(); draw();
    };
    const togglePause = () => { if (!st.running) return; st.paused = !st.paused; sfx.click(); if (!st.paused) { last = performance.now(); pump(); } draw(); };
    const batchProgress = () => {
      const mine = st.items.filter(i => st.batch.has(i.id));
      const total = mine.reduce((a, i) => a + i.bytes, 0) || 1;
      const doneB = mine.reduce((a, i) => a + (i.state === 'running' ? i.bytes * i.frac : (finished(i.state) || i.state === 'failed') ? i.bytes : 0), 0);
      const run = mine.filter(i => i.state === 'running');
      const rate = run.reduce((a, i) => a + i.bytes / i.shown, 0); // octets par seconde affichée
      const left = total - doneB, elapsed = (performance.now() - st.startedAt) / 1000;
      return { done: mine.filter(i => finished(i.state) || i.state === 'failed').length, total: mine.length, frac: doneB / total, rate, eta: rate > 0 && elapsed > .6 ? left / rate : null };
    };

    /* ——— éléments communs ——— */
    const say = body => toast({ icon: icon(app.id), title: 'mKVMP4', body });
    const btn = (label, o = {}) => h('button', { class: 'kv-btn ' + (o.kind || ''), disabled: o.disabled, onclick: o.onclick, title: o.title, style: o.style }, o.icon ? ic(o.icon) : null, label);
    let menuEl = null;
    const closeMenu = () => { menuEl && menuEl.remove(); menuEl = null; };
    const popMenu = (x, y, items, minW) => {
      closeMenu(); const r = root.getBoundingClientRect(), k = r.width / root.offsetWidth || 1;
      menuEl = h('div', { class: 'kv-menu', style: { left: (x - r.left) / k + 'px', top: (y - r.top) / k + 'px', minWidth: minW ? minW / k + 'px' : null } },
        ...items.map(it => it === '-' ? h('hr') : h('button', { disabled: it.disabled, onclick: e => { e.stopPropagation(); closeMenu(); sfx.tick(); it.fn(); } }, h('span', { class: 'kv-mk' }, it.on ? '✓' : ''), it.label)));
      root.append(menuEl);
      const mr = menuEl.getBoundingClientRect();
      if (mr.bottom > r.bottom - 6) menuEl.style.top = Math.max(6, (y - r.top) / k - menuEl.offsetHeight - 44) + 'px';
    };
    root.addEventListener('pointerdown', e => { if (menuEl && !menuEl.contains(e.target)) closeMenu(); });
    const field = (choices, sel, pick, o = {}) => {
      const cur = choices.find(c => c[0] === sel);
      const b = h('button', { class: 'kv-field' + (o.accent ? ' acc' : ''), title: o.title, onclick: e => { const rb = e.currentTarget.getBoundingClientRect(); popMenu(rb.left, rb.bottom + 2, [...choices.map(([v, l]) => ({ label: l, on: v === sel, fn: () => pick(v) })), ...(o.extra ? ['-', { label: o.extra[0], fn: o.extra[1] }] : [])], rb.width); } },
        h('span', { class: 'kv-fv' }, cur ? cur[1] : ''), ic('updown', 'sm'));
      return b;
    };
    const check = (label, on, fn) => h('button', { class: 'kv-check' + (on ? ' on' : ''), role: 'checkbox', 'aria-checked': String(on), onclick: () => { sfx.tick(); fn(!on); } }, h('i', {}, on ? ic('check') : null), h('span', {}, label));
    const modal = (title, body, btns, cls = '') => {
      const m = h('div', { class: 'kv-modal', onclick: e => { if (e.target === m) m.remove(); } });
      m.append(h('div', { class: 'kv-dlg ' + cls }, h('div', { class: 'kv-dico', html: motif('#fff', '#fde047') }), h('h4', {}, title), body,
        h('div', { class: 'kv-row' }, ...btns.map(([l, k, f]) => btn(l, { kind: k, onclick: () => { m.remove(); f && f(); } })))));
      root.append(m); sfx.pop(); return m;
    };
    const sheet = (title, body, foot, cls = '') => {
      const m = h('div', { class: 'kv-modal', onclick: e => { if (e.target === m) m.remove(); } });
      const close = h('button', { class: 'kv-x', title: t('Fermer', 'Close'), onclick: () => m.remove() }, ic('x'));
      m.append(h('div', { class: 'kv-sheet ' + cls }, h('div', { class: 'kv-sh' }, h('b', {}, title), close), body, foot || null));
      root.append(m); sfx.open(); return m;
    };

    /* ——— sélecteurs de fichiers et de dossiers (fictifs) ——— */
    const pickFiles = () => {
      const lib = LIB(); let where = TODO(); const chosen = new Set();
      const side = h('div', { class: 'kv-pside' }), list = h('div', { class: 'kv-plist' }), count = h('span', { class: 'kv-dim' });
      const addB = btn(t('Ajouter', 'Add'), { kind: 'pri', onclick: () => { const n = add(lib.filter(f => chosen.has(f.path))); m.remove(); n && say(n === 1 ? t('1 fichier MKV ajouté à la file.', '1 MKV file added to the queue.') : t(`${n} fichiers MKV ajoutés à la file.`, `${n} MKV files added to the queue.`)); } });
      const drawP = () => {
        side.innerHTML = ''; list.innerHTML = '';
        FOLDERS().slice(1).forEach(f => side.append(h('button', { class: 'kv-pf' + (f.dir.join('/') === where.join('/') ? ' on' : ''), style: { paddingLeft: 8 + 12 * (f.dir.length - 1) + 'px' }, onclick: () => { where = f.dir; chosen.clear(); drawP(); } }, ic('folder'), f.name)));
        const here = lib.filter(f => f.dir.join('/') === where.join('/'));
        const subs = FOLDERS().filter(f => f.dir.length === where.length + 1 && where.every((d, i) => f.dir[i] === d));
        subs.forEach(f => list.append(h('button', { class: 'kv-pi dir', ondblclick: () => { where = f.dir; drawP(); }, onclick: () => { where = f.dir; chosen.clear(); drawP(); } }, ic('folder'), h('span', {}, f.name), h('small', {}, '—'))));
        here.forEach(f => list.append(h('button', { class: 'kv-pi' + (chosen.has(f.path) ? ' on' : ''), onclick: () => { chosen.has(f.path) ? chosen.delete(f.path) : chosen.add(f.path); sfx.tick(); drawP(); }, ondblclick: () => { chosen.add(f.path); addB.click(); } }, ic('film'), h('span', {}, f.name), h('small', {}, size(f.gb * 1e9)))));
        if (!here.length && !subs.length) list.append(h('p', { class: 'kv-dim kv-pempty' }, t('Aucun fichier MKV ici.', 'No MKV file here.')));
        count.textContent = chosen.size ? t(`${chosen.size} sélectionné(s)`, `${chosen.size} selected`) : t('Cliquez pour sélectionner, double-cliquez pour ajouter', 'Click to select, double-click to add');
        addB.disabled = !chosen.size;
      };
      const all = btn(t('Tout sélectionner', 'Select All'), { onclick: () => { lib.filter(f => f.dir.join('/') === where.join('/')).forEach(f => chosen.add(f.path)); drawP(); } });
      const m = sheet(t('Ajouter des fichiers MKV', 'Add MKV files'), h('div', { class: 'kv-pick' }, side, list), h('div', { class: 'kv-pfoot' }, count, h('span', { class: 'tk-sp' }), all, btn(t('Annuler', 'Cancel'), { onclick: () => m.remove() }), addB), 'pick');
      drawP();
    };
    const pickFolder = (forDest = false) => {
      const lib = LIB(); let sel = forDest ? null : TODO().join('/');
      const list = h('div', { class: 'kv-plist wide' }), addB = btn(forDest ? t('Choisir', 'Choose') : t('Ajouter', 'Add'), { kind: 'pri' });
      const rows = forDest ? Object.entries(DEST()).filter(([k]) => k).map(([k, d]) => ({ key: k, name: d.label, sub: d.path, extra: `${size(free[d.disk])} ${t('libres', 'free')} · ${diskName(d.disk)}`, depth: 0 }))
        : FOLDERS().map(f => ({ key: f.dir.join('/'), name: f.name, sub: '/Volumes/Films/' + f.dir.join('/'), extra: (n => n === 1 ? t('1 MKV', '1 MKV') : t(`${n} MKV`, `${n} MKV`))(inside(f.dir, lib).length) + t(' avec les sous-dossiers', ' incl. subfolders'), depth: f.dir.length }));
      const drawF = () => {
        list.innerHTML = '';
        rows.forEach(r => list.append(h('button', { class: 'kv-pi' + (sel === r.key ? ' on' : ''), style: { paddingLeft: 10 + 18 * r.depth + 'px' }, onclick: () => { sel = r.key; sfx.tick(); drawF(); }, ondblclick: () => { sel = r.key; addB.click(); } }, ic(forDest ? 'disk' : 'folder'), h('span', {}, r.name, h('em', {}, r.sub)), h('small', {}, r.extra))));
        addB.disabled = sel == null;
      };
      addB.onclick = () => {
        m.remove();
        if (forDest) { if (!st.chosen.includes(sel)) st.chosen.push(sel); st.dest = sel; sfx.click(); draw(); say(t(`Destination : ${DEST()[sel].path}`, `Destination: ${DEST()[sel].path}`)); return; }
        const dir = sel ? sel.split('/') : [], files = inside(dir, lib), n = add(files);
        if (n) say(t(`Dossier « ${dir.length ? dir[dir.length - 1] : 'Films'} » : ${n} fichiers MKV ajoutés, sous-dossiers compris.`, `Folder “${dir.length ? dir[dir.length - 1] : 'Films'}”: ${n} MKV files added, subfolders included.`));
      };
      const m = sheet(forDest ? t('Choisir un dossier', 'Choose a folder') : t('Ajouter un dossier', 'Add folder'), list,
        h('div', { class: 'kv-pfoot' }, h('span', { class: 'kv-dim' }, forDest ? t('Les MP4 seront écrits dans ce dossier.', 'MP4 files will be written to this folder.') : t('Tous les MKV du dossier et de ses sous-dossiers sont ajoutés.', 'Every MKV in the folder and its subfolders is added.')), h('span', { class: 'tk-sp' }), btn(t('Annuler', 'Cancel'), { onclick: () => m.remove() }), addB), 'pick');
      drawF();
    };

    /* ——— réglages et FAQ ——— */
    const settings = () => {
      const body = h('div', { class: 'kv-set' });
      const card = (title, help, ...kids) => h('div', { class: 'kv-card' }, h('b', {}, title), help ? h('small', {}, help) : null, ...kids);
      const lab = s => h('label', {}, s);
      const drawS = () => {
        body.innerHTML = '';
        const updText = { idle: t('Version 1.0.1 (7)', 'Version 1.0.1 (7)'), checking: t('Recherche…', 'Checking…'), ok: t('Version 1.0.1 à jour', 'Version 1.0.1 is up to date') }[st.upd];
        const seg = h('div', { class: 'kv-seg' }, ...[['sand', t('Sable', 'Sand')], ['dark', t('Sombre', 'Dark')], ['auto', 'Auto']].map(([v, l]) => h('button', { class: st.appearance === v ? 'on' : '', onclick: () => { st.appearance = v; sfx.tick(); applyTheme(); drawS(); } }, l)));
        body.append(
          h('div', { class: 'kv-col' },
            card(t('Général', 'General'), null,
              lab(t('Langue', 'Language')), field([['auto', t('Automatique', 'Automatic')], ['fr', 'Français'], ['en', 'English'], ['es', 'Español'], ['it', 'Italiano']], L, v => {
                L = v; if (v === 'es' || v === 'it') say(t('La démo existe en français et en anglais ; l’appli parle aussi espagnol et italien.', 'The demo is in French and English; the app also speaks Spanish and Italian.'));
                drawS(); draw(); m.querySelector('.kv-sh b').textContent = t('Réglages', 'Settings');
              }),
              lab(t('Apparence', 'Appearance')), seg,
              check(t('Notifier à la fin de la file', 'Notify when the queue ends'), st.notify, v => { st.notify = v; drawS(); }),
              check(t('Empêcher la mise en veille pendant la conversion', 'Keep the Mac awake while converting'), st.awake, v => { st.awake = v; drawS(); })),
            card(t('Mises à jour', 'Updates'), t('Recherche quotidienne sur GitHub', 'Checked daily on GitHub'),
              check(t('Installer automatiquement', 'Install automatically'), st.autoInstall, v => { st.autoInstall = v; drawS(); }),
              h('div', { class: 'kv-row sp' }, h('span', { class: 'kv-dim' }, updText), btn(t('Rechercher maintenant', 'Check now'), { disabled: st.upd === 'checking', onclick: async () => { st.upd = 'checking'; drawS(); await pause_(1300); if (!alive()) return; st.upd = 'ok'; drawS(); } })))),
          h('div', { class: 'kv-col' },
            card(t('Fichiers créés', 'Created files'), null,
              lab(t('Si le MP4 existe déjà', 'If the MP4 already exists')), field([['number', t('Ajouter un numéro au nom', 'Add a number to the name')], ['skip', t('Ignorer le fichier', 'Skip the file')]], st.exists, v => { st.exists = v; drawS(); }),
              lab(t('Dossier par défaut', 'Default folder')), destField(() => drawS()),
              check(t('Garder les dates du fichier d’origine', 'Keep the original file dates'), st.dates, v => { st.dates = v; drawS(); }),
              check(t('Ajouter les MKV déposés et convertir aussitôt', 'Start converting as soon as files are added'), st.autostart, v => { st.autostart = v; drawS(); })),
            card(t('Compatibilité parfaite', 'Maximum compatibility'), t('Ces choix ne concernent que ce mode', 'These choices apply to this mode only'),
              lab(t('Débit de l’audio AAC', 'AAC audio bitrate')), field([128, 192, 256, 320].map(n => [n, `${n} kb/s`]), st.opts.bitrate, v => { st.opts.bitrate = v; drawS(); }),
              check(t('Ajouter une piste stéréo pour les pistes 5.1', 'Add a stereo track for 5.1 tracks'), st.opts.stereo, v => { st.opts.stereo = v; drawS(); draw(); }),
              check(t('Placer l’index au début du fichier', 'Put the index at the start of the file'), st.opts.faststart, v => { st.opts.faststart = v; drawS(); }))));
      };
      const m = sheet(t('Réglages', 'Settings'), body, null, 'set');
      drawS();
    };
    const FAQ = () => [
      [t('La qualité vidéo change-t-elle ?', 'Does video quality change?'), t('Non. La piste vidéo est copiée telle quelle dans le MP4, avec exactement la même qualité que dans le MKV.\n\nSelon vos réglages, seuls l’audio et les sous-titres changent de format.', 'No. The video track is copied into the MP4 as is, with exactly the same quality as in the MKV.\n\nDepending on your settings, only audio and subtitles change format.')],
      [t('Rapide ou Compatibilité parfaite ?', 'Fast or Maximum compatibility?'), t('Le mode Rapide copie la vidéo et l’audio dans le MP4. Il convertit en AAC les formats audio que le MP4 lit mal (DTS, TrueHD, PCM, FLAC, Vorbis, Opus). Le fichier se lit sur la plupart des lecteurs, mais pas sur tous.\n\nLe mode Compatibilité parfaite convertit tout l’audio en AAC, ajoute une piste stéréo aux pistes 5.1 et place l’index au début du fichier. La conversion prend plus de temps.\n\nLa vidéo n’est jamais réencodée. Un lecteur qui ne sait pas lire le format vidéo d’origine ne lira donc pas le MP4, quel que soit le mode.', 'Fast mode copies video and audio into the MP4. It converts to AAC the audio formats that MP4 players handle poorly (DTS, TrueHD, PCM, FLAC, Vorbis, Opus). The file plays on most players, though not all of them.\n\nMaximum compatibility converts all audio to AAC, adds a stereo track to 5.1 tracks and puts the index at the start of the file. It takes longer.\n\nVideo is never re-encoded. A player that cannot decode the original video format will not play the MP4 in either mode.')],
      [t('Quels sous-titres sont repris ?', 'Which subtitles are kept?'), t('Les sous-titres texte (SRT, ASS, SSA, WebVTT) sont intégrés au MP4 ou écrits dans des fichiers .SRT, selon votre choix. Les styles des fichiers ASS (couleurs, polices, positions) sont perdus.\n\nLes sous-titres en images (PGS des disques Blu-ray, VobSub des DVD) ne sont pas repris. mKVMP4 vous le signale sur le fichier et garde le MKV.', 'Text subtitles (SRT, ASS, SSA, WebVTT) go inside the MP4 or into .SRT files, as you choose. ASS styling (colours, fonts, positions) is lost.\n\nPicture subtitles (PGS from Blu-ray, VobSub from DVD) are not included. mKVMP4 flags the file and keeps the MKV.')],
      [t('Pas de sous-titres sur la PS3', 'No subtitles on the PS3'), t('La PS3 n’affiche pas les sous-titres contenus dans un MP4. D’autres lecteurs ont la même limite. Aucun réglage de mKVMP4 ne les fait apparaître sur ces appareils.', 'The PS3 does not display subtitles stored inside an MP4. Some other players share this limit. No mKVMP4 setting will make them appear on those devices.')],
      [t('Que deviennent mes MKV ?', 'What happens to my MKV files?'), t('Ils ne sont jamais modifiés. Un MP4 existant n’est jamais écrasé.\n\nSi vous cochez la mise à la corbeille, un MKV n’y part qu’après le contrôle de son MP4. Il reste en place dès qu’une piste ou les chapitres n’ont pas été repris.', 'They are never modified. An existing MP4 is never overwritten.\n\nIf you tick the Trash option, an MKV is moved there only after its MP4 has been checked. It stays put whenever a track or the chapters were left out.')],
      [t('Pourquoi un fichier échoue-t-il ?', 'Why does a file fail?'), t('Les causes habituelles sont un fichier incomplet ou abîmé, un disque plein, un dossier de destination protégé ou un format vidéo que le MP4 refuse.\n\nCliquez sur la ligne du fichier pour lire la raison. Le fichier partiel est supprimé.', 'The usual causes are an incomplete or damaged file, a full disk, a protected destination folder or a video format that MP4 refuses.\n\nClick the file’s row to read the reason. The partial file is deleted.')]
    ];
    const faq = () => {
      let q = 1; const nav = h('div', { class: 'kv-fnav' }), ans = h('div', { class: 'kv-fans' });
      const drawF = () => {
        const list = FAQ(); nav.innerHTML = ''; ans.innerHTML = '';
        list.forEach(([qq], i) => nav.append(h('button', { class: i === q ? 'on' : '', onclick: () => { q = i; sfx.tick(); drawF(); } }, qq)));
        ans.append(h('h3', {}, list[q][0]), ...list[q][1].split('\n\n').map(p => h('p', { html: p.replace(/mKVMP4/g, brand('mKVMP4', 'var(--brand)')) })));
      };
      sheet(t('Questions fréquentes', 'Frequently asked questions'), h('div', { class: 'kv-faq' }, nav, ans), null, 'faq');
      drawF();
    };

    /* ——— en-tête (bandeau de titre) ——— */
    const head = h('div', { class: 'kv-head', 'data-drag': '' });
    const drawHead = () => {
      head.innerHTML = '';
      head.append(wm.lights(w), h('b', { class: 'kv-name', html: brand('mKVMP4', 'var(--brand)') }), h('span', { class: 'tk-sp' }),
        btn('FAQ', { icon: 'help', onclick: faq }), btn(t('Réglages', 'Settings'), { icon: 'sliders', onclick: settings }));
    };

    /* ——— colonne de gauche ——— */
    const side = h('aside', { class: 'kv-side' });
    const destField = after => {
      const d = DEST(); const choices = [['', d[''].label], ...st.chosen.map(k => [k, d[k].label])];
      return field(choices, st.dest, v => { st.dest = v; draw(); after && after(); }, { extra: [t('Choisir un dossier…', 'Choose a folder…'), () => pickFolder(true)], title: st.dest ? d[st.dest].path : d[''].label });
    };
    const drawSide = () => {
      side.innerHTML = '';
      const o = st.opts;
      const opt = (mode, name, help) => h('button', { class: 'kv-opt' + (o.mode === mode ? ' on' : ''), onclick: () => { o.mode = mode; sfx.tick(); draw(); } }, h('i'), h('span', {}, h('b', {}, name), h('small', {}, help)));
      side.append(
        h('button', { class: 'kv-add', onclick: pickFiles }, ic('plus'), t('Ajouter des fichiers MKV', 'Add MKV files')),
        h('div', { class: 'kv-grp' }, h('h5', {}, t('Mode de conversion', 'Conversion mode')),
          opt('fast', t('Rapide', 'Fast'), t('Copie vidéo et audio. Lisible sur la plupart des lecteurs.', 'Copies video and audio. Plays on most players.')),
          opt('compatible', t('Compatibilité parfaite', 'Maximum compatibility'), t('Audio converti en AAC. Plus lent.', 'Audio converted to AAC. Slower.'))),
        h('div', { class: 'kv-grp' }, h('h5', {}, t('Pistes', 'Tracks')),
          h('label', {}, 'Audio'), field([['all', t('Toutes les pistes', 'All tracks')], ['first', t('Piste principale seule', 'Main track only')]], o.audio, v => { o.audio = v; draw(); }),
          h('label', {}, t('Sous-titres', 'Subtitles')), field([['embed', t('Intégrés au MP4', 'Inside the MP4')], ['files', t('Fichiers .SRT à côté', 'Separate .SRT files')], ['both', t('Les deux', 'Both')], ['none', t('Ignorés', 'Ignored')]], o.subs, v => { o.subs = v; draw(); }),
          check(t('Garder les chapitres', 'Keep chapters'), o.chapters, v => { o.chapters = v; draw(); })),
        h('div', { class: 'kv-grp' }, h('h5', {}, 'Destination'), destField(),
          h('label', {}, t('Fichiers en parallèle', 'Files at once')), field([1, 2, 3, 4, 5, 6, 7, 8].map(n => [n, String(n)]), st.parallel, v => { st.parallel = v; draw(); pump(); }, { accent: true }),
          check(t('Mettre le MKV à la corbeille après succès', 'Move the MKV to the Trash on success'), st.trash, v => { st.trash = v; draw(); })),
        h('div', { class: 'kv-motif', html: motif('currentColor', 'currentColor') }));
    };

    /* ——— file d'attente ——— */
    const main = h('div', { class: 'kv-main' }), queue = h('div', { class: 'kv-queue' }), foot = h('div', { class: 'kv-foot' });
    let detail = null;
    const stateCell = it => {
      const line = (g, s, cls) => h('div', { class: 'kv-st ' + cls }, ic(g), h('span', {}, s));
      switch (it.state) {
        case 'probing': return line('clock', t('Analyse…', 'Reading…'), 'mut');
        case 'ready': return line('clock', st.running && st.batch.has(it.id) ? t('En attente', 'Waiting') : t('Prêt', 'Ready'), 'mut');
        case 'running': { const c = h('div', { class: 'kv-run', 'data-id': it.id }); fillRun(c, it); return c; }
        case 'done': return line('check', t(`Terminé en ${dur(it.seconds)}`, `Done in ${dur(it.seconds)}`), 'ok');
        case 'warning': return line('warn', t('Terminé avec réserve', 'Done with a note'), 'wn');
        case 'skipped': return line('check', t('MP4 déjà là', 'MP4 exists'), 'mut');
        default: return it.info ? line('x', t('Échec', 'Failed'), 'dg') : line('clock', t('À vérifier', 'To check'), 'mut');
      }
    };
    const fillRun = (c, it) => {
      const pct = Math.floor(it.frac * 100);
      c.innerHTML = '';
      c.append(h('div', { class: 'kv-st acc' }, ic(st.paused ? 'pause' : 'sync', st.paused ? '' : 'spin'), h('span', {}, st.paused ? `${pct} % · ${t('En pause', 'Paused')}` : `${pct} %` + (it.frac > .02 ? ` · ${Math.round(it.speed)}×` : ''))),
        h('div', { class: 'kv-prog' }, h('i', { style: { width: it.frac * 100 + '%' } })));
    };
    const noteCell = it => {
      if (it.failure) { const f = failText(it.failure); return h('span', { class: 'dg', title: f[1] }, f[0]); }
      const p = planOf(it);
      if (p && p.res.length) { const r = resText(p.res[0]); return h('span', { class: 'wn', title: r[1] }, r[0]); }
      if (it.info) return h('span', { class: 'mut' }, subCount(it.info.s.length));
      return h('span');
    };
    const row = it => {
      const p = planOf(it), compact = st.sel != null;
      const r = h('div', { class: 'kv-tr' + (st.sel === it.id ? ' sel' : ''), onclick: () => { st.sel = st.sel === it.id ? null : it.id; sfx.tick(); draw(); },
        oncontextmenu: e => { e.preventDefault(); popMenu(e.clientX, e.clientY, [{ label: t('Afficher dans le Finder', 'Show in Finder'), fn: () => reveal(it) }, { label: t('Reconvertir', 'Convert again'), disabled: it.state === 'running' || it.state === 'probing', fn: () => retry(it.id) }, '-', { label: t('Retirer de la file', 'Remove from queue'), fn: () => removeItem(it.id) }]); } },
        h('div', { class: 'c-file', title: it.path }, h('span', {}, it.name), h('small', {}, ['Films', ...it.dir].slice(-2).join(' / '))),
        compact ? null : h('div', { class: 'c-tracks' }, p ? tracksText(p) : ''),
        compact ? null : h('div', { class: 'c-note' }, noteCell(it)),
        h('div', { class: 'c-size' }, size(it.bytes)),
        h('div', { class: 'c-state' }, stateCell(it)));
      return r;
    };
    const drawQueue = () => {
      queue.innerHTML = ''; queue.className = 'kv-queue' + (st.sel != null ? ' compact' : '');
      if (!st.items.length) {
        queue.append(h('div', { class: 'kv-empty' },
          h('div', { class: 'kv-logo', html: motif('#fff', '#fde047') }),
          h('h2', {}, t('Déposez vos fichiers MKV ici', 'Drop your MKV files here')),
          h('p', {}, t('Fichiers seuls ou dossiers entiers. Aucun fichier d’origine n’est modifié.', 'Single files or whole folders. Your original files are never modified.')),
          btn(t('Choisir un dossier', 'Choose a folder'), { icon: 'folder', kind: 'tall', onclick: () => pickFolder() })));
        return;
      }
      const tabs = h('div', { class: 'kv-tabs' }, ...[['all', 'Tous', 'All'], ['pending', 'En attente', 'Waiting'], ['done', 'Terminés', 'Done'], ['check', 'À vérifier', 'To check']].map(([f, a, b]) =>
        h('button', { class: st.filter === f ? 'on' : '', onclick: () => { st.filter = f; sfx.tick(); draw(); } }, `${t(a, b)} ${filtered(f).length}`)));
      const tools = h('div', { class: 'kv-tools' + (st.sel != null ? ' stack' : '') },
        h('div', { class: 'kv-row' }, btn(t('Ajouter un dossier', 'Add folder'), { icon: 'folder', onclick: () => pickFolder() }),
          btn(t('Retirer les terminés', 'Remove finished'), { icon: 'trash', disabled: !st.items.some(i => finished(i.state)), onclick: () => { st.items = st.items.filter(i => !finished(i.state)); if (st.sel && !st.items.some(i => i.id === st.sel)) st.sel = null; sfx.close(); draw(); } })),
        st.sel != null ? null : h('span', { class: 'tk-sp' }), tabs);
      const headRow = h('div', { class: 'kv-tr kv-th' }, h('div', { class: 'c-file' }, t('FICHIER', 'FILE')), st.sel != null ? null : h('div', { class: 'c-tracks' }, t('PISTES', 'TRACKS')), st.sel != null ? null : h('div', { class: 'c-note' }, t('REMARQUE', 'NOTE')), h('div', { class: 'c-size' }, t('TAILLE', 'SIZE')), h('div', { class: 'c-state' }, t('ÉTAT', 'STATUS')));
      const rows = filtered(st.filter);
      const strip = h('button', { class: 'kv-strip', onclick: () => pickFolder() }, ic('film'), h('span', {}, st.sel != null ? t('Déposez des MKV ou des dossiers.', 'Drop MKV files or folders.') : st.trash ? t('Déposez des fichiers MKV ou des dossiers entiers. Les MKV réussis iront à la corbeille.', 'Drop MKV files or whole folders. Converted MKVs will go to the Trash.') : t('Déposez des fichiers MKV ou des dossiers entiers. Aucun fichier d’origine n’est modifié.', 'Drop MKV files or whole folders. Your original files are never modified.')));
      queue.append(tools, headRow, h('div', { class: 'kv-scroll' }, h('div', {}, ...rows.map(row)), strip));
    };
    const drawDetail = () => {
      detail && detail.remove(); detail = null;
      const it = st.items.find(i => i.id === st.sel); if (!it) return;
      const p = planOf(it);
      const mono = s => h('div', { class: 'kv-mono' }, s);
      const callout = (s, danger) => h('div', { class: 'kv-call' + (danger ? ' dg' : '') }, ic('warn'), h('span', {}, s));
      const lines = [];
      if (p && it.info) {
        let n = 0;
        for (const x of p.tracks) {
          const drop = x.action === 'drop';
          if (x.kind === 'video') lines.push([t('Vidéo', 'Video'), `${codec(x.c)} · ${x.f.w} × ${x.f.h} · ${t(`${nf(x.f.fps, x.f.fps % 1 ? 3 : 0)} i/s`, `${nf(x.f.fps, x.f.fps % 1 ? 3 : 0)} fps`)}`, t('Copiée', 'Copied'), 'ok']);
          else if (x.kind === 'audio') {
            n++;
            let act = drop ? t('Ignorée', 'Left out') : x.action === 'toAAC' ? '→ AAC' : t('Copiée', 'Copied');
            if (x.stereo) act += ' ' + t('+ stéréo', '+ stereo');
            lines.push([t(`Audio ${n} · ${langName(x.lg)}`, `Audio ${n} · ${langName(x.lg)}`), `${codec(x.c)} ${chans(x.ch)}` + (x.br ? ` · ${x.br} kb/s` : ''), act, drop ? 'wn' : x.action === 'toAAC' || x.stereo ? 'acc' : 'ok']);
          } else lines.push([t(`Sous-titres · ${langName(x.lg)}`, `Subtitles · ${langName(x.lg)}`), codec(x.c), drop ? t('Ignorés', 'Left out') : { embed: t('Intégrés', 'Included'), file: t('Fichier .SRT', '.SRT file'), embedAndFile: t('Intégrés + .SRT', 'Included + .SRT') }[x.action], drop ? 'wn' : 'ok']);
        }
        if (p.chapters > 0) lines.push([t('Chapitres', 'Chapters'), t(`${p.chapters} chapitres`, `${p.chapters} chapters`), p.keep ? t('Gardés', 'Kept') : t('Retirés', 'Removed'), p.keep ? 'ok' : 'wn']);
      }
      const canRetry = finished(it.state) || it.state === 'failed';
      detail = h('div', { class: 'kv-detail' },
        h('div', { class: 'kv-dscroll' },
          h('div', { class: 'kv-dh' }, h('b', {}, it.name), h('button', { class: 'kv-x', title: t('Fermer', 'Close'), onclick: () => { st.sel = null; draw(); } }, ic('x'))),
          mono('/Volumes/Films/' + it.dir.join('/') + '/'),
          it.failure ? callout(failText(it.failure)[1], true) : null,
          ...(p ? p.res.map(r => callout(resText(r)[1])) : []),
          it.mkvKept ? callout(t('Le MKV est conservé : certaines pistes n’ont pas été reprises.', 'The MKV is kept because some tracks were left out.')) : null,
          lines.length ? h('div', { class: 'kv-lines' }, ...lines.map(([a, b, c, k]) => h('div', { class: 'kv-line' }, h('div', {}, h('span', {}, a), h('small', {}, b)), h('em', { class: k }, c)))) : null,
          it.output && finished(it.state) ? h('div', { class: 'kv-out' }, h('h5', {}, t('Fichier créé', 'Created file')), mono(it.output.split('/').pop()),
            it.state !== 'skipped' ? mono(t(`${size(it.outBytes)} · durée vérifiée`, `${size(it.outBytes)} · duration checked`)) : null,
            it.trashed ? mono(t('MKV d’origine mis à la corbeille', 'Original MKV moved to the Trash')) : null) : null),
        h('div', { class: 'kv-dfoot' }, btn(t('Reconvertir', 'Convert again'), { icon: 'sync', disabled: !canRetry, onclick: () => retry(it.id) }), btn(t('Afficher dans le Finder', 'Show in Finder'), { icon: 'folder', kind: 'pri', onclick: () => reveal(it) })));
      main.querySelector('.kv-qd').append(detail);
    };
    const drawFoot = () => {
      foot.innerHTML = '';
      if (st.running) {
        const sum = h('div', { class: 'kv-sum' });
        foot.append(sum, h('span', { class: 'tk-sp' }), btn(t('ARRÊTER', 'STOP'), { kind: 'tall', onclick: stop }),
          btn(st.paused ? t('REPRENDRE', 'RESUME') : 'PAUSE', { kind: 'pri tall wide', icon: st.paused ? 'play' : 'pause', onclick: togglePause }));
        fillSum();
        return;
      }
      const waiting = st.items.filter(i => i.state === 'ready' || i.state === 'probing');
      let info;
      if (!st.items.length) info = h('span', { class: 'mut' }, t('La file est vide', 'The queue is empty'));
      else if (!waiting.length) info = h('span', { class: 'mut' }, t(`File terminée : ${st.items.filter(i => finished(i.state)).length} convertis, ${filtered('check').length} à vérifier`, `Queue finished: ${st.items.filter(i => finished(i.state)).length} converted, ${filtered('check').length} to check`));
      else {
        const total = size(waiting.reduce((a, i) => a + i.bytes, 0)), disk = diskOf();
        info = h('span', {}, h('b', {}, waiting.length === 1 ? t('1 fichier', '1 file') : t(`${waiting.length} fichiers`, `${waiting.length} files`)), h('span', { class: 'mut' }, ` · ${t(`${total} · ${size(free[disk])} libres sur le disque de destination`, `${total} · ${size(free[disk])} free on the destination disk`)}`));
      }
      foot.append(info, h('span', { class: 'tk-sp' }), btn(t('CONVERTIR', 'CONVERT'), { kind: 'pri tall', icon: st.items.length ? 'play' : null, disabled: !canStart(), onclick: start }));
    };
    const fillSum = () => {
      const sum = foot.querySelector('.kv-sum'); if (!sum) return;
      const p = batchProgress();
      const det = st.paused ? t('en pause', 'paused') : p.eta != null ? t(`environ ${dur(p.eta)} restantes · ${size(p.rate)}/s`, `about ${dur(p.eta)} left · ${size(p.rate)}/s`) : t('démarrage…', 'starting…');
      sum.innerHTML = '';
      sum.append(h('div', {}, h('b', {}, t(`${p.done} sur ${p.total}`, `${p.done} of ${p.total}`)), h('span', { class: 'mut' }, ' · ' + det)), h('div', { class: 'kv-bprog' }, h('i', { style: { width: p.frac * 100 + '%' } })));
    };
    let lastSum = 0;
    const drawLive = () => {
      for (const c of queue.querySelectorAll('.kv-run')) { const it = st.items.find(i => i.id === +c.dataset.id); if (it && it.state === 'running') fillRun(c, it); }
      const now = performance.now(); if (now - lastSum > 500) { lastSum = now; fillSum(); }
    };

    const draw = () => { drawHead(); drawSide(); drawQueue(); drawDetail(); drawFoot(); };
    const applyTheme = () => { root.classList.toggle('sand', st.appearance === 'sand'); root.classList.toggle('dark', st.appearance === 'dark'); };

    main.append(h('div', { class: 'kv-qd' }, queue), foot);
    root.append(head, h('div', { class: 'kv-body' }, side, main));
    draw();
    return root;
  }, 'kvw');
}
