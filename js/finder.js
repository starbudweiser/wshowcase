/* Finder : catalogue des applis (catégories, à l'honneur, cartes, fiche à droite). */
import { S, appById, icon, spaceById } from './core.js';
import { h, brand } from './util.js';
import { t, lang, tag, sname, feats } from './i18n.js';
import { sfx } from './audio.js';
import * as wm from './wm.js';
import { launch, download, repoUrl } from './apps.js';
import * as tour from './tour.js';

const finders = new Set();
addEventListener('keydown', e => {
  if (e.altKey || e.metaKey || e.ctrlKey || e.shiftKey || e.defaultPrevented) return;
  const t = e.target; if (t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable)) return;
  if (document.querySelector('.dkpop')) return;
  const w = [...finders].find(f => f.el && f.el.classList.contains('active')); if (w && w.onKey) w.onKey(e);
});
const verCache = {};
async function version(app) {
  if (!app.download) return null;
  if (verCache[app.id]) return verCache[app.id];
  try {
    const c = sessionStorage.getItem('wsc.v.' + app.id); if (c) return (verCache[app.id] = c);
    const r = await fetch(`https://api.github.com/repos/${S.owner}/${app.repo}/releases/latest`);
    if (!r.ok) throw 0; const j = await r.json(); const v = String(j.tag_name || '').replace(/^v/, '');
    if (v) { sessionStorage.setItem('wsc.v.' + app.id, v); return (verCache[app.id] = v); }
  } catch {}
  return app.version || null;
}

/* Catégories : les dossiers d'apps.json, plus le reste de chaque bureau. */
function catsOf(sp) {
  const cats = (sp.folders || []).map(f => ({ id: sp.id + '/' + f.id, name: sname(f.name.fr.length > 22 && f.short ? { name: f.short } : f), color: f.color, apps: f.apps.map(appById).filter(a => a && a.space === sp.id) }));
  const used = new Set(cats.flatMap(c => c.apps));
  const rest = S.apps.filter(a => a.space === sp.id && !used.has(a));
  if (rest.length) cats.push({ id: sp.id + '/rest', name: cats.length ? t('f.other') : spaceName(sp), color: '#8a8f99', apps: rest });
  return cats;
}
const spaceName = sp => sname(sp).replace(' Mac Toolkit', '');
const dot = c => h('i', { class: 'fdot', style: { '--c': c.color } });
const kindOf = a => a.kind === 'menubar' ? t('f.kindMenu') : t('f.kindApp');
const img = (id, lazy = true) => h('img', { src: icon(id), alt: '', loading: lazy ? 'lazy' : 'eager', draggable: 'false' });
const shotSrc = a => `assets/shots/${lang() === 'fr' ? 'fr' : 'en'}/${a.id}_1.webp`;
const shotBox = (a, extra = {}) => h(extra.onclick ? 'button' : 'div', { class: 'fshot', ...extra },
  a.shots ? h('img', { src: shotSrc(a), alt: a.id, draggable: 'false' }) : h('img', { class: 'noshot', src: icon(a.id), alt: '', draggable: 'false' }));

