/* CAREERDeSK 1.5 : réplique de l'appli (Socle : sombre, plat, bandeau de titre, barre latérale en panneau). Vues : Aujourd'hui, Offres (collecte, alertes e-mail,
   texte collé, score, analyse IA), Candidatures (liste ou pipeline par étape, relance, réponse reçue, lettre rédigée par l'IA), Mon dossier (étapes, handicap),
   Formation (solde CPF, formations à viser, plan de financement, démarches), Entreprises (registres officiels), Emploi et handicap (si Mon dossier l'affiche).
   Version de démonstration limitée : l'activation complète, payante, débloque les fonctions marquées d'un cadenas. Toutes les données sont fictives, rien n'est
   lu, envoyé ni écrit : l'IA, la collecte et les catalogues sont simulés. */
import { h, brand, wait, reduced, stream, toast, icon, sfx, wm, T, css, dlBtn, aiBadge } from './kit.js';

const CSS = 'css/demos/CAREERDeSK.css';
const NAME = 'CAREERDeSK';
const nb = () => brand(NAME, 'var(--s-acct)');
const PROFILE = ['Photoshop', 'Illustrator', 'InDesign', 'Figma', 'After Effects'];
const SVG = {
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  jobs: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 13h6M9 17h6"/>', apps: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16M15 4v16"/>',
  co: '<path d="M4 21V5l8-2v18M12 9h8v12M7 9h2M7 13h2M7 17h2M15 13h2M15 17h2"/>', me: '<circle cx="12" cy="9" r="3.5"/><path d="M5 20c0-3.9 3.1-7 7-7s7 3.1 7 7"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
  cap: '<path d="m2 9 10-5 10 5-10 5z"/><path d="M6 11v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5M22 9v6"/>', hand: '<circle cx="12" cy="4.5" r="2"/><path d="M12 7v6h5l2 6M12 13H8a5 5 0 1 0 5.5 6.5"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>', help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .8-1 1.5v.7M12 17h.01"/>',
  reload: '<path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/>', ext: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M10 14 17 7M12 7h5v5"/>', home: '<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/>',
  check: '<path d="m5 12 5 5 9-10"/>', bell: '<path d="M6 17V11a6 6 0 0 1 12 0v6l2 2H4zM10 21h4"/>', mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>'
};
const ic = (k, s = 15) => h('span', { class: 'cd-ic', html: `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SVG[k]}</svg>` });
const dv = (c, ...k) => h('div', { class: c }, ...k.flat(Infinity));
const sp = (c, ...k) => h('span', { class: c }, ...k.flat(Infinity));
const bar = (cls, pct) => dv('cd-bar', h('div', { class: 'cd-fill ' + cls, style: { width: pct + '%' } }));
const fill = (el, ...k) => { el.replaceChildren(...k.flat(Infinity).filter(x => x != null && x !== false)); return el; };
const day = o => { const d = new Date(); d.setDate(d.getDate() + o); return d; };
const fd = o => day(o).toLocaleDateString(T('fr-FR', 'en-GB'), { day: 'numeric', month: 'short', year: 'numeric' });
const money = n => (n == null ? '—' : T(`${Math.round(n / 1000)} k€`, `€${Math.round(n / 1000)}k`));
const when = o => (o == null ? '' : o < 0 ? T('en retard', 'overdue') : o === 0 ? T("aujourd'hui", 'today') : o === 1 ? T('demain', 'tomorrow') : T(`dans ${o} j`, `in ${o} d`));

/* ---------- données d'exemple (fictives) ---------- */
const STG = () => [['toSend', T('À envoyer', 'To send')], ['sent', T('Envoyée', 'Sent')], ['follow', T('À relancer', 'To follow up')], ['interview', T('Entretien', 'Interview')], ['offer', T('Proposition', 'Offer')], ['rejected', T('Refusée', 'Declined')]];
const stName = k => STG().find(s => s[0] === k)[1];
const HL = { good: ['Saine', 'Healthy', 'ok'], watch: ['À surveiller', 'To watch', 'wn'], unknown: ['Santé inconnue', 'Health unknown', ''] };
function makeData() {
  const co = (id, name, city, act, size, health, rich, x = {}) => ({ id, name, city, act: T(...act), size: T(...size), health, rich, ...x });
  const cos = [
    co('lumen', 'Atelier Lumen Création', 'Nantes', ['Agence de publicité', 'Advertising agency'], ['10 à 19 salariés', '10 to 19 employees'], 'good', 1, { siren: '900 100 201', form: 'SAS', naf: '73.11Z', born: 2014, boss: ['Hélène Orsay', T('Présidente', 'President')], ca: [1305000, 1450000], net: 96000 }),
    co('brume', 'Studio Brume & Fils', 'Nantes', ['Design spécialisé', 'Specialised design'], ['3 à 5 salariés', '3 to 5 employees'], 'watch', 1, { siren: '900 100 302', form: 'SARL', naf: '74.10Z', born: 2018, boss: ['Marc Delorme', T('Gérant', 'Manager')], ca: [342000, 380000], net: -22000 }),
    co('opale', 'Maison Opale Éditions', 'Angers', ['Édition de livres', 'Book publishing'], ['50 à 99 salariés', '50 to 99 employees'], 'good', 1, { siren: '900 100 403', form: 'SA', naf: '58.11Z', born: 2003, boss: ['Julien Vasseur', T('Directeur général', 'CEO')], ca: [8300000, 9200000], net: 410000 }),
    co('vent', 'Coopérative Vent Debout', 'Rennes', ['Spectacle vivant', 'Live performance'], ['20 à 49 salariés', '20 to 49 employees'], 'good', 1, { siren: '900 100 504', form: 'SCOP', naf: '90.01Z', born: 2011, boss: ['Inès Barrau', T('Co-gérante', 'Co-manager')], ca: [1900000, 2100000], net: 54000 }),
    co('pixel', 'Pixelfarm Interactive', 'Nantes', ['Programmation informatique', 'Software development'], ['10 à 19 salariés', '10 to 19 employees'], 'good', 1, { siren: '900 100 605', form: 'SAS', naf: '62.01Z', born: 2020, boss: ['Sacha Pelletier', T('Président', 'President')], ca: [990000, 1100000], net: 38000 }),
    co('nord', 'Cabinet Nordique Conseil', 'Lyon', ['Conseil de gestion', 'Management consulting'], ['100 à 199 salariés', '100 to 199 employees'], 'watch', 1, { siren: '900 100 807', form: 'SAS', naf: '70.22Z', born: 2008, boss: ['Rosalie Maurel', T('Présidente', 'President')], ca: [17900000, 18400000], net: -310000 }),
    co('aube', 'Association Aube Claire', 'Saint-Nazaire', ['Organisation à adhésion', 'Membership organisation'], ['6 à 9 salariés', '6 to 9 employees'], 'unknown', 0, { siren: '900 100 100', form: T('Association', 'Association'), naf: '94.99Z', born: 2009, boss: ['Paul Garnier', T('Directeur', 'Director')], ca: [610000, 640000], net: 8000 }),
    co('marmelade', 'Studio Marmelade Animation', 'Rennes', ['Production audiovisuelle', 'Audiovisual production'], ['6 à 9 salariés', '6 to 9 employees'], 'good', 0, { siren: '900 101 100', form: 'SAS', naf: '59.11A', born: 2016, boss: ['Zoé Tanguy', T('Présidente', 'President')], ca: [860000, 920000], net: 41000 }),
    co('aurore', 'Imprimerie Nouvelle Aurore', 'Saint-Herblain', ['Imprimerie', 'Printing'], ['20 à 49 salariés', '20 to 49 employees'], 'watch', 1, { siren: '900 101 009', form: 'SAS', naf: '18.12Z', born: 1989, boss: ['Bruno Esnault', T('Président', 'President')], ca: [4700000, 4800000], net: -150000 }),
    co('cerf', 'Théâtre du Grand Cerf', 'Angers', ['Salle de spectacles', 'Performing arts venue'], ['20 à 49 salariés', '20 to 49 employees'], 'good', 1, { siren: '900 100 908', form: T('Association', 'Association'), naf: '90.04Z', born: 1998, boss: ['Lucie Marchal', T('Directrice', 'Director')], ca: [3200000, 3300000], net: 21000 }),
    co('trois', 'Librairie des Trois Ponts', 'Nantes', ['Librairie', 'Bookshop'], ['3 à 5 salariés', '3 to 5 employees'], 'good', 1, { siren: '900 101 201', form: 'SARL', naf: '47.61F', born: 2012, boss: ['Mathis Rolland', T('Gérant', 'Manager')], ca: [590000, 610000], net: 12000 })];
  const DESC = T('Rattaché(e) à la direction artistique, vous concevez et déclinez les supports de communication des clients (print, web, réseaux) et suivez la fabrication jusqu\'à la livraison.', 'Reporting to the art director, you design and adapt client communication materials (print, web, social) and follow production through to delivery.');
  const job = (id, title, co, city, ct, sal, sk, score, days, st, src = 'France Travail') => ({ id, title: T(...title), co, city, ct, sal, sk, score, days, st, src, desc: DESC });
  const jobs = [
    job('g1', ['Graphiste maquettiste (H/F)', 'Layout graphic designer (M/F)'], 'lumen', 'Nantes (44)', 'CDI', [32000, 36000], ['Photoshop', 'Illustrator', 'InDesign'], 92, 1, 'applied'),
    job('g4', ['Motion designer', 'Motion designer'], 'pixel', 'Nantes (44)', 'CDI', [34000, 40000], ['After Effects', 'Figma'], 88, 4, 'applied', 'Apec'),
    job('g3', ['Chargé(e) de communication visuelle', 'Visual communication officer'], 'opale', 'Angers (49)', 'CDI', [30000, 34000], ['InDesign', 'Photoshop'], 76, 3, 'applied', 'Adzuna'),
    job('g2', ['Directeur(trice) artistique junior', 'Junior art director'], 'brume', 'Nantes (44)', 'CDD', [26400, 31200], ['Illustrator', 'Figma'], 81, 2, 'applied', 'Welcome to the Jungle'),
    job('g7', ['Assistant(e) de production graphique', 'Graphic production assistant'], 'vent', 'Rennes (35)', 'CDD', [22800, 25200], ['Photoshop', 'InDesign'], 74, 7, 'applied'),
    job('g6', ['Responsable studio graphique', 'Graphic studio manager'], 'nord', 'Lyon (69)', 'CDI', [42000, 48000], ['Figma', 'InDesign', 'Gestion de projet'], 58, 6, 'applied', T('Site carrière', 'Careers site')),
    job('g5', ['Graphiste, service communication', 'Graphic designer, communication team'], 'aube', 'Saint-Nazaire (44)', 'CDD', null, ['Illustrator', 'InDesign'], 69, 5, 'new', T('Emploi public', 'Public sector')),
    job('g8', ['Designer d\'interface (UI)', 'UI designer'], 'pixel', 'Nantes (44)', 'Freelance', [350, 450], ['Figma', 'Sketch'], 64, 9, 'new', 'LinkedIn'),
    job('g10', ['Illustrateur(trice) éditorial(e)', 'Editorial illustrator'], 'opale', 'Angers (49)', 'Freelance', null, ['Illustrator', 'Photoshop'], 82, 12, 'new', 'Welcome to the Jungle'),
    job('g11', ['Community manager visuel', 'Visual community manager'], 'brume', 'Nantes (44)', 'CDD', [24000, 27600], ['Photoshop', 'Canva'], 55, 14, 'new', 'Adzuna')];
  const ap = (id, job, co, title, stage, contact, email, due, hist, prio = 0) => ({ id, job, co, title, stage, contact, email, due, hist, prio, docs: [] });
  const H = (o, fr, en) => [o, T(fr, en)];
  const apps = [
    ap('a2', 'g4', 'pixel', jobs[1].title, 'sent', 'Sacha Pelletier', 'jobs@pixelfarm.example', -1, [H(-8, 'Candidature envoyée via la plateforme', 'Application sent through the platform')], 2),
    ap('a7', null, 'aube', T('Candidature spontanée', 'Unsolicited application'), 'offer', 'Paul Garnier', 'direction@aube-claire.example', null, [H(-10, 'Appel avec Paul Garnier : proposition reçue', 'Call with Paul Garnier: offer received')], 3),
    ap('a4', 'g2', 'brume', jobs[3].title, 'toSend', '', '', 1, [], 3),
    ap('a5', 'g7', 'vent', jobs[4].title, 'toSend', '', '', null, []),
    ap('a1', 'g1', 'lumen', jobs[0].title, 'interview', 'Hélène Orsay', 'contact@atelier-lumen.example', 2, [H(-12, 'Candidature envoyée', 'Application sent'), H(-6, 'Réponse : invitation à un entretien', 'Reply: invitation to an interview'), H(2, 'Entretien avec Hélène Orsay', 'Interview with Hélène Orsay')], 2),
    ap('a3', 'g3', 'opale', jobs[2].title, 'follow', 'Aurélie Tessier', 'rh@opale-editions.example', 0, [H(-15, 'Candidature envoyée', 'Application sent'), H(-7, 'Relance envoyée', 'Follow-up sent')]),
    { ...ap('a6', 'g6', 'nord', jobs[5].title, 'sent', '', '', 4, [H(-5, 'Candidature envoyée sur le site carrière', 'Application sent on the careers site')], 1), platform: 1 },
    ap('a9', null, 'cerf', T('Graphiste, saison culturelle', 'Graphic designer, cultural season'), 'sent', 'Lucie Marchal', 'communication@grand-cerf.example', 6, [H(-1, 'Candidature spontanée envoyée', 'Unsolicited application sent')]),
    ap('a8', null, 'lumen', T('Infographiste print (H/F)', 'Print graphic artist (M/F)'), 'rejected', '', '', null, [H(-25, 'Candidature envoyée', 'Application sent'), H(-9, 'Réponse négative', 'Negative reply')])];
  /* Formation : catalogue fictif façon Mon Compte Formation, une formation déjà suivie (abondement demandé). */
  const tr = (id, sk, title, org, city, price, hours, cert = '') => ({ id, sk, title: T(...title), org, city, price, hours, cert: cert || T(...title) });
  const cat = [
    tr('f1', 'Gestion de projet', ['Piloter un projet graphique', 'Running a design project'], 'Atelier Pivot Formation', 'Nantes', 2390, 70),
    tr('f2', 'Gestion de projet', ['Gestion de projet agile, certification', 'Agile project management, certified'], 'Campus Delta', null, 1490, 35),
    tr('f3', 'Sketch', ['Sketch : maquettes d\'interface', 'Sketch: interface mock-ups'], 'Studio École Ondine', null, 890, 21),
    tr('f4', 'Sketch', ['Design d\'interface, de Sketch à Figma', 'Interface design, from Sketch to Figma'], 'Les Ateliers du Quai', 'Rennes', 1980, 56),
    tr('f5', 'Canva', ['Canva pour les réseaux sociaux', 'Canva for social media'], 'Campus Delta', null, 420, 14),
    tr('f6', 'Canva', ['Communication visuelle avec Canva', 'Visual communication with Canva'], 'Atelier Pivot Formation', 'Nantes', 650, 21)];
  const training = { bal: 1840, at: -12, sub: 'rights', skSel: 'Gestion de projet', where: 'near', price: 'all',
    items: [{ id: 'f1', stage: 'funding', at: -4, due: 10, note: '' }], fundSel: 'f1' };
  return { cos, jobs, apps, cat, training, inclusion: false, mailed: 0 };
}

