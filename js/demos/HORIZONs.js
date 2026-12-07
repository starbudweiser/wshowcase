/* HORIZONs : réplique interactive de l'appli (Socle, sombre ou clair sable), recherche de logement en location. Version 1.3.6.
   Bandeau de titre avec les actions de chaque page. Écrans : Annonces (retenues / à vérifier / écartées, raison du verdict,
   étage réel et ascenseur), Portails (alertes, portails par commune, agences du secteur, recherches surveillées, navigateur
   intégré avec « Importer cette page »), Sites non lus, Suivi (étapes, relances, notes), Critères (tolérance, thèmes,
   souhaits prioritaires, trajets, critères personnels), Dossier (pièces par personne, PDF filigrané, demande d'un bailleur),
   Réglages en deux colonnes (apparence, icône Dock / barre de menus, client mail Apple Mail ou MAiLS, services en ligne).
   L'icône de la barre de menus (silhouette et nombre de nouvelles annonces) apparaît dans la barre des menus du site.
   Version de démonstration limitée, activation complète payante : signalée discrètement (barre latérale et Réglages).
   Données d'exemple entièrement fictives ; aucun réseau, aucune lecture ni envoi réel. */
import { h, brand, wait, toast, icon, sfx, wm, T, css, stream } from './kit.js';
import { S, emit, on } from '../core.js';

