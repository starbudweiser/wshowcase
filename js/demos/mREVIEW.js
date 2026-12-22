/* Réplique interactive de mREVIEW : relecture de créations par clients et équipes. Clients, projets de plusieurs documents, archives, états de review, versions, repères (pin) et zones sur l'image, lecteur vidéo et audio (forme d'onde) avec repères horodatés,
   fil de commentaires (ouvert / résolu, suppression, réponse), invitation. Tout est en mémoire : rien n'est envoyé. */
import { css, h, T, win, bar, dialog, toast, icon, sfx, wait, reduced, clamp } from './tk.js';
const CSS = 'css/demos/mREVIEW.css';
// icônes vectorielles (aucun caractère ni emoji)
const sv = d => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
const solid = d => sv('<path fill="currentColor" d="' + d + '"/>');
const SVG = {
  img: sv('<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M5 17l5-5 4 4 2-2 3 3"/><circle cx="15" cy="9" r="1.3"/>'),
  vid: sv('<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M8 5v14M16 5v14M4 12h16"/>'),
  aud: sv('<path d="M4 10v4M8 6v12M12 3v18M16 7v10M20 10v4"/>'),
  cat: sv('<path d="M7 3h7l4 4v14H7zM10 12h5M10 16h5"/>'),
  logo: sv('<path d="M12 3l9 5-9 5-9-5zM3 13l9 5 9-5"/>'),
  pin: sv('<path d="M12 21s7-6.1 7-11.500A7 7 0 0 0 5 9.500C5 14.900 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.400"/>'),
  zone: sv('<rect x="4" y="6" width="16" height="12" rx="2" stroke-dasharray="4 3"/>'),
  left: sv('<path d="M15 5l-7 7 7 7"/>'), right: sv('<path d="M9 5l7 7-7 7"/>'), down: sv('<path d="M5 9l7 7 7-7"/>'),
  send: solid('M3 11l18-8-8 18-2-8z'), up: sv('<path d="M12 19V5M6 11l6-6 6 6"/>'),
  play: solid('M7 5v14l12-7z'), pause: solid('M7 5h3.600v14H7zM13.400 5H17v14h-3.600z'), back: solid('M7 5h2.400v14H7zM18 5v14l-8-7z'), fwd: solid('M14.600 5H17v14h-2.400zM6 5v14l8-7z'),
  trash: sv('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>'), mic: sv('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>'),
  clock: sv('<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>'),
  search: sv('<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>'),
  folder: solid('M3 6h6l2 2h10v11H3z'), folderAdd: sv('<path d="M3 6h6l2 2h10v11H3zM12 11v5M9.500 13.500h5"/>'), docAdd: sv('<path d="M7 3h7l4 4v14H7zM12.500 11v6M9.500 14h6"/>'),
  plus: sv('<path d="M12 5v14M5 12h14"/>'), person: sv('<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="12" cy="10" r="2.500"/><path d="M7.500 17c1-3 8-3 9 0"/>'),
  box: sv('<path d="M4 8h16v11H4zM3 4h18v4H3zM10 12h4"/>'), check: sv('<path d="M5 12.500l4.500 4.500L19 7.500"/>'),
  toReview: sv('<circle cx="12" cy="12" r="8" stroke-dasharray="3.500 3"/>'),
  reviewed: sv('<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="3"/>'),
  approved: sv('<circle cx="12" cy="12" r="9"/><path d="M8 12.500l2.800 2.800L16.500 9"/>'),
  rejected: sv('<path d="M8 3h8l5 5v8l-5 5H8l-5-5V8zM9 9l6 6M15 9l-6 6"/>')
};
const ic = (n, cls = '') => { const e = h('span', { class: 'mfr-ic ' + cls }); e.innerHTML = SVG[n]; return e; };
export function open(app) {
  css(CSS);
  return win(app, 1180, 640, w => {
    const C = (n, k, x, y, t, who, st, ex = {}) => ({ n, k, x, y, t, who, st, ...ex });
    const P = [
      { id: 'a2', fo: 'ete', cl: 'Boutique Aurore', name: T('Affiche A2', 'A2 poster'), kind: 'img', c: '#ff9f0a', cur: 1, vs: [T('hier', 'yesterday'), T('maintenant', 'now')], cm: [[], [C(1, 'pin', .3, .31, T('Le titre est trop petit, on peut l’agrandir ?', 'The title is too small, can we make it bigger?'), 'Marie', 'open'), C(2, 'zone', .22, .22, T('Cette zone est trop chargée.', 'This area is too busy.'), 'Marie', 'open', { w: .46, h: .24 }), C(3, 'pin', .78, .35, T('Le soleil pourrait être plus petit.', 'The sun could be smaller.'), 'Marie', 'res'), C(4, 'msg', 0, 0, T('Je l’agrandis maintenant, nouvelle version dans 10 s.', 'I’m enlarging it now, new version in 10 s.'), T('Vous', 'You'), 'me')]] },
      { id: 'spot', fo: 'ete', cl: 'Boutique Aurore', name: T('Spot de lancement 30 s', 'Launch spot 30 s'), kind: 'vid', c: '#5e5ce6', cur: 2, vs: ['', '', ''], cm: [[], [], [C(1, 'pin', .5, .45, T('Ce plan est un peu long, on coupe ?', 'This shot is a bit long, shall we cut?'), 'Marie', 'open', { ts: 3.2 }), C(2, 'pin', .7, .7, T('Le logo arrive trop tard.', 'The logo comes in too late.'), 'Marie', 'open', { ts: 9.4 })]] },
      { id: 'voix', cl: 'Boutique Aurore', name: T('Voix off', 'Voice-over'), kind: 'aud', c: '#b57aa8', cur: 0, vs: [''], cm: [[C(1, 'pin', .26, .5, T('Le mot « automne » est avalé.', 'The word “autumn” is swallowed.'), 'Marie', 'open', { ts: 3.1 }), C(2, 'zone', .55, 0, T('Ce passage est trop rapide.', 'This passage is too fast.'), 'Marie', 'open', { w: .2, h: 1, ts: 6.6 })]] },
      { id: 'cat', fo: 'ete', cl: 'Boutique Aurore', name: T('Catalogue', 'Catalogue'), kind: 'cat', c: '#ff453a', cur: 1, vs: ['', ''], page: 0, pages: 4, cm: [[], [C(1, 'pin', .26, .3, T('Le prix manque sur cette photo.', 'The price is missing on this photo.'), 'Marie', 'open', { pg: 0 }), C(2, 'zone', .55, .12, T('Cette page est trop dense.', 'This page is too dense.'), 'Marie', 'open', { w: .36, h: .3, pg: 2 })]] },
      { id: 'logo', cl: 'Maison Verne', name: 'Logo', kind: 'logo', c: '#2fb7c4', cur: 0, vs: [''], cm: [[]] },
      { id: 'soldes', fo: 'hiver', cl: 'Boutique Aurore', name: T('Bannière soldes', 'Sale banner'), kind: 'img', c: '#ff9f0a', cur: 0, vs: [''], cm: [[]] }
    ];
    const F = [
      { id: 'ete', cl: 'Boutique Aurore', name: T('Campagne d’été', 'Summer campaign') },
      { id: 'hiver', cl: 'Boutique Aurore', name: T('Soldes d’hiver', 'Winter sale'), arch: true }
    ];
    const STATES = ['toReview', 'reviewed', 'approved', 'rejected'];
    const LABEL = { toReview: T('À reviewer', 'To review'), reviewed: T('Reviewé', 'Reviewed'), approved: T('Validé', 'Approved'), rejected: T('Rejeté', 'Rejected') };
    const find = (L, id) => L.find(x => x.id === id);
    const folder = p => p.fo ? find(F, p.fo) : null;
    const archived = p => !!(p.arch || folder(p)?.arch);
    // dernière décision ; sans décision, « reviewé » dès que le client a fait un retour
    const stateOf = (p, i = p.cur) => { const d = [...p.cm[i]].reverse().find(c => c.k === 'verdict'); if (d && d.v !== 'toReview') return d.v;
      const since = d ? p.cm[i].indexOf(d) : -1; return p.cm[i].some((c, j) => j > since && c.k !== 'verdict' && c.who === 'Marie') ? 'reviewed' : 'toReview'; };
    // états de départ
    find(P, 'cat').cm[1].push({ k: 'verdict', v: 'approved', who: 'Marie' });
    find(P, 'logo').cm[0].push({ k: 'verdict', v: 'rejected', who: 'Marie' });
    const st = { id: 'a2', tool: 'pin', pend: null, hi: null, q: '', play: false, t: 0, shut: new Set(), arch: false, menu: null };
    const cur = () => P.find(p => p.id === st.id), cms = () => cur().cm[cur().cur];
    const root = h('div', { class: 'tk t8' }), pj = h('section', { class: 'mfr-pj' }), cv = h('section', { class: 'mfr-cv' }), fb = h('aside', { class: 'mfr-fb' });
    let timer = 0; const stop = () => { clearInterval(timer); st.play = false; };
    const openCount = p => p.cm[p.cur].filter(c => c.st === 'open').length;
    const select = p => { if (st.id === p.id) { const k = 'v:' + p.id; st.shut.has(k) ? st.shut.delete(k) : st.shut.add(k); } else { stop(); st.id = p.id; st.pend = null; st.t = 0; } sfx.tick(); draw(); };
    const toggle = k => { st.shut.has(k) ? st.shut.delete(k) : st.shut.add(k); sfx.tick(); drawPj(); };
    const setState = v => { const p = cur(); if (stateOf(p) === v) return; cms().push({ k: 'verdict', v, who: T('Vous', 'You'), mine: 1 }); sfx.tick(); draw(); };
    const closeMenu = () => { st.menu?.remove(); st.menu = null; };
    // menu contextuel : [texte, action, coché, icône] ; null = séparateur
    const menu = (e, items) => { e.preventDefault(); e.stopPropagation(); closeMenu(); const r = root.getBoundingClientRect(), k = r.width / root.offsetWidth || 1;
      const m = h('div', { class: 'mfr-menu', role: 'menu' }, ...items.map(x => x ? h('button', { role: 'menuitem', onclick: ev => { ev.stopPropagation(); closeMenu(); x[1](); } }, x[2] ? ic('check') : x[3] ? ic(x[3], x[3]) : h('span', { class: 'mfr-ic' }), x[0]) : h('hr')));
      root.append(m); st.menu = m; m.style.left = Math.min((e.clientX - r.left) / k, root.offsetWidth - m.offsetWidth - 8) + 'px'; m.style.top = Math.max(8, Math.min((e.clientY - r.top) / k, root.offsetHeight - m.offsetHeight - 8)) + 'px'; };
    const move = (p, fo) => { p.fo = fo; p.arch = false; if (fo) { p.cl = find(F, fo).cl; st.shut.delete('f:' + fo); } sfx.tick(); draw(); };
    const archive = (p, on) => { p.arch = on; if (!on && folder(p)?.arch) p.fo = undefined; sfx.tick(); draw(); };
    const docMenu = p => e => menu(e, [...STATES.map(v => [LABEL[v], () => { st.id = p.id; setState(v); draw(); }, stateOf(p) === v, v]), null,
      ...F.filter(f => !f.arch).map(f => [T('Déplacer vers ', 'Move to ') + f.name, () => move(p, f.id), p.fo === f.id, 'folder']), [T('Hors projet', 'No project'), () => move(p, undefined), !folder(p)], null,
      archived(p) ? [T('Sortir des archives', 'Restore from archive'), () => archive(p, false), false, 'box'] : [T('Archiver', 'Archive'), () => archive(p, true), false, 'box']]);
    const dropOn = fn => ({ ondragover: e => { e.preventDefault(); e.currentTarget.classList.add('drop'); }, ondragleave: e => e.currentTarget.classList.remove('drop'), ondrop: e => { e.preventDefault(); e.currentTarget.classList.remove('drop'); const p = find(P, e.dataTransfer.getData('text/plain')); if (p) fn(p); } });
    const chev = open => ic(open ? 'down' : 'right', 'chev');
    const list = h('div', { class: 'mfr-list' });
    const found = p => !st.q || [p.name, p.cl, folder(p)?.name || ''].some(x => x.toLowerCase().includes(st.q.toLowerCase()));
    const docRow = (p, inside) => {
      const s = stateOf(p), on = st.id === p.id, n = p.cm.flat().filter(c => c.st === 'open').length, open = on && p.vs.length > 1 && !st.shut.has('v:' + p.id);
      list.append(h('button', { class: 'mfr-p' + (on ? ' on' : '') + (inside ? ' in' : ''), draggable: 'true', ondragstart: e => e.dataTransfer.setData('text/plain', p.id), oncontextmenu: docMenu(p), onclick: () => select(p) },
        h('i', { style: { background: p.c } }, ic(p.kind)), h('div', {}, h('b', {}, p.name), h('small', { class: s }, ic(s), LABEL[s], h('span', {}, ' · V' + (p.cur + 1)))), n ? h('span', { class: 'bd' }, n) : null, on && p.vs.length > 1 ? chev(open) : null));
      if (open) [...p.vs.keys()].reverse().forEach(i => { const v = stateOf(p, i), o = p.cm[i].filter(c => c.st === 'open').length;
        list.append(h('button', { class: 'mfr-v' + (p.cur === i ? ' on' : '') + (inside ? ' in' : ''), onclick: () => { stop(); p.cur = i; st.pend = null; st.t = 0; sfx.tick(); draw(); } }, ic(v, v), h('b', {}, 'V' + (i + 1)), p.vs[i] || '', o ? h('span', { class: 'bd' }, o) : null)); });
    };
    const folderRows = f => {
      const docs = P.filter(p => p.fo === f.id && !p.arch && found(p)); if (st.q && !docs.length && !f.name.toLowerCase().includes(st.q.toLowerCase())) return;
      const open = !!st.q || !st.shut.has('f:' + f.id), states = docs.map(p => stateOf(p)), worst = ['rejected', 'toReview', 'reviewed', 'approved'].find(v => states.includes(v));
      list.append(h('div', { class: 'mfr-f', role: 'button', tabindex: '0', onclick: () => toggle('f:' + f.id), onkeydown: e => { if (e.key === 'Enter') toggle('f:' + f.id); }, ...dropOn(p => move(p, f.id)),
        oncontextmenu: e => menu(e, [f.arch ? [T('Sortir des archives', 'Restore from archive'), () => { f.arch = false; draw(); }, false, 'box'] : [T('Archiver le projet', 'Archive project'), () => { f.arch = true; draw(); }, false, 'box']]) },
        chev(open), ic('folder', 'fo'), h('b', {}, f.name), worst ? ic(worst, worst) : null, h('small', {}, docs.length),
        f.arch ? null : h('button', { class: 'add', 'aria-label': T('Ajouter un document', 'Add a document'), title: T('Ajouter un document', 'Add a document'), onclick: e => { e.stopPropagation(); newItem(false, f.id); } }, ic('plus'))));
      if (open) docs.length ? docs.forEach(p => docRow(p, true)) : list.append(h('p', { class: 'mfr-empty' }, T('Aucun document', 'No document')));
    };
    const head2 = (key, icon2, label, open, extra = {}) => list.append(h('button', { class: 'mfr-cl', onclick: () => { if (key === 'arch') { st.arch = !st.arch; sfx.tick(); drawPj(); } else toggle(key); }, ...extra }, chev(open), ic(icon2), label));
    const drawList = () => {
      list.innerHTML = '';
      const act = P.filter(p => !folder(p) && !p.arch && found(p)), folders = F.filter(f => !f.arch);
      [...new Set([...folders.map(f => f.cl), ...act.map(p => p.cl)])].forEach(cl => {
        const open = !!st.q || !st.shut.has('c:' + cl);
        head2('c:' + cl, 'person', cl.toUpperCase(), open, dropOn(p => { p.cl = cl; move(p, undefined); }));
        if (open) { folders.filter(f => f.cl === cl).forEach(folderRows); act.filter(p => p.cl === cl).forEach(p => docRow(p, false)); }
      });
      const af = F.filter(f => f.arch), ad = P.filter(p => p.arch && !folder(p)?.arch && found(p)), open = !!st.q || st.arch;
      head2('arch', 'box', T('ARCHIVES', 'ARCHIVE'), open, dropOn(p => archive(p, true)));
      if (open) { af.forEach(folderRows); ad.forEach(p => docRow(p, false)); }
    };
    const search = h('input', { type: 'search', placeholder: T('Rechercher', 'Search'), 'aria-label': 'search', oninput: e => { st.q = e.target.value; drawList(); } });
    const brand = h('div', { class: 'mfr-brand' }, h('span', {}, 'm'), 'REVIEW');
    pj.append(brand, h('label', { class: 'mfr-search' }, ic('search'), search), list, h('div', { class: 'mfr-new' }, h('button', { class: 'tk-btn doc', onclick: () => newItem(false) }, ic('docAdd'), 'Document'), h('button', { class: 'tk-btn prj', onclick: () => newItem(true) }, ic('folderAdd'), T('Projet', 'Project'))));
    const drawPj = drawList;
    const timed = p => p.kind === 'vid' || p.kind === 'aud';
    const wave = () => h('div', { class: 'wave' }, ...Array.from({ length: 90 }, (_, i) => h('s', { class: i / 90 < st.t / 12 ? 'on' : '', style: { height: (i % 31 > 27 ? 3 : 12 + Math.abs(Math.sin(i * 1.7) * Math.cos(i * .37)) * 78) + '%' } })));
    const art = () => {
      const p = cur(), a = h('div', { class: 'mfr-art' + (p.cur === 0 && p.id === 'a2' ? ' v1' : '') + (p.kind === 'aud' ? ' son' : '') });
      a.append(p.kind === 'aud' ? wave() : p.kind === 'img' ? h('div', { class: 'poster' }, h('div', { class: 'mt' }), h('div', { class: 'sun' }), h('div', { class: 'ttl' }), h('div', { class: 'sub' })) : p.kind === 'vid' ? h('div', { class: 'vid' }, h('i'), ic('play')) : p.kind === 'cat' ? h('div', { class: 'cat' }, h('div'), h('div'), h('div'), h('div')) : p.kind === 'logo' ? h('div', { class: 'logo' }, h('div')) : h('div', { class: 'empty' }, T('Glissez une image, une vidéo, un son ou un PDF ici.', 'Drop an image, a video, audio or a PDF here.')));
      const show = c => p.kind !== 'vid' || Math.abs(st.t - c.ts) < 1.6;
      if (p.kind === 'cat') a.classList.add('pg' + ((p.page || 0) % 4));
      cms().forEach(c => { if (c.k === 'msg' || c.k === 'verdict' || (p.kind === 'cat' && (c.pg || 0) !== (p.page || 0))) return;
        if (c.k === 'zone') a.append(h('div', { class: 'mfr-zone' + (c.st === 'res' ? ' ok' : '') + (st.hi === c.n ? ' hi' : ''), style: { left: c.x * 100 + '%', top: c.y * 100 + '%', width: c.w * 100 + '%', height: c.h * 100 + '%' } }));
        a.append(h('div', { class: 'mfr-pin' + (c.st === 'res' ? ' ok' : '') + (st.hi === c.n ? ' hi' : '') + (show(c) ? '' : ' dim'), style: { left: (c.k === 'zone' ? c.x : c.x) * 100 + '%', top: (p.kind === 'aud' && c.k === 'zone' ? .08 : c.y) * 100 + '%' }, onclick: e => { e.stopPropagation(); st.hi = c.n; if (c.ts != null) { st.t = c.ts; } sfx.tick(); drawCv(); drawFb(); } }, String(c.n))); });
      if (st.pend) { const q = st.pend; if (q.k === 'zone') a.append(h('div', { class: 'mfr-zone', style: { left: q.x * 100 + '%', top: q.y * 100 + '%', width: q.w * 100 + '%', height: q.h * 100 + '%' } })); a.append(h('div', { class: 'mfr-pin pend', style: { left: q.x * 100 + '%', top: q.y * 100 + '%' } }, String(nextN()))); }
      let drag = null;
      a.addEventListener('pointerdown', e => { if (e.target.closest('.mfr-pin')) return; const r = a.getBoundingClientRect(); const x = clamp((e.clientX - r.left) / r.width, 0, 1), y = clamp((e.clientY - r.top) / r.height, 0, 1); drag = { x, y, r, moved: false }; a.setPointerCapture(e.pointerId); });
      a.addEventListener('pointermove', e => { if (!drag || st.tool !== 'zone') return; const x = clamp((e.clientX - drag.r.left) / drag.r.width, 0, 1), y = clamp((e.clientY - drag.r.top) / drag.r.height, 0, 1); drag.moved = true; const son = p.kind === 'aud'; st.pend = { k: 'zone', x: Math.min(x, drag.x), y: son ? 0 : Math.min(y, drag.y), w: Math.abs(x - drag.x), h: son ? 1 : Math.abs(y - drag.y) }; drawCv(true); });
      a.addEventListener('pointerup', () => { if (!drag) return; if (st.tool === 'pin' || !drag.moved || (st.pend && st.pend.w < .02)) { st.pend = { k: 'pin', x: drag.x, y: drag.y, ts: p.kind === 'vid' ? +st.t.toFixed(1) : undefined }; } else if (st.pend) st.pend.ts = p.kind === 'vid' ? +st.t.toFixed(1) : undefined; if (p.kind === 'aud' && st.pend) { st.t = st.pend.x * 12; st.pend.ts = +st.t.toFixed(1); } if (p.kind === 'cat' && st.pend) st.pend.pg = p.page || 0; drag = null; sfx.tick(); drawCv(); drawFb(); fb.querySelector('.mfr-rep input')?.focus(); });
      return a;
    };
    const nextN = () => Math.max(0, ...cms().filter(c => c.n != null && c.k !== 'msg').map(c => c.n)) + 1;
    const fmtT = s => '00:' + String(Math.floor(s)).padStart(2, '0');
    const turn = d => { const p = cur(); p.page = clamp((p.page || 0) + d, 0, p.pages - 1); st.pend = null; sfx.tick(); drawCv(); drawFb(); };
    const head = h('div', { class: 'mfr-head' });
    const drawHead = () => { const p = cur(), go = d => { const i = p.cur + d; if (i < 0 || i >= p.vs.length) return; stop(); p.cur = i; st.pend = null; st.t = 0; sfx.tick(); draw(); };
      head.innerHTML = ''; head.append(h('span', { class: 'nav' }, h('button', { 'aria-label': 'previous version', disabled: p.cur === 0 || null, onclick: () => go(-1) }, ic('left')), h('button', { 'aria-label': 'next version', disabled: p.cur >= p.vs.length - 1 || null, onclick: () => go(1) }, ic('right'))), h('span', { class: 'cap' }, h('i', { style: { background: p.c } }, ic(p.kind)), h('span', {}, h('b', {}, p.name + ' · V' + (p.cur + 1)), h('small', {}, p.cl))),
        h('button', { class: 'state ' + stateOf(p), title: T('État', 'Status'), onclick: e => { const r = e.currentTarget.getBoundingClientRect(); menu({ clientX: r.left, clientY: r.bottom + 4, preventDefault() {}, stopPropagation() { e.stopPropagation(); } }, STATES.map(v => [LABEL[v], () => setState(v), stateOf(cur()) === v, v])); } }, ic(stateOf(p)), LABEL[stateOf(p)], ic('down', 'chev'))); };
    const drawCv = () => {
      cv.innerHTML = ''; const p = cur();
      cv.append(h('div', { class: 'mfr-tools' }, h('button', { class: st.tool === 'pin' ? 'on' : '', title: T('Épingle', 'Pin'), 'aria-label': 'pin', onclick: () => { st.tool = 'pin'; drawCv(); } }, ic('pin')), h('button', { class: st.tool === 'zone' ? 'on' : '', title: T('Zone', 'Zone'), 'aria-label': 'zone', onclick: () => { st.tool = 'zone'; drawCv(); } }, ic('zone')), ...(p.pages > 1 ? [h('em'), h('button', { 'aria-label': 'previous page', onclick: () => turn(-1) }, ic('left')), h('span', {}, ((p.page || 0) + 1) + ' / ' + p.pages), h('button', { 'aria-label': 'next page', onclick: () => turn(1) }, ic('right'))] : [])), art());
      drawHead();
      if (timed(p)) { const D = 12, tl = h('div', { class: 'tl', onclick: e => { const r = e.currentTarget.getBoundingClientRect(); st.t = clamp((e.clientX - r.left) / r.width, 0, 1) * D; drawCv(); } }, h('i', { style: { width: st.t / D * 100 + '%' } }), ...cms().filter(c => c.ts != null).map(c => h('u', { style: { left: c.ts / D * 100 + '%' } })));
        cv.append(h('div', { class: 'mfr-pl' }, tl, h('div', { class: 'ct' }, h('b', {}, fmtT(st.t)), h('span', { class: 'tk-dim' }, '/ 00:12'), h('span', { class: 'tk-sp' }), h('button', { class: 'tk-ico', onclick: () => { st.t = Math.max(0, st.t - 1); drawCv(); } }, ic('back')), h('button', { class: 'play', 'aria-label': 'play', onclick: () => { if (st.play) { stop(); } else { st.play = true; if (st.t >= D) st.t = 0; timer = setInterval(() => { st.t += .1; if (st.t >= D) { st.t = D; stop(); } if (!root.isConnected) return stop(); drawCv(); }, 100); } drawCv(); } }, ic(st.play ? 'pause' : 'play')), h('button', { class: 'tk-ico', onclick: () => { st.t = Math.min(D, st.t + 1); drawCv(); } }, ic('fwd')), h('span', { class: 'tk-sp' }), h('span', { class: 'tk-dim' }, '1×'))));
      }
    };
    const drawFb = () => {
      fb.innerHTML = ''; const L = cms(), op = L.filter(c => c.st === 'open').length;
      fb.append(h('div', { class: 'mfr-fh' }, T('Retours', 'Feedback'), h('em', {}, String(op)), h('button', { class: 'tk-btn pri', onclick: send }, ic('send'), T('Envoyer', 'Send'))));
      const th = h('div', { class: 'mfr-th' });
      if (!L.length) th.append(h('p', { class: 'tk-dim', style: { padding: '10px 4px' } }, T('Cliquez sur l’image pour poser une épingle, ou tracez une zone.', 'Click the image to drop a pin, or draw a zone.')));
      L.forEach(c => { const me = c.mine || c.st === 'me';
        if (c.k === 'verdict') return th.append(h('div', { class: 'mfr-verdict ' + c.v }, ic(c.v), LABEL[c.v] + ' · ' + c.who));
        th.append(h('div', { class: 'mfr-m' + (me ? ' me' : '') }, h('div', { class: 'who' }, me ? c.who : [h('i', {}, c.who[0]), c.who]), h('div', { class: 'bub' }, c.t),
          c.k === 'msg' ? null : h('div', { class: 'meta' }, h('button', { onclick: () => { st.hi = st.hi === c.n ? null : c.n; if (c.ts != null) st.t = c.ts; if (c.pg != null) cur().page = c.pg; sfx.tick(); drawCv(); drawFb(); } }, ic('clock'), (c.k === 'zone' ? 'Zone ' : T('Épingle ', 'Pin ')) + c.n + (c.ts != null ? ' · ' + fmtT(c.ts) : c.pg != null ? ' · p. ' + (c.pg + 1) : '')), h('button', { class: 'tr', 'aria-label': 'delete', onclick: () => { cms().splice(cms().indexOf(c), 1); sfx.tick(); draw(); } }, ic('trash')),
            h('button', { class: 'st ' + (c.st === 'res' ? 'res' : 'open'), onclick: () => { c.st = c.st === 'res' ? 'open' : 'res'; sfx.tick(); draw(); } }, c.st === 'res' ? T('Résolu', 'Resolved') : T('Ouvert', 'Open'))))); });
      const inp = h('input', { placeholder: st.pend ? T('Commentaire sur l’épingle ', 'Comment on pin ') + nextN() + '…' : T('Répondre ou annoter…', 'Reply or annotate…'), 'aria-label': 'reply', onkeydown: e => { if (e.key === 'Enter') reply(inp); } });
      fb.append(th, h('div', { class: 'mfr-hint' }, st.pend ? (st.pend.k === 'zone' ? 'Zone ' : T('Épingle ', 'Pin ')) + nextN() : ''), h('div', { class: 'mfr-rep' }, inp, h('button', { class: 'mic', 'aria-label': 'dictate', title: T('Dicter', 'Dictate'), onclick: () => toast({ icon: icon('mREVIEW'), title: 'mREVIEW', body: T('Dans l’application, dictez votre commentaire au micro.', 'In the app, dictate your comment with the microphone.') }) }, ic('mic')), h('button', { 'aria-label': 'send', onclick: () => reply(inp) }, ic('up'))));
      requestAnimationFrame(() => { th.scrollTop = th.scrollHeight; });
    };
    const reply = inp => {
      const v = inp.value.trim(); if (!v) return; const p = st.pend; const L = cms();
      L.push(p ? { n: nextN(), k: p.k, x: p.x, y: p.y, w: p.w, h: p.h, ts: p.ts, pg: p.pg, t: v, who: T('Vous', 'You'), st: 'open', mine: 1 } : { n: nextN(), k: 'msg', t: v, who: T('Vous', 'You'), st: 'me' });
      const mine = L[L.length - 1]; if (p) { mine.k = p.k; } st.pend = null; sfx.tick(); draw();
      wait(reduced() ? 0 : 1600).then(() => { if (!root.isConnected) return; cms().push({ n: nextN(), k: 'msg', t: T('Parfait, merci !', 'Perfect, thanks!'), who: 'Marie', st: 'her' }); sfx.tick(); drawFb(); });
    };
    const send = () => { sfx.done(); toast({ icon: icon('mREVIEW'), title: 'mREVIEW', body: T(`Retours envoyés à Marie · ${cur().name} V${cur().cur + 1}.`, `Feedback sent to Marie · ${cur().name} V${cur().cur + 1}.`) }); };
    const scope = () => { const f = folder(cur()), n = f ? P.filter(p => p.fo === f.id && !archived(p)).length : 0;
      return f ? T(`Le client voit tous les documents du projet « ${f.name} » (${n}), leurs versions et leurs retours. Rien d’autre.`, `The client sees every document in “${f.name}” (${n}), with versions and feedback. Nothing else.`) : T('Le client voit ce document, ses versions et ses retours. Rien d’autre.', 'The client sees this document, its versions and its feedback. Nothing else.'); };
    const invite = () => dialog(root, T('Inviter', 'Invite'), h('div', {}, h('p', { class: 'mfr-scope' }, scope()), h('p', {}, T('Navigateur : votre client ouvre le lien, sans rien installer ni créer de compte. Une session mREVIEW chiffrée de bout en bout démarre.', 'Browser: your client opens the link, with nothing to install and no account. An end-to-end encrypted mREVIEW session starts.')), h('input', { class: 'tk-in', style: { width: '100%', marginTop: '10px' }, readonly: true, value: 'http://review.example.org:47800/#c=482913&k=Zr8Kq…' })), [T('Fermer', 'Close')], [T('Copier le lien', 'Copy link'), 'pri', () => toast({ icon: icon('mREVIEW'), title: 'mREVIEW', body: T('Lien copié.', 'Link copied.') })]);
    const newItem = (project, into) => { let nm = '', kd = 'img';
      const f = h('div', { style: { display: 'flex', flexDirection: 'column', gap: '10px' } }, h('input', { class: 'tk-in', placeholder: project ? T('Nom du projet', 'Project name') : T('Nom du document', 'Document name'), oninput: e => nm = e.target.value, 'aria-label': 'name' }),
        project ? null : h('select', { class: 'tk-sel', onchange: e => kd = e.target.value, 'aria-label': 'kind' }, h('option', { value: 'img' }, T('Image', 'Image')), h('option', { value: 'vid' }, T('Vidéo', 'Video')), h('option', { value: 'aud' }, 'Audio'), h('option', { value: 'cat' }, 'PDF')));
      dialog(root, project ? T('Nouveau projet', 'New project') : T('Nouveau document', 'New document'), f, [T('Annuler', 'Cancel')], [T('Créer', 'Create'), 'pri', () => {
        const id = 'n' + Date.now();
        if (project) { F.push({ id, cl: cur().cl, name: nm || T('Sans titre', 'Untitled') }); st.shut.delete('c:' + cur().cl); drawPj(); return; }
        P.push({ id, fo: into, cl: into ? find(F, into).cl : cur().cl, name: nm || T('Sans titre', 'Untitled'), kind: kd, c: { img: '#ff9f0a', vid: '#5e5ce6', aud: '#b57aa8', cat: '#ff453a' }[kd], cur: 0, vs: [''], cm: [[]] });
        stop(); st.id = id; st.pend = null; if (into) st.shut.delete('f:' + into); draw(); }]); };
    const draw = () => { closeMenu(); drawPj(); drawCv(); drawFb(); };
    root.addEventListener('pointerdown', e => { if (st.menu && !st.menu.contains(e.target)) closeMenu(); });
    root.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
    root.append(bar(app, w, head, h('span', { class: 'tk-sp' }), h('button', { class: 'tk-btn pri', onclick: invite }, ic('plus'), T('Inviter', 'Invite'))), h('div', { class: 'mfr', style: { flex: 1 } }, pj, cv, fb));
    draw(); w.el.addEventListener('close', stop); return root;
  });
}