/* Textes écrits d'avance par la « IA » (les lettres restent en français, comme dans l'appli). */
const letter = (j, c) => `Madame, Monsieur,\n\nDepuis six ans, je transforme des idées en supports clairs et chaleureux : identités visuelles, éditions imprimées, campagnes pour le web. Votre offre « ${j.title} » à ${j.city.replace(/ \(\d+\)/, '')} décrit exactement le travail que je voudrais faire chez ${c.name}.\n\nChez Les Quatre Vents, j'ai refondu douze identités visuelles et mis en place une chaîne de production qui a réduit de moitié les allers-retours avec l'imprimeur. Je travaille chaque jour avec ${j.sk.filter(s => PROFILE.includes(s)).join(', ') || 'Illustrator'}, et je suis à l'aise pour suivre un projet de la première maquette à la livraison.\n\nJe serais heureuse de vous montrer mon portfolio et d'échanger sur vos prochains projets.\n\nCordialement,\nCamille Lavande`;
const relance = (a, c) => `Bonjour ${a.contact || ''},\n\nJe me permets de revenir vers vous au sujet de ma candidature au poste « ${a.title} », envoyée il y a une semaine. Elle m'est toujours chère : l'univers de ${c.name} correspond à ce que je sais faire.\n\nSi mon profil vous intéresse, je suis disponible pour un échange à votre convenance.\n\nBien cordialement,\nCamille Lavande`;
const analysis = j => {
  const ok = j.sk.filter(s => PROFILE.includes(s)), no = j.sk.filter(s => !PROFILE.includes(s));
  return T(`Verdict : ${j.score >= 80 ? 'fort' : j.score >= 65 ? 'moyen' : 'faible'}.\n\nVous couvrez ${ok.length} outil(s) sur ${j.sk.length} demandé(s) (${ok.join(', ') || 'aucun'}).\n${no.length ? 'À combler : ' + no.join(', ') + '.\n' : ''}\nConseils : mettez en avant la refonte de douze identités visuelles et la chaîne de production print ; joignez un portfolio de trois projets.\nQuestions utiles : quelle est la part de print et de web ? L'équipe compte-t-elle un directeur artistique ?`,
    `Verdict: ${j.score >= 80 ? 'strong' : j.score >= 65 ? 'moderate' : 'weak'}.\n\nYou cover ${ok.length} of ${j.sk.length} requested tools (${ok.join(', ') || 'none'}).\n${no.length ? 'To bridge: ' + no.join(', ') + '.\n' : ''}\nAdvice: highlight the twelve brand identities you redesigned and the print production workflow; attach a three-project portfolio.\nUseful questions: what is the print/web split? Does the team have an art director?`);
};