const ID = 'HORIZONs', HC = '#f59e0b', VERSION = '1.3.6';
const LG = () => T('fr-FR', 'en-US');
const bn = () => brand(ID, HC);
const nf = n => (n == null ? '—' : n.toLocaleString(LG()));
const eur = n => nf(n) + ' €';
const day = o => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + o); return d.getTime(); };
const sod = t => new Date(t).setHours(0, 0, 0, 0);
const fday = t => new Date(t).toLocaleDateString(LG(), { day: 'numeric', month: 'short', year: 'numeric' });
const fshort = t => new Date(t).toLocaleDateString(LG(), { day: 'numeric', month: 'short' });
const iso = t => { const d = new Date(t); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const fromIso = s => { const [y, m, d] = s.split('-').map(Number); return y ? new Date(y, m - 1, d, 12).getTime() : null; };
const pl = (n, one, other) => (n === 1 ? one : other).replace('%d', nf(n));
const E = (tag, cls, ...k) => h(tag, cls ? { class: cls } : {}, ...k);
const SV = {
  home: '<path d="M3 11 12 4l9 7M5 10v10h14V10M10 20v-6h4v6"/>', globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
  unread: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18M4 4l16 16"/>',
  list: '<path d="M4 5h16v14H4zM8 9h8M8 13h8"/>', sliders: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10M14 4v6M6 14v6"/>', folder: '<path d="M3 6h6l2 2h10v11H3z"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
  bell: '<path d="M6 17V11a6 6 0 0 1 12 0v6l1.5 2h-15zM10 21h4"/>', check: '<circle cx="12" cy="12" r="9" fill="currentColor" stroke="none"/><path d="m8 12 3 3 5-6" stroke="#14391f" stroke-width="2.4"/>',
  xc: '<circle cx="12" cy="12" r="9" fill="currentColor" stroke="none"/><path d="M9 9l6 6M15 9l-6 6" stroke="#4a1c1c" stroke-width="2.4"/>', q: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.4 2.3c-.6.3-.9.8-.9 1.4M12 16.5h.01"/>',
  user: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c0-3.9 3.1-7 7-7s7 3.1 7 7"/>', users: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.5"/><path d="M17 14.5c2.4 0 4 1.8 4 4.5"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', trash: '<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>', doc: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/>',
  pin: '<path d="M12 21s-6-5.4-6-10a6 6 0 0 1 12 0c0 4.6-6 10-6 10z"/><circle cx="12" cy="11" r="2"/>', euro: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5a4 4 0 1 0 0 7M7.5 11h6M7.5 13h6"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  car: '<path d="M5 16V11l2-5h10l2 5v5M5 16h14M5 16v2M19 16v2M7.5 13.5h.01M16.5 13.5h.01"/>', chat: '<path d="M4 5h16v11H9l-5 4z"/>',
  eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/>',
  star: '<path d="m12 3 2.8 5.8 6.2.9-4.5 4.4 1 6.2L12 17.4 6.5 20.3l1-6.2L3 9.7l6.2-.9z"/>', back: '<path d="M15 5l-7 7 7 7"/>', fwd: '<path d="m9 5 7 7-7 7"/>',
  reload: '<path d="M20 12a8 8 0 1 1-2.3-5.6M20 4v5h-5"/>', warn: '<path d="M12 3 2 20h20zM12 10v4M12 17h.01"/>', ban: '<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/>',
  circle: '<circle cx="12" cy="12" r="8"/>', ok: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>', info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  sparkle: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M12 8l1.5 2.5L16 12l-2.5 1.5L12 16l-1.5-2.5L8 12l2.5-1.5z"/>', down: '<circle cx="12" cy="12" r="9"/><path d="M12 7v9M8 12l4 4 4-4"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="1"/><path d="m3 6 9 7 9-7"/>', plus: '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
};
const ic = (k, s = 16, c = '') => h('span', { class: 'hz-ic ' + c, html: `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SV[k]}</svg>` });
/* silhouette de la barre de menus : le motif de l'icône sans son carré (soleil, maison, porte découpée, horizon) */
const SILHOUETTE = '<svg viewBox="38 36 180 180" aria-hidden="true"><defs><mask id="hzmb-sun"><rect width="256" height="256" fill="#fff"/><path d="M58 138 128 78l70 60v58H58z" fill="#000" stroke="#000" stroke-width="22" stroke-linejoin="round"/></mask><mask id="hzmb-door"><rect width="256" height="256" fill="#fff"/><rect x="110" y="148" width="36" height="42" rx="4" fill="#000"/></mask></defs><circle cx="128" cy="104" r="62" fill="#f59e0b" mask="url(#hzmb-sun)"/><path class="hzh" d="M58 138 128 78l70 60v58H58z" mask="url(#hzmb-door)"/><rect x="38" y="190" width="180" height="20" rx="10" fill="#0ea5e9"/></svg>';

/* ---------- libellés ---------- */
const STAGES = () => [['spotted', T('Repérée', 'Spotted')], ['contacted', T('Contactée', 'Contacted')], ['visitPlanned', T('Visite prévue', 'Visit planned')], ['visited', T('Visitée', 'Visited')], ['dossierSent', T('Dossier envoyé', 'File sent')], ['accepted', T('Acceptée', 'Accepted')], ['refused', T('Refusée', 'Refused')], ['archived', T('Classée', 'Archived')]];
const stName = k => STAGES().find(s => s[0] === k)[1];
const CLOSED = ['accepted', 'refused', 'archived'];
const SRC = { seloger: 'SeLoger', leboncoin: 'LeBonCoin', pap: 'PAP', bienici: 'Bien’ici', agency: 'agencedubaou.example', paru: 'ParuVendu', manual: null };
const srcName = k => SRC[k] || T('Saisie manuelle', 'Added by hand');
const CITIES = ['Vence', 'Cagnes-sur-Mer', 'Saint-Laurent-du-Var', 'Villeneuve-Loubet', 'La Colle-sur-Loup', 'Tourrettes-sur-Loup', 'Nice', 'Antibes'];
const KM = { Vence: 1, 'Tourrettes-sur-Loup': 5, 'La Colle-sur-Loup': 7, 'Cagnes-sur-Mer': 9, 'Villeneuve-Loubet': 11, 'Saint-Laurent-du-Var': 12, Nice: 20, Antibes: 22 };
const OUT = () => ({ none: T('Pas d’extérieur', 'No outdoor space'), under10: T('Extérieur de moins de 10 m²', 'Outdoor space under 10 m²'), from10to20: T('Extérieur de 10 à 20 m²', 'Outdoor space of 10 to 20 m²'), over20: T('Extérieur de plus de 20 m²', 'Outdoor space over 20 m²') });
const IMP = () => [['required', T('Indispensable', 'Must have')], ['desired', T('Souhaité', 'Nice to have')], ['ignored', T('Indifférent', 'Doesn’t matter')]];
const impName = m => IMP().find(i => i[0] === m)[1];
const CNAME = () => ({ zone: T('Communes', 'Towns'), radius: T('Rayon', 'Radius'), rent: T('Loyer', 'Rent'), fees: T('Frais d’agence', 'Agency fees'), surface: T('Surface', 'Surface'), rooms: T('Pièces', 'Rooms'), furnished: T('Ameublement', 'Furnishing'), avail: T('Disponibilité', 'Availability'), outdoor: T('Extérieur', 'Outdoor space'), floor: T('Étage', 'Floor'), parking: T('Stationnement', 'Parking'), cellar: T('Cave', 'Cellar') });
const VERD = () => ({ retained: [T('Retenue', 'Retained'), 'ok'], toCheck: [T('À vérifier', 'To check'), 'wn'], rejected: [T('Écartée', 'Rejected'), 'dg'] });
const floorTxt = f => f === 0 ? T('Rez-de-chaussée', 'Ground floor') : f === 1 ? T('1er étage', '1st floor') : T(`${f}e étage`, `Floor ${f}`);
/* réponse « lue par Jev » à une question personnelle, stable pour une annonce donnée */
const jevSays = (l, q) => { let s = 0; for (const c of q + l.id) s = (s * 31 + c.charCodeAt(0)) % 997; return s % 5 === 0 ? 'unknown' : s % 3 === 0 ? 'failed' : 'met'; };

/* ---------- données fictives ---------- */
function makeData() {
  let n = 0;
  const L = (src, ti, rent, ch, s, r, city, o = {}) => ({ id: ++n, src, ti, rent, ch, s, r, city, furn: false, fees: false, out: null, fl: null, elev: null, park: null, cel: null, trip: null, now: true, age: 3, seen: true, hidden: false,
    desc: T('Logement non meublé, sans frais d’agence. Disponible rapidement.', 'Unfurnished, no agency fees. Available soon.'), ...o });
  const ls = [
    L('seloger', T('Villa 4 pièces avec jardin, Vence', '4-room villa with garden, Vence'), 2150, 90, 92, 4, 'Vence', { out: 'over20', fl: 0, park: 1, cel: true, trip: 24, age: 0, desc: T('Villa lumineuse de 92 m² au calme, rez-de-jardin de 35 m², garage, cave. Non meublée. Disponible immédiatement.', 'Bright 92 m² villa in a quiet street, 35 m² garden level, garage, cellar. Unfurnished. Available immediately.') }),
    L('leboncoin', T('T3 avec terrasse, Cagnes-sur-Mer', '3-room flat with terrace, Cagnes-sur-Mer'), 1890, 70, 71, 3, 'Cagnes-sur-Mer', { out: 'from10to20', fl: 1, elev: true, park: 1, cel: true, trip: 26, age: 1, desc: T('Appartement de 71 m², premier étage avec ascenseur, terrasse de 12 m², place de parking et cave.', '71 m² flat on the first floor with a lift, 12 m² terrace, parking space and cellar.') }),
    L('pap', T('T3 proche des écoles, Saint-Laurent-du-Var', '3-room flat near schools, Saint-Laurent-du-Var'), 2250, 120, 68, 3, 'Saint-Laurent-du-Var', { out: 'under10', fl: 3, elev: true, park: 1, cel: null, trip: 19, age: 0, seen: false, desc: T('Appartement de 68 m² au 3e étage avec ascenseur, petit balcon, parking en sous-sol.', '68 m² flat on the 3rd floor with a lift, small balcony, underground parking.') }),
    L('bienici', T('Maison 4 pièces, Villeneuve-Loubet', '4-room house, Villeneuve-Loubet'), 2280, 0, null, 4, 'Villeneuve-Loubet', { age: 2, seen: false, desc: T('Maison 4 pièces dans un lotissement calme. Surface et extérieur non précisés dans l’annonce.', '4-room house in a quiet development. Surface and outdoor space are not stated in the listing.') }),
    L('seloger', T('T4 avec vue, La Colle-sur-Loup', '4-room flat with a view, La Colle-sur-Loup'), 2400, 150, 85, 4, 'La Colle-sur-Loup', { out: 'over20', fl: 1, elev: true, park: 2, cel: true, trip: 31, age: 15, fees: true, desc: T('Appartement 4 pièces de 85 m², terrasse de 20 m², parking, cave. Honoraires à la charge du locataire.', '4-room 85 m² flat, 20 m² terrace, parking, cellar. Agency fees payable by the tenant.') }),
    L('leboncoin', T('T2 centre ancien, Vence', '2-room flat in the old town, Vence'), 1450, 40, 58, 2, 'Vence', { out: 'none', fl: 2, elev: false, park: 0, cel: false, trip: 22, age: 3, desc: T('Charmant deux pièces de 58 m², deuxième étage sans ascenseur.', 'Charming 58 m² two-room flat on the second floor, no lift.') }),
    L('pap', T('T3 résidence neuve, Nice', '3-room flat in a new building, Nice'), 1900, 100, 72, 3, 'Nice', { out: 'under10', fl: 4, elev: true, park: 1, cel: true, trip: 15, age: 5, desc: T('Appartement de 72 m² au 4e étage avec ascenseur, résidence neuve, balcon, parking, cave.', '72 m² flat on the 4th floor with a lift, new building, balcony, parking, cellar.') }),
    L('bienici', T('T3 meublé avec jardin, Tourrettes-sur-Loup', 'Furnished 3-room flat with garden, Tourrettes-sur-Loup'), 2100, 60, 70, 3, 'Tourrettes-sur-Loup', { furn: true, out: 'over20', fl: 0, park: 1, cel: false, trip: 28, age: 4, desc: T('Appartement meublé de 70 m² en rez-de-jardin, jardin de 25 m², parking.', 'Furnished 70 m² garden-level flat, 25 m² garden, parking.') }),
    L('agency', T('T3 lumineux, Vence centre', 'Bright 3-room flat, central Vence'), null, 80, 70, 3, 'Vence', { out: 'under10', fl: 2, elev: false, park: 1, cel: true, trip: 23, age: 4, desc: T('Appartement de 70 m² au 2e étage sans ascenseur, balcon de 6 m², cave. Loyer à demander à l’agence.', '70 m² flat on the 2nd floor, no lift, 6 m² balcony, cellar. Ask the agency for the rent.') }),
    L('pap', T('T3 familial, Cagnes-sur-Mer', '3-room family flat, Cagnes-sur-Mer'), 1950, 90, 66, 3, 'Cagnes-sur-Mer', { fees: true, out: 'from10to20', fl: 1, elev: true, park: 1, cel: false, trip: 27, age: 6, desc: T('Appartement de 66 m² avec loggia de 11 m², parking. Honoraires d’agence à la charge du locataire.', '66 m² flat with an 11 m² loggia, parking. Agency fees payable by the tenant.') }),
    L('manual', T('T3 en rez-de-jardin, Vence', 'Garden-level 3-room flat, Vence'), 1980, 0, 74, 3, 'Vence', { out: 'over20', fl: 0, park: 1, cel: true, trip: 24, age: 0, seen: false, desc: T('T3 en rez-de-jardin à Vence, 74 m². Loyer 1 980 € charges comprises. Jardin privatif de 30 m², cave, 1 place de parking. Non meublé, sans frais d’agence. Disponible immédiatement.', 'Garden-level 3-room flat in Vence, 74 m². Rent €1,980 including charges. 30 m² private garden, cellar, 1 parking space. Unfurnished, no agency fees. Available immediately.') }),
    L('paru', T('T3 avec jardin partagé, Tourrettes-sur-Loup', '3-room flat with shared garden, Tourrettes-sur-Loup'), 2050, 70, 70, 3, 'Tourrettes-sur-Loup', { out: 'from10to20', fl: 1, elev: true, park: 1, cel: true, trip: 29, age: 6 }),
    L('leboncoin', T('Maison de village, La Colle-sur-Loup', 'Village house, La Colle-sur-Loup'), 2200, 0, 78, 4, 'La Colle-sur-Loup', { out: 'under10', fl: 0, park: 1, cel: true, trip: 30, age: 7, now: false }),
    L('pap', T('T3 vue mer, Villeneuve-Loubet', '3-room flat with sea view, Villeneuve-Loubet'), 2180, 90, 72, 3, 'Villeneuve-Loubet', { out: 'from10to20', fl: 5, elev: true, park: 1, cel: false, trip: 25, age: 8 }),
    L('bienici', T('T4 duplex, Vence', '4-room duplex, Vence'), 2290, 110, 88, 4, 'Vence', { out: 'from10to20', fl: 1, elev: false, park: 2, cel: true, trip: 24, age: 9 }),
    L('seloger', T('T3 rénové, Saint-Laurent-du-Var', 'Renovated 3-room flat, Saint-Laurent-du-Var'), 2100, 80, 69, 3, 'Saint-Laurent-du-Var', { out: 'from10to20', fl: 2, elev: true, park: 1, cel: true, trip: 20, age: 10 }),
    L('pap', T('T3 résidence calme, Cagnes-sur-Mer', '3-room flat in a quiet building, Cagnes-sur-Mer'), 1980, 90, 68, 3, 'Cagnes-sur-Mer', { out: 'from10to20', fl: 1, elev: true, park: 1, cel: true, trip: 27, age: 11 }),
    L('agency', T('T4 familial, Vence', '4-room family flat, Vence'), 2250, 100, 90, 4, 'Vence', { out: 'over20', fl: 0, park: 1, cel: true, trip: 25, age: 12 }),
    L('seloger', T('T3 à rafraîchir, Cagnes-sur-Mer', '3-room flat to refresh, Cagnes-sur-Mer'), 2390, 90, 67, 3, 'Cagnes-sur-Mer', { out: 'under10', fl: 2, elev: true, park: 1, cel: true, trip: 26, age: 2, desc: T('Appartement de 67 m² au 2e étage avec ascenseur, balcon, parking et cave. Travaux de peinture à prévoir.', '67 m² flat on the 2nd floor with a lift, balcony, parking and cellar. Needs repainting.') })];
  ls.forEach(l => { l.t = day(-l.age); });
  const A = (lid, stage, fu, notes, ev = []) => ({ lid, stage, fu: fu == null ? null : day(fu), notes, remind: fu != null, hist: [{ t: day(-8), txt: T('Ajoutée au suivi', 'Added to follow-up') }, ...ev] });
  const apps = [
    A(1, 'visitPlanned', 1, T('Visite jeudi à 17 h avec l’agence. Demander le montant du dépôt de garantie.', 'Visit on Thursday at 5 pm with the agency. Ask about the security deposit.'), [{ t: day(-4), txt: T('Contactée : message envoyé', 'Contacted: message sent') }, { t: day(-2), txt: T('Visite prévue jeudi 17 h', 'Visit planned Thursday 5 pm') }]),
    A(2, 'dossierSent', 2, T('Dossier envoyé par e-mail. Relancer sans réponse sous 3 jours.', 'File sent by e-mail. Follow up in 3 days if there is no reply.'), [{ t: day(-6), txt: T('Visitée', 'Visited') }, { t: day(-2), txt: T('Dossier envoyé (PDF)', 'File sent (PDF)') }]),
    A(9, 'contacted', 0, T('Premier message envoyé, en attente de réponse.', 'First message sent, waiting for a reply.'), [{ t: day(-1), txt: T('Contactée : message envoyé', 'Contacted: message sent') }]),
    A(3, 'spotted', null, '', []), A(4, 'visited', 4, T('Visité : jardin plus petit que prévu, à comparer.', 'Visited: smaller garden than expected, to compare.'), [{ t: day(-3), txt: T('Visitée', 'Visited') }]),
    A(10, 'refused', null, T('Frais d’agence trop élevés.', 'Agency fees too high.'), [{ t: day(-5), txt: T('Refusée', 'Refused') }]),
    A(12, 'spotted', null, '', []), A(13, 'spotted', null, '', []), A(14, 'contacted', 1, T('Message envoyé, visite possible samedi.', 'Message sent, visit possible on Saturday.'), []),
    A(15, 'visitPlanned', 3, T('Visite samedi à 10 h, demander les charges réelles.', 'Visit on Saturday at 10 am, ask for the actual charges.'), []),
    A(16, 'visited', 5, T('Belle luminosité, parking à vérifier.', 'Very bright, parking to check.'), []), A(17, 'dossierSent', 4, T('Dossier envoyé, réponse attendue.', 'File sent, waiting for an answer.'), []), A(18, 'refused', null, T('Loué à un autre dossier.', 'Rented to another applicant.'), [])];
  const dc = (k, label, date, exp) => ({ k, label, date: day(date), exp: exp == null ? null : day(exp) });
  const people = [
    { id: 1, name: 'Camille Laurent', role: 'tenant', docs: [dc('identity', T('Carte d’identité', 'ID card'), -980, 1100), dc('address', T('Quittance de loyer', 'Rent receipt'), -40), dc('job', T('Attestation employeur', 'Employer letter'), -60), dc('pay', T('Bulletin de septembre', 'September payslip'), -43), dc('pay', T('Bulletin d’août', 'August payslip'), -73), dc('tax', T('Avis d’imposition 2025', '2025 tax notice'), -115), dc('rib', 'RIB', -300)] },
    { id: 2, name: 'Noa Laurent', role: 'spouse', docs: [dc('identity', T('Passeport', 'Passport'), -1250, 40), dc('job', T('Contrat de travail', 'Employment contract'), -374), dc('pay', T('Bulletin de septembre', 'September payslip'), -43)] },
    { id: 3, name: 'Sacha Bernard', role: 'guarantor', docs: [dc('identity', T('Carte d’identité', 'ID card'), -1650, 700), dc('tax', T('Avis d’imposition 2025', '2025 tax notice'), -115)] }];
  /* portails, agences et sites non lus : noms d'exemple, adresses en .example */
  const portals = [['SeLoger', 12], ['LeBonCoin', 22], ['PAP', 5], ['Bien’ici', 0], ['Logic-Immo', 0], ['Vizzit', 0]];
  const communes = [['ParuVendu', true], ['SuperImmo', false], ['Citya', false]];
  const agencies = [['Agence du Baou (exemple)', 'Vence', 'ok', 3], ['Cabinet des Oliviers (exemple)', 'Cagnes-sur-Mer', 'ok', 5], ['Immo Provence Littoral (exemple)', 'Saint-Laurent-du-Var', 'ok', 2],
    ['Les Toits du Loup (exemple)', 'La Colle-sur-Loup', 'robots', 0], ['Maison & Jardin Azur (exemple)', 'Vence', 'noPage', 0], ['Résidences des Collines (exemple)', 'Villeneuve-Loubet', 'empty', 0]];
  const watched = [[T('Agence du Baou (exemple)', 'Agence du Baou (example)'), true, 3], [T('Cabinet des Oliviers (exemple)', 'Cabinet des Oliviers (example)'), true, 5], [T('Immo Provence Littoral (exemple)', 'Immo Provence Littoral (example)'), true, 2], [T('ParuVendu · communes de la zone', 'ParuVendu · towns in your area'), true, 14]];
  const U = (name, city, dom, grp, portal = false) => ({ name, city, dom, grp, portal, state: 'todo', t: day(-(2 + (name.length % 5))) });
  const unread = [U('Les Toits du Loup', 'La Colle-sur-Loup', 'lestoitsduloup.example', 'robots'), U('Azur Location Directe', null, 'azurlocation.example', 'robots', true),
    U('Agence des Remparts', 'Vence', 'agencedesremparts.example', 'blocked'), U('Résidences des Collines', 'Villeneuve-Loubet', 'residencesdescollines.example', 'empty'),
    U('Immo Saint-Paul', 'Saint-Paul-de-Vence', 'immosaintpaul.example', 'empty'), U('Côte & Village', 'Cagnes-sur-Mer', 'cotevillage.example', 'empty'),
    U('Maison & Jardin Azur', 'Vence', 'maisonjardinazur.example', 'no_page'), U('Riviera Habitat', null, 'rivierahabitat.example', 'no_page')];
  return { ls, apps, people, portals, communes, agencies, watched, unread, id: () => ++n + 100 };
}
const KINDS = () => [['identity', T('Pièce d’identité', 'ID document'), 1], ['address', T('Justificatif de domicile (quittances ou hébergement)', 'Proof of address (rent receipts or hosting)'), 1], ['job', T('Contrat de travail ou attestation employeur', 'Employment contract or employer letter'), 1], ['pay', T('Bulletins de salaire (3 derniers)', 'Payslips (last 3)'), 3], ['tax', T('Avis d’imposition', 'Tax notice'), 2], ['rib', 'RIB', 1]];
const OPTK = () => [['bal', T('Bilans (indépendant)', 'Accounts (self-employed)')], ['kbis', T('Extrait Kbis', 'Kbis extract')], ['visale', T('Garantie Visale', 'Visale guarantee')], ['ins', T('Attestation d’assurance habitation', 'Home insurance certificate')]];
const ROLE = r => ({ tenant: T('Locataire', 'Tenant'), spouse: T('Conjoint', 'Spouse'), guarantor: T('Garant', 'Guarantor') }[r]);
/* pièces qu'un bailleur n'a pas le droit d'exiger (décret 2015-1437), repérées dans la demande collée */
const FORB = () => [[/photo d.?identit|id photo|passport photo/i, T('Photographie d’identité (hors pièce d’identité)', 'ID photograph (besides the ID document)')], [/carte vitale|health insurance card|social security card/i, T('Carte Vitale ou attestation de sécurité sociale', 'Health insurance card')], [/relev[ée]s? (de compte|bancaire)|bank statements?/i, T('Relevés de compte bancaire', 'Bank statements')], [/bonne tenue/i, T('Attestation de bonne tenue de compte', 'Good account standing certificate')], [/casier|criminal record/i, T('Extrait de casier judiciaire', 'Criminal record extract')], [/dossier m[ée]dical|medical/i, T('Dossier médical', 'Medical records')], [/ch[èe]que de r[ée]servation|reservation cheque/i, T('Chèque de réservation', 'Reservation cheque')], [/pr[ée]l[èe]vement|direct debit/i, T('Autorisation de prélèvement automatique', 'Direct debit authorisation')]];

export function open(app) {
  css('css/demos/HORIZONs.css');
  return wm.open({ id: 'app:' + app.id, appId: app.id, title: app.id, w: 1180, h: 740, minw: 960, minh: 600, bare: true, cls: 'socle hz-win',
    onclose: w => { w.dead = true; w.cleanup && w.cleanup(); }, build: w => build(w, app) });
}

function build(w, app) {
  const D = makeData(), timers = new Set(), alive = () => !w.dead;
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); if (alive()) fn(); }, ms); timers.add(t); };
  const K = { zone: { m: 'required', cities: ['Vence', 'Cagnes-sur-Mer', 'Saint-Laurent-du-Var', 'Villeneuve-Loubet', 'La Colle-sur-Loup', 'Tourrettes-sur-Loup'] }, radius: { m: 'desired', v: 10, prio: false },
    rent: { m: 'required', v: 2300 }, fees: { m: 'ignored' }, surface: { m: 'required', v: 65 }, rooms: { m: 'required', min: 3, max: 4 }, furnished: { m: 'required', v: false }, avail: { m: 'ignored' },
    outdoor: { m: 'desired', v: 10, prio: true }, floor: { m: 'desired', v: 1, garden: true, prio: false }, parking: { m: 'desired', v: 1, prio: false }, cellar: { m: 'desired', prio: false },
    tol: 5, arrival: '08:00', places: [{ id: 1, name: T('École des Mimosas', 'École des Mimosas'), addr: T('École des Mimosas, Nice (exemple)', 'École des Mimosas, Nice (example)'), m: 'desired', v: 30, off: 0 }],
    custom: [{ id: 1, q: T('Le logement est-il au calme ?', 'Is the home quiet?'), m: 'desired' }] };
  const st = { view: 'listings', tab: 'toSee', q: '', sort: 'new', sel: 1, selApp: 1, refreshed: false, busy: false, prog: null, activated: false, checked: Date.now(),
    browser: null, imported: 0, uTab: 'todo', uq: '', retesting: false, showAllAg: false, autoWatch: true,
    profile: T('Couple avec un enfant, deux salaires en CDI, garant disponible. Disponibles pour visiter en soirée et le samedi.', 'Couple with one child, two permanent salaries, guarantor available. Free to visit in the evening and on Saturdays.'),
    request: T('Merci d’envoyer : pièce d’identité, 3 relevés de compte, une photo d’identité, avis d’imposition et votre carte Vitale.', 'Please send: ID document, 3 bank statements, an ID photo, tax notice and your Health insurance card.'),
    dossierListing: 1, set: { appearance: 'system', icon: 'both', login: false, auto: true, client: 'apple', provider: 'gemini' } };
  const root = E('div', 'hz'), band = E('header', 'hz-band'), side = h('aside', { class: 'hz-side' }), main = h('main', { class: 'hz-main' });
  const acts = E('div', 'hz-acts-top'), prog = E('div', 'hz-progress');
  band.append(wm.lights(w), h('span', { class: 'hz-name', html: bn() }), acts);
  band.setAttribute('data-drag', '');
  root.append(band, side, main);
  const get = id => D.ls.find(l => l.id === id), appOf = lid => D.apps.find(a => a.lid === lid);

  /* ---------- apparence : sombre, clair sable, ou celle du site (« Système ») ---------- */
  const siteLight = () => document.documentElement.dataset.theme === 'light';
  const applyTone = () => { const a = st.set.appearance; root.dataset.tone = a === 'light' || (a === 'system' && siteLight()) ? 'light' : 'dark'; };
  on('theme', () => { if (alive()) applyTone(); });
  applyTone();

  /* ---------- icône de la barre de menus (préférence Dock / barre de menus / les deux) ---------- */
  let extra = null;
  const newCount = () => { const ev = evals(); return D.ls.filter(l => !l.seen && !l.hidden && ev.get(l.id).verdict !== 'rejected').length; };
  function syncExtra() {
    const want = alive() && st.set.icon !== 'dock';
    if (!want) { if (extra) { S.extras.delete(ID); extra = null; emit('extras'); } return; }
    if (!extra) {
      const el = h('button', { class: 'mb extra hz-mbx', 'aria-label': 'HORIZONs', title: 'HORIZONs', onclick: () => {
        if (w.min || S.active !== w) wm.restore(w.id); else wm.minimize(w.id);
      } }, h('span', { class: 'hz-mbi', html: SILHOUETTE }), h('span', { class: 'hz-mbn' }));
      extra = { el, quit: () => wm.close(w.id) };
      S.extras.set(ID, extra); emit('extras');
    }
    const n = newCount(), c = extra.el.querySelector('.hz-mbn');
    c.textContent = n > 0 ? String(n) : '';
    extra.el.title = n > 0 ? 'HORIZONs · ' + pl(n, T('%d nouvelle annonce', '%d new listing'), T('%d nouvelles annonces', '%d new listings')) : 'HORIZONs';
  }

  /* ---------- évaluation d'une annonce selon les critères ---------- */
  function evaluate(l) {
    const rows = [], N = CNAME(), U = 'unknown', M = 'met', F = 'failed';
    const add = (k, s, dt, name, imp, extraF = {}) => { const m = imp || K[k]?.m; if (m && m !== 'ignored') rows.push({ k, name: name || N[k], st: s, imp: m, dt: dt || '', prio: !!K[k]?.prio, ...extraF }); };
    const tol = K.tol / 100;
    add('zone', K.zone.cities.includes(l.city) ? M : F, l.city);
    add('radius', KM[l.city] == null ? U : KM[l.city] <= K.radius.v ? M : F, KM[l.city] == null ? '' : T(`${KM[l.city]} km · max. ${K.radius.v} km`, `${KM[l.city]} km · max. ${K.radius.v} km`));
    const rentNear = l.rent != null && l.rent > K.rent.v && l.rent <= K.rent.v * (1 + tol);
    add('rent', l.rent == null ? U : l.rent <= K.rent.v ? M : F, l.rent == null ? '' : `${eur(l.rent)} · max. ${eur(K.rent.v)}`, null, null, { near: rentNear });
    add('fees', l.fees == null ? U : !l.fees ? M : F, l.fees == null ? '' : l.fees ? T('Frais d’agence à votre charge', 'Agency fees payable by you') : T('Sans frais d’agence', 'No agency fees'));
    const sNear = l.s != null && l.s < K.surface.v && l.s >= K.surface.v * (1 - tol);
    add('surface', l.s == null ? U : l.s >= K.surface.v ? M : F, l.s == null ? '' : `${nf(l.s)} m² · min. ${K.surface.v} m²`, null, null, { near: sNear });
    add('rooms', l.r == null ? U : l.r >= K.rooms.min && l.r <= K.rooms.max ? M : F, l.r == null ? '' : T(`${l.r} pièces · de ${K.rooms.min} à ${K.rooms.max}`, `${l.r} rooms · ${K.rooms.min} to ${K.rooms.max}`));
    add('furnished', l.furn == null ? U : l.furn === K.furnished.v ? M : F, l.furn == null ? '' : l.furn ? T('Meublé', 'Furnished') : T('Non meublé', 'Unfurnished'));
    add('avail', l.now == null ? U : l.now ? M : F, l.now ? T('Libre immédiatement', 'Available immediately') : T('Libre dans 2 mois', 'Available in 2 months'));
    const o = l.out, big = { from10to20: 10, over20: 20 }[o];
    add('outdoor', o == null ? U : (big && big >= K.outdoor.v) ? M : (o === 'none' || (!big && K.outdoor.v >= 10)) ? F : U, o ? OUT()[o] : '');
    const f = l.fl, garden = l.out === 'over20' || l.out === 'from10to20';
    add('floor', f == null ? U : f === 0 ? (K.floor.garden && garden ? M : F) : f <= K.floor.v ? M : l.elev === true ? M : l.elev === false ? F : U,
      f == null ? '' : floorTxt(f) + (f >= 1 && l.elev != null ? (l.elev ? T(' · ascenseur', ' · lift') : T(' · sans ascenseur', ' · no lift')) : ''));
    add('parking', l.park == null ? U : l.park >= K.parking.v ? M : F, l.park == null ? '' : T(`${l.park} place${l.park > 1 ? 's' : ''}`, `${l.park} space${l.park > 1 ? 's' : ''}`));
    add('cellar', l.cel == null ? U : l.cel ? M : F, l.cel == null ? '' : l.cel ? T('Cave', 'Cellar') : T('Pas de cave', 'No cellar'));
    K.places.forEach(p => { const t = l.trip == null ? null : l.trip + p.off; add('travel' + p.id, t == null ? U : t <= p.v ? M : F, t == null ? '' : `${t} min · max. ${p.v}`, T(`Trajet vers ${p.name}`, `Trip to ${p.name}`), p.m); });
    K.custom.forEach(c => add('custom' + c.id, jevSays(l, c.q), '', c.q, c.m));
    const req = rows.filter(r => r.imp === 'required'), wish = rows.filter(r => r.imp === 'desired'), fails = req.filter(r => r.st === F);
    const near = fails.length === 1 && fails[0].near;
    const verdict = fails.length && !near ? 'rejected' : near || req.some(r => r.st === U) ? 'toCheck' : 'retained';
    return { rows, verdict, near, wm: wish.filter(r => r.st === M).length, ws: wish.filter(r => r.st === M).reduce((s, r) => s + (r.prio ? 2 : 1), 0), wt: wish.length };
  }
  const evals = () => new Map(D.ls.map(l => [l.id, evaluate(l)]));
  const visible = (l, ev, tab) => { const v = ev.get(l.id).verdict; return tab === 'hidden' ? l.hidden : !l.hidden && (tab === 'toSee' ? v !== 'rejected' : tab === 'retained' ? v === 'retained' : tab === 'toCheck' ? v === 'toCheck' : v === 'rejected'); };
  const reasonOf = e => {
    if (e.near) { const r = e.rows.find(x => x.near && x.st === 'failed'); return T('À vérifier : ', 'To check: ') + r.name.toLowerCase() + T(` (dans la tolérance de ${K.tol} %)`, ` (within the ${K.tol}% tolerance)`); }
    const r = e.rows.find(x => x.st === (e.verdict === 'rejected' ? 'failed' : 'unknown') && x.imp === 'required');
    return r ? (e.verdict === 'rejected' ? T('Ne convient pas : ', 'Does not fit: ') : T('À vérifier : ', 'To check: ')) + r.name.toLowerCase() : '';
  };

  /* ---------- composants ---------- */
  const btn = (l, cls, fn, o = {}) => h('button', { class: 'hz-b ' + (cls || ''), onclick: fn, ...o }, l);
  const tag = (t, k = '') => h('span', { class: 'hz-tag ' + k }, t);
  const vtag = v => tag(VERD()[v][0], VERD()[v][1]);
  const sel = (opts, v, fn) => h('select', { class: 'hz-sel', onchange: e => fn(e.target.value) }, opts.map(([k, l]) => h('option', { value: k, selected: k === v }, l)));
  const seg = (opts, cur, fn, cls = '') => E('div', 'hz-seg ' + cls, opts.map(([k, l]) => h('button', { class: k === cur ? 'on ' + k : k, onclick: () => fn(k) }, l)));
  const sw = (on_, fn, label) => h('button', { class: 'hz-sw' + (on_ ? ' on' : ''), role: 'switch', 'aria-checked': on_ ? 'true' : 'false', 'aria-label': label || '', onclick: fn });
  /* carte « module » Socle : en-tête (icône, titre, sous-titre en accent), contenu en dessous */
  const mod = (ico, title, hint, right, ...body) => E('section', 'hz-mod', E('div', 'hz-mh', E('div', 'r1', ic(ico, 16, 'hz-mi'), h('h3', {}, title), E('span', 'fl'), right || null), hint ? E('p', 'hint', hint) : null), E('div', 'hz-mb', ...body));
  const center = (...k) => E('div', 'hz-center', ...k);
  let sheetEl = null;
  const closeSheet = () => { sheetEl?.remove(); sheetEl = null; };
  const sheet = (...k) => { closeSheet(); const s = E('div', 'hz-sheet', ...k); sheetEl = E('div', 'hz-scrim', s); sheetEl.addEventListener('pointerdown', e => { if (e.target === sheetEl) closeSheet(); }); root.append(sheetEl); return s; };
  let popEl = null;
  const closePop = () => { popEl?.remove(); popEl = null; };
  const popMenu = (anchor, items) => {
    closePop(); const r = anchor.getBoundingClientRect(), rr = root.getBoundingClientRect(), sc = rr.width / root.offsetWidth || 1;
    popEl = E('div', 'hz-pop', items.map(([l, fn]) => h('button', { onclick: () => { closePop(); fn(); } }, l)));
    popEl.style.top = ((r.bottom - rr.top) / sc + 4) + 'px'; popEl.style.right = ((rr.right - r.right) / sc) + 'px';
    root.append(popEl); later(() => addEventListener('pointerdown', away, true), 0);
  };
  const away = e => { if (popEl && !popEl.contains(e.target)) { removeEventListener('pointerdown', away, true); closePop(); } };
  const note = t => toast({ icon: icon(app.id), title: 'HORIZONs', body: t });
  const demoNote = T('Démo : rien n’est enregistré ni envoyé.', 'Demo: nothing is saved or sent.');

  /* ---------- bandeau, barre latérale ---------- */
  const TOP = {
    listings: () => [btn(T('Ajouter une annonce', 'Add a listing'), 'sm2', addSheet), btn(st.busy ? T('Mise à jour…', 'Updating…') : T('Mettre à jour les annonces', 'Update listings'), 'amb sm2', refresh, { disabled: st.busy })],
    unread: () => [btn(st.retesting ? T('En cours…', 'Running…') : T('Retester ces sites', 'Retest these sites'), 'sm2', retestUnread, { disabled: st.retesting || !D.unread.some(u => u.state !== 'hidden') })],
    criteria: () => [btn(T('Assistant', 'Assistant'), 'amb sm2', () => note(T('L’assistant pose vos critères en quelques questions. ', 'The assistant sets your criteria in a few questions. ') + demoNote))],
    dossier: () => [btn(T('Ajouter la personne', 'Add a person'), 'sm2', () => { D.people.push({ id: D.id(), name: T('Nouvelle personne', 'New person'), role: 'guarantor', docs: [] }); render(); })] };
  function renderSide() {
    const news = newCount();
    const late = D.apps.filter(a => a.remind && a.fu != null && !CLOSED.includes(a.stage) && sod(a.fu) <= sod(Date.now())).length;
    const unread = D.unread.filter(u => u.state === 'todo').length;
    const nav = (k, label, ico, badge, cls) => h('button', { class: 'hz-nav' + (st.view === k ? ' on' : ''), onclick: () => go(k) }, ic(ico, 16), E('span', 't', label), badge ? E('span', 'hz-n ' + (cls || ''), String(badge)) : null);
    side.replaceChildren(nav('listings', T('Annonces', 'Listings'), 'home', news), nav('portals', T('Portails', 'Portals'), 'globe'), nav('unread', T('Sites non lus', 'Unread sites'), 'unread', unread, 'grey'),
      nav('pipeline', T('Suivi', 'Follow-up'), 'list', late, 'red'), nav('criteria', T('Critères', 'Criteria'), 'sliders'), nav('dossier', T('Dossier', 'Application file'), 'folder'), nav('settings', T('Réglages', 'Settings'), 'gear'), E('div', 'hz-fill'),
      h('button', { class: 'hz-demo', onclick: activation }, h('b', {}, ic('lock', 13), st.activated ? T('Version complète', 'Full version') : T('Version de démonstration', 'Demo version')),
        h('span', {}, st.activated ? T('Toutes les fonctions sont débloquées.', 'All features are unlocked.') : T('Fonctions limitées. L’activation complète les débloque.', 'Some features are limited. Full activation unlocks them.'))));
  }
  const go = k => { st.view = k; closePop(); render(); };
  function render() {
    renderSide(); acts.replaceChildren(...(TOP[st.view] ? TOP[st.view]() : []));
    const v = { listings, portals, unread: unreadView, pipeline, criteria, dossier, settings }[st.view]();
    main.replaceChildren(st.prog ? prog : '', v); syncExtra();
  }

  /* ---------- Annonces ---------- */
  function listings() {
    const ev = evals(), tabs = ['toSee', 'retained', 'toCheck', 'rejected', 'hidden'], TN = { toSee: T('À voir', 'To see'), retained: T('Retenues', 'Retained'), toCheck: T('À vérifier', 'To check'), rejected: T('Écartées', 'Rejected'), hidden: T('Masquées', 'Hidden') };
    let rows = D.ls.filter(l => visible(l, ev, st.tab));
    const q = st.q.trim().toLowerCase(); if (q) rows = rows.filter(l => (l.ti + ' ' + l.city + ' ' + l.desc).toLowerCase().includes(q));
    rows.sort(st.sort === 'wish' ? (a, b) => ev.get(b.id).ws - ev.get(a.id).ws || b.t - a.t : st.sort === 'rent' ? (a, b) => (a.rent ?? 1e9) - (b.rent ?? 1e9) : (a, b) => b.t - a.t || b.id - a.id);
    const list = E('div', 'hz-list');
    if (!rows.length) list.append(h('p', { class: 'hz-m', style: { padding: '14px 4px' } }, T('Aucune annonce dans cette liste.', 'No listings in this list.')));
    rows.forEach(l => {
      const e = ev.get(l.id), rs = e.verdict !== 'retained' ? reasonOf(e) : '';
      list.append(h('button', { class: 'hz-row' + (st.sel === l.id ? ' sel' : ''), onclick: () => { st.sel = l.id; l.seen = true; render(); } }, E('div', 'hz-th', ic('home', 22)),
        E('div', '', E('div', 'hz-rt', !l.seen ? E('span', 'nw') : null, l.ti), E('div', 'hz-rs', [l.rent != null ? eur(l.rent) : null, l.s != null ? nf(l.s) + ' m²' : null, l.r != null ? T(`${l.r} pièces`, `${l.r} rooms`) : null, l.city].filter(Boolean).join(' · ')),
          E('div', 'hz-rf', vtag(e.verdict), E('span', '', T(`Souhaits ${e.wm}/${e.wt}`, `Wishes ${e.wm}/${e.wt}`)), E('span', 'fl'), E('span', 'src', srcName(l.src))),
          rs ? E('div', 'hz-s', rs) : null)));
    });
    const ago = Math.round((Date.now() - st.checked) / 60000);
    const col = E('div', 'hz-lcol', E('div', 'hz-stat', st.set.client === 'mails' ? T('E-mails vérifiés dans MAiLS ', 'E-mails checked in MAiLS ') + (ago < 1 ? T('maintenant', 'just now') : T(`il y a ${ago} min`, `${ago} min ago`)) : T('E-mails vérifiés ', 'E-mails checked ') + (ago < 1 ? T('maintenant', 'just now') : T(`il y a ${ago} min`, `${ago} min ago`))),
      E('div', 'hz-tabs', tabs.map(t => h('button', { class: 'hz-chip' + (st.tab === t ? ' on' : ''), onclick: () => { st.tab = t; render(); } }, TN[t], h('i', {}, String(D.ls.filter(l => visible(l, ev, t)).length))))),
      E('div', 'hz-find', h('input', { class: 'hz-in', placeholder: T('Rechercher (titre, commune, texte)', 'Search (title, town, text)'), value: st.q, oninput: e => { st.q = e.target.value; const p = e.target.selectionStart; render(); const i = main.querySelector('.hz-find input'); i.focus(); i.setSelectionRange(p, p); } }),
        sel([['new', T('Plus récentes', 'Newest')], ['wish', T('Le plus de souhaits', 'Most wishes')], ['rent', T('Loyer croissant', 'Rent, low to high')]], st.sort, v => { st.sort = v; render(); })), list);
    return E('div', 'hz-ls', col, detail(ev));
  }
  function detail(ev) {
    const l = get(st.sel), box = E('div', 'hz-det');
    if (!l || !ev.get(l.id)) { box.append(E('div', 'none', T('Choisissez une annonce.', 'Choose a listing.'))); return box; }
    const e = ev.get(l.id), a = appOf(l.id), grp = (s, title) => { const r = e.rows.filter(x => x.st === s); return r.length ? [E('div', 'g', title), ...r.map(x => E('div', 'hz-wr', ic(s === 'met' ? 'check' : s === 'failed' ? 'xc' : 'q', 15, s === 'met' ? 'ok' : s === 'failed' ? 'dg' : 'wn'), h('b', {}, x.name), x.imp === 'required' ? E('span', 'imp', impName(x.imp)) : null, x.dt ? E('span', 'dt', '— ' + x.dt) : null))] : []; };
    const follow = () => { if (!a) D.apps.push({ lid: l.id, stage: 'spotted', fu: null, notes: '', remind: false, hist: [{ t: Date.now(), txt: T('Ajoutée au suivi', 'Added to follow-up') }] }); };
    box.append(E('div', 'hz-photo', ic('home', 46), E('span', '', T('Photo de l’annonce', 'Listing photo'))), h('h1', { class: 'hz-h1 det' }, l.ti),
      E('div', 'hz-pr', h('b', {}, l.rent == null ? T('Loyer non indiqué', 'Rent not stated') : eur(l.rent)), l.rent != null ? E('span', 'hz-m', T('par mois, charges comprises', 'a month, charges included')) : null),
      E('div', 'hz-chips', [l.s != null ? nf(l.s) + ' m²' : null, l.r != null ? T(`${l.r} pièces`, `${l.r} rooms`) : null, l.city].filter(Boolean).map(t => E('span', 'hz-chip st', t))),
      E('div', 'hz-vl', vtag(e.verdict), E('span', 'hz-m', T(`Souhaits ${e.wm}/${e.wt}`, `Wishes ${e.wm}/${e.wt}`))),
      E('div', 'hz-acts', a ? btn(T('Voir dans le suivi', 'See in follow-up'), 'pri', () => { st.selApp = l.id; go('pipeline'); }) : btn(T('Ajouter au suivi', 'Add to follow-up'), 'pri', () => { follow(); st.selApp = l.id; note(T('Annonce ajoutée au suivi.', 'Listing added to follow-up.')); render(); }),
        btn(T('Ouvrir l’annonce', 'Open the listing'), '', () => note(T('L’annonce s’ouvre sur le site d’origine. ', 'The listing opens on its original site. ') + demoNote)),
        btn(T('Rédiger un message', 'Draft a message'), '', () => draftSheet(l)), btn(T('Préparer le dossier', 'Prepare the file'), '', () => { st.dossierListing = l.id; follow(); go('dossier'); }),
        btn(l.hidden ? T('Réafficher', 'Show again') : T('Masquer', 'Hide'), 'ter', () => { l.hidden = !l.hidden; render(); })),
      h('h2', { class: 'hz-h2' }, T('Pourquoi ce verdict', 'Why this verdict')), E('div', 'hz-why', grp('met', T('Convient', 'Fits')), grp('failed', T('Ne convient pas', 'Does not fit')), grp('unknown', T('À vérifier', 'To check'))),
      h('h2', { class: 'hz-h2' }, T('Texte de l’annonce', 'Listing text')), E('div', 'hz-desc', l.desc), E('div', 'hz-s', T(`Reçue de ${srcName(l.src)} le ${fday(l.t)}`, `Received from ${srcName(l.src)} on ${fday(l.t)}`)));
    return box;
  }
  /* mise à jour complète : alertes e-mail, puis recherches surveillées une à une (bandeau d'avancement) */
  async function refresh() {
    if (st.busy) return; st.busy = true; sfx.tick();
    const steps = [T('Lecture des alertes e-mail', 'Reading e-mail alerts'), ...D.watched.filter(x => x[1]).map((x, i, a) => T(`Lecture des recherches surveillées : ${i + 1} sur ${a.length}`, `Reading watched searches: ${i + 1} of ${a.length}`))];
    for (let i = 0; i < steps.length; i++) { st.prog = steps[i]; prog.replaceChildren(E('span', '', steps[i]), E('div', 'bar', h('i', { style: { width: Math.round((i + 1) / steps.length * 100) + '%' } }))); render(); await wait(520); if (!alive()) return; }
    st.busy = false; st.prog = null; st.checked = Date.now();
    if (!st.refreshed) {
      st.refreshed = true;
      const extra_ = [{ src: 'leboncoin', ti: T('T3 avec jardin, Vence', '3-room flat with garden, Vence'), rent: 2090, ch: 80, s: 72, r: 3, city: 'Vence', furn: false, fees: false, out: 'over20', fl: 0, park: 1, cel: true, trip: 24, now: true, desc: T('Appartement de 72 m² en rez-de-jardin, jardin de 40 m², parking et cave. Alerte e-mail reçue ce matin.', '72 m² garden-level flat, 40 m² garden, parking and cellar. E-mail alert received this morning.') },
        { src: 'agency', ti: T('T4 spacieux, Cagnes-sur-Mer', 'Spacious 4-room flat, Cagnes-sur-Mer'), rent: 2480, ch: 120, s: 92, r: 4, city: 'Cagnes-sur-Mer', furn: false, fees: false, out: 'from10to20', fl: 3, elev: true, park: 2, cel: true, trip: 26, now: true, desc: T('Appartement de 92 m² au 3e étage avec ascenseur, terrasse de 14 m², deux places de parking, cave. Lu sur le site de l’agence (recherche surveillée).', '92 m² flat on the 3rd floor with a lift, 14 m² terrace, two parking spaces, cellar. Read on the agency’s website (watched search).') }]
        .map(x => ({ id: D.id(), age: 0, t: Date.now(), seen: false, hidden: false, elev: null, ...x }));
      D.ls.unshift(...extra_); st.tab = 'toSee';
      note(T('2 nouvelles annonces : 1 retenue, 1 écartée (loyer au-dessus du maximum).', '2 new listings: 1 retained, 1 rejected (rent above your maximum).'));
    } else note(T('Aucune nouvelle annonce pour l’instant.', 'No new listings for now.'));
    render();
  }
  function addSheet() {
    const url = h('input', { class: 'hz-in', placeholder: T('Adresse de l’annonce (facultatif)', 'Listing address (optional)') }), ta = h('textarea', { class: 'hz-ta', rows: 7, placeholder: T('ou collez le texte de l’annonce :', 'or paste the listing text:') });
    ta.value = T('Appartement T3 à Cagnes-sur-Mer, 70 m², 2e étage avec ascenseur. Loyer 1 920 € charges comprises. Terrasse de 15 m², cave et parking. Non meublé, sans frais d’agence.', '3-room flat in Cagnes-sur-Mer, 70 m², 2nd floor with a lift. Rent €1,920 including charges. 15 m² terrace, cellar and parking. Unfurnished, no agency fees.');
    const s = sheet(h('h2', {}, T('Ajouter une annonce', 'Add a listing')), url, ta, E('p', 'hz-s', T('Avec une adresse et sans texte, HORIZONs lit cette seule page, une fois, à votre demande. (Démo : rien n’est lu en ligne.)', 'With an address and no text, HORIZONs reads that single page, once, on your request. (Demo: nothing is read online.)')),
      E('div', 'hz-bt', btn(T('Annuler', 'Cancel'), '', closeSheet), btn(T('Ajouter', 'Add'), 'pri', () => {
        const t = ta.value, num = re => { const m = t.replace(/[  ]/g, ' ').match(re); return m ? +m[1].replace(/\s/g, '') : null; };
        const city = CITIES.find(c => t.toLowerCase().includes(c.toLowerCase())) || 'Vence', rent = num(/(\d[\d ]*\d)\s*€/) ?? num(/€\s*(\d[\d,]*)/), surf = num(/(\d+)\s*m²/), rooms = num(/\bT(\d)/i) ?? num(/(\d)\s*(?:pi[èe]ces|rooms?)/);
        const o = /(?:jardin|terrasse|garden|terrace) de (\d+)|(\d+) m² (?:terrace|garden)/i.exec(t), sz = o ? +(o[1] || o[2]) : null, low = t.toLowerCase();
        const fm = /(\d)\s*(?:e|er|ème|nd|rd|th|st)\s*(?:étage|floor)/i.exec(t), fl = /rez-de|ground floor/i.test(t) ? 0 : fm ? +fm[1] : null;
        const l = { id: D.id(), src: 'manual', ti: (rooms ? 'T' + rooms : T('Logement', 'Home')) + ', ' + city, rent, ch: 0, s: surf, r: rooms, city, furn: /non meubl|unfurnished/.test(low) ? false : /meubl|furnished/.test(low) ? true : null, fees: /sans frais|no agency fees/.test(low) ? false : null,
          out: /jardin|terrasse|balcon|loggia|garden|terrace|balcony/.test(low) ? (sz == null ? null : sz >= 20 ? 'over20' : sz >= 10 ? 'from10to20' : 'under10') : null, fl, elev: /ascenseur|lift|elevator/.test(low) ? !/sans ascenseur|no lift/.test(low) : null,
          park: /parking|garage/.test(low) ? 1 : null, cel: /cave|cellar/.test(low) ? true : null, trip: 26, now: true, age: 0, t: Date.now(), seen: false, hidden: false, desc: t.trim() || T('Annonce saisie à la main.', 'Listing added by hand.') };
        D.ls.unshift(l); st.sel = l.id; st.tab = 'toSee'; st.view = 'listings'; closeSheet(); render();
      })));
    s.style.width = '480px';
  }

  /* ---------- Messages (brouillons) ---------- */
  function draftSheet(l, kindIn) {
    const KD = () => [['first', T('Premier contact', 'First contact')], ['visit', T('Demande de visite', 'Visit request')], ['file', T('Envoi du dossier', 'Sending the file')], ['follow', T('Relance', 'Follow-up')]];
    let kind = kindIn || 'first';
    const TX = k => {
      const ti = l.ti, who = 'Camille Laurent';
      const fr = { first: [`Votre annonce : ${ti}`, `Bonjour,\n\nVotre annonce « ${ti} » correspond à ce que nous cherchons. Nous sommes un couple avec un enfant, tous deux en CDI, et un garant est disponible. Le logement est-il toujours libre ?\n\nNous pouvons envoyer notre dossier complet dès aujourd’hui.\n\nCordialement,\n${who}`],
        visit: [`Demande de visite : ${ti}`, `Bonjour,\n\nNous aimerions visiter « ${ti} ». Nous sommes disponibles en soirée en semaine et le samedi toute la journée. Quel créneau vous conviendrait ?\n\nCordialement,\n${who}`],
        file: [`Dossier de location : ${ti}`, `Bonjour,\n\nSuite à notre visite, veuillez trouver ci-joint notre dossier de location pour « ${ti} » (pièces d’identité, justificatifs de revenus, avis d’imposition, garant).\n\nNous restons à votre disposition pour tout complément.\n\nCordialement,\n${who}`],
        follow: [`Suite à notre dossier : ${ti}`, `Bonjour,\n\nNous nous permettons de revenir vers vous au sujet de notre dossier pour « ${ti} ». Avez-vous pu l’étudier ? Nous sommes toujours très intéressés.\n\nCordialement,\n${who}`] };
      const en = { first: [`Your listing: ${ti}`, `Hello,\n\nYour listing “${ti}” matches what we are looking for. We are a couple with one child, both on permanent contracts, and a guarantor is available. Is the property still available?\n\nWe can send our complete file today.\n\nKind regards,\n${who}`],
        visit: [`Visit request: ${ti}`, `Hello,\n\nWe would like to visit “${ti}”. We are available on weekday evenings and all day on Saturdays. Which time would suit you?\n\nKind regards,\n${who}`],
        file: [`Rental application: ${ti}`, `Hello,\n\nFollowing our visit, please find attached our rental application for “${ti}” (ID documents, proof of income, tax notices, guarantor).\n\nWe remain at your disposal for anything else you may need.\n\nKind regards,\n${who}`],
        follow: [`Following our application: ${ti}`, `Hello,\n\nWe are following up on our application for “${ti}”. Have you been able to review it? We are still very interested.\n\nKind regards,\n${who}`] };
      return (T('fr', 'en') === 'fr' ? fr : en)[k];
    };
    const PN = PROV.find(p => p[0] === st.set.provider)?.[1] || 'Claude';
    const subj = h('input', { class: 'hz-in', readonly: true }), body = E('div', 'hz-draft'), kindSel = sel(KD(), kind, v => { kind = v; run(); });
    const mk = () => { const [s, b] = TX(kind); subj.value = s; return b; };
    let my = 0; const run = async () => { const me = ++my, b = mk(); body.textContent = ''; await stream(body, b, { think: 600, cps: 260, alive: () => alive() && my === me }); };
    const s = sheet(h('h2', {}, T('Rédiger un message', 'Draft a message')), E('div', 'hz-line', h('span', { class: 'hz-m' }, T('Type de message', 'Message type')), kindSel, E('span', 'hz-s', T(`Rédigé avec ${PN} · démo`, `Written with ${PN} · demo`))),
      E('div', 'hz-fld', h('label', {}, T('Objet', 'Subject')), subj), body,
      E('p', 'hz-s', T('Relisez avant d’envoyer. Pour un envoi de dossier, joignez le PDF généré dans l’écran Dossier.', 'Read it over before sending. When sending the file, attach the PDF generated in the Application file screen.')),
      E('div', 'hz-bt', btn(T('Copier', 'Copy'), '', () => { try { navigator.clipboard.writeText(subj.value + '\n\n' + body.textContent); } catch {} note(T('Message copié.', 'Message copied.')); }), btn(st.set.client === 'mails' ? T('Ouvrir dans MAiLS', 'Open in MAiLS') : T('Ouvrir dans Mail', 'Open in Mail'), '', () => note(demoNote)),
        btn(T('Marquer comme envoyé', 'Mark as sent'), 'pri', () => { const a = appOf(l.id); if (a) { a.hist.push({ t: Date.now(), txt: T('Message envoyé : ', 'Message sent: ') + KD().find(k => k[0] === kind)[1].toLowerCase() }); if (a.stage === 'spotted') { a.stage = 'contacted'; } } note(T('Noté dans l’historique.', 'Noted in the history.')); closeSheet(); render(); }), btn(T('Fermer', 'Close'), '', closeSheet)));
    s.style.width = '520px'; run();
  }

  /* ---------- Portails : cartes à gauche, navigateur intégré à droite ---------- */
  function fakePage(name) {
    const base = [[T('T3 lumineux avec balcon', 'Bright 3-room flat with balcony'), 'Vence', 2050, 68, 3, 1, true, 'under10'], [T('T4 avec terrasse', '4-room flat with terrace'), 'Cagnes-sur-Mer', 2260, 84, 4, 2, true, 'from10to20'], [T('Maison 3 pièces et jardin', '3-room house and garden'), 'Tourrettes-sur-Loup', 2190, 76, 3, 0, null, 'over20']];
    return base.map(([ti, city, rent, s, r, fl, elev, out]) => ({ ti: ti + ', ' + city, city, rent, s, r, fl, elev, out, src: name }));
  }
  function browserPane() {
    const b = st.browser, pane = E('div', 'hz-brw');
    const tb = E('div', 'hz-btb', h('button', { class: 'hz-ib', 'aria-label': T('Précédente', 'Back'), onclick: () => { if (b?.item != null) { b.item = null; render(); } } }, ic('back', 14)), h('button', { class: 'hz-ib', 'aria-label': T('Suivante', 'Forward') }, ic('fwd', 14)),
      h('button', { class: 'hz-ib', 'aria-label': T('Recharger', 'Reload'), onclick: () => render() }, ic('reload', 14)),
      h('input', { class: 'hz-in addr', placeholder: T('Adresse ou recherche d’un portail', 'Portal address or search'), value: b ? (b.item != null ? `${b.dom}/annonce/${1000 + b.item}` : `${b.dom}/location/vence`) : '', readonly: true }));
    const isItem = b && b.item != null;
    const bar = E('div', 'hz-bbar', btn(T('Ajouter cette annonce', 'Add this listing'), 'amb', () => importItems([b.page[b.item]], true), { disabled: !isItem, title: T('Ajouter aux annonces l’annonce ouverte dans le navigateur, sans les annonces similaires de la page.', 'Add the listing open in the browser to your listings, without the similar listings on the page.') }),
      btn(T('Importer cette page', 'Import this page'), '', () => importItems(isItem ? [b.page[b.item]] : b.page), { disabled: !b, title: T('Ajouter toutes les annonces d’une page de résultats.', 'Add every listing on a results page.') }),
      btn(T('Surveiller cette recherche', 'Watch this search'), '', () => { if (!D.watched.some(x => x[0] === b.name + T(' · recherche', ' · search'))) D.watched.push([b.name + T(' · recherche', ' · search'), true, 0]); note(T('Recherche surveillée : elle sera relue toutes les 3 heures.', 'Search watched: it will be re-read every 3 hours.')); render(); }, { disabled: !b || isItem }));
    let body;
    if (!b) body = E('div', 'hz-bempty', ic('globe', 34), h('b', {}, T('Ouvrez un portail', 'Open a portal')), E('p', '', T('Choisissez un portail à gauche, lancez votre recherche, puis « Importer cette page » : toutes les annonces affichées rejoignent HORIZONs, filtrées et dédoublonnées.', 'Choose a portal on the left, run your search, then “Import this page”: every listing shown joins HORIZONs, filtered and de-duplicated.')));
    else if (isItem) { const x = b.page[b.item]; body = E('div', 'hz-web', E('div', 'wh', h('b', {}, b.name), E('span', '', T('page fictive', 'fictional page'))), E('div', 'wph', ic('home', 40)), h('h4', {}, x.ti), h('p', { class: 'wpr' }, eur(x.rent) + T(' / mois CC', ' / month incl.')), h('p', {}, `${x.s} m² · ${T(x.r + ' pièces', x.r + ' rooms')} · ${floorTxt(x.fl)}${x.elev ? T(' avec ascenseur', ' with lift') : ''}`)); }
    else body = E('div', 'hz-web', E('div', 'wh', h('b', {}, b.name), E('span', '', T('Location · Vence et alentours · page fictive', 'Rentals · Vence area · fictional page'))),
      b.page.map((x, i) => h('button', { class: 'wr', onclick: () => { b.item = i; render(); } }, E('div', 'hz-wt', ic('home', 22)), E('div', '', h('b', {}, x.ti), E('span', '', `${eur(x.rent)} · ${x.s} m² · ${T(x.r + ' pièces', x.r + ' rooms')}`)))));
    pane.append(tb, bar, body);
    return pane;
  }
  function importItems(items, single) {
    let nw = 0, up = 0;
    items.forEach(x => {
      const ex = D.ls.find(l => l.ti === x.ti);
      if (ex) { up++; return; }
      nw++; SRC['p_' + x.src] = x.src; D.ls.unshift({ id: D.id(), ...x, src: 'p_' + x.src, ch: 0, furn: false, fees: false, park: 1, cel: null, trip: 25, now: true, age: 0, t: Date.now(), seen: false, hidden: false, desc: T(`Annonce importée depuis ${x.src} dans le navigateur intégré.`, `Listing imported from ${x.src} in the built-in browser.`) });
    });
    note(single && nw ? T('Annonce ajoutée à vos annonces.', 'Listing added to your listings.') : single ? T('Cette annonce était déjà listée : ses informations sont mises à jour.', 'This listing was already listed: its details have been updated.')
      : T(`${items.length} annonces lues : ${nw} nouvelles, ${up} mises à jour, 0 déjà reçues d’un autre portail.`, `${items.length} listings read: ${nw} new, ${up} updated, 0 already received from another portal.`));
    render();
  }
  function portals() {
    const openP = name => { st.browser = { name, dom: name.toLowerCase().replace(/[^a-z]/g, '') + '.example', page: fakePage(name), item: null }; render(); };
    const left = E('div', 'hz-pcol',
      mod('globe', T('Portails', 'Portals'), T('Pour recevoir les nouvelles annonces sans rien faire : sur chaque portail, lancez une recherche avec vos critères puis « Créer une alerte ». Les alertes arrivent dans Mail et sont importées seules.', 'To get new listings without lifting a finger: on each portal, run a search with your criteria then “Create an alert”. Alerts arrive in Mail and are imported automatically.'), null,
        D.portals.map(([n, c]) => E('div', 'hz-prow', E('div', 'tx', h('b', {}, n), c ? E('span', 'ok', ic('ok', 13), pl(c, T('%d alerte reçue', '%d alert received'), T('%d alertes reçues', '%d alerts received'))) : E('span', 'wn', T('Aucune alerte reçue : créez-en une', 'No alert received: create one'))), btn(T('Ouvrir', 'Open'), 'ter sm', () => openP(n))))),
      mod('pin', T('Portails par commune', 'Portals by town'), T('HORIZONs lit ParuVendu, SuperImmo et Citya commune par commune dans votre zone, toutes les 3 heures, une page à la fois et selon les règles de chaque site.', 'HORIZONs reads ParuVendu, SuperImmo and Citya town by town in your area, every 3 hours, one page at a time and following each site’s rules.'), null,
        D.communes.map(c => E('div', 'hz-prow', h('button', { class: 'hz-tg' + (c[1] ? ' on' : ''), 'aria-label': c[0], onclick: () => { c[1] = !c[1]; render(); } }), E('div', 'tx', h('b', {}, c[0]), E('span', 'm', pl(K.zone.cities.length, T('%d commune de la zone', '%d town in your area'), T('%d communes de la zone', '%d towns in your area')))), h('button', { class: 'hz-ib', 'aria-label': T('Ouvrir', 'Open'), onclick: () => openP(c[0]) }, ic('ext', 13))))),
      mod('doc', T('Agences de votre secteur', 'Agencies in your area'), T('HORIZONs cherche les agences immobilières de vos communes (OpenStreetMap et répertoire officiel des entreprises) et teste leur site : s’il autorise la lecture automatique et que ses annonces de location sont lisibles, il est surveillé comme vos recherches.', 'HORIZONs looks up the estate agencies of your towns (OpenStreetMap and the official business register) and tests their website: if it allows automated reading and its rental listings are readable, it is watched like your searches.'), null,
        E('div', 'hz-col2', btn(T('Chercher de nouvelles agences', 'Look for new agencies'), 'pri', () => note(T('6 agences trouvées ; 3 sites lisibles ajoutés aux recherches surveillées. (Démo : noms d’exemple.)', '6 agencies found; 3 readable sites added to watched searches. (Demo: example names.)'))), btn(T('Retester tous les sites', 'Retest every site'), 'ter', () => note(demoNote))),
        (st.showAllAg ? D.agencies : D.agencies.filter(a => a[2] === 'ok')).map(([n, c, s, k]) => E('div', 'hz-prow', E('div', 'tx', h('b', {}, n, E('span', 'm', ' ' + c)),
          s === 'ok' ? E('span', 'ok', pl(k, T('Lisible : %d annonce, surveillé', 'Readable: %d listing, watched'), T('Lisible : %d annonces, surveillé', 'Readable: %d listings, watched'))) : s === 'robots' ? E('span', 'wn', T('Le site interdit la lecture automatique', 'The site forbids automated reading')) : s === 'noPage' ? E('span', 'm', T('Pas de page des locations trouvée', 'No rentals page found')) : E('span', 'm', T('Page des locations trouvée, mais aucune annonce lisible', 'Rentals page found, but no readable listing'))),
          h('button', { class: 'hz-ib', 'aria-label': T('Ouvrir', 'Open'), onclick: () => openP(n.replace(/ \(.*\)/, '')) }, ic('ext', 13)))),
        h('button', { class: 'hz-link', onclick: () => { st.showAllAg = !st.showAllAg; render(); } }, st.showAllAg ? T('Seulement les sites lisibles', 'Only readable sites') : T(`Voir les ${D.agencies.length} agences`, `Show all ${D.agencies.length} agencies`))),
      mod('eye', T('Recherches surveillées', 'Watched searches'), T('Les recherches que vous surveillez sont relues toutes les 3 heures. HORIZONs respecte les règles de chaque site (robots.txt) et s’arrête dès qu’un site demande une vérification anti-robot.', 'Watched searches are re-read every 3 hours. HORIZONs follows each site’s rules (robots.txt) and stops as soon as a site asks for a bot check.'), null,
        E('div', 'hz-prow', E('div', 'tx', h('b', {}, T('Relire automatiquement toutes les 3 heures', 'Re-read automatically every 3 hours'))), sw(st.autoWatch, () => { st.autoWatch = !st.autoWatch; render(); }, T('Relire automatiquement', 'Re-read automatically'))),
        D.watched.map((x, i) => E('div', 'hz-prow', h('button', { class: 'hz-tg' + (x[1] ? ' on' : ''), 'aria-label': x[0], onclick: () => { x[1] = !x[1]; render(); } }), E('div', 'tx', h('b', {}, x[0]), x[2] || x[1] ? E('span', 'ok', T(`${x[2]} annonces lues (${fshort(Date.now())})`, `${x[2]} listings read (${fshort(Date.now())})`)) : E('span', 'm', T('Pas encore relue', 'Not read yet'))),
          h('button', { class: 'hz-ib', 'aria-label': T('Corbeille', 'Trash'), onclick: () => { D.watched.splice(i, 1); render(); } }, ic('trash', 13)))),
        E('div', 'hz-col2', btn(T('Relire maintenant', 'Re-read now'), '', refresh, { disabled: st.busy }))),
      mod('list', T('Vos critères', 'Your criteria'), T('À reporter dans les recherches et les alertes des portails.', 'To copy into the portals’ searches and alerts.'), null,
        h('ul', { class: 'hz-bul' }, h('li', {}, K.zone.cities.join(', ')), h('li', {}, T(`Loyer jusqu’à ${eur(K.rent.v)} charges comprises`, `Rent up to ${eur(K.rent.v)} including charges`)), h('li', {}, T(`Au moins ${K.surface.v} m²`, `At least ${K.surface.v} m²`)), h('li', {}, T(`De ${K.rooms.min} à ${K.rooms.max} pièces`, `${K.rooms.min} to ${K.rooms.max} rooms`)), h('li', {}, K.furnished.v ? T('Meublé', 'Furnished') : T('Non meublé', 'Unfurnished')))));
    return E('div', 'hz-portals', left, browserPane());
  }

  /* ---------- Sites non lus ---------- */
  const UG = () => [['blocked', T('Vérification anti-robot', 'Bot check'), 'warn', 'dg'], ['robots', T('Interdits par robots.txt', 'Blocked by robots.txt'), 'ban', 'wn'], ['empty', T('Aucune annonce lue', 'No listing read'), 'circle', ''], ['no_page', T('Page des locations introuvable', 'Rentals page not found'), 'q', '']];
  const UD = u => ({ blocked: T('Page de vérification à la dernière lecture', 'Verification page on the last read'), robots: u.portal ? T('Lecture automatique interdite', 'Automated reading forbidden') : T('Le site interdit la lecture automatique', 'The site forbids automated reading'), empty: T('Page lue, aucune annonce reconnue', 'Page read, no listing recognised'), no_page: T('Aucun lien vers des locations sur l’accueil', 'No link to rentals on the home page') }[u.grp]);
  function unreadView() {
    const tabs = [['todo', T('À consulter', 'To check')], ['seen', T('Consultés', 'Checked')], ['hidden', T('Masqués', 'Hidden')]];
    const q = st.uq.trim().toLowerCase(), xs = D.unread.filter(u => u.state === st.uTab && (!q || (u.name + ' ' + u.dom + ' ' + (u.city || '')).toLowerCase().includes(q)));
    const list = E('div', 'hz-ulist');
    if (!xs.length) list.append(E('p', 'hz-m', T('Aucun site ici.', 'No site here.')));
    UG().forEach(([g, title, ico, cls]) => {
      const gs = xs.filter(u => u.grp === g); if (!gs.length) return;
      list.append(E('div', 'hz-ugh', ic(ico, 13, cls), E('span', '', title), E('span', 'fl'), E('span', 'n', String(gs.length))));
      gs.forEach(u => list.append(E('div', 'hz-urow', h('b', {}, u.name), u.city ? E('span', 'm', u.city) : null, u.portal ? tag(T('Portail', 'Portal'), 'mini') : null, E('span', 'dom', u.dom),
        E('span', 'why', UD(u) + ' · ' + T('le ', 'on ') + fshort(u.t)), h('button', { class: 'hz-ib more', 'aria-label': '…', onclick: e => popMenu(e.currentTarget, [
          [T('Ouvrir dans le navigateur', 'Open in the browser'), () => { u.state = u.state === 'todo' ? 'seen' : u.state; st.browser = { name: u.name, dom: u.dom, page: fakePage(u.name), item: null }; go('portals'); }],
          [u.state === 'seen' ? T('Remettre à consulter', 'Back to check') : T('Marquer comme consulté', 'Mark as checked'), () => { u.state = u.state === 'seen' ? 'todo' : 'seen'; render(); }],
          [u.state === 'hidden' ? T('Ne plus masquer', 'Unhide') : T('Masquer', 'Hide'), () => { u.state = u.state === 'hidden' ? 'todo' : 'hidden'; render(); }]]) }, '…'))));
    });
    return E('div', 'hz-view hz-scroll hz-pad', h('h1', { class: 'hz-h1' }, T('Sites non lus', 'Unread sites')), E('p', 'hz-m intro', T('Le moteur n’a pas su lire les annonces de ces sites. Ouvrez-les ici pour ajouter à la main celles qui vous intéressent.', 'The engine could not read the listings on these sites. Open them here and add the ones you want by hand.')),
      E('div', 'hz-tabs', tabs.map(([k, l]) => h('button', { class: 'hz-chip' + (st.uTab === k ? ' on' : ''), onclick: () => { st.uTab = k; render(); } }, l, h('i', {}, String(D.unread.filter(u => u.state === k).length))))),
      h('input', { class: 'hz-in wide', placeholder: T('Rechercher un site', 'Search for a site'), value: st.uq, oninput: e => { st.uq = e.target.value; const p = e.target.selectionStart; render(); const i = main.querySelector('.hz-in.wide'); i.focus(); i.setSelectionRange(p, p); } }), list);
  }
  async function retestUnread() {
    st.retesting = true; render(); await wait(1400); if (!alive()) return; st.retesting = false;
    const u = D.unread.find(x => x.grp === 'no_page' && x.state !== 'hidden');
    if (u) { D.unread.splice(D.unread.indexOf(u), 1); D.watched.push([u.name, true, 2]); note(T(`${u.name} est désormais lisible : ajouté aux recherches surveillées.`, `${u.name} is now readable: added to watched searches.`)); }
    else note(T('Aucun changement : ces sites restent illisibles pour le moteur.', 'No change: the engine still cannot read these sites.'));
    render();
  }

  /* ---------- Suivi ---------- */
  function pipeline() {
    const cols = STAGES().slice(0, 5), open_ = D.apps.filter(a => !CLOSED.includes(a.stage)), closed = D.apps.filter(a => CLOSED.includes(a.stage));
    const card = a => { const l = get(a.lid), late = a.remind && a.fu != null && sod(a.fu) <= sod(Date.now()); return h('button', { class: 'hz-card' + (st.selApp === a.lid ? ' sel' : ''), onclick: () => { st.selApp = a.lid; render(); } }, h('b', {}, l.ti), E('div', 'm', [l.rent != null ? eur(l.rent) : null, l.s != null ? nf(l.s) + ' m²' : null, l.city].filter(Boolean).join(' · ')), a.remind && a.fu != null ? E('div', 'bell' + (late ? ' late' : ''), ic('bell', 13), fday(a.fu)) : null); };
    const board = E('div', 'hz-board', cols.map(([k, n]) => { const xs = open_.filter(a => a.stage === k); return E('div', 'hz-col', E('div', 'hd', `${n} (${xs.length})`), xs.map(card)); }),
      E('div', 'hz-col cl', h('button', { class: 'hd hz-b ter sm', style: { justifyContent: 'flex-start' }, onclick: () => { st.showClosed = !st.showClosed; render(); } }, `${st.showClosed ? '⌄' : '›'} ${T('Terminées', 'Closed')} (${closed.length})`), st.showClosed ? closed.map(card) : null));
    if (!D.apps.length) return E('div', 'hz-view', E('div', 'hz-det', E('div', 'none', T('Dans Annonces, choisissez une annonce puis « Ajouter au suivi » : elle apparaît ici, et vous la faites avancer d’étape en étape.', 'In Listings, choose a listing then “Add to follow-up”: it appears here and you move it from step to step.'))));
    const a = appOf(st.selApp);
    return E('div', 'hz-view', h('div', { style: { display: 'flex', flex: 1, minHeight: 0 } }, board, a ? apDetail(a) : null));
  }
  function apDetail(a) {
    const l = get(a.lid), order = STAGES().slice(0, 5).map(s => s[0]), next = order[order.indexOf(a.stage) + 1];
    const setStage = k => { a.hist.push({ t: Date.now(), txt: stName(k) }); a.stage = k; render(); };
    const ta = h('textarea', { class: 'hz-ta', rows: 4, oninput: e => { a.notes = e.target.value; } }); ta.value = a.notes;
    return E('aside', 'hz-apd', h('h3', { class: 'hz-h2' }, l.ti), E('div', 'hz-s', [l.rent != null ? eur(l.rent) : null, l.city].filter(Boolean).join(' · ')),
      E('div', 'hz-fld', h('label', {}, T('Étape', 'Stage')), sel(STAGES(), a.stage, setStage)), next ? btn(T('Étape suivante : ', 'Next stage: ') + stName(next), 'pri', () => setStage(next)) : null,
      E('div', 'hz-fld', h('label', {}, T('Relance', 'Follow-up')), E('div', 'hz-line', sw(a.remind, () => { a.remind = !a.remind; if (a.remind && a.fu == null) a.fu = day(3); render(); }, T('Me rappeler de relancer', 'Remind me to follow up')), E('span', '', T('Me rappeler de relancer', 'Remind me to follow up')),
        a.remind ? h('input', { class: 'hz-in', type: 'date', value: a.fu != null ? iso(a.fu) : '', onchange: e => { a.fu = fromIso(e.target.value); render(); } }) : null), a.remind ? E('span', 'hz-s', T('Une notification vous le rappellera ce jour-là à 9 h.', 'A notification will remind you on that day at 9 am.')) : null),
      E('div', 'hz-fld', h('label', {}, T('Notes', 'Notes')), ta, E('span', 'hz-s', T('Enregistrées automatiquement.', 'Saved automatically.'))),
      E('div', 'hz-fld', h('label', {}, T('Historique', 'History')), E('div', 'hz-hist', [...a.hist].reverse().map(x => E('div', '', h('time', {}, fshort(x.t)), h('span', {}, x.txt))))),
      E('div', 'hz-line', btn(T('Voir l’annonce', 'See the listing'), '', () => { st.sel = l.id; st.tab = 'toSee'; go('listings'); }), btn(T('Rédiger un message', 'Draft a message'), '', () => draftSheet(l, a.stage === 'dossierSent' ? 'follow' : a.stage === 'spotted' ? 'first' : 'visit'))));
  }

  /* ---------- Critères ---------- */
  function criteria() {
    const ev = evals(), shown = D.ls.filter(l => !l.hidden), N = shown.length, c = { retained: 0, toCheck: 0, rejected: 0 }; shown.forEach(l => c[ev.get(l.id).verdict]++);
    const impact = k => { const m = (K[k] || {}).m ?? (k.startsWith('travel') ? K.places.find(p => 'travel' + p.id === k)?.m : K.custom.find(x => 'custom' + x.id === k)?.m); if (m === 'ignored') return null; let f = 0, u = 0, ok = 0;
      shown.forEach(l => { const r = ev.get(l.id).rows.find(x => x.k === k); if (r) { if (r.st === 'failed') f++; else if (r.st === 'unknown') u++; else ok++; } });
      const tail = u ? T(` · ${u} à vérifier`, ` · ${u} to check`) : '';
      return m === 'required' ? (f ? E('span', 'hz-imp dg', pl(f, T('Écarte %d annonce', 'Rejects %d listing'), T('Écarte %d annonces', 'Rejects %d listings')) + tail) : E('span', 'hz-imp', T('N’écarte aucune annonce', 'Rejects no listing') + tail))
        : E('span', 'hz-imp ok', T(`Respecté par ${ok} annonce${ok > 1 ? 's' : ''} sur ${N}`, `Met by ${ok} listing${ok > 1 ? 's' : ''} of ${N}`) + tail); };
    const num = (o, f, w = 64) => h('input', { class: 'hz-in num', type: 'number', value: o[f], style: { width: w + 'px' }, onchange: e => { o[f] = +e.target.value || 0; render(); } });
    const star = o => h('button', { class: 'hz-star' + (o.prio ? ' on' : ''), title: T('Prioritaire : ce souhait compte double dans le classement.', 'Priority: this wish counts double in the ranking.'), onclick: () => { o.prio = !o.prio; render(); } }, ic('star', 13), T('Prioritaire', 'Priority'));
    const row = (k, o, name, val, opts = {}) => { const ign = o.m === 'ignored';
      return E('div', 'hz-cr' + (ign ? ' ign' : ''), E('div', 'top', h('b', {}, name), opts.noImp ? null : impact(k), E('span', 'fl'), o.m === 'desired' && opts.prio ? star(o) : null, seg(IMP(), o.m, v => { o.m = v; render(); }, 'lv'), opts.del || null),
        E('div', 'val', ...[].concat(val)), ign ? E('div', 'hz-s', T('Critère ignoré : choisissez « Indispensable » ou « Souhaité » pour le modifier.', 'Criterion ignored: choose “Must have” or “Nice to have” to edit it.')) : null); };
    const zoneImp = impact('zone');
    const placeName = h('input', { class: 'hz-in', placeholder: T('Nom du lieu', 'Place name') }), placeAddr = h('input', { class: 'hz-in grow', placeholder: T('Adresse', 'Address') }), placeMax = h('input', { class: 'hz-in num', type: 'number', value: 30, style: { width: '56px' } });
    const custom = h('input', { class: 'hz-in grow', placeholder: T('Ex. : Le logement est-il au calme ?', 'E.g. Is the home quiet?') });
    const addCustom = () => { const q = custom.value.trim(); if (!q) return; K.custom.push({ id: D.id(), q, m: 'desired' }); render(); };
    return E('div', 'hz-view hz-scroll hz-pad', h('h1', { class: 'hz-h1' }, T('Critères', 'Criteria')),
      E('p', 'hz-m intro', T('Indiquez ce que vous cherchez. « Indispensable » écarte une annonce qui ne convient pas, « Souhaité » la fait monter dans le classement, « Indifférent » n’en tient pas compte. Une valeur laissée vide ne limite rien.', 'Tell us what you are looking for. “Must have” rejects a listing that does not fit, “Nice to have” ranks it higher, “Doesn’t matter” ignores it. A value left empty limits nothing.')),
      E('div', 'hz-sum', E('div', 'l1', h('b', {}, T(`Sur ${N} annonces reçues (hors masquées) :`, `Out of ${N} listings received (hidden ones excluded):`)), E('span', 'dot ok', T(`${c.retained} retenues`, `${c.retained} retained`)), E('span', 'dot wn', T(`${c.toCheck} à vérifier`, `${c.toCheck} to check`)), E('span', 'dot dg', T(`${c.rejected} écartées`, `${c.rejected} rejected`))),
        E('div', 'l2', E('span', '', T('Analyse des textes : à jour', 'Text analysis: up to date')), E('span', '', T('Trajets : à jour', 'Trips: up to date'))),
        E('div', 'l3', h('b', {}, T('Tolérance', 'Tolerance')), seg([[0, T('Stricte', 'Strict')], [5, T('5 %', '5%')], [10, T('10 %', '10%')]].map(([k, l]) => [String(k), l]), String(K.tol), v => { K.tol = +v; render(); }, 'tol'),
          E('span', 'hz-m', K.tol ? T('Une annonce qui rate un seul critère chiffré de cet écart passe « À vérifier ».', 'A listing that misses a single numeric criterion by this margin goes to “To check”.') : T('Une annonce qui dépasse une limite, même d’un euro, est écartée.', 'A listing over a limit, even by one euro, is rejected.')))),
      mod('pin', T('Localisation', 'Location'), T('Une annonce convient si elle se trouve dans l’une des communes ou dans le rayon (l’un des deux suffit).', 'A listing fits if it is in one of the towns or within the radius (either is enough).'), zoneImp,
        row('zone', K.zone, CNAME().zone, [E('div', 'hz-cities', K.zone.cities.map(ct => h('button', { class: 'hz-city', onclick: () => { K.zone.cities.splice(K.zone.cities.indexOf(ct), 1); render(); } }, ct, ' ×'))),
          sel([['', T('Ajouter une commune', 'Add a town')], ...CITIES.filter(ct => !K.zone.cities.includes(ct)).map(ct => [ct, ct])], '', v => { if (v) { K.zone.cities.push(v); render(); } })], { noImp: true }),
        row('radius', K.radius, CNAME().radius, [T('Dans un rayon de', 'Within'), num(K.radius, 'v', 52), T('km autour de', 'km of'), h('input', { class: 'hz-in', value: 'Vence', readonly: true, style: { width: '160px' } }), ic('ok', 15, 'okc')], { prio: true, noImp: true })),
      mod('euro', T('Budget', 'Budget'), T('Loyer charges comprises, tel qu’indiqué dans l’annonce.', 'Rent including charges, as stated in the listing.'), null,
        row('rent', K.rent, CNAME().rent, [T('Jusqu’à', 'Up to'), num(K.rent, 'v', 76), T('€ par mois', '€ a month')]),
        row('fees', K.fees, CNAME().fees, [T('Pas de frais d’agence à la charge du locataire', 'No agency fees payable by the tenant')])),
      mod('home', T('Logement', 'Home'), T('Taille, ameublement et date d’entrée.', 'Size, furnishing and move-in date.'), null,
        row('surface', K.surface, CNAME().surface, [T('Au moins', 'At least'), num(K.surface, 'v'), 'm²']),
        row('rooms', K.rooms, CNAME().rooms, [T('De', 'From'), num(K.rooms, 'min', 44), T('à', 'to'), num(K.rooms, 'max', 44), T('pièces', 'rooms')]),
        row('furnished', K.furnished, CNAME().furnished, [seg([['n', T('Non meublé', 'Unfurnished')], ['y', T('Meublé', 'Furnished')]], K.furnished.v ? 'y' : 'n', v => { K.furnished.v = v === 'y'; render(); }, 'pick')]),
        row('avail', K.avail, CNAME().avail, [T('Libre immédiatement', 'Available immediately')])),
      mod('sun', T('Extérieur et confort', 'Outdoor and comfort'), T('Repérés dans le texte des annonces par Jev (clé à saisir dans Réglages).', 'Spotted in listing texts by Jev (key to enter in Settings).'), null,
        row('outdoor', K.outdoor, CNAME().outdoor, [T('Au moins', 'At least'), num(K.outdoor, 'v', 52), T('m² de jardin, terrasse ou balcon', 'm² of garden, terrace or balcony')], { prio: true }),
        row('floor', K.floor, CNAME().floor, [T('Ascenseur au-delà du', 'Elevator above floor'), num(K.floor, 'v', 44), T('étage', ''), E('label', 'hz-cb', h('input', { type: 'checkbox', checked: K.floor.garden, onchange: e => { K.floor.garden = e.target.checked; render(); } }), T('Le rez-de-chaussée convient s’il donne sur un jardin', 'Ground floor is fine if it opens onto a garden'))], { prio: true }),
        row('parking', K.parking, CNAME().parking, [T('Au moins', 'At least'), num(K.parking, 'v', 44), T('place(s) de parking ou garage', 'parking space(s) or garage')], { prio: true }),
        row('cellar', K.cellar, CNAME().cellar, [T('Cave ou cellier', 'Cellar or storage room')], { prio: true })),
      mod('car', T('Trajets', 'Trips'), T(`Durée en voiture depuis le centre de la commune de l’annonce, arrivée à ${K.arrival} un jour de semaine. Ajoutez les lieux qui comptent : école, travail, famille…`, `Driving time from the centre of the listing’s town, arriving at ${K.arrival} on a weekday. Add the places that matter: school, work, family…`),
        E('span', 'hz-arr', T('Arrivée à', 'Arrive at'), h('input', { class: 'hz-in', value: K.arrival, maxlength: 5, onchange: e => { const m = /^(\d{1,2})[:h.]?(\d{2})$/.exec(e.target.value.trim()); K.arrival = m && +m[1] < 24 && +m[2] < 60 ? m[1].padStart(2, '0') + ':' + m[2] : K.arrival; render(); } }), T('en semaine', 'on weekdays')),
        K.places.map(p => row('travel' + p.id, p, T(`Trajet vers ${p.name}`, `Trip to ${p.name}`), [T('Au plus', 'At most'), num(p, 'v', 52), T('min en voiture jusqu’à', 'min by car to'), h('input', { class: 'hz-in', value: p.addr, readonly: true, style: { width: '230px' } }), ic('ok', 15, 'okc')],
          { del: h('button', { class: 'hz-ib', 'aria-label': T('Supprimer', 'Delete'), onclick: () => { K.places.splice(K.places.indexOf(p), 1); render(); } }, ic('trash', 13)) })),
        E('div', 'hz-addrow', ic('plus', 15, 'acc'), placeName, placeAddr, T('Au plus', 'At most'), placeMax, 'min', btn(T('Ajouter le lieu', 'Add place'), '', () => { const n = placeName.value.trim(); if (!n) return; K.places.push({ id: D.id(), name: n, addr: placeAddr.value.trim() || n, m: 'desired', v: +placeMax.value || 30, off: 4 + (n.length % 9) }); note(T('Trajets calculés avec Plans (démo : durées d’exemple).', 'Trips computed with Maps (demo: example durations).')); render(); }))),
      mod('chat', T('Vos critères', 'Your criteria'), T('Tout ce qui compte pour vous : posez une question en oui ou non, Jev la vérifie dans le texte de chaque annonce.', 'Anything that matters to you: ask a yes/no question, Jev checks it in each listing’s text.'), null,
        K.custom.map(x => row('custom' + x.id, x, x.q, [], { del: h('button', { class: 'hz-ib', 'aria-label': T('Supprimer', 'Delete'), onclick: () => { K.custom.splice(K.custom.indexOf(x), 1); render(); } }, ic('trash', 13)) })),
        E('div', 'hz-addrow', ic('plus', 15, 'acc'), custom, btn(T('Ajouter', 'Add'), '', addCustom)),
        E('div', 'hz-s', T('Exemples : proche d’une gare, lumineux, sans travaux à prévoir, animaux acceptés.', 'Examples: near a station, bright, no work needed, pets allowed.'))));
  }

  /* ---------- Dossier ---------- */
  const done = (p, k, n) => p.docs.filter(d => d.k === k && !(d.exp && sod(d.exp) < sod(Date.now()))).length >= n;
  const nDone = p => KINDS().filter(([k, , n]) => done(p, k, n)).length;
  function dossier() {
    const view = E('div', 'hz-view hz-scroll hz-pad');
    const DL = k => ({ identity: T('Carte d’identité', 'ID card'), address: T('Quittance de loyer', 'Rent receipt'), job: T('Attestation employeur', 'Employer letter'), pay: T('Bulletin de salaire', 'Payslip'), tax: T('Avis d’imposition', 'Tax notice'), rib: 'RIB' }[k]);
    const person = p => {
      const dk = ([k, label, n]) => { const ds = p.docs.filter(d => d.k === k), ok = done(p, k, n), cls = ok ? 'ok' : ds.length ? 'part' : 'miss';
        return E('div', 'hz-dk', E('div', 'l', E('span', 'hz-dot ' + cls), E('span', 'nm', label), n > 1 ? h('small', {}, `${ds.length}/${n}`) : null, btn(T('Ajouter', 'Add'), 'ter sm', () => { p.docs.push({ k, label: DL(k), date: Date.now(), exp: k === 'identity' ? day(1800) : null }); render(); })),
          ds.map(d => E('div', 'hz-df', ic('doc', 14), E('span', 'fn', h('b', {}, d.label), fshort(d.date) + ' ' + new Date(d.date).getFullYear(), d.exp ? '  ' + T('valable jusqu’au ', 'valid until ') + fday(d.exp) : ''), btn(T('Aperçu', 'Preview'), 'lnk sm', () => previewSheet(d)), btn(T('Retirer', 'Remove'), 'lnk sm', () => { p.docs.splice(p.docs.indexOf(d), 1); render(); })))); };
      const n = nDone(p);
      const card = mod(p.role === 'tenant' ? 'user' : 'users', p.name, T('Glissez un fichier sur une ligne pour l’ajouter.', 'Drag a file onto a row to add it.'),
        E('span', 'hz-pcr', E('span', 'role', ROLE(p.role)), E('span', 'cnt' + (n === 6 ? ' ok' : ''), T(`${n} pièces sur 6`, `${n} of 6 documents`)), h('button', { class: 'hz-ib', 'aria-label': T('Corbeille', 'Trash'), onclick: () => { D.people.splice(D.people.indexOf(p), 1); render(); } }, ic('trash', 13))),
        KINDS().map(dk), OPTK().map(([, l]) => E('div', 'hz-dk', E('div', 'l', E('span', 'hz-dot'), E('span', 'nm', l), E('span', 'hz-opt', T('Facultatif', 'Optional')), btn(T('Ajouter', 'Add'), 'ter sm', () => note(demoNote))))));
      card.querySelector('.hint').classList.add('mute');
      return card;
    };
    const apps = D.apps.filter(a => !CLOSED.includes(a.stage));
    const fl = get(st.dossierListing) || get(apps[0]?.lid);
    view.append(h('h1', { class: 'hz-h1' }, T('Dossier', 'Application file')),
      E('p', 'hz-m intro', T('Les pièces justificatives de chaque personne du foyer, chiffrées sur ce Mac, pour préparer un dossier de location en un clic.', 'The supporting documents of each household member, encrypted on this Mac, to prepare a rental application in one click.')),
      E('div', 'hz-grid', D.people.map(person),
        mod('doc', T('Générer le dossier', 'Generate the file'), T('Un PDF avec une page de garde et vos pièces valides, chacune marquée « Document exclusivement destiné à la location du logement … ».', 'A PDF with a cover page and your valid documents, each marked “Document intended exclusively for the rental of the property …”.'), null,
          apps.length ? sel(apps.map(a => [String(a.lid), get(a.lid).ti]), String(fl.id), v => { st.dossierListing = +v; render(); }) : E('span', 'hz-m', T('Suivez d’abord une annonce (écran Annonces) pour générer son dossier.', 'Follow a listing first (Listings screen) to generate its file.')),
          center(btn(T('Préparer le dossier', 'Prepare the file'), 'pri', () => pdfSheet(fl), { disabled: !apps.length }))),
        mod('lock', T('Vérifier la demande d’un bailleur', 'Check a landlord’s request'), T('Collez la liste des pièces demandées : HORIZONs signale celles que la loi interdit d’exiger.', 'Paste the list of requested documents: HORIZONs flags those the law forbids a landlord to require.'), null, reqBox(),
          E('p', 'hz-s', T('Liste des pièces fixée par le décret 2015-1437 : un bailleur ne peut pas en exiger d’autres. Les bulletins de plus de 3 mois et les pièces périmées sont signalés.', 'List of documents set by decree 2015-1437: a landlord cannot require any others. Payslips older than 3 months and expired documents are flagged.'))),
        mod('chat', T('Présentation du foyer', 'Household introduction'), T('Quelques lignes pour vos messages aux agences : qui vous êtes, votre situation, garant, disponibilités pour visiter.', 'A few lines for your messages to agencies: who you are, your situation, guarantor, availability for visits.'), null,
          (() => { const t = h('textarea', { class: 'hz-ta', rows: 4, oninput: e => { st.profile = e.target.value; } }); t.value = st.profile; return t; })())));
    return view;
  }
  function reqBox() {
    const ta = h('textarea', { class: 'hz-ta', rows: 3, oninput: e => { st.request = e.target.value; } }); ta.value = st.request;
    const out = E('div', '');
    const run = () => { const hits = FORB().filter(([re]) => re.test(ta.value)); out.replaceChildren(hits.length ? E('div', 'hz-forb', h('b', {}, T('Pièces que le bailleur ne peut pas exiger :', 'Documents the landlord cannot require:')), h('ul', {}, hits.map(x => h('li', {}, x[1])))) : E('div', 'hz-okbox', T('Aucune pièce interdite détectée dans cette demande.', 'No forbidden document detected in this request.'))); };
    return E('div', '', ta, center(btn(T('Vérifier', 'Check'), '', run)), out);
  }
  function previewSheet(d) {
    const s = sheet(h('h2', {}, d.label), E('div', 'hz-pdf', h('h3', {}, d.label), h('p', {}, T('Aperçu fictif d’une pièce du coffre. Le fichier original n’est ni modifié ni supprimé.', 'Fictional preview of a vault document. The original file is neither modified nor deleted.')), h('p', {}, fday(d.date))), E('div', 'hz-bt', btn(T('Fermer', 'Close'), '', closeSheet)));
    s.style.width = '440px';
  }
  function pdfSheet(l) {
    const people = D.people, miss = people.slice(0, 2).some(p => nDone(p) < 6), items = [];
    people.forEach(p => p.docs.filter(d => !(d.exp && sod(d.exp) < sod(Date.now()))).forEach(d => items.push(`${p.name.split(' ')[0]} : ${d.label}`)));
    const wm_ = T(`Document exclusivement destiné à la location du logement « ${l.ti} »`, `Document intended exclusively for the rental of the property “${l.ti}”`);
    const page = E('div', 'hz-pdf', E('div', 'wmk', Array.from({ length: 7 }, () => h('div', {}, wm_))), h('h3', {}, T('Dossier de location', 'Rental application')), h('p', {}, T('Logement : ', 'Property: ') + l.ti), h('p', {}, T('Généré le ', 'Generated on ') + fday(Date.now())), h('p', { style: { marginTop: '12px', fontWeight: 700 } }, T('Pièces jointes', 'Attached documents')), h('ol', {}, items.slice(0, 10).map(t => h('li', {}, t))));
    const s = sheet(h('h2', {}, T('Générer le dossier', 'Generate the file')), miss ? E('div', 'hz-banner', T('Des pièces obligatoires manquent ou sont périmées : le dossier sera incomplet.', 'Required documents are missing or expired: the file will be incomplete.')) : null, page,
      E('div', 'hz-bt', btn(T('Annuler', 'Cancel'), '', closeSheet), btn(T('Enregistrer le PDF', 'Save the PDF'), 'pri', () => { closeSheet(); note(T('Dossier enregistré : Dossier-location.pdf. ', 'File saved: Rental-application.pdf. ') + demoNote); })));
    s.style.width = '470px';
  }

  /* ---------- Réglages (deux colonnes), activation, À propos ---------- */
  const PROV = [['claude', 'Claude'], ['openai', 'OpenAI'], ['gemini', T('Google (Gemini) — gratuit', 'Google (Gemini) — free')], ['mistral', T('Mistral AI — gratuit', 'Mistral AI — free')], ['groq', T('Groq — gratuit', 'Groq — free')], ['openrouter', T('OpenRouter — gratuit', 'OpenRouter — free')], ['ollama', T('Ollama (local) — gratuit', 'Ollama (local) — free')]];
  function settings() {
    const S_ = st.set;
    const srow = (label, ctl, noteTxt) => E('div', 'hz-srow', E('div', 'r', h('b', {}, label), E('span', 'fl'), ctl), noteTxt ? E('div', 'hz-s', noteTxt) : null);
    const tg = (label, k) => E('div', 'hz-srow', E('div', 'r', h('b', { class: 'wrap' }, label), E('span', 'fl'), sw(S_[k], () => { S_[k] = !S_[k]; render(); }, label)));
    const general = mod('gear', T('Général', 'General'), null, null,
      srow(T('Apparence', 'Appearance'), seg([['dark', T('Sombre', 'Dark')], ['light', T('Clair (sable)', 'Light (sand)')], ['system', T('Système', 'System')]], S_.appearance, v => { S_.appearance = v; applyTone(); render(); }, 'pick')), E('div', 'hz-sep'),
      srow(T('Icône', 'Icon'), seg([['dock', 'Dock'], ['menubar', T('Barre de menus', 'Menu bar')], ['both', T('Les deux', 'Both')]], S_.icon, v => { S_.icon = v; render(); if (v !== 'dock') note(T('L’icône de HORIZONs est en haut de l’écran, dans la barre des menus.', 'The HORIZONs icon is at the top of the screen, in the menu bar.')); }, 'pick'),
        S_.icon !== 'dock' ? T('Un clic sur l’icône en haut de l’écran ouvre ou ferme la fenêtre, un clic droit affiche son menu. La veille continue quand la fenêtre est fermée.', 'Click the icon at the top of the screen to open or close the window, right-click it for its menu. Watching goes on while the window is closed.') : null), E('div', 'hz-sep'),
      tg(T('Ouvrir HORIZONs à l’ouverture de session (la veille des alertes continue)', 'Open HORIZONs at login (alert watching continues)'), 'login'),
      center(btn(T('Revoir la visite guidée', 'Replay the tour'), '', () => note(T('La visite guidée, commentée à voix haute, présente chaque écran. ', 'The guided tour, narrated aloud, presents each screen. ') + demoNote)), btn(T('Assistant', 'Assistant'), '', () => note(demoNote))));
    const mail = mod('mail', T('Alertes e-mail', 'E-mail alerts'), null, null,
      srow(T('Client mail', 'Mail app'), seg([['apple', 'Apple Mail'], ['mails', 'MAiLS']], S_.client, v => { S_.client = v; render(); }, 'pick')),
      S_.client === 'apple' ? E('div', 'hz-okl', ic('ok', 14), T('Apple Mail est lisible : les nouvelles alertes sont importées automatiquement.', 'Apple Mail is readable: new alerts are imported automatically.'))
        : E('div', 'hz-okl', ic('ok', 14), T('MAiLS est relié : les nouvelles alertes sont importées puis mises à la corbeille.', 'MAiLS is connected: new alerts are imported, then moved to the trash.')), E('div', 'hz-sep'),
      h('b', { class: 'strong' }, pl(D.ls.length, T('%d annonce importée', '%d listing imported'), T('%d annonces importées', '%d listings imported'))),
      E('div', 'hz-s', T('Dernière analyse : 4 e-mails de portails, 2 nouvelles annonces, 1 doublon, 1 mise à jour.', 'Last scan: 4 portal e-mails, 2 new listings, 1 duplicate, 1 updated.')),
      S_.client === 'apple' ? center(btn(T('Mettre à la corbeille les alertes déjà lues', 'Move read alerts to the trash'), '', () => note(T('7 alertes déjà importées mises à la corbeille de Mail. ', '7 already imported alerts moved to the Mail trash. ') + demoNote))) : null);
    const services = mod('sparkle', T('Services en ligne', 'Online services'), T('Facultatifs : sans eux, HORIZONs fonctionne, mais certains critères restent « à vérifier » et les messages s’écrivent à la main. Les clés restent dans le Trousseau de ce Mac.', 'Optional: without them HORIZONs still works, but some criteria stay “to check” and messages are written by hand. Keys stay in this Mac’s Keychain.'), null,
      E('div', 'hz-svc', E('div', 'r', h('b', {}, T('Analyse des annonces (Jev)', 'Listing analysis (Jev)')), E('span', 'ok', T('Clé enregistrée', 'Key saved')), E('span', 'fl'), h('button', { class: 'hz-link', onclick: () => note(demoNote) }, T('Obtenir une clé', 'Get a key'))),
        E('div', 'hz-s', T('Lit le texte de chaque annonce pour repérer extérieur, étage, parking, cave, meublé, frais d’agence, disponibilité et vos critères personnalisés.', 'Reads each listing’s text to spot outdoor space, floor, parking, cellar, furnishing, agency fees, availability and your own criteria.')),
        E('div', 'hz-kr', h('input', { class: 'hz-in grow', type: 'password', placeholder: T('Remplacer la clé', 'Replace the key') }), btn(T('Enregistrer', 'Save'), '', () => note(demoNote)), btn(T('Tester', 'Test'), 'ter', () => note(T('La clé Jev fonctionne (démo).', 'The Jev key works (demo).'))))), E('div', 'hz-sep'),
      E('div', 'hz-svc', E('div', 'r', h('b', {}, T('Rédaction des messages', 'Message drafting')), E('span', 'ok', T('Prêt', 'Ready')), E('span', 'fl'), h('button', { class: 'hz-link', onclick: () => note(demoNote) }, T('Obtenir une clé', 'Get a key'))),
        E('div', 'hz-s', T('Rédige vos messages aux agences (premier contact, demande de visite, envoi du dossier, relance) avec le service et le modèle de votre choix.', 'Drafts your messages to agencies (first contact, visit request, sending the file, follow-up) with the service and model of your choice.')),
        E('div', 'hz-kr', E('span', 'hz-m', T('Service', 'Service')), sel(PROV, S_.provider, v => { S_.provider = v; render(); })),
        E('div', 'hz-kr', E('span', 'hz-m', T('Modèle', 'Model')), h('input', { class: 'hz-in grow', value: { claude: 'claude-sonnet', openai: 'gpt-mini', gemini: 'gemini-flash', mistral: 'mistral-small', groq: 'llama', openrouter: 'auto', ollama: 'qwen' }[S_.provider] || '' }), btn(T('Lister les modèles', 'List models'), 'ter', () => note(demoNote)))));
    const updates = mod('down', T('Mises à jour', 'Updates'), null, null, tg(T('Installer automatiquement les nouvelles versions', 'Install new versions automatically'), 'auto'),
      center(btn(T('Rechercher les mises à jour…', 'Check for updates…'), '', () => note(T(`HORIZONs ${VERSION} est à jour.`, `HORIZONs ${VERSION} is up to date.`)))));
    const about = mod('info', T('À propos', 'About'), null, null, E('div', 'hz-s', T(`HORIZONs ${VERSION} · moteur ${VERSION}`, `HORIZONs ${VERSION} · engine ${VERSION}`)), center(btn(T('À propos de HORIZONs', 'About HORIZONs'), '', aboutSheet)));
    const demo = E('section', 'hz-mod demo', E('div', 'hz-mh', E('div', 'r1', ic('lock', 16, 'hz-mi'), h('h3', {}, T('Version de démonstration', 'Demo version')))),
      E('div', 'hz-mb', E('p', 'hz-m', st.activated ? T('Version complète activée. Merci !', 'Full version activated. Thank you!') : T('Certaines fonctions sont limitées dans cette version de démonstration. L’activation complète (payante) les débloque.', 'Some features are limited in this demo version. Full activation (paid) unlocks them.')),
        st.activated ? null : center(btn(T('Activer la version complète', 'Activate the full version'), 'amb', activation))));
    return E('div', 'hz-view hz-scroll hz-pad', h('h1', { class: 'hz-h1' }, T('Réglages', 'Settings')), E('div', 'hz-cols', E('div', 'c', general, mail, updates, about), E('div', 'c', services, demo)));
  }
  function activation() {
    const key = h('input', { class: 'hz-in', placeholder: 'XXXX-XXXX-XXXX-XXXX', disabled: st.activated });
    const s = sheet(h('h2', {}, T('Version complète', 'Full version')), E('p', 'hz-m', st.activated ? T('Cette copie est activée : toutes les fonctions sont débloquées.', 'This copy is activated: all features are unlocked.') : T('Vous utilisez la version de démonstration, dont certaines fonctions sont limitées. L’activation complète est payante ; elle débloque toutes les fonctions.', 'You are using the demo version, in which some features are limited. Full activation is paid; it unlocks every feature.')),
      st.activated ? null : E('div', 'hz-fld', h('label', {}, T('Clé d’activation', 'Activation key')), key), E('p', 'hz-s', T('Démo : le site de démonstration n’active rien et n’envoie aucune donnée.', 'Demo: this showcase activates nothing and sends no data.')),
      E('div', 'hz-bt', btn(T('Fermer', 'Close'), '', closeSheet), st.activated ? null : btn(T('Activer', 'Activate'), 'amb', () => { st.activated = true; closeSheet(); note(T('Version complète activée (simulation).', 'Full version activated (simulation).')); render(); })));
    s.style.width = '440px';
  }
  function aboutSheet() {
    const s = sheet(E('div', 'hz-abt', h('img', { src: icon(app.id), alt: '', width: 64, height: 64 }), E('div', '', h('h2', { html: bn() }), E('div', 'hz-m', T('Version ', 'Version ') + VERSION + ' · ' + (st.activated ? T('complète', 'full') : T('démonstration', 'demo'))))),
      E('p', 'hz-m', T('Recherche de logement en location : annonces triées selon vos critères, suivi de chaque dossier, pièces justificatives chiffrées sur votre Mac et dossier PDF filigrané. Tout reste sur votre Mac.', 'Rental home search: listings sorted by your criteria, follow-up of each application, supporting documents encrypted on your Mac and a watermarked PDF file. Everything stays on your Mac.')),
      E('p', 'hz-s', 'Starbudweiser & Claude Code (Anthropic) · © 2026'), E('div', 'hz-bt', btn(T('Terminé', 'Done'), 'pri', closeSheet)));
    s.style.width = '420px';
  }

  w.cleanup = () => { timers.forEach(clearTimeout); sheetEl = null; closePop(); removeEventListener('pointerdown', away, true); if (extra) { S.extras.delete(ID); extra = null; emit('extras'); } };
  render();
  return root;
}
