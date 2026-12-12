// Relais des témoignages : le site envoie ici, le relais poste sur Discord.
// L'adresse du webhook reste dans le secret DISCORD_WEBHOOK de Cloudflare, jamais dans le site.
const ORIGINES = ['https://starbudweiser.github.io', 'https://skyrimtools.com', 'https://www.skyrimtools.com'];
const MAX = 800, ECART = 60e3, PAR_JOUR = 3, GLOBAL_HEURE = 40;
const vus = new Map();   // adresse -> envois récents (par instance, au mieux)
let globaux = [];

const entetes = (origin) => ({
  'Access-Control-Allow-Origin': ORIGINES.includes(origin) ? origin : ORIGINES[0],
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Max-Age': '86400',
  'Vary': 'Origin',
});
const rep = (corps, statut, origin) =>
  new Response(JSON.stringify(corps), { status: statut, headers: { 'Content-Type': 'application/json', ...entetes(origin) } });
const texte = (v, n) => (typeof v === 'string' ? v : '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, n);
const lien = /(https?:|www\.|discord\.gg|discord\.com\/invite|\.gg\/|[a-z0-9-]+\.(com|net|org|io|xyz|ru|cn|gg|ly|me)\b)/i;

export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin') || '';
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: entetes(origin) });
    if (req.method !== 'POST') return rep({ ok: false, erreur: 'methode' }, 405, origin);
    if (!ORIGINES.includes(origin)) return rep({ ok: false, erreur: 'origine' }, 403, origin);
    if (!env.DISCORD_WEBHOOK) return rep({ ok: false, erreur: 'non-configure' }, 503, origin);
    if (Number(req.headers.get('Content-Length') || 0) > 4096) return rep({ ok: false, erreur: 'taille' }, 413, origin);

    let d;
    try { d = JSON.parse(await req.text()); } catch { return rep({ ok: false, erreur: 'json' }, 400, origin); }
    if (!d || typeof d !== 'object') return rep({ ok: false, erreur: 'json' }, 400, origin);
    if (d.piege) return rep({ ok: true }, 200, origin);   // champ piège rempli : on fait semblant

    const message = texte(d.message, MAX), pseudo = texte(d.pseudo, 32), app = texte(d.app, 40);
    const note = Number.isInteger(d.note) && d.note >= 1 && d.note <= 5 ? d.note : 0;
    const fr = d.langue === 'fr';
    if (message.length < 10) return rep({ ok: false, erreur: 'court' }, 400, origin);
    if (lien.test(message) || lien.test(pseudo) || lien.test(app)) return rep({ ok: false, erreur: 'lien' }, 400, origin);
    if (app && !/^[A-Za-z0-9_-]+$/.test(app)) return rep({ ok: false, erreur: 'app' }, 400, origin);

    const ip = req.headers.get('CF-Connecting-IP') || 'inconnue', now = Date.now();
    const log = (vus.get(ip) || []).filter((t) => now - t < 864e5);
    if (log.length >= PAR_JOUR || (log.length && now - Math.max(...log) < ECART)) return rep({ ok: false, erreur: 'limite' }, 429, origin);
    globaux = globaux.filter((t) => now - t < 36e5);
    if (globaux.length >= GLOBAL_HEURE) return rep({ ok: false, erreur: 'limite' }, 429, origin);

    const champs = [];
    if (app) champs.push({ name: fr ? 'Application' : 'App', value: app, inline: true });
    if (note) champs.push({ name: fr ? 'Note' : 'Rating', value: '★'.repeat(note) + '☆'.repeat(5 - note), inline: true });
    champs.push({ name: fr ? 'Langue' : 'Language', value: fr ? 'FR' : 'EN', inline: true });
    const r = await fetch(env.DISCORD_WEBHOOK, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: 'wSHOWCASE', allowed_mentions: { parse: [] },
        embeds: [{ title: fr ? 'Nouveau témoignage' : 'New testimonial', description: message, color: 0x5865f2, fields: champs,
          footer: { text: (pseudo || (fr ? 'Anonyme' : 'Anonymous')) + ' · wSHOWCASE' } }],
      }),
    });
    if (!r.ok) return rep({ ok: false, erreur: 'discord' }, 502, origin);
    log.push(now); vus.set(ip, log); globaux.push(now);
    if (vus.size > 500) vus.clear();
    return rep({ ok: true }, 200, origin);
  },
};
