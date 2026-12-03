/* Réplique interactive de mSIGNS : atelier de signatures mail HTML hors ligne (Flat Round Design).
   Tout est calculé en mémoire dans le navigateur ; rien n'est lu, écrit ni envoyé sur un serveur. */
import { h, wm, sfx, toast, icon as appIcon } from './kit.js';
import { cssReady, macMenu, aboutWin } from './mLINKS.js';
import { lang } from '../i18n.js';

const ID = 'mSIGNS', CSS = 'css/demos/mSIGNS.css', BRAND = '#f25c54';
const L = k => (T[lang()] || T.en)[k];
const T = {
  fr: {
    tag: 'Atelier de signatures mail HTML hors ligne', coll: 'Fait partie du DESKTOP MAC TOOLKIT.',
    tabs: ['Modèles', 'Infos', 'Visuel', 'Design'],
    import: 'Importer…', copy: 'Copier', copied: 'Signature copiée dans le presse-papiers.',
    imported: 'Profil démo importé (lecture seule).',
    tplH: 'Modèles de signatures', tplSub: '6 modèles phares sur les 30 inclus',
    infoH: 'Coordonnées', infoSub: 'Mise à jour en direct dans l’aperçu',
    visH: 'Designer Photo', visSub: 'Forme, recadrage X/Y et Apple Vision',
    desH: 'Design & Police', desSub: 'Accent, typographie et densité',
    fName: 'Nom complet', fRole: 'Poste', fComp: 'Société', fMail: 'E-mail', fPhone: 'Téléphone', fWeb: 'Site web',
    shape: 'Forme du cadre', shapes: [['circle', 'Cercle'], ['squircle', 'Squircle'], ['square', 'Carré'], ['hex', 'Hexagone']],
    posX: 'Position X', posY: 'Position Y', face: 'Centrer sur le visage', faced: 'Visage centré hors ligne (Apple Vision).',
    accent: 'Couleur d’accent', font: 'Police mail-safe', density: 'Densité',
    densities: [['compact', 'Compact'], ['normal', 'Équilibré'], ['airy', 'Aéré']],
    mailL: 'Mail clair', mailD: 'Mail sombre', desk: 'Bureau', mob: 'Mobile', prev: 'Aperçu', html: 'HTML',
    from: 'De', to: 'À', subj: 'Objet', subjV: 'Validation de la nouvelle identité visuelle',
    body: 'Bonjour Camille, voici la dernière série d’essais pour validation cette semaine.',
    randT: 'Moteur aléatoire', randS: 'Recompose depuis vos infos', randB: 'Générer une variation',
    health: 'Conformité 5/5 · 540 px · 3,1 Ko', copyHtml: 'Copier le code HTML',
    install: 'Installer la signature dans Apple Mail', installed: 'Signature enregistrée dans Apple Mail (simulation).',
    reset: 'Réinitialiser la démo', about: 'À propos de mSIGNS', more: 'Menu'
  },
  en: {
    tag: 'Offline HTML email signature studio', coll: 'Part of the DESKTOP MAC TOOLKIT.',
    tabs: ['Templates', 'Info', 'Visual', 'Design'],
    import: 'Import…', copy: 'Copy', copied: 'Signature copied to clipboard.',
    imported: 'Demo profile imported (read-only).',
    tplH: 'Signature templates', tplSub: '6 featured out of 30 included',
    infoH: 'Contact details', infoSub: 'Updates the preview live',
    visH: 'Photo Designer', visSub: 'Frame shape, X/Y crop and Apple Vision',
    desH: 'Design & Font', desSub: 'Accent color, typography and spacing',
    fName: 'Full name', fRole: 'Role', fComp: 'Company', fMail: 'Email', fPhone: 'Phone', fWeb: 'Website',
    shape: 'Frame shape', shapes: [['circle', 'Circle'], ['squircle', 'Squircle'], ['square', 'Square'], ['hex', 'Hexagon']],
    posX: 'Offset X', posY: 'Offset Y', face: 'Auto-center face', faced: 'Face centered offline (Apple Vision).',
    accent: 'Accent color', font: 'Mail-safe font', density: 'Spacing',
    densities: [['compact', 'Compact'], ['normal', 'Balanced'], ['airy', 'Airy']],
    mailL: 'Light mail', mailD: 'Dark mail', desk: 'Desktop', mob: 'Mobile', prev: 'Preview', html: 'HTML',
    from: 'From', to: 'To', subj: 'Subject', subjV: 'Reviewing the new visual identity',
    body: 'Hi Camille, here is the latest set of layouts for sign-off this week.',
    randT: 'Random engine', randS: 'Composes from your details', randB: 'Generate variation',
    health: 'Quality 5/5 · 540 px · 3.1 KB', copyHtml: 'Copy HTML code',
    install: 'Install signature in Apple Mail', installed: 'Signature registered in Apple Mail (simulated).',
    reset: 'Reset demo', about: 'About mSIGNS', more: 'Menu'
  },
  es: {
    tag: 'Estudio de firmas HTML sin conexión', coll: 'Parte del DESKTOP MAC TOOLKIT.',
    tabs: ['Plantillas', 'Datos', 'Visual', 'Diseño'],
    import: 'Importar…', copy: 'Copiar', copied: 'Firma copiada al portapapeles.',
    imported: 'Perfil de demostración importado (solo lectura).',
    tplH: 'Plantillas de firma', tplSub: '6 destacadas de las 30 incluidas',
    infoH: 'Datos de contacto', infoSub: 'Vista previa en directo',
    visH: 'Editor de foto', visSub: 'Forma, encuadre X/Y y Apple Vision',
    desH: 'Diseño y fuente', desSub: 'Color de acento, tipografía y densidad',
    fName: 'Nombre completo', fRole: 'Cargo', fComp: 'Empresa', fMail: 'Correo', fPhone: 'Teléfono', fWeb: 'Web',
    shape: 'Forma del marco', shapes: [['circle', 'Círculo'], ['squircle', 'Squircle'], ['square', 'Cuadrado'], ['hex', 'Hexágono']],
    posX: 'Posición X', posY: 'Posición Y', face: 'Centrar rostro', faced: 'Rostro centrado sin conexión (Apple Vision).',
    accent: 'Color de acento', font: 'Fuente segura', density: 'Densidad',
    densities: [['compact', 'Compacto'], ['normal', 'Equilibrado'], ['airy', 'Amplio']],
    mailL: 'Correo claro', mailD: 'Correo oscuro', desk: 'Escritorio', mob: 'Móvil', prev: 'Vista', html: 'HTML',
    from: 'De', to: 'Para', subj: 'Asunto', subjV: 'Revisión de la nueva identidad visual',
    body: 'Hola Camille, aquí tienes las últimas pruebas para validar esta semana.',
    randT: 'Motor aleatorio', randS: 'Compone con tus datos', randB: 'Generar variación',
    health: 'Calidad 5/5 · 540 px · 3,1 KB', copyHtml: 'Copiar código HTML',
    install: 'Instalar firma en Apple Mail', installed: 'Firma registrada en Apple Mail (simulación).',
    reset: 'Restablecer demo', about: 'Acerca de mSIGNS', more: 'Menú'
  },
  it: {
    tag: 'Studio di firme email HTML offline', coll: 'Parte del DESKTOP MAC TOOLKIT.',
    tabs: ['Modelli', 'Dati', 'Foto', 'Design'],
    import: 'Importa…', copy: 'Copia', copied: 'Firma copiata negli appunti.',
    imported: 'Profilo demo importato (sola lettura).',
    tplH: 'Modelli di firma', tplSub: '6 in evidenza sui 30 inclusi',
    infoH: 'Contatti', infoSub: 'Anteprima in tempo reale',
    visH: 'Editor foto', visSub: 'Forma, inquadratura X/Y e Apple Vision',
    desH: 'Design e font', desSub: 'Colore di accento, carattere e densità',
    fName: 'Nome completo', fRole: 'Ruolo', fComp: 'Azienda', fMail: 'Email', fPhone: 'Telefono', fWeb: 'Sito web',
    shape: 'Forma cornice', shapes: [['circle', 'Cerchio'], ['squircle', 'Squircle'], ['square', 'Quadrato'], ['hex', 'Esagono']],
    posX: 'Posizione X', posY: 'Posizione Y', face: 'Centra volto', faced: 'Volto centrato offline (Apple Vision).',
    accent: 'Colore accento', font: 'Font email-safe', density: 'Densità',
    densities: [['compact', 'Compatto'], ['normal', 'Equilibrato'], ['airy', 'Ampio']],
    mailL: 'Mail chiara', mailD: 'Mail scura', desk: 'Desktop', mob: 'Mobile', prev: 'Anteprima', html: 'HTML',
    from: 'Da', to: 'A', subj: 'Oggetto', subjV: 'Revisione nuova identità visiva',
    body: 'Ciao Camille, ecco le ultime prove da approvare questa settimana.',
    randT: 'Motore casuale', randS: 'Ricompone dai tuoi dati', randB: 'Genera variante',
    health: 'Qualità 5/5 · 540 px · 3,1 KB', copyHtml: 'Copia codice HTML',
    install: 'Installa la firma in Apple Mail', installed: 'Firma registrata in Apple Mail (simulazione).',
    reset: 'Ripristina demo', about: 'Informazioni su mSIGNS', more: 'Menu'
  }
};

