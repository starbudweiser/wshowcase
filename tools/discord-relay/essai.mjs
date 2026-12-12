// Essais locaux du relais, sans réseau : fetch de Discord est simulé.
import w from './worker.js';
let posts = [];
globalThis.fetch = async (u, o) => { posts.push(JSON.parse(o.body)); return new Response(null, { status: 204 }); };
const O = 'https://starbudweiser.github.io';
const go = (body, { origin = O, method = 'POST', ip = '1.1.1.1', raw } = {}) =>
  w.fetch(new Request('https://r.test/', { method, headers: { Origin: origin, 'CF-Connecting-IP': ip, 'Content-Type': 'application/json' }, body: method === 'POST' ? (raw ?? JSON.stringify(body)) : undefined }), { DISCORD_WEBHOOK: 'https://discord.com/api/webhooks/1/x' });
const t = async (nom, p, attendu, extra) => { const r = await p; const ok = r.status === attendu && (extra ? extra(r) : true); console.log(ok ? 'OK ' : 'ÉCHEC', nom, r.status); if (!ok) process.exitCode = 1; };
const bon = { message: 'Super kit, merci beaucoup !', pseudo: 'Alex', app: 'mORTEX', note: 5, langue: 'fr' };
await t('envoi valide', go(bon), 200); 
await t('embed sans mention', Promise.resolve({ status: posts.length === 1 && posts[0].allowed_mentions.parse.length === 0 ? 200 : 0 }), 200);
await t('2e envoi trop tôt', go(bon), 429);
await t('autre adresse OK', go(bon, { ip: '2.2.2.2' }), 200);
await t('lien refusé', go({ ...bon, message: 'Rejoins discord.gg/abc maintenant' }, { ip: '3.3.3.3' }), 400);
await t('url refusée', go({ ...bon, message: 'voir https://exemple.com svp ok' }, { ip: '4.4.4.4' }), 400);
await t('trop court', go({ ...bon, message: 'ok' }, { ip: '5.5.5.5' }), 400);
await t('mauvaise origine', go(bon, { origin: 'https://evil.example', ip: '6.6.6.6' }), 403);
await t('sans origine', go(bon, { origin: '', ip: '7.7.7.7' }), 403);
await t('json cassé', go(null, { raw: '{oups', ip: '8.8.8.8' }), 400);
await t('GET refusé', go(null, { method: 'GET', ip: '9.9.9.9' }), 405);
await t('piège silencieux', go({ ...bon, piege: 'x' }, { ip: '10.0.0.1' }), 200);
const avant = posts.length; await go({ ...bon, piege: 'x' }, { ip: '10.0.0.2' }); await t('piège ne poste rien', Promise.resolve({ status: posts.length === avant ? 200 : 0 }), 200);
await t('app piégée', go({ ...bon, app: '<script>' }, { ip: '11.0.0.1' }), 400);
await t('préparation CORS', go(null, { method: 'OPTIONS', ip: '12.0.0.1' }), 204);
