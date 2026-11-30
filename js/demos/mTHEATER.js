/* Réplique interactive de mTHEATER : calendrier des sorties, affiches, fiche, bandes-annonces et liste « À surveiller ».
   Films, séries et personnes entièrement fictifs ; tout est en mémoire, aucun portail n'est interrogé, rien n'est envoyé. */
import { h, css, wm, sfx, brand } from './kit.js';
import { lang } from '../i18n.js';

const CSS = 'css/demos/mTHEATER.css', ID = 'mTHEATER';
const LANGS = ['fr', 'en', 'it', 'es'];
const L = (fr, en, it, es) => ({ fr, en, it, es });
const UI = {
  search: L('Rechercher un film, une série…', 'Search for a movie, a series…', 'Cerca film, serie TV…', 'Buscar película, serie…'),
  all: L('Tous', 'All', 'Tutti', 'Todos'), movies: L('Films', 'Movies', 'Film', 'Películas'), series: L('Séries', 'Series', 'Serie TV', 'Series'),
  cal: L('Calendrier', 'Calendar', 'Calendario', 'Calendario'), grid: L('Grille', 'Grid', 'Griglia', 'Cuadrícula'),
  nMovies: L('Calendrier Films', 'Movies Calendar', 'Calendario Film', 'Calendario Cine'), nSeries: L('Calendrier Séries', 'Series Calendar', 'Calendario Serie', 'Calendario Series'),
  nWatch: L('À surveiller', 'Watchlist', 'Da seguire', 'Seguimiento'), nPeople: L('Personnes', 'People', 'Persone', 'Personas'),
  nPortals: L('Portails & Règles', 'Portals & Rules', 'Portali & Regole', 'Portales y Reglas'), nSettings: L('Réglages', 'Settings', 'Impostazioni', 'Ajustes'),
  week: L('Cette semaine · Prochaines sorties', 'This Week · Upcoming', 'Questa settimana · In uscita', 'Esta semana · Próximos estrenos'),
  synopsis: L('Synopsis', 'Synopsis', 'Trama', 'Sinopsis'), trailers: L('Bandes-annonces', 'Trailers', 'Trailer', 'Tráileres'),
  cast: L('Distribution & Équipe', 'Cast & Crew', 'Cast e troupe', 'Reparto y equipo'), play: L('Lire la bande-annonce', 'Play trailer', 'Guarda il trailer', 'Ver tráiler'),
  watch: L('À surveiller', 'Add to watchlist', 'Da seguire', 'Seguir'), watching: L('Suivi', 'Watching', 'Seguito', 'En seguimiento'),
  trailer: L('Bande-annonce', 'Trailer', 'Trailer', 'Tráiler'),
  close: L('Fermer', 'Close', 'Chiudi', 'Cerrar'), back: L('Retour à la fiche', 'Back to details', 'Torna alla scheda', 'Volver a la ficha'),
  empty: L('Aucun résultat.', 'No results.', 'Nessun risultato.', 'Sin resultados.'),
  emptyWatch: L('Votre liste est vide. Ouvrez une affiche puis « À surveiller ».', 'Your watchlist is empty. Open a poster, then “Add to watchlist”.', 'La lista è vuota. Apri una locandina, poi « Da seguire ».', 'La lista está vacía. Abre un cartel y pulsa « Seguir ».'),
  fake: L('Bande-annonce de démonstration', 'Demo trailer', 'Trailer dimostrativo', 'Tráiler de demostración'),
  rule: L('Les affiches et les bandes-annonces viennent des portails de la langue choisie. Seuls les synopsis absents sont traduits depuis l’anglais.', 'Posters and trailers come from the portals of the chosen language. Only missing synopses are translated from English.', 'Locandine e trailer provengono dai portali della lingua scelta. Solo le trame mancanti vengono tradotte dall’inglese.', 'Los carteles y tráileres proceden de los portales del idioma elegido. Solo se traducen del inglés las sinopsis que faltan.'),
  look: L('Apparence', 'Appearance', 'Aspetto', 'Aspecto'), light: L('Clair Sable', 'Sand Light', 'Chiaro Sabbia', 'Claro Arena'), dark: L('Sombre', 'Dark', 'Scuro', 'Oscuro'),
  clang: L('Langue des contenus', 'Content language', 'Lingua dei contenuti', 'Idioma del contenido'),
  upd: L('Mises à jour', 'Updates', 'Aggiornamenti', 'Actualizaciones'), auto: L('Installer automatiquement les mises à jour', 'Install updates automatically', 'Installa automaticamente gli aggiornamenti', 'Instalar las actualizaciones automáticamente'),
  check: L('Rechercher une mise à jour', 'Check for updates', 'Cerca aggiornamenti', 'Buscar actualizaciones'), checking: L('Recherche en cours…', 'Checking…', 'Ricerca in corso…', 'Buscando…'),
  uptodate: L('mTHEATER est à jour.', 'mTHEATER is up to date.', 'mTHEATER è aggiornato.', 'mTHEATER está actualizado.'),
  films: L('Films', 'Movies', 'Film', 'Cine'), serie: L('Séries', 'Series', 'Serie', 'Series')
};
const PORTALS = { fr: ['AlloCiné', 'TMDb fr-FR'], en: ['Rotten Tomatoes', 'TVMaze'], it: ['MYmovies', 'ComingSoon.it'], es: ['SensaCine', 'TMDb es-ES'] };
const DATES = { fr: ['2 déc.', '9 déc.', '16 déc.'], en: ['Dec 2', 'Dec 9', 'Dec 16'], it: ['2 dic', '9 dic', '16 dic'], es: ['2 dic', '9 dic', '16 dic'] };
const syn = (a, b, c, d) => L(a, b, c, d);
/* id, genre, titre, accroche, deux couleurs, motif, date, nombre de bandes-annonces */
const ITEMS = [
  ['phare', 0, L('Le Phare des marées', 'The Tide Lighthouse', 'Il faro delle maree', 'El faro de las mareas'), syn('Une gardienne de phare découvre que la marée remonte le temps d’une heure chaque nuit.', 'A lighthouse keeper finds that every night the tide turns time back by one hour.', 'Una guardiana del faro scopre che ogni notte la marea riporta indietro il tempo di un’ora.', 'Una farera descubre que cada noche la marea retrasa el tiempo una hora.'), '#1f4e5f', '#f2b45a', 'sun', 0, 2],
  ['orbite', 0, L('Orbite basse', 'Low Orbit', 'Orbita bassa', 'Órbita baja'), syn('Trois mécaniciens de l’espace doivent réparer une station avant qu’elle ne retombe.', 'Three space mechanics must repair a station before it falls back to Earth.', 'Tre meccanici spaziali devono riparare una stazione prima che precipiti.', 'Tres mecánicos espaciales deben reparar una estación antes de que caiga.'), '#17202e', '#7aa2ff', 'ring', 0, 3],
  ['verger', 0, L('Le Dernier Verger', 'The Last Orchard', 'L’ultimo frutteto', 'El último huerto'), syn('Deux sœurs se disputent un verger que leur village veut transformer en parking.', 'Two sisters fight over an orchard their village wants to turn into a car park.', 'Due sorelle si contendono un frutteto che il paese vuole trasformare in parcheggio.', 'Dos hermanas se disputan un huerto que el pueblo quiere convertir en aparcamiento.'), '#4d6b3c', '#e8d9a8', 'hill', 0, 1],
  ['minuit', 0, L('Minuit à la gare', 'Midnight Station', 'Mezzanotte in stazione', 'Medianoche en la estación'), syn('Un contrôleur retrouve la même valise abandonnée chaque soir sur le quai numéro quatre.', 'A conductor finds the same abandoned suitcase every evening on platform four.', 'Un controllore ritrova ogni sera la stessa valigia abbandonata al binario quattro.', 'Un revisor encuentra cada noche la misma maleta abandonada en el andén cuatro.'), '#2c1f33', '#d9677a', 'city', 0, 2],
  ['cartographe', 0, L('La Cartographe', 'The Mapmaker', 'La cartografa', 'La cartógrafa'), syn('Une jeune cartographe dessine une île qui n’existe pas encore.', 'A young mapmaker draws an island that does not exist yet.', 'Una giovane cartografa disegna un’isola che ancora non esiste.', 'Una joven cartógrafa dibuja una isla que aún no existe.'), '#8a5a2b', '#f3e3c2', 'ring', 1, 1],
  ['silence', 0, L('Silence au studio', 'Quiet on Set', 'Silenzio in studio', 'Silencio en el plató'), syn('Sur un tournage fauché, l’ingénieur du son refuse de couper.', 'On a broke film set, the sound engineer refuses to stop recording.', 'Su un set senza soldi, il fonico si rifiuta di fermare la registrazione.', 'En un rodaje sin dinero, el técnico de sonido se niega a cortar.'), '#9c5358', '#f7f1e3', 'sun', 1, 2],
  ['neige', 0, L('Neige de juillet', 'July Snow', 'Neve di luglio', 'Nieve de julio'), syn('Un été, il neige sur une seule rue de Marseille.', 'One summer, it snows on a single street of Marseille.', 'Un’estate nevica su una sola via di Marsiglia.', 'Un verano nieva en una sola calle de Marsella.'), '#3b5b78', '#eaf2f8', 'hill', 2, 1],
  ['horloger', 0, L('L’Horloger du port', 'The Harbour Clockmaker', 'L’orologiaio del porto', 'El relojero del puerto'), syn('Un vieil horloger accepte de réparer la montre d’un inconnu, qui retarde de trente ans.', 'An old clockmaker agrees to fix a stranger’s watch that runs thirty years slow.', 'Un vecchio orologiaio ripara l’orologio di uno sconosciuto, in ritardo di trent’anni.', 'Un viejo relojero arregla el reloj de un desconocido, que atrasa treinta años.'), '#3a2f24', '#c99a55', 'ring', 2, 2],
  ['ecluse', 1, L('L’Écluse', 'The Lock', 'La chiusa', 'La esclusa'), syn('Chaque péniche qui passe l’écluse apporte une affaire à la brigadière du canal.', 'Every barge through the lock brings the canal officer a new case.', 'Ogni chiatta che passa la chiusa porta un nuovo caso all’agente del canale.', 'Cada barcaza que cruza la esclusa trae un caso nuevo a la agente del canal.'), '#1f3b33', '#8fd0a8', 'city', 0, 1],
  ['relais', 1, L('Relais 19', 'Relay 19', 'Ripetitore 19', 'Repetidor 19'), syn('Une radio de montagne reçoit des appels d’un refuge fermé depuis vingt ans.', 'A mountain radio gets calls from a refuge closed for twenty years.', 'Una radio di montagna riceve chiamate da un rifugio chiuso da vent’anni.', 'Una radio de montaña recibe llamadas de un refugio cerrado hace veinte años.'), '#5a2e2a', '#f0a875', 'hill', 1, 2]
].map(([id, kind, title, text, c1, c2, art, date, nt]) => ({ id, kind, title, text, c1, c2, art, date, nt }));
const PEOPLE = [['Inès Varenne', 0], ['Marco Delsol', 1], ['Nora Kessel', 0], ['Théo Brancart', 1], ['Lucia Ferrante', 0], ['Pablo Sierra', 1]];
const ROLE = [L('Actrice', 'Actress', 'Attrice', 'Actriz'), L('Réalisation', 'Director', 'Regia', 'Dirección')];