export function open(o = {}) {
  const sel = o.select ? appById(o.select) : null;
  const id = o.fresh ? `finder:${Date.now()}` : `finder:${S.cur}`;
  const existing = wm.wins.get(id);
  if (existing && sel) { existing.st.cat = sel.space; existing.st.sel = sel.id; existing.st.q = ''; existing.render(); }
  return wm.open({ id, appId: 'finder', title: 'Finder', w: 1260, h: 676, x: o.fresh ? undefined : Math.round((S.W - 1260) / 2), y: o.fresh ? undefined : Math.max(84, Math.round((S.H - 676) / 2)), minw: 860, minh: 460, bare: true, cls: 'fwin',
    onclose: w => finders.delete(w),
    build: w => {
      const st = w.st = { cat: sel ? sel.space : S.cur, sel: sel ? sel.id : null, q: '' };
      const all = S.spaces.map(sp => ({ sp, cats: catsOf(sp) }));
      const search = h('input', { type: 'search', class: 'fsearch', placeholder: t('f.search'), 'aria-label': t('f.search'), oninput: e => { st.q = e.target.value; w.render(); main.scrollTop = 0; } });
      const side = h('nav', { class: 'fside', 'aria-label': t('f.spaces') });
      const main = h('div', { class: 'fmain' });
      const fiche = h('aside', { class: 'finsp' });
      const root = h('div', { class: 'fnd', tabindex: '0' }, h('div', { class: 'ftb', 'data-drag': '' }, wm.lights(w), h('b', { class: 'ft' }, t('f.apps')), search), side, main, fiche);
      let cards = [];
      const launchSel = () => st.sel && launch(st.sel);
      const paint = () => {
        cards.forEach(c => { const on = c.dataset.app === st.sel; c.classList.toggle('on', on); c.setAttribute('aria-selected', on); });
        renderInsp(fiche, st.sel ? appById(st.sel) : null, launchSel);
      };
      const select = (id2, el) => {
        st.sel = id2; sfx.tick(); paint();
        const c = el || cards.find(x => x.dataset.app === id2); if (c) reveal(main, c);
      };
      const card = (a, featured) => {
        const txt = h('span', {}, h('b', { html: brand(a.id, a.accent) }), h('small', {}, tag(a)));
        const el = h('button', { class: featured ? 'fc' : 'fapp', role: 'option', 'data-app': a.id, onclick: () => select(a.id, el), ondblclick: () => launch(a.id) },
          featured ? [shotBox(a), h('span', { class: 'fhead' }, img(a.id), txt)] : [img(a.id), txt], a.guest ? h('i', { class: 'fguest' }, t('f.guest')) : null);
        return el;
      };

      w.render = () => {
        const q = st.q.trim().toLowerCase();
        const match = a => !q || a.id.toLowerCase().includes(q) || tag(a).toLowerCase().includes(q);
        const inScope = c => q || st.cat === 'all' || c.id === st.cat || c.id.startsWith(st.cat + '/');
        const groups = all.flatMap(x => x.cats).filter(inScope).map(c => [c, c.apps.filter(match)]).filter(g => g[1].length);
        const list = groups.flatMap(g => g[1]);
        if (!list.some(a => a.id === st.sel)) st.sel = list[0] ? list[0].id : null;
        /* barre latérale */
        const nav = (cid, label, n, c) => h('button', { class: 'si' + (st.cat === cid && !q ? ' on' : ''), onclick: () => { st.cat = cid; st.q = search.value = ''; sfx.tick(); w.render(); main.scrollTop = 0; } }, c ? dot(c) : null, label, h('em', {}, n));
        const sy = side.scrollTop;
        side.replaceChildren(nav('all', t('f.all'), S.apps.length), ...all.flatMap(({ sp, cats }) => [h('div', { class: 'sh' }, spaceName(sp)),
          nav(sp.id, t('f.allOf', { s: spaceName(sp) }), S.apps.filter(a => a.space === sp.id).length),
          ...(cats.length > 1 ? cats.map(c => nav(c.id, c.name, c.apps.length, c)) : [])]));
        side.scrollTop = sy;
        /* catalogue */
        const feat = !q && (st.cat === 'all' || !st.cat.includes('/')) ? list.filter(a => a.featured) : [];
        cards = [...feat.map(a => card(a, true))];
        const parts = feat.length ? [h('h2', {}, t('f.featured')), h('div', { class: 'ffeat', role: 'listbox' }, cards.slice())] : [];
        for (const [c, apps] of groups) {
          const els = apps.map(a => card(a)); cards.push(...els);
          parts.push(h('h2', {}, c.name), h('div', { class: 'fcards', role: 'listbox' }, els));
        }
        main.replaceChildren(...(parts.length ? parts : [h('p', { class: 'fempty' }, t('f.empty'))]));
        paint();
      };
      /* flèches et Entrée : actives dès que ce Finder est la fenêtre active (pas besoin de cliquer dedans d'abord) */
      w.onKey = e => {
        if (!cards.length) return;
        const i = Math.max(0, cards.findIndex(c => c.dataset.app === st.sel && c.classList.contains('fapp')));
        const grid = cards.filter(c => c.classList.contains('fapp')), g = Math.max(0, grid.findIndex(c => c.dataset.app === st.sel));
        const cols = getComputedStyle(grid[0].parentElement).gridTemplateColumns.split(' ').length;
        const go = n => { const c = grid[Math.max(0, Math.min(grid.length - 1, n))]; e.preventDefault(); select(c.dataset.app, c); };
        if (e.key === 'ArrowRight') go(g + 1); else if (e.key === 'ArrowLeft') go(g - 1);
        else if (e.key === 'ArrowDown') go(g + cols); else if (e.key === 'ArrowUp') go(g - cols);
        else if (e.key === 'Home') go(0); else if (e.key === 'End') go(grid.length - 1);
        else if (e.key === 'Enter') { e.preventDefault(); launchSel(); }
      };
      finders.add(w); w.render();
      return root;
    } });
}

