/* Le trio (français seulement) : Yann parasite le narrateur, Arnaud démonte Yann. Le moteur ne change pas : attach(game) enveloppe
   quelques méthodes. Échanges et voix : dev/tools/trio/ -> assets/pointclick/yann/. Arnaud n'apparaît qu'à partir des géants. */
import { lofi } from './lofi.js';

const A = 'assets/pointclick/yann', AA = 'assets/pointclick/arnaud/img';
const POSES_P = ['calme', 'malin', 'rire', 'choque'];   /* PH (Le Point Genius) : visages des avatars, bouche 0, 1, 2 */
const POSES_A = ['neutre', 'sourcil', 'doigt', 'outre', 'blase', 'surprise'];
const MODES = ['tout', 'forts', 'non'];   /* réglage « Bavardage » des options */
const FPS = 50, POSES = ['neutre', 'surprise', 'sourcil', 'doigt', 'rire', 'elfe'];
const clock = () => performance.now() / 1000;

const CSS = `
.ya{position:absolute;inset:0;pointer-events:none;z-index:7;overflow:hidden}
.ya-f{position:absolute;top:calc(var(--u)*18px);width:calc(var(--u)*56px);height:calc(var(--u)*56px);overflow:hidden;background:#241a2e;border-radius:50%;
  box-shadow:0 0 0 calc(var(--u)*1px) #0a080e,0 0 0 calc(var(--u)*2px) var(--ya-c);animation:yapop .32s cubic-bezier(.2,1.6,.4,1)}
.ya-f canvas{width:100%;height:100%;display:block;image-rendering:auto}
.ya.s1 .ya-f{border-radius:0}.ya.s1 .ya-f canvas{image-rendering:pixelated}
.ya-b{position:absolute;top:calc(var(--u)*22px);max-width:46%;font-size:calc(var(--u)*11.5px);line-height:1.05;padding:calc(var(--u)*2px) calc(var(--u)*5px);
  background:rgba(10,8,14,.88);border-radius:calc(var(--u)*3px);color:var(--ya-c);text-shadow:1px 1px 0 #000;font-style:italic}
.ya.yann{--ya-c:#ffb066}.ya.yann .ya-f{right:calc(var(--u)*17px);transition:width .12s,height .12s,right .12s,border-radius .12s}.ya.yann .ya-b{right:calc(var(--u)*92px);text-align:right}
/* geste : le cadre s'agrandit pour montrer les mains, la tête reste à la même place et à la même taille */
.ya.yann .ya-f.mains{width:calc(var(--u)*79.3px);height:calc(var(--u)*79.3px);right:calc(var(--u)*5px);border-radius:22%}.ya.s1.yann .ya-f.mains{border-radius:0}
.ya.yann.menu .ya-f{right:calc(var(--u)*16px)}.ya.yann.menu .ya-f.mains{right:calc(var(--u)*4px)}   /* sans toucher le logo */
.ya.arnaud{--ya-c:#9fe8b0}.ya.arnaud .ya-f{left:calc(var(--u)*17px)}.ya.arnaud .ya-b{left:calc(var(--u)*80px);text-align:left}
.ya.arnaud .ya-f.mains{width:calc(var(--u)*70.5px);height:calc(var(--u)*70.5px);left:calc(var(--u)*10px);border-radius:22%}.ya.s1.arnaud .ya-f.mains{border-radius:0}
.ya.arnaud .ya-f.mains~.ya-b{left:calc(var(--u)*88px)}
.ya.ph{--ya-c:#ff9c85}.ya.ph .ya-f{left:calc(var(--u)*17px)}.ya.ph .ya-b{left:calc(var(--u)*80px)}
.ya.narr{--ya-c:#cfe0ff}.ya.narr .ya-f{left:calc(var(--u)*17px)}.ya.narr .ya-b{left:calc(var(--u)*80px)}
/* écran d'accueil et menu : le visage et la voix seulement, sans texte (le texte reste si les voix sont coupées) */
.ya.menu.voix .ya-b{display:none}
.ya-bg{position:absolute;inset:0;width:100%;height:100%;z-index:-1;display:block}.ya.s1 .ya-bg{image-rendering:pixelated}
.ya-carte{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:6;image-rendering:pixelated;pointer-events:none}
/* réclame de début d'épisode : le personnage vient en gros plan devant l'écran, puis repart dans son cadre */
.ya.big{background:#06040a;pointer-events:auto;cursor:pointer;animation:yadim .25s}
.ya.big .ya-f,.ya.big .ya-f.mains{top:50% !important;left:50% !important;right:auto !important;width:calc(var(--u)*140px) !important;height:calc(var(--u)*140px) !important;transform:translate(-50%,-58%);animation:yabig .4s cubic-bezier(.2,1.4,.4,1);transition:none}
.ya.big .ya-f.mains{width:calc(var(--u)*172px) !important;height:calc(var(--u)*172px) !important}
.ya.big.out .ya-f{animation:yabigout .28s ease-in forwards}.ya.big.out{animation:yaundim .28s forwards}
.ya.big.yann,.ya.big.gontran,.ya.big.aubin{--dx:150%}.ya.big.arnaud,.ya.big.cipe,.ya.big.cunegonde{--dx:-150%}
.ya.gontran{--ya-c:#ffd27a}.ya.cunegonde{--ya-c:#ffb3a0}.ya.aubin{--ya-c:#d9b8ff}
/* plein pied : à la place du visage, le personnage apparaît de la tête aux pieds le temps d'un passage de sa réclame */
.ya.big .ya-pied{position:absolute;top:50%;left:50%;width:calc(var(--u)*100px);height:calc(var(--u)*150px);transform:translate(-50%,-56%);background:#241a2e;box-shadow:0 0 0 calc(var(--u)*1px) #0a080e,0 0 0 calc(var(--u)*2px) var(--ya-c);display:none;overflow:hidden}
.ya.big .ya-pied.on{display:block;animation:yabig .4s cubic-bezier(.2,1.4,.4,1)}.ya.big .ya-pied img{width:100%;height:100%;display:block;image-rendering:pixelated}
.ya.big .ya-pied::after{content:'APRÈS !';position:absolute;right:calc(var(--u)*3px);bottom:calc(var(--u)*3px);padding:calc(var(--u)*2px) calc(var(--u)*6px);font-family:'PCPixel',ui-monospace,Menlo,monospace;font-size:calc(var(--u)*7px);color:#14100c;background:#ffe14a;border:calc(var(--u)*1.5px) solid #14100c;transform:rotate(-6deg)}
.ya.big.pied .ya-f{visibility:hidden}
/* téléachat : l'objet vendu se pose devant une bulle d'onomatopée pop-art (POW, BAM…), l'un après l'autre, à droite du visage */
.ya-med{position:absolute;right:calc(var(--u)*4px);width:calc(var(--u)*112px);height:calc(var(--u)*88px);display:none;--r:-6deg}
.ya-med[data-k='0']{top:calc(var(--u)*14px);right:calc(var(--u)*6px)}.ya-med[data-k='1']{top:calc(var(--u)*104px);right:calc(var(--u)*62px);width:calc(var(--u)*94px);height:calc(var(--u)*74px);--r:7deg}.ya-med.on{display:block}
.ya-ono{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;opacity:0;pointer-events:none;filter:drop-shadow(calc(var(--u)*2px) calc(var(--u)*2px) 0 rgba(0,0,0,.55))}
.ya-med.on .ya-ono{animation:yaono .5s both,yaonoidle .8s steps(3) .5s infinite alternate}
.ya-ob{position:absolute;left:9%;right:9%;top:3%;bottom:3%;display:flex;justify-content:center;opacity:0}
.ya-med.on .ya-ob{animation:yaobj .55s .2s both}
.ya-mi{height:100%;aspect-ratio:1}.ya-mi img{width:100%;height:100%;display:block;image-rendering:pixelated}
.a-bob{animation:yabob .6s steps(4) infinite alternate}.a-wobble{animation:yawobble .55s steps(5) infinite alternate}.a-pulse{animation:yapulse .5s steps(4) infinite alternate}
.a-shake{animation:yashake .09s steps(2) infinite alternate}.a-swing{transform-origin:50% 8%;animation:yaswing 1s steps(8) infinite alternate}.a-hop{animation:yahop .8s steps(6) infinite}
@keyframes yaono{0%{transform:scale(0) rotate(-25deg);opacity:0}18%{transform:scale(1.3) rotate(calc(var(--r) - 4deg));opacity:1}32%{transform:scale(.92) rotate(var(--r))}46%{transform:scale(1.04) rotate(var(--r))}60%,100%{transform:scale(1) rotate(var(--r));opacity:1}}
@keyframes yaonoidle{from{transform:scale(1) rotate(var(--r))}to{transform:scale(1.05) rotate(calc(var(--r) + 2deg))}}
@keyframes yaobj{0%{transform:translateY(45%) scale(0) rotate(-30deg);opacity:0}35%{transform:translateY(-8%) scale(1.3) rotate(8deg);opacity:1}55%{transform:scale(.9) rotate(-3deg)}75%{transform:scale(1.06) rotate(1deg)}100%{transform:none;opacity:1}}
@keyframes yabob{to{transform:translateY(calc(var(--u)*-5px))}}@keyframes yawobble{from{transform:rotate(-8deg)}to{transform:rotate(8deg)}}@keyframes yapulse{to{transform:scale(1.1)}}
@keyframes yashake{from{transform:translate(calc(var(--u)*-1.5px),0)}to{transform:translate(calc(var(--u)*1.5px),calc(var(--u)*1px))}}@keyframes yaswing{from{transform:rotate(-13deg)}to{transform:rotate(13deg)}}
@keyframes yahop{0%,100%{transform:translateY(0) scale(1.06,.94)}50%{transform:translateY(calc(var(--u)*-7px)) scale(.95,1.05)}}
/* Cunégonde : la photo « avant » (mince) accompagne son témoignage */
.ya-avant{position:absolute;left:calc(var(--u)*34px);top:36%;width:calc(var(--u)*62px);transform:translateY(-70%) rotate(-6deg);background:#f3ecd8;padding:calc(var(--u)*3px) calc(var(--u)*3px) calc(var(--u)*10px);box-shadow:calc(var(--u)*2px) calc(var(--u)*2px) 0 rgba(0,0,0,.5);animation:yapop .4s .35s both cubic-bezier(.2,1.6,.4,1)}
.ya-avant img{width:100%;display:block;image-rendering:pixelated}
.ya-avant::after{content:'AVANT';position:absolute;left:0;right:0;bottom:calc(var(--u)*1px);text-align:center;font-family:'PCPixel',ui-monospace,Menlo,monospace;font-size:calc(var(--u)*6px);color:#3a2a20}
.ya.cipe{--ya-c:#ffc77a}.ya.cipe .ya-f{left:calc(var(--u)*17px)}.ya.cipe .ya-b{left:calc(var(--u)*80px)}
.ya.big::before{content:'RÉCLAME · ' attr(data-prod);position:absolute;top:calc(var(--u)*9px);left:50%;transform:translateX(-50%) rotate(-2deg);white-space:nowrap;font-family:'PCPixel',ui-monospace,Menlo,monospace;font-size:calc(var(--u)*9px);color:#fff;background:#d6322a;border:calc(var(--u)*2px) solid #14100c;padding:calc(var(--u)*2px) calc(var(--u)*8px);box-shadow:calc(var(--u)*2.5px) calc(var(--u)*2.5px) 0 rgba(0,0,0,.5);text-transform:uppercase}
.pc-stage.pc-stage .ya.big .ya-b{top:auto !important;bottom:calc(var(--u)*9px);left:50% !important;right:auto !important;transform:translateX(-50%);width:calc(var(--u)*360px);max-width:92% !important;font-size:calc(var(--u)*8.2px)}
@keyframes yadim{from{opacity:0}to{opacity:1}}@keyframes yaundim{to{opacity:0}}
@keyframes yabig{from{transform:translate(var(--dx),-130%) scale(.37);opacity:0}to{transform:translate(-50%,-58%);opacity:1}}
@keyframes yabigout{to{transform:translate(var(--dx),-130%) scale(.37);opacity:0}}
@keyframes yapop{from{transform:scale(.4) rotate(8deg);opacity:0}to{transform:none;opacity:1}}`;

