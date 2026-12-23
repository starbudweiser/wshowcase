/* Réplique interactive d'eSLIFY 2.1.2 (modèle sHADEX : bandeau Plugins / Historique, trois panneaux, grain mat, thème Sable / Sombre) :
   statut de chaque plugin, « Ce qui va changer » avant d'écrire, compactage des FormID avec pex facultatif, vue Fait, Historique avec annulation, réglages.
   Les plugins sont des exemples fictifs : aucun fichier n'est lu, rien n'est téléchargé. */
import { h, brand, T, wm, sfx, icon, toast, css, wait, num } from './kit.js';
import { setLang, lang } from '../i18n.js';

const DATA = '/Users/Shared/Skyrim Special Edition/Data';
const VANILLA = 'Skyrim.esm, Update.esm, Dawnguard.esm, HearthFires.esm, Dragonborn.esm';
const hx = (v, w = 3) => '0x' + v.toString(16).toUpperCase().padStart(w, '0');
/* nom, statut (esl, ok, cmp, imp), enregistrements propres, FormID min, max, déplacés, plugins dépendants [nom, références], scripts, appels GetFormFromFile, visages et voix, maîtres en plus */
const FILES = () => [
  ['1AncientImperial.esp', 'esl', 26, 0x800, 0x819], ['1FalconerArmor.esp', 'esl', 18, 0x800, 0x811], ['3BBB.esp', 'esl', 40, 0x800, 0x827],
  ['Biggie Traits - Immersive Interactions.esp', 'esl', 12, 0x800, 0x80B],
  ['DeadlySpellImpacts.esp', 'ok', 41, 0x800, 0x828],
  ['FISS.esp', 'cmp', 3, 0x800, 0x1D99, 1],
  ['HearthfireMultiKid.esp', 'cmp', 214, 0x800, 0x2F1A, 207, [], [], 0, 6],
  ['ImmersiveInteractions.esp', 'cmp', 98, 0x800, 0x24BC6A, 87, [['Biggie Traits - Immersive Interactions.esp', 64]], ['DPA_PlayerAliasScript.pex', 'LA_PlayerAliasScript.pex', '_Camp_InstinctsEffects.pex', 'simplyknockmainscript.pex'], 7, 0, ', Dynamic Activation Key.esp'],
  ['Landlord.esp', 'cmp', 70, 0x800, 0x3A41, 66, [], ['LandlordQuestScript.pex', 'LandlordRentScript.pex'], 3],
  ['Missives.esp', 'imp', 2931, 0x800, 0x1F3C2],
  ['PC Head Tracking - MCM.esp', 'cmp', 340, 0x800, 0x9C55, 333],
  ['UIExtensions.esp', 'cmp', 12, 0x800, 0x1A07, 1]
].map(([n, st, rec, lo, hi, moved = 0, deps = [], scripts = [], calls = 0, faces = 0, more = '']) => ({ n, st, rec, lo, hi, moved, deps, scripts, calls, faces, masters: VANILLA + more, ver: st === 'esl' || st === 'ok' ? '1.71' : '1.70' }));
const EDIDS = ['AR_Shrines', 'AR_PetDog', 'AR_Bards', 'AR_Innkeeper', 'AR_Sleep', 'AR_Weather'];
const KIND = () => ({ esl: [T('déjà ESL', 'already ESL'), 'off'], ok: [T('éligible', 'eligible'), 'ok'], cmp: [T('à compacter', 'to compact'), 'wn'], imp: [T('impossible', 'impossible'), 'dg'] });
const after = f => [0x800, 0x800 + f.rec - 1];
const pad = n => String(n).padStart(2, '0');
const now = () => { const d = new Date(); return pad(d.getHours()) + ':' + pad(d.getMinutes()); };

