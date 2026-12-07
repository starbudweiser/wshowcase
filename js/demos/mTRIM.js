/* Réplique interactive de mTRIM : retrait des silences, tics et prises ratées. Rushes, lecteur, transport, timeline (clic pour restaurer ou recouper),
   curseurs Seuil / Durée mini / Respiration, analyse de la parole, onglets Coupes / Texte / Multicam, export FCP / Resolve / Premiere / Vidéo,
   réglages (thème, taille du texte), raccourcis Espace / S / K / X / flèches / ⌘Z / ⌘/. Médias inventés : rien n'est lu, analysé ni exporté. */
import { css, h, T, win, toast, icon, sfx, clamp, dialog, sw, seed } from './tk.js';
import { wm } from './kit.js';

const DUR = 120;
const tm = (s, dec = true) => { s = Math.max(0, s); const m = String(Math.floor(s / 60)).padStart(2, '0'), r = s % 60; return m + ':' + (dec ? r.toFixed(1).padStart(4, '0').replace('.', T(',', '.')) : String(Math.floor(r)).padStart(2, '0')); };
const sec = v => v.toFixed(2).replace('.', T(',', '.')) + ' s';

/* niveau sonore inventé, une valeur par 50 ms : phrases à environ -20 dB, pauses sous -40 dB */
function makeDb(sd) {
  const r = seed(sd), a = [];
  while (a.length < DUR * 20) {
    const talk = 30 + Math.floor(r() * 80), gap = r() < .75 ? 7 + Math.floor(r() * 22) : 3;
    for (let i = 0; i < talk; i++) a.push(-27 + r() * 15 - (i % 9 === 0 ? 9 : 0));
    for (let i = 0; i < gap; i++) a.push(-48 + r() * 8);
  }
  return a.slice(0, DUR * 20);
}
const DB = makeDb(41);
const SPEECH = [
  [6.2, 6.7, 'filler', 'euh', 'um'], [17.4, 18.1, 'filler', 'du coup', 'you know'], [29.8, 34.6, 'repetition', 'Alors le projet a commencé…', 'So the project started…'],
  [44.0, 44.5, 'filler', 'hum', 'uh'], [58.3, 59.0, 'filler', 'en fait', 'I mean'], [71.5, 75.2, 'repetition', 'Ce que je voulais dire…', 'What I wanted to say…'],
  [86.9, 87.4, 'filler', 'euh', 'um'], [103.1, 103.8, 'filler', 'du coup', 'like']
];
const FILES = [
  { name: 'Interview_CamA.mp4', ext: 'MP4', size: '23,2', role: 'Cam A', offset: 0 },
  { name: 'Interview_CamB.mp4', ext: 'MP4', size: '21,7', role: 'Cam B', offset: -0.65 },
  { name: 'Interview_Micro.wav', ext: 'WAV', size: '11,5', role: 'Audio', offset: 0 }
];