/* fonds animés des réclames (téléachat) : rayons qui tournent, bandes, anneaux, damier, vagues ; deux tons par réclame, en gros pixels pour la saison 1 */
const PAL = [['#d8321f', '#ffcf2e'], ['#1f7fd8', '#9fe6ff'], ['#e8499a', '#ffb347'], ['#7b3fc4', '#f5d36b'], ['#1fa864', '#b8f27a'], ['#e07a1f', '#ffe08a']];
const hexc = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
function bgInit(key, ver) {
  const g = /^promo\.g(\d)/.exec(key), n = g ? 100 + +g[1] : +key.slice(6).split('.')[0] || 1, w = ver === 's1' ? 192 : 384, h = ver === 's1' ? 108 : 216;
  const cv = document.createElement('canvas'); cv.className = 'ya-bg'; cv.width = w; cv.height = h; const ctx = cv.getContext('2d'), img = ctx.createImageData(w, h);
  const ang = new Float32Array(w * h), rad = new Float32Array(w * h); let mx = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const dx = x - w / 2, dy = y - h / 2, i = y * w + x; ang[i] = Math.atan2(dy, dx) + Math.PI; rad[i] = Math.hypot(dx, dy); if (rad[i] > mx) mx = rad[i]; }
  const pal = g ? PAL[+g[1] - 1] : PAL[n % PAL.length], stars = Array.from({ length: 16 }, (_, k) => [((k * 97 + n * 31) % 100) / 100, ((k * 53 + n * 17) % 100) / 100, k * 0.7]);
  return { cv, ctx, img, w, h, ang, rad, mx, c1: hexc(pal[0]), c2: hexc(pal[1]), pat: g ? [0, 1, 2, 3][+g[1] - 1] : n % 5, stars, s1: ver === 's1', last: -1 };
}
function bgDraw(b, t) {
  if (t - b.last < 0.05) return; b.last = t; const { w, h, ang, rad, mx, c1, c2, img } = b, d = img.data, u = h / 8;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x; let v;
    switch (b.pat) {
      case 0: v = Math.floor((ang[i] + t * 0.3) / (Math.PI * 2) * 18) & 1; break;
      case 1: v = Math.floor((x + y) * 0.7 / (u * 0.9) - t * 1.3) & 1; break;
      case 2: v = Math.floor(rad[i] / u - t * 1.6) & 1; break;
      case 3: v = (Math.floor(x / u + t * 0.9) + Math.floor(y / u - t * 0.6)) & 1; break;
      default: v = Math.sin(x * 0.07 + t * 2) + Math.sin(y * 0.11 - t * 1.5) > 0 ? 1 : 0;
    }
    const k = (0.42 + 0.4 * (1 - rad[i] / mx)) * (v ? 1 : 0.8), c = v ? c1 : c2, o = i * 4;   /* au centre plus clair, aux bords plus sombre : le visage reste lisible */
    d[o] = c[0] * k; d[o + 1] = c[1] * k; d[o + 2] = c[2] * k; d[o + 3] = 255;
  }
  b.ctx.putImageData(img, 0, 0);
  b.ctx.fillStyle = '#fff'; for (const [sx, sy, ph] of b.stars) { const a = Math.sin(t * 3 + ph); if (a > 0.3) { const r = a > 0.8 ? 2 : 1, X = Math.floor(sx * w), Y = Math.floor(sy * h); b.ctx.fillRect(X - r, Y, 2 * r + 1, 1); b.ctx.fillRect(X, Y - r, 1, 2 * r + 1); } }
}