const TPLS = [
  { id: 'clap', name: { fr: 'Clap', en: 'Clapperboard', es: 'Claqueta', it: 'Ciak' }, tag: 'Design', desc: { fr: 'Bandeau cinéma noir et blanc, fond sombre verrouillé.', en: 'Cinema slate stripes with locked dark card.', es: 'Franjas de cine con tarjeta oscura fija.', it: 'Strisce cinema con scheda scura fissa.' } },
  { id: 'ticket', name: { fr: 'Billet', en: 'Ticket', es: 'Entrada', it: 'Biglietto' }, tag: 'Design', desc: { fr: 'Papier crème, talon d’accent et code-barres.', en: 'Cream card with accent stub and barcode.', es: 'Papel crema con talón de color y código.', it: 'Carta crema con talloncino e codice a barre.' } },
  { id: 'grid', name: { fr: 'Grille suisse', en: 'Swiss Grid', es: 'Rejilla suiza', it: 'Griglia svizzera' }, tag: 'Design', desc: { fr: 'Bande verticale monogramme et alignement net.', en: 'Vertical monogram bar and crisp grid.', es: 'Franja vertical con monograma y rejilla.', it: 'Fascia verticale monogramma e griglia.' } },
  { id: 'swiss', name: { fr: 'Minimaliste Suisse', en: 'Swiss Minimal', es: 'Minimalista Suizo', it: 'Minimalista Svizzero' }, tag: 'Classique', desc: { fr: 'Filet vertical d’accent, lecture directe.', en: 'Accent vertical rule, direct layout.', es: 'Línea vertical de acento, lectura clara.', it: 'Filetto verticale, lettura immediata.' } },
  { id: 'finder', name: { fr: 'Viseur', en: 'Viewfinder', es: 'Visor', it: 'Mirino' }, tag: 'Design', desc: { fr: 'Cadre optique, pastille ● REC et réglages EXIF.', en: 'Camera frame, ● REC badge and EXIF line.', es: 'Marco óptico, ● REC y línea EXIF.', it: 'Mirino fotocamera, ● REC e linea EXIF.' } },
  { id: 'pen', name: { fr: 'Paraphe', en: 'Flourish', es: 'Rúbrica', it: 'Sigla' }, tag: 'Plume', desc: { fr: 'Signature calligraphique au-dessus des coordonnées.', en: 'Calligraphic stroke above contact details.', es: 'Firma caligráfica sobre los contactos.', it: 'Firma calligrafica sopra i contatti.' } }
];
const ACCENTS = ['#c2410c', '#0a84ff', '#0e7a8c', '#276038', '#8c3bc4', '#f25c54'];
const FONTS = [
  ['sans', 'SF / Helvetica', '-apple-system,Helvetica,Arial,sans-serif'],
  ['serif', 'Georgia', 'Georgia,serif'],
  ['mono', 'SF Mono', 'ui-monospace,Menlo,monospace']
];
const IC = {
  tpl: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  info: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 20a8 8 0 0 1 16 0',
  vis: 'M4 5h16v14H4zM8.5 10a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3M4 17l5-5 4 4 3-3 4 4',
  des: 'M12 3a9 9 0 1 0 0 18h1a2 2 0 0 0 0-4h-1a2 2 0 0 1 0-4h4a5 5 0 0 0 0-10z',
  more: 'M6 12h.1M12 12h.1M18 12h.1'
};
const svg = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${IC[k]}"/></svg>`;
const esc = s => String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function defaultState() {
  return {
    tab: 0, tpl: 'clap', accent: '#c2410c', font: 'sans', density: 'normal',
    shape: 'circle', ox: 0, oy: 0,
    darkMail: false, mobile: false, showHtml: false,
    name: 'Stéphan Laurent', role: 'Directeur de création & Architecte logiciel',
    comp: 'Atelier Nord', mail: 'stephan@atelier-nord.fr', phone: '+33 6 42 18 90 14', web: 'atelier-nord.fr'
  };
}