export function open(app) {
  css(CSS);
  return wm.open({ id: 'app:' + ID, appId: app.id, title: 'mTHEATER', w: 1120, h: 700, cls: 'mth-win', build: w => build(w) });
}

function build(w) {
  const S = { lang: LANGS.includes(lang()) ? lang() : 'en', dark: false, view: 'movies', kind: 'movie', mode: 'grid', q: '', sel: null, drawer: false, video: null, watch: new Set(['orbite']), upd: 0, auto: true };
  const root = h('div', { class: 'mth', tabindex: '0' });
  const t = k => UI[k][S.lang];
  const title = x => x.title[S.lang];
  const date = x => DATES[S.lang][x.date];
  const click = fn => () => { fn(); sfx.tick(); draw(); };
  const btn = (label, fn, cls = '') => h('button', { type: 'button', class: 'mth-btn ' + cls, onclick: click(fn) }, label);
  const seg = (opts, cur, set) => h('div', { class: 'mth-seg' }, ...opts.map(([v, l]) => h('button', { type: 'button', class: cur === v ? 'on' : '', onclick: click(() => set(v)) }, l)));
  const tag = (txt, cls = '') => h('span', { class: 'mth-tag ' + cls }, txt);
  const poster = (x, big) => h('div', { class: 'mth-poster ' + x.art + (big ? ' big' : ''), style: { '--a': x.c1, '--b': x.c2 } }, h('i'), h('b', {}, title(x)), h('em', {}, S.lang.toUpperCase()));
  const list = () => ITEMS.filter(x => (S.view === 'watch' ? S.watch.has(x.id) : true) && (S.kind === 'all' || (S.kind === 'movie' ? !x.kind : x.kind)) && (!S.q || title(x).toLowerCase().includes(S.q.toLowerCase())));
  const openItem = x => { S.sel = x.id; S.drawer = true; };
  const item = () => ITEMS.find(x => x.id === S.sel);
  const nav = (v, kind) => { S.view = v; if (kind) S.kind = kind; S.drawer = false; };

  const input = h('input', { type: 'search', class: 'mth-search', oninput: e => { S.q = e.target.value; if (['people', 'portals', 'settings'].includes(S.view)) S.view = 'movies'; drawBody(); } });
  const left = h('div', { class: 'mth-tools' }), right = h('div', { class: 'mth-tools end' }), body = h('div', { class: 'mth-body' });
  const head = h('div', { class: 'mth-head' }, h('span', { class: 'mth-name', html: brand('mTHEATER', 'var(--ac)') }), input, left, right);

  function drawHead() {
    input.placeholder = t('search'); input.setAttribute('aria-label', t('search'));
    left.replaceChildren(seg([['all', t('all')], ['movie', t('movies')], ['series', t('series')]], S.kind, v => { S.kind = v; if (S.view !== 'watch') S.view = v === 'series' ? 'series' : 'movies'; }));
    right.replaceChildren(
      seg([['cal', t('cal')], ['grid', t('grid')]], S.mode, v => { S.mode = v; S.drawer = false; if (['people', 'portals', 'settings'].includes(S.view)) S.view = 'movies'; }),
      seg(LANGS.map(l => [l, l.toUpperCase()]), S.lang, v => (S.lang = v)),
      h('button', { type: 'button', class: 'mth-btn ico', 'aria-label': t(S.dark ? 'light' : 'dark'), onclick: click(() => (S.dark = !S.dark)) }, S.dark ? '☀' : '☾'));
  }
  function side() {
    const n = k => ITEMS.filter(x => x.kind === k).length;
    const rows = [['movies', t('nMovies'), n(0), 'movie'], ['series', t('nSeries'), n(1), 'series'], ['watch', t('nWatch'), S.watch.size, 'all'], ['people', t('nPeople')], ['portals', t('nPortals')], ['settings', t('nSettings')]];
    return h('nav', { class: 'mth-side' }, ...rows.map(([v, l, c, k]) => h('button', { type: 'button', class: S.view === v ? 'on' : '', onclick: click(() => nav(v, k)) }, h('span', {}, l), c === undefined ? null : h('small', {}, String(c)))),
      h('div', { class: 'mth-portals' }, h('b', {}, 'PORTAILS (' + S.lang.toUpperCase() + ')'), ...PORTALS[S.lang].map(p => h('span', {}, p))));
  }
  function sheet(x) {
    const on = S.watch.has(x.id);
    return h('div', { class: 'mth-sheet' },
      h('div', { class: 'mth-hero' }, poster(x, true), h('div', {}, h('h3', {}, title(x)), h('p', { class: 'mth-meta' }, date(x) + ' 2026 · ' + t(x.kind ? 'serie' : 'films')),
        h('div', { class: 'mth-row' }, btn('▶ ' + t('play'), () => (S.video = 0), 'acc'), btn(on ? '✓ ' + t('watching') : '+ ' + t('watch'), () => on ? S.watch.delete(x.id) : S.watch.add(x.id))))),
      h('h4', {}, t('synopsis')), h('p', {}, x.text[S.lang]),
      h('h4', {}, t('trailers')), h('div', { class: 'mth-row' }, ...Array.from({ length: x.nt }, (_, i) => btn('▶ ' + t('trailer') + ' ' + (i + 1), () => (S.video = i)))),
      h('h4', {}, t('cast')), h('div', { class: 'mth-cast' }, ...PEOPLE.slice(0, 4).map(([n, r]) => h('div', {}, h('i', {}, n[0]), h('span', {}, h('b', {}, n), h('small', {}, ROLE[r][S.lang]))))));
  }
  function content() {
    if (S.view === 'people') return h('div', { class: 'mth-page' }, h('h3', {}, t('nPeople')), h('div', { class: 'mth-cast wide' }, ...PEOPLE.map(([n, r]) => h('div', {}, h('i', {}, n[0]), h('span', {}, h('b', {}, n), h('small', {}, ROLE[r][S.lang]))))));
    if (S.view === 'portals') return h('div', { class: 'mth-page' }, h('h3', {}, t('nPortals')), h('div', { class: 'mth-card' }, ...PORTALS[S.lang].map(p => h('div', { class: 'mth-line' }, h('b', {}, p), tag('OK', 'ok')))), h('div', { class: 'mth-card' }, h('p', {}, t('rule'))));
    if (S.view === 'settings') return h('div', { class: 'mth-page' }, h('h3', {}, t('nSettings')),
      h('div', { class: 'mth-card' }, h('h4', {}, t('clang')), seg([['fr', 'Français'], ['en', 'English'], ['it', 'Italiano'], ['es', 'Español']], S.lang, v => (S.lang = v))),
      h('div', { class: 'mth-card' }, h('h4', {}, t('look')), seg([[false, t('light')], [true, t('dark')]], S.dark, v => (S.dark = v))),
      h('div', { class: 'mth-card' }, h('h4', {}, t('upd')), h('button', { type: 'button', class: 'mth-chk' + (S.auto ? ' on' : ''), 'aria-pressed': String(S.auto), onclick: click(() => (S.auto = !S.auto)) }, h('i'), t('auto')),
        btn(t('check'), () => { S.upd = 1; setTimeout(() => { if (!w.dead) { S.upd = 2; draw(); } }, 900); }), h('p', { class: 'mth-meta' }, S.upd === 1 ? t('checking') : S.upd === 2 ? t('uptodate') : 'Version 1.0.0')));
    const l = list();
    const bar = h('div', { class: 'mth-bar' }, h('b', {}, S.view === 'watch' ? t('nWatch') : t('week')), tag(S.lang.toUpperCase() + ' Strict', 'ok'), tag(String(l.length)), h('span', { class: 'mth-grow' }), ...PORTALS[S.lang].map(p => tag(p)));
    if (!l.length) return h('div', { class: 'mth-page' }, bar, h('p', { class: 'mth-empty' }, S.view === 'watch' && !S.watch.size ? t('emptyWatch') : t('empty')));
    if (S.mode === 'cal') {
      const cur = l.find(x => x.id === S.sel) || l[0]; S.sel = cur.id;
      return h('div', { class: 'mth-cal' }, h('div', { class: 'mth-list' }, ...l.map(x => h('button', { type: 'button', class: x.id === cur.id ? 'on' : '', onclick: click(() => (S.sel = x.id)) }, poster(x), h('span', {}, h('b', {}, title(x)), h('small', {}, date(x) + ' 2026'))))), sheet(cur));
    }
    return h('div', { class: 'mth-page flush' }, bar, h('div', { class: 'mth-grid' }, ...l.map(x => h('button', { type: 'button', class: 'mth-tile', onclick: click(() => openItem(x)) }, poster(x), h('b', {}, title(x)), h('span', {}, h('small', {}, date(x) + ' 2026'), tag('▶ ' + x.nt, 'acc')), h('span', {}, tag(PORTALS[S.lang][0]))))));
  }
  function drawBody() {
    const keep = body.querySelector('.mth-grid, .mth-list')?.scrollTop || 0;
    const kids = [side(), content()];
    if (S.drawer && S.mode === 'grid' && item()) kids.push(h('div', { class: 'mth-veil', onclick: click(() => (S.drawer = false)) }), h('aside', { class: 'mth-drawer' }, btn('✕ ' + t('close'), () => (S.drawer = false)), sheet(item())));
    body.replaceChildren(...kids);
    const sc = body.querySelector('.mth-grid, .mth-list'); if (sc) sc.scrollTop = keep;
  }
  function drawVideo() {
    root.querySelector('.mth-video')?.remove();
    if (S.video === null || !item()) return;
    const x = item();
    root.append(h('div', { class: 'mth-video' }, h('div', { class: 'mth-vbar' }, btn('‹ ' + t('back'), () => (S.video = null)), h('b', {}, title(x)), tag(S.lang.toUpperCase(), 'ok')),
      h('div', { class: 'mth-screen', style: { '--a': x.c1, '--b': x.c2 } }, h('i'), h('i'), h('i'), h('strong', {}, title(x)), h('small', {}, t('fake') + ' ' + (S.video + 1))), h('div', { class: 'mth-progress' }, h('i'))));
  }
  function draw() {
    if (w.dead) return;
    const had = root.contains(document.activeElement);
    root.classList.toggle('dark', S.dark); drawHead(); drawBody(); drawVideo();
    // Le bouton cliqué vient d'être remplacé : le focus reste dans la démo pour qu'Échap fonctionne.
    if (had && !root.contains(document.activeElement)) root.focus({ preventScroll: true });
  }
  root.addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (S.video !== null) S.video = null; else if (S.drawer) S.drawer = false; else return; e.preventDefault(); e.stopPropagation(); draw(); });

  root.append(head, body);
  draw();
  return root;
}
