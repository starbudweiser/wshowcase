/* Interface entre le jeu et son hôte : stockage, langue, son.
   Version AUTONOME (index.html de ce dépôt). Le site wSHOWCASE reçoit host.site.js à sa place (publier_sur_site.sh),
   qui renvoie ces mêmes noms vers ses propres modules. Le moteur n'importe rien d'autre de l'extérieur. */

/* même préfixe que le site : une sauvegarde se lit pareil des deux côtés (sur un même domaine) */
export const store = {
  get(k, d) { try { const v = localStorage.getItem('wsc.' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('wsc.' + k, JSON.stringify(v)); } catch {} }
};

/* langue : ?lang=fr|en, sinon dernière choisie, sinon langue du système (français si elle commence par fr, anglais sinon) */
const q = new URLSearchParams(location.search).get('lang');
let L = q === 'fr' || q === 'en' ? q : store.get('lang', (navigator.language || 'en').toLowerCase().startsWith('fr') ? 'fr' : 'en');
export const lang = () => L;

/* son : allumé par défaut, coupé par ?muet (essais), mêmes clés que le site */
const muet = new URLSearchParams(location.search).has('muet');
export const sfx = {
  get on() { return !muet && store.get('sound', true); },
  get vol() { return store.get('vol', 0.7); }
};
