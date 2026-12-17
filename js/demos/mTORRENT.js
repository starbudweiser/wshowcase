/* Réplique interactive de mTORRENT : recherche sur plusieurs sources, filtres, tri, inspecteur, téléchargements animés, portails, bande-annonce,
   sous-titres, convertisseurs MKV → MP4 et EPUB, état des sources, section Android, historique, recherches suivies, choix des fichiers,
   réglages et « À propos ». Catalogue d'exemple : images Linux, films ouverts de la Blender
   Foundation, films et livres du domaine public. Rien n'est cherché ni téléchargé. */
import { css, h, T } from './tk.js';
import { toast, icon, sfx, wait, reduced, wm, brand } from './kit.js';
const CSS = 'css/demos/mTORRENT.css';

const R = (title, scope, seeders, leechers, size, sources, tags, o = {}) => ({ title, scope, seeders, leechers, size, sources, tags, trusted: false, ...o });
const DATA = [
  R('Ubuntu 26.04 LTS Desktop amd64 ISO', 'pc', 4821, 212, 6.1e9, ['Knaben', 'TPB'], [], { trusted: true }),
  R('Debian 13 netinst arm64 ISO', 'mac', 1530, 41, 0.74e9, ['Knaben'], [], { trusted: true }),
  R('Fedora Workstation 44 Live x86_64 ISO', 'pc', 987, 63, 2.4e9, ['Knaben', 'TPB'], []),
  R('Arch Linux 2026.11.01 x86_64 ISO', 'pc', 1204, 55, 1.3e9, ['TPB'], [], { trusted: true }),
  R('Big Buck Bunny (2008) 2160p HEVC Open Movie', 'movies', 863, 74, 4.2e9, ['Knaben', 'YTS'], ['2160p', 'HEVC'], { trusted: true, movie: true }),
  R('Sintel (2010) 1080p Open Movie VF VOSTFR', 'movies', 612, 38, 1.7e9, ['YTS', 'Torrent9'], ['1080p'], { movie: true, fr: true }),
  R('Tears of Steel (2012) 2160p Open Movie', 'movies', 430, 29, 6.7e9, ['Knaben'], ['2160p'], { movie: true }),
  R('Night of the Living Dead (1968) 1080p Public Domain', 'movies', 389, 22, 2.1e9, ['TPB', 'Knaben'], ['1080p'], { movie: true }),
  R('Nosferatu (1922) 1080p HEVC Domaine public VOSTFR', 'movies', 254, 17, 1.4e9, ['Torrent9'], ['1080p', 'HEVC'], { movie: true, fr: true }),
  R('Charade (1963) 1080p Public Domain', 'movies', 198, 14, 2.3e9, ['YTS'], ['1080p'], { movie: true }),
  R('Flash Gordon (1936) serial, Public Domain', 'series', 96, 8, 3.3e9, ['Knaben'], []),
  R('The Lucy Show, public domain episodes', 'series', 71, 6, 1.9e9, ['TPB'], []),
  R('Prelinger Archives: American documentaries', 'docs', 88, 11, 5.4e9, ['Knaben'], []),
  R('The Jack Benny Program, public domain shows', 'tv', 64, 5, 2.8e9, ['TPB'], []),
  R('Jules Verne, 20 000 lieues sous les mers EPUB FR', 'books', 142, 3, 2.4e6, ['Knaben', 'Torrent9'], ['EPUB'], { trusted: true, fr: true }),
  R('Pepper&Carrot, intégrale CBZ (CC-BY)', 'books', 231, 9, 412e6, ['Nyaa', 'OxTorrent'], ['CBZ'], { fr: true }),
  R('Maurice Leblanc, Arsène Lupin gentleman-cambrioleur PDF FR', 'books', 64, 2, 5.1e6, ['OxTorrent'], ['PDF'], { fr: true }),
  R('Gaston Leroux, Le Mystère de la chambre jaune EPUB FR', 'books', 83, 3, 1.1e6, ['OxTorrent', 'Torrent9'], ['EPUB'], { fr: true }),
  R('Mary Shelley, Frankenstein PDF', 'books', 77, 2, 3.8e6, ['Knaben'], ['PDF']),
  R('LibriVox, Pride and Prejudice M4B', 'books', 118, 7, 331e6, ['Knaben'], ['M4B']),
  R('VLC for Android 3.6 APK (GPL)', 'android', 342, 12, 41e6, ['BitSearch', 'Knaben'], [], { trusted: true }),
  R('F-Droid 1.21 APK, open source store', 'android', 188, 7, 12e6, ['TPB', 'TorrentCSV', 'LimeTorrents'], []),
  R('Organic Maps Android APK (open source)', 'android', 96, 4, 118e6, ['TheRARBG', 'TorrentDL', 'BT4G'], []),
  R('NewPipe 0.28 APK (GPL)', 'android', 57, 3, 11e6, ['LimeTorrents', 'BT4G'], [])
];
const SCOPES = [['all', 'Général', 'All', '▦'], ['movies', 'Films', 'Movies', '🎬'], ['series', 'Séries TV', 'TV Shows', '📺'], ['docs', 'Documentaires', 'Documentaries', '🌍'],
  ['tv', 'Émissions TV', 'TV Programs', '🎙'], ['pc', 'Jeux PC', 'PC Games', '🖥'], ['mac', 'Jeux Mac', 'Mac Games', '⌘'], ['books', 'Livres, BD & Audio', 'Books, Comics & Audio', '📚'], ['android', 'Android (APK)', 'Android (APK)', '📱']];
