/* Réplique interactive de mTAPES 1.2 : enregistreur d'écran monté par IA.
   Mode Simple : que filmer (écran, fenêtre, zone tracée à l'écran), capture simple (un seul fichier, sans effets), son, couleurs, Enregistrer / Arrêter, exports.
   Mode Avancé : bibliothèque de prises, montage (zooms, accélérés, sous-titres), aperçu animé, bibliothèque de pointeurs (8 formes, couleur, taille, effet de clic, halo, ombre).
   Rien n'est filmé : les prises sont fictives. */
import { css, h, T, win, bar, dialog, toast, icon, sfx, wait, reduced, sw } from './tk.js';
const CSS = 'css/demos/mTAPES.css';
const fmtT = s => '00:' + String(Math.round(s)).padStart(2, '0');
const COL = { white: '#ffffff', black: '#121214', amber: '#fbbf24', orange: '#f97316', red: '#f43f5e', violet: '#8b5cf6', blue: '#0ea5e9', green: '#22c55e' };
const lum = hex => { const n = parseInt(hex.slice(1), 16); return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255; };
/* formes du pointeur : [dessin, point chaud x, y] sur une grille de 24 */
const PIX = ['X.........', 'XX........', 'XXX.......', 'XXXX......', 'XXXXX.....', 'XXXXXX....', 'XXXXXXX...', 'XXXXXXXX..', 'XXXXXXXXX.', 'XXXXXX....', 'XX.XXX....', 'X..XXX....', '....XXX...', '....XXX...'];
const SH = {
  arrow: [(c, s) => `<path d="M4 2.5v17.2l4.6-4.3 3.2 6.9 2.9-1.3-3.2-6.8 6.3-.4z" fill="${c}" stroke="${s}" stroke-width="1.4" stroke-linejoin="round"/>`, 4, 2.5],
  modern: [(c, s) => `<path d="M4.5 3.2l14.6 8-6.1 2-2.7 6.2z" fill="${c}" stroke="${s}" stroke-width="1.4" stroke-linejoin="round"/>`, 4.5, 3.2],
  hand: [(c, s) => `<path d="M9.5 3.2c.9 0 1.5.7 1.5 1.5V11l1.3-.1V9.6c0-.8.6-1.4 1.4-1.4s1.4.6 1.4 1.4V11l.8-.1c.7-.1 1.3.4 1.3 1.2V16c0 3.200-2 5.200-4.800 5.200h-1.200c-1.800 0-3-.8-4-2.300l-2-3.200c-.5-.8.4-1.700 1.200-1.300L8 14.300V4.700c0-.9.600-1.500 1.500-1.500z" fill="${c}" stroke="${s}" stroke-width="1.2" stroke-linejoin="round"/>`, 9.5, 3.2],
  pen: [(c, s) => `<path d="M3.5 20.500l1.100-4.600L16 4.500c.6-.6 1.600-.6 2.200 0l1.300 1.300c.6.600.6 1.600 0 2.200L8.100 19.400z" fill="${c}" stroke="${s}" stroke-width="1.3" stroke-linejoin="round"/>`, 3.5, 20.5],
  dot: [(c, s) => `<circle cx="12" cy="12" r="5.500" fill="${c}" stroke="${s}" stroke-width="1.400"/>`, 12, 12],
  ring: [(c, s) => `<circle cx="12" cy="12" r="7" fill="none" stroke="${s}" stroke-width="4.200"/><circle cx="12" cy="12" r="7" fill="none" stroke="${c}" stroke-width="2.500"/>`, 12, 12],
  crosshair: [(c, s) => `<path d="M12 2.500v7M12 14.500v7M2.500 12h7M14.500 12h7" stroke="${s}" stroke-width="4" stroke-linecap="round"/><path d="M12 2.500v7M12 14.500v7M2.500 12h7M14.500 12h7" stroke="${c}" stroke-width="2.100" stroke-linecap="round"/><circle cx="12" cy="12" r="1.800" fill="${c}"/>`, 12, 12],
  pixel: [(c, s) => PIX.map((r, j) => [...r].map((ch, i) => ch === 'X' ? `<rect x="${4 + i * 1.300}" y="${2.500 + j * 1.300}" width="1.360" height="1.360" fill="${c}"/>` : '').join('')).join(''), 4, 2.5]
};
const STY = ['arrow', 'modern', 'hand', 'pen', 'dot', 'ring', 'crosshair', 'pixel'];
const STYL = () => ({ arrow: T('Flèche', 'Arrow'), modern: T('Moderne', 'Modern'), hand: T('Main', 'Hand'), pen: T('Crayon', 'Pencil'), dot: T('Pastille', 'Dot'), ring: T('Cercle', 'Circle'), crosshair: T('Viseur', 'Crosshair'), pixel: 'Pixel' });
const defCur = () => ({ show: true, style: 'modern', color: 'white', size: 140, click: 'ring', halo: false, shadow: false });
/** Pointeur : conteneur de taille nulle placé sur le point chaud (le dessin, le halo et les effets s'y rattachent). */
function pointer(c, base = 24) {
  const px = base * c.size / 140, k = px / 24, [fn, hx, hy] = SH[c.style], hex = COL[c.color] || c.color, st = lum(hex) > .55 ? 'rgba(0,0,0,.6)' : 'rgba(255,255,255,.9)';
  const w = h('div', { class: 'mtw' }); if (!c.show) return w;
  if (c.halo) w.append(h('div', { class: 'halo', style: { width: px * 2.6 + 'px', height: px * 2.6 + 'px', background: `radial-gradient(circle, ${hex} 0%, transparent 70%)` } }));
  const s = h('div', { style: { position: 'absolute', left: -hx * k + 'px', top: -hy * k + 'px', width: px + 'px', height: px + 'px', filter: c.shadow ? 'drop-shadow(0 2px 3px rgba(0,0,0,.6))' : 'none' }, html: `<svg viewBox="0 0 24 24" width="${px}" height="${px}">${fn(hex, st)}</svg>` });
  w.append(s); return w;
}
function fx(parent, x, y, c) {
  if (c.click === 'none') return; const hex = COL[c.color] || c.color, mk = cls => h('div', { class: 'mtfx ' + cls, style: { left: x + 'px', top: y + 'px', '--c': hex } });
  const els = c.click === 'double' ? [mk('ring'), mk('ring d2')] : c.click === 'spark' ? [(() => { const e = mk('spark'); for (let i = 0; i < 8; i++) e.append(h('i', { style: { '--a': i * 45 + 'deg' } })); return e; })()] : [mk(c.click)];
  els.forEach(e => { parent.append(e); setTimeout(() => e.remove(), 1100); });
}
export function open(app) {
  css(CSS);
  return win(app, 1060, 720, w => {
    const T0 = (id, name, src, dur, kind, who, date, mb, marks, z, sp, cap) => ({ id, name, src, dur, kind, who, date, mb, marks, z, sp, cap, ex: [], cur: defCur() });
    const takes = [
      T0(1, T('Visite de la sauvegarde', 'Backup walkthrough'), T('Fenêtre : Sample App', 'Window: Sample App'), 12, 'ai', 'Claude Code', T('16 nov. 2026 à 11:30', '16 Nov 2026 at 11:30'), .4, 3, [[1.85, 2.9, 2.2, .23, .28], [4.85, 5.9, 2.2, .55, .56], [7.85, 8.9, 2.2, .7, .42]], [[8.8, 11.2, 4]], [[2, 'Choisir un dossier'], [5, 'Lancer la sauvegarde'], [8, 'Résultat']]),
      T0(2, T('Ajout d’un raccourci', 'Adding a shortcut'), T('Zone : 1280 × 720', 'Zone: 1280 × 720'), 10, 'ai', 'Codex', T('16 nov. 2026 à 10:10', '16 Nov 2026 at 10:10'), .3, 2, [[2.1, 3.2, 2, .4, .3], [6, 7.1, 2.4, .6, .5]], [], [[2.5, 'Ouvrir les réglages'], [6.5, 'Choisir le raccourci']]),
      T0(3, T('Tour des réglages', 'Settings tour'), T('Écran entier', 'Full screen'), 8, 'hand', '', T('15 nov. 2026 à 17:00', '15 Nov 2026 at 17:00'), .5, 0, [], [], [])
    ];
    const wins = ['Safari — mHUB', 'Notes — ' + T('Plan de tournage', 'Shooting plan'), 'Terminal — build', 'Sample App'];
    const st = { mode: 'simple', kind: 'screen', win: 0, zone: null, simple: false, sys: true, mic: false, p3: false, phase: 'idle', t: 0, f: 'all', q: '', sel: 1, n: 4, last: null, defCur: defCur() };
    const root = h('div', { class: 'tk t8' }), body = h('div', { style: { display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 } });
    let iv = 0, pv = 0, mi = 0; const cur = () => takes.find(t => t.id === st.sel);
    const stopAll = () => { clearInterval(iv); clearInterval(pv); clearInterval(mi); };
    w.el.addEventListener('close', stopAll);
    const label = () => st.kind === 'screen' ? T('Écran entier', 'Full screen') : st.kind === 'window' ? wins[st.win] : T(`Zone : ${st.zone ? st.zone.w + ' × ' + st.zone.h : '—'}`, `Zone: ${st.zone ? st.zone.w + ' × ' + st.zone.h : '—'}`);
    /* ---------- zone tracée à l'écran ---------- */
    const pickZone = () => {
      const ov = h('div', { class: 'mt-zone', tabindex: '0', 'aria-label': T('Tracez la zone à filmer', 'Draw the area to film') }, h('div', { class: 'pill' }, T('Tracez la zone à filmer · Échap pour annuler', 'Draw the area to film · Esc to cancel')),
        h('div', { class: 'fake', style: { left: '8%', top: '22%', width: '46%', height: '52%' } }), h('div', { class: 'fake', style: { left: '58%', top: '30%', width: '32%', height: '40%' } }));
      let a = null, rc = null; const K = 1.8;
      ov.addEventListener('keydown', e => { if (e.key === 'Escape') { ov.remove(); sfx.tick(); } });
      ov.addEventListener('pointerdown', e => { const r = ov.getBoundingClientRect(); a = { x: e.clientX - r.left, y: e.clientY - r.top, r }; rc = h('div', { class: 'rc' }, h('b')); ov.append(rc); ov.setPointerCapture(e.pointerId); });
      ov.addEventListener('pointermove', e => { if (!a) return; const x = Math.max(0, Math.min(a.r.width, e.clientX - a.r.left)), y = Math.max(0, Math.min(a.r.height, e.clientY - a.r.top)); Object.assign(rc.style, { left: Math.min(x, a.x) + 'px', top: Math.min(y, a.y) + 'px', width: Math.abs(x - a.x) + 'px', height: Math.abs(y - a.y) + 'px' }); rc.firstChild.textContent = Math.round(Math.abs(x - a.x) * K) + ' × ' + Math.round(Math.abs(y - a.y) * K); });
      ov.addEventListener('pointerup', () => { if (!a) return; const wd = parseFloat(rc.style.width) * K, ht = parseFloat(rc.style.height) * K; ov.remove(); if (wd > 80 && ht > 60) { st.zone = { w: Math.round(wd), h: Math.round(ht) }; st.kind = 'zone'; sfx.done(); draw(); } else { sfx.tick(); } });
      root.append(ov); ov.focus(); sfx.tick();
    };
    /* ---------- enregistrement ---------- */
    const start = () => { st.phase = 'rec'; st.t = 0; sfx.click(); iv = setInterval(() => { st.t++; if (!root.isConnected) return stopAll(); const e = root.querySelector('.mt-big'); if (e) e.lastChild.textContent = fmtT(st.t); }, 1000); draw(); };
    const stop = () => {
      clearInterval(iv); const nid = st.n++, dur = Math.max(3, st.t);
      const t = { ...takes[2], id: nid, name: T('Prise ', 'Take ') + (nid - 3), src: label(), dur, kind: 'hand', who: '', date: T('à l’instant', 'just now'), mb: +(dur * .05 + .1).toFixed(1), marks: 0, z: [], sp: [], cap: [], ex: [], cur: { ...st.defCur } };
      takes.unshift(t); st.sel = nid; st.last = t; st.phase = 'done'; sfx.done(); draw();
    };
    const auto = t => { t.z = [...Array(2)].map((_, i) => { const a = +(1.5 + i * (t.dur - 3)).toFixed(2); return [a, +(a + 1.05).toFixed(2), 2.2, +(.3 + i * .35).toFixed(2), +(.3 + i * .2).toFixed(2)]; }); t.sp = t.dur > 6 ? [[+(t.dur - 3.2).toFixed(1), +(t.dur - .8).toFixed(1), 4]] : []; if (!t.cap.length) t.cap = [[2, T('Étape 1', 'Step 1')], [Math.min(t.dur - 1, 5), T('Étape 2', 'Step 2')]]; sfx.done(); draw(); };
    const exportTo = async (t, kind) => {
      const names = { gif: ['README GIF', 'readme.gif', .6], mp4: ['Release MP4 1080p', 'release.mp4', 2.4], short: ['Short MP4 9:16', 'short.mp4', 1.6] }; const [lbl, file, mb] = names[kind];
      sfx.click(); const m = dialog(root, T('Export en cours…', 'Exporting…'), h('div', {}, h('p', {}, lbl), h('div', { class: 'tk-bar2', style: { marginTop: '10px' } }, h('i', { class: 'pg' }))));
      for (let p = 0; p <= 100; p += 10) { await wait(reduced() ? 0 : 140); const b = m.querySelector('.pg'); if (b) b.style.width = p + '%'; } m.remove();
      const sz = (mb * (t.dur / 12 + .5)).toFixed(1); t.ex.push(`${t.name.replace(/\s+/g, '-').toLowerCase()}-${file} · ${sz} MB`); sfx.done(); toast({ icon: icon('mTAPES'), title: 'mTAPES', body: T(`Exporté : ${lbl} (${sz} Mo).`, `Exported: ${lbl} (${sz} MB).`) }); if (root.isConnected) draw();
    };
    /* ---------- panneau Pointeur ---------- */
    const pointerPanel = (t) => {
      const c = t.cur, box = h('div', { class: 'mt-ptr' });
      const edit = f => { f(c); render(); };
      const stage = () => { const s = h('div', { class: 'mt-stage' }); [['#f0f0f0'], ['#212121']].forEach(([bg], i) => { const d = h('div', { style: { background: bg } }); s.append(d); d._pt = null; }); return s; };
      let loop = 0;
      const render = () => {
        clearInterval(loop); box.innerHTML = '';
        box.append(h('div', { class: 'row' }, h('b', {}, T('POINTEUR', 'POINTER')), sw(c.show, v => { c.show = v; render(); })));
        if (c.show) {
          const s = stage(); box.append(s);
          const halves = [...s.children], spots = [[.3, .55], [.62, .35], [.5, .7]]; let n = 0;
          const move = () => { const [fx0, fy0] = spots[n++ % spots.length]; halves.forEach(d => { const W = d.clientWidth || 180, H = d.clientHeight || 104; if (!d._p) { d._p = pointer(c, 22); d.append(d._p); d._p.style.left = W * .4 + 'px'; d._p.style.top = H * .5 + 'px'; } d._p.style.left = W * fx0 + 'px'; d._p.style.top = H * fy0 + 'px'; setTimeout(() => { if (d._p && d.isConnected) fx(d, W * fx0, H * fy0, c); }, 620); }); };
          requestAnimationFrame(() => { move(); loop = setInterval(() => { if (!s.isConnected) return clearInterval(loop); move(); }, 1900); });
          box.append(h('div', { class: 'mt-styles' }, ...STY.map(k => { const cc = { ...c, style: k, halo: false, shadow: false }, art = h('div', { class: 'art' }), p = pointer(cc, 24); art.append(p); const [, hx, hy] = SH[k]; p.style.left = (18 + hx) + 'px'; p.style.top = (8 + hy) + 'px'; return h('button', { class: 'mt-sty' + (c.style === k ? ' on' : ''), onclick: () => edit(x => x.style = k) }, art, STYL()[k]); })));
          box.append(h('div', {}, h('div', { class: 'lb' }, T('Couleur', 'Colour')), h('div', { class: 'mt-sw' }, ...Object.entries(COL).map(([k, v]) => h('button', { class: c.color === k ? 'on' : '', style: { background: v }, 'aria-label': k, title: k, onclick: () => edit(x => x.color = k) })))),
            h('div', {}, h('div', { class: 'lb' }, T('Taille', 'Size')), h('div', { class: 'mt-opt' }, ...[[100, T('Petit', 'Small')], [140, T('Moyen', 'Medium')], [200, T('Grand', 'Large')], [270, T('Très grand', 'Very large')]].map(([v, l]) => h('button', { class: c.size === v ? 'on' : '', onclick: () => edit(x => x.size = v) }, l)))));
        }
        box.append(h('div', {}, h('div', { class: 'lb' }, T('Effet de clic', 'Click effect')), h('div', { class: 'mt-opt' }, ...[['none', T('Aucun', 'None')], ['ring', T('Anneau', 'Ring')], ['pulse', T('Onde', 'Pulse')], ['double', T('Double', 'Double')], ['spark', T('Éclat', 'Spark')]].map(([k, l]) => h('button', { class: c.click === k ? 'on' : '', onclick: () => edit(x => x.click = k) }, l)))));
        if (c.show) box.append(h('div', { class: 'sr' }, T('Halo autour du pointeur', 'Halo around the pointer'), sw(c.halo, v => edit(x => x.halo = v))), h('div', { class: 'sr' }, T('Ombre', 'Shadow'), sw(c.shadow, v => edit(x => x.shadow = v))));
        const same = JSON.stringify(st.defCur) === JSON.stringify(c);
        box.append(same ? h('div', { class: 'tk-dim', style: { fontSize: '12px' } }, T('C’est votre pointeur par défaut.', 'This is your default pointer.')) : h('button', { class: 'tk-btn sm', style: { alignSelf: 'flex-start' }, onclick: () => { st.defCur = { ...c }; sfx.done(); toast({ icon: icon('mTAPES'), title: 'mTAPES', body: T('Pointeur par défaut enregistré.', 'Default pointer saved.') }); render(); } }, T('Utiliser pour toutes mes prises', 'Use for all my takes')));
      };
      render(); return box;
    };
    /* ---------- aperçu animé ---------- */
    const preview = t => {
      clearInterval(pv); const box = root.querySelector('.mt-pv'); if (!box) return; const winEl = box.querySelector('.win'), cap = box.querySelector('.cap'), bar2 = root.querySelector('.mt-pb i'), lab = root.querySelector('.mt-pb b'); let s = 0;
      const pt = pointer(t.cur, 26); box.append(pt); const W = box.clientWidth, H = box.clientHeight;
      pv = setInterval(() => { s += .1; if (!root.isConnected || s > t.dur) { clearInterval(pv); winEl.style.transform = ''; cap.textContent = ''; pt.remove(); return; }
        const z = t.z.find(z => s >= z[0] && s <= z[1]); winEl.style.transformOrigin = z ? z[3] * 100 + '% ' + z[4] * 100 + '%' : '50% 50%'; winEl.style.transform = z ? `scale(${z[2]})` : ''; const c = [...t.cap].reverse().find(c => s >= c[0] && s <= c[0] + 2.2); cap.textContent = c ? c[1] : '';
        const x = W * (.3 + .25 * Math.sin(s * .9)), y = H * (.45 + .2 * Math.cos(s * .7)); pt.style.transition = 'none'; pt.style.left = x + 'px'; pt.style.top = y + 'px'; if (Math.abs(s % 2.5) < .06) fx(box, x, y, t.cur);
        bar2.style.width = s / t.dur * 100 + '%'; lab.textContent = fmtT(s) + ' / ' + fmtT(t.dur); }, reduced() ? 5 : 100);
    };
    const num = (arr, i, j, step = .05) => h('input', { type: 'number', step, value: arr[i][j], 'aria-label': 'value', onchange: e => { arr[i][j] = +e.target.value; } });
    /* ---------- vues ---------- */
    const tile = (k, g, l, fn) => h('button', { class: 'mt-tile' + (st.kind === k ? ' on' : ''), onclick: fn }, h('span', { class: 'g' }, g), l);
    const simple = () => {
      const col = h('div', { class: 'mt-col' });
      if (st.phase === 'idle') {
        col.append(h('h3', {}, T('Que voulez-vous filmer ?', 'What do you want to film?')), h('div', { class: 'mt-tiles' }, tile('screen', '🖥', T('Tout l’écran', 'Full screen'), () => { st.kind = 'screen'; sfx.tick(); draw(); }), tile('window', '▢', T('Une fenêtre', 'A window'), () => { st.kind = 'window'; sfx.tick(); draw(); }), tile('zone', '⬚', T('Une zone', 'A zone'), pickZone)));
        if (st.kind === 'window') col.append(h('div', { class: 'mt-row' }, h('span', { class: 'mt-lbl', style: { flex: 1 } }, T('Choisissez une fenêtre', 'Choose a window')), h('select', { class: 'tk-sel', style: { height: '32px', minWidth: '200px' }, 'aria-label': 'window', onchange: e => st.win = +e.target.value }, ...wins.map((x, i) => h('option', { value: i, selected: st.win === i }, x)))), h('p', { class: 'tk-dim', style: { margin: '-8px 0 0', fontSize: '12px' } }, T('Même recouverte ou déplacée pendant la prise, la fenêtre reste filmée.', 'Even covered or moved during the take, the window stays filmed.')));
        if (st.kind === 'zone') col.append(h('div', { class: 'mt-zp' }, st.zone ? T(`${st.zone.w} × ${st.zone.h} points`, `${st.zone.w} × ${st.zone.h} points`) : T('Aucune zone choisie.', 'No zone chosen.'), h('button', { class: 'tk-btn sm', onclick: pickZone }, st.zone ? T('Modifier la zone', 'Change the zone') : T('Choisir la zone…', 'Choose the zone…'))));
        col.append(h('div', { class: 'mt-row' }, h('div', {}, h('b', {}, T('Capture simple', 'Simple capture')), h('small', {}, T('Un seul fichier vidéo, tel quel, prêt dès l’arrêt : sans zoom, sans accéléré, sans cadre. Qualité proche du brut.', 'One video file, as is, ready the moment you stop: no zoom, no speed-up, no frame. Quality close to the raw take.'))), sw(st.simple, v => { st.simple = v; })),
          h('div', { class: 'mt-box' }, h('span', { class: 'mt-lbl' }, T('Son', 'Sound')), h('div', { class: 'mt-row' }, h('div', {}, h('b', {}, T('Son du Mac', 'Mac sound'))), sw(st.sys, v => st.sys = v)), h('div', { class: 'mt-row' }, h('div', {}, h('b', {}, T('Micro', 'Microphone'))), sw(st.mic, v => { st.mic = v; draw(); })),
            st.mic ? h('div', { class: 'mt-row' }, h('select', { class: 'tk-sel', style: { height: '30px', flex: 1 }, 'aria-label': 'mic' }, h('option', {}, T('Micro intégré', 'Built-in microphone'))), h('div', { class: 'mt-meter' }, ...Array(14).fill(0).map(() => h('i')))) : null,
            h('span', { class: 'mt-lbl', style: { marginTop: '4px' } }, T('Couleurs', 'Colours')), h('div', { class: 'mt-row' }, h('div', {}, h('b', {}, 'Display P3'), h('small', {}, T('sRGB par défaut, adapté au web et aux GIF ; P3 pour les écrans larges.', 'sRGB by default, right for the web and GIFs; P3 for wide-gamut screens.'))), sw(st.p3, v => st.p3 = v))),
          h('button', { class: 'mt-rec2', onclick: () => { if (st.kind === 'zone' && !st.zone) return pickZone(); start(); } }, h('i'), T('Enregistrer', 'Record')), h('div', { class: 'mt-hint' }, T('Raccourci ⌥⌘R. mTAPES n’apparaît jamais dans la vidéo.', 'Shortcut ⌥⌘R. mTAPES never shows up in the video.')));
        if (st.mic) { clearInterval(mi); mi = setInterval(() => { const m = root.querySelectorAll('.mt-meter i'); if (!m.length) return clearInterval(mi); const lv = 3 + Math.random() * 10 | 0; m.forEach((e, i) => { e.style.height = (i < lv ? 4 + i * 1 : 4) + 'px'; e.style.opacity = i < lv ? 1 : .35; }); }, 120); }
      } else if (st.phase === 'rec') {
        col.append(h('div', { class: 'mt-box' }, h('h3', {}, T('Enregistrement en cours', 'Recording')), h('div', { class: 'mt-big' }, h('span', { class: 'mt-dotrec' }), fmtT(st.t)), h('div', { class: 'mt-hint' }, label() + (st.simple ? ' · ' + T('capture simple', 'simple capture') : '')), h('div', { class: 'mt-hint' }, T('Faites votre démonstration comme d’habitude, puis arrêtez.', 'Do your demo as usual, then stop.')), h('button', { class: 'tk-btn dg', style: { alignSelf: 'center', height: '40px', padding: '0 28px' }, onclick: stop }, '■ ' + T('Arrêter', 'Stop'))));
      } else {
        const t = st.last;
        if (st.simple) col.append(h('div', { class: 'mt-box' }, h('h3', {}, T('Votre capture est prête', 'Your capture is ready')), h('div', { class: 'tk-dim' }, `${fmtT(t.dur)} · ${t.mb} ${T('Mo', 'MB')} · HEVC`), h('div', { class: 'mt-exf' }, '🎞 ' + t.name.replace(/\s+/g, '-').toLowerCase() + '.mov'), h('div', { class: 'mt-fmt' }, h('button', { class: 'tk-btn pri', onclick: () => toast({ icon: icon('mTAPES'), title: 'mTAPES', body: T('Ouvre le fichier dans le lecteur.', 'Opens the file in the player.') }) }, T('Ouvrir', 'Open')), h('button', { class: 'tk-btn', onclick: () => toast({ icon: icon('mTAPES'), title: 'mTAPES', body: T('Affiché dans le Finder.', 'Shown in Finder.') }) }, T('Afficher dans le Finder', 'Show in Finder')), h('button', { class: 'tk-btn', onclick: () => { st.phase = 'idle'; draw(); } }, T('Recommencer', 'Start again')))));
        else col.append(h('div', { class: 'mt-box' }, h('h3', {}, T('Votre prise est prête', 'Your take is ready')), h('div', { class: 'tk-dim' }, `${fmtT(t.dur)} · ${t.mb} ${T('Mo', 'MB')} · ${label()}`), h('p', { class: 'tk-dim', style: { margin: 0 } }, T('Un film soigné se fait en un clic : choisissez un format (caméra calme, curseur, temps morts accélérés, cadre). La prise brute n’est jamais modifiée.', 'A polished film takes one click: pick a format (calm camera, cursor, sped-up dead time, frame). The raw take is never modified.')),
          h('div', { class: 'mt-fmt' }, ...[['gif', 'README GIF'], ['mp4', 'Release MP4 1080p'], ['short', 'Short MP4 9:16']].map(([k, l]) => h('button', { class: 'tk-btn', onclick: () => exportTo(t, k) }, l))), ...t.ex.map(e => h('div', { class: 'mt-exf' }, '✓ ' + e)),
          h('div', { class: 'mt-fmt' }, h('button', { class: 'tk-btn', onclick: () => { st.mode = 'adv'; st.phase = 'idle'; draw(); } }, T('Retoucher dans la bibliothèque', 'Fine-tune in the library')), h('button', { class: 'tk-btn', onclick: () => { st.phase = 'idle'; draw(); } }, T('Recommencer', 'Start again')))));
      }
      return h('div', { class: 'mt-simple' }, col);
    };
    const filt = () => takes.filter(t => (st.f === 'all' || t.kind === st.f) && (!st.q || t.name.toLowerCase().includes(st.q.toLowerCase())));
    const rows = () => filt().map(t => h('button', { class: 'mt-it' + (st.sel === t.id ? ' on' : ''), onclick: () => { st.sel = t.id; sfx.tick(); draw(); } }, h('b', {}, t.name), h('div', { class: 'm' }, t.kind === 'ai' ? h('span', { class: 'mt-ai' }, T('IA · ', 'AI · ') + t.who) : null, fmtT(t.dur), t.date)));
    const detail = t => {
      if (!t) return h('div', { class: 'mt-det' }, h('p', { class: 'tk-dim' }, T('Choisissez une prise.', 'Pick a take.')));
      const d = h('div', { class: 'mt-det' });
      d.append(h('h3', {}, t.name), h('div', { class: 'mt-kv' }, ...[[T('Source', 'Source'), t.src], [T('Durée', 'Duration'), fmtT(t.dur)], [T('Poids du brut', 'Raw size'), t.mb + ' ' + T('Mo', 'MB')], [T('Couleurs', 'Colours'), st.p3 ? 'Display P3' : 'sRGB'], [T('Son', 'Sound'), T('Aucun', 'None')], [T('Actions marquées', 'Marked actions'), String(t.marks)]].map(([k, v]) => [h('span', {}, k), h('b', { style: { fontWeight: 500 } }, v)]).flat()),
        h('h4', {}, 'Exports'), t.ex.length ? h('div', {}, ...t.ex.map(e => h('div', { class: 'mt-exf' }, '✓ ' + e, h('span', { class: 'tk-sp' }), h('button', { class: 'tk-btn sm', onclick: () => toast({ icon: icon('mTAPES'), title: 'mTAPES', body: T('Affiché dans le Finder.', 'Shown in Finder.') }) }, T('Afficher', 'Show'))))) : h('p', { class: 'tk-dim', style: { margin: 0 } }, T('Aucun export', 'No export')),
        h('div', { class: 'mt-ex' }, ...[['gif', 'GIF README'], ['mp4', 'MP4 Release 1080p'], ['short', 'MP4 Short 9:16']].map(([k, l]) => h('button', { class: 'tk-btn', onclick: () => exportTo(t, k) }, l)), h('button', { class: 'tk-btn', onclick: () => { const n = { name: t.name }; sfx.done(); t.ex.push(t.name.replace(/\s+/g, '-').toLowerCase() + '-plain.mov · ' + t.mb + ' MB'); toast({ icon: icon('mTAPES'), title: 'mTAPES', body: T('Capture simple exportée : la prise telle quelle.', 'Simple capture exported: the take as is.') }); draw(); } }, T('Capture simple', 'Simple capture'))),
        h('h4', {}, T('Montage', 'Edit')), h('div', { style: { display: 'flex', gap: '8px' } }, h('button', { class: 'tk-btn', onclick: () => preview(t) }, '▶ ' + T('Aperçu', 'Preview')), h('span', { class: 'tk-sp' }), h('button', { class: 'tk-btn', onclick: () => auto(t) }, T('Recalculer automatiquement', 'Recompute automatically'))),
        h('div', { class: 'mt-pv' }, h('div', { class: 'win' }, h('i'), h('i', { style: { width: '60%' } }), h('i', { style: { width: '78%' } })), h('div', { class: 'cap' })), h('div', { class: 'mt-pb' }, h('b', { class: 'tk-mono' }, '00:00 / ' + fmtT(t.dur)), h('div', { class: 'tl' }, h('i', { style: { width: 0 } }))));
      const hd = (l, f) => h('div', { class: 'mt-hd' }, h('b', {}, l), h('button', { onclick: f }, T('Ajouter', 'Add')));
      const L = ['début (s)', 'fin (s)', 'échelle', 'x', 'y'], E = ['start (s)', 'end (s)', 'scale', 'x', 'y'];
      d.append(hd('Zooms', () => { t.z.push([1, 2, 2.2, .5, .5]); draw(); }), ...t.z.map((z, i) => h('div', { class: 'mt-tb' }, ...L.map((l, j) => h('label', {}, T(l, E[j]), num(t.z, i, j))), h('button', { class: 'tk-ico', 'aria-label': 'delete', onclick: () => { t.z.splice(i, 1); draw(); } }, '🗑'))),
        hd(T('Accélérés', 'Speed-ups'), () => { t.sp.push([2, 4, 3]); draw(); }), ...t.sp.map((z, i) => h('div', { class: 'mt-tb', style: { gridTemplateColumns: 'repeat(3,minmax(0,1fr)) 30px' } }, ...['début (s)', 'fin (s)', 'vitesse ×'].map((l, j) => h('label', {}, T(l, ['start (s)', 'end (s)', 'speed ×'][j]), num(t.sp, i, j))), h('button', { class: 'tk-ico', 'aria-label': 'delete', onclick: () => { t.sp.splice(i, 1); draw(); } }, '🗑'))),
        hd(T('Sous-titres', 'Captions'), () => { t.cap.push([1, T('Nouvelle étape', 'New step')]); draw(); }), ...t.cap.map((c, i) => h('div', { class: 'mt-tb', style: { gridTemplateColumns: '90px minmax(0,1fr) 30px' } }, h('label', {}, T('début (s)', 'start (s)'), num(t.cap, i, 0)), h('label', {}, T('texte', 'text'), h('input', { value: c[1], style: { fontFamily: 'inherit', fontWeight: 500 }, 'aria-label': 'caption', onchange: e => { c[1] = e.target.value; } })), h('button', { class: 'tk-ico', 'aria-label': 'delete', onclick: () => { t.cap.splice(i, 1); draw(); } }, '🗑'))),
        pointerPanel(t));
      return d;
    };
    const library = () => {
      const t = cur(), L = filt();
      return [h('div', { class: 'mt-top' }, h('h2', {}, T('Bibliothèque', 'Library')), h('button', { class: 'mt-rec', onclick: () => { st.mode = 'simple'; st.phase = 'idle'; draw(); } }, h('i'), T('Enregistrer', 'Record'))),
        h('div', { class: 'mt-flt' }, ...[['all', T('Toutes les prises', 'All takes')], ['hand', T('Enregistrées à la main', 'Recorded by hand')], ['ai', T('Pilotées par une IA', 'Driven by an AI')]].map(([k, l]) => h('button', { class: 'mt-seg' + (st.f === k ? ' on' : ''), onclick: () => { st.f = k; sfx.tick(); draw(); } }, l)), h('input', { class: 'tk-in', type: 'search', placeholder: T('Rechercher une prise', 'Search takes'), value: st.q, 'aria-label': 'search', oninput: e => { st.q = e.target.value; const l = body.querySelector('.mt-list'); if (l) { l.innerHTML = ''; l.append(...rows()); } } })),
        h('div', { class: 'mt-2' }, h('div', { class: 'mt-list' }, ...rows()), detail(L.includes(t) ? t : L[0] || null)),
        h('div', { class: 'mt-foot' }, h('button', { class: 'tk-btn', onclick: () => toast({ icon: icon('mTAPES'), title: 'mTAPES', body: T('Affiché dans le Finder.', 'Shown in Finder.') }) }, T('Afficher dans le Finder', 'Show in Finder')), h('button', { class: 'tk-btn dg', onclick: () => { if (!t) return; dialog(root, T('Mettre à la corbeille ?', 'Move to Trash?'), T('La prise « ' + t.name + ' » sera mise à la corbeille.', 'The take “' + t.name + '” will be moved to the Trash.'), [T('Annuler', 'Cancel')], [T('Corbeille', 'Trash'), 'dg', () => { takes.splice(takes.indexOf(t), 1); st.sel = (takes[0] || {}).id; sfx.tick(); draw(); }]); } }, T('Mettre à la corbeille', 'Move to Trash')))];
    };
    const draw = () => { clearInterval(pv); clearInterval(mi); body.innerHTML = ''; body.append(...(st.mode === 'simple' ? [simple()] : library())); head(); };
    const headBox = h('div', { class: 'mt-hd0' });
    const head = () => { headBox.innerHTML = ''; headBox.append(...(st.mode === 'adv' ? [] : []), h('div', { class: 'mt-segs' }, h('button', { class: st.mode === 'simple' ? 'on' : '', onclick: () => { st.mode = 'simple'; sfx.tick(); draw(); } }, 'Simple'), h('button', { class: st.mode === 'adv' ? 'on' : '', onclick: () => { st.mode = 'adv'; sfx.tick(); draw(); } }, T('Avancé', 'Advanced')))); };
    root.append(bar(app, w, headBox), body); draw(); return root;
  });
}
