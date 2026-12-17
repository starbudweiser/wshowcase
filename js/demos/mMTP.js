/* Réplique interactive de mMTP : appareils Android (MTP) montés dans le Finder par un pont WebDAV local, sans kext ni macFUSE.
   Liste d'appareils, volumes (monter, éjecter, ouvrir), actions rapides, comportement par appareil, activité du pont en direct,
   journal, pont (redémarrer, arrêter, démarrer) et réglages en quatre onglets. Rien n'est branché ni monté pour de vrai. */
import { css, h, T } from './tk.js';
import { toast, icon, sfx, wait, reduced, wm, brand } from './kit.js';
const CSS = 'css/demos/mMTP.css';

const devices = () => [
  { id: 'hx', mono: 'HX', name: 'Huion X50', maker: 'Huion', speed: 'USB 3.2 Gen 1', ids: '0x256C:0x006D', slug: 'huion-x50',
    vols: [{ id: 'int', name: T('Stockage interne', 'Internal storage'), slug: 'internal', used: 112, total: 256, mounted: true }, { id: 'sd', name: T('Carte SD SanDisk', 'SanDisk SD card'), slug: 'sdcard', used: 62, total: 128 }],
    beh: { auto: true, finder: true, hidden: false },
    files: [['Croquis_chapitre_4.CLIP', 24.6], ['Palette_aquarelle.PNG', 3.2], ['Planche_07_encrage.CLIP', 41.8], ['Fond_ciel_nuit.PSD', 88.4], ['Pinceaux_gouache.ABR', 6.1], ['Reference_pose_03.JPG', 2.4], ['Storyboard_v3.PDF', 12.9]] },
  { id: 'p9', mono: 'P9', name: 'Pixel 9 Pro', maker: 'Google', speed: 'USB 3.2', ids: '0x18D1:0x4EE1', slug: 'pixel-9-pro',
    vols: [{ id: 'int', name: T('Stockage interne partagé', 'Internal shared storage'), slug: 'internal', used: 187, total: 256 }],
    beh: { auto: false, finder: true, hidden: false },
    files: [['IMG_20261104_0912.jpg', 4.8], ['VID_20261102_1840.mp4', 212.5], ['Facture_novembre.pdf', 0.6], ['Screenshot_20261105.png', 1.3], ['Voice_memo_014.m4a', 3.9], ['Camera/IMG_0421.heic', 2.7]] }
];
const fmt = n => String(n).replace('.', T(',', '.'));
const gb = n => `${n} ${T('Go', 'GB')}`;
const mb = n => `${fmt(n.toFixed(1))} ${T('Mo', 'MB')}`;
const GEAR = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><path d="M2 4.5h12M2 8h12M2 11.5h12"/><circle cx="10.5" cy="4.5" r="1.6" fill="var(--fill)"/><circle cx="5.5" cy="8" r="1.6" fill="var(--fill)"/><circle cx="9.5" cy="11.5" r="1.6" fill="var(--fill)"/></svg>';

export function open(app) {
  css(CSS);
  return wm.open({ id: 'app:' + app.id, appId: app.id, title: app.id, w: 1100, h: 690, minw: 900, minh: 580, bare: true, cls: 'tkwin mtpw', build: w => build(app, w) });
}