/* Fait défiler seulement le catalogue : scrollIntoView ferait aussi glisser les bureaux voisins. */
function reveal(box, el) {
  const a = el.getBoundingClientRect(), b = box.getBoundingClientRect(), k = b.height / box.offsetHeight || 1;
  if (a.top < b.top) box.scrollBy({ top: (a.top - b.top) / k - 8, behavior: 'smooth' });
  else if (a.bottom > b.bottom) box.scrollBy({ top: (a.bottom - b.bottom) / k + 8, behavior: 'smooth' });
}

function renderInsp(el, app, launchSel) {
  el.replaceChildren(); if (!app) return;
  const verEl = h('span', {}, app.version ? ` · ${t('f.ver')} ${app.version}` : '');
  version(app).then(v => { if (v) verEl.textContent = ` · ${t('f.ver')} ${v}`; });
  const sp = spaceById(app.space), cat = catsOf(sp).find(c => c.apps.includes(app));
  const f = feats(app);
  el.append(
    shotBox(app, app.shots ? { onclick: () => tour.open(app), 'aria-label': t('f.shots') } : {}),
    h('div', { class: 'fhead' }, img(app.id, false), h('div', {}, h('h3', { html: brand(app.id, app.accent) }), h('div', { class: 'k' }, cat ? dot(cat) : null, cat ? cat.name : sname(sp)))),
    h('div', { class: 'finfo' },
      app.featured ? h('div', { class: 'k' }, '★ ' + t('f.featured')) : null,
      app.guest ? h('div', { class: 'k' }, '✦ ' + t('f.guestNote')) : null,
      h('p', {}, tag(app)),
      f.length ? h('ul', {}, f.map(x => h('li', {}, x))) : null,
      h('div', { class: 'k' }, h('span', {}, kindOf(app), verEl)),
      h('div', { class: 'k' }, app.demo ? t('f.demoLive') : t('f.demoTour')),
      app.hub ? h('div', { class: 'k' }, '★ ' + t('f.hubRole')) : null,
      app.tier === 'demo' ? h('div', { class: 'k' }, t('f.tierDemo')) : null,
      app.src === false ? null : h('div', { class: 'k' }, h('a', { href: repoUrl(app), target: '_blank', rel: 'noopener' }, t('f.source') + ' · GitHub ›'))),
    h('div', { class: 'facts' },
      h('button', { class: 'btn pri', onclick: launchSel }, t('f.try')),
      h('button', { class: 'btn', disabled: !app.shots, onclick: () => tour.open(app) }, t('f.shots')),
      app.download ? h('button', { class: 'btn', onclick: () => download(app) }, t('f.download'))
        : h('button', { class: 'btn', disabled: true }, t('f.soonShort'))));
}
