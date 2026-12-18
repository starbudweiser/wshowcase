/* Réplique interactive de MAiLS (client mail macOS) : panneau de dossiers, liste et lecture en texte brut, avertissement d'hameçonnage avec ses raisons,
   publicités et désabonnement, archiver / corbeille avec annulation sous 8 s, recherche from: / to: / is:unread, conversations, rédaction avec
   annulation d'envoi et envoi différé, boîte d'envoi, palette ⌘K, studio de signatures, réglages. Boîte d'exemple fictive : rien n'est envoyé ni lu. */
import { css, h, T } from './tk.js';
import { toast, icon, sfx, reduced, wm, brand } from './kit.js';
import { on as onCore } from '../core.js';
const CSS = 'css/demos/MAiLS.css';

/* ——— pictogrammes (traits, 16 px) ——— */
const P = {
  tray: '<path d="M2 9.5 4 3.5h8l2 6v3H2z"/><path d="M2 9.5h3.2l.8 1.5h4l.8-1.5H14"/>', send: '<path d="M14 2 7 9M14 2l-4.5 12-2.5-5-5-2.5z"/>',
  doc: '<path d="M4 1.8h5l3 3v9.4H4z"/><path d="M9 1.8v3h3"/>', box: '<rect x="2" y="2.5" width="12" height="3.2" rx=".8"/><path d="M3 5.7v7.5h10V5.7M6.5 8.4h3"/>',
  trash: '<path d="M2.8 4.2h10.4M6 4.2V2.6h4v1.6M4 4.2l.6 9h6.8l.6-9M6.6 6.6v4.4M9.4 6.6v4.4"/>', junk: '<rect x="2" y="3" width="12" height="10" rx="1.5"/><path d="m5.8 6.2 4.4 3.6M10.2 6.2 5.8 9.8"/>',
  clock: '<circle cx="8" cy="8" r="6"/><path d="M8 4.5V8l2.4 1.6"/>', moon: '<path d="M12.6 10.2A5.4 5.4 0 0 1 5.8 3.4a5.4 5.4 0 1 0 6.8 6.8z"/>', bell: '<path d="M3.6 11.4h8.8L11.4 9V6.4a3.4 3.4 0 0 0-6.8 0V9zM6.6 13.4h2.8"/>',
  clip: '<path d="m12.4 7.6-4.7 4.7a2.6 2.6 0 0 1-3.7-3.7l5-5a1.7 1.7 0 0 1 2.5 2.4l-4.9 4.9a.8.8 0 0 1-1.2-1.2L9.2 5"/>', check: '<circle cx="8" cy="8" r="6"/><path d="m5.4 8.2 1.8 1.8 3.4-3.8"/>',
  flag: '<path d="M4 14V2.5M4 3h7.5L10 5.6l1.5 2.6H4"/>', search: '<circle cx="7" cy="7" r="4.6"/><path d="m10.5 10.5 3.3 3.3"/>', refresh: '<path d="M13.2 8A5.2 5.2 0 1 1 11.6 4.2M13.4 2v3.2h-3.2"/>',
  side: '<rect x="1.8" y="2.8" width="12.4" height="10.4" rx="2"/><path d="M6 2.8v10.4"/>', pen: '<path d="M9.6 3.2l3.2 3.2M2.4 13.6l.7-3.1 7-7 2.4 2.4-7 7z"/>', reply: '<path d="M6.4 3.4 2.4 7.6l4 4.2M2.8 7.6h6.4a4 4 0 0 1 4 4v1.2"/>',
  replyAll: '<path d="M5.6 4 2 7.6l3.6 3.6M8.4 4 4.8 7.6l3.6 3.6M5.2 7.6H10a3.6 3.6 0 0 1 3.6 3.6V12"/>', fwd: '<path d="m9.6 3.4 4 4.2-4 4.2M13.2 7.6H6.8a4 4 0 0 0-4 4v1.2"/>',
  sig: '<path d="M2 12.4c1.6-.2 2.4-3 3-6.4.3-1.6.8-2.6 1.6-2.4.9.3.2 2.8-.6 5.4-.6 2 .2 3 1.4 1.6.7-.8 1.3-2.2 2-2.2.8 0 .4 1.6 1.2 1.6.6 0 1.2-.8 1.7-1.4"/><path d="M2 14h12"/>',
  warn: '<path d="M8 2.2 14.4 13H1.6z"/><path d="M8 6.6v3.2M8 11.4v.1"/>', gear: '<circle cx="8" cy="8" r="2.2"/><path d="M8 1.8v1.9M8 12.3v1.9M1.8 8h1.9M12.3 8h1.9M3.6 3.6l1.3 1.3M11.1 11.1l1.3 1.3M12.4 3.6l-1.3 1.3M4.9 11.1l-1.3 1.3"/>',
  x: '<path d="m4 4 8 8M12 4l-8 8"/>', spark: '<path d="M8 1.8l1.4 4.4 4.4 1.4-4.4 1.4L8 13.4 6.6 9 2.2 7.6l4.4-1.4z"/>', pdf: '<path d="M8 2v8M5 7.4l3 3 3-3M3 12.6h10"/>',
  tag: '<path d="M2.4 2.4h5.6l6 6-5.6 5.6-6-6z"/><circle cx="5.4" cy="5.4" r=".8"/>', chev: '<path d="m6 3.6 4.4 4.4L6 12.4"/>', down: '<path d="m3.6 6 4.4 4.4L12.4 6"/>', plus: '<path d="M8 3v10M3 8h10"/>',
  eye: '<path d="M1.6 8S4 3.6 8 3.6 14.4 8 14.4 8 12 12.4 8 12.4 1.6 8 1.6 8z"/><circle cx="8" cy="8" r="1.8"/>', pin: '<path d="M9.8 2.6 13.4 6.2 11 7.6 9.6 11 5 6.4 8.4 5zM5 11l-2.6 2.6"/>', undo: '<path d="M5.6 3.4 2.4 6.6l3.2 3.2M2.8 6.6h6.4a3.6 3.6 0 0 1 0 7.2H7"/>',
  grid: '<rect x="2" y="2" width="5" height="5" rx="1"/><rect x="9" y="2" width="5" height="5" rx="1"/><rect x="2" y="9" width="5" height="5" rx="1"/><rect x="9" y="9" width="5" height="5" rx="1"/>', shield: '<path d="M8 1.8 13 3.6v4c0 3-2.1 5-5 6.2-2.9-1.2-5-3.2-5-6.2v-4z"/>',
  user: '<circle cx="8" cy="5.6" r="2.6"/><path d="M2.8 13.6c.6-2.8 2.6-4 5.2-4s4.6 1.2 5.2 4"/>', mail: '<rect x="1.8" y="3.4" width="12.4" height="9.2" rx="1.8"/><path d="m2.4 4.4 5.6 4.4 5.6-4.4"/>', list: '<path d="M5.6 4h8M5.6 8h8M5.6 12h8M2.4 4h.1M2.4 8h.1M2.4 12h.1"/>'
};
const ic = (n, s = 16) => `<svg viewBox="0 0 16 16" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || ''}</svg>`;
const I = (n, s) => h('span', { class: 'mls-i', html: ic(n, s) });

/* ——— données d'exemple (bilingues) ——— */
const BOXES = [['inbox', 'Réception', 'Inbox', 'tray', '#0a84ff'], ['sent', 'Envoyés', 'Sent', 'send', '#30b0c7'], ['drafts', 'Brouillons', 'Drafts', 'doc', '#ff9f0a'], ['archive', 'Archive', 'Archive', 'box', '#5e5ce6'],
  ['trash', 'Corbeille', 'Trash', 'trash', '#ff453a'], ['junk', 'Indésirables', 'Junk', 'junk', '#34c759'], ['outbox', 'Boîte d’envoi', 'Outbox', 'clock', '#bf5af2'], ['snoozed', 'Reportés', 'Snoozed', 'moon', '#7d7aff'],
  ['follow', 'À relancer', 'To follow up', 'bell', '#ff9f0a'], ['att', 'Pièces jointes', 'Attachments', 'clip', '#a0a0ab']];