function build(app, w) {
  const devs = devices().map(d => ({ ...d, beh: { ...d.beh }, vols: d.vols.map(v => ({ ...v, st: v.mounted ? 'mounted' : 'available', err: '', path: v.mounted ? `/Volumes/${d.name}` : '' })) }));
  const now = () => new Date().toTimeString().slice(0, 8);
  const st = { sel: 'hx', bridge: true, port: 52219, refreshing: false, theme: 'auto', pres: 'both', login: false, aM: true, oF: true, eQ: true, portMode: 'auto', fixed: '49152', tab: 'general', upd: 'idle', autoUpd: true, tp: 48, log: [
    { k: 'read', n: 'Croquis_chapitre_4.CLIP', d: mb(24.6), t: now() }, { k: 'write', n: 'Palette_aquarelle.PNG', d: mb(3.2), t: now() }, { k: 'mount', n: '/Volumes/Huion X50 (NetFS)', d: T('Monté', 'Mounted'), t: now() }, { k: 'usb', n: 'Huion X50', d: 'MTP 1.1', t: now() }] };
  const root = h('div', { class: 'tk mtp' }), top = h('div', { class: 'mtp-top', 'data-drag': '' }), side = h('aside', { class: 'mtp-side' }), main = h('section', { class: 'mtp-main' });
  const alive = () => root.isConnected;
  const say = body => toast({ icon: icon(app.id), title: 'mMTP', body });
  const pause = ms => wait(reduced() ? Math.min(ms, 60) : ms);
  const dev = () => devs.find(d => d.id === st.sel);
  const mounted = d => d.vols.filter(v => v.st === 'mounted').length;
  const total = () => devs.reduce((n, d) => n + mounted(d), 0);
  const free = d => d.vols.reduce((n, v) => n + v.total - v.used, 0);
  const url = () => `127.0.0.1:${st.port}`;
  const log = (k, n, d) => { st.log.unshift({ k, n, d, t: now() }); st.log.length = Math.min(st.log.length, 60); };
  const btn = (label, cls, f, extra) => h('button', { class: cls, onclick: e => { e.stopPropagation(); sfx.click(); f(e); }, ...extra }, label);
  const pill = (txt, k) => h('span', { class: 'mtp-pill ' + (k || '') }, txt);
  const sw = (on, f) => { const b = h('button', { class: 'mtp-sw' + (on ? ' on' : ''), role: 'switch', 'aria-checked': String(!!on), onclick: () => { on = !on; b.classList.toggle('on', on); b.setAttribute('aria-checked', String(on)); sfx.tick(); f(on); } }, h('i')); return b; };
  const seg = (opts, cur, f) => { const el = h('div', { class: 'mtp-seg' }); const fill = c => el.replaceChildren(...opts.map(([v, l]) => h('button', { class: v === c ? 'on' : '', onclick: () => { sfx.tick(); f(v); fill(v); } }, l))); fill(cur); return el; };

  /* thème : suit le site (Auto) ou force clair / sombre */
  const applyTheme = () => { const light = st.theme === 'auto' ? document.documentElement.dataset.theme === 'light' : st.theme === 'light'; root.classList.toggle('sand', light); w.el.classList.toggle('sand', light); };
  const mo = new MutationObserver(() => alive() ? applyTheme() : mo.disconnect()); mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  /* ——— actions ——— */
  const openFinder = v => say(T(`Finder ouvert sur ${v.path}`, `Finder opened on ${v.path}`));
  const mountVol = async (d, v, quiet) => {
    if (v.st === 'mounting' || v.st === 'ejecting' || v.st === 'mounted') return;
    v.st = 'mounting'; v.err = ''; draw(); await pause(1100); if (!alive()) return;
    if (!st.bridge) { v.st = 'error'; v.err = T('Impossible de monter : le pont WebDAV est arrêté.', 'Unable to mount: the WebDAV bridge is stopped.'); log('error', v.name, T('Pont arrêté', 'Bridge stopped')); draw(); return; }
    v.st = 'mounted'; v.path = d.vols.indexOf(v) ? `/Volumes/${d.name} ${d.vols.indexOf(v) + 1}` : `/Volumes/${d.name}`;
    log('mount', `${v.path} (NetFS)`, T('Monté', 'Mounted')); draw();
    if (!quiet && d.beh.finder && st.oF) openFinder(v);
  };
  const ejectVol = async (d, v) => {
    if (v.st !== 'mounted') return;
    v.st = 'ejecting'; draw(); await pause(800); if (!alive()) return;
    log('eject', v.path, T('Éjecté', 'Ejected')); v.st = 'available'; v.path = ''; draw();
  };
  const mountAll = async d => { const t = d.vols.filter(v => v.st !== 'mounted'); await Promise.all(t.map((v, i) => pause(i * 250).then(() => mountVol(d, v, true)))); if (alive() && d.beh.finder && st.oF && d.vols.some(v => v.st === 'mounted')) openFinder(d.vols.find(v => v.st === 'mounted')); };
  const ejectAll = async d => { await Promise.all(d.vols.filter(v => v.st === 'mounted').map(v => ejectVol(d, v))); };
  const refresh = async () => {
    if (st.refreshing) return; st.refreshing = true; drawTop(); await pause(700); if (!alive()) return;
    devs.forEach(d => log('usb', d.name, 'MTP 1.1')); st.refreshing = false; draw();
    say(T(`${devs.length} appareils détectés.`, `${devs.length} devices detected.`));
  };
  const restart = async () => {
    if (!st.bridge) return; st.bridge = false; draw(); await pause(500); if (!alive()) return;
    st.port = st.portMode === 'fixed' && +st.fixed >= 1024 ? +st.fixed : 49152 + Math.floor(Math.random() * 15000); st.bridge = true; draw();
    say(T(`Pont redémarré sur ${url()}.`, `Bridge restarted on ${url()}.`));
  };
  const stop = () => { devs.forEach(d => d.vols.forEach(v => { if (v.st === 'mounted') { log('eject', v.path, T('Éjecté', 'Ejected')); v.st = 'available'; v.path = ''; } })); st.bridge = false; draw(); };
  const start = () => { st.port = st.portMode === 'fixed' && +st.fixed >= 1024 ? +st.fixed : 49152 + Math.floor(Math.random() * 15000); st.bridge = true; draw(); };

  /* activité en direct */
  let n = 0;
  const live = setInterval(() => {
    if (!alive()) { clearInterval(live); return; }
    const m = devs.filter(d => mounted(d));
    if (!m.length || !st.bridge || document.hidden || reduced()) { if (st.tp) { st.tp = 0; drawMain(); } return; }
    if (++n % 2) return;
    const d = m[Math.floor(Math.random() * m.length)], f = d.files[Math.floor(Math.random() * d.files.length)];
    log(Math.random() < .65 ? 'read' : 'write', f[0], mb(f[1] * (.8 + Math.random() * .4))); st.tp = 30 + Math.floor(Math.random() * 40); drawMain();
  }, 1700);

  /* ——— fenêtres internes ——— */
  const sheet = (...kids) => { const m = h('div', { class: 'mtp-scrim', onclick: e => e.target === m && m.remove() }, ...kids); root.append(m); return m; };
  const journal = () => {
    const list = h('div', { class: 'mtp-log' }), fill = () => list.replaceChildren(...(st.log.length ? st.log.map(e => h('div', { class: 'e' }, h('time', {}, e.t), kind(e.k), h('b', {}, e.n), h('span', {}, e.d))) : [h('div', { class: 'mtp-empty' }, T('Aucune opération récente sur le pont.', 'No recent bridge activity.'))]));
    const m = sheet(h('div', { class: 'mtp-dlg' }, h('h3', {}, T('Journal', 'Logs')), list, h('div', { class: 'foot' }, btn(T('Effacer', 'Clear'), 'mtp-cap m', () => { st.log = []; fill(); drawMain(); }), btn(T('Fermer', 'Close'), 'mtp-cap m pri', () => m.remove()))));
    fill();
  };
  const settings = () => {
    if (root.querySelector('.mtp-set')) return;
    const pane = h('div', { class: 'mtp-pane' }), tabs = h('div', { class: 'mtp-tabs' }), m = sheet(h('div', { class: 'mtp-set', role: 'dialog', 'aria-label': T('Réglages', 'Settings') }, tabs, pane));
    const grp = (t, ...rows) => h('div', { class: 'mtp-grp' }, h('div', { class: 't' }, t), h('div', {}, ...rows));
    const row = (l, c) => h('div', { class: 'mtp-row' }, h('span', {}, l), c);
    const TABS = [['general', T('Général', 'General'), '⚙'], ['mount', T('Montage', 'Mounting'), '⏏'], ['webdav', 'WebDAV', '⇄'], ['updates', T('Mises à jour', 'Updates'), '↻']];
    const draw2 = () => {
      tabs.replaceChildren(h('div', { class: 'tl' }, h('button', { class: 'r', 'aria-label': T('Fermer', 'Close'), onclick: () => m.remove(), style: { width: '13px', height: '13px', borderRadius: '50%', background: '#ff5f57' } }), h('i'), h('i')),
        ...TABS.map(([id, l, g]) => h('button', { class: 'mtp-tab' + (st.tab === id ? ' on' : ''), onclick: () => { st.tab = id; sfx.tick(); draw2(); } }, h('b', {}, g), l)));
      const p = { general: () => grp(T('Apparence et présence', 'Appearance & presence'),
          row(T('Thème', 'Theme'), seg([['light', T('Clair', 'Light')], ['dark', T('Sombre', 'Dark')], ['auto', 'Auto']], st.theme, v => { st.theme = v; applyTheme(); })),
          row(T('Affichage dans macOS', 'macOS presence'), seg([['dock', 'Dock'], ['bar', T('Barre', 'Menu bar')], ['both', T('Les deux', 'Both')]], st.pres, v => st.pres = v)),
          row(T('Langue', 'Language'), (() => { const s = h('select', { class: 'mtp-sel', 'aria-label': T('Langue', 'Language'), onchange: () => { s.value = T('fr', 'en'); say(T('La démo suit la langue du site.', 'The demo follows the site language.')); } }, ...[['sys', T('Système', 'System')], ['fr', 'Français'], ['en', 'English'], ['es', 'Español'], ['it', 'Italiano']].map(([v, l]) => h('option', { value: v }, l))); s.value = T('fr', 'en'); return s; })()),
          row(T('Lancer à l’ouverture de session', 'Launch at login'), sw(st.login, v => st.login = v))),
        mount: () => grp(T('Montage Finder', 'Finder mounting'),
          row(T('Monter automatiquement au branchement', 'Auto-mount on USB plug-in'), sw(st.aM, v => st.aM = v)),
          row(T('Ouvrir le Finder après le montage', 'Open Finder after mount'), sw(st.oF, v => st.oF = v)),
          row(T('Éjecter les volumes à la fermeture', 'Eject volumes when quitting'), sw(st.eQ, v => st.eQ = v))),
        webdav: () => { const inp = h('input', { class: 'mtp-in', value: st.fixed, placeholder: '49152', 'aria-label': T('Numéro de port', 'Port number'), inputmode: 'numeric' });
          const apply = () => { if (/^\d+$/.test(inp.value) && +inp.value >= 1024 && +inp.value <= 65535) { st.fixed = inp.value; return true; } say(T('Port invalide : entre 1024 et 65535.', 'Invalid port: between 1024 and 65535.')); return false; };
          return grp(T('Pont local WebDAV (127.0.0.1)', 'Local WebDAV bridge (127.0.0.1)'),
            row(T('Port local', 'Local port'), seg([['auto', T('Automatique', 'Automatic')], ['fixed', T('Port fixe', 'Fixed port')]], st.portMode, v => { st.portMode = v; draw2(); })),
            ...(st.portMode === 'fixed' ? [row(T('Numéro de port', 'Port number'), h('div', { style: { display: 'flex', gap: '8px' } }, inp, btn(T('Redémarrer', 'Restart'), 'mtp-cap m', () => { if (apply()) { restart().then(() => alive() && draw2()); } })))] : []),
            row(T('Adresse active', 'Active address'), h('span', { class: 'mtp-mono', style: { fontSize: '12px', fontWeight: 600, color: st.bridge ? 'var(--acct)' : 'var(--t2)' } }, st.bridge ? 'http://' + url() : T('Pont arrêté', 'Bridge stopped')))); },
        updates: () => grp(T('Mises à jour (GitHub Releases)', 'Updates (GitHub Releases)'),
          row(T('Installer automatiquement les mises à jour', 'Install updates automatically'), sw(st.autoUpd, v => st.autoUpd = v)),
          row(T('Version actuelle : ', 'Current version: ') + app.version, h('div', { style: { display: 'flex', gap: '8px', alignItems: 'center' } },
            st.upd === 'checking' ? h('span', { class: 'mtp-t2' }, T('Recherche en cours…', 'Checking…')) : st.upd === 'ok' ? h('span', { class: 'mtp-t2', style: { color: 'var(--gr)' }, html: T(`${brand('mMTP', 'var(--gr)')} est à jour.`, `${brand('mMTP', 'var(--gr)')} is up to date.`) }) : null,
            btn(T('Rechercher une mise à jour', 'Check for updates'), 'mtp-cap m', async () => { st.upd = 'checking'; draw2(); await pause(1300); if (!alive()) return; st.upd = 'ok'; if (m.isConnected) draw2(); }, { disabled: st.upd === 'checking' }))))
      }[st.tab]();
      pane.replaceChildren(p);
    };
    draw2();
  };

  /* ——— dessin ——— */
  const kind = k => pill({ read: T('Lecture', 'Read'), write: T('Écriture', 'Write'), mount: T('Montage', 'Mount'), eject: T('Éjection', 'Eject'), usb: 'USB', error: T('Erreur', 'Error') }[k], k === 'write' || k === 'mount' ? 'ok' : k === 'error' ? 'dg' : '');
  const drawTop = () => top.replaceChildren(wm.lights(w), h('b', { class: 'mtp-brand', html: brand(app.id, 'var(--brand)') }), h('span', { class: 'mtp-sp' }),
    h('div', { class: 'mtp-bridge' }, h('i', { class: 'mtp-dot' + (st.bridge ? '' : ' off') }), h('span', { class: 'mtp-t2' }, st.bridge ? T('Pont WebDAV', 'WebDAV Bridge') : T('En attente d’appareil USB', 'Waiting for USB device')), st.bridge ? h('span', { class: 'mtp-mono' }, url()) : null,
      btn(T('Actualiser USB', 'Refresh USB'), 'mtp-cap', refresh, { disabled: st.refreshing }), btn(h('span', { html: GEAR }), 'mtp-cap sq', settings, { 'aria-label': T('Réglages', 'Settings'), title: T('Réglages', 'Settings') })));
  const drawSide = () => {
    const d0 = dev(), c = total();
    side.replaceChildren(
      h('div', { class: 'mtp-sec' }, h('div', { class: 'mtp-h' }, T('Appareils USB (MTP)', 'USB Devices (MTP)')), h('div', { class: 'mtp-devs' }, ...devs.map(d => h('button', { class: 'mtp-dev' + (d.id === st.sel ? ' on' : ''), onclick: () => { st.sel = d.id; sfx.tick(); draw(); } },
        h('div', {}, h('span', { class: 'mtp-mono2' }, d.mono), h('div', {}, h('b', {}, d.name), h('small', {}, `${d.maker} · ${d.speed}`))),
        h('div', {}, h('small', {}, d.vols.length === 1 ? T('1 volume', '1 volume') : T(`${d.vols.length} volumes`, `${d.vols.length} volumes`)), mounted(d) ? pill(T('Monté', 'Mounted'), 'ok') : pill(T('Disponible', 'Available'), 'wn')))))),
      h('div', { class: 'mtp-sec' }, h('div', { class: 'mtp-h' }, T('Actions rapides', 'Quick actions')), h('div', { class: 'mtp-quick' },
        btn(T('Tout monter', 'Mount all'), 'pri', async () => { if (devs.every(d => d.vols.every(v => v.st === 'mounted'))) return say(T('Tout est déjà monté.', 'Everything is already mounted.')); await Promise.all(devs.map(mountAll)); }),
        btn(T('Tout éjecter', 'Eject all'), '', () => { if (!total()) return say(T('Aucun volume monté.', 'No mounted volume.')); devs.forEach(ejectAll); }),
        btn(T('Ouvrir Finder', 'Open Finder'), '', () => { const v = devs.flatMap(d => d.vols).find(v => v.st === 'mounted'); v ? openFinder(v) : say(T('Aucun volume monté.', 'No mounted volume.')); }),
        btn(T('Journal', 'Logs'), '', journal))),
      h('div', { class: 'mtp-sp2' }),
      h('div', { class: 'mtp-box' }, h('div', {}, h('i', { class: 'mtp-dot' + (st.bridge ? '' : ' off') }), T('Pont MTP ↔ WebDAV', 'MTP ↔ WebDAV Bridge')),
        st.bridge ? h('span', { class: 'mtp-mono' }, 'http://' + url()) : h('span', { class: 'or' }, T('Pont arrêté', 'Bridge stopped')),
        h('small', {}, !st.bridge ? T('Pont arrêté', 'Bridge stopped') : !c ? T('En veille · Prêt au montage Finder', 'Idle · Ready for Finder mount') : T(`${c} volume${c > 1 ? 's' : ''} monté${c > 1 ? 's' : ''} · Sans kext ni macFUSE`, `${c} mounted volume${c > 1 ? 's' : ''} · No kext, no macFUSE`)),
        h('div', { class: 'btns' }, st.bridge ? [btn(T('Redémarrer', 'Restart'), 'mtp-cap m', restart), btn(T('Arrêter', 'Stop'), 'mtp-cap m', stop)] : btn(T('Démarrer', 'Start'), 'mtp-cap m pri', start))));
  };
  const volCard = (d, v) => {
    const acts = v.st === 'mounted' ? [btn(T('Ouvrir dans le Finder', 'Open in Finder'), 'mtp-cap m pri', () => openFinder(v)), btn(T('Éjecter', 'Eject'), 'mtp-cap m', () => ejectVol(d, v))].concat() : v.st === 'mounting' || v.st === 'ejecting' ? [h('i', { class: 'mtp-spin', role: 'status', 'aria-label': v.st === 'mounting' ? T('Montage…', 'Mounting…') : T('Éjection…', 'Ejecting…') })] : [btn(T('Monter dans le Finder', 'Mount in Finder'), 'mtp-cap m pri', () => mountVol(d, v))];
    return h('div', { class: 'mtp-card' },
      h('div', { class: 'r' }, h('b', {}, v.name), { mounted: pill(T('Monté', 'Mounted'), 'ok'), mounting: pill(T('Montage…', 'Mounting…'), 'wn'), ejecting: pill(T('Éjection…', 'Ejecting…'), 'wn'), available: pill(T('Non monté', 'Not mounted')), error: pill(T('Erreur', 'Error'), 'dg') }[v.st]),
      v.st === 'mounted' ? h('div', { class: 'path ok', title: v.path }, v.path) : v.st === 'error' ? h('div', { class: 'path er' }, v.err) : h('div', { class: 'path' }, `${url()}/${d.slug}-${v.slug === 'internal' ? 'internal' : v.slug}`),
      h('div', { class: 'r' }, h('span', {}, T(`${gb(v.used)} utilisés sur ${gb(v.total)}`, `${gb(v.used)} used of ${gb(v.total)}`)), h('span', {}, T(`${gb(v.total - v.used)} libres`, `${gb(v.total - v.used)} free`))),
      h('div', { class: 'mtp-meter' }, h('i', { style: { width: Math.round(v.used / v.total * 100) + '%' } })),
      h('div', { class: 'mtp-acts' + (v.st === 'mounted' ? ' start' : '') }, ...acts));
  };
  const opt = (t, s, on, f) => h('div', { class: 'mtp-opt' }, h('div', {}, h('b', {}, t), h('small', {}, s)), sw(on, f));
  const drawMain = () => {
    const d = dev(), c = mounted(d), first = d.vols.find(v => v.st === 'mounted'), busy = d.vols.some(v => v.st === 'mounting' || v.st === 'ejecting');
    main.replaceChildren(
      h('div', { class: 'mtp-hd' }, h('div', { class: 'mtp-bigmono' }, d.mono),
        h('div', {}, h('div', { class: 'l1' }, h('h2', {}, d.name), c ? pill(T('Monté dans le Finder', 'Mounted in Finder'), 'ok') : null, pill('MTP 1.1')), h('div', { class: 'l2' }, `${d.maker} · ${d.speed} · ID ${d.ids} · ${T('Aucun débogage USB requis', 'No USB debugging required')}`)),
        h('div', { class: 'btns' }, c ? [btn(T('Ouvrir dans le Finder', 'Open in Finder'), 'mtp-cap l pri', () => openFinder(first)), btn(T('Éjecter', 'Eject'), 'mtp-cap l', () => ejectAll(d))] : btn(T('Monter dans le Finder', 'Mount in Finder'), 'mtp-cap l pri', () => mountAll(d), { disabled: busy }))),
      h('div', { class: 'mtp-sec' }, h('div', { class: 'mtp-h' }, T('Volumes de l’appareil', 'Device volumes')), h('div', { class: 'mtp-vols ' + (d.vols.length === 1 ? 'one' : 'two') }, ...d.vols.map(v => volCard(d, v)))),
      h('div', { class: 'mtp-lo' },
        h('div', { class: 'mtp-pn' }, h('div', { class: 'mtp-h' }, T(`Comportement pour ${d.name}`, `Behavior for ${d.name}`)),
          opt(T('Montage automatique', 'Auto-mount'), T('Monter dès le branchement USB', 'Mount as soon as USB is connected'), d.beh.auto, v => d.beh.auto = v),
          opt(T('Ouvrir le Finder au montage', 'Open Finder on mount'), T('Afficher le volume automatiquement', 'Reveal the volume automatically'), d.beh.finder, v => d.beh.finder = v),
          opt(T('Afficher les fichiers cachés', 'Show hidden files'), T('Exposer les dossiers commençant par « . »', 'Expose folders starting with \'.\''), d.beh.hidden, v => d.beh.hidden = v)),
        h('div', { class: 'mtp-pn' }, h('div', { class: 'mtp-h' }, T('Activité du pont WebDAV', 'WebDAV bridge activity') + (st.tp ? ` · ${st.tp} ${T('Mo/s', 'MB/s')}` : '')),
          st.log.length ? h('div', { class: 'mtp-act' }, ...st.log.slice(0, 6).map(e => h('div', { class: 'e' }, kind(e.k), h('b', { title: e.n }, e.n), h('span', {}, e.d)))) : h('div', { class: 'mtp-empty' }, T('Aucune opération récente sur le pont.', 'No recent bridge activity.')))),
      h('div', { class: 'mtp-foot' }, h('span', {}, T(`${devs.length} appareil(s) détecté(s) · ${total()} volume(s) monté(s)`, `${devs.length} device(s) detected · ${total()} volume(s) mounted`)), h('span', {}, T(`${gb(free(d))} libres cumulés sur ${d.name}`, `${gb(free(d))} total free on ${d.name}`))));
  };
  const draw = () => { drawTop(); drawSide(); drawMain(); };

  root.append(top, h('div', { class: 'mtp-body' }, side, main));
  applyTheme(); draw();
  return root;
}