const BULLES = 8;   /* bulles d'action pop-art sans mot (img/bulle_<n>.png) */
const ANIM = { g1a: 'hop', g1b: 'hop', g2a: 'swing', g2b: 'wobble', g3a: 'swing', g3b: 'swing', g4a: 'pulse', g4b: 'pulse', p20a: 'shake', p20b: 'shake', p27a: 'shake', p08a: 'shake', p18b: 'shake', p19b: 'pulse', p10a: 'pulse', p09a: 'hop', p15a: 'hop', p01b: 'hop', p05a: 'swing', p22a: 'wobble', p24b: 'pulse', p13b: 'wobble', p16a: 'wobble', p14a: 'bob' };
const animFor = (name, k) => ANIM[name] || ['bob', 'wobble', 'pulse', 'swing', 'hop'][([...name].reduce((a, c) => a + c.charCodeAt(0), 0) + k) % 5];

let actx = null; const envs = new Map();
function envelope(url) {
  if (!envs.has(url)) envs.set(url, fetch(url).then(r => r.ok ? r.arrayBuffer() : null).then(b => {
    if (!b) return null; actx = actx || new OfflineAudioContext(1, 1, 22050); return actx.decodeAudioData(b);
  }).then(ab => {
    if (!ab) return null; const d = ab.getChannelData(0), hop = Math.round(ab.sampleRate / FPS), v = new Float32Array(Math.ceil(d.length / hop)); let mx = 1e-4;
    for (let i = 0; i < v.length; i++) { let s = 0; const a = i * hop, e = Math.min(d.length, a + hop); for (let j = a; j < e; j++) s += d[j] * d[j]; v[i] = Math.sqrt(s / Math.max(1, e - a)); if (v[i] > mx) mx = v[i]; }
    return v.map(x => Math.min(1, x / (mx * 0.8)));
  }).catch(() => null));
  return envs.get(url);
}