/* ---------- fenêtre ---------- */
export function open(app) {
  css(CSS);
  return wm.open({ id: 'app:' + app.id, appId: app.id, title: app.id, w: 1080, h: 690, minw: 820, minh: 540, bare: true, cls: 'socle', onclose: w => { w.dead = true; },
    build: w => {
      const D = makeData(), by = (l, id) => D[l].find(x => x.id === id);
      const st = { view: 'today', jobTab: 'new', jobSel: null, jobQ: '', appMode: 'list', appSel: 'a2', appQ: '', doneOpen: false, coSel: null, prof: 'identity', inclTab: 'home', open: new Set() };
      const root = h('div', { class: 'cdesk', tabindex: '-1' });
      const side = h('nav', { class: 'cd-side' }), main = h('div', { class: 'cd-main' });
      const alive = () => !w.dead;
      const go = (v, x = {}) => { Object.assign(st, x, { view: v }); sfx.tick(); draw(); };

      /* feuille modale plate (Échap ferme) */
      function sheet({ title, body, foot, width = 460 }) {
        const card = h('div', { class: 'cd-sheet', role: 'dialog', 'aria-modal': 'true', 'aria-label': title, style: { width: width + 'px' } }, h('div', { class: 'cd-st' }, title), h('div', { class: 'cd-sb' }, body), foot ? h('div', { class: 'cd-sf' }, foot) : null);
        const back = h('div', { class: 'cd-back' }, card);
        const close = () => { back.remove(); root.focus({ preventScroll: true }); };
        back.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } });
        back.addEventListener('mousedown', e => { if (e.target === back) close(); });
        root.append(back); (card.querySelector('.acc,input,textarea,button') || card).focus?.({ preventScroll: true });
        return { close, card };
      }
      /* fonction de l'activation complète */
      const locked = what => {
        sfx.click();
        const s = sheet({ title: T('Fonction de l’activation complète', 'Full activation feature'), width: 470,
          body: [h('p', {}, T(`« ${what} » est débloqué par l’activation complète de `, `“${what}” is unlocked by the full activation of `), h('b', { html: nb() }), T('. Cette démonstration est une version limitée : l’activation complète, payante, lève ces limites.', '. This demo is a limited version: the paid full activation lifts these limits.')),
            h('p', { class: 'mut' }, T('Rien n’est envoyé ni enregistré dans cette démonstration.', 'Nothing is sent or saved in this demo.'))],
          foot: [h('button', { class: 'sbtn', onclick: () => s.close() }, T('Plus tard', 'Later')), dlBtn(app)] });
      };
      const lockBtn = (label, what, cls = '') => h('button', { class: 'sbtn cd-lk ' + cls, onclick: () => locked(what ?? label) }, ic('lock', 13), label);

      /* ---------- pièces communes ---------- */
      const badge = (txt, k = '') => sp('cd-bd ' + k, txt);
      const scoreTxt = s => (s >= 80 ? [T('Très bien pour vous', 'Great match'), 'ok'] : s >= 65 ? [T('Bien pour vous', 'Good match'), 'ac'] : [T('Assez bien', 'Fair match'), 'wn']);
      const jobSub = j => `${by('cos', j.co).name} · ${j.city} · ${j.ct}`;
      const dueApps = () => D.apps.filter(a => !a.platform && (a.stage === 'follow' || (a.stage === 'sent' && a.due != null && a.due <= 0)));
      const eur = n => (n == null ? '—' : Math.round(n).toLocaleString('fr-FR') + ' €');
      const plan = id => { const f = by('cat', id), it = D.training.items.find(x => x.id === id), fee = 150, gap = Math.max(0, f.price - D.training.bal), asked = !!it && ['funding', 'accepted', 'training', 'done'].includes(it.stage);
        return { f, it, fee, cover: Math.min(f.price, D.training.bal), abond: gap, rest: (asked || !gap ? 0 : gap) + fee, restWithout: gap + fee, asked }; };
      const trainDue = () => D.training.items.filter(x => x.stage === 'funding');
      const toSend = () => D.apps.filter(a => a.stage === 'toSend');
      const bucket = a => (['toSend', 'follow'].includes(a.stage) || (a.platform && a.stage === 'sent') || (a.stage === 'sent' && a.due != null && a.due <= 0) || a.stage === 'offer' ? 0 : a.stage === 'rejected' ? 2 : 1);
      const nextAct = a => {
        const c = by('cos', a.co).name;
        if (a.platform && a.stage === 'sent') return [T(`Consulter le statut de votre candidature chez ${c} sur la plateforme.`, `Check your application's status with ${c} on the platform.`), 'wn'];
        return { toSend: [T(`Envoyer votre candidature à ${c}.`, `Send your application to ${c}.`), 'neu'], sent: a.due != null && a.due <= 0 ? [T(`Relancer ${c} aujourd'hui.`, `Follow up with ${c} today.`), 'wn'] : [T(`Attendre la réponse de ${c}.`, `Wait for ${c}'s reply.`), 'ac'],
          follow: [T(`Relancer ${c} aujourd'hui.`, `Follow up with ${c} today.`), 'wn'], interview: [T(`Préparer l'entretien avec ${c}.`, `Prepare the interview with ${c}.`), 'ok'], offer: [T(`Répondre à la proposition de ${c}.`, `Reply to the offer from ${c}.`), 'wn'], rejected: [T('Terminée.', 'Closed.'), 'neu'] }[a.stage];
      };
      const addApp = j => {
        if (D.apps.some(a => a.job === j.id || (!by('jobs', j.id) && a.co === j.co && a.title === j.title))) return;
        D.apps.unshift({ id: 'n' + D.apps.length, job: by('jobs', j.id) ? j.id : null, co: j.co, title: j.title, stage: 'toSend', contact: '', email: '', due: null, hist: [[0, T('Candidature créée depuis l’offre', 'Application created from the job')]], prio: 0, docs: [] });
        j.st = 'applied'; sfx.pop();
      };

      /* ---------- rédaction assistée (IA simulée) ---------- */
      function writer(a, kind) {
        const c = by('cos', a.co), j = a.job ? by('jobs', a.job) : { title: a.title, city: c.city, sk: PROFILE.slice(0, 2) };
        const label = kind === 'relance' ? T('Lettre de relance', 'Follow-up letter') : T('Lettre de motivation', 'Cover letter');
        const out = h('textarea', { class: 'cd-ta', spellcheck: 'false', readonly: true, 'aria-label': label }), note = h('small', { class: 'mut' });
        let token = 0;
        const gen = async () => {
          const me = ++token; save.disabled = true; again.disabled = true;
          note.textContent = T('Rédaction à partir de l’offre, de votre profil et du ton choisi…', 'Writing from the job post, your profile and the chosen tone…');
          const text = kind === 'relance' ? relance(a, c) : letter(j, c);
          out.readOnly = true; out.value = ''; let i = 0;
          if (reduced()) out.value = text; else while (i < text.length && me === token && alive()) { i += 5; out.value = text.slice(0, i); out.scrollTop = out.scrollHeight; if (i % 25 === 0) sfx.tick(); await wait(16); }
          if (me !== token) return; out.value = text; out.readOnly = false; save.disabled = false; again.disabled = false;
          note.textContent = T('Relisez et corrigez : l’IA propose, vous décidez. Rien n’est envoyé.', 'Read and edit: the AI suggests, you decide. Nothing is sent.');
        };
        const save = h('button', { class: 'sbtn acc', onclick: () => { a.docs.push({ t: label + ' : ' + c.name, k: label, o: 0 }); a.hist.push([0, T(`${label} enregistrée`, `${label} saved`)]); s.close(); sfx.done(); st.open.add(a.id + 'doc'); draw(); toast({ icon: icon(app.id), title: NAME, body: T('Lettre enregistrée dans la candidature.', 'Letter saved in the application.') }); } }, T('ENREGISTRER', 'SAVE'));
        const again = h('button', { class: 'sbtn', onclick: () => { sfx.click(); gen(); } }, T('Nouvelle version', 'New version'));
        const s = sheet({ title: label + ' : ' + c.name, width: 600,
          body: [dv('cd-row', aiBadge(T('IA', 'AI')), note), out, h('small', { class: 'mut' }, T('', 'Letters are written in French, as in the app.'))],
          foot: [lockBtn(T('Exporter en PDF', 'Export as PDF'), T('Exporter en PDF', 'Export as PDF')), h('button', { class: 'sbtn', onclick: () => { navigator.clipboard?.writeText(out.value).catch(() => {}); toast({ icon: icon(app.id), title: NAME, body: T('Texte copié.', 'Text copied.') }); } }, T('Copier', 'Copy')), again, save] });
        gen();
      }

      /* ---------- collecte d'offres (simulée) ---------- */
      const POOL = () => [
        { id: 'p1', title: T('Graphiste packaging (H/F)', 'Packaging graphic designer (M/F)'), co: 'aurore', city: 'Saint-Herblain (44)', ct: 'CDI', sal: [30000, 34000], sk: ['Illustrator', 'Photoshop'], score: 84, days: 0, src: 'France Travail' },
        { id: 'p2', title: T('Motion designer junior', 'Junior motion designer'), co: 'marmelade', city: 'Rennes (35)', ct: 'CDD', sal: [25200, 28800], sk: ['After Effects', 'Photoshop'], score: 86, days: 0, src: 'Adzuna' },
        { id: 'p3', title: T('Chargé(e) de communication', 'Communication officer'), co: 'cerf', city: 'Angers (49)', ct: 'CDI', sal: [29000, 33000], sk: ['InDesign', 'Figma'], score: 73, days: 0, src: T('Emploi public', 'Public sector') }];
      function collect() {
        const srcs = [['France Travail', 1], ['Adzuna', 1], [T('Emploi public', 'Public sector'), 1], [T('Pages surveillées', 'Watched pages'), 0]].map(([n, on]) => ({ n, on })), log = h('div', { class: 'cd-log' });
        const go_ = h('button', { class: 'sbtn acc', onclick: run }, T('RECHERCHER', 'SEARCH'));
        const boxes = srcs.map(x => { const cb = h('span', { class: 'cb' + (x.on ? ' on' : '') }, x.on ? '✓' : ''), b = h('button', { class: 'cd-chk', role: 'checkbox', 'aria-checked': !!x.on, onclick: () => { x.on = !x.on; b.setAttribute('aria-checked', x.on); cb.className = 'cb' + (x.on ? ' on' : ''); cb.textContent = x.on ? '✓' : ''; sfx.tick(); } }, cb, x.n); return b; });
        const kw = h('input', { class: 'cd-in', value: T('graphiste, motion', 'graphic designer, motion'), 'aria-label': T('Mots-clés', 'Keywords') });
        async function run() {
          go_.disabled = true; log.replaceChildren();
          const rows = srcs.filter(x => x.on); let n = 0;
          for (const { n: name } of rows) { const r = h('div', { class: 'cd-lr' }, sp('', name), sp('mut', '…')); log.append(r); if (!reduced()) await wait(520); if (!alive()) return; n = Math.min(3, n + 1); r.lastChild.textContent = T(`${n === 1 ? 6 : 4} offres lues`, `${n === 1 ? 6 : 4} jobs read`); r.lastChild.className = 'ok'; sfx.tick(); }
          const add = POOL().filter(p => !D.jobs.some(j => j.id === p.id)).map(p => ({ ...p, st: 'new', desc: D.jobs[0].desc, fresh: 1 }));
          D.jobs.unshift(...add); st.jobTab = 'new'; st.jobSel = add[0]?.id ?? null; sfx.done(); draw();
          log.append(h('div', { class: 'cd-lr' }, sp('ok', T(`${add.length} nouvelles offres triées par adéquation avec votre profil.`, `${add.length} new jobs ranked by fit with your profile.`))));
          go_.textContent = T('FERMER', 'CLOSE'); go_.disabled = false; go_.onclick = () => s.close();
        }
        const s = sheet({ title: T('Chercher de nouvelles offres', 'Search for new jobs'), width: 520,
          body: [h('p', { class: 'mut' }, T('Sources officielles et pages que vous avez choisies : rien d’exploré sans votre demande.', 'Official sources and pages you chose: nothing is crawled without your request.')), h('div', { class: 'cd-chks' }, boxes), kw, log, h('p', { class: 'mut cd-demo' }, ic('lock', 12), T('Démo : 3 résultats par recherche. L’activation complète les lève.', 'Demo: 3 results per search. Full activation lifts the limit.'))],
          foot: [h('button', { class: 'sbtn', onclick: () => s.close() }, T('Annuler', 'Cancel')), go_] });
      }
      function paste() {
        const ta = h('textarea', { class: 'cd-ta cd-short', 'aria-label': T('Texte de l’annonce', 'Job post text') }); ta.value = T('Librairie des Trois Ponts recrute un(e) directeur(trice) artistique print (CDI), Nantes. Vous concevez nos catalogues et affiches. Maîtrise d’InDesign et Photoshop. 31 à 35 k€.', 'Librairie des Trois Ponts is hiring a print art director (permanent), Nantes. You design our catalogues and posters. InDesign and Photoshop required. €31-35k.');
        const ok = h('button', { class: 'sbtn acc', onclick: async () => { ok.disabled = true; ok.textContent = '…'; if (!reduced()) await wait(700); if (!alive()) return; const j = { id: 'pp', title: T('Directeur(trice) artistique print', 'Print art director'), co: 'trois', city: 'Nantes (44)', ct: 'CDI', sal: [31000, 35000], sk: ['InDesign', 'Photoshop'], score: 77, days: 0, st: 'new', src: T('Texte collé', 'Pasted text'), desc: D.jobs[0].desc, fresh: 1 }; if (!by('jobs', 'pp')) D.jobs.unshift(j); st.jobTab = 'new'; st.jobSel = 'pp'; s.close(); sfx.done(); draw(); } }, T('ANALYSER', 'ANALYSE'));
        const s = sheet({ title: T('J’ai trouvé une annonce', 'I found a job post'), width: 540, body: [h('p', { class: 'mut' }, T('Collez le texte d’une annonce (LinkedIn, Indeed ou autre) : CAREERDeSK en extrait le poste, la société et le contrat. Rien n’est exploré automatiquement.', 'Paste a job post (LinkedIn, Indeed or other): CAREERDeSK extracts the role, company and contract. Nothing is crawled automatically.')), ta], foot: [h('button', { class: 'sbtn', onclick: () => s.close() }, T('Annuler', 'Cancel')), ok] });
      }

      /* ---------- vues ---------- */
      function viewToday() {
        const due = dueApps(), ts = toSend(), good = D.jobs.filter(j => j.st === 'new' && j.score >= 70).length, sent = D.apps.filter(a => a.stage !== 'toSend').length;
        const plat = D.apps.filter(a => a.platform && a.stage === 'sent'), td = trainDue();
        const row = (t, p, btn) => dv('cd-task', dv('', h('b', {}, t), h('p', {}, p)), btn);
        const watch = D.jobs.filter(j => j.st === 'new').sort((a, b) => b.score - a.score).slice(0, 2), next = D.apps.filter(a => a.stage === 'sent' && a.due > 0 && !a.platform).sort((a, b) => a.due - b.due).slice(0, 2);
        const mini = (title, rows, empty) => dv('cd-card cd-grow', h('h3', {}, title), rows.length ? rows : h('p', { class: 'mut' }, empty));
        return [dv('cd-page', h('h2', {}, T('Aujourd’hui', 'Today'))), dv('cd-today', dv('cd-head', dv('cd-date', day(0).toLocaleDateString(T('fr-FR', 'en-GB'), { weekday: 'long', day: 'numeric', month: 'long' })), h('h2', {}, T('Bonjour Camille. Voici ce que vous pouvez faire aujourd’hui.', 'Hello Camille. Here is what you can do today.'))),
          dv('cd-cols', dv('cd-card cd-grow cd-todo', h('h3', {}, T('À faire aujourd’hui', 'To do today')),
            plat.length ? row(T(`${plat.length} candidature à suivre sur sa plateforme`, `${plat.length} application to check on its platform`), T(`${plat.map(a => by('cos', a.co).name).join(', ')}. Consultez le statut sur le site : ces plateformes ne permettent pas de relancer.`, `${plat.map(a => by('cos', a.co).name).join(', ')}. Check the status on the site: these platforms don't allow follow-ups.`), h('button', { class: 'sbtn', onclick: () => go('apps', { appSel: plat[0].id }) }, T('Ouvrir', 'Open'))) : null,
            due.length ? row(T(`${due.length} relance${due.length > 1 ? 's' : ''} à faire`, `${due.length} follow-up${due.length > 1 ? 's' : ''} to send`), T(`Sans réponse depuis plusieurs jours : ${due.map(a => by('cos', a.co).name).join(', ')}. Un court message suffit.`, `No reply for several days: ${due.map(a => by('cos', a.co).name).join(', ')}. A short message is enough.`), h('button', { class: 'sbtn', onclick: () => go('apps', { appSel: due[0].id }) }, T('Relancer', 'Follow up'))) : null,
            td.map(it => row(T(`Réponse de France Travail attendue avant le ${fd(it.due)}`, `France Travail's reply due by ${fd(it.due)}`), T(`Abondement demandé pour « ${by('cat', it.id).title} ». Notez la réponse dès qu’elle arrive.`, `Top-up requested for “${by('cat', it.id).title}”. Record the reply as soon as it arrives.`), h('button', { class: 'sbtn', onclick: () => { D.training.sub = 'track'; go('training'); } }, T('Voir mes démarches', 'See my steps')))),
            ts.length ? row(T(`${ts.length} candidature${ts.length > 1 ? 's' : ''} à envoyer`, `${ts.length} application${ts.length > 1 ? 's' : ''} to send`), T(`${ts.map(a => by('cos', a.co).name).join(', ')}. Écrivez la lettre, envoyez-la, puis passez-la à « Envoyée ».`, `${ts.map(a => by('cos', a.co).name).join(', ')}. Write the letter, send it, then move it to “Sent”.`), h('button', { class: 'sbtn', onclick: () => go('apps', { appSel: ts[0].id }) }, T('Préparer l’envoi', 'Prepare to send'))) : null,
            good ? row(T(`${good} offre${good > 1 ? 's' : ''} vous correspondent bien`, `${good} job${good > 1 ? 's' : ''} fit you well`), T('Lisez-les et ajoutez à vos candidatures celles qui vous intéressent.', 'Read them and add the ones you like to your applications.'), h('button', { class: 'sbtn', onclick: () => go('jobs', { jobTab: 'new' }) }, T('Voir les offres', 'See jobs'))) : null,
            !plat.length && !due.length && !td.length && !ts.length && !good ? h('p', { class: 'mut' }, T('Rien d’urgent. Lancez une recherche pour trouver de nouvelles offres.', 'Nothing urgent. Run a search to find new jobs.')) : null),
          dv('cd-card cd-side2', dv('cd-row', h('h3', {}, T('Où vous en êtes', 'Where you stand')), lockBtn(T('Bilan complet', 'Full report'), T('Mon bilan : réponses, délais et sources qui marchent', 'My report: replies, delays and sources that work'), 'cd-link')), dv('cd-stats', [[sent, T('envoyées', 'sent')], [D.apps.filter(a => a.stage === 'sent' || a.stage === 'follow').length, T('en attente', 'waiting')], [D.apps.filter(a => a.stage === 'interview').length, T('entretiens', 'interviews')]].map(([n, l]) => dv('', h('b', {}, String(n)), h('small', {}, l)))),
            h('p', { class: 'mut' }, T('Vous obtenez une réponse dans 50 % des cas, en 13 jours en moyenne.', 'You get a reply in 50% of cases, after 13 days on average.')))),
          dv('cd-cols', mini(T('Offres à regarder', 'Jobs to look at'), watch.map(j => h('button', { class: 'cd-mini', onclick: () => go('jobs', { jobTab: 'new', jobSel: j.id }) }, dv('', h('b', {}, j.title), h('small', {}, jobSub(j))), sp('mut', scoreTxt(j.score)[0]))), T('Aucune offre à trier.', 'No jobs to sort.')),
            mini(T('Prochaines relances', 'Upcoming follow-ups'), next.map(a => h('button', { class: 'cd-mini', onclick: () => go('apps', { appSel: a.id }) }, dv('', h('b', {}, a.title), h('small', {}, by('cos', a.co).name)), sp('mut', when(a.due)))), T('Aucune relance prévue.', 'No follow-up planned.'))))];
      }

      function jobDetail(j) {
        const c = by('cos', j.co), ok = j.sk.filter(s => PROFILE.includes(s)), no = j.sk.filter(s => !PROFILE.includes(s)), [sl, sk] = scoreTxt(j.score), box = h('div', { class: 'cd-ai', 'aria-live': 'polite' });
        const sal = j.sal ? (j.sal[0] > 1000 ? `${money(j.sal[0])} – ${money(j.sal[1])} ${T('/ an', '/ yr')}` : `${j.sal[0]} – ${j.sal[1]} € ${T('/ jour', '/ day')}`) : T('Salaire non précisé', 'Salary not stated');
        return dv('cd-det', h('h2', {}, j.title), dv('cd-sub', jobSub(j)), dv('cd-chips', badge(sl, sk), badge(sal), badge(T('Source : ', 'Source: ') + j.src), badge(T(`il y a ${j.days || 0} j`, `${j.days || 0} d ago`))),
          dv('cd-sec', h('h4', {}, T('Adéquation avec votre dossier', 'Fit with your file')), dv('cd-meter', bar(sk, j.score), sp('', j.score + ' %')), dv('cd-tags', ok.map(s => badge('✓ ' + s, 'ok')), no.map(s => badge(s, 'neu')))),
          dv('cd-sec', h('h4', {}, T('L’annonce', 'The post')), h('p', {}, j.desc)),
          dv('cd-sec', dv('cd-row', h('h4', {}, T('Analyse de l’IA', 'AI analysis')), aiBadge(T('IA', 'AI'))), box, h('button', { class: 'sbtn', onclick: async e => { e.target.disabled = true; await stream(box, analysis(j), { alive, cps: 140 }); e.target.disabled = false; } }, T('Analyser avec l’IA', 'Analyse with AI'))),
          dv('cd-acts', j.st === 'new' ? [h('button', { class: 'sbtn', onclick: () => { j.st = 'dismissed'; st.jobSel = null; sfx.click(); draw(); } }, T('Écarter', 'Dismiss')), h('button', { class: 'sbtn', onclick: () => { j.st = 'kept'; sfx.click(); draw(); } }, T('Garder', 'Keep')), h('button', { class: 'sbtn act', onclick: () => { addApp(j); go('apps', { appSel: D.apps.find(a => a.job === j.id).id }); } }, T('Ajouter aux candidatures', 'Add to applications'))]
            : j.st === 'applied' ? [sp('mut', T('Déjà dans vos candidatures.', 'Already in your applications.')), h('button', { class: 'sbtn', onclick: () => go('apps', { appSel: (D.apps.find(a => a.job === j.id) || {}).id }) }, T('Ouvrir la candidature', 'Open the application'))]
            : [h('button', { class: 'sbtn', onclick: () => { j.st = 'new'; draw(); } }, T('Remettre à trier', 'Back to sort')), j.st === 'kept' ? h('button', { class: 'sbtn act', onclick: () => { addApp(j); go('apps', { appSel: D.apps.find(a => a.job === j.id).id }); } }, T('Ajouter aux candidatures', 'Add to applications')) : null]));
      }
      function viewJobs() {
        const pub = j => j.src === T('Emploi public', 'Public sector');
        const tabs = [['new', T('À trier', 'To sort')], ['kept', T('Gardées', 'Kept')], ['dismissed', T('Écartées', 'Dismissed')], ['public', T('Secteur public', 'Public sector')]];
        const inTab = (j, k) => (k === 'public' ? pub(j) && j.st !== 'dismissed' : j.st === k);
        const q = st.jobQ.trim().toLowerCase(), list = D.jobs.filter(j => inTab(j, st.jobTab) && (!q || (j.title + ' ' + by('cos', j.co).name).toLowerCase().includes(q))).sort((x, y) => (y.fresh || 0) - (x.fresh || 0) || y.score - x.score);
        if (!list.some(j => j.id === st.jobSel)) st.jobSel = list[0]?.id ?? null;
        const sel = st.jobSel && by('jobs', st.jobSel);
        const search = h('input', { class: 'cd-in cd-q', placeholder: T('Rechercher une offre', 'Search jobs'), value: st.jobQ, 'aria-label': T('Rechercher une offre', 'Search jobs'),
          oninput: e => { st.jobQ = e.target.value; const pos = e.target.selectionStart; draw(); const n = main.querySelector('.cd-q'); n?.focus(); n?.setSelectionRange(pos, pos); } });
        return [dv('cd-page', h('h2', {}, T('Offres', 'Jobs')), dv('cd-tools', search, lockBtn(T('Filtres', 'Filters'), T('Filtres par contrat, distance, salaire et source', 'Filters by contract, distance, salary and source')))),
          dv('cd-tabs', tabs.map(([k, l]) => { const n = k === 'kept' ? 0 : D.jobs.filter(j => inTab(j, k)).length; return h('button', { class: st.jobTab === k ? 'on' : '', onclick: () => { st.jobTab = k; sfx.tick(); draw(); } }, l, n && k !== 'public' ? sp('cd-tn', String(n)) : null); })),
          dv('cd-split', dv('cd-list cd-panel', list.length ? list.map(j => { const [l, k] = scoreTxt(j.score); return h('button', { class: 'cd-li' + (j.id === st.jobSel ? ' on' : '') + (j.fresh ? ' fresh' : ''), onclick: () => { st.jobSel = j.id; sfx.tick(); draw(); } }, h('b', {}, j.title), h('small', {}, jobSub(j)), sp('cd-sc ' + k, l)); }) : h('p', { class: 'mut cd-empty' }, T('Rien ici pour le moment.', 'Nothing here yet.'))),
            sel ? dv('cd-pane cd-panel', jobDetail(sel)) : dv('cd-pane', h('p', { class: 'mut cd-empty' }, T('Sélectionnez une offre.', 'Select a job.'))))];
      }
      /* Lecture des e-mails d'alerte (MAiLS ou Mail) : simulée. */
      async function readAlerts() {
        if (st.reading) return; st.reading = true; draw();
        if (!reduced()) await wait(1100); if (!alive()) return;
        const add = [{ id: 'm1', title: T('Graphiste print et web (H/F)', 'Print and web graphic designer (M/F)'), co: 'trois', city: 'Nantes (44)', ct: 'CDI', sal: [28000, 31000], sk: ['InDesign', 'Illustrator'], score: 79, days: 0, src: 'HelloWork' },
          { id: 'm2', title: T('Infographiste 3D junior', 'Junior 3D graphic artist'), co: 'marmelade', city: 'Rennes (35)', ct: 'CDD', sal: null, sk: ['Blender', 'Photoshop'], score: 62, days: 0, src: 'Indeed' }]
          .filter(p => !by('jobs', p.id)).map(p => ({ ...p, st: 'new', desc: D.jobs[0].desc, fresh: 1 }));
        D.jobs.unshift(...add); st.reading = false; st.view = 'jobs'; st.jobTab = 'new'; st.jobSel = add[0]?.id ?? st.jobSel; sfx.done(); draw();
        toast({ icon: icon(app.id), title: NAME, body: add.length ? T(`2 alertes lues : ${add.length} offres ajoutées. Les e-mails traités vont à la corbeille de votre messagerie.`, `2 alerts read: ${add.length} jobs added. Processed e-mails go to your mailbox's trash.`) : T('Aucune nouvelle alerte.', 'No new alert.') });
      }

      function stageBar(a) {
        const steps = [[T('Envoyée', 'Sent'), ['sent', 'follow', 'interview', 'offer', 'rejected']], [T('Relance', 'Follow-up'), ['follow', 'interview', 'offer', 'rejected']], [T('Entretien', 'Interview'), ['interview', 'offer']], [T('Réponse', 'Reply'), ['offer', 'rejected']]];
        return dv('cd-steps', steps.map(([l, on], i) => dv('cd-stp' + (on.includes(a.stage) ? ' on' : '') + (steps[i + 1] && !steps[i + 1][1].includes(a.stage) && on.includes(a.stage) ? ' cur' : ''), dv('cd-dot'), sp('', l))));
      }
      function appDetail(a) {
        const c = by('cos', a.co), [txt, k] = nextAct(a), isDue = k === 'wn' && a.stage !== 'offer' && !a.platform;
        const got = h('button', { class: 'sbtn', onclick: () => reply(a) }, T('J’ai reçu une réponse', 'I got a reply'));
        const mv = s => { a.stage = s; a.hist.push([0, T(`Étape : ${stName(s)}`, `Step: ${stName(s)}`)]); if (s === 'sent') a.due = 7; sfx.pop(); draw(); };
        const sect = (key, title, right, body) => dv('cd-acc' + (st.open.has(a.id + key) ? ' open' : ''), h('button', { class: 'cd-acch', 'aria-expanded': st.open.has(a.id + key), onclick: () => { const q = a.id + key; st.open.has(q) ? st.open.delete(q) : st.open.add(q); sfx.tick(); draw(); } }, h('b', {}, title), sp('mut', right), sp('cd-chev', '›')), st.open.has(a.id + key) ? dv('cd-accb', body) : null);
        return dv('cd-det', h('h2', {}, a.title), dv('cd-sub', `${c.name} · ${c.city} · ${T('priorité', 'priority')} ${[T('normale', 'normal'), T('basse', 'low'), T('haute', 'high'), T('urgente', 'urgent')][a.prio]}`),
          a.stage !== 'toSend' ? stageBar(a) : null,
          dv('cd-next ' + (isDue ? 'due' : k), h('b', {}, a.stage === 'toSend' ? T('Prochaine étape', 'Next step') : isDue ? T('C’est le moment de relancer', 'Time to follow up') : T('Prochaine étape', 'Next step')), h('p', {}, a.stage === 'follow' || isDue ? T('Sans réponse depuis 7 jours. L’IA rédige le message à partir de l’annonce et de la lettre que vous avez envoyée.', 'No reply for 7 days. The AI writes the message from the job post and the letter you sent.') : txt),
            dv('cd-acts l', a.stage === 'toSend' ? [h('button', { class: 'sbtn act', onclick: () => writer(a, 'lettre') }, T('Écrire la lettre', 'Write the letter')), h('button', { class: 'sbtn', onclick: () => mv('sent') }, T('Marquer comme envoyée', 'Mark as sent'))]
              : isDue ? [h('button', { class: 'sbtn act', onclick: () => writer(a, 'relance') }, T('Écrire la relance', 'Write the follow-up')), h('button', { class: 'sbtn', onclick: () => { a.stage = 'sent'; a.due = 3; sfx.click(); draw(); } }, T('Me le rappeler dans 3 jours', 'Remind me in 3 days')), got]
              : a.platform && a.stage === 'sent' ? [h('button', { class: 'sbtn act', onclick: () => toast({ icon: icon(app.id), title: NAME, body: T('Le site de la plateforme s’ouvre dans le navigateur intégré de l’appli (non simulé ici).', 'The platform site opens in the app’s built-in browser (not simulated here).') }) }, T('Ouvrir la plateforme', 'Open the platform')), got]
              : a.stage === 'sent' ? [got]
              : a.stage === 'interview' ? [h('button', { class: 'sbtn act', onclick: () => toast({ icon: icon(app.id), title: NAME, body: T('Questions probables et points à préparer générés par l’IA (simulation).', 'Likely questions and talking points generated by the AI (simulation).') }) }, T('Préparer l’entretien', 'Prepare the interview'))] : [])),
          sect('c', T('Contact', 'Contact'), a.contact ? `${a.contact} · ${a.email}` : T('Aucun contact', 'No contact'), h('p', {}, a.contact ? `${a.contact} — ${a.email}` : T('Ajoutez le nom et l’e-mail de la personne à relancer.', 'Add the name and email of the person to follow up.'))),
          sect('doc', T('Lettre de motivation & lettre de relance', 'Cover letter & follow-up letter'), a.docs.length ? '' : T('Aucune', 'None'), [a.docs.map(d => dv('cd-doc', ic('mail'), dv('', h('b', {}, d.t), h('small', {}, `${d.k} · ${fd(0)}`)), h('button', { class: 'sbtn', onclick: () => toast({ icon: icon(app.id), title: NAME, body: T('Aperçu A4 ouvert dans l’appli (non simulé ici).', 'A4 preview opens in the app (not simulated here).') }) }, T('Ouvrir', 'Open')))), dv('cd-acts l', h('button', { class: 'sbtn', onclick: () => writer(a, 'lettre') }, T('Écrire', 'Write')))]),
          sect('s', T('Détails', 'Details'), `${stName(a.stage)} · ${T('priorité', 'priority')} ${[T('normale', 'normal'), T('basse', 'low'), T('haute', 'high'), T('urgente', 'urgent')][a.prio]}`, [h('small', { class: 'mut' }, T('Étape', 'Step')), dv('cd-seg', STG().map(([s, l]) => h('button', { class: a.stage === s ? 'on' : '', onclick: () => mv(s) }, l)))]),
          sect('l', T('Lieu du poste', 'Job location'), a.job ? by('jobs', a.job).city : c.city, h('p', {}, T(`${c.city} : le trajet depuis votre adresse est calculé dans l’appli (Plans), puis ajouté à vos rendez-vous.`, `${c.city}: the trip from your address is worked out in the app (Maps), then added to your appointments.`))),
          sect('p', T('Préparation d’entretien', 'Interview preparation'), '', [h('p', { class: 'mut' }, T('L’IA prépare les questions probables, les points forts à citer et les questions à poser, à partir de l’annonce et de votre dossier.', 'The AI prepares likely questions, strengths to mention and questions to ask, from the job post and your file.')), lockBtn(T('Préparer avec l’IA', 'Prepare with AI'), T('Préparation d’entretien par l’IA', 'AI interview preparation'))]),
          sect('h', T('Notes et historique', 'Notes and history'), T(`${a.hist.length} échange${a.hist.length > 1 ? 's' : ''}`, `${a.hist.length} entr${a.hist.length > 1 ? 'ies' : 'y'}`), a.hist.length ? a.hist.slice().sort((x, y) => y[0] - x[0]).map(([o, t]) => dv('cd-ev', sp('mut', fd(o)), sp('', t))) : h('p', { class: 'mut' }, T('Aucun échange pour le moment.', 'No activity yet.'))),
          h('p', { class: 'mut cd-auto' }, T('Les modifications sont enregistrées automatiquement.', 'Changes are saved automatically.')));
      }
      function viewApps() {
        const q = st.appQ.trim().toLowerCase(), hit = a => !q || [a.title, by('cos', a.co).name, a.contact].join(' ').toLowerCase().includes(q);
        const sel = by('apps', st.appSel) || D.apps[0];
        const modes = [['list', T('Liste', 'List')], ['board', T('Par étape', 'By step')]];
        const search = h('input', { class: 'cd-in cd-q', placeholder: T('Poste, société, contact', 'Role, company, contact'), value: st.appQ, 'aria-label': T('Rechercher une candidature', 'Search applications'),
          oninput: e => { st.appQ = e.target.value; const pos = e.target.selectionStart; draw(); const n = main.querySelector('.cd-q'); n?.focus(); n?.setSelectionRange(pos, pos); } });
        const add = lockBtn(T('Ajouter', 'Add'), T('Ajouter une candidature à la main ou depuis une entreprise', 'Add an application by hand or from a company'), 'cd-link');
        const head = [dv('cd-page', h('h2', {}, T('Candidatures', 'Applications')), dv('cd-tools', add)), dv('cd-tabs', modes.map(([k, l]) => h('button', { class: st.appMode === k ? 'on' : '', onclick: () => { st.appMode = k; sfx.tick(); draw(); } }, l)), search)];
        if (st.appMode === 'board') return [head, dv('cd-board', STG().map(([s, l]) => dv('cd-col', dv('cd-colh', l, sp('mut', String(D.apps.filter(a => a.stage === s && hit(a)).length))), D.apps.filter(a => a.stage === s && hit(a)).map(a => h('button', { class: 'cd-card2' + (s === 'rejected' ? ' dim' : ''), onclick: () => { st.appSel = a.id; st.appMode = 'list'; sfx.tick(); draw(); } }, h('b', {}, a.title), h('small', {}, by('cos', a.co).name), dv('cd-meta', a.job ? badge(by('jobs', a.job).ct) : null, a.job ? badge(scoreTxt(by('jobs', a.job).score)[0], scoreTxt(by('jobs', a.job).score)[1]) : null, a.due != null && s !== 'rejected' ? badge(when(a.due), a.due <= 0 ? 'wn' : '') : null))))))];
        const li = a => { const [x, k] = nextAct(a); return h('button', { class: 'cd-li' + (a.id === sel.id ? ' on' : ''), onclick: () => { st.appSel = a.id; sfx.tick(); draw(); } }, h('b', {}, a.title), h('small', {}, by('cos', a.co).name), sp('cd-sc ' + k, x)); };
        const rows = b => D.apps.filter(a => bucket(a) === b && hit(a)), done = rows(2);
        const grp = [[T('À faire', 'To do'), 0], [T('En attente', 'Waiting'), 1]].map(([t, b]) => (rows(b).length ? [dv('cd-gh', t, sp('mut', String(rows(b).length))), rows(b).map(li)] : null));
        const fin = done.length ? [h('button', { class: 'cd-fold', 'aria-expanded': String(st.doneOpen), onclick: () => { st.doneOpen = !st.doneOpen; sfx.tick(); draw(); } }, sp('cd-chev' + (st.doneOpen ? ' on' : ''), '›'), h('b', {}, T('Terminées', 'Finished')), sp('mut', T(`${done.length} refusée${done.length > 1 ? 's' : ''} ou archivée${done.length > 1 ? 's' : ''}`, `${done.length} declined or archived`))), st.doneOpen ? done.map(li) : null] : null;
        return [head, dv('cd-split ap', dv('cd-list cd-panel', grp, fin, !grp.some(Boolean) && !done.length ? h('p', { class: 'mut cd-empty' }, T('Aucune candidature ne correspond.', 'No matching application.')) : null), dv('cd-pane cd-panel', appDetail(sel)))];
      }
      /* Réponse d'un employeur collée (e-mail, .eml ou texte) : lue par l'IA, simulée. */
      function reply(a) {
        const c = by('cos', a.co);
        const ta = h('textarea', { class: 'cd-ta cd-short', 'aria-label': T('Texte de la réponse', 'Reply text') }); ta.value = `Bonjour,\n\nMerci pour votre candidature au poste « ${a.title} ». Votre portfolio a retenu notre attention : seriez-vous disponible jeudi à 10 h pour un entretien dans nos locaux ?\n\nBien cordialement,\n${a.contact || 'L’équipe ' + c.name}`;
        const out = h('div', { class: 'cd-ai', 'aria-live': 'polite' });
        const ok = h('button', { class: 'sbtn acc', onclick: async () => {
          ok.disabled = true;
          await stream(out, T('Réponse positive : invitation à un entretien jeudi à 10 h. Étape proposée : Entretien. Le rendez-vous rejoint l’historique.', 'Positive reply: interview invitation on Thursday at 10 am. Suggested step: Interview. The appointment goes into the history.'), { alive, cps: 160 });
          if (!alive()) return; a.stage = 'interview'; a.due = 3; a.hist.push([0, T('Réponse : invitation à un entretien', 'Reply: invitation to an interview')], [3, T(`Entretien avec ${c.name}`, `Interview with ${c.name}`)]);
          ok.textContent = T('FERMER', 'CLOSE'); ok.disabled = false; ok.onclick = () => { s.close(); sfx.done(); draw(); };
        } }, T('LIRE AVEC L’IA', 'READ WITH AI'));
        const s = sheet({ title: T('Réponse reçue : ', 'Reply received: ') + c.name, width: 560,
          body: [h('p', { class: 'mut' }, T('Collez l’e-mail, glissez un fichier .eml ou choisissez-le dans Mail : l’IA en tire la nature de la réponse et les dates.', 'Paste the e-mail, drop an .eml file or pick it in Mail: the AI works out what the reply says and its dates.')), ta, dv('cd-row', aiBadge(T('IA', 'AI')), out)],
          foot: [h('button', { class: 'sbtn', onclick: () => s.close() }, T('Annuler', 'Cancel')), ok] });
      }

      function coDetail(c) {
        const fin = c.ca, delta = Math.round((fin[1] - fin[0]) / fin[0] * 100), [hl, he, hk] = HL[c.health], mx = Math.max(...fin);
        if (!c.rich) return dv('cd-det', h('h2', {}, c.name), dv('cd-sub', `${c.city} · ${c.act}`), dv('cd-sec', h('p', { class: 'mut' }, T('Pas encore enrichie. L’appli interroge la base officielle des entreprises (SIREN, dirigeants, comptes publiés) et en tire un indicateur de santé.', 'Not enriched yet. The app queries the official company registry (SIREN, leaders, published accounts) and derives a health indicator.')),
          dv('cd-log', c.steps || ''), h('button', { class: 'sbtn act', onclick: async e => { e.target.disabled = true; const log = e.target.previousSibling; log.replaceChildren(); for (const t of [T('Recherche du SIREN…', 'Looking up the SIREN…'), T('Dirigeants et forme juridique…', 'Leaders and legal form…'), T('Comptes publiés 2022-2023…', 'Published accounts 2022-2023…'), T('Indicateur de santé…', 'Health indicator…')]) { log.append(dv('cd-lr', sp('', t), sp('ok', '✓'))); sfx.tick(); if (!reduced()) await wait(480); if (!alive()) return; } c.rich = 1; sfx.done(); draw(); toast({ icon: icon(app.id), title: NAME, body: T(`${c.name} enrichie depuis le registre officiel.`, `${c.name} enriched from the official registry.`) }); } }, T('Enrichir depuis les registres', 'Enrich from official registries'))));
        const g = (l, v) => dv('cd-kv', h('small', {}, l), h('b', {}, v));
        return dv('cd-det', h('h2', {}, c.name), dv('cd-sub', `${c.city} · ${c.act}`), dv('cd-chips', badge(hl.length ? T(hl, he) : '', hk), badge(c.size), badge(c.form)),
          dv('cd-grid', g('SIREN', c.siren), g(T('Activité (NAF)', 'Activity (NAF)'), c.naf), g(T('Créée en', 'Founded'), String(c.born)), g(T('Dirigeant', 'Leader'), `${c.boss[0]}, ${c.boss[1]}`)),
          dv('cd-sec', h('h4', {}, T('Comptes publiés', 'Published accounts')), dv('cd-fin', [[2022, fin[0]], [2023, fin[1]]].map(([y, v]) => dv('cd-fr', sp('', String(y)), bar('ac', Math.round(v / mx * 100)), sp('', money(v))))), h('p', { class: 'mut' }, c.net >= 0 ? T(`Bénéficiaire en 2023 (${money(c.net)}), chiffre d’affaires ${delta >= 0 ? 'en hausse' : 'en baisse'} de ${Math.abs(delta)} % sur un an.`, `Profitable in 2023 (${money(c.net)}), revenue ${delta >= 0 ? 'up' : 'down'} ${Math.abs(delta)}% year on year.`) : T(`Perte nette en 2023 (${money(c.net)}) : à surveiller avant de postuler.`, `Net loss in 2023 (${money(c.net)}): worth checking before applying.`))),
          dv('cd-acts', sp('mut', T(`${D.jobs.filter(j => j.co === c.id).length} offre(s) liée(s)`, `${D.jobs.filter(j => j.co === c.id).length} linked job(s)`)), h('button', { class: 'sbtn', onclick: () => { addApp({ id: 'sp' + c.id, title: T('Candidature spontanée', 'Unsolicited application'), co: c.id }); go('apps', { appSel: D.apps[0].id }); } }, T('Candidature spontanée', 'Unsolicited application'))));
      }
      function viewCos() {
        const sel = by('cos', st.coSel) || D.cos[0]; st.coSel = sel.id;
        return [dv('cd-page', h('h2', {}, T('Entreprises', 'Companies'), sp('cd-tn', String(D.cos.length)))),
          dv('cd-split co', dv('cd-table cd-panel', dv('cd-th', sp('', T('Société', 'Company')), sp('', T('Ville', 'City')), sp('', T('Finances', 'Finances'))), D.cos.slice().sort((a, b) => a.name.localeCompare(b.name)).map(c => h('button', { class: 'cd-tr' + (c.id === sel.id ? ' on' : ''), onclick: () => { st.coSel = c.id; sfx.tick(); draw(); } }, dv('', h('b', {}, c.name), h('small', {}, c.act)), sp('', c.city), c.rich ? badge(T(HL[c.health][0], HL[c.health][1]), HL[c.health][2]) : badge(T('Non enrichie', 'Not enriched'))))), dv('cd-pane cd-panel', coDetail(sel)))];
      }
      /* ---------- Mon dossier ---------- */
      const card3 = (title, sub, big, txt, btn) => dv('cd-c3', h('h3', {}, title), sp('cd-c3s', sub), h('b', { class: 'cd-big' }, big), h('p', {}, txt), btn);
      const notice = (strong, txt, link) => dv('cd-note', ic('lock', 15), h('p', {}, h('b', {}, strong), ' ', txt, link ? [h('br'), link] : null));
      const brief = (title, sub, items) => dv('cd-card cd-brief', h('h3', {}, title), sp('cd-c3s', sub), items.map(([t, p]) => dv('cd-bi', h('b', {}, t), h('p', {}, p))));
      const pills = (items, cur, set, label) => h('div', { class: 'cd-pills', role: 'tablist', 'aria-label': label }, ...items.map(([k, l, i, n]) => h('button', { class: cur === k ? 'on' : '', role: 'tab', 'aria-selected': String(cur === k), onclick: () => { set(k); sfx.tick(); draw(); } }, i ? ic(i, 14) : null, l, n ? sp('cd-n wn', String(n)) : null)));
      function viewMe() {
        const f = (l, v, wide) => dv('cd-kv' + (wide ? ' wide' : ''), h('small', {}, l), dv('cd-val', v));
        const STEPS = [['identity', T('Identité', 'Identity')], ['search', T('Recherche', 'Search')], ['disability', T('Handicap', 'Disability')], ['xp', T('Expériences', 'Experience')], ['skills', T('Savoir-faire', 'Skills')], ['letters', T('Modèles de lettres', 'Letter templates')]];
        const toggle = (on, label, flip) => h('button', { class: 'cd-chk', role: 'checkbox', 'aria-checked': String(on), onclick: () => { flip(); sfx.tick(); draw(); } }, h('span', { class: 'cb' + (on ? ' on' : '') }, on ? '✓' : ''), label);
        const body = {
          identity: () => dv('cd-form', f(T('Nom complet', 'Full name'), 'Camille Lavande'), f(T('Votre métier en une ligne', 'Your job in one line'), T('Graphiste et chargée de communication visuelle', 'Graphic designer and visual communication officer')),
            f(T('Adresse postale', 'Postal address'), '12 rue des Olivettes, 44000 Nantes', 1), h('small', { class: 'mut wide' }, T('Elle figure en haut à gauche de vos lettres.', 'It appears at the top left of your letters.')),
            f(T('Ville', 'City'), 'Nantes'), f(T('Départements recherchés', 'Departments searched'), '44, 49'), f(T('Mobilité', 'Mobility'), '44, 35, 49'),
            f(T('E-mail', 'E-mail'), 'camille.lavande@exemple.fr'), f(T('Situation', 'Status'), T('En poste, ouverte aux opportunités', 'Employed, open to opportunities')), f(T('Site / portfolio', 'Website / portfolio'), 'camille-lavande.example')),
          search: () => dv('cd-form', f(T('Contrats souhaités', 'Desired contracts'), 'CDI, CDD, Freelance'), f(T('Salaire visé', 'Target salary'), T('30 k€ brut par an', '€30k gross a year')), f(T('Télétravail', 'Remote work'), T('Hybride', 'Hybrid')),
            f(T('Métier visé (référentiel ROME)', 'Target job (ROME reference)'), T('E1205 · Réalisation de contenus multimédias', 'E1205 · Multimedia content production'), 1), f(T('Mots-clés des recherches', 'Search keywords'), T('graphiste, motion, maquettiste', 'graphic designer, motion, layout'), 1)),
          disability: () => dv('cd-form', dv('cd-kv wide', notice(T('Ces informations restent sur ce Mac.', 'This information stays on this Mac.'), T('Elles ne sont jamais envoyées à l’IA ni à un employeur. Une lettre ne mentionne votre RQTH que si vous le décidez.', 'It is never sent to the AI or to an employer. A letter only mentions your RQTH if you decide so.'))),
            dv('cd-kv wide', toggle(D.rqth, T('J’ai une reconnaissance de la qualité de travailleur handicapé (RQTH)', 'I have a recognised disabled worker status (RQTH)'), () => { D.rqth = !D.rqth; })),
            dv('cd-kv wide', toggle(D.inclusion, T('Afficher la rubrique « Emploi et handicap »', 'Show the “Employment and disability” section'), () => { D.inclusion = !D.inclusion; if (D.inclusion) toast({ icon: icon(app.id), title: NAME, body: T('La rubrique « Emploi et handicap » apparaît dans la barre latérale.', 'The “Employment and disability” section appears in the sidebar.') }); })),
            h('small', { class: 'mut wide' }, T('Facultatif. La rubrique montre les employeurs engagés près de chez vous, les rendez-vous et les aides.', 'Optional. The section shows committed employers near you, events and support.'))),
          xp: () => dv('cd-form', [[T('Graphiste', 'Graphic designer'), 'Les Quatre Vents', '2019 – ' + T('aujourd’hui', 'today'), T('Douze identités visuelles refondues, chaîne de production print.', 'Twelve brand identities redesigned, print production workflow.')], [T('Maquettiste', 'Layout artist'), 'Imprimerie du Port', '2016 – 2019', T('Mise en page de catalogues et d’affiches.', 'Catalogue and poster layout.')]]
            .map(([t, c, d, p]) => dv('cd-kv wide cd-xp', h('b', {}, `${t} · ${c}`), sp('mut', d), h('p', {}, p)))),
          skills: () => dv('cd-form', dv('cd-kv wide', dv('cd-tags', PROFILE.map(x => badge(x, 'ac')), (D.extra || []).map(x => badge('✓ ' + x, 'ok')), [T('Identité visuelle', 'Brand identity'), T('Mise en page', 'Layout'), T('Motion design', 'Motion design')].map(x => badge(x)))),
            h('small', { class: 'mut wide' }, T('Une formation terminée peut ajouter sa certification ici, pour vos prochaines lettres.', 'A finished course can add its certification here, for your next letters.'))),
          letters: () => dv('cd-form', f(T('Ton des lettres', 'Letter tone'), T('Chaleureux et direct', 'Warm and direct')), f(T('Signature', 'Signature'), 'Camille Lavande'), f(T('Phrase d’accroche préférée', 'Favourite opening line'), T('Depuis six ans, je transforme des idées en supports clairs et chaleureux.', 'For six years I have turned ideas into clear, warm materials.'), 1))
        };
        return [dv('cd-page', h('h2', {}, T('Mon dossier', 'My file')), dv('cd-tools', h('button', { class: 'sbtn act', onclick: () => locked(T('Remplir pas à pas', 'Fill in step by step')) }, T('Remplir pas à pas', 'Fill in step by step')),
            h('button', { class: 'sbtn', onclick: () => toast({ icon: icon(app.id), title: NAME, body: T('L’import du CV (PDF) remplit ce dossier par l’IA : non simulé ici.', 'Importing your CV (PDF) fills this file with AI: not simulated here.') }) }, T('Importer mon CV (.PDF)', 'Import my CV (.PDF)')))),
          dv('cd-me', h('p', { class: 'mut' }, T('Ces informations servent à repérer les offres qui vous correspondent et à écrire vos lettres. Rien n’est inventé. Profil fictif.', 'This information is used to spot matching jobs and write your letters. Nothing is made up. Fictional profile.')),
            dv('cd-meter', bar('ok', 100), sp('', T('100 % · votre dossier est complet', '100% · your file is complete'))),
            dv('cd-steps2', dv('cd-sl', STEPS.map(([k, l]) => h('button', { class: st.prof === k ? 'on' : '', onclick: () => { st.prof = k; sfx.tick(); draw(); } }, sp('cd-ok', '✓'), l))),
              dv('cd-card cd-grow', h('h3', { class: 'cd-acc-t' }, STEPS.find(x => x[0] === st.prof)[1]), body[st.prof]())))];
      }

      /* ---------- Formation ---------- */
      function balance() {
        const v = h('input', { class: 'cd-in', inputmode: 'numeric', value: String(D.training.bal), 'aria-label': T('Solde en euros', 'Balance in euros') });
        const s = sheet({ title: T('Mettre à jour mon solde CPF', 'Update my CPF balance'), width: 470,
          body: [h('p', {}, T('Le montant figure en haut de votre espace Mon Compte Formation. Ouvrez-le ici, connectez-vous avec FranceConnect, puis recopiez le chiffre.', 'The amount is at the top of your Mon Compte Formation space. Open it here, sign in with FranceConnect, then copy the figure.')),
            h('label', { class: 'cd-lb' }, T('Solde en euros', 'Balance in euros'), v), h('p', { class: 'mut' }, T('Un rappel arrive quand le relevé a plus de trois mois.', 'A reminder comes when the reading is over three months old.'))],
          foot: [h('button', { class: 'sbtn', onclick: () => s.close() }, T('Annuler', 'Cancel')), h('button', { class: 'sbtn acc', onclick: () => { const n = parseInt(v.value.replace(/\D/g, ''), 10); if (!isNaN(n)) { D.training.bal = n; D.training.at = 0; } s.close(); sfx.done(); draw(); toast({ icon: icon(app.id), title: NAME, body: T('Solde enregistré.', 'Balance saved.') }); } }, T('ENREGISTRER', 'SAVE'))] });
      }
      const fiche = () => toast({ icon: icon(app.id), title: NAME, body: T('La fiche s’ouvre sur Mon Compte Formation, dans le navigateur intégré de l’appli (non simulé ici).', 'The course page opens on Mon Compte Formation, in the app’s built-in browser (not simulated here).') });
      const STAGES = () => ({ study: T('À l’étude', 'Under review'), quote: T('Devis demandé', 'Quote requested'), filed: T('Dossier déposé', 'File submitted'), funding: T('Abondement demandé', 'Top-up requested'), accepted: T('Accepté', 'Accepted'), refused: T('Abondement refusé', 'Top-up declined'), training: T('En formation', 'In training'), done: T('Terminée', 'Finished') });
      function viewTraining() {
        const tr = D.training, sub = tr.sub;
        const head = dv('cd-page', h('h2', {}, T('Formation', 'Training')), dv('cd-tools', h('button', { class: 'sbtn acc', onclick: () => toast({ icon: icon(app.id), title: NAME, body: T('Mon Compte Formation s’ouvre dans le navigateur intégré de l’appli. CAREERDeSK ne lit rien de ce que vous y faites.', 'Mon Compte Formation opens in the app’s built-in browser. CAREERDeSK reads nothing of what you do there.') }) }, ic('ext', 13), T('Ouvrir Mon Compte Formation', 'Open Mon Compte Formation'))));
        const intro = h('p', { class: 'cd-lead' }, T('Votre compte formation, les formations utiles pour les offres que vous visez et les aides pour les payer.', 'Your training account, the courses that help with the jobs you target and the aid to pay for them.'));
        const tabs = pills([['rights', T('Mes droits', 'My rights'), 'cap'], ['find', T('Formations à viser', 'Courses to target'), 'search'], ['fund', T('Financer', 'Fund'), 'co'], ['track', T('Mes démarches', 'My steps'), 'apps', trainDue().length]], sub, k => { tr.sub = k; }, T('Parties de la rubrique', 'Section parts'));
        const pane = { rights: trRights, find: trFind, fund: trFund, track: trTrack }[sub]();
        return [head, dv('cd-scroll', intro, tabs, pane)];
      }
      function trRights() {
        const tr = D.training, old = tr.at < -90;
        return [notice(T('Votre solde et vos démarches restent sur ce Mac.', 'Your balance and your steps stay on this Mac.'), T('CAREERDeSK ne se connecte jamais à votre compte : vous relevez le solde vous-même. Personne ne vous demandera votre numéro de sécurité sociale ni votre mot de passe.', 'CAREERDeSK never signs in to your account: you read the balance yourself. Nobody will ask for your social security number or your password.')),
          dv('cd-c3row', card3(T('Mon solde CPF', 'My CPF balance'), T(`Relevé le ${fd(tr.at)}`, `Read on ${fd(tr.at)}`), eur(tr.bal), T('à utiliser quand vous voulez, il ne baisse pas avec le temps', 'to use whenever you like, it does not shrink over time'), h('button', { class: 'sbtn acc', onclick: balance }, T('Mettre à jour', 'Update'))),
            card3(T('À payer vous-même', 'To pay yourself'), T('Pour chaque formation', 'For each course'), eur(150), T('de participation forfaitaire, sauf exonération affichée à la commande', 'flat contribution, unless an exemption shows when ordering'), h('button', { class: 'sbtn', onclick: () => { tr.sub = 'find'; sfx.tick(); draw(); } }, T('Voir les formations', 'See courses'))),
            card3(T('Être conseillé', 'Get advice'), T('Gratuit', 'Free'), 'CEP', T('un conseiller en évolution professionnelle pour bâtir le projet', 'a career development adviser to build the plan'), h('button', { class: 'sbtn', onclick: fiche }, T('Trouver mon conseiller', 'Find my adviser')))),
          old ? notice(T('Relevé ancien.', 'Old reading.'), T('Votre solde a été relevé il y a plus de trois mois. Vérifiez-le sur Mon Compte Formation.', 'Your balance was read over three months ago. Check it on Mon Compte Formation.')) : null,
          brief(T('Vos droits en bref', 'Your rights in short'), T('Ce qui compte quand on cherche un emploi.', 'What matters when looking for work.'), [
            [T('Votre compte ne se remplit plus, mais rien ne se perd', 'Your account stops filling up, but nothing is lost'), T('Pendant la recherche d’emploi, le compte n’est plus crédité. Les droits déjà acquis restent à vous.', 'While job hunting, the account is no longer credited. Rights already earned stay yours.')],
            [T('France Travail peut compléter', 'France Travail can top up'), T('Si le solde ne suffit pas, demandez un abondement en commandant la formation sur Mon Compte Formation. La réponse arrive sous 10 jours ouvrés, et votre place est gardée en attendant.', 'If the balance is not enough, request a top-up when ordering the course on Mon Compte Formation. The reply comes within 10 working days, and your place is kept meanwhile.')],
            ...(D.rqth ? [[T('Votre RQTH augmente vos droits quand vous travaillez', 'Your RQTH raises your rights when you work'), T('800 € par an au lieu de 500 €, jusqu’à 8 000 €. L’Agefiph peut aussi payer des trajets ou du matériel pendant la formation.', '€800 a year instead of €500, up to €8,000. Agefiph can also pay for travel or equipment during the course.')]] : []),
            [T('Méfiez-vous des appels et des SMS', 'Beware of calls and texts'), T('La Caisse des Dépôts ne vend jamais de formation par téléphone. Un message qui annonce une baisse de votre solde est une arnaque.', 'The Caisse des Dépôts never sells courses by phone. A message announcing a drop in your balance is a scam.')]])];
      }
      function trFind() {
        const tr = D.training, cnt = {};
        D.jobs.forEach(j => j.sk.filter(x => !PROFILE.includes(x) && !(D.extra || []).includes(x)).forEach(x => { cnt[x] = (cnt[x] || 0) + 1; }));
        const gaps = Object.entries(cnt).sort((a, b) => b[1] - a[1]);
        if (!cnt[tr.skSel] && gaps.length) tr.skSel = gaps[0][0];
        const list = D.cat.filter(f => f.sk === tr.skSel && (tr.where === 'all' || !f.city || f.city === 'Nantes') && (tr.price === 'all' || f.price <= tr.bal));
        const seg = (items, cur, set) => dv('cd-seg', items.map(([k, l]) => h('button', { class: cur === k ? 'on' : '', onclick: () => { set(k); sfx.tick(); draw(); } }, l)));
        return [dv('cd-split tf', dv('cd-list cd-panel', dv('cd-gh', T('Demandé dans vos offres', 'Asked for in your jobs')), h('p', { class: 'mut cd-pad' }, T('Les logiciels et savoir-faire demandés par vos offres que votre dossier ne cite pas encore.', 'Software and skills your jobs ask for that your file does not mention yet.')),
            gaps.length ? gaps.map(([k, n]) => h('button', { class: 'cd-li' + (k === tr.skSel ? ' on' : ''), onclick: () => { tr.skSel = k; sfx.tick(); draw(); } }, h('b', {}, k), h('small', {}, T(n > 1 ? `${n} offres` : '1 offre', n > 1 ? `${n} jobs` : '1 job')))) : h('p', { class: 'mut cd-empty' }, T('Votre dossier cite déjà tout ce que vos offres demandent.', 'Your file already lists everything your jobs ask for.'))),
          dv('cd-pane cd-panel', dv('cd-det', dv('cd-row cd-wrap', h('h2', {}, T(`${tr.skSel} · ${list.length} formation${list.length > 1 ? 's' : ''}`, `${tr.skSel} · ${list.length} course${list.length > 1 ? 's' : ''}`)),
              dv('cd-row cd-ml', sp('mut', T('Où', 'Where')), seg([['near', T('Nantes et à distance', 'Nantes and remote')], ['all', T('Partout', 'Anywhere')]], tr.where, k => { tr.where = k; }), sp('mut', T('Prix', 'Price')), seg([['all', T('Tous', 'All')], ['cover', T('Couverts par mon solde', 'Covered by my balance')]], tr.price, k => { tr.price = k; }))),
            list.length ? list.map(f => { const kept = tr.items.some(x => x.id === f.id), rest = Math.max(0, f.price - tr.bal);
              return dv('cd-course', dv('', h('b', {}, f.title), h('small', {}, `${f.org} · ${f.city || T('À distance', 'Remote')} · ${f.hours} h`)), dv('cd-price', h('b', {}, eur(f.price)), sp(rest ? 'mut' : 'ok', rest ? T(`Reste ${eur(rest)}`, `${eur(rest)} left`) : T('couvert par le solde', 'covered by the balance'))),
                h('button', { class: 'sbtn', onclick: fiche }, T('Voir la fiche', 'See page')), h('button', { class: 'sbtn' + (kept ? '' : ' acc'), disabled: kept, onclick: () => { tr.items.push({ id: f.id, stage: 'study', at: 0, due: null, note: '' }); tr.fundSel = f.id; sfx.pop(); draw(); toast({ icon: icon(app.id), title: NAME, body: T('Formation retenue : suivez-la dans « Mes démarches ».', 'Course kept: follow it in “My steps”.') }); } }, kept ? T('Retenue', 'Kept') : T('Retenir', 'Keep'))); })
              : h('p', { class: 'mut' }, T('Aucune formation trouvée. Essayez « Partout » ou un autre prix.', 'No course found. Try “Anywhere” or another price.')),
            h('p', { class: 'mut cd-auto' }, T('Catalogue public de Mon Compte Formation (Caisse des Dépôts). Formations et organismes fictifs dans cette démo.', 'Public catalogue of Mon Compte Formation (Caisse des Dépôts). Courses and providers are fictional in this demo.')))))];
      }
      function trFund() {
        const tr = D.training;
        if (!tr.items.length) return h('p', { class: 'mut cd-empty' }, T('Retenez une formation dans « Formations à viser » pour préparer son financement.', 'Keep a course in “Courses to target” to prepare its funding.'));
        if (!tr.items.some(x => x.id === tr.fundSel)) tr.fundSel = tr.items[0].id;
        const P = plan(tr.fundSel), f = P.f, it = P.it;
        const line = (l, sub, v, cls = '') => dv('cd-pl ' + cls, dv('', h('b', {}, l), sub ? h('small', {}, sub) : null), sp('cd-amt', v));
        const hrs = f.hours >= 40 ? T(`${f.hours} heures, c’est plus de 40 heures : si vous touchez l’ARE, l’AREF prend le relais pendant la formation.`, `${f.hours} hours is over 40 hours: if you receive ARE, AREF takes over during the course.`) : T(`${f.hours} heures, c’est moins de 40 heures : France Travail ne verse pas de rémunération de formation.`, `${f.hours} hours is under 40 hours: France Travail pays no training allowance.`);
        return [tr.items.length > 1 ? pills(tr.items.map(x => [x.id, by('cat', x.id).title]), tr.fundSel, k => { tr.fundSel = k; }, T('Formation', 'Course')) : null,
          dv('cd-cols2', dv('cd-card cd-grow', h('h3', {}, T('Plan de financement', 'Funding plan')), h('small', { class: 'mut' }, `${f.title} · ${f.org} · ${f.city || T('à distance', 'remote')}`),
              line(T('Prix de la formation', 'Course price'), T('D’après le catalogue', 'From the catalogue'), eur(f.price)),
              line(T('Mon solde CPF', 'My CPF balance'), T(`Relevé le ${fd(tr.at)}`, `Read on ${fd(tr.at)}`), '− ' + eur(P.cover)),
              line(T('Abondement de France Travail', 'France Travail top-up'), !P.abond ? T('Inutile : votre solde couvre le prix', 'Not needed: your balance covers the price') : it && it.stage === 'funding' ? T(`Demandé le ${fd(it.at)}, réponse attendue avant le ${fd(it.due)}`, `Requested on ${fd(it.at)}, reply due by ${fd(it.due)}`) : it && it.stage === 'refused' ? T('Refusé', 'Declined') : T('À demander en commandant, si le solde ne suffit pas', 'To request when ordering, if the balance is not enough'), P.abond && it?.stage !== 'refused' ? '− ' + eur(P.abond) : '—'),
              line(T('Participation forfaitaire', 'Flat contribution'), T('Sauf exonération affichée à la commande', 'Unless an exemption shows when ordering'), '+ ' + eur(P.fee)),
              line(T('Reste à payer', 'Left to pay'), P.abond && it?.stage !== 'refused' ? T(`Si l’abondement est refusé : ${eur(P.restWithout)}`, `If the top-up is declined: ${eur(P.restWithout)}`) : '', eur(it?.stage === 'refused' ? P.restWithout : P.rest), 'tot')),
            dv('cd-card cd-side3', h('h3', {}, T('Avant de commander', 'Before ordering')), sp('cd-c3s', T('Dans cet ordre', 'In this order')),
              h('ol', { class: 'cd-ol' }, [T('Vérifier avec votre conseiller ce que vous toucherez pendant la formation.', 'Check with your adviser what you will receive during the course.'), T('Demander votre inscription à l’organisme.', 'Ask the provider to enrol you.'), T('Commander sur Mon Compte Formation et demander l’abondement si le solde ne suffit pas.', 'Order on Mon Compte Formation and request the top-up if the balance is not enough.'), T('Attendre la réponse de France Travail, 10 jours ouvrés au plus.', 'Wait for France Travail’s reply, 10 working days at most.')].map(x => h('li', {}, x))),
              h('h3', {}, T('Pendant la formation', 'During the course')), h('p', {}, hrs)))];
      }
      function trTrack() {
        const tr = D.training, S = STAGES();
        if (!tr.items.length) return h('p', { class: 'mut cd-empty' }, T('Aucune formation retenue. Choisissez-en une dans « Formations à viser » pour suivre ses étapes ici.', 'No course kept. Pick one in “Courses to target” to follow its steps here.'));
        const set = (it, stage, extra = {}) => { Object.assign(it, { stage, at: 0 }, extra); sfx.pop(); draw(); };
        const acts = it => { const f = by('cat', it.id), gap = f.price > tr.bal, b = (l, fn, cls = '') => h('button', { class: 'sbtn ' + cls, onclick: fn }, l);
          return { study: [b(T('J’ai demandé un devis', 'I asked for a quote'), () => set(it, 'quote'), 'acc')], quote: [b(T('J’ai déposé le dossier', 'I submitted the file'), () => set(it, 'filed'), 'acc')],
            filed: gap ? [b(T('J’ai demandé l’abondement', 'I requested the top-up'), () => set(it, 'funding', { due: 10 }), 'acc')] : [b(T('Dossier accepté', 'File accepted'), () => set(it, 'accepted'), 'acc')],
            funding: [b(T('Abondement accepté', 'Top-up accepted'), () => set(it, 'accepted'), 'acc'), b(T('Abondement refusé', 'Top-up declined'), () => { set(it, 'refused'); toast({ icon: icon(app.id), title: NAME, body: T('Abondement refusé : le plan de financement est remis à jour.', 'Top-up declined: the funding plan is updated.') }); })],
            accepted: [b(T('La formation commence', 'The course starts'), () => set(it, 'training'), 'acc')], refused: [b(T('La formation commence', 'The course starts'), () => set(it, 'training'), 'acc')],
            training: [b(T('Formation terminée', 'Course finished'), () => set(it, 'done'), 'acc')],
            done: (D.extra || []).includes(f.sk) ? [sp('ok', T('Certification ajoutée à votre dossier.', 'Certification added to your file.'))] : [b(T('Ajouter à mon dossier', 'Add to my file'), () => { D.extra = [...(D.extra || []), f.sk]; sfx.done(); draw(); toast({ icon: icon(app.id), title: NAME, body: T(`« ${f.sk} » rejoint vos savoir-faire.`, `“${f.sk}” joins your skills.`) }); }, 'acc')] }[it.stage]; };
        return [dv('cd-row cd-wrap', h('h3', { class: 'cd-h3' }, T('Formations retenues', 'Kept courses')), sp('mut', T('Les échéances arrivent dans Aujourd’hui.', 'Deadlines show up in Today.'))),
          tr.items.map(it => { const f = by('cat', it.id), P = plan(it.id), steps = ['study', 'quote', 'filed', f.price > tr.bal ? 'funding' : null, 'training', 'done'].filter(Boolean), pos = steps.includes(it.stage) ? steps.indexOf(it.stage) : steps.indexOf(f.price > tr.bal ? 'funding' : 'filed') + 0.5;
            return dv('cd-card cd-track', dv('cd-row cd-wrap', dv('cd-grow', h('b', {}, f.title), h('small', { class: 'mut' }, `${f.org} · ${f.city || T('à distance', 'remote')} · ${f.hours} h · ${eur(f.price)}`)), badge(S[it.stage], it.stage === 'funding' ? 'wn' : it.stage === 'refused' ? '' : it.stage === 'done' || it.stage === 'accepted' ? 'ok' : 'ac')),
              dv('cd-tl', steps.map((k, i) => dv('cd-tls' + (i < pos || (i === pos && it.stage === 'done') ? ' on' : i === pos ? ' cur' : ''), dv('cd-dot'), sp('', S[k])))),
              it.stage === 'funding' ? h('p', { class: 'cd-warn' }, T(`Réponse de France Travail attendue avant le ${fd(it.due)}`, `France Travail’s reply due by ${fd(it.due)}`)) : h('p', { class: 'mut' }, P.rest - P.fee <= 0 ? T(`Couverte par votre solde : il reste ${eur(P.fee)} à payer.`, `Covered by your balance: ${eur(P.fee)} left to pay.`) : T(`Reste à payer : ${eur(it.stage === 'refused' ? P.restWithout : P.rest)}.`, `Left to pay: ${eur(it.stage === 'refused' ? P.restWithout : P.rest)}.`)),
              dv('cd-acts l', acts(it), h('button', { class: 'sbtn', onclick: () => { tr.fundSel = it.id; tr.sub = 'fund'; sfx.tick(); draw(); } }, T('Plan de financement', 'Funding plan')), h('button', { class: 'sbtn', onclick: fiche }, T('Voir la fiche', 'See page')), h('button', { class: 'sbtn cd-ml', onclick: () => { tr.items = tr.items.filter(x => x !== it); sfx.click(); draw(); } }, T('Retirer', 'Remove')))); }),
          h('p', { class: 'mut cd-auto' }, T('Une formation terminée peut ajouter sa certification à votre dossier, pour vos prochaines lettres.', 'A finished course can add its certification to your file, for your next letters.'))];
      }

      /* ---------- Emploi et handicap (affichée depuis Mon dossier) ---------- */
      function viewIncl() {
        const EMP = [['Imprimerie Nouvelle Aurore', 'Saint-Herblain', T('Imprimerie', 'Printing'), '20 à 49'], ['Maison Opale Éditions', 'Angers', T('Édition de livres', 'Book publishing'), '50 à 99'], ['Cabinet Nordique Conseil', 'Nantes', T('Conseil de gestion', 'Management consulting'), '100 à 199'], ['Groupe Hélianthe Médias', 'Nantes', T('Presse et médias', 'Press and media'), '200 à 499']];
        const EVT = [[9, T('Forum emploi et handicap', 'Employment and disability fair'), 'Nantes', T('Une trentaine d’employeurs, entretiens sur place.', 'About thirty employers, on-site interviews.')], [23, T('Job dating inclusif, métiers de la communication', 'Inclusive job dating, communication jobs'), 'Rennes', T('Rencontres de 15 minutes, CV et portfolio.', '15-minute meetings, CV and portfolio.')]];
        const SITES = [['Agefiph', T('Aides financières, adaptation du poste, conseil.', 'Grants, workstation adaptation, advice.')], ['Cap emploi', T('Conseillers spécialisés emploi et handicap, près de chez vous.', 'Advisers specialised in employment and disability, near you.')], ['France Travail', T('Offres, inscription et accompagnement.', 'Jobs, registration and support.')], ['Mon Parcours Handicap', T('Le portail public des démarches, RQTH comprise.', 'The public portal for formalities, RQTH included.')]];
        const open_ = () => toast({ icon: icon(app.id), title: NAME, body: T('Le site s’ouvre dans le navigateur intégré de l’appli (non simulé ici).', 'The site opens in the app’s built-in browser (not simulated here).') });
        const go2 = k => () => { st.inclTab = k; sfx.tick(); draw(); };
        const pane = {
          home: () => [notice(D.rqth ? T('Votre RQTH reste sur ce Mac.', 'Your RQTH stays on this Mac.') : T('Ces informations restent sur ce Mac.', 'This information stays on this Mac.'), D.rqth ? T('CAREERDeSK ne l’envoie à personne. Elle n’apparaît dans une lettre que si vous le décidez.', 'CAREERDeSK sends it to nobody. It only appears in a letter if you decide so.') : T('CAREERDeSK ne les envoie à personne, ni à l’IA ni à un employeur.', 'CAREERDeSK sends it to nobody, neither the AI nor an employer.'), h('button', { class: 'cd-a', onclick: () => go('me', { prof: 'disability' }) }, T('Changer dans Mon dossier', 'Change in My file'))),
            dv('cd-c3row', card3(T('Employeurs engagés', 'Committed employers'), T('Près de chez vous', 'Near you'), String(EMP.length), T('avec un accord handicap agréé', 'with an approved disability agreement'), h('button', { class: 'sbtn acc', onclick: go2('employers') }, T('Voir les employeurs', 'See employers'))),
              card3(T('Prochain rendez-vous', 'Next event'), T('Dates à venir', 'Upcoming dates'), fd(EVT[0][0]), EVT[0][1], h('button', { class: 'sbtn act', onclick: go2('agenda') }, T('Voir les rendez-vous', 'See events'))),
              card3(T('Être aidé', 'Get help'), T('Gratuit', 'Free'), 'Cap emploi', T('Un conseiller qui connaît l’emploi et le handicap', 'An adviser who knows employment and disability'), h('button', { class: 'sbtn', onclick: go2('sites') }, T('Voir les sites utiles', 'See useful sites')))),
            brief(T('Vos droits en bref', 'Your rights in short'), T('Ce que votre reconnaissance change pour vous.', 'What your recognition changes for you.'), [
              [T('Vous n’êtes jamais obligé de dire votre handicap', 'You never have to disclose your disability'), T('Ni sur votre CV, ni en entretien, ni après l’embauche. Un employeur n’a pas le droit de vous écarter pour cette raison.', 'Not on your CV, not in an interview, not after hiring. An employer may not reject you for that reason.')],
              [T('Les employeurs ont intérêt à vous recruter', 'Employers have reasons to hire you'), T('Une entreprise de 20 salariés ou plus doit employer 6 % de travailleurs handicapés. Sinon, elle paie une contribution.', 'A company with 20 or more employees must employ 6% disabled workers. Otherwise it pays a contribution.')],
              [T('Le poste peut être adapté', 'The job can be adapted'), T('Horaires, matériel, télétravail : l’Agefiph peut financer l’aménagement.', 'Hours, equipment, remote work: Agefiph can fund the adaptation.')]])],
          employers: () => [h('p', { class: 'mut' }, T('Accords handicap agréés, d’après la base publique des accords d’entreprise (Légifrance). Employeurs fictifs dans cette démo.', 'Approved disability agreements, from the public company agreements database (Légifrance). Fictional employers in this demo.')),
            dv('cd-card', EMP.map(([n, c, a, sz]) => dv('cd-task', dv('', h('b', {}, n), h('p', {}, `${c} · ${a} · ${sz} ${T('salariés', 'employees')}`)), badge(T('Accord handicap', 'Disability agreement'), 'ok'), h('button', { class: 'sbtn', onclick: () => { const co = D.cos.find(x => x.name === n); if (co) { addApp({ id: 'sp' + co.id, title: T('Candidature spontanée', 'Unsolicited application'), co: co.id }); go('apps', { appSel: D.apps[0].id }); } else locked(T('Ajouter une société', 'Add a company')); } }, T('Candidature spontanée', 'Unsolicited application')))))],
          agenda: () => [dv('cd-card', EVT.map(([o, t, c, p]) => dv('cd-task', dv('', h('b', {}, `${fd(o)} · ${t}`), h('p', {}, `${c} · ${p}`)), h('button', { class: 'sbtn', onclick: () => toast({ icon: icon(app.id), title: NAME, body: T('Rendez-vous ajouté à l’app Calendrier (simulation).', 'Event added to the Calendar app (simulation).') }) }, T('Ajouter au calendrier', 'Add to calendar')))))],
          sites: () => [dv('cd-card', SITES.map(([n, p]) => dv('cd-task', dv('', h('b', {}, n), h('p', {}, p)), h('button', { class: 'sbtn', onclick: open_ }, T('Ouvrir', 'Open')))))]
        }[st.inclTab]();
        return [dv('cd-page', h('h2', {}, T('Emploi et handicap', 'Employment and disability'))), dv('cd-scroll', h('p', { class: 'cd-lead' }, T('Des employeurs qui recrutent des personnes handicapées, des rendez-vous pour les rencontrer et de l’aide près de chez vous.', 'Employers who hire disabled people, events to meet them and help near you.')),
          pills([['home', T('Accueil', 'Home'), 'home'], ['employers', T('Employeurs', 'Employers'), 'co'], ['agenda', T('Rendez-vous', 'Events'), 'bell'], ['sites', T('Sites utiles', 'Useful sites'), 'search']], st.inclTab, k => { st.inclTab = k; }, T('Parties de la rubrique', 'Section parts')), pane)];
      }

      /* ---------- cadre : bandeau de titre (actions de la page à droite), barre latérale en panneau ---------- */
      const NAV = () => [['today', T('Aujourd’hui', 'Today'), 'sun'], ['jobs', T('Offres', 'Jobs'), 'jobs'], ['apps', T('Candidatures', 'Applications'), 'apps'], ['me', T('Mon dossier', 'My file'), 'me'], ['training', T('Formation', 'Training'), 'cap'], ['companies', T('Entreprises', 'Companies'), 'co'], ...(D.inclusion ? [['incl', T('Emploi et handicap', 'Employment and disability'), 'hand']] : [])];
      const badgeN = k => (k === 'jobs' ? [D.jobs.filter(j => j.st === 'new' && j.score >= 70).length, 'ac'] : k === 'apps' ? [dueApps().length + D.apps.filter(a => a.platform && a.stage === 'sent').length, 'wn'] : k === 'training' ? [trainDue().length, 'wn'] : [0]);
      const band = h('div', { class: 'cd-band' }), lights = wm.lights(w);
      function bandActs() {
        const b = (l, fn, cls = '') => h('button', { class: 'sbtn ' + cls, onclick: fn }, l);
        const acts = st.view === 'jobs' ? [b(st.reading ? T('Lecture…', 'Reading…') : T('Lire les alertes', 'Read alerts'), readAlerts), b(T('J’ai trouvé une annonce', 'I found a job post'), paste), lockBtn(T('Sites d’emploi et alertes', 'Job sites and alerts'), T('Sites d’emploi dans l’appli et pages surveillées', 'Job sites in the app and watched pages')), b(T('Chercher de nouvelles offres', 'Search for new jobs'), collect, 'act')]
          : st.view === 'companies' ? [lockBtn(T('Trouver des entreprises', 'Find companies'), T('Prospection d’entreprises du métier', 'Prospecting companies in your field')), lockBtn(T('Nouvelle société', 'New company'))] : [];
        return [...acts, h('button', { class: 'sbtn cd-reload', onclick: e => { const i = e.currentTarget.firstChild; i.classList.add('spin'); sfx.tick(); setTimeout(() => { i.classList.remove('spin'); draw(); }, 600); } }, ic('reload', 13), T('Recharger', 'Reload'))];
      }
      function draw() {
        if (st.view === 'incl' && !D.inclusion) st.view = 'me';
        fill(band, lights, h('div', { class: 'cd-name', html: nb() }), dv('cd-bacts', bandActs()));
        const item = ([k, l, i]) => { const [n, tone] = badgeN(k); return h('button', { class: 'cd-nav' + (st.view === k ? ' on' : ''), onclick: () => go(k) }, ic(i), sp('', l), n ? sp('cd-n ' + tone, String(n)) : null); };
        fill(side, NAV().map(item), dv('cd-demo-card', h('b', {}, ic('lock', 12), T('Version de démonstration', 'Demo version')), h('small', {}, T('Fonctions limitées. L’activation complète, payante, les débloque.', 'Limited features. The paid full activation unlocks them.')), dlBtn(app)),
          dv('cd-foot', h('button', { class: 'cd-nav', onclick: () => locked(T('Réglages', 'Settings')) }, ic('gear'), sp('', T('Réglages', 'Settings'))), h('button', { class: 'cd-nav', onclick: () => toast({ icon: icon(app.id), title: NAME, body: T('Dans l’appli, Aide lance la visite guidée, pas à pas, avec la voix.', 'In the app, Help starts the guided tour, step by step, with voice.') }) }, ic('help'), sp('', T('Aide', 'Help')))));
        const v = { today: viewToday, jobs: viewJobs, apps: viewApps, companies: viewCos, me: viewMe, training: viewTraining, incl: viewIncl }[st.view];
        fill(main, v());
      }
      band.setAttribute('data-drag', '');
      root.append(band, dv('cd-body', side, main));
      draw();
      return root;
    } });
}