const LABELS = [['all', 'Tout', 'All', 'check', '#34c759'], ['reply', 'À répondre', 'To answer', 'flag', '#0a84ff'], ['pay', 'À payer', 'To pay', 'flag', '#ff8a5b'], ['wait', 'En attente', 'Waiting', 'flag', '#ffc63a'], ['read', 'À lire', 'To read', 'flag', '#34c759']];
const FILTERS = [['ads', 'Publicités', 'Advertising', 'tag', '#ff9f0a'], ['suspects', 'Suspects', 'Suspicious', 'warn', '#ff453a']];
const CUSTOM = [['Factures', 'Factures', 'Invoices'], ['Projets', 'Projets', 'Projects']];
const PALETTE = ['#bf5af2', '#34c759', '#7d7aff', '#30b0c7', '#ff9f0a', '#0a84ff', '#ff453a'];
const boxName = id => { const b = [...BOXES, ...LABELS, ...FILTERS, ...CUSTOM.map(c => [c[0], c[1], c[2], 'folder', '#0a84ff'])].find(x => x[0] === id); return b ? T(b[1], b[2]) : id; };
const MIN = 60000, HOUR = 3600000, DAY = 86400000;
const NOW = Date.now();
let UID = 100;
const M = (f, from, e, subj, body, ago, o = {}) => ({ id: ++UID, f, from, e, to: 'demo@exemple.fr', s: subj, b: body, d: NOW - ago, unread: false, ...o });
const seed = () => [
  M('inbox', 'Atelier Mercier', 'compta@atelier-mercier.example', ['Facture n° 2026-118 (novembre)', 'Invoice no. 2026-118 (November)'], ['Bonjour,\n\nVous trouverez ci-dessous le récapitulatif de la facture de novembre : 3 séances de photo, 420,00 €, à régler sous 30 jours.\n\nBien cordialement,\nL’atelier Mercier\n', 'Hello,\n\nHere is the summary of the November invoice: 3 photo sessions, 420.00 EUR, due within 30 days.\n\nKind regards,\nAtelier Mercier\n'], 9 * DAY, { fl: 'pay' }),
  M('inbox', 'Hélène Marchand', 'helene.marchand@exemple.fr', ['Photos du week-end', 'Photos from the weekend'], ['Coucou,\n\nJe t’envoie les photos de la balade au bord du lac. Les meilleures sont dans le dossier partagé. Tu me diras lesquelles tu veux en grand.\n\nHélène\n', 'Hi,\n\nHere are the photos from our walk by the lake. The best ones are in the shared folder. Let me know which ones you want printed large.\n\nHélène\n'], 5 * DAY + 3 * HOUR),
  M('inbox', 'Théo Garnier', 'theo.garnier@exemple.fr', ['Devis refonte du site', 'Quote for the website redesign'], ['Bonjour,\n\nVoici le devis pour la refonte du site de l’association : maquettes, développement et mise en ligne, pour 2 400 € HT. Dites-moi si le calendrier vous convient.\n\nThéo\n', 'Hello,\n\nHere is the quote for the association’s website redesign: mockups, development and launch, for 2,400 EUR excl. VAT. Tell me if the schedule works for you.\n\nThéo\n'], 3 * DAY + 2 * HOUR, { th: 'devis', fl: 'reply' }),
  M('inbox', 'Librairie du Port', 'lettre@librairie-du-port.example', ['Nos coups de cœur de décembre', 'Our favourite books for December'], ['Nos libraires ont choisi dix romans pour les fêtes. Jusqu’à dimanche, livraison offerte dès 25 €.\n\nPour ne plus recevoir cette lettre, utilisez le lien de désabonnement.\n', 'Our booksellers picked ten novels for the holidays. Until Sunday, free delivery over 25 EUR.\n\nTo stop receiving this letter, use the unsubscribe link.\n'], 2 * DAY + 5 * HOUR,
    { unread: true, ad: true, unsub: true, track: 'img.librairie-du-port.example', links: [['Voir la sélection', 'See the selection', 'https://librairie-du-port.example/selection']], html: ['<h3>Nos coups de cœur de décembre</h3><p>Dix romans choisis par nos libraires.</p><p><a>Voir la sélection</a></p>', '<h3>Our favourite books for December</h3><p>Ten novels picked by our booksellers.</p><p><a>See the selection</a></p>'] }),
  M('inbox', 'Théo Garnier', 'theo.garnier@exemple.fr', ['Re: Devis refonte du site', 'Re: Quote for the website redesign'], ['Bonjour,\n\nJe me permets de relancer : pouvez-vous me confirmer le devis avant vendredi ? Je réserve ma semaine du 11 janvier pour la mise en ligne.\n\nThéo\n', 'Hello,\n\nA quick reminder: could you confirm the quote before Friday? I am holding the week of January 11 for the launch.\n\nThéo\n'], 1 * DAY + 4 * HOUR, { unread: true, th: 'devis' }),
  M('inbox', 'Association Les Voisins du Parc', 'bureau@voisins-du-parc.example', ['Assemblée générale du 12 janvier', 'General meeting on January 12'], ['Bonjour à toutes et à tous,\n\nL’assemblée générale aura lieu le 12 janvier à 19 h à la salle des fêtes. L’ordre du jour est joint. Merci de confirmer votre présence.\n\nLe bureau\n', 'Hello everyone,\n\nThe general meeting will take place on January 12 at 7 pm in the village hall. The agenda is attached. Please confirm your attendance.\n\nThe board\n'], 20 * HOUR, { unread: true, att: [['Ordre du jour.pdf', 'Agenda.pdf', '84 Ko']] }),
  M('inbox', 'service@mabanque-securite.fr', 'alerte@verification-compte.example', ['Action requise : votre compte sera suspendu sous 24 h', 'Action required: your account will be suspended within 24 hours'],
    ['Cher client,\n\nNous avons détecté une activité inhabituelle sur votre compte. Pour éviter sa suspension, vérifiez vos informations dès maintenant.\n\nService de sécurité\n', 'Dear customer,\n\nWe detected unusual activity on your account. To avoid suspension, verify your details now.\n\nSecurity team\n'], 3 * HOUR + 10 * MIN,
    { unread: true, reasons: [['L’authentification de l’expéditeur a échoué (DMARC)', 'The sender’s authentication failed (DMARC)', 4], ['Le nom affiché montre service@mabanque-securite.fr mais le message vient de verification-compte.example', 'The displayed name shows service@mabanque-securite.fr but the message comes from verification-compte.example', 4], ['L’objet presse d’agir ou parle de paiement ou de compte', 'The subject urges you to act or mentions payment or an account', 1], ['Les réponses partiraient vers un autre domaine : reponses-clients.example', 'Replies would go to another domain: reponses-clients.example', 1], ['Premier message de cette adresse', 'First message from this address', 1]],
      links: [['https://mon-compte.exemple.fr/verification', 'https://mon-compte.exemple.fr/verification', 'http://verification-compte.example/login?id=88']], html: ['<p>Cher client,</p><p>Nous avons détecté une activité inhabituelle sur votre compte.</p><p><a>https://mon-compte.exemple.fr/verification</a></p>', '<p>Dear customer,</p><p>We detected unusual activity on your account.</p><p><a>https://mon-compte.exemple.fr/verification</a></p>'] }),
  M('inbox', 'Maison Bellerive', 'commandes@maison-bellerive.example', ['Votre commande 48213 est en route', 'Your order 48213 is on its way'], ['Bonjour,\n\nVotre commande (une carafe en verre et deux verres) a quitté notre atelier. Livraison prévue jeudi entre 9 h et 13 h.\n\nMerci de votre confiance,\nMaison Bellerive\n', 'Hello,\n\nYour order (a glass carafe and two glasses) has left our workshop. Delivery is expected Thursday between 9 am and 1 pm.\n\nThank you,\nMaison Bellerive\n'], 5 * HOUR, { unread: true }),
  M('inbox', 'Camille Laurent', 'camille.laurent@exemple.fr', ['Réunion de jeudi : ordre du jour', 'Thursday meeting: agenda'], ['Bonjour,\n\nVoici l’ordre du jour de jeudi à 10 h :\n\n1. Bilan du trimestre\n2. Calendrier des livraisons\n3. Questions diverses\n\nSi vous avez un point à ajouter, répondez-moi avant demain midi.\n\nÀ jeudi,\nCamille\n', 'Hello,\n\nHere is Thursday’s agenda, 10 am:\n\n1. Quarter review\n2. Delivery schedule\n3. Any other business\n\nIf you want to add an item, reply before noon tomorrow.\n\nSee you Thursday,\nCamille\n'], 2 * HOUR + 5 * MIN, { unread: true }),
  M('inbox', 'Nadia Benali', 'nadia.benali@exemple.fr', ['Déjeuner mardi ?', 'Lunch on Tuesday?'], ['Salut,\n\nTu es libre mardi midi ? Je connais une petite crêperie près de la gare.\n\nNadia\n', 'Hi,\n\nAre you free Tuesday at noon? I know a small crêperie near the station.\n\nNadia\n'], 24 * MIN, { unread: true }),
  M('sent', 'Alex Demo', 'demo@exemple.fr', ['Re: Devis refonte du site', 'Re: Quote for the website redesign'], ['Merci Théo, je regarde le devis ce soir et je vous réponds demain.\n', 'Thanks Théo, I will look at the quote tonight and reply tomorrow.\n'], 3 * DAY, { to: 'theo.garnier@exemple.fr', th: 'devis' }),
  M('sent', 'Alex Demo', 'demo@exemple.fr', ['Re: Photos du week-end', 'Re: Photos from the weekend'], ['Magnifiques ! Je prends la 3, la 7 et la 12.\n', 'Gorgeous! I will take numbers 3, 7 and 12.\n'], 5 * DAY, { to: 'helene.marchand@exemple.fr' }),
  M('sent', 'Alex Demo', 'demo@exemple.fr', ['Compte rendu du dernier point', 'Notes from the last meeting'], ['Bonjour Camille, voici le compte rendu.\n', 'Hello Camille, here are the notes.\n'], 12 * DAY, { to: 'camille.laurent@exemple.fr' }),
  M('drafts', 'Alex Demo', 'demo@exemple.fr', ['Idées pour le week-end', 'Weekend ideas'], ['Salut Nadia,\n', 'Hi Nadia,\n'], 1 * DAY + 8 * HOUR, { to: 'nadia.benali@exemple.fr' }),
  M('archive', 'Atelier Mercier', 'compta@atelier-mercier.example', ['Facture n° 2026-104 (octobre)', 'Invoice no. 2026-104 (October)'], ['Facture d’octobre, 280,00 €.\n', 'October invoice, 280.00 EUR.\n'], 40 * DAY),
  M('archive', 'Camille Laurent', 'camille.laurent@exemple.fr', ['Planning du premier semestre', 'First-half planning'], ['Le planning est en pièce jointe.\n', 'The planning is attached.\n'], 55 * DAY, { att: [['Planning S1.pdf', 'Planning H1.pdf', '212 Ko']] }),
  M('Factures', 'Atelier Mercier', 'compta@atelier-mercier.example', ['Facture n° 2026-097 (septembre)', 'Invoice no. 2026-097 (September)'], ['Facture de septembre, 350,00 €.\n', 'September invoice, 350.00 EUR.\n'], 70 * DAY),
  M('Projets', 'Théo Garnier', 'theo.garnier@exemple.fr', ['Cahier des charges du site', 'Website brief'], ['Le cahier des charges est validé.\n', 'The brief is approved.\n'], 33 * DAY),
  M('trash', 'Jeux Concours Express', 'promo@jeux-concours.example', ['Vous avez gagné !', 'You have won!'], ['Cliquez ici.\n', 'Click here.\n'], 14 * DAY)
];
const SIGLAY = [['vitrine'], ['aplat'], ['colonnes'], ['pied'], ['carte'], ['portrait'], ['nuit'], ['manuscrite'], ['campagne'], ['compact'], ['partage'], ['etiquettes'], ['filets'], ['rendezvous']];
const SIGDES = [['pellicule'], ['viseur'], ['une'], ['billet'], ['clap'], ['planche'], ['instantane'], ['suisse'], ['formes'], ['monogramme'], ['paraphe'], ['console']];
const SIGTXT = { vitrine: ['Vitrine', 'Showcase', 'photo, réseaux, bannière', 'photo, networks, banner'], aplat: ['Aplat', 'Colour block', 'bloc de couleur', 'solid panel'], colonnes: ['Colonnes', 'Columns', 'logo et filet', 'logo and rule'], pied: ['Pied de couleur', 'Colour footer', 'barre du bas', 'bottom bar'],
  carte: ['Carte', 'Card', 'en-tête et photo', 'header and photo'], portrait: ['Portrait', 'Portrait', 'photo en hauteur', 'tall photo'], nuit: ['Nuit', 'Night', 'fond sombre', 'dark background'], manuscrite: ['Manuscrite', 'Handwritten', 'paraphe', 'signature flourish'],
  campagne: ['Campagne', 'Campaign', 'bannière et mention', 'banner and notice'], compact: ['Compact', 'Compact', 'pour les réponses', 'for replies'], partage: ['En-tête partagé', 'Split header', 'photo, texte, logo', 'photo, text, logo'], etiquettes: ['Étiquettes', 'Labels', 'lettres et filet', 'letters and rule'],
  filets: ['Double filet', 'Double rule', 'entre deux règles', 'between two rules'], rendezvous: ['Bandeau rendez-vous', 'Booking banner', 'bouton de réservation', 'booking button'], pellicule: ['Pellicule', 'Film strip', 'bande film, timecode', 'film strip, timecode'],
  viseur: ['Viseur', 'Viewfinder', 'cadre d’appareil photo', 'camera frame'], une: ['À la une', 'Cover story', 'couverture de magazine', 'magazine cover'], billet: ['Billet', 'Ticket', 'ticket détachable', 'tear-off ticket'], clap: ['Clap', 'Slate', 'claquette de tournage', 'film slate'],
  planche: ['Planche contact', 'Contact sheet', 'une photo, trois cadrages', 'one photo, three frames'], instantane: ['Instantané', 'Instant photo', 'tirage incliné, légende', 'tilted print, caption'], suisse: ['Grille suisse', 'Swiss grid', 'initiales géantes, aplat', 'giant initials, colour block'],
  formes: ['Formes', 'Shapes', 'composition géométrique', 'geometric composition'], monogramme: ['Monogramme', 'Monogram', 'or, filets, calme', 'gold, rules, quiet'], paraphe: ['Paraphe', 'Flourish', 'grande signature à la plume', 'large pen signature'], console: ['Console', 'Console', 'pour les profils techniques', 'for technical profiles'] };
const VARIANT = { vitrine: 'vitrine', aplat: 'aplat', colonnes: 'colonnes', pied: 'pied', carte: 'carte', portrait: 'carte', nuit: 'nuit', manuscrite: 'script', campagne: 'vitrine', compact: 'compact', partage: 'colonnes', etiquettes: 'colonnes', filets: 'filets', rendezvous: 'vitrine',
  pellicule: 'nuit', viseur: 'carte', une: 'aplat', billet: 'pied', clap: 'nuit', planche: 'carte', instantane: 'carte', suisse: 'aplat', formes: 'pied', monogramme: 'script', paraphe: 'script', console: 'nuit' };
const NETS = [['LinkedIn', 'in'], ['Instagram', 'ig'], ['Behance', 'Be'], ['GitHub', 'gh'], ['Mastodon', 'ma'], ['YouTube', 'yt']];
const SHAPES = [['round', 'Rond', 'Round'], ['rounded', 'Arrondi', 'Rounded'], ['square', 'Carré', 'Square'], ['portrait', 'Portrait', 'Portrait'], ['landscape', 'Paysage', 'Landscape'], ['hexagon', 'Hexagone', 'Hexagon'], ['arch', 'Arche', 'Arch']];
const ini = n => n.replace(/[^\p{L} ]/gu, '').split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('') || '?';
const hue = n => { let a = 0; for (const c of n) a = (a * 31 + c.charCodeAt(0)) >>> 0; return PALETTE[a % PALETTE.length]; };
const pad = n => String(n).padStart(2, '0');
const hm = d => { d = new Date(d); return T(`${pad(d.getHours())}:${pad(d.getMinutes())}`, `${d.getHours() % 12 || 12}:${pad(d.getMinutes())} ${d.getHours() < 12 ? 'AM' : 'PM'}`); };
const dayStart = d => { d = new Date(d); d.setHours(0, 0, 0, 0); return d.getTime(); };
const shortDate = t => {
  const dd = Math.round((dayStart(NOW) - dayStart(t)) / DAY), d = new Date(t);
  if (dd <= 0) return hm(t); if (dd === 1) return T('Hier', 'Yesterday');
  if (dd < 7) return d.toLocaleDateString(T('fr-FR', 'en-US'), { weekday: 'short' });
  return T(`${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`, `${d.getMonth() + 1}/${d.getDate()}/${String(d.getFullYear()).slice(2)}`);
};
const longDate = t => new Date(t).toLocaleString(T('fr-FR', 'en-US'), { dateStyle: 'long', timeStyle: 'short' });
const tx = (m, k) => (Array.isArray(m[k]) ? T(m[k][0], m[k][1]) : m[k]);

export function open(app) {
  css(CSS);
  return wm.open({ id: 'app:' + app.id, appId: app.id, title: app.id, w: 1140, h: 720, minw: 880, minh: 540, bare: true, cls: 'tkwin mls-win', build: w => build(app, w) });
}

