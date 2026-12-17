/* Réplique interactive de mPIXELS (appli invitée) : interface Leisure. On choisit un module de style sur la roue, on forge, quatre propositions arrivent.
   Les images sont de vraies vignettes de l'appli ; rien n'est généré dans le navigateur. */
import { css, h, T, win, bar, toast, icon, sfx, wait, reduced } from './tk.js';
const CSS = 'css/demos/mPIXELS.css', IMG = (m, i) => `assets/demos/mPIXELS/${m}-${i}.webp`;
const MODS = [
  ['dessin-anime', T('Dessin animé', 'Cartoon'), '1940-1999'], ['comics-moderne', 'Comics US', '1970-2010'], ['ligne-claire', T('Ligne claire', 'Clear line'), '1950-1990'],
  ['pixel-art-90s', 'Pixel art 90-2000', '1990-2000'], ['peinture-matte-90s', T('Peinture mate', 'Matte painting'), '1990-1999'], ['isometrique-25d', T('Isométrique 2.5D', 'Isometric 2.5D'), '1985-2005'],
  ['vecteur-plat', T('Vecteur plat', 'Flat vector'), '1920-2020'], ['fiche-personnage', T('Fiche personnage', 'Character sheet'), '1990-2020']
];
const KINDS = [['👤', T('Personnage', 'Character')], ['📦', T('Objet', 'Object')], ['⛰', T('Lieu', 'Place')]];
export function open(app) {
  css(CSS);
  return win(app, 1040, 700, w => {
    const st = { m: 0, k: 0, ui: 'leisure', busy: false, res: null, pick: 0 };
    const root = h('div', { class: 'tk mpx' }), body = h('div', { class: 'mpx-body' });
    const seg = () => h('div', { class: 'mpx-seg' }, ...[['leisure', 'Leisure'], ['expert', T('Experte', 'Expert')]].map(([k, l]) => h('button', { class: st.ui === k ? 'on' : '', onclick: () => {
      if (k === 'expert') { sfx.tick(); toast({ icon: icon('mPIXELS'), title: 'mPIXELS', body: T('L’interface Experte (recettes, rendus, variantes) est dans l’appli.', 'The Expert interface (recipes, renders, variants) is in the app.') }); return; } } }, l)));
    const forge = async () => {
      if (st.busy) return; st.busy = true; st.res = null; sfx.click(); draw();
      for (let i = 1; i <= 4; i++) { await wait(reduced() ? 0 : 650); if (!root.isConnected) return; const p = root.querySelector('.mpx-forge small'); if (p) p.textContent = `${i}/4`; }
      st.busy = false; st.res = MODS[st.m][0]; st.pick = 0; sfx.done();
      toast({ icon: icon('mPIXELS'), title: 'mPIXELS', body: T('Quatre propositions sont prêtes.', 'Four proposals are ready.') }); draw();
    };
    const stage = () => {
      const [id, name, era] = MODS[st.m];
      return h('div', { class: 'mpx-stage' },
        h('div', { class: 'mpx-kinds' }, ...KINDS.map(([g, l], i) => h('button', { class: 'mpx-kind' + (st.k === i ? ' on' : ''), onclick: () => { st.k = i; sfx.tick(); draw(); } }, h('span', {}, g), l))),
        h('div', { class: 'mpx-arch' }, h('img', { src: IMG(id, 0), alt: name, draggable: 'false' }), st.busy ? h('div', { class: 'mpx-veil' }, h('i'), h('i'), h('i')) : null),
        h('button', { class: 'mpx-forge' + (st.busy ? ' busy' : ''), onclick: forge, 'aria-label': T('Forger', 'Forge') }, h('b', {}, st.busy ? T('Ça forge…', 'Forging…') : T('Forger', 'Forge')), h('small', {}, st.busy ? '0/4' : T('4 propositions', '4 proposals'))),
        h('div', { class: 'mpx-cap' }, h('h2', {}, name), h('div', {}, `${era} · ${T('module', 'module')} ${st.m + 1} ${T('sur', 'of')} ${MODS.length}`)));
    };
    const wheel = () => h('div', { class: 'mpx-wheel' }, ...MODS.map(([id, name], i) => h('button', { class: 'mpx-th' + (st.m === i ? ' on' : ''), title: name, 'aria-label': name, onclick: () => { if (st.busy) return; st.m = i; st.res = null; sfx.tick(); draw(); } }, h('img', { src: IMG(id, 0), alt: '', draggable: 'false' }))));
    const results = () => h('div', { class: 'mpx-res' }, h('div', { class: 'mpx-rh' }, h('b', {}, T('Propositions', 'Proposals')), h('span', { class: 'tk-sp' }),
        h('button', { class: 'tk-btn', onclick: () => { st.res = null; sfx.tick(); draw(); } }, T('Retour', 'Back')),
        h('button', { class: 'tk-btn pri', onclick: () => { sfx.done(); toast({ icon: icon('mPIXELS'), title: 'mPIXELS', body: T(`Proposition ${'ABCD'[st.pick]} exportée en PNG 2048 px.`, `Proposal ${'ABCD'[st.pick]} exported as a 2048 px PNG.`) }); } }, T('Exporter (.PNG)', 'Export (.PNG)'))),
      h('div', { class: 'mpx-grid' }, ...[0, 1, 2, 3].map(i => h('button', { class: 'mpx-card' + (st.pick === i ? ' on' : ''), onclick: () => { st.pick = i; sfx.tick(); draw(); } },
        h('img', { src: IMG(st.res, i), alt: '', draggable: 'false' }), h('span', {}, T('Proposition ', 'Proposal ') + 'ABCD'[i]), st.pick === i ? h('em', {}, '✓ ' + T('Choisie', 'Chosen')) : null))));
    const draw = () => { body.replaceChildren(...(st.res ? [results()] : [stage(), wheel()])); };
    root.append(bar(app, w, h('span', { class: 'tk-sp' }), seg(), h('span', { class: 'tk-sp' }), h('span', { class: 'tk-dim' }, T('● Prêt · Local', '● Ready · Local'))), body);
    draw(); return root;
  });
}