/** Feuille modale plate au-dessus de la fenêtre (Échap ferme, Tab reste dans la feuille). */
function sheet(root, { title, body, foot, width = 440 }) {
  const prev = document.activeElement;
  const card = h('div', { class: 'x-sheet', role: 'dialog', 'aria-modal': 'true', 'aria-label': title || 'eSLIFY', style: { width: width + 'px' } }, title ? h('div', { class: 'x-st' }, title) : null, body, foot ? h('div', { class: 'x-sf' }, foot) : null);
  const back = h('div', { class: 'x-back' }, card);
  const close = () => { back.remove(); (prev && prev.isConnected && prev !== document.body ? prev : root).focus({ preventScroll: true }); };
  back.addEventListener('keydown', e => {
    if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); close(); }
    else if (e.key === 'Tab') { const f = [...card.querySelectorAll('button:not(:disabled)')]; if (!f.length) return; const i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { f[f.length - 1].focus(); e.preventDefault(); } else if (!e.shiftKey && i === f.length - 1) { f[0].focus(); e.preventDefault(); } }
  });
  root.append(back);
  (card.querySelector('.acc:not(:disabled)') || card.querySelector('button')).focus({ preventScroll: true });
  return { close, card };
}

export function open(app) {
  css('css/demos/eSLIFY.css');
  return wm.open({ id: 'app:' + app.id, appId: app.id, title: app.id, w: 1180, h: 720, minw: 980, minh: 580, bare: true, cls: 'socle', onclose: w => { w.dead = true; },
    build: w => {
      let files = FILES(), sel = 'ImmersiveInteractions.esp', view = 'plugins', done = null, busy = false, pex = false, pexBusy = false, backup = true, legible = false, size = 100, showAll = false;
      let sand = document.documentElement.dataset.theme === 'light';
      const ops = [];
      const root = h('div', { class: 'eslify' + (sand ? ' sand' : ' dark'), tabindex: '-1' });
      const page = h('div', { class: 'e-page' });
      const segP = h('button', { role: 'tab', onclick: () => go('plugins') }, 'Plugins');
      const segH = h('button', { role: 'tab', onclick: () => go('history') }, T('Historique', 'History'));
      const themeBtn = h('button', { class: 'e-tbtn', onclick: () => { sand = !sand; root.classList.toggle('sand', sand); root.classList.toggle('dark', !sand); drawTheme(); sfx.tick(); } });
      const drawTheme = () => { themeBtn.textContent = sand ? T('☾ Sombre', '☾ Dark') : T('☀ Sable', '☀ Sand'); };
      root.append(h('div', { class: 'e-band', 'data-drag': '' }, wm.lights(w), h('div', { class: 'e-brand' }, h('b', { html: brand(app.id, app.accent) }), h('small', {}, '2.1.2')),
        h('div', { class: 'e-seg', role: 'tablist' }, segP, segH), h('div', { class: 'e-bright' }, themeBtn, h('button', { class: 'e-tbtn', onclick: () => settings() }, T('Réglages', 'Settings')))), page);
      function go(v) { if (view === v) return; view = v; sfx.tick(); paint(); }

      const K = KIND();
      const cur = () => files.find(f => f.n === sel);
      const ready = f => f.st === 'ok' || (f.st === 'cmp' && (pex || !f.scripts.length));
      const targets = () => files.filter(ready);
      const count = st => files.filter(f => f.st === st).length;
      const btn = (label, cls, fn, dis) => h('button', { class: 'sbtn ' + cls, disabled: !!dis, onclick: fn }, label);
      const head = (title, sub, ...btns) => h('div', { class: 'e-head' }, h('h2', {}, title), h('span', { class: 'e-sub' }, sub), h('div', { class: 'e-btns' }, ...btns));
      const step = (i, title, n, body, extra, cls = '') => h('div', { class: 'e-step ' + cls, style: { '--i': i } }, h('i', { class: 'e-num' }, cls.includes('done') ? '✓' : String(i)), h('div', { class: 'e-sb' }, h('div', { class: 'e-stt' }, h('b', {}, title), n != null ? h('em', {}, num(n)) : null), body ? h('p', {}, body) : null, ...(extra || [])));

      /* ---- page Plugins ---- */
      function listPanel() {
        const list = h('div', { class: 'e-list', role: 'listbox', tabindex: '0', 'aria-label': 'Plugins' });
        files.forEach(f => list.append(h('button', { class: 'e-row' + (f.n === sel ? ' on' : ''), role: 'option', 'aria-selected': f.n === sel, title: f.n, onclick: () => { sel = f.n; showAll = false; sfx.tick(); paint(); } },
          h('span', { class: 'e-dot ' + K[f.st][1] }), h('span', { class: 'e-n' }, f.n), h('small', {}, K[f.st][0]))));
        list.addEventListener('keydown', e => { if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return; e.preventDefault(); const i = files.findIndex(f => f.n === sel), j = Math.max(0, Math.min(files.length - 1, i + (e.key === 'ArrowDown' ? 1 : -1))); sel = files[j].n; sfx.tick(); paint(); page.querySelector('.e-list')?.focus(); });
        return h('section', { class: 'e-pan e-left' }, h('div', { class: 'e-cap' }, 'Skyrim Special Edition · Data'), list);
      }
      function planPanel() {
        const f = cur(), op = done && f && done.find(o => o.f.n === f.n);
        if (op) return donePanel(op);
        const body = h('div', { class: 'e-plan' });
        if (!f) body.append(h('p', { class: 'e-mut' }, T('Choisissez un plugin dans la liste.', 'Pick a plugin in the list.')));
        else if (f.st === 'esl') body.append(h('div', { class: 'e-ecard' }, h('b', {}, T('Rien à faire', 'Nothing to do')), h('p', {}, T('Ce plugin est déjà marqué ESL.', 'This plugin is already flagged ESL.'))));
        else if (f.st === 'imp') body.append(h('div', { class: 'e-ecard dg' }, h('b', {}, T('Ce plugin ne peut pas devenir léger', 'This plugin cannot become light')), h('p', {}, T(`Il a ${num(f.rec)} enregistrements propres : un plugin léger en accepte 2048 au plus.`, `It has ${num(f.rec)} records of its own: a light plugin accepts 2048 at most.`))));
        else if (f.st === 'ok') body.append(step(1, T('Marquer ESL', 'Flag ESL'), null, T('Drapeau ESL posé dans l’en-tête du plugin. Ses FormID sont déjà dans la plage légère.', 'ESL flag set in the plugin’s header. Its FormIDs are already in the light range.')));
        else {
          const [a, b] = after(f), kept = f.rec - f.moved, rows = Array.from({ length: Math.min(f.moved, showAll ? 6 : 3) }, (_, i) => h('div', { class: 'e-map' }, h('span', {}, hx((f.hi > 0xFFFF ? 0x590B : f.hi - f.moved + 1) + i, 4)), h('span', {}, '→ ' + hx(a + kept + i)), h('span', {}, EDIDS[i % EDIDS.length] + ' (GLOB)')));
          body.append(
            step(1, T('Renuméroter les FormID du plugin', 'Renumber the plugin’s FormIDs'), f.moved, T(`${num(f.moved)} enregistrements passent dans la plage des plugins légers (${hx(a + kept)} à ${hx(b)}).${kept ? ` Les ${num(kept)} qui y sont déjà gardent leur numéro.` : ''}`, `${num(f.moved)} records move into the light plugin range (${hx(a + kept)} to ${hx(b)}).${kept ? ` The ${num(kept)} already in it keep their numbers.` : ''}`),
              [h('div', { class: 'e-maps' }, rows), f.moved > 3 && !showAll ? h('button', { class: 'e-link', onclick: () => { showAll = true; sfx.tick(); paint(); } }, T(`Voir les ${num(f.moved)}…`, `Show all ${num(f.moved)}…`)) : null]),
            step(2, T('Mettre à jour les plugins qui en dépendent', 'Update the plugins that depend on it'), f.deps.length, f.deps.length ? f.deps.map(([n, r]) => T(`${n} : ${r} références`, `${n}: ${r} references`)).join(' · ') : T('Aucun plugin de la liste n’en dépend.', 'No plugin in the list depends on it.')),
            f.scripts.length ? step(3, T('Mettre à jour les scripts Papyrus', 'Update the Papyrus scripts'), f.scripts.length, pex ? T(`${f.calls} appels GetFormFromFile dans ${f.scripts.length} scripts.`, `${f.calls} GetFormFromFile calls in ${f.scripts.length} scripts.`) : T(`${f.scripts.length} scripts demandent ses FormID par leur numéro. Il faut l’outil facultatif pex pour les corriger : sans lui, ce plugin n’est pas compacté.`, `${f.scripts.length} scripts ask for its FormIDs by number. The optional pex tool is needed to fix them: without it, this plugin is not compacted.`),
              pex ? [h('div', { class: 'e-maps' }, f.scripts.map(s => h('div', { class: 'e-map one' }, s)))] : [h('div', { class: 'e-row2' }, btn(pexBusy ? T('Téléchargement…', 'Downloading…') : T('Installer pex…', 'Install pex…'), 'acc', () => installPex(), pexBusy), h('small', {}, T('cecell · GPL-3.0 · téléchargé depuis GitHub, empreinte vérifiée', 'cecell · GPL-3.0 · downloaded from GitHub, checksum verified')))], pex ? '' : 'warn')
              : step(3, T('Scripts Papyrus', 'Papyrus scripts'), 0, T('Aucun script ne demande ses FormID par leur numéro.', 'No script asks for its FormIDs by number.'), null, 'dash'),
            step(4, T('Fichiers de visage et de voix', 'Faces and voice files'), f.faces, f.faces ? T(`${f.faces} fichiers FaceGen et voix sont renommés d’après les nouveaux FormID.`, `${f.faces} FaceGen and voice files are renamed after the new FormIDs.`) : T('Aucun fichier de visage (FaceGen) ni de voix nommé d’après ces FormID.', 'No face (FaceGen) or voice file is named after these FormIDs.'), null, f.faces ? '' : 'dash'),
            step(5, T('Marquer ESL', 'Flag ESL'), null, T('Drapeau ESL posé dans l’en-tête du plugin.', 'ESL flag set in the plugin’s header.')));
        }
        const foot = h('div', { class: 'e-pfoot' });
        if (f && f.st === 'cmp') foot.append(h('div', { class: 'e-note' }, h('b', {}, T('Avant une nouvelle partie.', 'Before a new game.')), h('p', {}, T('Une sauvegarde où ce mod est déjà actif garde les anciens numéros : ses objets et ses quêtes seraient perdus.', 'A saved game where this mod is already active keeps the old numbers: its items and quests would be lost.'))));
        const sw = h('button', { class: 'sw' + (backup ? ' on' : ''), role: 'switch', 'aria-checked': backup, 'aria-label': T('Copie de sauvegarde', 'Backup copy'), onclick: () => { backup = !backup; sfx.click(); paint(); } }, h('i'));
        foot.append(h('label', { class: 'e-bak' }, sw, T('Copie de sauvegarde (.bak) de chaque fichier modifié', 'Backup copy (.bak) of each changed file')));
        return h('section', { class: 'e-pan e-mid' }, h('div', { class: 'e-cap' }, T('Ce qui va changer', 'What will change')), body, foot);
      }
      function detailsPanel() {
        const f = cur(); if (!f) return h('section', { class: 'e-pan e-right' }, h('div', { class: 'e-cap' }, T('Détails', 'Details')));
        const status = { esl: T('Déjà marqué ESL.', 'Already flagged ESL.'), ok: T('Éligible : ses FormID propres sont déjà dans la plage légère.', 'Eligible: its own FormIDs are already in the light range.'),
          cmp: T(`FormID propre trop élevé (${f.hi.toString(16).toUpperCase()} > FFF). eSLIFY peut compacter ses FormID, puis le marquer ESL.`, `Own FormID too high (${f.hi.toString(16).toUpperCase()} > FFF). eSLIFY can compact its FormIDs, then flag it ESL.`),
          imp: T(`Plus de 2048 enregistrements propres (${num(f.rec)}).`, `More than 2048 records of its own (${num(f.rec)}).`) }[f.st];
        const kv = (k, v, mono) => [h('dt', {}, k), h('dd', { class: mono ? 'm' : '' }, v)];
        return h('section', { class: 'e-pan e-right' }, h('div', { class: 'e-cap' }, T('Détails', 'Details')), h('dl', { class: 'e-dl' },
          ...kv(T('Statut', 'Status'), status), ...kv(T('Enregistrements propres', 'Own records'), num(f.rec)), ...kv(T('FormID propres', 'Own FormIDs'), `${hx(f.lo)} — ${hx(f.hi)}`, true),
          ...(f.st === 'cmp' ? kv(T('Après compactage', 'After compacting'), `${hx(after(f)[0])} — ${hx(after(f)[1])}`, true) : []),
          ...kv(T('Maîtres', 'Masters'), f.masters), ...kv(T('En-tête', 'Header'), f.ver), ...kv(T('Dossier', 'Folder'), DATA)));
      }
      function pluginsPage() {
        const n = targets().length, parts = [T(`${files.length} plugins`, `${files.length} plugins`), T(`${count('ok')} éligible`, `${count('ok')} eligible`), T(`${count('cmp')} à compacter`, `${count('cmp')} to compact`), T(`${count('imp')} impossible`, `${count('imp')} impossible`), T(`${count('esl')} déjà ESL`, `${count('esl')} already ESL`)].filter((x, i) => i === 0 || !/^0 /.test(x));
        page.append(head('Plugins', parts.join(' · '), btn(T('Ajouter des plugins', 'Add plugins'), '', () => toast({ icon: icon(app.id), title: app.id, body: T('Démo : la liste d’exemple est déjà chargée, rien n’est lu sur votre Mac.', 'Demo: the sample list is already loaded, nothing is read from your Mac.') })),
          btn(T('Ajouter un dossier', 'Add a folder'), '', () => { files = FILES(); sel = 'ImmersiveInteractions.esp'; sfx.pop(); paint(); }), btn(T('Vider', 'Clear'), '', () => { files = []; sel = null; sfx.click(); paint(); }),
          btn(T(`Passer en ESL (${n})`, `Make ESL (${n})`), 'acc', () => ask(), !n || busy)),
          h('div', { class: 'e-grid' }, listPanel(), planPanel(), detailsPanel()));
        if (!files.length) page.querySelector('.e-left').append(h('div', { class: 'e-none' }, h('img', { src: icon(app.id), alt: '' }), h('p', {}, T('Ajoutez des plugins ou un dossier.', 'Add plugins or a folder.')), h('button', { class: 'e-link', onclick: () => { files = FILES(); sel = 'ImmersiveInteractions.esp'; sfx.pop(); paint(); } }, T('Charger le dossier d’exemple', 'Load the sample folder'))));
      }

      /* ---- pex ---- */
      async function installPex() {
        if (pex || pexBusy) return; pexBusy = true; paint(); sfx.click();
        await wait(1400); if (w.dead) return; pexBusy = false; pex = true; sfx.done(); paint();
        toast({ icon: icon(app.id), title: 'pex 0.99', body: T('Installé. Empreinte SHA-256 vérifiée (démo : rien n’est téléchargé).', 'Installed. SHA-256 checksum verified (demo: nothing is downloaded).') });
      }

      /* ---- passage en ESL ---- */
      function ask() {
        const todo = targets(); if (!todo.length) return;
        const cmp = todo.filter(f => f.st === 'cmp'), skip = files.filter(f => f.st === 'cmp' && !ready(f));
        const s = sheet(root, { width: 460, title: T(`Passer ${todo.length} plugin(s) en ESL ?`, `Make ${todo.length} plugin(s) ESL?`),
          body: h('div', { class: 'x-sb' }, h('p', {}, todo.map(f => f.n).join(', ')),
            cmp.length ? h('p', {}, T(`${cmp.length} seront compactés d’abord. Faites-le avant une nouvelle partie.`, `${cmp.length} will be compacted first. Do it before starting a new game.`)) : null,
            skip.length ? h('p', { class: 'e-wn' }, T(`${skip.length} attendent pex pour leurs scripts : ils sont laissés de côté.`, `${skip.length} wait for pex for their scripts: they are left out.`)) : null,
            h('p', { class: 'e-mut' }, backup ? T('Une copie .bak de chaque fichier modifié est gardée. Tout s’annule depuis l’Historique.', 'A .bak copy of each changed file is kept. Everything can be undone from History.') : T('Sans copie .bak. Tout s’annule quand même depuis l’Historique.', 'No .bak copy. Everything can still be undone from History.'))),
          foot: [h('button', { class: 'sbtn', onclick: () => s.close() }, T('Pas maintenant', 'Not now')), h('button', { class: 'sbtn acc', onclick: () => { s.close(); run(todo); } }, T('Passer en ESL', 'Make ESL'))] });
      }
      async function run(todo) {
        busy = true; page.replaceChildren(h('div', { class: 'e-busy' }, h('div', { class: 'e-ecard' }, h('span', { class: 'e-spin' }), h('b', {}, T('Passage en ESL…', 'Making ESL…')), h('p', { class: 'e-prog' }, ''))));
        const prog = page.querySelector('.e-prog'), made = [];
        for (const f of todo) {
          for (const t of f.st === 'cmp' ? [T('Renumérotation des FormID', 'Renumbering FormIDs'), f.deps.length ? T('Plugins dépendants', 'Dependent plugins') : null, f.scripts.length ? T('Scripts (pex)', 'Scripts (pex)') : null, T('Vérification', 'Check')].filter(Boolean) : [T('Drapeau ESL', 'ESL flag')]) {
            prog.textContent = `${f.n} · ${t}`; sfx.tick(); await wait(f.st === 'cmp' ? 420 : 260); if (w.dead) return;
          }
          made.push({ f: { ...f }, at: now() }); f.st = 'esl'; f.lo = 0x800; f.hi = 0x800 + f.rec - 1; f.ver = '1.71';
        }
        made.forEach(o => ops.unshift(o)); busy = false; done = made; if (!made.some(o => o.f.n === sel)) sel = made[0].f.n; sfx.done(); paint();
        toast({ icon: icon(app.id), title: app.id, body: T(`${made.length} plugin(s) passé(s) en ESL.`, `${made.length} plugin(s) made ESL.`) });
      }
      function opTitle(o) { return o.f.st === 'cmp' ? T(`${o.f.n} compacté et marqué ESL`, `${o.f.n} compacted and flagged ESL`) : T('1 plugin marqué ESL', '1 plugin flagged ESL'); }
      function opSub(o) { return o.f.st === 'cmp' ? T(`${o.at} · ${num(o.f.moved)} FormID renumérotés · ${o.f.deps.length} plugin(s) dépendant(s) · ${o.f.scripts.length} script(s).`, `${o.at} · ${num(o.f.moved)} FormIDs renumbered · ${o.f.deps.length} dependent plugin(s) · ${o.f.scripts.length} script(s).`) : `${o.at} · ${o.f.n}`; }
      function donePanel(o) {
        const f = o.f, [a, b] = after(f), kept = f.rec - f.moved, d = 'done', cmp = f.st === 'cmp';
        const maps = Array.from({ length: Math.min(f.moved, 3) }, (_, i) => h('div', { class: 'e-map' }, h('span', {}, hx((f.hi > 0xFFFF ? 0x590B : f.hi - f.moved + 1) + i, 4)), h('span', {}, '→ ' + hx(a + kept + i)), h('span', {}, EDIDS[i % EDIDS.length] + ' (GLOB)')));
        const steps = cmp ? [
          step(1, T('FormID du plugin renumérotés', 'Plugin’s FormIDs renumbered'), f.moved, T(`Plage de ses FormID propres : ${hx(a)} – ${hx(b)}.`, `Range of its own FormIDs: ${hx(a)} – ${hx(b)}.`), [h('div', { class: 'e-maps' }, maps)], d),
          step(2, T('Plugins dépendants mis à jour', 'Dependent plugins updated'), f.deps.length, f.deps.map(x => x[0]).join(', ') || T('Aucun plugin du dossier n’en dépend.', 'No plugin in the folder depends on it.'), null, f.deps.length ? d : d + ' dash'),
          step(3, T('Scripts Papyrus corrigés par pex', 'Papyrus scripts fixed by pex'), f.scripts.length, f.scripts.length ? T('Leur journal est gardé dans l’Historique : l’annulation remet chaque octet.', 'Their journal is kept in History: undoing restores every byte.') : T('Aucun script ne demandait ses FormID par leur numéro.', 'No script asked for its FormIDs by number.'), f.scripts.length ? [h('div', { class: 'e-maps' }, f.scripts.map(x => h('div', { class: 'e-map one' }, x)))] : null, f.scripts.length ? d : d + ' dash'),
          step(4, T('Visages et voix', 'Faces and voice files'), f.faces, f.faces ? T(`${f.faces} fichiers renommés d’après les nouveaux FormID.`, `${f.faces} files renamed after the new FormIDs.`) : T('Aucun fichier de visage (FaceGen) ni de voix nommé d’après ces FormID.', 'No face (FaceGen) or voice file is named after these FormIDs.'), null, f.faces ? d : d + ' dash'),
          step(5, T('Marqué ESL', 'Flagged ESL'), null, T('Drapeau ESL posé dans l’en-tête du plugin.', 'ESL flag set in the plugin’s header.'), null, d),
          step(6, T('Vérifié', 'Checked'), null, T('Le plugin se relit sans erreur et ne garde aucun ancien FormID.', 'The plugin reads back without error and keeps no old FormID.'), null, d)]
          : [step(1, T('Marqué ESL', 'Flagged ESL'), null, T('Drapeau ESL posé dans l’en-tête du plugin. Ses FormID n’ont pas bougé.', 'ESL flag set in the plugin’s header. Its FormIDs did not move.'), null, d)];
        const sum = cmp ? T(`${num(f.moved)} FormID renumérotés · ${f.deps.length} plugin(s) dépendant(s) · ${f.scripts.length} script(s).`, `${num(f.moved)} FormIDs renumbered · ${f.deps.length} dependent plugin(s) · ${f.scripts.length} script(s).`) : T('Drapeau ESL posé, FormID inchangés.', 'ESL flag set, FormIDs unchanged.');
        return h('section', { class: 'e-pan e-mid' }, h('div', { class: 'e-cap' }, T('Fait', 'Done')),
          h('div', { class: 'e-plan' }, h('div', { class: 'e-win' }, h('b', {}, T(`${f.n} est maintenant un plugin léger (ESL)`, `${f.n} is now a light plugin (ESL)`)), h('p', {}, sum)), ...steps),
          h('div', { class: 'e-dbar' }, h('small', {}, T('Tout se défait depuis ici ou depuis l’Historique.', 'Everything can be undone here or from History.')),
            btn(cmp ? T('Annuler le compactage', 'Undo compacting') : T('Annuler le marquage', 'Undo flagging'), '', () => { undo(o, true); paint(); toast({ icon: icon(app.id), title: app.id, body: T(`${f.n} : remis comme avant, à l’octet près.`, `${f.n}: restored as it was, byte for byte.`) }); })));
      }

      /* ---- Historique ---- */
      function undo(o, quiet) {
        const i = ops.indexOf(o); if (i < 0) return; ops.splice(i, 1);
        if (done) { done = done.filter(x => x !== o); if (!done.length) done = null; }
        const f = files.find(x => x.n === o.f.n); if (f) Object.assign(f, o.f);
        sfx.click(); if (!quiet) { paint(); toast({ icon: icon(app.id), title: app.id, body: T(`${o.f.n} : remis comme avant, à l’octet près.`, `${o.f.n}: restored as it was, byte for byte.`) }); }
      }
      function historyPage() {
        page.append(head(T('Historique', 'History'), T('Opérations d’eSLIFY sur ce Mac', 'eSLIFY operations on this Mac'), btn(T('Ouvrir le dossier', 'Open the folder'), '', () => toast({ icon: icon(app.id), title: app.id, body: T('Démo : le dossier de l’historique n’existe pas ici.', 'Demo: the history folder does not exist here.') }))));
        const pan = h('section', { class: 'e-pan e-hist' });
        if (!ops.length) pan.append(h('div', { class: 'e-none' }, h('p', {}, T('Aucune opération pour l’instant. Passez un plugin en ESL depuis l’onglet Plugins.', 'No operation yet. Make a plugin ESL from the Plugins tab.')), h('button', { class: 'e-link', onclick: () => go('plugins') }, T('Aller aux plugins', 'Go to plugins'))));
        else pan.append(h('div', { class: 'e-cap' }, T('Aujourd’hui', 'Today')), h('div', { class: 'e-scroll' }, ...ops.map((o, i) => h('div', { class: 'e-op', style: { '--i': i } }, h('div', {}, h('b', {}, opTitle(o)), h('small', {}, opSub(o))), h('button', { class: 'e-tbtn', onclick: () => undo(o) }, T('Annuler', 'Undo'))))));
        page.append(pan);
      }

      /* ---- Réglages ---- */
      function settings() {
        const body = h('div', { class: 'x-sb' }), draw = () => {
          const segs = (opts, val, fn) => h('div', { class: 'ssegs' }, opts.map(([v, l]) => h('button', { class: val === v ? 'on' : '', onclick: () => { fn(v); sfx.tick(); draw(); } }, l)));
          body.replaceChildren(
            h('div', { class: 'e-srow' }, h('b', {}, T('Langue', 'Language')), segs([['fr', 'Français'], ['en', 'English']], lang(), v => { s.close(); setLang(v); })),
            h('div', { class: 'e-srow' }, h('b', {}, T('Police très lisible', 'Highly legible font')), h('button', { class: 'sw' + (legible ? ' on' : ''), role: 'switch', 'aria-checked': legible, onclick: () => { legible = !legible; root.classList.toggle('legible', legible); sfx.click(); draw(); } }, h('i'))),
            h('div', { class: 'e-srow' }, h('b', {}, T('Taille du texte', 'Text size')), segs([[100, '100 %'], [115, '115 %'], [130, '130 %'], [150, '150 %']], size, v => { size = v; root.style.setProperty('--e-fs', v / 100); })),
            h('div', { class: 'e-srow' }, h('b', {}, T('Copie .bak', '.bak copy')), h('button', { class: 'sw' + (backup ? ' on' : ''), role: 'switch', 'aria-checked': backup, onclick: () => { backup = !backup; sfx.click(); draw(); paint(); } }, h('i'))),
            h('div', { class: 'e-tool' }, h('div', {}, h('b', {}, pex ? 'pex 0.99 · ' + T('installé', 'installed') : 'pex · ' + T('non installé', 'not installed')),
              h('small', {}, T('Outil facultatif de cecell (GPL-3.0) pour les scripts Papyrus. eSLIFY le lance comme un programme séparé et n’en contient aucune ligne.', 'Optional tool by cecell (GPL-3.0) for Papyrus scripts. eSLIFY runs it as a separate program and contains none of its code.'))),
              h('button', { class: 'sbtn', onclick: () => { if (pex) { pex = false; sfx.click(); draw(); paint(); } else { s.close(); view = 'plugins'; installPex(); } } }, pex ? T('Retirer', 'Remove') : T('Installer…', 'Install…'))));
        };
        const s = sheet(root, { title: T('Réglages', 'Settings'), width: 520, body, foot: [h('button', { class: 'sbtn acc', onclick: () => s.close() }, 'OK')] });
        draw(); s.card.querySelector('.acc').focus();
      }

      function paint() {
        segP.classList.toggle('on', view === 'plugins'); segH.classList.toggle('on', view === 'history');
        segP.setAttribute('aria-selected', view === 'plugins'); segH.setAttribute('aria-selected', view === 'history');
        segH.textContent = T('Historique', 'History') + (ops.length ? ` · ${ops.length}` : '');
        page.replaceChildren();
        if (view === 'history') historyPage(); else pluginsPage();
      }
      root.addEventListener('keydown', e => { if ((e.metaKey || e.ctrlKey) && e.key === ',') { e.preventDefault(); settings(); } });
      drawTheme(); paint();
      return root;
    } });
}