function build(app, w) {
  const st = { box: 'inbox', sel: null, q: '', msgs: seed(), jump: '', collapsed: new Set(), sidebar: true, compose: null, sigs: false, moved: null, outbox: [], mode: 'read', theme: document.documentElement.dataset.theme === 'light' ? 'sand' : 'dark',
    delay: 10, group: true, detect: true, linksOff: true, adsOut: false, blocked: [{ a: 'promo@jeux-concours.example', dom: false }], judged: new Set(), unsub: new Map(), imgs: new Set(), open: new Set(), pinned: new Set(['Factures']), sync: 'ok', tab: 'general',
    sigList: [{ id: 1, name: T('Signature 1', 'Signature 1'), def: true, lay: 'colonnes', tab: 'content', sub: 'identity', name1: 'Alex Demo', job: [T('Directrice artistique', 'Art director')][0], co: 'Atelier Demo', phone: '+33 4 00 00 00 00', mob: '+33 6 00 00 00 00', mail: 'alex@exemple.fr', web: 'exemple.fr', addr: T('12 rue de l’Exemple, 06000 Nice', '12 Example Street, 06000 Nice'), shape: 'round', color: '#0a84ff', serif: false, nets: ['LinkedIn', 'Instagram'], banner: false, bT: T('Portes ouvertes', 'Open day'), bS: T('Jeudi, à l’atelier', 'Thursday, at the studio'), bB: T('Réserver', 'Book') }], sigIx: 0, sigTab: 'content', setWin: null };
  const root = h('div', { class: 'tk mls' + (st.theme === 'sand' ? ' sand' : ''), tabindex: '-1' });
  if (st.theme === 'sand') w.el.classList.add('sand');
  const side = h('aside', { class: 'mls-side' }), tbar = h('div', { class: 'mls-tb', 'data-drag': '' }), list = h('div', { class: 'mls-list' }), read = h('div', { class: 'mls-read' });
  const card = h('div', { class: 'mls-card' }, list, read), main = h('div', { class: 'mls-main' }, tbar, card), layer = h('div', { class: 'mls-layer' }), toastBox = h('div', { class: 'mls-toasts' });
  root.append(side, main, layer, toastBox);
  const alive = () => root.isConnected;
  const say = body => toast({ icon: icon(app.id), title: 'MAiLS', body });
  const byId = id => st.msgs.find(m => m.id === id);
  const sigName = () => st.sigList[st.sigIx];
  const setTheme = t => { st.theme = t; root.classList.toggle('sand', t === 'sand'); w.el.classList.toggle('sand', t === 'sand'); };

  /* ——— listes ——— */
  const inBox = (m, b) => {
    if (m.snz && b !== 'snoozed') return false;
    switch (b) {
      case 'snoozed': return !!m.snz && m.f !== 'trash'; case 'follow': return !!m.fu && m.f !== 'trash'; case 'att': return !!m.att && !['trash', 'junk'].includes(m.f);
      case 'ads': return m.ad && !st.judged.has(m.id) && m.f === 'inbox'; case 'suspects': return !!m.reasons && !st.judged.has(m.id) && m.f !== 'trash';
      case 'all': return !!m.fl && !['trash', 'junk'].includes(m.f); case 'reply': case 'pay': case 'wait': case 'read': return m.fl === b && !['trash', 'junk'].includes(m.f);
      default: return m.f === b;
    }
  };
  const isSuspect = m => !!m.reasons && st.detect && !st.judged.has(m.id);
  const isAd = m => !!m.ad && !st.judged.has(m.id);
  const parseQ = q => { const o = { from: [], to: [], unread: false, words: [] }; for (const t of q.trim().split(/\s+/).filter(Boolean)) { const l = t.toLowerCase(); if (l === 'is:unread') o.unread = true; else if (l.startsWith('from:')) o.from.push(l.slice(5)); else if (l.startsWith('to:')) o.to.push(l.slice(3)); else o.words.push(l); } return o; };
  const matches = (m, o) => (!o.unread || m.unread) && o.from.every(x => (m.from + ' ' + m.e).toLowerCase().includes(x)) && o.to.every(x => (m.to || '').toLowerCase().includes(x)) && o.words.every(x => (tx(m, 's') + ' ' + m.from + ' ' + m.e).toLowerCase().includes(x));
  const rows = () => {
    const o = parseQ(st.q), all = st.msgs.filter(m => inBox(m, st.box) && matches(m, o)).sort((a, b) => b.d - a.d);
    if (!st.group || ['drafts', 'outbox'].includes(st.box)) return all.map(m => ({ m, n: 1, all: [m] }));
    const seen = new Map(), out = [];
    for (const m of all) { if (m.th && seen.has(m.th)) { const r = seen.get(m.th); r.n++; r.all.push(m); continue; } const r = { m, n: 1, all: [m] }; if (m.th) seen.set(m.th, r); out.push(r); }
    return out;
  };
  const count = (b) => b === 'outbox' ? st.outbox.length : st.msgs.filter(m => inBox(m, b) && m.unread).length;
  const total = b => st.msgs.filter(m => inBox(m, b)).length;
  const select = id => { st.sel = id; st.mode = 'read'; const m = byId(id); if (m && m.unread && !['drafts'].includes(m.f)) m.unread = false; draw(); };
  const cur = () => (st.sel ? byId(st.sel) : null);

  /* ——— déplacements avec annulation sous 8 s ——— */
  const commit = () => { if (st.moved) { clearTimeout(st.moved.t); st.moved = null; drawToast(); } };
  const move = (items, to) => {
    if (!items.length) return;
    commit();
    const prev = items.map(m => [m, m.f, m.snz]); items.forEach(m => { m.f = to; m.snz = 0; });
    const idx = rows().findIndex(r => r.all.some(x => items.includes(x)));
    if (items.some(m => m.id === st.sel)) { const r = rows(); st.sel = null; if (r.length) { const nx = r[Math.min(idx, r.length - 1)]; if (nx && !items.includes(nx.m)) st.sel = nx.m.id; } }
    sfx.tick(); st.moved = { to, name: boxName(to), prev, t: setTimeout(() => { st.moved = null; drawToast(); }, 8000), at: Date.now() };
    draw(); drawToast();
  };
  const undo = () => { const mv = st.moved; if (!mv) return; clearTimeout(mv.t); mv.prev.forEach(([m, f, s]) => { m.f = f; m.snz = s; }); st.moved = null; st.sel = mv.prev[0][0].id; sfx.click(); draw(); drawToast(); };
  const group = m => (st.group && m.th ? st.msgs.filter(x => x.th === m.th && x.f === m.f) : [m]);
  const act = (kind, m = cur()) => {
    if (!m) return;
    if (kind === 'archive') move(group(m), 'archive'); else if (kind === 'trash') { if (m.f === 'trash') return confirmBox(T('Supprimer définitivement ?', 'Delete for good?'), T('Ce message sera supprimé du serveur. Cette action est définitive.', 'This message will be removed from the server. This cannot be undone.'), T('Supprimer', 'Delete'), () => { st.msgs.splice(st.msgs.indexOf(m), 1); st.sel = null; draw(); }, true); move(group(m), 'trash'); }
    else if (kind === 'junk') move(group(m), 'junk'); else if (kind === 'inbox') move(group(m), 'inbox');
    else if (kind === 'unread') { m.unread = !m.unread; draw(); }
  };
  const drawToast = () => {
    toastBox.replaceChildren();
    if (!st.moved) return;
    const mv = st.moved, bar = h('i');
    toastBox.append(h('div', { class: 'mls-mv' }, h('span', {}, T('Déplacé dans ', 'Moved to ') + mv.name), h('button', { class: 'mls-btn', onclick: undo }, T('Annuler (Z)', 'Undo (Z)')), bar));
    bar.style.cssText = `animation:mlscount ${reduced() ? 0 : 8}s linear forwards`;
  };

  /* ——— fenêtres flottantes ——— */
  const closeLayer = () => { layer.replaceChildren(); };
  const sheet = (...kids) => { layer.replaceChildren(h('div', { class: 'mls-scrim', onclick: e => { if (e.target === e.currentTarget) closeLayer(); } }, h('div', { class: 'mls-sheet' }, ...kids))); };
  const confirmBox = (title, msg, ok, fn, danger) => sheet(h('h4', {}, title), h('p', {}, msg), h('div', { class: 'row' }, h('button', { class: 'mls-btn', onclick: closeLayer }, T('Annuler', 'Cancel')), h('button', { class: 'mls-btn ' + (danger ? 'dg' : 'pri'), onclick: () => { closeLayer(); fn(); } }, ok)));
  const menu = (anchor, items) => {
    document.querySelectorAll('.mls-menu').forEach(x => x.remove());
    const r = anchor.getBoundingClientRect(), rr = root.getBoundingClientRect();
    const el = h('div', { class: 'mls-menu', role: 'menu' }, ...items.map(it => it === '-' ? h('hr') : h('button', { role: 'menuitem', onclick: () => { el.remove(); sfx.click(); it[1](); } }, it[0], it[2] ? h('em', {}, it[2]) : null)));
    root.append(el); el.style.left = Math.min(r.left - rr.left, rr.width - 230) + 'px'; el.style.top = Math.min(r.bottom - rr.top + 4, rr.height - el.offsetHeight - 8) + 'px';
    const off = e => { if (!el.contains(e.target)) { el.remove(); document.removeEventListener('pointerdown', off, true); } }; setTimeout(() => document.addEventListener('pointerdown', off, true), 0);
  };
  const seg = (opts, val, fn) => h('div', { class: 'mls-seg' }, ...opts.map(([k, label]) => h('button', { class: k === val ? 'on' : '', onclick: () => { sfx.click(); fn(k); } }, label)));
  const sw = (on_, fn) => { const b = h('button', { class: 'mls-sw' + (on_ ? ' on' : ''), role: 'switch', 'aria-checked': String(!!on_), onclick: () => { on_ = !on_; b.classList.toggle('on', on_); b.setAttribute('aria-checked', String(on_)); sfx.tick(); fn(on_); } }, h('i')); return b; };

  /* ——— panneau latéral ——— */
  const tile = (g, color) => h('span', { class: 'mls-tile', style: { '--c': color }, html: ic(g, 14) });
  const navRow = (id, label, g, color, badge, onclick, indent = 0) => h('button', { class: 'mls-nav' + (st.box === id ? ' on' : ''), style: indent ? { paddingLeft: 10 + indent * 14 + 'px' } : null, onclick }, tile(g, color), h('span', { class: 'n' }, label), badge ? h('b', {}, String(badge)) : null);
  const goBox = id => { commit(); st.box = id; st.sel = null; st.q = ''; draw(); };
  const section = (key, title, kids) => [h('button', { class: 'mls-sec', onclick: () => { st.collapsed.has(key) ? st.collapsed.delete(key) : st.collapsed.add(key); drawSide(); } }, h('span', { class: st.collapsed.has(key) ? 'c' : '', html: ic('chev', 10) }), title), ...(st.collapsed.has(key) ? [] : kids)];
  const drawSide = () => {
    const f = st.jump.trim().toLowerCase(), hit = n => !f || n.toLowerCase().includes(f);
    const jump = h('label', { class: 'mls-find' }, I('search'), h('input', { placeholder: T('Aller à un dossier…', 'Go to a folder…'), value: st.jump, 'aria-label': T('Aller à un dossier', 'Go to a folder'), oninput: e => { st.jump = e.target.value; drawSide(); jump.querySelector('input').focus(); } }));
    const nav = [];
    nav.push(...section('boxes', T('Boîtes', 'Mailboxes'), BOXES.filter(b => hit(T(b[1], b[2]))).map(b => navRow(b[0], T(b[1], b[2]), b[3], b[4], count(b[0]), () => goBox(b[0])))));
    nav.push(...section('todo', T('À traiter', 'To do'), LABELS.filter(b => hit(T(b[1], b[2]))).map(b => navRow(b[0], T(b[1], b[2]), b[3], b[4], 0, () => goBox(b[0])))));
    nav.push(...section('filters', T('Filtres', 'Filters'), FILTERS.filter(b => hit(T(b[1], b[2]))).map(b => navRow(b[0], T(b[1], b[2]), b[3], b[4], total(b[0]) || 0, () => goBox(b[0])))));
    nav.push(...section('folders', T('Dossiers', 'Folders'), CUSTOM.filter(c => hit(T(c[1], c[2]))).map(c => navRow(c[0], T(c[1], c[2]), 'folder' in P ? 'folder' : 'box', '#0a84ff', st.msgs.filter(m => m.f === c[0] && m.unread).length, () => goBox(c[0])))));
    if (f && nav.length <= 4) nav.push(h('p', { class: 'mls-none' }, T('Aucun dossier ne correspond.', 'No folder matches.')));
    side.replaceChildren(h('div', { class: 'mls-sh', 'data-drag': '' }, wm.lights(w), h('b', { html: brand(app.id, '#7db7e8') }), h('span', { class: 'sp' }), h('button', { class: 'mls-ico', 'aria-label': T('Masquer la barre latérale', 'Hide sidebar'), onclick: () => { st.sidebar = false; draw(); } }, I('side'))), jump, h('div', { class: 'mls-nav-box' }, ...nav),
      h('div', { class: 'mls-sf' }, h('span', { class: 'mls-acc' }, `demo@exemple.fr · ${BOXES.length - 4} ` + T('dossiers', 'folders')), h('button', { class: 'mls-ico sq', 'aria-label': T('Réglages', 'Settings'), onclick: openSettings }, I('gear'))));
  };

  /* ——— barre d'outils ——— */
  const syncNow = () => {
    if (st.sync !== 'ok') return; st.sync = 'busy'; drawTb();
    setTimeout(() => {
      if (!alive()) return; st.sync = 'ok';
      const nm = M('inbox', 'Marc Aubry', 'marc.aubry@exemple.fr', ['Photos de l’atelier', 'Workshop photos'], ['Bonjour,\n\nVoici les photos de l’atelier de samedi, comme promis. Dites-moi si l’une d’elles pose problème.\n\nMarc\n', 'Hello,\n\nHere are the photos from Saturday’s workshop, as promised. Tell me if any of them is a problem.\n\nMarc\n'], 0, { unread: true });
      if (!st.msgs.some(m => m.from === 'Marc Aubry')) { st.msgs.push(nm); say(T('1 nouveau message : Marc Aubry', '1 new message: Marc Aubry')); sfx.notif && sfx.notif(); } draw();
    }, reduced() ? 80 : 1200);
  };
  const boxHead = () => {
    const b = [...BOXES, ...LABELS, ...FILTERS].find(x => x[0] === st.box) || [st.box, st.box, st.box, 'box', '#0a84ff'];
    const t = total(st.box), u = count(st.box);
    return h('div', { class: 'mls-cap mls-folder' }, tile(b[3] === 'folder' ? 'box' : b[3], b[4]), h('div', {}, h('b', {}, T(b[1], b[2])), h('small', {}, st.box === 'outbox' ? T(`${st.outbox.length} en attente`, `${st.outbox.length} waiting`) : T(`${t} messages · ${u} non lus`, `${t} messages · ${u} unread`))));
  };
  const drawTb = () => {
    const s = h('input', { value: st.q, placeholder: T('Rechercher (from:, to:, is:unread)', 'Search (from:, to:, is:unread)'), 'aria-label': T('Rechercher', 'Search'), oninput: e => { st.q = e.target.value; drawList(); drawTb(); const i = tbar.querySelector('.mls-search input'); i.focus(); i.setSelectionRange(st.q.length, st.q.length); } });
    tbar.replaceChildren(...[
      !st.sidebar ? h('div', { class: 'mls-pre' }, wm.lights(w), h('b', { html: brand(app.id, '#7db7e8') }), h('button', { class: 'mls-ico', 'aria-label': T('Afficher la barre latérale', 'Show sidebar'), onclick: () => { st.sidebar = true; draw(); } }, I('side'))) : null,
      boxHead(),
      h('div', { class: 'mls-cap' }, h('button', { class: 'mls-btn pri', onclick: () => writeMsg() }, I('pen', 14), T('Écrire', 'Compose')), h('button', { class: 'mls-ico sq2', 'aria-label': T('Répondre', 'Reply'), disabled: !cur(), onclick: () => writeMsg('reply') }, I('reply'))),
      h('span', { class: 'sp' }),
      h('button', { class: 'mls-cap mls-sigbtn', onclick: () => { st.sigs = true; draw(); } }, tile('sig', '#7db7e8'), T('Signatures', 'Signatures')),
      h('span', { class: 'mls-state' + (st.sync === 'busy' ? ' busy' : '') }, st.sync === 'busy' ? T('Synchronisation…', 'Syncing…') : T('À jour', 'Up to date')),
      h('label', { class: 'mls-search' }, I('search', 15), s, st.q ? h('button', { class: 'mls-ico', 'aria-label': T('Effacer la recherche', 'Clear search'), onclick: () => { st.q = ''; draw(); } }, I('x', 12)) : h('kbd', {}, '⌘F')),
      h('button', { class: 'mls-ico sq2 ref', 'aria-label': T('Actualiser', 'Refresh'), onclick: syncNow }, I('refresh'))].filter(Boolean));
  };

  /* ——— liste ——— */
  const drawList = () => {
    const rs = rows();
    list.replaceChildren(...(rs.length ? rs.map(r => {
      const m = r.m, sel = st.sel && r.all.some(x => x.id === st.sel), col = hue(m.from), unread = r.all.some(x => x.unread);
      const who = ['sent', 'drafts'].includes(m.f) ? T('À : ', 'To: ') + (m.to || '') : m.from;
      return h('button', { class: 'mls-row' + (sel ? ' sel' : '') + (unread ? ' un' : ''), onclick: () => select(m.id), 'data-id': m.id },
        h('span', { class: 'mls-av', style: { '--c': col } }, ini(['sent', 'drafts'].includes(m.f) ? (m.to || '?') : m.from), unread ? h('i') : null),
        h('span', { class: 'mls-rb' }, h('span', { class: 'top' }, h('b', {}, who + (r.n > 1 ? ' (' + r.n + ')' : '')), h('time', {}, shortDate(m.d))),
          h('span', { class: 'sub' }, isSuspect(m) ? h('em', { class: 'bad' }, T('Suspect', 'Suspicious')) : isAd(m) ? h('em', { class: 'ad' }, T('Pub', 'Ad')) : null, m.fl && st.box !== 'inbox' ? h('i', { class: 'fl ' + m.fl }) : null, tx(m, 's'))));
    }) : [h('div', { class: 'mls-empty' }, st.q ? T('Aucun résultat', 'No results') : T('Aucun message', 'No messages'))]));
  };

  /* ——— lecture ——— */
  const reasonList = m => m.reasons.slice().sort((a, b) => b[2] - a[2]).slice(0, 5).map(r => T(r[0], r[1]));
  const blockSheet = m => {
    let dom = false, what = 'junk', exist = true;
    const n = st.msgs.filter(x => x.e === m.e && x.f === 'inbox').length;
    const body = () => sheet(h('h4', {}, T('Bloquer cet expéditeur', 'Block this sender')), h('p', {}, T('Ses prochains messages seront rangés automatiquement. Rien n’est supprimé définitivement et le blocage s’annule dans les réglages.', 'Its next messages will be filed automatically. Nothing is deleted for good and you can undo the block in Settings.')),
      h('label', { class: 'mls-lab' }, T('Qui bloquer', 'Who to block')), seg([['a', m.e], ['d', T('Tout le domaine', 'Whole domain')]], dom ? 'd' : 'a', k => { dom = k === 'd'; body(); }),
      h('label', { class: 'mls-lab' }, T('Que faire de ses messages', 'What to do with its messages')), seg([['junk', T('Indésirables', 'Junk')], ['trash', T('Corbeille', 'Trash')]], what, k => { what = k; body(); }),
      h('div', { class: 'mls-line' }, h('span', {}, T(`Ranger aussi ${n} message${n > 1 ? 's' : ''} déjà reçu${n > 1 ? 's' : ''}`, `Also file the ${n} message${n > 1 ? 's' : ''} already received`)), sw(exist, v => { exist = v; })),
      h('div', { class: 'row' }, h('button', { class: 'mls-btn', onclick: closeLayer }, T('Annuler', 'Cancel')), h('button', { class: 'mls-btn dg', onclick: () => { closeLayer(); st.blocked.unshift({ a: dom ? m.e.split('@')[1] : m.e, dom }); const items = exist ? st.msgs.filter(x => x.e === m.e && x.f === 'inbox') : [m]; move(items.length ? items : [m], what); say(T('Expéditeur bloqué : ', 'Sender blocked: ') + m.e); } }, T('Bloquer', 'Block'))));
    body();
  };
  const addrLine = (lbl, v) => h('div', { class: 'mls-ad' }, h('span', {}, lbl), h('span', {}, v));
  const body = m => {
    if (st.mode === 'orig') {
      const off = isSuspect(m) && st.linksOff;
      return h('div', { class: 'mls-paper' + (off ? ' off' : '') }, h('div', { html: m.html ? tx(m, 'html') : '<p>' + tx(m, 'b').trim().replace(/\n\n/g, '</p><p>').replace(/\n/g, '<br>') + '</p>' }), off ? h('p', { class: 'mls-note' }, T('Les liens de ce message sont désactivés.', 'The links of this message are disabled.')) : null);
    }
    return h('div', { class: 'mls-txt' }, tx(m, 'b').trim());
  };
  const linkRows = m => {
    if (!m.links) return null; const off = isSuspect(m) && st.linksOff;
    return h('div', { class: 'mls-links' }, h('b', {}, T('Liens du message', 'Message links')), ...m.links.map(l => off
      ? h('div', { class: 'mls-dis' }, h('span', {}, l[2]), h('em', {}, T('lien désactivé', 'link disabled')))
      : h('button', { class: 'mls-lk', onclick: () => say(T('Ouverture dans le navigateur : ', 'Opening in the browser: ') + l[2]) }, h('span', {}, T(l[0], l[1])), h('small', {}, l[2]))));
  };
  const flagMenu = a => menu(a, [...LABELS.slice(1).map(l => [T(l[1], l[2]), () => { const m = cur(); m.fl = m.fl === l[0] ? null : l[0]; draw(); }]), '-', [T('Retirer l’étiquette', 'Remove label'), () => { cur().fl = null; draw(); }]]);
  const snoozeMenu = a => menu(a, [[T('Ce soir (18 h)', 'This evening (6 pm)'), () => snooze(T('ce soir', 'this evening'))], [T('Demain matin', 'Tomorrow morning'), () => snooze(T('demain matin', 'tomorrow morning'))], [T('Lundi', 'Monday'), () => snooze(T('lundi', 'Monday'))], [T('Choisir la date…', 'Pick a date…'), () => snooze(T('la date choisie', 'the chosen date'))]]);
  const snooze = when => { const m = cur(); m.snz = Date.now() + DAY; st.sel = null; draw(); say(T('Reporté jusqu’à ', 'Snoozed until ') + when); };
  const followMenu = a => menu(a, [[T('Dans 2 jours si pas de réponse', 'In 2 days if no reply'), () => { cur().fu = 2; draw(); say(T('Rappel dans 2 jours', 'Reminder in 2 days')); }], [T('Dans 7 jours si pas de réponse', 'In 7 days if no reply'), () => { cur().fu = 7; draw(); say(T('Rappel dans 7 jours', 'Reminder in 7 days')); }]]);
  const drawRead = () => {
    const m = cur();
    if (!m) { const n = st.sel; read.replaceChildren(h('div', { class: 'mls-sel' }, T('Sélectionnez un message', 'Select a message'))); return; }
    if (m.f === 'drafts') { read.replaceChildren(h('div', { class: 'mls-pad' }, h('h2', {}, tx(m, 's')), h('div', { class: 'mls-note2' }, h('span', {}, T('Brouillon enregistré sur ce Mac', 'Draft saved on this Mac')), h('button', { class: 'mls-btn pri sm', onclick: () => writeMsg('draft', m) }, T('Continuer', 'Continue'))), h('div', { class: 'mls-txt' }, tx(m, 'b').trim()))); return; }
    const sus = isSuspect(m), ad = isAd(m), gr = group(m).filter(x => x !== m).sort((a, b) => a.d - b.d), sent = ['sent'].includes(m.f);
    const mine = T('Vous', 'You');
    const un = m.unsub ? st.unsub.get(m.id) : null;
    const pills = [];
    if (m.track) pills.push(h('button', { class: 'mls-pill wn', onclick: e => sheet(h('h4', {}, T('Pisteurs bloqués', 'Blocked trackers')), h('div', { class: 'mls-trk' }, h('span', {}, m.track), h('em', {}, T('image de 1 px', '1-pixel image'))), h('p', {}, T('MAiLS ne charge jamais les images de suivi : l’expéditeur ne sait pas que vous avez ouvert ce message.', 'MAiLS never loads tracking images: the sender cannot tell that you opened this message.')), h('div', { class: 'row' }, h('button', { class: 'mls-btn pri', onclick: closeLayer }, 'OK'))) }, T('1 pisteur bloqué', '1 tracker blocked')));
    if (m.html && ad && !st.imgs.has(m.id)) pills.push(h('button', { class: 'mls-pill wn', title: T('Cliquer pour afficher les images. L’expéditeur pourra savoir que vous avez ouvert ce message.', 'Click to show images. The sender will be able to tell you opened this message.'), onclick: () => { st.imgs.add(m.id); drawRead(); say(T('Images chargées (démonstration)', 'Images loaded (demo)')); } }, T('1 image distante bloquée', '1 remote image blocked')));
    const banner = ad || pills.length ? h('div', { class: 'mls-banner' }, ...(ad ? [un ? h('span', { class: 'mls-pill ok' }, T('Désabonnement demandé le ', 'Unsubscribe requested on ') + un) : h('span', {}, T('Lettre d’information', 'Newsletter')), ...(!un && m.unsub ? [h('button', { class: 'mls-btn pri sm', onclick: () => confirmBox(T('Se désabonner ?', 'Unsubscribe?'), T('MAiLS enverra la demande au serveur de l’expéditeur, sans ouvrir de page ni envoyer de cookie.', 'MAiLS will send the request to the sender’s server, without opening a page or sending a cookie.'), T('Se désabonner', 'Unsubscribe'), () => { st.unsub.set(m.id, new Date().toLocaleDateString(T('fr-FR', 'en-US'), { day: 'numeric', month: 'short' })); drawRead(); say(T('Désabonnement demandé', 'Unsubscribe requested')); }) }, T('Se désabonner', 'Unsubscribe'))] : []),
      h('button', { class: 'mls-btn sm', onclick: () => blockSheet(m) }, T('Bloquer l’expéditeur', 'Block sender')), h('button', { class: 'mls-btn sm', onclick: () => { st.judged.add(m.id); drawSide(); draw(); say(T('Marqué comme non publicitaire', 'Marked as not advertising')); } }, T('Ce n’est pas de la publicité', 'Not advertising'))] : []), ...pills) : null;
    const alert = sus ? h('div', { class: 'mls-alert' }, h('div', { class: 'tt' }, I('warn', 15), T('Probable hameçonnage. Ne cliquez sur aucun lien.', 'Likely phishing. Do not click any link.')), h('ul', {}, ...reasonList(m).map(r => h('li', {}, r))),
      h('div', { class: 'row' }, h('button', { class: 'mls-btn dg sm', onclick: () => { st.blocked.unshift({ a: m.e, dom: false }); move([m], 'junk'); say(T('Expéditeur bloqué et message placé dans les indésirables', 'Sender blocked and message moved to Junk')); } }, T('Bloquer et mettre en indésirables', 'Block and move to Junk')), h('button', { class: 'mls-btn sm', onclick: () => { st.judged.add(m.id); drawSide(); draw(); say(T('Message déclaré légitime : liens réactivés', 'Message marked as legitimate: links re-enabled')); } }, T('C’est un message légitime', 'This is a legitimate message')))) : null;
    const thread = gr.length ? h('div', { class: 'mls-thr' }, h('b', {}, T(`${gr.length + 1} messages dans cette conversation`, `${gr.length + 1} messages in this conversation`)), ...gr.map(x => h('div', { class: 'it' }, h('button', { onclick: () => { st.open.has(x.id) ? st.open.delete(x.id) : st.open.add(x.id); drawRead(); } }, h('span', {}, x.f === 'sent' ? mine : x.from), h('em', {}, shortDate(x.d)), h('i', { html: ic(st.open.has(x.id) ? 'down' : 'chev', 11) })), st.open.has(x.id) ? h('div', { class: 'mls-txt sm' }, tx(x, 'b').trim()) : null))) : null;
    const answer = h('div', { class: 'mls-ans' }, h('button', { class: 'mls-btn pri sm', onclick: () => writeMsg('reply') }, I('reply', 13), T('Répondre', 'Reply')), h('button', { class: 'mls-btn sm', onclick: () => writeMsg('all') }, T('Répondre à tous', 'Reply all')), h('button', { class: 'mls-btn sm', onclick: () => writeMsg('fwd') }, T('Transférer', 'Forward')));
    const tl = (g, label, fn, extra = '') => h('button', { class: 'mls-ico bd ' + extra, 'aria-label': label, title: label, onclick: fn }, I(g));
    const tools = h('div', { class: 'mls-tools' }, tl('box', T('Archiver', 'Archive') + '  E', () => act('archive')), tl('trash', T('Mettre à la corbeille', 'Move to Trash') + '  ⌫', () => act('trash')), tl('junk', T('Placer dans les indésirables', 'Move to Junk'), () => act('junk')),
      m.f !== 'inbox' && m.f !== 'drafts' && m.f !== 'sent' ? tl('tray', T('Replacer dans la Réception', 'Move back to Inbox'), () => act('inbox')) : null,
      tl('eye', m.unread ? T('Marquer comme lu', 'Mark as read') : T('Marquer comme non lu', 'Mark as unread') + '  M', () => act('unread')), tl('flag', T('Étiquette', 'Label'), e => flagMenu(e.currentTarget), m.fl ? 'on' : ''), tl('moon', T('Reporter', 'Snooze') + '  H', e => snoozeMenu(e.currentTarget)), tl('bell', T('Me le rappeler', 'Remind me'), e => followMenu(e.currentTarget)),
      tl('pdf', T('Exporter en PDF', 'Export as PDF') + '  ⇧⌘E', () => say(T('PDF exporté dans Téléchargements (démonstration)', 'PDF exported to Downloads (demo)'))), h('span', { class: 'sp' }), seg([['read', T('Lecture', 'Reading')], ['orig', T('Original', 'Original')]], st.mode, k => { st.mode = k; drawRead(); }));
    const atts = m.att ? h('div', { class: 'mls-atts' }, ...m.att.map(a => h('button', { class: 'mls-att', onclick: () => say(T('Aperçu Quick Look : ', 'Quick Look preview: ') + T(a[0], a[1])) }, I('clip', 14), h('span', {}, T(a[0], a[1])), h('small', {}, a[2])))) : null;
    read.replaceChildren(h('div', { class: 'mls-pad' }, h('h2', {}, tx(m, 's')),
      h('div', { class: 'mls-who' }, h('span', { class: 'mls-av lg', style: { '--c': hue(m.from) } }, ini(m.from)), h('div', {}, h('b', {}, sent ? mine : m.from, m.e ? h('small', {}, ' <' + m.e + '>') : null), h('span', {}, sent ? T('à ', 'to ') + (m.to || '') : T('à moi', 'to me'))), h('time', {}, longDate(m.d))),
      answer, tools, thread, banner, alert, body(m), linkRows(m), atts));
    read.scrollTop = 0;
  };

  /* ——— rédaction ——— */
  const writeMsg = (kind, draft) => {
    const m = cur(); if (['reply', 'all', 'fwd'].includes(kind) && !m) return;
    const pre = kind === 'draft' ? { to: [draft.to], subj: tx(draft, 's'), body: tx(draft, 'b').trim(), id: draft.id } : kind === 'fwd' ? { to: [], subj: T('Tr : ', 'Fwd: ') + tx(m, 's'), body: '' } : kind ? { to: [m.f === 'sent' ? m.to : m.e], subj: (/^re:/i.test(tx(m, 's')) ? '' : 'Re: ') + tx(m, 's'), body: '' } : { to: [], subj: '', body: '' };
    st.compose = { ...pre, cc: false, atts: [], sig: st.sigList.find(s => s.def)?.id || 0, quote: kind && kind !== 'draft' ? { who: m.from, d: m.d, text: tx(m, 'b').trim(), fwd: kind === 'fwd' } : null, tab: 'write', sending: false }; drawCompose();
  };
  const chip = a => ({ n: (a.split('@')[0].split('.').map(x => x[0].toUpperCase() + x.slice(1)).join(' ')), a });
  const sigHtml = s => { if (!s) return null; const e = renderSig(s, T); return e; };
  const sendMsg = (at) => {
    const c = st.compose; if (!c.to.length) return say(T('Indiquez au moins un destinataire.', 'Add at least one recipient.'));
    const ed = root.querySelector('.mls-ed'), text = ed ? ed.innerText.trim() : c.body, sg = st.sigList.find(x => x.id === c.sig);
    const item = { id: ++UID, subj: c.subj || T('Sans objet', 'No subject'), to: c.to.join(', '), body: text, sig: sg ? sg.name1 : null, at: at ? at.at : Date.now() + st.delay * 1000, later: at ? at.label : null, draft: c.id };
    st.outbox.push(item); st.compose = null; if (c.id) { const d = byId(c.id); if (d) st.msgs.splice(st.msgs.indexOf(d), 1); }
    draw(); drawCompose(); sfx.click();
    if (!at) { say(T(`Envoi dans ${st.delay} s : annulable depuis la boîte d’envoi`, `Sending in ${st.delay} s: you can cancel from the Outbox`)); if (!st.delay) deliver(item); else item.t = setTimeout(() => deliver(item), st.delay * 1000); }
    else { item.t = null; say(T('Envoi programmé : ', 'Scheduled send: ') + at.label); }
    tickOut();
  };
  const deliver = it => {
    if (!alive() || !st.outbox.includes(it)) return; st.outbox.splice(st.outbox.indexOf(it), 1);
    st.msgs.push({ id: ++UID, f: 'sent', from: 'Alex Demo', e: 'demo@exemple.fr', to: it.to, s: it.subj, b: it.body + (it.sig ? '\n\n— ' + it.sig : ''), d: Date.now(), unread: false });
    say(T('Message envoyé', 'Message sent')); draw();
  };
  let tk = null;
  const tickOut = () => { clearInterval(tk); tk = setInterval(() => { if (!alive()) return clearInterval(tk); if (!st.outbox.some(o => !o.later)) clearInterval(tk); if (st.box === 'outbox') drawList(), drawRead(); }, 1000); };
  const drawCompose = () => {
    layer.querySelector('.mls-compose')?.remove();
    const c = st.compose; if (!c) return;
    const upd = () => { };
    const toIn = h('input', { class: 'to', placeholder: T('Nom ou adresse', 'Name or address'), 'aria-label': T('Destinataire', 'Recipient'), onkeydown: e => { if (['Enter', ',', 'Tab'].includes(e.key) && toIn.value.trim()) { e.preventDefault(); c.to.push(toIn.value.trim().replace(/,$/, '')); drawCompose(); root.querySelector('.mls-compose .subj')?.focus(); } } });
    const fmt = (cmd, label, g) => h('button', { class: 'mls-ico', 'aria-label': label, title: label, onmousedown: e => e.preventDefault(), onclick: () => document.execCommand(cmd) }, g);
    const sg = st.sigList.find(x => x.id === c.sig);
    const ed = h('div', { class: 'mls-ed', contenteditable: 'true', 'data-ph': T('Écrivez votre message…', 'Write your message…'), role: 'textbox', 'aria-label': T('Corps du message', 'Message body') });
    ed.innerText = c.body || '';
    const prev = c.tab !== 'write' ? h('div', { class: 'mls-prev' }, h('div', { class: 'mls-paper' }, h('div', { style: { whiteSpace: 'pre-wrap' } }, c.body || T('(message vide)', '(empty message)')), sg ? sigHtml(sg) : null)) : null;
    const pane = h('section', { class: 'mls-compose' },
      h('header', {}, h('b', {}, T('Nouveau message', 'New message')), h('small', {}, T('Brouillon enregistré sur ce Mac', 'Draft saved on this Mac')), h('span', { class: 'sp' }), seg([['write', T('Rédiger', 'Write')], ['prev', T('Aperçu', 'Preview')], ['split', T('Côte à côte', 'Side by side')]], c.tab, k => { c.body = root.querySelector('.mls-ed')?.innerText ?? c.body; c.tab = k; drawCompose(); }), h('button', { class: 'mls-ico', 'aria-label': T('Fermer', 'Close'), onclick: () => closeCompose() }, I('x'))),
      h('div', { class: 'mls-hd' }, h('div', { class: 'r' }, h('span', {}, T('De', 'From')), h('b', {}, 'demo@exemple.fr')), h('div', { class: 'r' }, h('span', {}, T('À', 'To')), h('div', { class: 'chips' }, ...c.to.map((a, i) => h('span', { class: 'chip' }, h('i', { style: { '--c': hue(a) } }, ini(chip(a).n)), chip(a).n, h('button', { 'aria-label': T('Retirer ', 'Remove ') + a, onclick: () => { c.to.splice(i, 1); drawCompose(); } }, '×'))), toIn), h('button', { class: 'cc', onclick: () => { c.cc = !c.cc; drawCompose(); } }, T('Cc  Cci', 'Cc  Bcc'))),
        c.cc ? h('div', { class: 'r' }, h('span', {}, T('Cc', 'Cc')), h('input', { class: 'ccin', 'aria-label': 'Cc' })) : null,
        h('div', { class: 'r' }, h('span', {}, T('Objet', 'Subject')), h('input', { class: 'subj', value: c.subj, placeholder: T('De quoi s’agit-il ?', 'What is it about?'), oninput: e => { c.subj = e.target.value; } }))),
      h('div', { class: 'mls-fb' }, h('select', { 'aria-label': T('Style', 'Style') }, h('option', {}, T('Texte', 'Text')), h('option', {}, T('Titre', 'Heading'))), h('select', { 'aria-label': T('Police', 'Font') }, h('option', {}, T('Système', 'System')), h('option', {}, 'Georgia'), h('option', {}, 'Helvetica')), h('select', { 'aria-label': T('Taille', 'Size') }, h('option', {}, '14'), h('option', {}, '12'), h('option', {}, '16')),
        fmt('bold', T('Gras', 'Bold'), h('b', {}, 'B')), fmt('italic', T('Italique', 'Italic'), h('i', {}, 'I')), fmt('underline', T('Souligné', 'Underline'), h('u', {}, 'U')), fmt('strikeThrough', T('Barré', 'Strikethrough'), h('s', {}, 'S')), fmt('insertUnorderedList', T('Liste à puces', 'Bulleted list'), I('list')), h('button', { class: 'mls-btn sm auto', onclick: () => { ed.innerText = ed.innerText.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim(); say(T('Mise en page automatique appliquée', 'Auto layout applied')); } }, I('spark', 13), T('Mise en page auto', 'Auto layout'))),
      h('div', { class: 'mls-body' + (c.tab === 'split' ? ' split' : '') }, c.tab !== 'prev' ? ed : null, prev, c.quote && c.tab !== 'prev' ? h('div', { class: 'mls-quote' }, h('div', {}, h('b', {}, c.quote.fwd ? T('Message transféré de ', 'Forwarded message from ') + c.quote.who : T(`Le ${longDate(c.quote.d)}, ${c.quote.who} a écrit :`, `On ${longDate(c.quote.d)}, ${c.quote.who} wrote:`)), h('button', { class: 'mls-ico', 'aria-label': T('Retirer la citation', 'Remove quote'), onclick: () => { c.quote = null; drawCompose(); } }, I('x', 12))), h('p', {}, c.quote.text.split('\n').slice(0, 4).join(' ').slice(0, 220) + '…')) : null),
      c.atts.length ? h('div', { class: 'mls-catts' }, ...c.atts.map((a, i) => h('span', { class: 'chip' }, I('clip', 12), a, h('button', { 'aria-label': T('Retirer ', 'Remove ') + a, onclick: () => { c.atts.splice(i, 1); drawCompose(); } }, '×')))) : null,
      h('footer', {}, h('button', { class: 'mls-btn', onclick: () => { c.atts.push(['Document.pdf', 'Photo.jpg', 'Notes.txt'][c.atts.length % 3]); drawCompose(); } }, I('clip', 14), T('Joindre…', 'Attach…')),
        h('button', { class: 'mls-btn', onclick: e => menu(e.currentTarget, [[T('Aucune', 'None'), () => { c.sig = 0; drawCompose(); }], ...st.sigList.map(s => [s.name, () => { c.sig = s.id; drawCompose(); }])]) }, I('sig', 14), sg ? sg.name : T('Aucune', 'None'), I('down', 11)),
        h('button', { class: 'mls-ico bd', 'aria-label': T('Supprimer le brouillon', 'Discard draft'), onclick: () => { st.compose = null; drawCompose(); say(T('Brouillon supprimé', 'Draft discarded')); } }, I('trash')), h('span', { class: 'sp' }),
        h('button', { class: 'mls-btn', title: T('Ranger dans le dossier Brouillons du compte (⌘S)', 'Save in the account Drafts folder (⌘S)'), onclick: () => closeCompose(true) }, T('Brouillon', 'Draft')),
        h('div', { class: 'mls-split' }, h('button', { class: 'mls-btn pri', onclick: () => sendMsg() }, I('send', 14), T('Envoyer', 'Send')), h('button', { class: 'mls-btn pri dd', 'aria-label': T('Envoyer plus tard', 'Send later'), onclick: e => menu(e.currentTarget, [[T('Ce soir', 'Tonight') + ' · 18:00', () => sendMsg({ at: 1, label: T('ce soir, 18 h', 'tonight, 6 pm') })], [T('Demain matin', 'Tomorrow morning') + ' · 08:00', () => sendMsg({ at: 1, label: T('demain, 8 h', 'tomorrow, 8 am') })], [T('Lundi', 'Monday') + ' · 08:00', () => sendMsg({ at: 1, label: T('lundi, 8 h', 'Monday, 8 am') })], [T('Choisir la date…', 'Pick a date…'), () => sendMsg({ at: 1, label: T('à la date choisie', 'on the chosen date') })]]) }, I('down', 12)))));
    layer.append(pane); pane.animate && !reduced() && pane.animate([{ transform: 'translateX(40px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 300, easing: 'cubic-bezier(.32,.72,0,1)' });
    (c.to.length ? root.querySelector('.mls-ed') : toIn)?.focus();
  };
  const closeCompose = save => {
    const c = st.compose; if (!c) return; const ed = root.querySelector('.mls-ed'), text = ed ? ed.innerText.trim() : c.body;
    if (text || c.subj || c.to.length) { st.msgs.push({ id: ++UID, f: 'drafts', from: 'Alex Demo', e: 'demo@exemple.fr', to: c.to.join(', '), s: c.subj || T('Sans objet', 'No subject'), b: text, d: Date.now(), unread: false }); say(save ? T('Rangé dans Brouillons', 'Saved in Drafts') : T('Brouillon enregistré sur ce Mac', 'Draft saved on this Mac')); }
    st.compose = null; draw(); drawCompose();
  };

  /* ——— boîte d'envoi ——— */
  const outRows = () => st.outbox.map(o => {
    const left = Math.max(0, Math.ceil((o.at - Date.now()) / 1000));
    return h('div', { class: 'mls-out' }, h('div', {}, h('b', {}, '« ' + o.subj + ' »'), h('small', {}, T('À ', 'To ') + o.to), h('span', {}, o.later ? T('Partira ', 'Will leave ') + o.later + T(' si MAiLS est ouverte', ' if MAiLS is open') : T(`Envoi dans ${left} s`, `Sending in ${left} s`))),
      h('div', { class: 'row' }, h('button', { class: 'mls-btn sm', onclick: () => { clearTimeout(o.t); deliver(o); } }, T('Envoyer maintenant', 'Send now')), h('button', { class: 'mls-btn sm dg', onclick: () => { clearTimeout(o.t); st.outbox.splice(st.outbox.indexOf(o), 1); st.msgs.push({ id: ++UID, f: 'drafts', from: 'Alex Demo', e: 'demo@exemple.fr', to: o.to, s: o.subj, b: o.body, d: Date.now(), unread: false }); draw(); say(T('Envoi annulé : le message est dans Brouillons', 'Send cancelled: the message is in Drafts')); } }, T('Annuler l’envoi', 'Cancel send'))));
  });

  /* ——— palette ⌘K ——— */
  const palette = () => {
    let q = '', ix = 0;
    const items = () => {
      const all = [[T('Écrire', 'Compose'), 'C', () => writeMsg()], [T('Pièces jointes', 'Attachments'), '', () => goBox('att')], [T('Boîte d’envoi', 'Outbox'), '', () => goBox('outbox')], [T('Signatures…', 'Signatures…'), '⇧⌘G', () => { st.sigs = true; draw(); }], [T('Actualiser', 'Refresh'), '⇧⌘N', syncNow], [T('Réglages', 'Settings'), '⌘,', openSettings],
        ...BOXES.slice(0, 6).map(b => [T('Aller à ', 'Go to ') + T(b[1], b[2]), '', () => goBox(b[0])]), ...[...new Set(st.msgs.filter(m => m.f === 'inbox').map(m => m.from))].slice(0, 6).map(n => [T('Écrire à ', 'Write to ') + n, '', () => { writeMsg(); st.compose.to = [st.msgs.find(m => m.from === n).e]; drawCompose(); }])];
      return all.filter(x => x[0].toLowerCase().includes(q.toLowerCase())).slice(0, 9);
    };
    const draw2 = () => { const it = items(); ix = Math.min(ix, it.length - 1); body_.replaceChildren(...(it.length ? it.map((x, i) => h('button', { class: i === ix ? 'on' : '', onclick: () => { closeLayer(); x[2](); } }, x[0], h('em', {}, x[1]))) : [h('p', { class: 'mls-none' }, T('Aucun résultat', 'No results'))])); };
    const body_ = h('div', { class: 'mls-pal-b' }), inp = h('input', { placeholder: T('Action, dossier ou correspondant…', 'Action, folder or correspondent…'), 'aria-label': T('Palette de commandes', 'Command palette'), oninput: e => { q = e.target.value; ix = 0; draw2(); }, onkeydown: e => { const it = items(); if (e.key === 'ArrowDown') { ix = (ix + 1) % it.length; draw2(); e.preventDefault(); } else if (e.key === 'ArrowUp') { ix = (ix + it.length - 1) % it.length; draw2(); e.preventDefault(); } else if (e.key === 'Enter' && it[ix]) { closeLayer(); it[ix][2](); } else if (e.key === 'Escape') closeLayer(); } });
    layer.replaceChildren(h('div', { class: 'mls-scrim top', onclick: e => { if (e.target === e.currentTarget) closeLayer(); } }, h('div', { class: 'mls-pal' }, inp, body_))); draw2(); inp.focus();
  };

  /* ——— signatures ——— */
  const renderSig = renderSigFn;
  const sigStudio = () => {
    const s = sigName(), set = (k, v) => { s[k] = v; sigStudio(); }, tabs = [['content', T('Contenu', 'Content')], ['classic', 'Classic'], ['design', 'Design']];
    const fld = (k, label) => h('label', { class: 'mls-fld' }, h('span', {}, label), h('input', { value: s[k], oninput: e => { s[k] = e.target.value; pv(); } }));
    const subs = [['identity', T('Identité', 'Identity')], ['photo', 'Photo'], ['networks', T('Réseaux', 'Networks')], ['style', 'Style'], ['banner', T('Bannière', 'Banner')]];
    let form;
    if (s.sub === 'identity') form = h('div', { class: 'mls-form' }, fld('name1', T('Prénom et nom', 'Full name')), fld('job', T('Fonction', 'Job title')), fld('co', T('Société', 'Company')), fld('phone', T('Téléphone fixe', 'Landline')), fld('mob', T('Téléphone portable', 'Mobile')), fld('mail', T('E-mail', 'Email')), fld('web', T('Site web', 'Website')), fld('addr', T('Adresse', 'Address')));
    else if (s.sub === 'photo') form = h('div', { class: 'mls-form' }, h('p', { class: 'mls-hint' }, T('Glissez une photo sur les boutons ou choisissez-la.', 'Drag a photo onto the buttons or choose one.')), h('div', { class: 'mls-btnrow' }, h('button', { class: 'mls-btn', onclick: () => say(T('Choix d’une photo (démonstration)', 'Choosing a photo (demo)')) }, T('Changer de photo…', 'Change photo…')), h('button', { class: 'mls-btn', onclick: () => say(T('Recadrage (démonstration)', 'Cropping (demo)')) }, T('Recadrer…', 'Crop…'))), h('b', { class: 'mls-lab2' }, T('Forme', 'Shape')), h('div', { class: 'mls-shapes' }, ...SHAPES.map(x => h('button', { class: s.shape === x[0] ? 'on' : '', onclick: () => set('shape', x[0]) }, h('i', { class: 'sh ' + x[0] }), T(x[1], x[2])))), h('p', { class: 'mls-hint' }, T('La photo est recadrée à la forme choisie, jamais étirée.', 'The photo is cropped to the chosen shape, never stretched.')));
    else if (s.sub === 'networks') form = h('div', { class: 'mls-form' }, h('b', { class: 'mls-lab2' }, T('Vos réseaux (glisser pour ordonner)', 'Your networks (drag to reorder)')), h('div', { class: 'mls-nets' }, ...(s.nets.length ? s.nets.map(n => h('span', { class: 'chip' }, h('i', {}, NETS.find(x => x[0] === n)[1]), n, h('button', { 'aria-label': T('Retirer ', 'Remove ') + n, onclick: () => set('nets', s.nets.filter(x => x !== n)) }, '×'))) : [h('em', {}, T('Choisissez un réseau ci-dessous.', 'Pick a network below.'))])), h('b', { class: 'mls-lab2' }, T('Ajouter', 'Add')), h('div', { class: 'mls-nets' }, ...NETS.filter(n => !s.nets.includes(n[0])).map(n => h('button', { class: 'mls-btn sm', onclick: () => set('nets', [...s.nets, n[0]]) }, '+ ' + n[0]))), h('p', { class: 'mls-hint' }, T('Dessins vectoriels, convertis en images nettes et joints au message. Un réseau sans adresse n’apparaît pas.', 'Vector drawings turned into sharp images and attached to the message. A network without an address is left out.')));
    else if (s.sub === 'style') form = h('div', { class: 'mls-form' }, h('b', { class: 'mls-lab2' }, T('Couleur', 'Colour')), h('div', { class: 'mls-cols' }, ...['#0a84ff', '#30b0c7', '#34c759', '#ff9f0a', '#ff453a', '#bf5af2', '#3a3a40'].map(c => h('button', { class: s.color === c ? 'on' : '', style: { background: c }, 'aria-label': c, onclick: () => set('color', c) }))), h('b', { class: 'mls-lab2' }, T('Police', 'Font')), seg([['sans', T('Sans empattements', 'Sans serif')], ['serif', T('Avec empattements', 'Serif')]], s.serif ? 'serif' : 'sans', k => set('serif', k === 'serif')), h('b', { class: 'mls-lab2' }, T('Disposition', 'Layout')), h('div', { class: 'mls-line' }, h('span', {}, T(SIGTXT[s.lay][0], SIGTXT[s.lay][1])), h('button', { class: 'mls-btn sm', onclick: () => { s.tab = 'classic'; st.sigTab = 'classic'; sigStudio(); } }, T('Changer de modèle', 'Change template'))));
    else form = h('div', { class: 'mls-form' }, h('div', { class: 'mls-line' }, h('span', {}, T('Afficher une bannière', 'Show a banner')), sw(s.banner, v => { s.banner = v; pv(); })), fld('bT', T('Titre', 'Title')), fld('bS', T('Sous-titre', 'Subtitle')), fld('bB', T('Texte du bouton', 'Button text')), h('p', { class: 'mls-hint' }, T('La bannière apparaît dans les modèles Vitrine, Campagne et Bandeau rendez-vous.', 'The banner appears in the Showcase, Campaign and Booking banner templates.')));
    const pvEl = h('div', { class: 'mls-pv' });
    const pv = () => { pvEl.replaceChildren(h('div', { class: 'mls-pvh' }, h('b', {}, T('Aperçu chez le destinataire', 'What the recipient sees')), h('small', {}, T('Images jointes, aucun lien distant', 'Images attached, nothing loaded remotely')), h('span', { class: 'sp' }), h('button', { class: 'mls-btn sm', onclick: exportSheet }, T('Exporter…', 'Export…'))), h('div', { class: 'mls-paper pv' }, h('p', { html: T('Bonjour,<br>Voici le document demandé.<br>Bien à vous,', 'Hello,<br>Here is the document you asked for.<br>Best regards,') }), renderSigFn(s, T)), h('p', { class: 'mls-hint' }, T('Aperçu chez le destinataire · cliquez un élément pour le modifier', 'Recipient preview · click an element to change it'))); };
    const content = st.sigTab === 'content' ? h('div', { class: 'mls-sgrid' }, h('div', { class: 'mls-sform' }, h('div', { class: 'mls-subs' }, ...subs.map(x => h('button', { class: s.sub === x[0] ? 'on' : '', onclick: () => set('sub', x[0]) }, x[1]))), form), pvEl) :
      h('div', { class: 'mls-tpl' }, ...(st.sigTab === 'classic' ? SIGLAY : SIGDES).map(([k]) => h('button', { class: 'mls-tp' + (s.lay === k ? ' on' : ''), onclick: () => { s.lay = k; say(T('Modèle appliqué : ', 'Template applied: ') + T(SIGTXT[k][0], SIGTXT[k][1])); sigStudio(); } }, h('div', { class: 'th' }, renderSigFn({ ...s, lay: k, banner: false }, T, true)), h('b', {}, T(SIGTXT[k][0], SIGTXT[k][1])), h('small', {}, T(SIGTXT[k][2], SIGTXT[k][3])))));
    const left = h('div', { class: 'mls-sl' }, h('div', { class: 'mls-sh', 'data-drag': '' }, wm.lights(w), h('b', {}, T('Signatures', 'Signatures'))), h('div', { class: 'mls-slist' }, ...(st.sigList.length ? st.sigList.map((x, i) => h('button', { class: i === st.sigIx ? 'on' : '', onclick: () => { st.sigIx = i; sigStudio(); } }, h('span', {}, x.name), x.def ? h('em', {}, T('par défaut', 'default')) : null)) : [h('p', { class: 'mls-none' }, T('Aucune signature pour l’instant.', 'No signature yet.'))])),
      s ? h('div', { class: 'mls-sact' }, h('button', { class: 'mls-btn sm', onclick: () => { s.name = s.name + ' ' + T('(copie)', '(copy)'); sigStudio(); } }, T('Renommer', 'Rename')), h('button', { class: 'mls-btn sm', onclick: () => { st.sigList.push({ ...s, id: ++UID, def: false, name: s.name + ' 2' }); st.sigIx = st.sigList.length - 1; sigStudio(); } }, T('Dupliquer', 'Duplicate')), h('button', { class: 'mls-btn sm', onclick: () => { st.sigList.forEach(x => x.def = false); s.def = true; sigStudio(); } }, T('Par défaut', 'Default')), h('button', { class: 'mls-btn sm dg', onclick: () => { if (st.sigList.length > 1) { st.sigList.splice(st.sigIx, 1); st.sigIx = 0; st.sigList[0].def = true; sigStudio(); } else say(T('Gardez au moins une signature dans la démonstration.', 'Keep at least one signature in the demo.')); } }, T('Supprimer', 'Delete'))) : null,
      h('div', { class: 'mls-sf' }, h('button', { class: 'mls-btn', onclick: () => { st.sigList.push({ ...st.sigList[0], id: ++UID, def: false, name: T('Signature ', 'Signature ') + (st.sigList.length + 1) }); st.sigIx = st.sigList.length - 1; sigStudio(); } }, I('plus', 14), T('Nouvelle signature', 'New signature'))));
    const right = h('div', { class: 'mls-sr' }, h('div', { class: 'mls-stb', 'data-drag': '' }, h('div', { class: 'mls-seg' }, ...tabs.map(x => h('button', { class: st.sigTab === x[0] ? 'on' : '', onclick: () => { st.sigTab = x[0]; sigStudio(); } }, x[1]))), h('span', { class: 'sp' }), h('button', { class: 'mls-ico bd', 'aria-label': T('Apprendre d’un exemple…', 'Learn from an example…'), title: T('Apprendre d’un exemple…', 'Learn from an example…'), onclick: learn }, I('spark')), h('button', { class: 'mls-btn', onclick: () => say(T('Signature reprise depuis vos messages envoyés (démonstration)', 'Signature read from your sent messages (demo)')) }, I('pdf', 14), T('Reprendre…', 'Import…')), h('button', { class: 'mls-btn pri', onclick: () => { st.sigs = false; draw(); } }, T('Terminer', 'Done'), h('kbd', {}, 'esc'))), h('div', { class: 'mls-sbody' }, content));
    let el = root.querySelector('.mls-sig'); if (!el) { el = h('div', { class: 'mls-sig' }); root.append(el); if (!reduced()) el.animate([{ transform: 'translateX(100%)' }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.32,.72,0,1)' }); }
    el.replaceChildren(left, right); pv();
  };
  const learn = () => sheet(h('h4', {}, T('Apprendre d’un exemple', 'Learn from an example')), h('p', {}, T('MAiLS étudie la mise en page d’une signature que vous lui donnez et en fait un modèle à vos informations. L’analyse se fait sur ce Mac.', 'MAiLS studies the layout of a signature you give it and turns it into a template with your details. The analysis runs on this Mac.')), h('div', { class: 'mls-srcs' }, ...[['Image ou capture', 'Image or screenshot'], ['Code collé', 'Pasted code'], ['Fichier HTML ou .eml', 'HTML or .eml file'], ['Adresse d’une page web', 'Web page address'], ['Message reçu', 'Received message']].map(x => h('button', { class: 'mls-btn', onclick: () => { closeLayer(); say(T('Modèle appris : « Modèle appris 1 » (démonstration)', 'Template learned: “Learned template 1” (demo)')); } }, T(x[0], x[1])))), h('p', { class: 'mls-hint' }, T('Seuls la disposition, les couleurs, les polices et le style des icônes sont repris. Les textes, la photo et le logo de l’exemple ne sont jamais réutilisés.', 'Only the layout, colours, fonts and icon style are kept. The example’s text, photo and logo are never reused.')), h('div', { class: 'row' }, h('button', { class: 'mls-btn', onclick: closeLayer }, T('Fermer', 'Close'))));
  const exportSheet = () => sheet(h('h4', {}, T('Exporter « ', 'Export “') + sigName().name + T(' »', '”')), h('p', {}, T('Choisissez le logiciel de messagerie où installer cette signature.', 'Choose the mail app where you want to install this signature.')),
    h('div', { class: 'mls-exp' }, ...[['Apple Mail', T('Les animations restent des images GIF dans Mail.', 'Animations stay GIF images in Mail.')], ['Gmail', T('Gmail limite une signature à 10 000 caractères.', 'Gmail limits a signature to 10,000 characters.')], ['Outlook', T('Outlook peut changer certains espacements.', 'Outlook may change some spacing.')], ['Thunderbird', T('Les images sont incorporées dans le fichier.', 'Images are embedded in the file.')], [T('iPhone et iPad', 'iPhone and iPad'), T('iOS simplifie la mise en forme. Un brouillon s’ouvre dans MAiLS.', 'iOS simplifies formatting. A draft opens in MAiLS.')], [T('Fichiers', 'Files'), T('HTML autonome, image PNG, texte brut, ou tout dans un dossier.', 'Self-contained HTML, PNG image, plain text, or everything in a folder.')]].map(x => h('button', { onclick: () => { closeLayer(); say(T('Signature copiée pour ', 'Signature copied for ') + x[0] + ' (' + T('démonstration', 'demo') + ')'); } }, h('b', {}, x[0]), h('small', {}, x[1])))),
    h('p', { class: 'mls-hint' }, T('Rien n’est envoyé sur Internet et MAiLS ne touche pas aux réglages des autres logiciels.', 'Nothing is sent over the Internet and MAiLS leaves the other apps’ settings alone.')), h('div', { class: 'row' }, h('button', { class: 'mls-btn', onclick: closeLayer }, T('Fermer', 'Close'))));

  /* ——— réglages ——— */
  const openSettings = () => {
    const sw_ = wm.open({ id: 'app:MAiLS:set', appId: app.id, title: T('Réglages', 'Settings'), w: 760, h: 520, minw: 640, minh: 420, bare: true, cls: 'tkwin mls-win mls-set' + (st.theme === 'sand' ? ' sand' : ''), build: ww => {
      const r = h('div', { class: 'tk mls mls-setroot' + (st.theme === 'sand' ? ' sand' : '') });
      const tabs = [[T('Lecture', 'Reading'), [['general', T('Général', 'General')], ['modes', T('Modes', 'Modes')]]], [T('Écriture', 'Writing'), [['sending', T('Envoi', 'Sending')]]], [T('Tri et sécurité', 'Sorting and safety'), [['filtering', T('Filtrage', 'Filtering')], ['blocked', T('Expéditeurs bloqués', 'Blocked senders')], ['sorting', T('Classement', 'Filing')]]], [T('Système', 'System'), [['accounts', T('Comptes', 'Accounts')], ['agent', 'Agent'], ['notify', 'Notifications']]]];
      const row = (label, detail, ctl) => h('div', { class: 'mls-srow' }, h('div', {}, h('b', {}, label), detail ? h('small', {}, detail) : null), ctl);
      const grp = (t, ...k) => h('div', { class: 'mls-sgp' }, h('h5', {}, t), ...k);
      const pageOf = () => {
        switch (st.tab) {
          case 'general': return [grp(T('Apparence', 'Appearance'), row(T('Thème', 'Theme'), '', seg([['dark', T('Sombre', 'Dark')], ['sand', T('Clair', 'Light')]], st.theme, k => { setTheme(k); r.classList.toggle('sand', k === 'sand'); ww.el.classList.toggle('sand', k === 'sand'); page(); }))), grp(T('Lecture', 'Reading'), row(T('Regrouper en conversations', 'Group in conversations'), T('Selon les en-têtes de réponse, jamais l’objet.', 'Based on reply headers, never the subject.'), sw(st.group, v => { st.group = v; draw(); })), row(T('Taille des icônes', 'Icon size'), '', seg([['s', T('Petites', 'Small')], ['m', T('Normales', 'Normal')], ['l', T('Grandes', 'Large')]], 'm', () => say(T('Taille des icônes (démonstration)', 'Icon size (demo)')))))];
          case 'filtering': return [grp(T('Hameçonnage', 'Phishing'), row(T('Signaler les messages suspects', 'Flag suspicious messages'), T('Bandeau d’avertissement avec les raisons', 'Warning banner with the reasons'), sw(st.detect, v => { st.detect = v; draw(); })), row(T('Désactiver leurs liens', 'Disable their links'), T('Jusqu’à ce que vous déclariez le message légitime', 'Until you declare the message legitimate'), sw(st.linksOff, v => { st.linksOff = v; draw(); })), row(T('Ranger les cas certains', 'File certain cases'), '', seg([['flag', T('Signaler seulement', 'Flag only')], ['junk', T('Indésirables', 'Junk')]], 'flag', () => { }))),
            grp(T('Publicités', 'Advertising'), row(T('Repérer les publicités et lettres d’information', 'Spot ads and newsletters'), T('Vue « Publicités » et étiquette dans la liste', '“Advertising” view and a label in the list'), sw(true, () => { })), row(T('Les sortir de la boîte de réception', 'Take them out of the Inbox'), T('Les nouveaux messages sont déplacés, jamais supprimés', 'New messages are moved, never deleted'), sw(st.adsOut, v => { st.adsOut = v; }))),
            h('p', { class: 'mls-hint' }, T('L’analyse se fait sur ce Mac, sans envoyer vos messages à un service extérieur. Aucun filtre n’attrape tout : un message non signalé n’est pas forcément sûr.', 'The analysis runs on this Mac, without sending your messages to an outside service. No filter catches everything: a message with no warning is not necessarily safe.'))];
          case 'blocked': return [grp(T('Expéditeurs bloqués', 'Blocked senders'), h('div', { class: 'mls-btnrow' }, h('button', { class: 'mls-btn', onclick: () => { st.blocked.push({ a: 'offres@promos-flash.example', dom: false }, { a: 'alertes@jeux-gratuits.example', dom: false }); say(T('2 adresses importées d’Apple Mail (démonstration)', '2 addresses imported from Apple Mail (demo)')); page(); } }, T('Importer d’Apple Mail…', 'Import from Apple Mail…'))), ...(st.blocked.length ? st.blocked.map((b, i) => row(b.a, b.dom ? T('tout le domaine', 'whole domain') : '', h('button', { class: 'mls-btn sm', onclick: () => { st.blocked.splice(i, 1); page(); } }, T('Débloquer', 'Unblock')))) : [h('p', { class: 'mls-hint' }, T('Aucun expéditeur bloqué', 'No blocked senders'))]))];
          case 'sending': return [grp(T('Annulation', 'Undo send'), row(T('Délai pour annuler un envoi', 'Time to undo a send'), T('Le message reste sur ce Mac pendant ce temps.', 'The message stays on this Mac during that time.'), seg([[0, T('Aucun', 'None')], [10, '10 s'], [20, '20 s'], [30, '30 s']].map(([k, l]) => [String(k), l]), String(st.delay), k => { st.delay = +k; page(); })), row(T('Avertir si une pièce jointe semble oubliée', 'Warn if an attachment seems to be missing'), T('Quand le texte l’annonce et qu’il n’y en a pas.', 'When the text mentions one and there is none.'), sw(true, () => { })))];
          case 'accounts': return [grp(T('Comptes', 'Accounts'), row('demo@exemple.fr', T('iCloud · IMAP, connexion chiffrée', 'iCloud · IMAP, encrypted connection'), h('span', { class: 'mls-pill ok' }, T('À jour', 'Up to date'))), h('div', { class: 'mls-btnrow' }, h('button', { class: 'mls-btn', onclick: () => say(T('Ajout de compte : démonstration, aucun serveur réel.', 'Adding an account: demo, no real server.')) }, T('Ajouter un compte…', 'Add an account…')))), h('p', { class: 'mls-hint' }, T('Le mot de passe reste dans le Trousseau macOS ; la connexion est toujours chiffrée.', 'The password stays in the macOS Keychain; the connection is always encrypted.'))];
          case 'agent': return [grp('Agent (MCP)', row(T('Autoriser un agent IA à se connecter', 'Let an AI agent connect'), T('Désactivé par défaut. Écoute sur ce Mac seulement, avec une clé gardée dans le Trousseau.', 'Off by default. Listens on this Mac only, with a key kept in the Keychain.'), sw(false, v => say(v ? T('Serveur d’agent allumé (démonstration)', 'Agent server on (demo)') : T('Serveur d’agent éteint', 'Agent server off')))), row(T('Autoriser le classement', 'Allow filing'), T('Marquer, archiver et déplacer, avec confirmation avant chaque action.', 'Mark, archive and move, with a confirmation before each action.'), sw(false, () => { })))];
          case 'notify': return [grp('Notifications', row(T('Notifier les nouveaux messages', 'Notify about new messages'), T('Les indésirables, publicités et expéditeurs bloqués ne notifient jamais.', 'Junk, ads and blocked senders never notify.'), sw(false, () => { })))];
          case 'sorting': return [grp(T('Classement intelligent', 'Smart filing'), row(T('Apprendre de mon classement', 'Learn from my filing'), T('Sur ce Mac seulement. MAiLS propose, il ne déplace jamais seul.', 'On this Mac only. MAiLS suggests, it never moves anything on its own.'), sw(true, () => { })))];
          default: return [grp(T('Trois modes', 'Three modes'), row('Flux', T('Un message non lu à la fois : archiver, reporter, répondre, passer.', 'One unread message at a time: archive, snooze, reply, skip.'), sw(false, () => say(T('Mode Flux (⌘1) : non inclus dans la démonstration', 'Flow mode (⌘1): not in the demo')))), row(T('Personnes', 'People'), T('Tout ce qui s’est dit avec un correspondant.', 'Everything exchanged with one correspondent.'), sw(false, () => { })), row('Board', T('Conversations en colonnes : À répondre, À lire, En attente, Fait.', 'Conversations in columns: To reply, To read, Waiting, Done.'), sw(false, () => { })))];
        }
      };
      const pg = h('div', { class: 'mls-spage' });
      const page = () => { pg.replaceChildren(h('h3', {}, (tabs.flatMap(g => g[1]).find(t => t[0] === st.tab) || [0, ''])[1]), ...pageOf()); nav(); };
      const sn = h('nav', { class: 'mls-snav' });
      const nav = () => sn.replaceChildren(h('div', { class: 'mls-sh', 'data-drag': '' }, wm.lights(ww), h('b', {}, T('Réglages', 'Settings'))), ...tabs.flatMap(g => [h('h6', {}, g[0]), ...g[1].map(t => h('button', { class: st.tab === t[0] ? 'on' : '', onclick: () => { st.tab = t[0]; page(); } }, t[1]))]));
      page(); r.append(sn, pg); return r;
    } });
    return sw_;
  };

  /* ——— clavier ——— */
  root.addEventListener('keydown', e => {
    const t = e.target, typing = t.matches('input,textarea,select,[contenteditable]'), mod = e.metaKey || e.ctrlKey;
    if (mod) e.stopPropagation();
    if (mod && e.key.toLowerCase() === 'k') { e.preventDefault(); return palette(); }
    if (mod && e.key.toLowerCase() === 'f' && !e.shiftKey) { e.preventDefault(); return tbar.querySelector('.mls-search input')?.focus(); }
    if (mod && e.key.toLowerCase() === 'n') { e.preventDefault(); return writeMsg(); }
    if (mod && e.key === ',') { e.preventDefault(); return openSettings(); }
    if (mod && e.shiftKey && e.key.toLowerCase() === 'g') { e.preventDefault(); st.sigs = true; return draw(); }
    if (e.key === 'Escape') { if (layer.firstChild) { e.preventDefault(); return layer.querySelector('.mls-compose') && !layer.querySelector('.mls-scrim') ? closeCompose() : (layer.querySelector('.mls-scrim') ? closeLayer() : closeCompose()); } if (st.sigs) { st.sigs = false; return draw(); } if (st.q) { st.q = ''; return draw(); } }
    if (typing || mod) return;
    const k = e.key.toLowerCase(), rs = rows(), i = rs.findIndex(r => r.all.some(x => x.id === st.sel));
    if (k === 'j' || e.key === 'ArrowDown') { e.preventDefault(); if (rs[i + 1] || (i < 0 && rs[0])) select((rs[i + 1] || rs[0]).m.id); } else if (k === 'k' || e.key === 'ArrowUp') { e.preventDefault(); if (rs[i - 1]) select(rs[i - 1].m.id); }
    else if (k === 'e') act('archive'); else if (k === '#' || e.key === 'Backspace' || e.key === 'Delete') { e.preventDefault(); act('trash'); } else if (k === 'z') undo(); else if (k === 'c') writeMsg(); else if (k === 'r') writeMsg('reply'); else if (k === 'f') writeMsg('fwd'); else if (k === 'm') act('unread');
    else if (k === 'h') { const b = read.querySelector('[aria-label="' + T('Reporter', 'Snooze') + '"]'); if (b && cur()) snoozeMenu(b); } else if (k === 'u' && cur()?.unsub) read.querySelector('.mls-banner .pri')?.click();
  });

  /* ——— dessin général ——— */
  function draw() {
    root.classList.toggle('nosb', !st.sidebar);
    side.hidden = !st.sidebar;
    drawSide(); drawTb();
    if (st.box === 'outbox') { list.replaceChildren(...(st.outbox.length ? outRows() : [h('div', { class: 'mls-empty' }, T('Rien en attente', 'Nothing waiting'))])); read.replaceChildren(h('div', { class: 'mls-sel' }, T('Les messages partent après le délai d’annulation.', 'Messages leave after the undo delay.'))); }
    else { drawList(); drawRead(); }
    const sg = root.querySelector('.mls-sig'); if (st.sigs) { if (!sg) sigStudio(); } else if (sg) { if (!reduced()) { sg.animate([{ transform: 'none' }, { transform: 'translateX(100%)' }], { duration: 320, easing: 'cubic-bezier(.32,.72,0,1)' }).onfinish = () => sg.remove(); } else sg.remove(); }
    if (st.compose && !layer.querySelector('.mls-compose')) drawCompose();
  }
  onCore('lang', () => { if (alive()) { draw(); if (st.sigs) sigStudio(); } });
  draw(); setTimeout(() => root.focus(), 50);
  return root;
}

/* ——— signature affichée (aperçu et vignettes) ——— */
function renderSigFn(s, T, mini) {
  const v = VARIANT[s.lay] || 'colonnes', col = s.color, ser = s.serif ? 'mls-sg ser ' : 'mls-sg ';
  const av = h('span', { class: 'sgav ' + s.shape, style: { background: col } }, ini(s.name1)), nets = s.nets.length ? h('span', { class: 'sgn' }, ...s.nets.map(n => h('i', { style: { background: col } }, (NETS.find(x => x[0] === n) || ['', ''])[1]))) : null;
  const lines = () => [h('b', { class: 'sgname' }, s.name1), h('span', { class: 'sgjob' }, [s.job, s.co].filter(Boolean).join(' · ')), h('span', {}, [s.phone, s.mob].filter(Boolean).join('  ·  ')), h('span', { class: 'sgl', style: { color: col } }, s.mail + ' · ' + s.web), s.addr ? h('span', { class: 'sgsm' }, s.addr) : null, nets];
  const banner = s.banner && ['vitrine'].includes(v) ? h('div', { class: 'sgbn', style: { background: col } }, h('b', {}, s.bT), h('span', {}, s.bS), h('em', {}, s.bB)) : null;
  const wrap = (cls, ...k) => h('div', { class: ser + cls + (mini ? ' mini' : ''), style: { '--sc': col } }, ...k);
  if (v === 'compact') return wrap('compact', h('b', {}, s.name1), h('span', {}, ' · ' + s.job + ' · ' + s.phone));
  if (v === 'aplat') return wrap('aplat', av, h('div', { class: 'tx' }, ...lines()));
  if (v === 'pied') return wrap('pied', h('div', { class: 'tx' }, h('b', { class: 'sgname' }, s.name1), h('span', { class: 'sgjob' }, [s.job, s.co].filter(Boolean).join(' · '))), h('div', { class: 'bar' }, s.phone + '  ·  ' + s.mail + '  ·  ' + s.web));
  if (v === 'carte') return wrap('carte', h('div', { class: 'hd' }, av, h('div', {}, h('b', { class: 'sgname' }, s.name1), h('span', { class: 'sgjob' }, s.job))), h('div', { class: 'tx' }, ...lines().slice(2)));
  if (v === 'nuit') return wrap('nuit', av, h('div', { class: 'tx' }, ...lines()));
  if (v === 'script') return wrap('script', h('b', { class: 'sgname fl' }, s.name1), h('div', { class: 'tx' }, ...lines().slice(1)));
  if (v === 'filets') return wrap('filets', h('hr'), h('div', { class: 'tx' }, ...lines()), h('hr'));
  if (v === 'vitrine') return wrap('vitrine', h('div', { class: 'row' }, av, h('div', { class: 'tx' }, ...lines())), banner);
  return wrap('colonnes', h('div', { class: 'lg' }, av), h('div', { class: 'tx' }, ...lines()));
}
