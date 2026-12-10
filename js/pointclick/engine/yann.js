/* Yann : un second narrateur qui parasite le premier, dans le jeu et dans les menus (français seulement). Le moteur ne change pas :
   attach(game) enveloppe quelques méthodes. Répliques et voix : dossier yann/ du dépôt -> assets/pointclick/yann/. */
import { lofi } from './lofi.js';

const A = 'assets/pointclick/yann';
const FPS = 50, POSES = ['neutre', 'parle', 'rire', 'doigt', 'sourcil', 'elfe'];
const clock = () => performance.now() / 1000;

const CSS = `
.ya{position:absolute;inset:0;pointer-events:none;z-index:7;overflow:hidden}
.ya-f{position:absolute;top:calc(var(--u)*18px);width:calc(var(--u)*56px);height:calc(var(--u)*56px);overflow:hidden;background:#241a2e;border-radius:50%;
  box-shadow:0 0 0 calc(var(--u)*1px) #0a080e,0 0 0 calc(var(--u)*2px) var(--ya-c);animation:yapop .32s cubic-bezier(.2,1.6,.4,1)}
.ya-f canvas{width:100%;height:100%;display:block;image-rendering:auto}
.ya.s1 .ya-f{border-radius:0}.ya.s1 .ya-f canvas{image-rendering:pixelated}
.ya-b{position:absolute;top:calc(var(--u)*22px);max-width:46%;font-size:calc(var(--u)*11.5px);line-height:1.05;padding:calc(var(--u)*2px) calc(var(--u)*5px);
  background:rgba(10,8,14,.88);border-radius:calc(var(--u)*3px);color:var(--ya-c);text-shadow:1px 1px 0 #000;font-style:italic}
.ya.yann{--ya-c:#ffb066}.ya.yann .ya-f{right:calc(var(--u)*5px)}.ya.yann .ya-b{right:calc(var(--u)*67px);text-align:right}
.ya.narr{--ya-c:#cfe0ff}.ya.narr .ya-f{left:calc(var(--u)*5px)}.ya.narr .ya-b{left:calc(var(--u)*67px)}
/* écran d'accueil et menu : le visage et la voix seulement, sans texte (le texte reste si les voix sont coupées) */
.ya.menu.voix .ya-b{display:none}
@keyframes yapop{from{transform:scale(.4) rotate(8deg);opacity:0}to{transform:none;opacity:1}}`;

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