/* fins de phrase (en part de la durée) et expressions qui les précèdent */
function phrases(o, text) {
  const parts = text.match(/[^.!?]+[.!?]*/g) || [text], cuts = []; let n = 0;
  for (const p of parts.slice(0, -1)) { n += p.length; const f = n / text.length; if (f > 0.15 && f < 0.85 && (!cuts.length || f - cuts[cuts.length - 1] > 0.15)) cuts.push(f); }
  if (!cuts.length) cuts.push(0.5);
  const avant = ['neutre', 'surprise', 'sourcil'].filter(p => p !== o.pose), k = text.length % avant.length;
  const a = avant.slice(k).concat(avant.slice(0, k));
  if (cuts.length > 1) a[1] = o.pose === 'doigt' ? 'rire' : 'doigt';   /* longue réplique : les mains s'en mêlent aussi au milieu */
  return { cuts, avant: a };
}

export async function attach(g) {
  const L = await (await fetch(`${A}/repliques.json`)).json();
  try { Object.assign(L, await (await fetch(`${A}/promos.json`)).json()); } catch (e) { /* sans réclames */ }
  try { Object.assign(L, await (await fetch(`${A}/promos_invites.json`)).json()); } catch (e) { /* sans invités */ }
  const st = document.createElement('style'); st.textContent = CSS; document.head.append(st);
  const imgs = {}, load = (k, src) => { const i = new Image(); i.src = src; imgs[k] = i; };
  for (const n of ['gontran', 'cunegonde', 'aubin']) for (const s of '012b') load(`s1/g/${n}_${s}`, `${A}/img/s1/g_${n}_${s}.png`);   /* invités des réclames (saison 1) */
  for (const v of ['s1', 's2']) { for (const p of POSES_P) for (const s of '012b') load(`${v}/p/${p}_${s}`, `${A}/img/${v}/ph_${p}_${s}.png`); for (const p of POSES) for (const s of '012b') load(`${v}/y/${p}_${s}`, `${A}/img/${v}/${p}_${s}.png`); for (const s of '012b') load(`${v}/n/${s}`, `assets/pointclick/narr/${v}/neutral_${s}.png`); for (const p of POSES_A) for (const s of '012b') load(`${v}/a/${p}_${s}`, `${AA}/${v}/${p}_${s}.png`); }
  let mode = localStorage.getItem('trio.mode'); if (!MODES.includes(mode)) mode = 'tout';

  let cur = null, queue = [], lastScene = null, menuSeen = false, fromMenu = false;
  const seen = new Set(JSON.parse(localStorage.getItem('yann.seen') || '[]'));
  const bags = {};
  const pick = p => { if (!bags[p] || !bags[p].length) bags[p] = Object.keys(L).filter(k => k.startsWith(p) && !(L[k].tours[0].q === 'a' && !arnaudLa())).sort(() => Math.random() - 0.5); return bags[p].pop(); };

  function close(skipped) {
    const c = cur; if (!c) return; cur = null; if (c.au) c.au.pause(); if (c.el.classList.contains('big') && !skipped) { c.el.classList.add('out'); setTimeout(() => c.el.remove(), 290); } else c.el.remove(); g.lastNarr = g.now;
    if (!skipped && c.i + 1 < c.turns.length) show(c.key, c.turns, c.i + 1).then(c.done); else c.done();
  }
  const playing = a => !!a && !a.paused && !a.ended && !a.error, others = () => (g.narr && playing(g.narr.au)) || g.barks.some(k => playing(k.au));   /* voix du jeu hors trio */
  const NOM = { y: 'yann', a: 'arnaud', n: 'narr', c: 'cipe', p: 'ph', g: 'gontran', k: 'cunegonde', d: 'aubin' }, NOMS = { cunegonde: 'CUNÉGONDE' };
  function show(key, turns, i) {
    const o = turns[i]; if (!o || !g.stage || g.lang !== 'fr' || g.alive === false) return Promise.resolve();
    const text = o.t, who = NOM[o.q];
    const ver = /^promo\./.test(key) ? (+key.slice(6).split('.')[0] >= 11 && !g.s2retro ? 's2' : 's1') : key !== 'menu.new' && g.started && g.scene && g.scene.hd && !g.s2retro ? 's2' : 's1';   /* accueil et nouvelle partie : saison 1 */
    const el = document.createElement('div'); el.className = `ya ${who} ${ver}${g.titleOn ? ' menu' : ''}${g.voiceOn ? ' voix' : ''}${/^promo\./.test(key) ? ' big' : ''}`;
    let bg = null; if (/^promo\./.test(key)) { el.dataset.prod = L[key].prod || ''; el.addEventListener('click', () => close(true)); bg = bgInit(key, ver); el.append(bg.cv); }
    const f = document.createElement('div'); f.className = 'ya-f'; const cv = document.createElement('canvas'); f.append(cv);
    const b = document.createElement('div'); b.className = 'ya-b'; b.textContent = text; if (b.dataset) b.dataset.nom = who === 'narr' ? 'NARRATEUR' : who === 'cipe' ? 'CIPELOEIL' : NOMS[who] || who.toUpperCase(); el.append(f, b); if (who === 'cunegonde') { const av = document.createElement('div'); av.className = 'ya-avant'; av.innerHTML = `<img src="${A}/img/s1/g_cunegonde_avant.png" alt="">`; el.append(av); } g.stage.append(el);
    const meds = (o.med || []).map((m, k) => { const d = document.createElement('div'); d.className = 'ya-med'; d.dataset.k = k; d.innerHTML = `<img class="ya-ono" src="${A}/img/bulle_${([...m.img].reduce((a, ch) => a + ch.charCodeAt(0), 0) + k * 3) % BULLES}.png" alt=""><div class="ya-ob"><div class="ya-mi a-${animFor(m.img, k)}"><img src="${A}/img/s1/obj_${m.img}.png" alt=""></div></div>`; el.append(d); return { el: d, t: m.t, on: false }; });
    let pied = null; if (o.pied) { pied = { el: document.createElement('div'), a: o.pied.from, b: o.pied.to, on: false }; pied.el.className = 'ya-pied'; pied.el.innerHTML = `<img src="${A}/img/s1/${o.pied.img}.png" alt="">`; el.append(pied.el); }
    let au = null;
    if (g.voiceOn) {
      au = new Audio(`${A}/voix/${o.f}.mp3`); au.volume = g.vvol ?? 0.95;
      if (ver === 's1') lofi(au, au.volume);
      au.play().catch(() => {});
    }
    return new Promise(done => {
      const c = cur = { key, turns, i, who, o, el, cv, au, ver, done, t0: clock(), dur: Math.max(2.4, text.length * 0.065), env: null, drawn: '', meds, bg, pied, ...phrases(o, text), m: '0', mT: 0, blink: 0, nextBlink: clock() + 1 + Math.random() * 2 };
      if (au) envelope(au.src).then(v => { c.env = v; });
    });
  }
  /* Arnaud arrive avec les géants (chapitre 3) ; dans les menus, seulement après une première rencontre */
  const arnaudLa = () => g.titleEl || !g.started ? localStorage.getItem('trio.arnaud') === '1' : !!g.st && !['rue', 'mill'].includes(g.st.scene);
  function tours(key) {
    let t = L[key].tours;
    const i = t.findIndex(x => x.q === 'a');
    if (i < 0) return t;
    if (!arnaudLa()) return t.slice(0, i);
    if (g.started && !g.titleEl) localStorage.setItem('trio.arnaud', '1');
    if (/^(fail|idle)\./.test(key) && Math.random() < 0.33) return t.slice(0, i);   /* il ne répond pas à tous les coups : on le guette */
    return t;
  }
  /* une réplique du trio coupe tout : le narrateur se tait */
  function say(key) {
    if (/^menu\.(?!pause)/.test(key)) return Promise.resolve();   /* plus de bavardage sur l'écran d'accueil : on y entend Yann et Arnaud au loin (14/12) */
    if (mode === 'non' || !L[key]) return Promise.resolve();
    if (g.started && !g.titleEl && g.st && String(g.st.scene).startsWith('cercle_')) return Promise.resolve();   /* bonus : Yann et Arnaud sont à l'écran en personne */
    if (g.hiBusy() || others() || cur || g.sayWait > 0) return Promise.resolve();   /* une voix parle (dialogue, narrateur, aboiement, trio) : on ne lui coupe jamais la parole, la réplique saute */
    const t = tours(key); if (!t.length) return Promise.resolve();
    g.hushNarr(); g.clearBarks(); g.hushVoices(); return show(key, t, 0);   /* rien ne parle : seuls d'éventuels textes sans voix sont retirés */
  }

  function draw() {
    const c = cur; if (!c) return;
    const t = clock() - c.t0, au = c.au, playing = au && !au.paused && !au.ended && !au.error;
    const real = au && au.duration > 0 ? au.duration : c.dur;
    /* la bouche suit le volume de la voix du début à la fin, quelle que soit l'expression */
    let lv = 0;
    if (playing && c.env) { const i = Math.floor(au.currentTime * FPS); lv = ((c.env[i] || 0) + (c.env[i + 1] || 0)) / 2; }
    else if (playing && !c.env) lv = 0.25 + 0.6 * Math.abs(Math.sin(t * 13.7) * Math.sin(t * 5.3));
    else if (!au && t < c.dur) lv = Math.max(0, Math.sin(t * 15.1) * Math.sin(t * 6.7 + 1));
    if (c.bg) bgDraw(c.bg, t);
    if (c.pied) { const on = t >= real * c.pied.a && t < real * c.pied.b; if (on !== c.pied.on) { c.pied.on = on; c.pied.el.classList.toggle('on', on); c.el.classList.toggle('pied', on); } }
    for (const m of c.meds) if (!m.on && t >= real * m.t) { m.on = true; m.el.classList.add('on'); }   /* les objets vendus arrivent au fil de la réclame */
    const now = clock(), want = lv < 0.13 ? '0' : lv < 0.62 ? '1' : '2';
    if (want !== c.m && now - c.mT > 0.065) { c.m = want; c.mT = now; }   /* chaque forme de bouche tient 65 ms au moins */
    if (now > c.nextBlink) { c.blink = now + 0.13; c.nextBlink = now + 2 + Math.random() * 3; }
    const eyes = now < c.blink && c.m === '0';
    let id;
    if (c.who === 'narr') id = `${c.ver}/n/${eyes ? 'b' : c.m}`;
    else if (c.who === 'cipe') {   /* Cipeloeil : le visage d'Arnaud, la pose change à chaque phrase */
      let i = 0; while (i < c.cuts.length && t >= real * c.cuts[i]) i++;
      const p = i >= c.cuts.length ? c.o.pose : ['neutre', 'sourcil', 'outre'][i % 3];
      id = `${c.ver}/a/${p}_${eyes ? 'b' : c.m}`; c.cv.parentNode.classList.toggle('mains', p === 'doigt');
    }
    else if (c.who === 'gontran' || c.who === 'cunegonde' || c.who === 'aubin') id = `s1/g/${c.who}_${eyes ? 'b' : c.m}`;   /* invités : une seule pose, bouche et clignement */
    else if (c.who === 'ph') id = `${c.ver}/p/${c.o.pose}_${eyes ? 'b' : c.m}`;
    else if (c.who === 'arnaud') { id = `${c.ver}/a/${c.o.pose}_${eyes ? 'b' : c.m}`; c.cv.parentNode.classList.toggle('mains', c.o.pose === 'doigt'); }
    else {
      /* l'expression change à chaque phrase ; la sienne (souvent un geste) tombe sur la dernière */
      let i = 0; while (i < c.cuts.length && t >= real * c.cuts[i]) i++;
      const p = c.o.pose === 'elfe' || i >= c.cuts.length ? c.o.pose : c.avant[i % c.avant.length];
      id = `${c.ver}/y/${p}_${eyes ? 'b' : c.m}`;
      c.cv.parentNode.classList.toggle('mains', p === 'doigt' || p === 'rire' || p === 'elfe');
    }
    const im = imgs[id];
    if (im && im.complete && im.width && id !== c.drawn) {
      c.cv.width = im.width; c.cv.height = im.height;
      c.cv.getContext('2d').drawImage(im, 0, 0); c.drawn = id;
    }
    const over = au && !au.error ? au.ended && t > Math.min(c.dur, real + 0.5) : t > c.dur;
    if (over || t > Math.max(c.dur, real) + 6) close(false);
  }

  const quiet = () => g.started && !g.titleEl && !g.locked && !g.cine && !g.night && !(g.gl && g.gl.run) && !g.bubbles.length && !g.barks.length && !g.narr && !g.nq.length && !g.hiBusy() && !g.coinOpen() && !(g.sayWait > 0);
  const later = (key, delay) => { if (key && L[key] && mode !== 'non' && queue.length < 3 && !queue.some(q => q.key === key)) queue.push({ key, at: clock() + delay, scene: g.st && g.st.scene }); };
  const once = (key, delay) => { if (L[key] && !seen.has(key)) later(key, delay); };   /* énigmes, lieux, conversations : une fois par partie */
  const world = id => String(id).replace(/^(s2_\d+[kgh]?)[bc]?$/, '$1');

  /* réclames : une par épisode, à son premier lieu ; impairs Yann, pairs Cipeloeil */
  const EPS = ['rue', 'mill', 'meadow', 'market', 'gate', 'house', 'ford', 'wood', 'hall', 'party', 's2_11', 's2_12', 's2_13', 's2_14', 's2_15', 's2_16', 's2_17k', 's2_18', 's2_19', 's2_20', 's2_21', 's2_22', 's2_23', 's2_24', 's2_25', 's2_26', 's2_27', 's2_28'];
  const PROMO = Object.fromEntries(EPS.map((e, i) => [e, 'promo.' + (i + 1)]));
  delete PROMO.rue;   /* pas de réclame à l'épisode 1 : le joueur prend la main juste après l'intro (22/12/2026) */
  const GUEST = { meadow: 'promo.g1', market: 'promo.g5', house: 'promo.g3', ford: 'promo.g2', wood: 'promo.g4' };   /* Gontran ×2, Cunégonde, Aubin ×2 (leurs colis échangés ; au marché, Aubin vante mPIXELS) */
  function tick() {
    if (g.alive === false) { if (cur && cur.au) cur.au.pause(); return; }   /* fenêtre du jeu fermée */
    requestAnimationFrame(tick);
    /* un dialogue ou une cinématique passe devant */
    if (cur && (g.teaserEl || (!/^promo\./.test(cur.key) && !g.titleEl && g.started && !playing(cur.au) && (g.locked || g.cine || g.night || (g.gl && g.gl.run) || g.bubbles.length)))) {   /* jamais en pleine phrase : seule une réplique sans voix cède la place */ const c = cur; cur = null; if (c.au) c.au.pause(); c.el.remove(); c.done(); }
    draw();
    const id = g.started && !g.titleEl && g.st && world(g.st.scene);
    if (id && id !== lastScene) {
      lastScene = id; once('s.' + id, 2.5);
      if (['market', 'ford', 's2_18', 's2_22'].includes(id)) once('ph.' + id, 22);   /* PH accusé, une fois par lieu */
      if (id === 'meadow') once('crop.1', 14);
      if (id === 'ford') once('crop.4', 16);
      if (id === 's2_13') once('duo.vous2', 14);
      if (id === 's2_19') once('duo.portail', 14);
    }
    if (!g.titleEl && g.st) queue = queue.filter(q => !q.key.startsWith('s.') || q.scene === g.st.scene);
    const q = queue[0];
    if (q && !cur && clock() >= q.at && quiet()) {
      queue.shift();
      if (/^([spd]|ph|duo|crop|idee)\./.test(q.key)) { seen.add(q.key); localStorage.setItem('yann.seen', JSON.stringify([...seen])); }
      say(q.key);
    }
  }

  /* énigmes : le jeu pose un drapeau ; conversations : après avoir parlé à quelqu'un */
  let lastLook = 0;
  const SUITES = { 'p.s2_20.chase': 'duo.concede', 'p.party.lit': 'duo.treve' };
  const set = g.set.bind(g);
  g.set = (k, v = true) => { set(k, v); if (v === true && g.started) { const key = `p.${world(g.st.scene)}.${k}`; once(key, 1.2); if (SUITES[key]) once(SUITES[key], 4); } };
  const act = g.act.bind(g);
  g.act = async (verb, tg, item) => {
    const sc = g.st && world(g.st.scene), r = await act(verb, tg, item);
    if (mode === 'tout' && verb === 'look' && tg && clock() - lastLook > 45 && Math.random() < 0.35) { lastLook = clock(); later(pick('look.'), 0.6); }
    if (verb === 'talk' && sc === 'market') once('idee.choco', 9);
    if (verb === 'talk' && tg) once('d.' + (sc.startsWith('s2_') ? sc : String(tg.id).replace(/^blind_.*/, 'blind')), 0.8);
    return r;
  };

  /* l'épisode s'ouvre toujours dans cet ordre : écran titre, réclame (sur fond noir), puis l'épisode. La réclame est jouée par la vignette
     d'ouverture (game.card, option between), une fois par partie ; pas à la reprise d'une sauvegarde (pas de vignette non plus) */
  const card = g.card.bind(g);
  g.card = (src, title, o = {}) => card(src, title, { ...o, between: async () => {
    const sc = world(g.st.scene);
    for (const k of [PROMO[sc], GUEST[sc]]) {
      if (!k || !L[k] || seen.has(k) || mode === 'non' || g.lang !== 'fr' || g.bonusRun) continue;
      seen.add(k); localStorage.setItem('yann.seen', JSON.stringify([...seen]));
      await say(k);
    }
  } });

  /* une seule voix à la fois : le jeu passe devant, et ses répliques secondaires attendent que Yann ait fini */
  const stop = () => { const c = cur; if (!c) return; cur = null; if (c.au) c.au.pause(); c.el.remove(); c.done(); };
  const low = g.lowBusy.bind(g); g.lowBusy = () => !!cur || low();
  const gsay = g.say.bind(g); g.say = (...a) => { if (!g.voiceOn) stop(); return gsay(...a); };   /* avec la voix, g.say attend la fin de la réplique du trio (lowBusy) */
  const voice = g.voicePlay.bind(g); g.voicePlay = (...a) => { if (cur && playing(cur.au)) return null; stop(); return voice(...a); };
  const bark = g.bark.bind(g); g.bark = (who, key, ms, force) => {   /* réplique prévue par la scène : elle attend la fin de la voix du trio */
    if (!cur) return bark(who, key, ms, force);
    if (force) { const w = setInterval(() => { if (!cur) { clearInterval(w); bark(who, key, ms, force); } }, 150); }
  };

  /* le narrateur du jeu : Yann attend son tour… ou pas */
  const pump = g.pumpNarr.bind(g); g.pumpNarr = () => { if (!cur) pump(); };
  const nshow = g.nface.show.bind(g.nface);
  g.nface.show = (b, au, key, text, side) => {
    nshow(b, au, key, text, side);
    if (!key) return;
    if (mode !== 'tout' || !g.started) { if (key === 'nar.back') later('back.1', 0.6); return; }
    const attente = () => {   /* le fil du duo d'abord, puis une attente ou une idée fausse au hasard */
      const fil = !arnaudLa() ? null : [['duo.vous1'], ['crop.2'], ['crop.3']].map(x => x[0]).find(k => !seen.has(k));
      if (fil && Math.random() < 0.5) return fil;
      if (arnaudLa() && Math.random() < 0.5) { const n = ['idee.parole', 'idee.cerveau', 'idee.etoiles', 'idee.muraille', 'idee.plate', 'idee.signe', 'idee.armes', 'crop.5', ...(String(g.st.scene).startsWith('s2_') ? ['crop.6'] : [])].filter(k => !seen.has(k)); if (n.length) return n[Math.floor(Math.random() * n.length)]; }
      return pick('idle.');
    };
    if (key === 'nar.fail' && arnaudLa() && !seen.has('duo.arrivee')) once('duo.arrivee', 2);
    else if (key === 'nar.fail' && Math.random() < 0.7) {   /* il ne lui coupe plus la parole : il réplique dès que le narrateur a fini sa phrase */
      const watch = () => {
        if (g.titleEl || g.bubbles.length || g.locked) return;
        if (g.narr && g.narr.b === b) { setTimeout(watch, 80); return; }
        say(pick('fail.'));
      };
      setTimeout(watch, 80);
    }
    else if ((key === 'nar.idle' || /\.idle$/.test(key)) && Math.random() < 0.6) later(attente(), 1);
    else if (key === 'nar.back') later('back.1', 0.6);
    else if (key === 'nar.lit') later('lit.1', 0.6);
  };

  /* menus */
  const title = g.showTitle.bind(g);
  g.showTitle = (inGame, page) => {
    title(inGame, page);
    if (page) return;
    if (inGame) say('menu.pause');
    else if (!menuSeen) { menuSeen = true; say('menu.first'); }
    else say(pick('menu.back'));
  };
  const newGame = g.newGame.bind(g); let starting = false;
  g.newGame = async () => {   /* il annonce le générique, un clic passe */
    if (starting) return; starting = true; seen.clear(); localStorage.removeItem('yann.seen'); lastScene = null; queue = [];
    const skip = e => { e.stopPropagation(); close(true); };
    const p = say('menu.new'); setTimeout(() => { if (starting) g.stage.addEventListener('pointerdown', skip, true); }, 300);
    await p; g.stage.removeEventListener('pointerdown', skip, true); starting = false;
    return newGame();
  };
  const teaser = g.playTeaser.bind(g);
  g.playTeaser = async n => {
    if (fromMenu) { fromMenu = false; await say('menu.teaser'); }
    else stop();
    return teaser(n);
  };
  const end = g.end.bind(g);
  g.end = async pre => { const hd = !!(g.scene && g.scene.hd); const r = await end(pre); for (const k of hd ? ['duo.vous3', 'duo.trahison', 'end.2', 'end.ph', 'crop.fin'] : ['end.1', 'end.ph']) {
      const carte = k === 'crop.fin' && mode !== 'non' && g.lang === 'fr' ? Object.assign(document.createElement('img'), { className: 'ya-carte', src: 'assets/pointclick/trio/seau.webp' }) : null;
      if (carte) g.stage.append(carte);   /* le champ vu du ciel : un seau */
      await say(k); if (carte) carte.remove();
    }
    return r;
  };

  g.root.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('button');
    if (!b || !g.titleEl || !g.titleEl.contains(b)) return;
    const x = b.textContent, T = g.T, is = (...k) => k.some(n => x.startsWith(T(n)));
    if (is('ui.teaser')) fromMenu = true;
    else if (is('ui.continue')) say('menu.cont');
    else if (is('ui.options')) say('menu.options');
    else if (is('ui.chapters')) say('menu.chapters');
    else if (x === T('ui.voiceOn')) setTimeout(() => say('menu.voiceoff'));
    else if (is('ui.musicOn', 'ui.musicOff')) setTimeout(() => say('menu.music'));
    else if (is('ui.retro')) setTimeout(() => say('menu.retro'));
  }, true);
  g.root.addEventListener('pointerover', e => {   /* chapitre verrouillé (bouton désactivé : pas de clic) */
    const b = e.target.closest && e.target.closest('button');
    if (b && g.titleEl && !cur && (b.classList.contains('lock') || b.disabled)) say('menu.locked');
  });

  requestAnimationFrame(tick);
  const chat = () => mode, nextChat = () => { mode = MODES[(MODES.indexOf(mode) + 1) % MODES.length]; localStorage.setItem('trio.mode', mode); queue = []; if (mode === 'non' && cur) close(true); };
  return { say, chat, nextChat, get current() { return cur; } };
}
