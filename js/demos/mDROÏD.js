/* Réplique interactive de mDROÏD : cibles Android (sous-système, émulateur, téléphone USB), ressources VM, passerelles macOS, liste d'applis
   avec filtres et recherche, Ouvrir / Réinstaller / menu ⋯, Logcat par niveau, installation d'APK, réglages en quatre onglets, thèmes sombre et sable.
   Rien n'est lancé ni installé : les écrans Android sont des maquettes. */
import { css, h, T, win } from './tk.js';
import { toast, icon, sfx, wait, reduced, brand, wm } from './kit.js';
const CSS = 'css/demos/mDROÏD.css';

const svg = (d, s = 14) => `<svg width="${s}" height="${s}" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IC = { side: svg('<rect x="1.8" y="2.8" width="12.4" height="10.4" rx="2.4"/><path d="M6 3v10"/>'), plus: svg('<path d="M8 3v10M3 8h10"/>'), sliders: svg('<path d="M2 5h7M12 5h2M2 11h2M7 11h7"/><circle cx="10.5" cy="5" r="1.5"/><circle cx="5.5" cy="11" r="1.5"/>'),
  port: svg('<rect x="4.6" y="1.8" width="6.8" height="12.4" rx="1.8"/><path d="M7 12.4h2"/>', 13), land: svg('<rect x="1.8" y="4.6" width="12.4" height="6.8" rx="1.8"/><path d="M12.4 7v2"/>', 13), search: svg('<circle cx="7" cy="7" r="4.2"/><path d="M10.2 10.2 14 14"/>', 13) };

const L = ['V', 'D', 'I', 'W', 'E'];
const P = {
  mnotes: 'com.example.mnotes.debug', sky: 'com.example.skycompanion', chrono: 'com.example.chronolab.debug', fdroid: 'org.fdroid.fdroid', set: 'com.android.settings', maps: 'app.organicmaps', pipe: 'org.schabi.newpipe'
};
const A = (pkg, name, ini, color, ver, mb, o = {}) => ({ pkg, name, ini, color, ver, mb, dev: false, sys: false, newb: false, watch: false, dock: false, run: false, ...o });
const mk = id => ({
  mnotes: A(P.mnotes, 'mNOTES Debug', 'MD', '#0a84ff', 'v0.4.2', 28.4, { dev: true, run: true, watch: true }),
  sky: A(P.sky, 'SkyCompanion', 'Sk', '#5b52e0', 'v1.1.0-rc2', 41.2, { dev: true, dock: true }),
  chrono: A(P.chrono, 'ChronoLab', 'Ch', '#30c453', 'v0.9.1', 16.8, { dev: true, newb: true }),
  fdroid: A(P.fdroid, 'F-Droid', 'F-', '#ff9f0a', 'v1.21.1', 12.1),
  set: A(P.set, T('Paramètres Android', 'Android Settings'), 'PA', '#8e8e93', 'Android 15', 0, { sys: true }),
  maps: A(P.maps, 'Organic Maps', 'OM', '#34a853', 'v2026.10.4', 96.3),
  pipe: A(P.pipe, 'NewPipe', 'NP', '#e5484d', 'v0.28.0', 11.5)
}[id]);

/* écrans factices des applis Android : [titre, [[ligne, détail]…]] */
const UI = () => ({
  [P.mnotes]: [['mNOTES', 'debug'], [[T('Courses de la semaine', 'Weekly groceries'), T('Lait, pain, pommes', 'Milk, bread, apples')], [T('Idées pour la v0.5', 'Ideas for v0.5'), T('Recherche, tri, étiquettes', 'Search, sorting, tags')], [T('Réunion de lundi', 'Monday meeting'), T('Préparer la démo', 'Prepare the demo')], [T('Lecture', 'Reading'), T('Chapitres 4 à 6', 'Chapters 4 to 6')]]],
  [P.sky]: [['SkyCompanion', 'rc2'], [[T('Quête en cours', 'Active quest'), T('Le gardien du col', 'The pass guardian')], [T('Inventaire', 'Inventory'), '42 / 120'], [T('Carte', 'Map'), T('3 lieux découverts', '3 places found')]]],
  [P.chrono]: [['ChronoLab', 'debug'], []],
  [P.fdroid]: [['F-Droid', ''], [['NewPipe', '0.28.0'], ['Organic Maps', '2026.10.4'], ['Fennec', '141.0'], ['Aegis', '3.4']]],
  [P.set]: [[T('Paramètres', 'Settings'), 'Android 15'], [['Wi-Fi', T('Connecté', 'Connected')], [T('Affichage', 'Display'), '1080×2424'], [T('Applis', 'Apps'), '5'], [T('À propos du téléphone', 'About phone'), 'LineageOS 22']]],
  [P.maps]: [['Organic Maps', ''], [[T('Lieux enregistrés', 'Saved places'), '12'], [T('Cartes hors ligne', 'Offline maps'), '3'], [T('Itinéraires', 'Routes'), '2']]],
  [P.pipe]: [['NewPipe', ''], [[T('Tendances', 'Trending'), ''], [T('Abonnements', 'Subscriptions'), '8'], [T('Historique', 'History'), '23']]]
});

/* journaux de départ : [niveau, tag, message] ; l'horloge est simulée */
const SEED = pkg => ({
  [P.mnotes]: [['V', 'ActivityThread', 'handleBindApplication: ' + pkg], ['D', 'Room', 'Opening database notes.db'], ['I', 'MainActivity', 'onCreate: restored 14 notes from Room DB in 18ms'], ['I', 'VirtDisplay', 'scrcpy stream attached · displayId=2 · 1080x2424@60Hz'], ['W', 'SyncWorker', 'Offline mode enabled (no Play Services) — using local queue']]
}[pkg] || [['V', 'ActivityThread', 'handleBindApplication: ' + pkg], ['D', 'Choreographer', 'Skipped 1 frame while loading the first screen'], ['I', 'ActivityTaskManager', 'Displayed ' + pkg + '/.MainActivity: +412ms'], ['I', 'VirtDisplay', 'scrcpy stream attached · displayId=2']]);
const POOL = [['V', 'InputDispatcher', 'Delivering touch event to window'], ['D', 'OpenGLRenderer', 'Davey! duration=118ms; Flags=0'], ['I', 'Choreographer', 'Frame pacing stable · 60 fps'], ['I', 'ActivityTaskManager', 'Resumed activity on displayId=2'], ['D', 'NetworkSecurityConfig', 'No Network Security Config specified, using platform default'], ['W', 'System', 'A resource failed to call close.'], ['I', 'StrictMode', 'No policy violations since last check']];
const clock = ms => { const s = Math.floor(ms / 1000), z = (n, l = 2) => String(n).padStart(l, '0'); return `${z(Math.floor(s / 3600) % 24)}:${z(Math.floor(s / 60) % 60)}:${z(s % 60)}.${z(ms % 1000, 3)}`; };

const PROFILES = [['device', T('Écran de l’appareil', 'Device screen')], ['pixel9', 'Pixel 9', 1080, 2424, 420], ['compact', 'Compact', 720, 1600, 320], ['tablet11', T('Tablette 11"', '11" tablet'), 1600, 2560, 320], ['fold', T('Pliable', 'Foldable'), 1840, 2208, 380]];
const POWER = [['eco', 'Éco', 'Eco', 2, 2], ['balanced', 'Équilibré', 'Balanced', 4, 4], ['performance', 'Perf', 'Perf', 6, 6]];
const SAMPLES = [
  { file: 'quizzy-debug.apk', dir: '~/Developer/Quizzy', app: () => A('com.example.quizzy.debug', 'Quizzy', 'Qz', '#ff375f', 'v0.3.0', 14.2, { dev: true }) },
  { file: 'weatherly-debug.apk', dir: '~/Developer/Weatherly', app: () => A('com.example.weatherly.debug', 'Weatherly', 'We', '#bf5af2', 'v0.8.1', 9.6, { dev: true }) },
  { file: 'trailpal-release.apk', dir: '~/Developer/TrailPal', app: () => A('com.example.trailpal', 'TrailPal', 'Tp', '#32ade6', 'v1.0.0', 22.7) }
];

export function open(app) {
  css(CSS);
  return win(app, 1100, 690, w => build(app, w), 'dro-w');
}

function build(app, w) {
  const light = document.documentElement.dataset.theme === 'light';
  const st = {
    theme: light ? 'sand' : 'dark', mode: 'system', presence: 'both', collapsed: false, sel: 'vm', q: '', filter: 'all', minLog: 'I', orient: 'portrait', power: 'balanced', profile: 'device',
    br: { notif: true, clip: true, pad: false, audio: true }, banner: null, tab: 'general', auto: true, upd: 'idle', img: 'lineage-22.1-arm64.img', dl: -1, cpu: 11, ram: 1.4,
    targets: [
      { id: 'vm', badge: 'VM', color: '#138a4d', name: T('Sous-système mDROÏD', 'mDROÏD Subsystem'), os: 'LineageOS 22 (ARM64)', serial: '127.0.0.1:5555', status: 'running', kind: 'vm', dim: [1080, 2424, 420], apps: ['mnotes', 'sky', 'chrono', 'fdroid', 'set'].map(mk), pkg: P.mnotes },
      { id: 'avd', badge: 'AV', color: '#5e5ce6', name: 'Pixel 9 API 35 (AVD)', os: 'Android SDK', serial: 'Pixel_9_API_35', status: 'stopped', kind: 'avd', dim: [1080, 2424, 420], apps: ['mnotes', 'set'].map(mk), pkg: null },
      { id: 'usb', badge: 'US', color: '#0a84ff', name: 'Pixel 8 Pro (USB)', os: 'Android 15', serial: '38121FDH300', status: 'connected', kind: 'usb', dim: [1344, 2992, 489], apps: ['mnotes', 'chrono', 'maps', 'pipe', 'set'].map(mk), pkg: P.mnotes }
    ],
    logs: {}, clock: 3734000, win: null
  };
  for (const i of [1, 2]) { st.targets[i].apps[0].run = false; st.targets[i].apps[0].watch = false; }
  const root = h('div', { class: 'tk dro' + (st.theme === 'sand' ? ' sand' : '') }), alive = () => root.isConnected;
  if (st.theme === 'sand') w.el.classList.add('sand');
  const pause = ms => wait(reduced() ? Math.min(ms, 60) : ms);
  const say = text => toast({ icon: icon(app.id), title: 'mDROÏD', body: text });
  const tgt = () => st.targets.find(t => t.id === st.sel), vm = st.targets[0];
  const online = t => t.status === 'running' || t.status === 'connected';
  const apps = () => (online(tgt()) ? tgt().apps : []);
  const key = (t, pkg) => t.id + '|' + pkg;
  const logs = () => { const t = tgt(); if (!t.pkg) return []; const k = key(t, t.pkg); if (!st.logs[k]) st.logs[k] = SEED(t.pkg).map(([l, tag, msg], i, a) => ({ ts: clock(st.clock - (a.length - i) * 600 + (i > 1 ? 400 : 0)), l, tag, msg })); return st.logs[k]; };
  const addLog = (t, pkg, l, tag, msg) => { st.clock += 1200 + Math.floor(Math.random() * 2600); const k = key(t, pkg); if (!st.logs[k]) { const keep = t.pkg; t.pkg = pkg; logs(); t.pkg = keep; } st.logs[k].push({ ts: clock(st.clock), l, tag, msg }); };
  const dims = () => { const t = tgt(), p = PROFILES.find(x => x[0] === st.profile), d = p[0] === 'device' ? t.dim : [p[2], p[3], p[4]]; return st.orient === 'portrait' ? d : [d[1], d[0], d[2]]; };
  const pw = () => POWER.find(x => x[0] === st.power);

  const flash = (text, err) => { st.banner = { text, err }; const me = st.banner; drawBanner(); setTimeout(() => { if (st.banner === me) { st.banner = null; drawBanner(); } }, 4200); };
  const btn = (label, cls, f, extra = {}) => h('button', { class: 'dro-b ' + (cls || ''), onclick: e => { e.stopPropagation(); sfx.click(); f(e); }, ...extra }, label);
  const seg = (items, cur, f, cls = '') => h('div', { class: 'dro-seg ' + cls }, ...items.map(([id, label, ico]) => h('button', { class: id === cur ? 'on' : '', onclick: () => { sfx.tick(); f(id); } }, ico ? h('i', { html: ico }) : null, label)));
  const sw = (on, f) => { const b = h('button', { class: 'dro-sw' + (on ? ' on' : ''), role: 'switch', 'aria-checked': String(!!on), onclick: () => { on = !on; b.classList.toggle('on', on); b.setAttribute('aria-checked', String(on)); sfx.tick(); f(on); } }, h('i')); return b; };

  /* ——— cibles ——— */
  const statusName = s => ({ running: T('Actif', 'Running'), starting: T('Démarrage…', 'Starting…'), stopped: T('Arrêté', 'Stopped'), connected: T('Connecté', 'Connected') }[s]);
  const select = t => { st.sel = t.id; if (online(t) && !t.pkg) t.pkg = t.apps[0] && t.apps[0].pkg; if (st.win) closePhone(); draw(); };
  const boot = async (t, label) => {
    t.status = 'starting'; for (const a of t.apps) a.run = false; closePhone(); draw(); await pause(1800); if (!alive()) return;
    t.status = 'running'; if (!t.pkg) t.pkg = t.apps[0].pkg; addLog(t, t.pkg, 'I', 'BootAnimation', label); draw();
  };
  const stop = t => { t.status = 'stopped'; for (const a of t.apps) a.run = false; closePhone(); draw(); };

  /* ——— actions sur les applis ——— */
  const openApp = a => { const t = tgt(); for (const x of t.apps) x.run = x === a; t.pkg = a.pkg; addLog(t, a.pkg, 'I', 'ActivityTaskManager', `START u0 {cmp=${a.pkg}/.MainActivity} displayId=2`); showPhone(a); draw(); };
  const reinstall = async a => {
    const t = tgt(); flash(T('Réinstallation en cours…', 'Reinstalling…')); await pause(900); if (!alive()) return;
    a.newb = false; addLog(t, a.pkg, 'I', 'PackageManager', `adb install -r -d ${a.pkg.split('.').pop()}.apk → Success`); flash(T('APK installé : ', 'APK installed: ') + a.name.toLowerCase() + '-debug.apk'); drawList(); drawLog();
  };
  const confirm = (title, body, ok, f) => { const m = h('div', { class: 'dro-scrim', onclick: e => e.target === m && m.remove() }, h('div', { class: 'dro-sheet sm' }, h('h4', {}, title), h('p', { class: 'dro-dim' }, body), h('div', { class: 'dro-foot' }, btn(T('Annuler', 'Cancel'), '', () => m.remove()), btn(ok, 'dg', () => { m.remove(); f(); })))); root.append(m); };
  let menuOff = null;
  const closeMenu = () => { root.querySelectorAll('.dro-menu').forEach(m => m.remove()); if (menuOff) { removeEventListener('pointerdown', menuOff, true); menuOff = null; } };
  const menu = (el, a) => {
    closeMenu(); const r = el.getBoundingClientRect(), rr = root.getBoundingClientRect(), t = tgt();
    const it = (label, f, cls) => h('button', { class: cls || '', onclick: () => { closeMenu(); sfx.click(); f(); } }, label);
    const items = [it(T('Créer un lanceur Dock', 'Create Dock launcher'), () => { a.dock = true; flash(T('Lanceur créé dans ~/Applications/mDROÏD Apps', 'Launcher created in ~/Applications/mDROÏD Apps')); drawList(); }),
      it(T('Effacer les données', 'Clear data'), () => { addLog(t, a.pkg, 'I', 'PackageManager', 'pm clear ' + a.pkg + ' → Success'); flash(T('Données effacées : ', 'Data cleared: ') + a.name); drawLog(); })];
    if (!a.sys) items.push(h('hr'), it(T('Désinstaller', 'Uninstall'), () => confirm(T(`Désinstaller ${a.name} ?`, `Uninstall ${a.name}?`), T('L’application et ses données seront retirées de cette cible.', 'The app and its data will be removed from this target.'), T('Désinstaller', 'Uninstall'), () => { t.apps = t.apps.filter(x => x !== a); if (t.pkg === a.pkg) t.pkg = t.apps[0] && t.apps[0].pkg; flash(T('Application désinstallée : ', 'Application uninstalled: ') + a.name); draw(); }), 'red'));
    const m = h('div', { class: 'dro-menu', style: { left: Math.max(8, r.right - rr.left - 200) + 'px', top: Math.min(r.bottom - rr.top + 4, rr.height - 140) + 'px' } }, ...items);
    root.append(m); menuOff = e => { if (!m.contains(e.target)) closeMenu(); }; setTimeout(() => addEventListener('pointerdown', menuOff, true));
  };

  /* ——— installer un APK ——— */
  const installSheet = (file) => {
    const o = { dock: true, watch: true, log: true }; let pick = file || null, busy = false;
    const zone = h('div', { class: 'dro-drop' }), opts = h('div', { class: 'dro-opts' }), foot = h('div', { class: 'dro-foot' });
    const row = (k, title, sub) => h('div', { class: 'dro-orow' }, h('div', {}, h('b', {}, title), h('small', {}, sub)), sw(o[k], v => o[k] = v));
    const fill = () => {
      zone.replaceChildren(...(pick ? [h('b', {}, T(`${pick.file} sélectionné`, `${pick.file} selected`)), h('code', {}, `${pick.dir}/app/build/outputs/apk/${pick.file}`)] : [h('span', { class: 'dro-dim' }, T('Glissez un fichier .APK ici ou cliquez pour le choisir', 'Drop an .APK file here or click to browse'))]),
        btn(T('Choisir un fichier .APK…', 'Choose .APK file…'), 'cap', () => { pick = SAMPLES[(SAMPLES.indexOf(pick) + 1) % SAMPLES.length]; fill(); }));
      const t = tgt(); foot.replaceChildren(btn(T('Annuler', 'Cancel'), 'cap', () => !busy && m.remove()), btn(h('span', {}, busy ? h('i', { class: 'dro-spin' }) : null, T(`Installer sur ${t.name}`, `Install on ${t.name}`)), 'cap pri' + (pick ? '' : ' off'), go));
    };
    const go = async () => {
      if (!pick || busy) return; const t = tgt();
      if (!online(t)) { m.remove(); return flash(T('La cible est arrêtée : démarrez-la avant d’installer.', 'The target is stopped: start it before installing.'), true); }
      busy = true; fill(); await pause(1500); if (!alive()) return; m.remove();
      const a = pick.app(); a.dock = o.dock; a.watch = o.watch; const old = t.apps.find(x => x.pkg === a.pkg); if (old) t.apps.splice(t.apps.indexOf(old), 1); t.apps.unshift(a);
      addLog(t, a.pkg, 'I', 'PackageManager', `adb install -r -d ${pick.file} → Success`); if (o.log) { t.pkg = a.pkg; st.minLog = 'I'; }
      flash(T('APK installé : ', 'APK installed: ') + pick.file); draw();
    };
    opts.append(row('dock', T('Créer un lanceur macOS (Dock)', 'Create macOS launcher (Dock)'), T('Génère un lanceur .app dans ~/Applications/mDROÏD Apps', 'Generates a .app launcher in ~/Applications/mDROÏD Apps')),
      row('watch', T('Réinstallation automatique au build', 'Auto-reinstall on build'), T('Surveille le fichier .APK et réinstalle dès qu’il est recompilé', 'Watches the .APK file and reinstalls whenever it is rebuilt')),
      row('log', T('Filtrer Logcat après installation', 'Filter Logcat after install'), T('Affiche directement les journaux de ce paquet', 'Automatically shows logs for this package')));
    const m = h('div', { class: 'dro-scrim', onclick: e => e.target === m && !busy && m.remove() }, h('div', { class: 'dro-sheet' }, h('div', {}, h('h3', {}, T('Installer une application Android', 'Install an Android application')), h('p', { class: 'dro-dim' }, T('Installe un fichier .APK sur la cible active et crée, si vous le souhaitez, son lanceur natif macOS.', 'Installs an .APK on the active target and optionally creates its native macOS launcher.'))), zone, opts, foot));
    root.append(m); fill();
  };
  root.addEventListener('dragover', e => e.preventDefault());
  root.addEventListener('drop', e => { e.preventDefault(); const f = e.dataTransfer && e.dataTransfer.files[0]; if (f && /\.apk$/i.test(f.name)) { const slug = f.name.replace(/\.apk$/i, '').replace(/[^a-z0-9]/gi, '').toLowerCase() || 'app'; installSheet({ file: f.name, dir: '~/Downloads', app: () => A('com.example.' + slug, slug[0].toUpperCase() + slug.slice(1), slug.slice(0, 2).replace(/^./, c => c.toUpperCase()), '#ff9f0a', 'v1.0.0', 18.0, { dev: /debug/i.test(f.name) }) }); } });

  /* ——— écrans Android ——— */
  let tick = null;
  const closePhone = () => { if (st.win) { st.win.remove(); st.win = null; } clearInterval(tick); const t = tgt(); if (t) for (const a of t.apps) if (a.run && a.shown) a.run = false; for (const a of st.targets.flatMap(t => t.apps)) delete a.shown; };
  const showPhone = (a, home) => {
    closePhone(); const t = tgt(); if (a) { a.shown = true; a.run = true; }
    const d = dims(), long = 500, ratio = Math.min(d[0], d[1]) / Math.max(d[0], d[1]), land = d[0] > d[1], W = Math.round(land ? long : long * ratio), H = Math.round(land ? long * ratio : long);
    const scr = h('div', { class: 'dro-scr' }), navb = h('button', { class: 'dro-nav', 'aria-label': T('Accueil', 'Home'), onclick: () => { sfx.tick(); if (st.win && st.win.cur) { const c = st.win.cur; c.run = false; delete c.shown; draw(); } paint(null); } }, h('i'));
    const paint = cur => {
      st.win.cur = cur; clearInterval(tick); scr.replaceChildren(); navb.hidden = !cur;
      if (!cur) { scr.className = 'dro-scr home'; scr.append(h('div', { class: 'dro-sb' }, h('span', {}, '01:02'), h('span', {}, '▲ ◖ ▮')), h('div', { class: 'dro-clock' }, '01:02', h('small', {}, T('jeudi 17 décembre', 'Thursday, December 17'))),
        h('div', { class: 'dro-grid' }, ...t.apps.map(x => h('button', { class: 'dro-ico', onclick: () => { sfx.click(); for (const y of t.apps) { y.run = y === x; delete y.shown; } x.shown = true; t.pkg = x.pkg; addLog(t, x.pkg, 'I', 'ActivityTaskManager', `START u0 {cmp=${x.pkg}/.MainActivity} displayId=2`); draw(); paint(x); } }, h('i', { style: { background: x.color } }, x.ini), h('span', {}, x.name))))); return; }
      scr.className = 'dro-scr app'; const [[title, sub], rows] = UI()[cur.pkg] || [[cur.name, ''], []];
      scr.append(h('div', { class: 'dro-sb' }, h('span', {}, '01:02'), h('span', {}, '▲ ◖ ▮')), h('div', { class: 'dro-tb', style: { background: cur.color } }, title, sub ? h('small', {}, sub) : null));
      const list = h('div', { class: 'dro-rows' }, ...rows.map(([a, b]) => h('div', {}, h('b', {}, a), h('span', {}, b)))); scr.append(list);
      if (cur.pkg === P.mnotes) { let n = 0; scr.append(h('button', { class: 'dro-fab', style: { background: cur.color }, 'aria-label': T('Nouvelle note', 'New note'), onclick: () => { n++; sfx.click(); list.prepend(h('div', {}, h('b', {}, T(`Nouvelle note ${n}`, `New note ${n}`)), h('span', {}, T('À l’instant', 'Just now')))); addLog(t, cur.pkg, 'I', 'NoteRepo', `note created (${14 + n} total)`); drawLog(); } }, '+')); }
      if (cur.pkg === P.chrono) { let s = 0, on = false; const dsp = h('div', { class: 'dro-timer' }, '00:00.0'), go = h('button', { class: 'dro-go', style: { background: cur.color }, onclick: () => { on = !on; go.textContent = on ? T('Pause', 'Pause') : T('Démarrer', 'Start'); sfx.tick(); } }, T('Démarrer', 'Start'));
        scr.append(dsp, go); tick = setInterval(() => { if (!scr.isConnected) return clearInterval(tick); if (on) { s += 1; dsp.textContent = `${String(Math.floor(s / 600)).padStart(2, '0')}:${String(Math.floor(s / 10) % 60).padStart(2, '0')}.${s % 10}`; } }, 100); }
    };
    st.win = h('div', { class: 'dro-pwin' }, h('div', { class: 'dro-ptb', 'data-drag': '' }, h('button', { class: 'dro-x', 'aria-label': T('Fermer la fenêtre', 'Close window'), onclick: () => { closePhone(); draw(); } }), h('span', {}, `${t.name}${a ? ' · ' + a.name : ''}`)),
      h('div', { class: 'dro-phone', style: { width: W + 'px', height: H + 'px' } }, scr, navb));
    root.append(st.win); paint(a || null);
  };

  /* ——— réglages ——— */
  const settings = () => {
    const rowS = (label, ...kids) => h('div', { class: 'dro-srow' }, h('span', {}, label), h('div', {}, ...kids));
    const group = (title, ...rows) => h('div', {}, h('small', { class: 'dro-gt' }, title), h('div', { class: 'dro-group' }, ...rows));
    const status = () => st.upd === 'checking' ? T('Recherche en cours…', 'Checking…') : st.upd === 'ok' ? T(`mDROÏD est à jour (${app.version || '1.1.2'}).`, `mDROÏD is up to date (${app.version || '1.1.2'}).`) : T(`Version actuelle : ${app.version || '1.1.2'}`, `Current version: ${app.version || '1.1.2'}`);
    const setTheme = mode => { st.mode = mode; st.theme = mode === 'light' ? 'sand' : mode === 'dark' ? 'dark' : (document.documentElement.dataset.theme === 'light' ? 'sand' : 'dark'); root.classList.toggle('sand', st.theme === 'sand'); w.el.classList.toggle('sand', st.theme === 'sand'); };
    const tabs = [['general', T('Général', 'General'), svg('<circle cx="8" cy="8" r="2.3"/><path d="M8 1.5v2M8 12.5v2M1.5 8h2M12.5 8h2M3.4 3.4l1.4 1.4M11.2 11.2l1.4 1.4M3.4 12.6l1.4-1.4M11.2 4.8l1.4-1.4"/>', 18)], ['sub', T('Sous-système', 'Subsystem'), svg('<rect x="4" y="4" width="8" height="8" rx="1.5"/><path d="M6.5 1.5v2.5M9.5 1.5v2.5M6.5 12v2.5M9.5 12v2.5M1.5 6.5H4M1.5 9.5H4M12 6.5h2.5M12 9.5h2.5"/>', 18)],
      ['bridges', T('Passerelles', 'Bridges'), svg('<path d="M3 5.5h10M10.5 3 13 5.5 10.5 8M13 10.5H3M5.5 8 3 10.5 5.5 13"/>', 18)], ['upd', T('Mises à jour', 'Updates'), svg('<path d="M13 8a5 5 0 1 1-1.6-3.7M13 2.5v2.8h-2.8"/>', 18)]];
    const body = h('div', { class: 'dro-sbody' }), bar = h('div', { class: 'dro-stabs' });
    const fillBar = () => bar.replaceChildren(h('span', { class: 'dro-dots' }, h('button', { class: 'r', 'aria-label': T('Fermer', 'Close'), onclick: () => m.remove() }), h('i'), h('i')), ...tabs.map(([id, label, ico]) => h('button', { class: id === st.tab ? 'on' : '', onclick: () => { st.tab = id; sfx.tick(); fill(); } }, h('i', { html: ico }), label)));
    const fill = () => {
      fillBar(); const t = tgt();
      const tool = (n, path) => rowS(n, h('code', { class: path ? '' : 'wn' }, path || T('À installer', 'Missing')));
      const gen = () => [group(T('Apparence et présence', 'Appearance and presence'), rowS(T('Thème', 'Theme'), seg([['light', T('Clair', 'Light')], ['dark', T('Sombre', 'Dark')], ['system', 'Auto']], st.mode, id => { setTheme(id); fill(); }, 'w')),
        rowS(T('Affichage dans macOS', 'Show in macOS'), seg([['dock', 'Dock'], ['both', T('Dock + Barre', 'Dock + Menu bar')], ['bar', T('Barre', 'Menu bar')]], st.presence === 'dockOnly' ? 'dock' : st.presence === 'both' ? 'both' : 'bar', id => { st.presence = id === 'dock' ? 'dockOnly' : id === 'both' ? 'both' : 'bar'; fill(); }, 'w'))),
        group(T('Outils externes', 'External tools'), tool('QEMU (ARM64)', '/opt/homebrew/bin/qemu-system-aarch64'), tool('ADB', '/opt/homebrew/bin/adb'), tool('scrcpy', '/opt/homebrew/bin/scrcpy'))];
      const subs = () => {
        const dlTxt = st.dl === -2 ? T('Extraction…', 'Extracting…') : st.dl >= 0 ? T(`Téléchargement ${st.dl} %`, `Downloading ${st.dl}%`) : T('Télécharger LineageOS…', 'Download LineageOS…');
        const dlBtn = btn(dlTxt, 'sm' + (st.dl !== -1 ? ' off' : ''), async () => { if (st.dl !== -1) return; for (let p = 0; p <= 100; p += 10) { st.dl = p; if (m.isConnected) fill(); await pause(180); if (!alive()) return; } st.dl = -2; if (m.isConnected) fill(); await pause(1000); st.dl = -1; st.img = 'lineage-22.1-arm64.img'; flash(T('Image LineageOS ARM64 prête', 'LineageOS ARM64 image ready')); if (m.isConnected) fill(); });
        return [group(T('Machine virtuelle QEMU (HVF)', 'QEMU virtual machine (HVF)'), rowS(T('Profil de performances', 'Performance profile'), seg(POWER.map(p => [p[0], T(p[1], p[2])]), st.power, id => { st.power = id; fill(); drawSide(); }, 'w')),
          rowS(T('Image disque ARM64', 'ARM64 disk image'), h('code', {}, st.img), dlBtn, btn(T('Importer une image…', 'Import image…'), 'sm', () => { st.img = 'android-arm64-custom.qcow2'; fill(); }))),
          group(T('Affichage virtuel', 'Virtual display'), rowS(T('Profil d’écran', 'Screen profile'), h('select', { class: 'dro-sel', 'aria-label': T('Profil d’écran', 'Screen profile'), onchange: e => { st.profile = e.target.value; drawSide(); drawTop(); if (st.win) { const c = st.win.cur; showPhone(c, !c); } } }, ...PROFILES.map(p => h('option', { value: p[0], selected: st.profile === p[0] || null }, p[0] === 'device' ? `${p[1]} (${t.dim[0]}×${t.dim[1]})` : `${p[1]} (${p[2]}×${p[3]})`)))),
            rowS(T('Orientation', 'Orientation'), seg([['portrait', 'Portrait'], ['landscape', T('Paysage', 'Landscape')]], st.orient, id => { orient(id); fill(); }, 'w')))];
      };
      const brs = () => [group(T('PASSERELLES MACOS', 'MACOS BRIDGES').replace(/^./, c => c), ...[['notif', T('Notifications', 'Notifications')], ['clip', T('Presse-papiers', 'Clipboard')], ['pad', T('Manettes', 'Gamepads')], ['audio', T('Audio / Micro', 'Audio / Mic')]].map(([k, l]) => rowS(l, sw(st.br[k], v => { st.br[k] = v; drawSide(); }))))];
      const upds = () => [group(T('Mises à jour', 'Updates'), rowS(T('Installer les mises à jour automatiquement', 'Install updates automatically'), sw(st.auto, v => st.auto = v)),
        rowS(status(), btn(T('Rechercher une mise à jour', 'Check for updates'), 'cap sm', async () => { st.upd = 'checking'; fill(); await pause(1100); st.upd = 'ok'; if (m.isConnected) fill(); }))), h('div', { class: 'dro-foot l' }, btn(T('À propos de mDROÏD', 'About mDROÏD'), 'cap sm', about))];
      body.replaceChildren(...({ general: gen, sub: subs, bridges: brs, upd: upds }[st.tab])());
    };
    const m = h('div', { class: 'dro-scrim', onclick: e => e.target === m && m.remove() }, h('div', { class: 'dro-set' }, bar, body)); root.append(m); fill();
  };
  const about = () => { const m = h('div', { class: 'dro-scrim', style: { zIndex: 9 }, onclick: e => e.target === m && m.remove() }, h('div', { class: 'dro-sheet sm ab' }, h('img', { src: icon(app.id), alt: '', width: 84, height: 84 }), h('h3', { html: brand(app.id, 'var(--brand)') }), h('p', { class: 'dro-dim' }, `Version ${app.version || '1.1.2'}`),
    h('p', {}, T('Sous-système Android sur Apple Silicon pour développer et tester vos applications dans des fenêtres macOS dédiées.', 'Android subsystem on Apple Silicon to develop and test your apps in dedicated macOS windows.')), h('p', {}, h('b', {}, 'Starbudweiser & Gemini (Google)')), h('p', { class: 'dro-dim' }, T('Licence MIT. © 2026 Starbudweiser. Collection DESKTOP MAC TOOLKIT.', 'MIT License. © 2026 Starbudweiser. DESKTOP MAC TOOLKIT collection.')),
    h('p', { class: 'dro-dim' }, T('Logiciel fourni en l’état, sans garantie.', 'Provided as is, without warranty.')), h('p', { class: 'dro-dim' }, T('Inspiré de MacSubsystemForAndroid, sans lien avec ses auteurs.', 'Inspired by MacSubsystemForAndroid, unaffiliated with its authors.')),
    h('a', { href: 'https://github.com/sponsors/starbudweiser', target: '_blank', rel: 'noopener' }, T('Soutenir le projet', 'Support the project')), btn(T('Fermer', 'Close'), '', () => m.remove()))); root.append(m); };
  const orient = id => { st.orient = id; drawSide(); drawTop(); if (st.win) { const c = st.win.cur; showPhone(c, !c); } };

  /* ——— panneau latéral ——— */
  const side = h('aside', { class: 'dro-side' }), top = h('div', { class: 'dro-top' }), bar = h('div', { class: 'dro-bar' }), bannerBox = h('div'), list = h('div', { class: 'dro-list' }), logBox = h('div', { class: 'dro-log' });
  const pill = (on, label, f) => h('button', { class: 'dro-pill' + (on ? ' on' : ''), onclick: () => { sfx.tick(); f(); } }, h('i'), label);
  const drawSide = () => {
    const t = tgt(), d = dims(), p = pw(), run = vm.status === 'running', kv = (k, v) => h('div', { class: 'dro-kv' }, h('span', {}, k), h('b', {}, v));
    side.hidden = st.collapsed;
    side.replaceChildren(
      h('div', { class: 'dro-sbar', 'data-drag': '' }, wm.lights(w), h('b', { class: 'dro-name', html: brand(app.id, 'var(--brand)') }), h('span', { class: 'dro-sp' }), h('button', { class: 'dro-ib', 'aria-label': T('Masquer le panneau latéral', 'Hide sidebar'), html: IC.side, onclick: () => { st.collapsed = true; sfx.tick(); draw(); } })),
      h('div', { class: 'dro-sscroll' },
        h('div', { class: 'dro-sec' }, h('small', { class: 'dro-h' }, h('span', {}, T('CIBLES ANDROID', 'ANDROID TARGETS')), h('code', {}, 'ADB')), ...st.targets.map(x => h('button', { class: 'dro-tg' + (x.id === st.sel ? ' on' : ''), onclick: () => { sfx.tick(); select(x); } }, h('i', { class: 'bd', style: { background: x.color } }, x.badge), h('span', {}, h('b', {}, x.name), h('code', {}, `${x.os} · ${x.serial}`)), h('i', { class: 'dot' + (online(x) ? ' on' : '') })))),
        h('div', { class: 'dro-sec' }, h('small', { class: 'dro-h' }, h('span', {}, T('RESSOURCES VM', 'VM RESOURCES')), h('code', {}, 'HVF')),
          h('div', { class: 'dro-res' }, kv(T('Alloué', 'Allocated'), `${p[3]} vCPU · ${p[4]} ${T('Go RAM', 'GB RAM')}`), kv(T('Charge', 'Usage'), `${run ? st.cpu : 0} % · ${(run ? st.ram * p[4] / 4 : 0).toFixed(1)} ${T('Go', 'GB')}`), kv(T('Écran virtuel', 'Virtual display'), `${d[0]}×${d[1]} · ${d[2]} dpi`),
            seg([['portrait', T('Portrait', 'Portrait'), IC.port], ['landscape', T('Paysage', 'Landscape'), IC.land]], st.orient, orient, 'cap'), seg(POWER.map(x => [x[0], T(x[1], x[2])]), st.power, id => { st.power = id; sfx.tick(); drawSide(); }, 'cap tight'))),
        h('div', { class: 'dro-sec' }, h('small', { class: 'dro-h' }, h('span', {}, T('PASSERELLES MACOS', 'MACOS BRIDGES'))), h('div', { class: 'dro-br' }, pill(st.br.notif, T('Notifications', 'Notifications'), () => { st.br.notif = !st.br.notif; drawSide(); }), pill(st.br.clip, T('Presse-papiers', 'Clipboard'), () => { st.br.clip = !st.br.clip; drawSide(); }),
          pill(st.br.pad, T('Manettes', 'Gamepads'), () => { st.br.pad = !st.br.pad; drawSide(); }), pill(st.br.audio, T('Audio / Micro', 'Audio / Mic'), () => { st.br.audio = !st.br.audio; drawSide(); })))),
      h('div', { class: 'dro-sfoot' }, h('button', { class: 'dro-inst', onclick: () => { sfx.click(); installSheet(); } }, h('i', { html: IC.plus }), T('Installer un APK…', 'Install APK…')), h('button', { class: 'dro-gear', 'aria-label': T('Réglages', 'Settings'), html: IC.sliders, onclick: () => { sfx.click(); settings(); } })));
  };

  /* ——— barre du haut, liste, logcat ——— */
  const cap = (label, cls, f) => h('button', { class: 'dro-cap ' + cls, onclick: () => { sfx.click(); f(); } }, label);
  const drawTop = () => {
    const t = tgt(), isV = t.kind === 'vm' || t.kind === 'avd';
    top.replaceChildren(...[
      st.collapsed ? wm.lights(w) : null, st.collapsed ? h('button', { class: 'dro-round', 'aria-label': T('Afficher le panneau latéral', 'Show sidebar'), html: IC.side, onclick: () => { st.collapsed = false; sfx.tick(); draw(); } }) : null,
      h('div', { class: 'dro-id' }, h('i', {}, 'mD'), h('div', {}, h('b', {}, t.name), h('small', {}, `${statusName(t.status)} · ${t.os} · 60 ips`))),
      ...(online(t) ? [cap(T('Écran complet', 'Full display'), '', () => showPhone(null, true)), ...(isV ? [cap(T('Redémarrer', 'Restart'), '', () => boot(t, 'Restarting subsystem…')), cap(T('Arrêter', 'Stop'), 'red', () => stop(t))] : [])]
        : isV ? [cap(t.status === 'starting' ? T('Démarrage…', 'Starting…') : T('Démarrer', 'Start'), 'acc' + (t.status === 'starting' ? ' off' : ''), () => t.status !== 'starting' && boot(t, 'Booting subsystem…'))] : []),
      h('span', { class: 'dro-sp' }), cap(T('Capture', 'Screenshot'), '', () => { if (!online(t)) return flash(T('Aucune cible en ligne.', 'No target online.'), true); sfx.click(); flash(T('Capture enregistrée : ', 'Screenshot saved: ') + 'Screenshot_20261217_010231.png'); }),
      h('button', { class: 'dro-cap', title: T('Changer l’orientation', 'Toggle orientation'), onclick: () => { sfx.click(); orient(st.orient === 'portrait' ? 'landscape' : 'portrait'); } }, h('i', { html: st.orient === 'portrait' ? IC.port : IC.land }), st.orient === 'portrait' ? 'Portrait' : T('Paysage', 'Landscape'))].filter(Boolean));
  };
  const drawBanner = () => bannerBox.replaceChildren(...(st.banner ? [h('div', { class: 'dro-banner' }, h('i', { class: st.banner.err ? 'e' : 'o' }, st.banner.err ? '▲' : '✓'), h('span', {}, st.banner.text))] : []));
  const visible = () => { const q = st.q.trim().toLowerCase(); return apps().filter(a => (st.filter === 'all' || (st.filter === 'dev' ? a.dev : a.run)) && (!q || a.name.toLowerCase().includes(q) || a.pkg.toLowerCase().includes(q))); };
  const drawBar = () => {
    const l = apps(), chip = (id, label) => h('button', { class: st.filter === id ? 'on' : '', onclick: () => { st.filter = id; sfx.tick(); drawBar(); drawList(); } }, label);
    const keep = bar.querySelector('input'), input = keep || h('input', { placeholder: T('Rechercher une application ou un identifiant de paquet…', 'Search an application or package identifier…'), 'aria-label': T('Rechercher', 'Search'), oninput: e => { st.q = e.target.value; drawList(); } });
    bar.replaceChildren(h('label', { class: 'dro-q' }, h('i', { html: IC.search }), input), h('div', { class: 'dro-chips' }, chip('all', T(`Toutes (${l.length})`, `All (${l.length})`)), chip('dev', T(`Mes applis (${l.filter(a => a.dev).length})`, `My apps (${l.filter(a => a.dev).length})`)), chip('active', T(`Actives (${l.filter(a => a.run).length})`, `Running (${l.filter(a => a.run).length})`))));
  };
  const badge = (cls, text) => h('em', { class: 'dro-bg ' + cls }, text);
  const drawList = () => {
    const l = visible(), t = tgt();
    if (!l.length) return list.replaceChildren(h('p', { class: 'dro-empty' }, !online(t) || !t.apps.length ? T('Aucune application installée sur cette cible. Glissez un fichier .APK ici pour commencer.', 'No application installed on this target. Drop an .APK file here to start.') : T('Aucune application ne correspond.', 'No matching application.')));
    list.replaceChildren(...l.map(a => h('div', { class: 'dro-row' + (t.pkg === a.pkg ? ' on' : ''), onclick: () => { t.pkg = a.pkg; sfx.tick(); drawList(); drawLog(); } },
      h('i', { class: 'tile', style: { background: a.color } }, a.ini),
      h('div', { class: 'info' }, h('div', { class: 'nm' }, h('b', {}, a.name), a.run ? badge('g', T('Fenêtre active', 'Active window')) : null, a.dev ? badge('b', 'Dev') : null, a.newb ? badge('o', T('Nouveau build', 'New build')) : null, a.sys ? badge('n', T('Système', 'System')) : null),
        h('code', {}, [a.pkg, /^\d/.test(a.ver) || /^v/.test(a.ver) ? a.ver : a.ver, a.watch ? T('Watch APK actif', 'APK watch active') : a.dock ? T('Lanceur Dock créé', 'Dock launcher ready') : ''].filter(Boolean).join(' · '))),
      h('div', { class: 'sz' }, h('b', {}, a.sys ? T('Système', 'System') : a.mb.toFixed(1) + ' ' + T('Mo', 'MB')), h('small', {}, a.sys ? 'Android' : T('Installé', 'Installed'))),
      h('div', { class: 'act' }, btn(a.run ? T('Afficher', 'Show') : T('Ouvrir', 'Open'), 'cap2' + (a.run ? ' acc' : ''), () => openApp(a)),
        a.dev ? btn(T('Réinstaller', 'Reinstall'), 'cap2', () => reinstall(a)) : h('button', { class: 'dro-b cap2 dots', 'aria-label': T('Plus d’actions', 'More actions'), onclick: e => { e.stopPropagation(); sfx.click(); menu(e.currentTarget, a); } }, '⋯')))));
  };
  const drawLog = () => {
    const t = tgt(), all = logs(), min = L.indexOf(st.minLog), shown = online(t) ? all.filter(e => L.indexOf(e.l) >= min) : [], n = l => all.filter(e => e.l === l).length;
    const lp = (l, label) => h('button', { class: 'dro-lv ' + l + (st.minLog === l ? ' on' : ''), onclick: () => { st.minLog = l; sfx.tick(); drawLog(); } }, label);
    const box = h('div', { class: 'dro-lines' }, ...(shown.length ? shown.slice(-30).map(e => h('div', {}, h('span', { class: 'ts' }, e.ts), h('b', { class: 'c' + e.l }, `${e.l}/${e.tag}`), h('span', {}, e.msg))) : [h('p', {}, T('En attente de journaux Android…', 'Waiting for Android logs…'))]));
    logBox.replaceChildren(h('div', { class: 'dro-lh' }, h('b', {}, 'Logcat ·'), h('code', {}, online(t) && t.pkg ? t.pkg : '*'), h('span', { class: 'dro-lvs' }, lp('V', 'V'), lp('D', 'D'), lp('I', 'I'), lp('W', `W (${n('W')})`), lp('E', `E (${n('E')})`)), h('span', { class: 'dro-sp' }),
      btn(T('Copier', 'Copy'), 'tiny', () => say(T('Journaux copiés dans le presse-papiers.', 'Logs copied to the clipboard.'))), btn(T('Vider', 'Clear'), 'tiny', () => { if (t.pkg) st.logs[key(t, t.pkg)] = []; drawLog(); })), box);
    box.scrollTop = box.scrollHeight;
  };
  const draw = () => { root.classList.toggle('coll', st.collapsed); drawSide(); drawTop(); drawBar(); drawBanner(); drawList(); drawLog(); };

  const card = h('div', { class: 'dro-card' }, bar, bannerBox, list, logBox);
  root.append(side, h('div', { class: 'dro-main' }, top, card));

  /* activité simulée : charge de la VM et nouvelles lignes de journal */
  const live = setInterval(() => {
    if (!alive()) return clearInterval(live);
    st.cpu = Math.max(6, Math.min(19, st.cpu + Math.round(Math.random() * 4 - 2))); st.ram = Math.max(1.2, Math.min(1.8, +(st.ram + (Math.random() - .5) * .1).toFixed(2)));
    const t = tgt(); if (online(t) && t.pkg && Math.random() < .6) { const [l, tag, msg] = POOL[Math.floor(Math.random() * POOL.length)]; addLog(t, t.pkg, l, tag, msg); drawLog(); }
    drawSide();
  }, 3200);
  draw();
  return root;
}