let st = defaultState();

export async function open(app) {
  await cssReady(CSS);
  const id = 'app:' + ID;
  if (wm.wins.has(id)) { wm.focus(id); return; }
  wm.open({
    id, appId: app.id, title: ID, x: 140, y: 74, w: 960, h: 630, bare: true, minw: 560, minh: 420, cls: 'msg-win',
    build: w => build(app, w)
  });
}

function avatarSvg(accent, shape, ox, oy) {
  const clip = shape === 'circle' ? 'border-radius:50%' : shape === 'squircle' ? 'border-radius:16px' : shape === 'square' ? 'border-radius:3px' : 'clip-path:polygon(50% 0%,93% 25%,93% 75%,50% 100%,7% 75%,7% 25%)';
  const tx = ox * 0.28, ty = oy * 0.28;
  return `<div style="width:54px;height:54px;flex:none;overflow:hidden;border:2px solid ${accent};background:#1f232c;${clip}"><svg viewBox="0 0 64 64" width="54" height="54" style="display:block;transform:translate(${tx}px,${ty}px)"><rect width="64" height="64" fill="#232732"/><circle cx="32" cy="25" r="11" fill="#e8be9e"/><path d="M21 23c1-8 6-11 11-11s10 3 11 11c-3-4-7-5-11-5s-8 1-11 5z" fill="#222"/><rect x="24" y="23" width="6" height="4" rx="1.5" fill="none" stroke="#222" stroke-width="1.6"/><rect x="34" y="23" width="6" height="4" rx="1.5" fill="none" stroke="#222" stroke-width="1.6"/><path d="M30 25h4" stroke="#222" stroke-width="1.4"/><path d="M14 62c2-13 9-19 18-19s16 6 18 19" fill="${accent}"/></svg></div>`;
}