const PORTALS = ['Knaben', 'Torrent9', 'TPB', 'YTS', 'Nyaa', 'TorrentCSV', 'TheRARBG', 'BitSearch', 'TorrentDL', 'OxTorrent', 'LimeTorrents', 'BT4G'];
const size = n => { const u = T('o,Ko,Mo,Go', 'B,KB,MB,GB').split(','); let i = 0; while (n >= 1000 && i < 3) { n /= 1000; i++; } const s = n >= 100 || !i ? String(Math.round(n)) : n.toFixed(1); return T(s.replace('.', ','), s) + ' ' + u[i]; };
const hash = s => { let a = 2166136261, out = ''; while (out.length < 40) { for (const c of s) a = Math.imul(a ^ c.charCodeAt(0), 16777619) >>> 0; out += a.toString(16).padStart(8, '0'); s += '.'; } return out.slice(0, 40); };

export function open(app) {
  css(CSS);
  return wm.open({ id: 'app:' + app.id, appId: app.id, title: app.id, w: 1180, h: 700, minw: 900, minh: 520, bare: true, cls: 'tkwin mtw', build: w => build(app, w) });
}

function build(app, w) {
  const st = { q: '', scope: 'all', langs: new Set(), filter: 'all', sort: 'score', asc: false, sel: null, searching: false, results: [], drawer: false, portals: false, portal: 'Knaben', pscope: 'movies', theme: document.documentElement.dataset.theme === 'light' ? 'sand' : 'dark', auto: true, upd: 'idle', dl: [], history: [], watches: [], got: new Set(), mkv: false, books: false, down: 0, ratio: 0, text: 0 };
  const root = h('div', { class: 'tk mt' }), side = h('aside', { class: 'mt-side mt-surf' }), top = h('div', { class: 'mt-top' }), card = h('div', { class: 'mt-card' }), catalog = h('aside', { class: 'mt-cat mt-surf' });
  if (st.theme === 'sand') { root.classList.add('sand'); w.el.classList.add('sand'); }
  const body = h('div', { class: 'mt-body' }, card, catalog);
  const alive = () => root.isConnected;
  const say = text => toast({ icon: icon(app.id), title: 'mTORRENT', body: text });
  const pause = ms => wait(reduced() ? Math.min(ms, 60) : ms);
  const name = () => h('span', { class: 'mt-name', html: brand(app.id, 'var(--brand)') });
  const btn = (label, cls, f) => h('button', { class: 'mt-btn ' + (cls || ''), onclick: e => { e.stopPropagation(); sfx.click(); f(e); } }, label);
  const scopeName = id => { const s = SCOPES.find(x => x[0] === id); return T(s[1], s[2]); };

  /* ——— recherche ——— */
  const search = async () => {
    const q = st.q.trim(); if (!q || st.searching) return;
    st.history = [q, ...st.history.filter(x => x !== q)].slice(0, 8);
    st.searching = true; st.results = []; st.sel = null; draw(); await pause(900); if (!alive()) return;
    const words = q.toLowerCase().split(/\s+/);
    st.results = DATA.filter(d => words.every(x => d.title.toLowerCase().includes(x)));
    st.searching = false; st.ms = 640; draw();
  };
  const showAll = () => { st.results = DATA.slice(); st.sel = st.results[0]; };
  const visible = () => {
    let l = st.results.filter(d => (st.scope === 'all' || d.scope === st.scope) && (!st.langs.size || (st.langs.has('fr') && d.fr) || (st.langs.has('en') && !d.fr))
      && (st.filter === 'all' || (st.filter === 'trusted' ? d.trusted : d.tags.includes(st.filter))));
    const key = { score: d => d.seeders + (d.trusted ? 900 : 0), title: d => d.title.toLowerCase(), seeders: d => d.seeders, leechers: d => d.leechers, size: d => d.size, sources: d => d.sources.length }[st.sort];
    return l.sort((a, b) => (key(a) > key(b) ? 1 : -1) * (st.asc ? 1 : -1));
  };

  /* ——— téléchargements ——— */
  let timer = null;
  const download = d => {
    if (st.dl.some(x => x.d === d)) { st.drawer = true; draw(); return; }
    st.got.add(d); st.dl.unshift({ d, p: 0, paused: false, rate: 18e6 + (d.seeders % 40) * 1e6 }); st.drawer = true; sfx.click(); draw(); tick();
    say(T('Ajouté aux téléchargements (simulation).', 'Added to downloads (simulation).'));
  };
  const tick = () => { if (timer) return; timer = setInterval(() => {
    if (!alive()) { clearInterval(timer); return; }
    let live = false;
    for (const x of st.dl) if (!x.paused && x.p < 1) { x.p = Math.min(1, x.p + Math.max(.012, x.rate / x.d.size / 3)); live = true; if (x.p === 1) say(T(`Téléchargement terminé : ${x.d.title}`, `Download complete: ${x.d.title}`)); }
    drawDrawer(); drawTop();
    if (!live) { clearInterval(timer); timer = null; }
  }, 500); };

  /* ——— fenêtres internes ——— */
  const sheet = (cls, ...kids) => { const m = h('div', { class: 'mt-scrim', onclick: e => e.target === m && m.remove() }, h('div', { class: 'mt-sheet ' + cls }, ...kids)); root.append(m); return m; };
  const check = (on, label, f) => h('label', { class: 'mt-check' }, h('input', { type: 'checkbox', checked: on || null, onchange: e => f(e.target.checked) }), h('span', {}, label));
  const history = () => {
    const list = h('div', { class: 'mt-list' }, ...(st.history.length ? st.history.map(q => btn(q, '', () => { m.remove(); st.q = q; drawSide(); search(); })) : [h('p', { class: 'mt-dim' }, T('Lancez une recherche : elle apparaîtra ici.', 'Run a search and it will show up here.'))]));
    const m = sheet('mid', h('h4', {}, T('Recherches récentes', 'Recent searches')), list, h('div', { class: 'mt-foot' }, btn(T('Effacer l’historique', 'Clear history'), '', () => { st.history = []; m.remove(); }), btn(T('Fermer', 'Close'), 'pri', () => m.remove())));
  };
  const watches = () => {
    const list = h('div', { class: 'mt-list' });
    const fill = () => list.replaceChildren(...(st.watches.length ? st.watches.map(x => h('div', { class: 'mt-line' }, h('span', {}, x.q), h('span', { class: 'mt-two' }, check(x.auto, T('Télécharger seul', 'Auto-download'), v => x.auto = v), btn('✕', 'sq sm', () => { st.watches = st.watches.filter(y => y !== x); fill(); drawTop(); }))))
      : [h('p', { class: 'mt-dim' }, T('Aucune recherche suivie.', 'No followed search.'))]));
    const q = st.q.trim();
    const add = btn(q ? T(`Suivre « ${q} »`, `Follow “${q}”`) : T('Saisissez d’abord une recherche', 'Enter a search first'), q ? '' : 'off', () => { if (q && !st.watches.some(x => x.q === q)) { st.watches.push({ q, auto: false }); fill(); drawTop(); } });
    const m = sheet('mid', h('h4', {}, T('Recherches suivies', 'Followed searches')), h('p', { class: 'mt-dim' }, T('Relancées toutes les deux heures tant que l’appli est ouverte ; chaque nouvel épisode est signalé une fois.', 'Run again every two hours while the app is open; each new episode is reported once.')), list,
      h('div', { class: 'mt-foot' }, add, btn(T('Fermer', 'Close'), 'pri', () => m.remove())));
    fill();
  };
  const files = x => {
    const parts = x.files || (x.files = [['video.mkv', .9], ['subtitles.srt', .002], ['sample.mkv', .08], ['readme.txt', .001]].map(([n, k]) => ({ n, size: x.d.size * k, on: true })));
    const m = sheet('mid', h('h4', {}, T('Choisir les fichiers', 'Choose files')), h('p', { class: 'mt-dim' }, x.d.title),
      h('div', { class: 'mt-list' }, ...parts.map(f => h('div', { class: 'mt-line' }, check(f.on, f.n, v => f.on = v), h('span', { class: 'mt-dim' }, size(f.size))))),
      h('div', { class: 'mt-foot' }, btn(T('Fermer', 'Close'), '', () => m.remove()), btn(T('Appliquer', 'Apply'), 'pri', () => { m.remove(); say(T('Sélection appliquée (simulation).', 'Selection applied (simulation).')); })));
  };
  const LANGS = [['fr', 'Français', 'French'], ['en', 'Anglais', 'English'], ['it', 'Italien', 'Italian'], ['es', 'Espagnol', 'Spanish'], ['de', 'Allemand', 'German'], ['pt', 'Portugais', 'Portuguese']];
  const subtitles = x => {
    const langs = new Set(['fr', 'en']), picked = new Set(), list = h('div', { class: 'mt-list' }), foot = h('div', { class: 'mt-foot' });
    const base = x.d.title.replace(/\s*\(\d{4}\).*$/, '');
    const found = () => [...langs].flatMap((l, i) => [0, 1].map(k => ({ id: l + k, l, name: `${base}.${l}.${k ? 'sdh' : '1080p'}.srt`, exact: !k, sdh: !!k, dl: 4200 - i * 700 - k * 1500 })));
    const fill = () => {
      const rows = found();
      list.replaceChildren(...(rows.length ? rows.map(r => h('div', { class: 'mt-line' }, check(picked.has(r.id), r.name, v => { v ? picked.add(r.id) : picked.delete(r.id); fill(); }),
        h('span', { class: 'mt-dim' }, [r.exact ? T('Correspond au fichier', 'Matches the file') : '', r.sdh ? 'SDH' : '', `↓ ${r.dl}`].filter(Boolean).join(' · ')))) : [h('p', { class: 'mt-dim' }, T('Choisissez au moins une langue.', 'Pick at least one language.'))]));
      foot.replaceChildren(btn(T('Fermer', 'Close'), '', () => m.remove()), btn(T(`Télécharger (${picked.size})`, `Download (${picked.size})`), picked.size ? 'pri' : 'off', () => { if (!picked.size) return; m.remove(); say(T(`${picked.size} sous-titre(s) enregistré(s) à côté de la vidéo (simulation).`, `${picked.size} subtitle file(s) saved next to the video (simulation).`)); }));
    };
    const chips = h('div', { class: 'mt-chips' }, ...LANGS.map(([id, fr, en]) => { const b = h('button', { class: 'mt-chip' + (langs.has(id) ? ' on' : ''), onclick: () => { langs.has(id) ? langs.delete(id) : langs.add(id); b.classList.toggle('on'); sfx.tick(); fill(); } }, T(fr, en)); return b; }));
    const m = sheet('mid', h('h4', {}, T('Sous-titres', 'Subtitles')), h('p', { class: 'mt-dim' }, x.d.title), chips, list, foot);
    fill();
  };
  const doctor = () => {
    const rows = h('div', { class: 'mt-list' });
    const m = sheet('mid', h('h4', {}, T('État des sources', 'Source status')), rows, h('div', { class: 'mt-foot' }, btn(T('Fermer', 'Close'), '', () => m.remove())));
    PORTALS.forEach(async (p, i) => { const r = h('div', { class: 'mt-line' }, h('span', {}, p), h('em', {}, T('Vérification…', 'Checking…'))); rows.append(r); await pause(500 + i * 280); r.lastChild.textContent = `✓ ${180 + i * 97} ms`; r.lastChild.className = 'ok'; });
  };
  const converter = mkv => {
    const files = mkv ? ['Sintel.2010.1080p.mkv', 'Tears.of.Steel.2160p.mkv', 'Big.Buck.Bunny.mkv'] : ['Pepper&Carrot 01.cbz', 'Frankenstein.pdf'];
    const lines = files.map(f => h('div', { class: 'mt-job' }, h('div', { class: 'mt-line' }, h('span', {}, f), h('em', {}, T('En attente', 'Queued'))), h('div', { class: 'mt-prog' }, h('i'))));
    let run = false;
    const go = btn(mkv ? T('Convertir', 'Convert') : T('Convertir en KEPUB', 'Convert to KEPUB'), 'pri', async () => {
      if (run) return; run = true; go.disabled = true;
      for (const l of lines) { const em = l.querySelector('em'), bar = l.querySelector('i'); em.textContent = T('Conversion…', 'Converting…'); for (let p = 10; p <= 100; p += 10) { bar.style.width = p + '%'; await pause(130); if (!l.isConnected) return; } em.textContent = '✓ ' + T('Terminé', 'Done'); em.className = 'ok'; }
      say(T('Conversion terminée (simulation).', 'Conversion finished (simulation).'));
    });
    const m = sheet('mid', h('h4', {}, mkv ? T('Convertisseur MKV → MP4', 'MKV → MP4 Converter') : T('Convertisseur → EPUB liseuse', 'Converter → E-reader EPUB')),
      h('p', {}, mkv ? T('Remuxage sans ré-encodage vidéo, file d’attente par lots.', 'Lossless video remuxing, batch queue.') : T('BD et livres convertis pour la liseuse, envoi vers Kobo.', 'Comics and books converted for your reader, sent to Kobo.')),
      h('div', { class: 'mt-list' }, ...lines), h('div', { class: 'mt-foot' }, btn(T('Fermer', 'Close'), '', () => m.remove()), go));
  };
  const trailer = async d => {
    const screen = h('div', { class: 'mt-screen' }, h('b', {}, T('Recherche de la bande-annonce VF / VOSTFR…', 'Searching for trailer…')));
    const m = sheet('wide', h('div', { class: 'mt-line' }, h('h4', {}, T('Bande-annonce', 'Trailer') + ' · ' + d.title.split(' (')[0]), btn(T('Fermer', 'Close'), '', () => m.remove())), screen);
    await pause(1100); screen.classList.add('on'); screen.replaceChildren(h('span', { class: 'mt-play' }, '▶'), h('b', {}, d.title.split(' (')[0]), h('small', {}, T('Aperçu de démonstration, sans vidéo.', 'Demo preview, no video.')), h('div', { class: 'mt-prog long' }, h('i')));
  };
  const choice = (label, key, values) => h('div', { class: 'mt-line' }, h('span', {}, label), h('select', { class: 'mt-select', 'aria-label': label, onchange: e => { st[key] = +e.target.value; if (key === 'text') root.style.zoom = [1, 1.08, 1.15, 1.22][st.text]; } }, ...values.map((v, i) => h('option', { value: i, selected: st[key] === i || null }, v))));
  const settings = () => {
    const status = h('span', { class: 'mt-dim' });
    const text = () => status.textContent = st.upd === 'checking' ? T('Recherche en cours…', 'Checking…') : st.upd === 'ok' ? T(`mTORRENT est à jour (version ${app.version || '1.2.5'}).`, `mTORRENT is up to date (version ${app.version || '1.2.5'}).`) : T(`Version installée : ${app.version || '1.2.5'}`, `Installed version: ${app.version || '1.2.5'}`);
    const sw = h('button', { class: 'mt-sw' + (st.auto ? ' on' : ''), role: 'switch', 'aria-checked': String(st.auto), onclick: () => { st.auto = !st.auto; sw.classList.toggle('on', st.auto); sw.setAttribute('aria-checked', String(st.auto)); sfx.tick(); } }, h('i'));
    const m = sheet('mid', h('h4', {}, T('Réglages', 'Settings')),
      h('small', { class: 'mt-h' }, T('Affichage', 'Display')), h('div', { class: 'mt-group' }, choice(T('Taille du texte', 'Text size'), 'text', ['100 %', '115 %', '130 %', '150 %'])),
      h('small', { class: 'mt-h' }, T('Téléchargements', 'Downloads')), h('div', { class: 'mt-group' }, choice(T('Débit de réception', 'Download speed'), 'down', [T('Sans limite', 'No limit'), '1 MB/s', '5 MB/s']), choice(T('Arrêter le partage au ratio', 'Stop seeding at ratio'), 'ratio', [T('Sans limite', 'No limit'), '1', '2'])),
      h('small', { class: 'mt-h' }, T('À la fin d’un téléchargement', 'When a download finishes')), h('div', { class: 'mt-group' }, h('div', { class: 'mt-line' }, check(st.mkv, T('Convertir les MKV en MP4', 'Convert MKV files to MP4'), v => st.mkv = v)), h('div', { class: 'mt-line' }, check(st.books, T('Envoyer les livres et BD sur la Kobo', 'Send books and comics to the Kobo'), v => st.books = v))),
      h('small', { class: 'mt-h' }, T('Mises à jour', 'Updates')),
      h('div', { class: 'mt-group' }, h('div', { class: 'mt-line' }, h('span', {}, T('Installer automatiquement les mises à jour', 'Install updates automatically')), sw),
        h('div', { class: 'mt-line' }, status, btn(T('Rechercher une mise à jour', 'Check for updates'), 'cap', async () => { st.upd = 'checking'; text(); await pause(1000); st.upd = 'ok'; text(); }))),
      h('div', { class: 'mt-foot' }, btn(T('À propos de mTORRENT', 'About mTORRENT'), '', () => { m.remove(); about(); }), btn(T('Fermer', 'Close'), 'pri', () => m.remove())));
    text();
  };
  const about = () => { const m = sheet('about', h('img', { class: 'mt-ic', src: icon(app.id), alt: '' }), h('h3', {}, name()), h('p', { class: 'mt-dim' }, `Version ${app.version || '1.2.5'}`),
    h('p', {}, T('Cherche des torrents sur plusieurs sources et les télécharge avec Transmission.', 'Searches several sources for torrents and downloads them with Transmission.')), h('p', {}, h('b', {}, 'Starbudweiser & Claude Code (Anthropic)')), h('p', {}, T('Licence MIT. © 2026 Starbudweiser.', 'MIT License. © 2026 Starbudweiser.')),
    h('p', { class: 'mt-dim' }, T('Fourni en l’état, sans garantie. Vous êtes responsable des contenus que vous téléchargez et du respect des droits d’auteur.', 'Provided as is, without warranty. You are responsible for what you download and for respecting copyright.')),
    h('p', { class: 'mt-dim' }, T('Portage de tork (melqtx, MIT). DESKTOP MAC TOOLKIT.', 'Port of tork (melqtx, MIT). DESKTOP MAC TOOLKIT.')),
    h('a', { href: 'https://github.com/sponsors/starbudweiser', target: '_blank', rel: 'noopener' }, '♥ ' + T('Soutenir le projet', 'Support the project')), btn(T('Fermer', 'Close'), '', () => m.remove())); };

  /* ——— panneau latéral ——— */
  const drawSide = () => {
    const input = h('input', { placeholder: T('Rechercher un torrent...', 'Search a torrent...'), value: st.q, 'aria-label': T('Rechercher', 'Search'), oninput: e => { st.q = e.target.value; drawTop(); }, onkeydown: e => e.key === 'Enter' && search() });
    const row = (on, label, g, f, n) => h('button', { class: 'mt-row' + (on ? ' on' : ''), onclick: () => { f(); sfx.tick(); draw(); } }, h('i', {}, g), h('span', {}, label), n != null ? h('em', {}, String(n)) : null);
    const filters = st.scope === 'books' ? ['all', 'EPUB', 'PDF', 'CBZ', 'M4B', 'trusted'] : ['all', '2160p', '1080p', 'HEVC', 'trusted'];
    side.replaceChildren(
      h('div', { class: 'mt-brand', 'data-drag': '' }, wm.lights(w), name()),
      h('div', { class: 'mt-search' }, h('i', {}, '⌕'), input, btn('🕘', 'sq sm', history)),
      h('div', { class: 'mt-scroll' }, h('small', { class: 'mt-h' }, 'SECTIONS'), ...SCOPES.map(([id, fr, en, g]) => row(st.scope === id, T(fr, en), g, () => { st.scope = id; st.filter = 'all'; })),
        h('small', { class: 'mt-h' }, T('LANGUES', 'LANGUAGES')), h('div', { class: 'mt-langs' }, ...[['fr', T('Français', 'French')], ['en', T('Anglais', 'English')]].map(([c, l]) => h('button', { class: 'mt-lang' + (st.langs.has(c) ? ' on' : ''), onclick: () => { st.langs.has(c) ? st.langs.delete(c) : st.langs.add(c); sfx.tick(); draw(); } }, h('i'), l))),
        h('small', { class: 'mt-h' }, T('FILTRES', 'FILTERS')), ...filters.map(f => row(st.filter === f, f === 'all' ? T('Tous', 'All') : f === 'trusted' ? T('Vérifiés', 'Verified') : f, '•', () => st.filter = f))),
      h('div', { class: 'mt-bottom' }, h('div', {}, btn('📖 → EPUB', '', () => converter(false)), btn('🎞 MKV → MP4', '', () => converter(true))),
        h('div', {}, btn('🩺 ' + T('Vérifier les sources', 'Check sources'), 'grow', doctor),
          btn(st.theme === 'dark' ? '☾' : '☀', 'sq', () => { st.theme = st.theme === 'dark' ? 'sand' : 'dark'; root.classList.toggle('sand', st.theme === 'sand'); w.el.classList.toggle('sand', st.theme === 'sand'); drawSide(); }), btn('⚙', 'sq', settings))));
  };

  /* ——— barre du haut ——— */
  const drawTop = () => {
    const done = st.dl.filter(x => x.p === 1).length;
    top.replaceChildren(
      h('div', { class: 'mt-id mt-surf', 'data-drag': '' }, h('i', {}, st.searching ? '…' : '↓'), h('div', {}, h('b', {}, st.q.trim() || T('Recherche de torrents', 'Torrent search')), h('small', {}, st.searching ? T('Interrogation des sources…', 'Querying sources…') : st.results.length ? `${visible().length} ${T('résultats', 'results')} · ${st.ms || 640} ms` : T('Films, séries, logiciels, livres', 'Movies, shows, software, books')))),
      btn(st.watches.length ? '🔔' : '🔕', 'surf big', watches),
      btn(T('Rechercher', 'Search'), 'pri big' + (!st.q.trim() ? ' off' : ''), search),
      btn(h('span', {}, T('Téléchargements', 'Downloads'), st.dl.length ? h('em', {}, `${done}/${st.dl.length}`) : null), 'surf big' + (st.drawer ? ' on' : ''), () => { st.drawer = !st.drawer; draw(); }),
      btn('▤ ' + T('Portails', 'Portals'), 'surf big' + (st.portals ? ' on' : ''), () => { st.portals = !st.portals; draw(); }));
  };

  /* ——— résultats et inspecteur ——— */
  const results = h('div', { class: 'mt-results' }), inspector = h('div', { class: 'mt-insp' }), drawer = h('div', { class: 'mt-drawer' });
  card.append(h('div', { class: 'mt-split' }, results, inspector), drawer);
  const head = (key, label, cls) => h('button', { class: cls + (st.sort === key ? ' on' : ''), onclick: () => { st.asc = st.sort === key ? !st.asc : false; st.sort = key; sfx.tick(); drawResults(); } }, label + (st.sort === key ? (st.asc ? ' ˄' : ' ˅') : ''));
  const drawResults = () => {
    const l = visible();
    if (st.searching) return results.replaceChildren(h('div', { class: 'mt-empty' }, h('span', { class: 'mt-spin' }), h('p', {}, T('Interrogation de neuf portails…', 'Querying nine portals…'))));
    if (!l.length) return results.replaceChildren(h('div', { class: 'mt-empty' }, h('h2', {}, name()), h('p', {}, st.results.length ? T('Aucun résultat avec ces filtres.', 'No result with these filters.') : T('Tapez un titre puis Entrée. Cette démo cherche dans un catalogue d’exemple libre de droits.', 'Type a title and press Return. This demo searches a rights-free sample catalogue.')),
      h('div', { class: 'mt-chips' }, ...['Ubuntu', 'Open Movie', 'Public Domain', 'EPUB'].map(q => btn(q, 'cap', () => { st.q = q; st.scope = 'all'; st.filter = 'all'; drawSide(); search(); })))));
    results.replaceChildren(h('div', { class: 'mt-head' }, head('title', T('Titre', 'Title'), 't'), head('seeders', 'Seeds', 'n'), head('leechers', 'Peers', 'n'), head('size', T('Taille', 'Size'), 's'), head('sources', 'Sources', 'o')),
      h('div', { class: 'mt-rows' }, ...l.map(d => h('div', { class: 'mt-res' + (st.sel === d ? ' on' : ''), tabindex: '0', onclick: () => { st.sel = d; sfx.tick(); drawResults(); drawInsp(); }, ondblclick: () => download(d) },
        h('span', { class: 't' }, d.trusted ? h('i', {}, '✔') : null, h('span', {}, (st.got.has(d) ? '⤓ ' : '') + d.title), ...d.tags.slice(0, 2).map(t => h('em', {}, t))), h('span', { class: 'n ok' }, String(d.seeders)), h('span', { class: 'n' }, String(d.leechers)), h('span', { class: 's' }, size(d.size)), h('span', { class: 'o' }, d.sources.join(', '))))));
  };
  const drawInsp = () => {
    const d = st.sel;
    inspector.hidden = st.portals;
    if (!d) return inspector.replaceChildren(h('div', { class: 'mt-empty' }, h('b', {}, T('Aucun torrent sélectionné', 'No torrent selected')), h('p', {}, T('Sélectionnez une ligne pour afficher les détails et trackers.', 'Select a row to display details and trackers.'))));
    const line = (k, v, c) => h('div', { class: 'mt-kv' }, h('span', {}, k), h('b', { class: c || '' }, v));
    inspector.replaceChildren(...[h('h4', {}, d.title), d.trusted ? h('small', { class: 'ok' }, '✔ ' + T('Source vérifiée', 'Verified source')) : null, h('div', { class: 'mt-tags' }, ...d.tags.map(t => h('em', {}, t))),
      h('div', { class: 'mt-box' }, line(T('Taille', 'Size'), size(d.size)), line('Seeders', String(d.seeders), 'ok'), line('Leechers', String(d.leechers)), line(T('Catégorie', 'Category'), scopeName(d.scope)), line('Sources', d.sources.join(', '))),
      h('div', { class: 'mt-box' }, h('small', {}, 'InfoHash'), h('code', {}, hash(d.title))),
      btn('⤓ ' + T('Télécharger', 'Download'), 'pri full', () => download(d)),
      d.movie ? btn('▶ ' + T('Bande-annonce', 'Trailer'), 'full', () => trailer(d)) : null,
      h('div', { class: 'mt-two' }, btn(T('Copier magnet', 'Copy magnet'), '', () => say(T('Magnet d’exemple : rien n’est copié.', 'Sample magnet: nothing copied.'))), btn(T('Client ext.', 'Ext. client'), '', () => say(T('Indisponible dans la démo.', 'Not available in the demo.'))))].filter(Boolean));
  };
  const drawDrawer = () => {
    drawer.hidden = !st.drawer; if (!st.drawer) return;
    drawer.replaceChildren(h('div', { class: 'mt-line' }, h('b', {}, `${T('Téléchargements', 'Downloads')} (${st.dl.length})`), h('span', { class: 'mt-dim' }, 'Transmission 4.1.4 · 📁 mTORRENT'), btn(T('Masquer', 'Hide'), 'cap', () => { st.drawer = false; draw(); })),
      st.dl.length ? h('div', { class: 'mt-dls' }, ...st.dl.map(x => h('div', { class: 'mt-dl' }, h('div', { class: 'mt-line' }, h('span', {}, x.d.title), h('span', {}, x.d.scope === 'books' && x.p === 1 ? btn('EPUB', 'cap', () => converter(false)) : null, x.d.movie || x.d.scope === 'series' ? btn('CC', 'sq sm', () => subtitles(x)) : null, btn('☑', 'sq sm', () => files(x)), x.p < 1 ? btn(x.paused ? '▶' : '❚❚', 'sq sm', () => { x.paused = !x.paused; drawDrawer(); tick(); }) : null, btn('✕', 'sq sm', () => { st.dl = st.dl.filter(y => y !== x); drawDrawer(); drawTop(); }))),
        h('div', { class: 'mt-prog' + (x.p === 1 ? ' done' : '') }, h('i', { style: { width: x.p * 100 + '%' } })),
        h('small', {}, x.p === 1 ? T('Terminé • En partage', 'Completed • Seeding') : `${x.paused ? T('En pause', 'Paused') : T('Téléchargement', 'Downloading')} · ${(x.p * 100).toFixed(1)} % · ${size(x.d.size)}${x.paused ? '' : ` · ↓ ${size(x.rate)}/s`}`))))
        : h('div', { class: 'mt-empty' }, h('b', {}, T('Aucun téléchargement actif', 'No active downloads')), h('p', {}, T('Sélectionnez un résultat et cliquez sur « Télécharger ».', 'Select a result and click “Download”.'))));
  };
  const drawCatalog = () => {
    catalog.hidden = !st.portals; if (!st.portals) return;
    const items = DATA.filter(d => d.sources.includes(st.portal) && (st.pscope === 'all' || d.scope === st.pscope));
    catalog.replaceChildren(h('div', { class: 'mt-line' }, h('b', {}, T('Portails & Catégories', 'Portals & Categories')), btn('✕', 'sq sm', () => { st.portals = false; draw(); })),
      h('div', { class: 'mt-seg' }, ...PORTALS.map(p => h('button', { class: st.portal === p ? 'on' : '', onclick: () => { st.portal = p; sfx.tick(); drawCatalog(); } }, p))),
      h('div', { class: 'mt-chips' }, ...SCOPES.map(([id]) => h('button', { class: 'mt-chip' + (st.pscope === id ? ' on' : ''), onclick: () => { st.pscope = id; sfx.tick(); drawCatalog(); } }, scopeName(id)))),
      h('div', { class: 'mt-scroll' }, ...(items.length ? items.map(d => h('div', { class: 'mt-item' }, h('div', {}, h('b', {}, d.title), h('small', {}, `▲ ${d.seeders} · ${size(d.size)}`)), btn('↓', 'sq sm', () => download(d))))
        : [h('div', { class: 'mt-empty' }, h('b', {}, T('Aucun résultat', 'No results')), h('p', {}, T('Essayez une autre catégorie.', 'Try another category.')))])));
  };
  const draw = () => { drawSide(); drawTop(); drawResults(); drawInsp(); drawDrawer(); drawCatalog(); };

  root.append(side, h('div', { class: 'mt-main' }, top, body));
  showAll(); st.q = ''; draw();
  return root;
}
