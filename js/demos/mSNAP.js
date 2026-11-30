/* Réplique interactive de mSNAP : lecteur à l'image près, capture, Avant / Après, lot, GIF / MP4, EXIF, trois dispositions.
   La vidéo est simulée à partir d'une image générée ; rien n'est lu, écrit ni envoyé, et l'agrandissement est illustré. */
import { h, css, wm, sfx, brand } from './kit.js';
import { lang } from '../i18n.js';

const CSS = 'css/demos/mSNAP.css', ID = 'mSNAP', DUR = 12, FPS = 25;
const IMG = 'assets/demos/mSNAP.webp', RAW = 'assets/demos/mSNAP-raw.webp';
/* Textes repris de l'application (L10n.swift). */
const STR = {"fr":{"upd.title":"Mises à jour","upd.auto":"Installer les mises à jour automatiquement","upd.auto.hint":"L’installation attend qu’aucun traitement ne soit en cours et qu’aucune vidéo ne soit ouverte.","upd.check":"Rechercher une mise à jour","upd.install":"Installer la version %@","upd.version":"Version installée : %@","upd.checking":"Recherche en cours…","upd.uptodate":"mSNAP %@ est à jour.","upd.available":"La version %@ est disponible.","upd.downloading":"Téléchargement et vérification…","upd.failed":"Mise à jour impossible : %@","upd.busy":"Un traitement est en cours : l’installation sera possible ensuite.","upd.dev":"La version de développement ne se met pas à jour.","layout.studio":"Épuré","layout.workbench":"Banc","layout.cinema":"Cinéma","theme.auto":"Auto","theme.light":"Sable","theme.dark":"Sombre","open.file":"Ouvrir…","open.photos":"Photos","open.http":"Lien HTTP","capture.top":"Capturer","capture.now":"Capturer l'image (⌘S)","sources.title":"Sources","sources.finder":"Finder","sources.photos":"Photos","sources.http":"HTTP","drop.title":"Glisser une vidéo ici","drop.sub":"MP4, MOV, HEVC, ProRes (4K / 8K)","play":"Lire","pause":"Pause","range.hint":"Plage Batch / GIF","captures.recent":"Captures récentes","captures.count":"%d captures","captures.reveal":"Afficher dans le Finder","tab.capture":"Capture","tab.batch":"Batch","tab.gif":"GIF / MP4","tab.exif":"EXIF","format.title":"Format d'image","quality":"Qualité","native.res":"Résolution native","copy.clipboard":"Copier presse-papiers","uhd.title":"Amélioration Ultra HD","uhd.enable":"Modèle Photo Ultra HD","uhd.engine":"Moteur IA","uhd.split":"Avant / Après","uhd.1x":"1× Net","uhd.2x":"2× UHD","uhd.4x":"4× Studio","uhd.badge.raw":"VIDÉO BRUTE · ULTRA HD IA","transform.title":"Rotation & Miroir","transform.reset":"Réinitialiser","batch.title":"Extraction par lot","batch.interval":"Intervalle (sec)","batch.estimate":"Images estimées","batch.background":"En arrière-plan","batch.run":"Extraire le lot","batch.cancel":"Annuler","batch.folder":"Choisir le dossier…","anim.title":"GIF animé ou MP4","anim.gif":"GIF animé","anim.mp4":"MP4 Loop","anim.loop":"Boucle infinie","anim.generate":"Générer","meta.title":"Métadonnées EXIF / GPS","meta.exif":"Date EXIF + décalage","meta.gps":"Coordonnées GPS","meta.date":"Date EXIF","meta.lat":"Latitude","meta.lon":"Longitude","meta.iptc":"IPTC Créé","meta.none":"Non renseigné","http.title":"Ouvrir une vidéo HTTP","http.placeholder":"https://exemple.com/video.mp4","http.open":"Charger","cancel":"Annuler","photos.title":"Photothèque Photos","photos.denied":"Accès à Photos refusé. Activez-le dans Réglages Système > Confidentialité.","photos.loading":"Chargement des vidéos…","photos.empty":"Aucune vidéo trouvée dans Photos","photos.open":"Ouvrir la vidéo","toast.captured":"Image enregistrée : %@","toast.copied":"Image copiée dans le presse-papiers","toast.batch.done":"Lot extrait : %d images","toast.anim.done":"Animation exportée : %@","toast.error":"Erreur : %@"},"en":{"upd.title":"Updates","upd.auto":"Install updates automatically","upd.auto.hint":"Installation waits until nothing is being processed and no video is open.","upd.check":"Check for updates","upd.install":"Install version %@","upd.version":"Installed version: %@","upd.checking":"Checking…","upd.uptodate":"mSNAP %@ is up to date.","upd.available":"Version %@ is available.","upd.downloading":"Downloading and verifying…","upd.failed":"Update failed: %@","upd.busy":"A task is running: you can install once it is done.","upd.dev":"The development build does not update itself.","layout.studio":"Clean","layout.workbench":"Bench","layout.cinema":"Cinema","theme.auto":"Auto","theme.light":"Sand","theme.dark":"Dark","open.file":"Open…","open.photos":"Photos","open.http":"HTTP Link","capture.top":"Capture","capture.now":"Capture frame (⌘S)","sources.title":"Sources","sources.finder":"Finder","sources.photos":"Photos","sources.http":"HTTP","drop.title":"Drop a video here","drop.sub":"MP4, MOV, HEVC, ProRes (4K / 8K)","play":"Play","pause":"Pause","range.hint":"Batch / GIF range","captures.recent":"Recent captures","captures.count":"%d captures","captures.reveal":"Reveal in Finder","tab.capture":"Capture","tab.batch":"Batch","tab.gif":"GIF / MP4","tab.exif":"EXIF","format.title":"Image format","quality":"Quality","native.res":"Native resolution","copy.clipboard":"Copy to clipboard","uhd.title":"Ultra HD Enhancement","uhd.enable":"Ultra HD Photo Model","uhd.engine":"AI Engine","uhd.split":"Before / After","uhd.1x":"1× Crisp","uhd.2x":"2× UHD","uhd.4x":"4× Studio","uhd.badge.raw":"RAW VIDEO · ULTRA HD AI","transform.title":"Rotate & Flip","transform.reset":"Reset","batch.title":"Batch extraction","batch.interval":"Interval (sec)","batch.estimate":"Estimated images","batch.background":"Background queue","batch.run":"Extract batch","batch.cancel":"Cancel","batch.folder":"Choose folder…","anim.title":"Animated GIF or MP4","anim.gif":"Animated GIF","anim.mp4":"MP4 Loop","anim.loop":"Loop forever","anim.generate":"Generate","meta.title":"EXIF / GPS Metadata","meta.exif":"EXIF Date + offset","meta.gps":"GPS coordinates","meta.date":"EXIF Date","meta.lat":"Latitude","meta.lon":"Longitude","meta.iptc":"IPTC Created","meta.none":"Unavailable","http.title":"Open HTTP Video","http.placeholder":"https://example.com/video.mp4","http.open":"Load","cancel":"Cancel","photos.title":"Photos Library","photos.denied":"Photos access denied. Enable it in System Settings > Privacy.","photos.loading":"Loading videos…","photos.empty":"No videos found in Photos","photos.open":"Open Video","toast.captured":"Frame saved: %@","toast.copied":"Frame copied to clipboard","toast.batch.done":"Batch extracted: %d images","toast.anim.done":"Animation exported: %@","toast.error":"Error: %@"},"it":{"upd.title":"Aggiornamenti","upd.auto":"Installa automaticamente gli aggiornamenti","upd.auto.hint":"L’installazione attende che non ci siano elaborazioni in corso né video aperti.","upd.check":"Cerca un aggiornamento","upd.install":"Installa la versione %@","upd.version":"Versione installata: %@","upd.checking":"Ricerca in corso…","upd.uptodate":"mSNAP %@ è aggiornato.","upd.available":"È disponibile la versione %@.","upd.downloading":"Download e verifica…","upd.failed":"Aggiornamento non riuscito: %@","upd.busy":"Elaborazione in corso: potrai installare al termine.","upd.dev":"La versione di sviluppo non si aggiorna.","layout.studio":"Pulito","layout.workbench":"Banco","layout.cinema":"Cinema","theme.auto":"Auto","theme.light":"Sabbia","theme.dark":"Scuro","open.file":"Apri…","open.photos":"Foto","open.http":"Link HTTP","capture.top":"Cattura","capture.now":"Cattura immagine (⌘S)","sources.title":"Sorgenti","sources.finder":"Finder","sources.photos":"Foto","sources.http":"HTTP","drop.title":"Trascina un video qui","drop.sub":"MP4, MOV, HEVC, ProRes (4K / 8K)","play":"Riproduci","pause":"Pausa","range.hint":"Intervallo Batch / GIF","captures.recent":"Catture recenti","captures.count":"%d catture","captures.reveal":"Mostra nel Finder","tab.capture":"Cattura","tab.batch":"Batch","tab.gif":"GIF / MP4","tab.exif":"EXIF","format.title":"Formato immagine","quality":"Qualità","native.res":"Risoluzione nativa","copy.clipboard":"Copia negli appunti","uhd.title":"Miglioramento Ultra HD","uhd.enable":"Modello Foto Ultra HD","uhd.engine":"Motore IA","uhd.split":"Prima / Dopo","uhd.1x":"1× Nitido","uhd.2x":"2× UHD","uhd.4x":"4× Studio","uhd.badge.raw":"ORIGINALE · ULTRA HD IA","transform.title":"Ruota e rifletti","transform.reset":"Ripristina","batch.title":"Estrazione batch","batch.interval":"Intervallo (sec)","batch.estimate":"Immagini stimate","batch.background":"In background","batch.run":"Estrai batch","batch.cancel":"Annulla","batch.folder":"Scegli cartella…","anim.title":"GIF animata o MP4","anim.gif":"GIF animata","anim.mp4":"MP4 Loop","anim.loop":"Ciclo continuo","anim.generate":"Genera","meta.title":"Metadati EXIF / GPS","meta.exif":"Data EXIF + offset","meta.gps":"Coordinate GPS","meta.date":"Data EXIF","meta.lat":"Latitudine","meta.lon":"Longitudine","meta.iptc":"IPTC Creato","meta.none":"Non disponibile","http.title":"Apri video HTTP","http.placeholder":"https://esempio.com/video.mp4","http.open":"Carica","cancel":"Annulla","photos.title":"Libreria Foto","photos.denied":"Accesso a Foto negato. Abilitalo in Impostazioni di Sistema.","photos.loading":"Caricamento video…","photos.empty":"Nessun video trovato in Foto","photos.open":"Apri video","toast.captured":"Immagine salvata: %@","toast.copied":"Immagine copiata negli appunti","toast.batch.done":"Batch estratto: %d immagini","toast.anim.done":"Animazione esportata: %@","toast.error":"Errore: %@"},"es":{"upd.title":"Actualizaciones","upd.auto":"Instalar las actualizaciones automáticamente","upd.auto.hint":"La instalación espera a que no haya ningún proceso en curso ni vídeos abiertos.","upd.check":"Buscar una actualización","upd.install":"Instalar la versión %@","upd.version":"Versión instalada: %@","upd.checking":"Buscando…","upd.uptodate":"mSNAP %@ está al día.","upd.available":"La versión %@ está disponible.","upd.downloading":"Descargando y verificando…","upd.failed":"No se pudo actualizar: %@","upd.busy":"Hay un proceso en curso: podrás instalar cuando termine.","upd.dev":"La versión de desarrollo no se actualiza.","layout.studio":"Limpio","layout.workbench":"Mesa","layout.cinema":"Cine","theme.auto":"Auto","theme.light":"Arena","theme.dark":"Oscuro","open.file":"Abrir…","open.photos":"Fotos","open.http":"Enlace HTTP","capture.top":"Capturar","capture.now":"Capturar imagen (⌘S)","sources.title":"Fuentes","sources.finder":"Finder","sources.photos":"Fotos","sources.http":"HTTP","drop.title":"Arrastra un vídeo aquí","drop.sub":"MP4, MOV, HEVC, ProRes (4K / 8K)","play":"Reproducir","pause":"Pausa","range.hint":"Rango Lote / GIF","captures.recent":"Capturas recientes","captures.count":"%d capturas","captures.reveal":"Mostrar en Finder","tab.capture":"Captura","tab.batch":"Lote","tab.gif":"GIF / MP4","tab.exif":"EXIF","format.title":"Formato","quality":"Calidad","native.res":"Resolución nativa","copy.clipboard":"Copiar portapapeles","uhd.title":"Mejora Ultra HD","uhd.enable":"Modelo Foto Ultra HD","uhd.engine":"Motor IA","uhd.split":"Antes / Después","uhd.1x":"1× Nítido","uhd.2x":"2× UHD","uhd.4x":"4× Estudio","uhd.badge.raw":"VÍDEO BRUTO · ULTRA HD IA","transform.title":"Rotar y voltear","transform.reset":"Restablecer","batch.title":"Extracción por lotes","batch.interval":"Intervalo (seg)","batch.estimate":"Imágenes estimadas","batch.background":"En segundo plano","batch.run":"Extraer lote","batch.cancel":"Cancelar","batch.folder":"Elegir carpeta…","anim.title":"GIF animado o MP4","anim.gif":"GIF animado","anim.mp4":"MP4 Loop","anim.loop":"Bucle infinito","anim.generate":"Generar","meta.title":"Metadatos EXIF / GPS","meta.exif":"Fecha EXIF + offset","meta.gps":"Coordenadas GPS","meta.date":"Fecha EXIF","meta.lat":"Latitud","meta.lon":"Longitud","meta.iptc":"IPTC Creado","meta.none":"No disponible","http.title":"Abrir vídeo HTTP","http.placeholder":"https://ejemplo.com/video.mp4","http.open":"Cargar","cancel":"Cancelar","photos.title":"Fototeca de Fotos","photos.denied":"Acceso a Fotos denegado. Actívalo en Ajustes del Sistema.","photos.loading":"Cargando vídeos…","photos.empty":"No se encontraron vídeos en Fotos","photos.open":"Abrir vídeo","toast.captured":"Imagen guardada: %@","toast.copied":"Imagen copiada al portapapeles","toast.batch.done":"Lote extraído: %d imágenes","toast.anim.done":"Animación exportada: %@","toast.error":"Error: %@"}};
const LANGS = ['fr', 'en', 'it', 'es'];
const NAMES = { fr: 'Français', en: 'English', it: 'Italiano', es: 'Español' };