function socialsHtml(bg, fg) {
  return ['in', '&lt;/&gt;', 'ig'].map(s => `<span style="display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;border-radius:5px;background:${bg};color:${fg};font:700 9px/1 -apple-system,sans-serif;margin-right:4px">${s}</span>`).join('');
}

function renderSignature() {
  const f = (FONTS.find(x => x[0] === st.font) || FONTS[0])[2];
  const pad = st.density === 'compact' ? '10px 12px' : st.density === 'airy' ? '18px 20px' : '14px 16px';
  const ini = st.name.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('') || 'SL';
  const av = avatarSvg(st.accent, st.shape, st.ox, st.oy);
  const name = esc(st.name), role = esc(st.role), comp = esc(st.comp), mail = esc(st.mail), phone = esc(st.phone), web = esc(st.web);
  const darkText = st.darkMail ? '#f5f5f7' : '#1d1d1f', muted = st.darkMail ? '#a1a1aa' : '#52525b';

  if (st.tpl === 'clap') {
    return `<div style="border-radius:10px;overflow:hidden;background:#111114;color:#f5f5f7;font-family:${f};border:1px solid #2b2b30">
      <div style="height:12px;background:repeating-linear-gradient(-45deg,#ffffff 0 10px,#141418 10px 20px)"></div>
      <div style="padding:${pad}">
        <div style="display:flex;align-items:center;gap:12px">${av}
          <div style="min-width:0;flex:1"><div style="font-weight:800;font-size:14px;letter-spacing:.6px;text-transform:uppercase">${name}</div>
          <div style="font-size:11px;color:${st.accent};font-weight:600;margin-top:2px">${role}</div></div>
          <div>${socialsHtml(st.accent, '#ffffff')}</div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-top:10px;padding-top:8px;border-top:1px solid #2b2b30;font-size:10px">
          <div><span style="color:#888;display:block;font-size:8.5px">PROD.</span><b>${comp}</b></div>
          <div><span style="color:#888;display:block;font-size:8.5px">ROLL</span><b>A 001</b></div>
          <div><span style="color:#888;display:block;font-size:8.5px">TAKE</span><b style="color:${st.accent}">01</b></div>
        </div>
        <div style="margin-top:8px;font-size:10.5px;color:#b4b4bc">${phone} · ${mail} · <span style="color:${st.accent}">${web}</span></div>
      </div>
    </div>`;
  }
  if (st.tpl === 'ticket') {
    return `<div style="display:flex;border-radius:10px;overflow:hidden;background:#f7f1e3;color:#231f16;font-family:${f};border:1px solid #e2d8c3">
      <div style="flex:1;padding:${pad}">
        <div style="display:flex;align-items:center;gap:10px">${av}
          <div><div style="font-weight:800;font-size:14px">${name}</div><div style="font-size:10.5px;color:${st.accent};font-weight:700;text-transform:uppercase;letter-spacing:.4px">${role}</div></div>
        </div>
        <div style="margin-top:10px;padding-top:8px;border-top:1px dashed ${st.accent};font-size:10.5px;color:#4a4334;line-height:1.6">
          <div><b style="color:${st.accent}">M</b> ${phone}</div>
          <div><b style="color:${st.accent}">E</b> ${mail}</div>
          <div><b style="color:${st.accent}">W</b> ${web} · ${comp}</div>
        </div>
      </div>
      <div style="width:108px;flex:none;background:${st.accent};color:#fff;padding:12px 8px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px">
        <div style="font-weight:800;font-size:15px;letter-spacing:1px">${ini}</div>
        <div style="width:68px;height:22px;background:repeating-linear-gradient(90deg,#fff 0 3px,transparent 3px 5px,#fff 5px 6px,transparent 6px 9px)"></div>
        <div>${socialsHtml('#ffffff', st.accent)}</div>
      </div>
    </div>`;
  }
  if (st.tpl === 'grid') {
    return `<div style="display:flex;border-radius:8px;overflow:hidden;font-family:${f};border-top:2px solid ${darkText}">
      <div style="width:42px;flex:none;background:${st.accent};color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;font-weight:800;font-size:15px;line-height:1.3">${ini.split('').join('<br>')}</div>
      <div style="flex:1;padding:${pad};display:flex;gap:12px;align-items:flex-start">${av}
        <div style="min-width:0;flex:1">
          <div style="font-weight:800;font-size:14px;color:${darkText}">${name}</div>
          <div style="font-size:11px;font-weight:700;color:${st.accent};margin:2px 0 8px">${role}</div>
          <div style="font-size:10.5px;color:${muted};line-height:1.55;border-top:1px solid rgba(127,127,127,.22);padding-top:6px">${phone}<br>${mail}<br>${web} · ${comp}</div>
          <div style="margin-top:8px">${socialsHtml(st.accent, '#ffffff')}</div>
        </div>
      </div>
    </div>`;
  }
  if (st.tpl === 'finder') {
    return `<div style="border-radius:10px;background:#121318;color:#f5f5f7;padding:${pad};font-family:${f};border:1px solid #2d303a">
      <div style="display:flex;justify-content:space-between;font-size:9.5px;color:#8e929e;margin-bottom:8px;font-family:ui-monospace,Menlo,monospace">
        <span><b style="color:#ff453a">●</b> REC · 24 FPS</span><span>ISO 400 · f/1.8</span>
      </div>
      <div style="display:flex;align-items:center;gap:12px">${av}
        <div style="flex:1"><div style="font-weight:700;font-size:14px">${name}</div>
        <div style="font-size:11px;color:${st.accent};margin-top:2px">${role}</div>
        <div style="font-size:10px;color:#a1a1aa;margin-top:5px">${phone} · ${mail}</div></div>
      </div>
    </div>`;
  }
  if (st.tpl === 'pen') {
    return `<div style="padding:${pad};font-family:${f};border-left:3px solid ${st.accent}">
      <div style="font:italic 24px/1.1 Georgia,serif;color:${st.accent};margin-bottom:6px">${name}</div>
      <div style="display:flex;align-items:center;gap:10px">${av}
        <div><div style="font-weight:700;font-size:13px;color:${darkText}">${name}</div>
        <div style="font-size:11px;color:${muted}">${role} · ${comp}</div>
        <div style="font-size:10.5px;color:${muted};margin-top:4px">${mail} · ${phone} · <span style="color:${st.accent}">${web}</span></div></div>
      </div>
    </div>`;
  }
  /* Minimaliste Suisse */
  return `<div style="display:flex;align-items:center;gap:12px;padding:${pad};font-family:${f}">
    ${av}
    <div style="width:2px;align-self:stretch;background:${st.accent};border-radius:2px"></div>
    <div style="min-width:0;flex:1">
      <div style="font-weight:800;font-size:14px;color:${darkText}">${name}</div>
      <div style="font-size:11px;color:${st.accent};font-weight:600;margin:2px 0 5px">${role} · ${comp}</div>
      <div style="font-size:10.5px;color:${muted};line-height:1.5">${phone} · ${mail}<br>${web}</div>
      <div style="margin-top:6px">${socialsHtml(st.accent, '#ffffff')}</div>
    </div>
  </div>`;
}