export async function attach(g) {
  const L = await (await fetch(`${A}/repliques.json`)).json();
  const st = document.createElement('style'); st.textContent = CSS; document.head.append(st);
  const imgs = {}, load = (k, src) => { const i = new Image(); i.src = src; imgs[k] = i; };
  for (const v of ['s1', 's2']) { for (const p of POSES) load(`${v}/y/${p}`, `${A}/img/${v}/${p}.png`); for (const s of '012b') load(`${v}/n/${s}`, `assets/pointclick/narr/${v}/neutral_${s}.png`); }

  let cur = null, queue = [], lastScene = null, menuSeen = false, fromMenu = false;
  const seen = new Set(JSON.parse(localStorage.getItem('yann.seen') || '[]'));
  const bags = {};
  const pick = p => { if (!bags[p] || !bags[p].length) bags[p] = Object.keys(L).filter(k => k.startsWith(p)).sort(() => Math.random() - 0.5); return bags[p].pop(); };

  function close(skipped) {
    const c = cur; if (!c) return; cur = null; if (c.au) c.au.pause(); c.el.remove(); g.lastNarr = g.now;
    if (!skipped && c.who === 'yann' && L[c.key].rep) show(c.key, 'narr').then(c.done); else c.done();
  }
  function show(key, who) {
    const o = L[key]; if (!o || !g.stage || g.lang !== 'fr' || g.alive === false) return Promise.resolve();
    const text = who === 'narr' ? o.rep : o.t;
    const ver = g.titleEl || !g.started || (g.scene && g.scene.hd && !g.s2retro) ? 's2' : 's1';
    const el = document.createElement('div'); el.className = `ya ${who} ${ver}${g.titleOn ? ' menu' : ''}${g.voiceOn ? ' voix' : ''}`;
    const f = document.createElement('div'); f.className = 'ya-f'; const cv = document.createElement('canvas'); f.append(cv);
    const b = document.createElement('div'); b.className = 'ya-b'; b.textContent = text; el.append(f, b); g.stage.append(el);
    let au = null;
    if (g.voiceOn) {
      au = new Audio(`${A}/voix/${who === 'narr' ? 'rep.' : ''}${key}.mp3`); au.volume = g.vvol ?? 0.95;
      if (ver === 's1') lofi(au, au.volume);
      au.play().catch(() => {});
    }
    return new Promise(done => {
      const c = cur = { key, who, o, el, cv, au, ver, done, t0: clock(), dur: Math.max(2.4, text.length * 0.065), env: null, drawn: '' };
      if (au) envelope(au.src).then(v => { c.env = v; });
    });
  }
  /* une réplique de Yann coupe tout : le narrateur se tait */
  function say(key) {
    if (g.hiBusy() || (g.titleOn && g.lowBusy() && !cur)) return Promise.resolve();   /* un personnage parle : Yann se tait */
    if (cur) { const c = cur; cur = null; if (c.au) c.au.pause(); c.el.remove(); c.done(); }
    g.hushNarr(); g.clearBarks(); g.hushVoices(); return show(key, 'yann');
  }

  function draw() {
    const c = cur; if (!c) return;
    const t = clock() - c.t0, au = c.au, playing = au && !au.paused && !au.ended && !au.error;
    const real = au && au.duration > 0 ? au.duration : c.dur;
    let lv = 0;
    if (playing && c.env) lv = c.env[Math.floor(au.currentTime * FPS)] || 0;
    else if (!au && t < c.dur) lv = Math.max(0, Math.sin(t * 15.1) * Math.sin(t * 6.7 + 1));
    let id;
    if (c.who === 'narr') id = `${c.ver}/n/${lv < 0.16 ? 0 : lv < 0.48 ? 1 : 2}`;
    else {
      const p = c.o.pose, punch = p === 'elfe' || (p !== 'neutre' && t > real * 0.55);
      id = `${c.ver}/y/${punch ? p : lv > 0.2 ? 'parle' : 'neutre'}`;
    }
    const im = imgs[id];
    if (im && im.complete && im.width && id !== c.drawn) {
      c.cv.width = im.width; c.cv.height = im.height;
      c.cv.getContext('2d').drawImage(im, 0, 0); c.drawn = id;
    }
    const over = au && !au.error ? au.ended && t > Math.min(c.dur, real + 0.5) : t > c.dur;
    if (over || t > Math.max(c.dur, real) + 6) close(false);
  }

  const quiet = () => g.started && !g.titleEl && !g.locked && !g.cine && !g.night && !(g.gl && g.gl.run) && !g.bubbles.length && !g.barks.length && !g.narr && !g.nq.length && !g.hiBusy() && !g.coinOpen();
  const later = (key, delay) => { if (key && L[key] && queue.length < 3 && !queue.some(q => q.key === key)) queue.push({ key, at: clock() + delay, scene: g.st && g.st.scene }); };
  const once = (key, delay) => { if (L[key] && !seen.has(key)) later(key, delay); };   /* énigmes, lieux, conversations : une fois par partie */
  const world = id => String(id).replace(/^(s2_\d+[kgh]?)[bc]?$/, '$1');

  function tick() {
    if (g.alive === false) { if (cur && cur.au) cur.au.pause(); return; }   /* fenêtre du jeu fermée */
    requestAnimationFrame(tick);
    /* un dialogue ou une cinématique passe devant */
    if (cur && (g.teaserEl || (!g.titleEl && g.started && (g.locked || g.cine || g.night || (g.gl && g.gl.run) || g.bubbles.length)))) { const c = cur; cur = null; if (c.au) c.au.pause(); c.el.remove(); c.done(); }
    draw();
    const id = g.started && !g.titleEl && g.st && world(g.st.scene);
    if (id && id !== lastScene) { lastScene = id; once('s.' + id, 2.5); }
    if (!g.titleEl && g.st) queue = queue.filter(q => !q.key.startsWith('s.') || q.scene === g.st.scene);
    const q = queue[0];
    if (q && !cur && clock() >= q.at && quiet()) {
      queue.shift();
      if (/^[spd]\./.test(q.key)) { seen.add(q.key); localStorage.setItem('yann.seen', JSON.stringify([...seen])); }
      say(q.key);
    }
  }

  /* énigmes : le jeu pose un drapeau ; conversations : après avoir parlé à quelqu'un */
  const set = g.set.bind(g);
  g.set = (k, v = true) => { set(k, v); if (v === true && g.started) once(`p.${world(g.st.scene)}.${k}`, 1.2); };
  const act = g.act.bind(g);
  g.act = async (verb, tg, item) => {
    const sc = g.st && world(g.st.scene), r = await act(verb, tg, item);
    if (verb === 'talk' && tg) once('d.' + (sc.startsWith('s2_') ? sc : String(tg.id).replace(/^blind_.*/, 'blind')), 0.8);
    return r;
  };

  /* une seule voix à la fois : le jeu passe devant, et ses répliques secondaires attendent que Yann ait fini */
  const stop = () => { const c = cur; if (!c) return; cur = null; if (c.au) c.au.pause(); c.el.remove(); c.done(); };
  const low = g.lowBusy.bind(g); g.lowBusy = () => !!cur || low();
  const gsay = g.say.bind(g); g.say = (...a) => { stop(); return gsay(...a); };
  const voice = g.voicePlay.bind(g); g.voicePlay = (...a) => { stop(); return voice(...a); };
  const bark = g.bark.bind(g); g.bark = (who, key, ms, force) => { if (force && !g.hiBusy()) stop(); return bark(who, key, ms, force); };   /* réplique prévue par la scène */

  /* le narrateur du jeu : Yann attend son tour… ou pas */
  const pump = g.pumpNarr.bind(g); g.pumpNarr = () => { if (!cur) pump(); };
  const nshow = g.nface.show.bind(g.nface);
  g.nface.show = (b, au, key, text, side) => {
    nshow(b, au, key, text, side);
    if (!key) return;
    if (key === 'nar.fail' && Math.random() < 0.7) setTimeout(() => { if (g.narr && g.narr.b === b && !g.titleEl && !g.bubbles.length && !g.locked) say(pick('fail.')); }, Math.max(1100, text.length * 32));   /* il lui coupe la parole */
    else if ((key === 'nar.idle' || /\.idle$/.test(key)) && Math.random() < 0.6) later(pick('idle.'), 1);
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
  g.end = async pre => { const hd = !!(g.scene && g.scene.hd); const r = await end(pre); await say(hd ? 'end.2' : 'end.1'); return r; };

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
  return { say, get current() { return cur; } };
}