export function open(app) {
  css('css/demos/mTRIM.css');
  return win(app, 1180, 720, w => {
    const st = { f: 0, files: 1, t: 12, play: 0, skip: true, tab: 'cuts', thr: -38, min: .35, pad: .12, sil: true, fil: true, rep: true, speech: 'none', kept: new Set(), manual: [], undo: [], target: 'fcp', synced: false, light: false, scale: 1 };
    const root = h('div', { class: 'tk mtr', tabindex: '-1' });
    let raf = 0, last = 0;
    const file = () => FILES[st.f];

    /* ---------- coupes ---------- */
    function regions() {
      const out = [];
      if (st.sil) {
        let a = -1;
        for (let i = 0; i <= DB.length; i++) {
          if (i < DB.length && DB[i] < st.thr) { if (a < 0) a = i; continue; }
          if (a >= 0 && (i - a) / 20 >= st.min) { const x = a / 20 + st.pad, y = i / 20 - st.pad; if (y - x >= .06) out.push({ id: 's' + a, a: x, b: y, kind: 'silence', label: sec(y - x) }); }
          a = -1;
        }
      }
      if (st.speech === 'done') for (const [a, b, kind, fr, en] of SPEECH) if (kind === 'filler' ? st.fil : st.rep) out.push({ id: kind + a, a, b, kind, label: T(fr, en) });
      out.push(...st.manual);
      out.forEach(r => { r.off = st.kept.has(r.id); });
      return out.sort((x, y) => x.a - y.a);
    }
    function segments() {
      const m = [];
      for (const r of regions()) { if (r.off) continue; const l = m[m.length - 1]; if (l && r.a <= l[1]) l[1] = Math.max(l[1], r.b); else m.push([r.a, r.b]); }
      const s = []; let c = 0;
      for (const [a, b] of m) { if (a - c >= .05) s.push([c, a]); c = Math.max(c, b); }
      if (DUR - c >= .05) s.push([c, DUR]);
      return s;
    }
    const removed = () => DUR - segments().reduce((n, [a, b]) => n + b - a, 0);
    const at = () => regions().filter(r => !r.off && st.t >= r.a && st.t <= r.b);
    const push = () => { st.undo.push(JSON.stringify([[...st.kept], st.manual])); if (st.undo.length > 40) st.undo.shift(); };
    const toggle = r => { push(); st.kept.has(r.id) ? st.kept.delete(r.id) : st.kept.add(r.id); sfx.tick(); paint(); };
    const keep = () => { const hit = at(); if (!hit.length) return; push(); for (const r of hit) { if (r.kind === 'manual') st.manual = st.manual.filter(x => x.id !== r.id); else st.kept.add(r.id); } sfx.tick(); paint(); };
    const cut = () => { push(); st.manual.push({ id: 'm' + Date.now(), a: Math.max(0, st.t - .8), b: Math.min(DUR, st.t + .8), kind: 'manual', label: T('Coupe manuelle', 'Manual cut') }); sfx.tick(); paint(); };
    const undo = () => { const u = st.undo.pop(); if (!u) return; const [k, m] = JSON.parse(u); st.kept = new Set(k); st.manual = m; paint(); };
    const seek = t => { st.t = clamp(t, 0, DUR); paintPlayer(); };

    /* ---------- lecture ---------- */
    const stop = () => { st.play = 0; cancelAnimationFrame(raf); paintPlayer(); };
    function tick(now) {
      if (!st.play || !root.isConnected) return;
      st.t += (now - last) / 1000; last = now;
      if (st.skip) { const hit = at()[0]; if (hit) st.t = hit.b + .02; }
      if (st.t >= DUR) { st.t = DUR; return stop(); }
      paintPlayer(); raf = requestAnimationFrame(tick);
    }
    const play = () => { if (st.play) return stop(); if (st.t >= DUR - .1) st.t = 0; st.play = 1; last = performance.now(); paintPlayer(); raf = requestAnimationFrame(tick); };

    /* ---------- structure ---------- */
    const meta = h('div', { class: 'mtr-meta' }), gone = h('span', { class: 'mtr-tag ok' });
    const top = h('div', { class: 'mtr-top', 'data-drag': '' }, wm.lights(w), h('b', { class: 'mtr-brand', html: '<span>m</span>TRIM' }), meta, h('span', { class: 'tk-sp' }), gone,
      h('button', { class: 'mtr-b', onclick: shortcuts }, T('Raccourcis', 'Shortcuts'), h('kbd', {}, '⌘/')),
      h('button', { class: 'mtr-b', 'aria-label': T('Réglages', 'Settings'), onclick: settings }, '⚙'));
    const side = h('aside', { class: 'mtr-side' }), right = h('aside', { class: 'mtr-right' });

    const cv = h('canvas', { width: 640, height: 360 }), name = h('span', { class: 'mtr-pill nm' }), state = h('span', { class: 'mtr-pill st' }), code = h('span', { class: 'mtr-pill tc' }), frame = h('span', { class: 'mtr-pill fr' });
    const player = h('div', { class: 'mtr-pl', onclick: play }, cv, name, state, code, frame);
    const big = h('b'), playB = h('button', { class: 'mtr-b pri', 'aria-label': T('Lecture', 'Play'), onclick: play });
    const skipB = h('button', { class: 'mtr-chip', onclick: () => { st.skip = !st.skip; sfx.tick(); paint(); } }, T('Sauter les coupes', 'Skip cuts'));
    const jump = d => { const R = regions().filter(r => !r.off), r = d < 0 ? R.filter(x => x.a < st.t - .1).pop() : R.find(x => x.a > st.t + .1); seek(r ? r.a : d < 0 ? 0 : DUR); };
    const transport = h('div', { class: 'mtr-tr' }, h('div', { class: 'mtr-time' }, big, h('small', {}, ' / ' + tm(DUR, false))),
      h('button', { class: 'mtr-b', 'aria-label': T('Coupe précédente', 'Previous cut'), onclick: () => jump(-1) }, '⏮'), playB, h('button', { class: 'mtr-b', 'aria-label': T('Coupe suivante', 'Next cut'), onclick: () => jump(1) }, '⏭'),
      h('span', { class: 'tk-sp' }), skipB, h('button', { class: 'mtr-b', onclick: keep }, T('Garder', 'Keep'), h('kbd', {}, 'K')), h('button', { class: 'mtr-b', onclick: cut }, T('Couper', 'Cut'), h('kbd', {}, 'X')));
    const filters = h('div', { class: 'mtr-filters' }), strip = h('canvas', { class: 'mtr-wave', width: 1200, height: 140 }), head = h('i', { class: 'mtr-head' });
    const lane = h('div', { class: 'mtr-lane', onclick: e => { const b = lane.getBoundingClientRect(), t = (e.clientX - b.left) / b.width * DUR; const r = regions().find(x => t >= x.a && t <= x.b); seek(t); if (r && e.clientY - b.top > 24) toggle(r); } }, strip, head);
    const tl = h('div', { class: 'mtr-tl' }, filters, h('div', { class: 'mtr-ruler' }, ...['00:00', '00:30', '01:00', '01:30', '02:00'].map(x => h('span', {}, x))), lane,
      h('div', { class: 'mtr-keys' }, ...[[T('Espace', 'Space'), T('Lecture', 'Play')], ['S', T('Sauter', 'Skip')], ['K', T('Garder', 'Keep')], ['X', T('Couper', 'Cut')], ['←→', T('Image', 'Frame')], ['⌘Z', T('Annuler', 'Undo')]].map(([k, l]) => h('span', {}, h('kbd', {}, k), l))));
    root.append(top, h('div', { class: 'mtr-body' }, side, h('main', { class: 'mtr-c' }, player, transport, tl), right));

    /* ---------- dessin ---------- */
    function paintPlayer() {
      const c = cv.getContext('2d'), serre = st.f === 1, k = serre ? 1.5 : 1, bob = st.play && !at().length ? Math.sin(st.t * 13) * 3 : 0;
      c.fillStyle = '#141418'; c.fillRect(0, 0, 640, 360);
      c.fillStyle = '#23232a'; c.fillRect(40, 40, 150, 230); c.fillRect(450, 70, 150, 160);
      c.save(); c.translate(320, 200); c.scale(k, k);
      c.fillStyle = '#3d4a5c'; c.beginPath(); c.ellipse(0, 130, 125, 100, 0, Math.PI, 0); c.fill();
      c.fillStyle = '#c99a80'; c.beginPath(); c.ellipse(0, -30 + bob * .4, 52, 66, 0, 0, 7); c.fill();
      c.fillStyle = '#3a2d28'; c.beginPath(); c.ellipse(0, -66 + bob * .4, 60, 36, 0, Math.PI, 0); c.fill();
      c.fillStyle = '#5a342c'; c.beginPath(); c.ellipse(0, 4 + bob * .4, 15, 2 + Math.abs(bob) * 1.6, 0, 0, 7); c.fill();
      c.restore();
      const hit = at()[0], segs = segments(), i = segs.findIndex(([a, b]) => st.t >= a && st.t <= b);
      name.textContent = file().name;
      state.className = 'mtr-pill st ' + (hit ? hit.kind : 'speech');
      state.textContent = hit ? { silence: T('Silence coupé', 'Silence cut'), filler: T('Tic coupé', 'Filler cut'), repetition: T('Prise ratée coupée', 'Bad take cut'), manual: T('Coupe manuelle', 'Manual cut') }[hit.kind] : T('Parole · Segment ', 'Speech · Segment ') + (i + 1) + ' / ' + segs.length;
      code.textContent = big.textContent = tm(st.t); frame.textContent = T('Image ', 'Frame ') + Math.round(st.t * 29.97) + ' · ' + T('29,97 ips', '29.97 fps');
      playB.textContent = st.play ? '❚❚' : '▶';
      head.style.left = st.t / DUR * 100 + '%';
    }
    function paintWave() {
      const c = strip.getContext('2d'), R = regions(), col = { silence: '#ff948e', filler: '#ffd084', repetition: '#d6a8ff', manual: '#ff948e' };
      c.clearRect(0, 0, 1200, 140);
      for (const r of R) { const x = r.a / DUR * 1200, wd = Math.max(2, (r.b - r.a) / DUR * 1200); if (r.off) { c.strokeStyle = '#8ae3a8'; c.strokeRect(x + .5, .5, wd - 1, 139); } else { c.globalAlpha = .3; c.fillStyle = col[r.kind]; c.fillRect(x, 0, wd, 140); c.globalAlpha = 1; } }
      for (let x = 0; x < 1200; x += 4) {
        const i = Math.floor(x / 1200 * DB.length), t = i / 20, r = R.find(z => !z.off && t >= z.a && t <= z.b), v = clamp((Math.max(...DB.slice(i, i + 2)) + 50) / 40, .03, 1);
        c.fillStyle = r ? col[r.kind] : '#f6b08c'; c.fillRect(x, 70 - v * 62, 2.5, v * 124);
      }
    }
    function paintSide() {
      const pct = Math.round(removed() / DUR * 100);
      side.replaceChildren(h('div', { class: 'mtr-h' }, 'RUSHES · ' + st.files),
        ...FILES.slice(0, st.files).map((f, i) => h('button', { class: 'mtr-file' + (i === st.f ? ' on' : ''), onclick: () => { st.f = i; sfx.tick(); paint(); } }, h('i', {}, f.ext),
          h('div', {}, h('b', {}, f.name), h('small', {}, '02:00 · ' + f.size.replace(',', T(',', '.')) + T(' Mo', ' MB')), h('span', {}, h('em', { class: 'mtr-tag ok' }, '−' + pct + ' %'), st.files > 1 ? h('em', { class: 'mtr-tag' }, i === 2 ? T('Maître', 'Master') : f.role) : null)))),
        h('span', { class: 'tk-sp' }),
        h('button', { class: 'mtr-drop', onclick: () => { if (st.files < 3) { st.files = 3; st.synced = false; st.tab = 'multicam'; sfx.tick(); paint(); } else say(T('Démo : trois rushes suffisent.', 'Demo: three clips are enough.')); } },
          h('b', {}, T('Déposer des rushes', 'Drop clips')), h('small', {}, T('ou cliquer pour ajouter la 2e caméra et le micro', 'or click to add the 2nd camera and the mic'))));
    }
    const say = body => toast({ icon: icon(app.id), title: 'mTRIM', body });
    const card = (title, tag, on, flip, ...body) => h('section', { class: 'mtr-card' }, h('div', { class: 'row' }, h('b', {}, title), h('span', { class: 'tk-sp' }), tag, flip ? sw(on, flip) : null), ...body);
    const total = kind => { const L = regions().filter(r => r.kind === kind && !r.off); return h('em', { class: 'mtr-tag ' + kind }, '−' + tm(L.reduce((n, r) => n + r.b - r.a, 0), false) + ' · ' + L.length); };
    function slider(label, key, min, max, step, fmt) {
      const out = h('b', {}, fmt(st[key]));
      return h('label', { class: 'mtr-sl' }, h('span', {}, label), h('input', { type: 'range', min, max, step, value: st[key], oninput: e => { st[key] = +e.target.value; out.textContent = fmt(st[key]); paintLight(); }, onchange: () => paint() }), out);
    }
    function analyse() {
      st.speech = 'run'; paint();
      setTimeout(() => { if (!root.isConnected) return; st.speech = 'done'; sfx.tick(); say(T('Parole analysée : 6 tics et 2 prises ratées.', 'Speech analysed: 6 fillers and 2 bad takes.')); paint(); }, 1600);
    }
    const speechButton = () => st.speech === 'run' ? h('div', { class: 'mtr-prog' }, h('i')) : h('button', { class: 'mtr-b wide', onclick: analyse }, st.speech === 'done' ? T('Analyser à nouveau', 'Analyse again') : T('Analyser la parole', 'Analyse speech'));
    function tabBody() {
      if (st.tab === 'cuts') return [
        card('Silences', total('silence'), st.sil, v => { st.sil = v; paint(); },
          slider(T('Seuil', 'Threshold'), 'thr', -46, -26, 1, v => v + ' dB'), slider(T('Durée mini', 'Min length'), 'min', .15, 1.2, .05, sec), slider(T('Respiration', 'Padding'), 'pad', 0, .4, .02, sec),
          h('p', {}, T('Bruit de fond mesuré : -44 dB. Aperçu instantané.', 'Measured noise floor: -44 dB. Instant preview.'))),
        card(T('Tics de langage', 'Filler words'), total('filler'), st.fil, v => { st.fil = v; paint(); },
          h('div', { class: 'mtr-chips' }, ...T(['euh', 'hum', 'du coup', 'en fait'], ['um', 'uh', 'you know', 'I mean']).map(x => h('span', { class: 'mtr-chip on' }, x))), speechButton(),
          h('p', {}, T('Détection locale sur le Mac (aucun envoi réseau).', 'Detected locally on your Mac (nothing is sent).'))),
        card(T('Répétitions et prises', 'Repeats and takes'), total('repetition'), st.rep, v => { st.rep = v; paint(); })];
      if (st.tab === 'text') {
        const L = regions().filter(r => r.kind === 'filler' || r.kind === 'repetition');
        return [card(T('Texte', 'Text'), h('em', { class: 'mtr-tag' }, 'Apple'), false, null,
          h('p', {}, st.speech === 'done' ? T('Cliquez sur un passage pour le restaurer ou le recouper.', 'Click a passage to restore or cut it again.') : T('Analysez la parole pour voir les tics et les prises ratées.', 'Analyse speech to see fillers and bad takes.')), st.speech === 'done' ? null : speechButton()),
          ...L.map(r => h('button', { class: 'mtr-line ' + r.kind + (r.off ? ' off' : ''), onclick: () => { st.t = r.a; toggle(r); } }, h('small', {}, tm(r.a, false)), h('span', {}, r.label), h('em', { class: 'mtr-tag ' + (r.off ? 'ok' : r.kind) }, sec(r.b - r.a))))];
      }
      return [card(T('Synchronisation audio', 'Audio sync'), null, false, null, h('p', {}, st.files < 2 ? T('Ajoutez des caméras ou un micro externe pour synchroniser.', 'Add cameras or an external mic to sync.') : T('Les coupes sont calculées sur la piste maître et appliquées à toutes les pistes.', 'Cuts are computed on the master track and applied to every track.'))),
        ...FILES.slice(0, st.files).map(f => h('div', { class: 'mtr-line' }, h('span', {}, f.name), h('small', {}, T('Décalage ', 'Offset ') + (st.synced ? f.offset.toFixed(3).replace('.', T(',', '.')) : '0') + ' s'))),
        st.files > 1 ? h('button', { class: 'mtr-b wide', onclick: () => { st.synced = true; sfx.tick(); say(T('3 pistes synchronisées.', '3 tracks synced.')); paint(); } }, T('Synchroniser les pistes', 'Sync tracks')) : null];
    }
    const TARGETS = [['fcp', 'FCP', '.fcpxml', T('Exporter pour Final Cut', 'Export for Final Cut')], ['resolve', 'Resolve', '.fcpxml', T('Exporter pour Resolve', 'Export for Resolve')], ['premiere', 'Premiere', '.xml', T('Exporter pour Premiere', 'Export for Premiere')], ['video', T('Vidéo', 'Video'), '.mp4', T('Exporter la vidéo', 'Export video')]];
    function exportNow(btn) {
      const t = TARGETS.find(x => x[0] === st.target), bar = h('div', { class: 'mtr-prog' }, h('i'));
      btn.replaceWith(bar);
      setTimeout(() => { if (!root.isConnected) return; sfx.tick(); say(T('Démo : aucun fichier écrit. L’appli enregistrerait Interview_mTRIM', 'Demo: no file written. The app would save Interview_mTRIM') + t[2]); paint(); }, st.target === 'video' ? 2200 : 700);
    }
    function paintRight() {
      const t = TARGETS.find(x => x[0] === st.target), go = h('button', { class: 'mtr-b pri wide', onclick: () => exportNow(go) }, t[3] + ' (' + t[2] + ')'), n = segments().length;
      right.replaceChildren(
        h('div', { class: 'mtr-seg' }, ...[['cuts', T('Coupes', 'Cuts')], ['text', T('Texte', 'Text')], ['multicam', 'Multicam']].map(([k, l]) => h('button', { class: st.tab === k ? 'on' : '', onclick: () => { st.tab = k; sfx.tick(); paintRight(); } }, l))),
        h('div', { class: 'mtr-scroll' }, ...tabBody().filter(Boolean)),
        h('div', { class: 'mtr-seg' }, ...TARGETS.map(([k, l]) => h('button', { class: st.target === k ? 'on' : '', onclick: () => { st.target = k; sfx.tick(); paintRight(); } }, l))),
        h('div', { class: 'mtr-sum' }, h('b', {}, '1 timeline · ' + n + ' segments'), h('span', {}, tm(DUR - removed(), false) + ' (−' + tm(removed(), false) + ')')), go);
    }
    function paintLight() {
      const r = removed();
      gone.textContent = '−' + tm(r, false) + T(' retirés (−', ' removed (−') + Math.round(r / DUR * 100) + ' %)';
      filters.replaceChildren(...[['sil', 'silence', 'Silences'], ['fil', 'filler', T('Tics', 'Fillers')], ['rep', 'repetition', T('Répétitions', 'Repeats')]].map(([key, kind, l]) =>
        h('button', { class: 'mtr-chip dot ' + kind + (st[key] ? '' : ' dim'), onclick: () => { st[key] = !st[key]; sfx.tick(); paint(); } }, l + ' (' + regions().filter(x => x.kind === kind && !x.off).length + ')')));
      paintWave(); paintPlayer();
    }
    function paint() {
      meta.replaceChildren(h('b', {}, file().name), st.f === 2 ? ' · PCM 48 kHz · 02:00' : ' · 1920×1080 · H.264 · ' + T('29,97 ips', '29.97 fps') + ' · 02:00');
      skipB.classList.toggle('on', st.skip);
      paintSide(); paintRight(); paintLight();
    }

    /* ---------- réglages et raccourcis ---------- */
    function settings() {
      const sizes = h('div', { class: 'mtr-seg' }, ...[1, 1.15, 1.3].map(v => h('button', { class: st.scale === v ? 'on' : '', onclick: e => { st.scale = v; root.style.setProperty('--k', v); [...sizes.children].forEach(b => b.classList.toggle('on', b === e.currentTarget)); } }, Math.round(v * 100) + ' %')));
      dialog(root, T('Réglages', 'Settings'), h('div', { class: 'mtr-set' },
        h('div', { class: 'row' }, h('span', {}, T('Thème clair', 'Light theme')), sw(st.light, v => { st.light = v; root.classList.toggle('light', v); })),
        h('div', { class: 'row' }, h('span', {}, T('Taille du texte', 'Text size')), sizes)), [T('Fermer', 'Close'), 'pri']);
    }
    function shortcuts() {
      dialog(root, T('Raccourcis', 'Shortcuts'), h('div', { class: 'mtr-set' }, ...[[T('Espace', 'Space'), T('Lecture', 'Play')], ['S', T('Sauter les coupes', 'Skip cuts')], ['K', T('Garder', 'Keep')], ['X', T('Couper', 'Cut')], ['← →', T('Image par image', 'Frame by frame')], ['⌘Z', T('Annuler', 'Undo')]].map(([k, l]) => h('div', { class: 'row' }, h('kbd', {}, k), h('span', {}, l)))), [T('Fermer', 'Close'), 'pri']);
    }
    root.addEventListener('keydown', e => {
      if (e.target.tagName === 'INPUT') return;
      const k = e.key.toLowerCase();
      const act = (e.metaKey || e.ctrlKey) ? { z: undo, '/': shortcuts }[k]
        : { ' ': play, s: () => { st.skip = !st.skip; paint(); }, k: keep, x: cut, arrowleft: () => { stop(); seek(st.t - 1 / 29.97); }, arrowright: () => { stop(); seek(st.t + 1 / 29.97); } }[k];
      if (act) { e.preventDefault(); e.stopPropagation(); act(); }
    });
    paint();
    setTimeout(() => root.focus({ preventScroll: true }), 60);
    return root;
  }, 'mtr-win');
}