function build(app, w) {
  const root = h('div', { class: 'msg', tabindex: '0' });
  const tplPill = h('span', { class: 'msg-pill' });
  const more = h('button', { type: 'button', class: 'msg-btn ic', 'aria-label': L('more'), html: svg('more'), onclick: () => {
    macMenu(more, [
      { label: L('reset'), fn: () => { st = defaultState(); paint(); } },
      { sep: 1 },
      { label: L('about'), fn: () => aboutWin(app, { brandColor: BRAND, tagline: () => L('tag'), credit: () => L('coll') }) }
    ]);
  } });

  const copyAction = () => {
    sfx.tick();
    const html = renderSignature();
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(html).catch(() => {});
    toast({ icon: appIcon(ID), title: ID, body: L('copied') });
  };

  const bar = h('div', { class: 'msg-bar', 'data-drag': '' },
    wm.lights(w),
    h('span', { class: 'msg-brand' }, h('b', {}, 'm'), 'SIGNS'),
    tplPill,
    h('div', { class: 'msg-bar-r', 'data-nodrag': '' },
      h('button', { type: 'button', class: 'msg-btn', onclick: () => { sfx.tick(); st.name = 'Claire Delacroix'; st.role = 'Photographe & Directrice artistique'; st.comp = 'Studio Rivage'; st.mail = 'claire@studio-rivage.fr'; st.web = 'studio-rivage.fr'; paint(); toast({ icon: appIcon(ID), title: ID, body: L('imported') }); } }, L('import')),
      h('button', { type: 'button', class: 'msg-btn pri', onclick: copyAction }, L('copy')),
      more
    )
  );

  const rail = h('div', { class: 'msg-rail' });
  const side = h('div', { class: 'msg-side' });
  const stage = h('div', { class: 'msg-stage' });
  const prevBar = h('div', { class: 'msg-prev-bar' });

  const randBar = h('div', { class: 'msg-rand' },
    h('div', { class: 'msg-rand-txt' }, h('b', {}, L('randT')), ' · ', L('randS')),
    h('button', { type: 'button', class: 'msg-btn pri', onclick: () => {
      sfx.tick();
      st.tpl = TPLS[(TPLS.findIndex(x => x.id === st.tpl) + 1) % TPLS.length].id;
      st.accent = ACCENTS[(ACCENTS.indexOf(st.accent) + 1) % ACCENTS.length];
      const sh = L('shapes'); st.shape = sh[(sh.findIndex(x => x[0] === st.shape) + 1) % sh.length][0];
      paint();
    } }, L('randB'))
  );

  const foot = h('div', { class: 'msg-foot' },
    h('span', { class: 'msg-health' }, h('i'), L('health')),
    h('div', { class: 'msg-foot-r' },
      h('button', { type: 'button', class: 'msg-btn', onclick: copyAction }, L('copyHtml')),
      h('button', { type: 'button', class: 'msg-btn ok', onclick: () => { sfx.tick(); toast({ icon: appIcon(ID), title: ID, body: L('installed') }); } }, '↓ ' + L('install'))
    )
  );

  const main = h('div', { class: 'msg-main' }, prevBar, stage, randBar, foot);
  root.append(bar, h('div', { class: 'msg-body' }, rail, side, main));

  function paintRail() {
    rail.innerHTML = '';
    const keys = ['tpl', 'info', 'vis', 'des'];
    L('tabs').forEach((label, idx) => {
      rail.append(h('button', { type: 'button', class: 'msg-tab' + (st.tab === idx ? ' on' : ''), onclick: () => { sfx.tick(); st.tab = idx; paint(); } },
        h('i', { html: svg(keys[idx]) }), h('span', {}, label)));
    });
  }

  function paintSide() {
    side.innerHTML = '';
    const lg = T[lang()] ? lang() : 'en';
    if (st.tab === 0) {
      side.append(h('h3', { class: 'msg-h' }, L('tplH')), h('div', { class: 'msg-sub' }, L('tplSub')));
      TPLS.forEach(t => {
        side.append(h('button', { type: 'button', class: 'msg-tpl' + (st.tpl === t.id ? ' on' : ''), onclick: () => { sfx.tick(); st.tpl = t.id; paint(); } },
          h('div', { class: 'msg-tpl-top' }, h('span', {}, t.name[lg] || t.name.en), h('span', { class: 'msg-tpl-tag' }, t.tag)),
          h('div', { class: 'msg-tpl-desc' }, t.desc[lg] || t.desc.en)));
      });
    } else if (st.tab === 1) {
      side.append(h('h3', { class: 'msg-h' }, L('infoH')), h('div', { class: 'msg-sub' }, L('infoSub')));
      [['name', 'fName'], ['role', 'fRole'], ['comp', 'fComp'], ['mail', 'fMail'], ['phone', 'fPhone'], ['web', 'fWeb']].forEach(([k, lk]) => {
        const inp = h('input', { value: st[k], oninput: e => { st[k] = e.target.value; paintPreview(); } });
        side.append(h('div', { class: 'msg-fld' }, h('label', {}, L(lk)), inp));
      });
    } else if (st.tab === 2) {
      side.append(h('h3', { class: 'msg-h' }, L('visH')), h('div', { class: 'msg-sub' }, L('visSub')),
        h('div', { class: 'msg-fld' }, h('label', {}, L('shape')),
          h('div', { class: 'msg-grid2' }, ...L('shapes').map(([id, lb]) => h('button', { type: 'button', class: 'msg-chip' + (st.shape === id ? ' on' : ''), onclick: () => { sfx.tick(); st.shape = id; paint(); } }, lb)))));
      [['ox', 'posX'], ['oy', 'posY']].forEach(([k, lk]) => {
        const val = h('span', {}, st[k] + ' %');
        const rng = h('input', { type: 'range', min: '-40', max: '40', value: st[k], oninput: e => { st[k] = Number(e.target.value); val.textContent = st[k] + ' %'; paintPreview(); } });
        side.append(h('div', { class: 'msg-range' }, h('div', { class: 'msg-range-top' }, h('span', {}, L(lk)), val), rng));
      });
      side.append(h('button', { type: 'button', class: 'msg-btn pri', style: 'justify-content:center;margin-top:4px', onclick: () => { sfx.tick(); st.ox = 0; st.oy = -4; paint(); toast({ icon: appIcon(ID), title: ID, body: L('faced') }); } }, L('face')));
    } else {
      side.append(h('h3', { class: 'msg-h' }, L('desH')), h('div', { class: 'msg-sub' }, L('desSub')),
        h('div', { class: 'msg-fld' }, h('label', {}, L('accent')),
          h('div', { class: 'msg-swatches' }, ...ACCENTS.map(c => h('button', { type: 'button', class: 'msg-sw' + (st.accent === c ? ' on' : ''), style: 'background:' + c, 'aria-label': c, onclick: () => { sfx.tick(); st.accent = c; paint(); } })))),
        h('div', { class: 'msg-fld' }, h('label', {}, L('font')),
          h('div', { class: 'msg-grid2' }, ...FONTS.map(([id, lb]) => h('button', { type: 'button', class: 'msg-chip' + (st.font === id ? ' on' : ''), onclick: () => { sfx.tick(); st.font = id; paint(); } }, lb)))),
        h('div', { class: 'msg-fld' }, h('label', {}, L('density')),
          h('div', { class: 'msg-grid2' }, ...L('densities').map(([id, lb]) => h('button', { type: 'button', class: 'msg-chip' + (st.density === id ? ' on' : ''), onclick: () => { sfx.tick(); st.density = id; paint(); } }, lb)))));
    }
  }

  function paintPrevBar() {
    prevBar.innerHTML = '';
    const seg = items => h('div', { class: 'msg-seg' }, ...items.map(([lb, on, fn]) => h('button', { type: 'button', class: on ? 'on' : '', onclick: () => { sfx.tick(); fn(); paint(); } }, lb)));
    prevBar.append(
      seg([[L('mailL'), !st.darkMail, () => { st.darkMail = false; }], [L('mailD'), st.darkMail, () => { st.darkMail = true; }]]),
      seg([[L('desk'), !st.mobile, () => { st.mobile = false; }], [L('mob'), st.mobile, () => { st.mobile = true; }]]),
      seg([[L('prev'), !st.showHtml, () => { st.showHtml = false; }], [L('html'), st.showHtml, () => { st.showHtml = true; }]])
    );
  }

  function paintPreview() {
    const lg = T[lang()] ? lang() : 'en';
    const cur = TPLS.find(x => x.id === st.tpl) || TPLS[0];
    tplPill.textContent = (cur.name[lg] || cur.name.en) + ' · ' + cur.tag;
    stage.innerHTML = '';
    const sigHtml = renderSignature();
    if (st.showHtml) {
      stage.append(h('pre', { class: 'msg-code' }, sigHtml));
      return;
    }
    const mail = h('div', { class: 'msg-mail' + (st.darkMail ? ' dm' : '') + (st.mobile ? ' mob' : '') },
      h('div', { class: 'msg-mail-hd' },
        h('span', {}, L('from')), h('b', {}, `${st.name} <${st.mail}>`),
        h('span', {}, L('to')), h('div', {}, 'Camille Moreau <camille@studio-rivage.fr>'),
        h('span', {}, L('subj')), h('div', {}, L('subjV'))),
      h('div', { class: 'msg-mail-bd' },
        h('p', { class: 'msg-mail-txt' }, L('body')),
        h('div', { html: sigHtml }))
    );
    stage.append(mail);
  }

  function paint() { paintRail(); paintSide(); paintPrevBar(); paintPreview(); }
  paint();
  return root;
}