export function open(app) {
  css(CSS);
  return wm.open({ id: 'app:' + ID, appId: app.id, title: 'mSNAP', w: 1180, h: 740, cls: 'msn-win', build: w => build(w) });
}

const pad = (n, l = 2) => String(n).padStart(l, '0');
const tc = s => `${pad(Math.floor(s / 60))}:${pad(Math.floor(s % 60))}.${pad(Math.floor((s % 1) * 1000), 3)}`;
const short = s => `${pad(Math.floor(s / 60))}:${pad(Math.floor(s % 60))}`;
const zoom = s => 1 + 0.0006 * s * FPS;

function build(w) {
  const S = { lang: LANGS.includes(lang()) ? lang() : 'en', theme: 'dark', layout: 'studio', drawer: true, grid: false, tab: 'capture',
    t: 0, in: 0, out: DUR, playing: false, fmt: 'PNG', q: 95, native: true, clip: false, uhd: true, scale: 2, split: false, ratio: 0.55,
    rot: 0, fh: 1, fv: 1, interval: 1, bg: true, prog: 0, job: null, kind: 'gif', fps: 15, loop: true, exif: true, gps: true,
    src: 'finder', shots: [], sheet: null, menu: null };
  const root = h('div', { class: 'msn', tabindex: '0' });
  const t = (k, ...a) => a.reduce((s, v) => s.replace(/%[@d]/, v), STR[S.lang][k] || k);
  const act = fn => () => { fn(); sfx.tick(); draw(); };
  const btn = (kids, fn, cls = '', attrs = {}) => h('button', { type: 'button', class: 'msn-btn ' + cls, onclick: act(fn), ...attrs }, ...[].concat(kids));
  const ico = n => h('i', { class: 'msn-i ' + n, 'aria-hidden': 'true' });
  const seg = (opts, cur, set, cls = '') => h('div', { class: 'msn-seg ' + cls }, ...opts.map(([v, l]) => h('button', { type: 'button', class: cur === v ? 'on' : '', onclick: act(() => set(v)) }, l)));
  const sw = (label, on, fn) => h('button', { type: 'button', class: 'msn-sw' + (on ? ' on' : ''), role: 'switch', 'aria-checked': String(on), onclick: act(fn) }, h('span', {}, label), h('i'));
  const kv = (k, v) => h('div', { class: 'msn-kv' }, h('span', {}, k), h('b', {}, v));
  const card = (title, kids, cls = '') => h('section', { class: 'msn-card ' + cls }, h('h4', {}, title), ...kids);
  const big = (label, fn, cls = 'pri', disabled = false) => h('div', { class: 'msn-center' }, btn(label, fn, 'big ' + cls, disabled ? { disabled: '' } : {}));
  const out = () => (S.uhd ? S.scale : 1);
  const size = () => { const turned = S.rot % 180 !== 0; const W = turned ? 1080 : 1920, H = turned ? 1920 : 1080; return [W, H]; };

  let toastTimer = null, playTimer = null, jobTimer = null;
  const toast = msg => { root.querySelector('.msn-toast')?.remove(); const el = h('div', { class: 'msn-toast', role: 'status' }, ico('ok'), msg); root.append(el); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.remove(), 2600); };

  function stop() { clearInterval(playTimer); S.playing = false; }
  function play() {
    if (S.playing) return stop();
    if (S.t >= DUR - 0.05) S.t = 0;
    S.playing = true;
    playTimer = setInterval(() => { if (w.dead) return clearInterval(playTimer); S.t = Math.min(DUR, S.t + 0.08); if (S.t >= DUR) { stop(); draw(); } else tick(); }, 80);
  }
  const seek = s => { stop(); S.t = Math.max(0, Math.min(DUR, s)); };
  const markIn = () => (S.in = Math.min(S.t, Math.max(0, S.out - 0.1)));
  const markOut = () => (S.out = Math.max(S.t, Math.min(DUR, S.in + 0.1)));
  const estimate = () => Math.max(1, Math.round((S.out - S.in) / Math.max(0.05, S.interval)) + 1);
  const addShot = (at, name) => S.shots.unshift({ at, name });
  function capture() {
    const name = `dolomites_${Math.round(S.t * FPS)}.${S.fmt === 'JPEG' ? 'jpg' : S.fmt === 'HEIF' ? 'heic' : S.fmt.toLowerCase()}`;
    addShot(S.t, name); sfx.tick();
    toast(t('toast.captured', name));
  }
  function run(kind, done) {
    stop(); clearInterval(jobTimer); S.job = kind; S.prog = 0;
    jobTimer = setInterval(() => {
      if (w.dead) return clearInterval(jobTimer);
      S.prog = Math.min(1, S.prog + 0.07);
      const bar = root.querySelector('.msn-prog i'); if (bar) bar.style.width = S.prog * 100 + '%';
      if (S.prog >= 1) { clearInterval(jobTimer); S.job = null; done(); draw(); }
    }, 110);
  }
  const batch = () => run('batch', () => { const n = estimate(); for (let i = 0; i < Math.min(n, 12); i++) addShot(Math.min(S.out, S.in + i * S.interval), `dolomites_${pad(i + 1, 4)}.png`); toast(t('toast.batch.done', n)); });
  const animate = () => run('anim', () => toast(t('toast.anim.done', 'dolomites_clip.' + S.kind)));

  /* Barre supérieure */
  const menuBtn = (id, label, opts, cur, set) => h('div', { class: 'msn-menu' }, btn(label, () => (S.menu = S.menu === id ? null : id)),
    S.menu === id ? h('div', { class: 'msn-pop' }, ...opts.map(([v, l]) => h('button', { type: 'button', onclick: act(() => { set(v); S.menu = null; }) }, h('span', {}, l), v === cur ? '✓' : ''))) : null);
  function top() {
    return h('header', { class: 'msn-top' },
      h('span', { class: 'msn-name', html: brand('mSNAP', 'var(--ac)') }), h('span', { class: 'msn-badge' }, 'H.264 · 25 fps'),
      S.rot || S.fh < 0 || S.fv < 0 ? h('span', { class: 'msn-badge acc' }, S.rot + '°') : null,
      btn([ico('folder'), h('span', {}, t('open.file'))], () => (S.sheet = 'finder')),
      btn([ico('photo'), h('span', {}, t('open.photos'))], () => (S.sheet = 'photos')),
      btn([ico('globe'), h('span', {}, t('open.http'))], () => (S.sheet = 'http')),
      h('span', { class: 'msn-grow' }),
      seg(['studio', 'workbench', 'cinema'].map(v => [v, t('layout.' + v)]), S.layout, v => { S.layout = v; S.drawer = true; }, 'layouts'),
      menuBtn('theme', t('theme.' + S.theme) + ' ⌄', ['auto', 'light', 'dark'].map(v => [v, t('theme.' + v)]), S.theme, v => (S.theme = v)),
      menuBtn('lang', S.lang.toUpperCase() + ' ⌄', LANGS.map(v => [v, NAMES[v]]), S.lang, v => (S.lang = v)),
      btn('#', () => (S.grid = !S.grid), 'ico' + (S.grid ? ' pri' : ''), { 'aria-label': 'Grid', 'aria-pressed': String(S.grid) }),
      S.layout === 'cinema' ? btn(ico('side'), () => (S.drawer = !S.drawer), 'ico' + (S.drawer ? ' pri' : ''), { 'aria-label': 'Inspector' }) : null,
      btn([ico('cam'), h('span', {}, t('capture.now').replace(' (⌘S)', ''))], capture, 'snap'));
  }
  /* Scène : l'image, la comparaison Avant / Après et la grille des tiers. */
  function frame(url, cls) { return h('div', { class: 'msn-frame ' + cls }, h('img', { src: url, alt: '', draggable: 'false' })); }
  function stage() {
    const [W, H] = size();
    const pic = h('div', { class: 'msn-pic' }, frame(S.split && S.uhd ? RAW : IMG, 'base'),
      S.split && S.uhd && !S.playing ? frame(IMG, 'after') : null,
      S.grid ? h('div', { class: 'msn-grid' }) : null);
    const el = h('div', { class: 'msn-stage' }, pic, h('span', { class: 'msn-tag tl' }, 'dolomites.mp4'),
      h('span', { class: 'msn-tag tr acc' }, `${W}×${H} → ${W * out()}×${H * out()}`), h('span', { class: 'msn-tag bl mono', 'data-tc': '' }));
    if (S.split && S.uhd && !S.playing) {
      const line = h('div', { class: 'msn-split' }, h('span', {}, `${t('uhd.badge.raw')} (${S.scale}×)`), h('button', { type: 'button', 'aria-label': t('uhd.split') }, '↔'));
      const move = e => { const r = pic.getBoundingClientRect(); S.ratio = Math.max(0.03, Math.min(0.97, (e.clientX - r.left) / r.width)); tick(); };
      line.addEventListener('pointerdown', e => { line.setPointerCapture(e.pointerId); line.onpointermove = move; line.onpointerup = () => (line.onpointermove = null); });
      line.querySelector('button').addEventListener('keydown', e => { if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return; e.preventDefault(); e.stopPropagation(); S.ratio = Math.max(0.03, Math.min(0.97, S.ratio + (e.key === 'ArrowLeft' ? -0.03 : 0.03))); tick(); });
      pic.append(line);
    }
    return el;
  }
  function transport() {
    const strip = h('div', { class: 'msn-strip' }, ...Array.from({ length: 16 }, (_, i) => h('i', { style: { backgroundImage: `url(${RAW})`, backgroundSize: `${100 * zoom(i * DUR / 16)}% auto` } })), h('b', { class: 'msn-head' }));
    const range = h('div', { class: 'msn-range' }, h('i'), h('b'));
    const drag = el => { const go = e => { const r = el.getBoundingClientRect(); S.t = Math.max(0, Math.min(DUR, ((e.clientX - r.left) / r.width) * DUR)); tick(); };
      el.addEventListener('pointerdown', e => { stop(); el.setPointerCapture(e.pointerId); go(e); el.onpointermove = go; el.onpointerup = () => { el.onpointermove = null; draw(); }; }); };
    drag(strip); drag(range);
    return h('div', { class: 'msn-transport' },
      h('div', { class: 'msn-controls' }, h('div', { class: 'msn-time mono' }, h('b', { 'data-now': '' }), h('small', {}, ' / ' + short(DUR))),
        h('div', { class: 'msn-keys' }, btn('-1s', () => seek(S.t - 1)), btn('◀ -1f', () => seek(S.t - 1 / FPS)), btn(S.playing ? '❚❚ ' + t('pause') : '▶ ' + t('play'), play, 'pri'), btn('+1f ▶', () => seek(S.t + 1 / FPS)), btn('+1s', () => seek(S.t + 1))),
        h('div', { class: 'msn-keys end' }, btn('[ In', markIn), btn('Out ]', markOut))),
      strip, range,
      h('div', { class: 'msn-io mono' }, h('span', {}, 'In: ' + tc(S.in)), h('span', {}, t('range.hint')), h('span', {}, 'Out: ' + tc(S.out))));
  }
  const slider = (value, min, max, step, set, label) => h('input', { type: 'range', min, max, step, value, 'aria-label': label, oninput: e => { set(Number(e.target.value)); const b = e.target.previousElementSibling?.querySelector('b'); if (b) b.textContent = label === 'FPS' ? e.target.value + ' fps' : e.target.value + ' %'; } });
  function inspector() {
    const tabs = seg(['capture', 'batch', 'gif', 'exif'].map(v => [v, t('tab.' + v)]), S.tab, v => (S.tab = v), 'tabs');
    let body;
    if (S.tab === 'capture') body = [
      card(t('format.title'), [seg(['PNG', 'JPEG', 'HEIF', 'TIFF'].map(v => [v, v]), S.fmt, v => (S.fmt = v), 'fill'), kv(t('quality'), S.q + ' %'), slider(S.q, 50, 100, 5, v => (S.q = v), t('quality')),
        sw(t('native.res'), S.native, () => (S.native = !S.native)), sw(t('copy.clipboard'), S.clip, () => (S.clip = !S.clip))]),
      card(t('uhd.title'), [sw(t('uhd.enable'), S.uhd, () => (S.uhd = !S.uhd)), seg([[1, t('uhd.1x')], [2, t('uhd.2x')], [4, t('uhd.4x')]], S.scale, v => (S.scale = v), 'fill uhd'),
        kv(t('uhd.engine'), S.scale === 4 ? 'Nomos Photo 4× · ANE' : 'Nomos SPAN 2× · ANE'), sw(t('uhd.split'), S.split, () => { stop(); S.split = !S.split; })], 'uhd'),
      card(t('transform.title'), [h('div', { class: 'msn-four' }, btn('↺ -90°', () => (S.rot = (S.rot + 270) % 360)), btn('↻ +90°', () => (S.rot = (S.rot + 90) % 360)), btn('⇋ H', () => (S.fh *= -1), S.fh < 0 ? 'pri' : ''), btn('⇅ V', () => (S.fv *= -1), S.fv < 0 ? 'pri' : '')),
        S.rot || S.fh < 0 || S.fv < 0 ? btn(t('transform.reset'), () => { S.rot = 0; S.fh = S.fv = 1; }) : null]),
      big([ico('cam'), h('span', {}, t('capture.now'))], capture, 'snap')];
    else if (S.tab === 'batch') body = [
      card(t('batch.title'), [h('label', { class: 'msn-kv' }, h('span', {}, t('batch.interval')), h('input', { type: 'number', min: '0.1', max: '12', step: '0.1', value: S.interval, onchange: e => { S.interval = Math.max(0.1, Number(e.target.value) || 1); draw(); } })),
        kv(t('batch.estimate'), String(estimate())), sw(t('batch.background'), S.bg, () => (S.bg = !S.bg)), h('div', { class: 'msn-prog' }, h('i', { style: { width: (S.job === 'batch' ? S.prog * 100 : 0) + '%' } }))]),
      S.job === 'batch' ? big(t('batch.cancel'), () => { clearInterval(jobTimer); S.job = null; }, '') : big(t('batch.run'), batch)];
    else if (S.tab === 'gif') body = [
      card(t('anim.title'), [seg([['gif', t('anim.gif')], ['mp4', t('anim.mp4')]], S.kind, v => (S.kind = v), 'fill'), kv('FPS', S.fps + ' fps'), slider(S.fps, 5, 30, 1, v => (S.fps = v), 'FPS'),
        S.kind === 'gif' ? sw(t('anim.loop'), S.loop, () => (S.loop = !S.loop)) : null, S.job === 'anim' ? h('div', { class: 'msn-prog' }, h('i', { style: { width: S.prog * 100 + '%' } })) : null]),
      big(t('anim.generate'), animate, 'pri', S.job === 'anim')];
    else {
      const at = '2026-08-14';
      body = [card(t('meta.title'), [sw(t('meta.exif'), S.exif, () => (S.exif = !S.exif)), sw(t('meta.gps'), S.gps, () => (S.gps = !S.gps)),
        kv(t('meta.date'), '2026:08:14 18:42:' + pad(Math.floor(S.t))), kv(t('meta.lat'), '46° 32′ 49.2″ N'), kv(t('meta.lon'), '11° 50′ 14.6″ E'), kv(t('meta.iptc'), at)])];
    }
    return h('aside', { class: 'msn-side' }, tabs, h('div', { class: 'msn-scroll' }, ...body));
  }
  function sources() {
    const mine = S.src === 'finder';
    return h('aside', { class: 'msn-sources' }, h('div', { class: 'msn-kv' }, h('h4', {}, t('sources.title')), h('span', { class: 'msn-badge' }, mine ? '1' : '0')),
      seg(['finder', 'photos', 'http'].map(v => [v, t('sources.' + v)]), S.src, v => (S.src = v), 'fill'),
      mine ? h('div', { class: 'msn-source' }, h('b', {}, 'dolomites.mp4'), h('small', {}, '1920×1080 · 25 fps · ' + short(DUR))) : null,
      S.shots.length ? h('h4', {}, `${t('captures.recent')} · ${t('captures.count', S.shots.length)}`) : null,
      h('div', { class: 'msn-shots' }, ...S.shots.slice(0, 6).map(s => h('button', { type: 'button', title: s.name, onclick: act(() => seek(s.at)) }, h('img', { src: RAW, alt: '' }), h('small', {}, tc(s.at))))),
      h('button', { type: 'button', class: 'msn-drop', onclick: act(() => (S.sheet = S.src)) }, h('b', {}, t('drop.title')), h('small', {}, t('drop.sub'))));
  }
  function sheet() {
    const close = () => (S.sheet = null);
    const k = S.sheet;
    const body = k === 'http' ? [h('h3', {}, t('http.title')), h('input', { type: 'url', placeholder: t('http.placeholder'), 'aria-label': t('http.title') })]
      : k === 'photos' ? [h('h3', {}, t('photos.title')), h('button', { type: 'button', class: 'msn-source', onclick: act(close) }, h('b', {}, 'dolomites.mp4'), h('small', {}, '1920×1080 · ' + short(DUR)))]
        : [h('h3', {}, t('open.file')), h('button', { type: 'button', class: 'msn-source', onclick: act(close) }, h('b', {}, 'dolomites.mp4'), h('small', {}, '1920×1080 · 25 fps'))];
    return h('div', { class: 'msn-veil' }, h('div', { class: 'msn-sheet', role: 'dialog', 'aria-modal': 'true' }, ...body, h('div', { class: 'msn-row' }, btn(t('cancel'), close), btn(k === 'http' ? t('http.open') : t('photos.open'), close, 'pri'))));
  }
  /* Mise à jour légère pendant la lecture et le glissement : pas de reconstruction de l'écran. */
  function tick() {
    const q = s => root.querySelector(s);
    if (q('[data-now]')) q('[data-now]').textContent = tc(S.t);
    if (q('[data-tc]')) q('[data-tc]').textContent = `${tc(S.t)} · #${pad(Math.round(S.t * FPS), 4)}`;
    const p = (S.t / DUR) * 100;
    if (q('.msn-head')) q('.msn-head').style.left = p + '%';
    if (q('.msn-range b')) q('.msn-range b').style.left = p + '%';
    const r = q('.msn-range i'); if (r) { r.style.left = (S.in / DUR) * 100 + '%'; r.style.width = ((S.out - S.in) / DUR) * 100 + '%'; }
    const fit = S.rot % 180 ? 0.5625 : 1;
    root.querySelectorAll('.msn-frame img').forEach(i => (i.style.transform = `rotate(${S.rot}deg) scale(${zoom(S.t) * fit * S.fh},${zoom(S.t) * fit * S.fv})`));
    const a = q('.msn-frame.after'); if (a) a.style.clipPath = `inset(0 0 0 ${S.ratio * 100}%)`;
    const l = q('.msn-split'); if (l) l.style.left = S.ratio * 100 + '%';
  }
  function draw() {
    if (w.dead) return;
    const had = root.contains(document.activeElement);
    const keep = root.querySelector('.msn-scroll')?.scrollTop || 0;
    root.dataset.theme = S.theme;
    const kept = root.querySelector('.msn-toast');
    root.replaceChildren(...[top(), h('div', { class: 'msn-body' }, S.layout === 'workbench' ? sources() : null, h('main', {}, stage(), transport()),
      S.layout !== 'cinema' || S.drawer ? inspector() : null), S.sheet ? sheet() : null, kept].filter(Boolean));
    const sc = root.querySelector('.msn-scroll'); if (sc) sc.scrollTop = keep;
    tick();
    // Le bouton cliqué vient d'être remplacé : le focus reste dans la démo pour les raccourcis.
    if (had && !root.contains(document.activeElement)) root.focus({ preventScroll: true });
  }
  root.addEventListener('keydown', e => {
    if (e.target.matches('input')) return;
    const k = e.key.toLowerCase();
    if (e.key === 'Escape') { if (!S.sheet && !S.menu) return; S.sheet = S.menu = null; }
    else if (e.metaKey && k === 's') capture();
    else if (e.metaKey || e.ctrlKey || e.altKey) return;
    else if (e.key === ' ') play();
    else if (e.key === 'ArrowLeft') seek(S.t - 1 / FPS);
    else if (e.key === 'ArrowRight') seek(S.t + 1 / FPS);
    else if (k === 'i') markIn();
    else if (k === 'o') markOut();
    else return;
    e.preventDefault(); e.stopPropagation(); draw();
  });
  draw();
  return root;
}
