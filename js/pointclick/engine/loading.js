/* Écran de chargement façon jeu des années 90-2000 : titre, barre en blocs, messages bêtes qui défilent.
   La progression compte les images demandées au jeu (Game.img) jusqu'à ce que l'écran-titre soit prêt. */
const FR = ['Dépoussiérage du seau…', 'Gonflage des poules…', 'Réchauffement de Yann…', 'Calibrage du cynisme d’Arnaud…', 'Recherche de PH (introuvable)…', 'Affûtage des flèches (dans les genoux)…', 'Comptage des 1 000 quêtes…', 'Rangement de l’inventaire (0 place)…', 'Déneigement du village…', 'Chauffage du fromage…'];
const EN = ['Dusting the bucket…', 'Inflating the chickens…', 'Warming up Yann…', 'Calibrating Arnaud’s cynicism…', 'Looking for PH (not found)…', 'Sharpening arrows (for knees)…', 'Counting the 1,000 quests…', 'Tidying the inventory (0 slots)…', 'Shovelling the village…', 'Melting the cheese…'];
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };

export class Loading {
  constructor(root, fr = true) {
    this.fr = fr; this.total = 0; this.done = 0; this.shown = 0; this.t0 = performance.now(); this.fin = false; this.msgAt = 0; this.msgI = Math.floor(Math.random() * FR.length);
    const r = this.el = el('div', 'pc-load');
    r.append(el('img', 'pc-ld-ic'), el('div', 'pc-ld-t', 'LE SEAU DE RIVEBOIS'), el('div', 'pc-ld-s', fr ? '1 000 quêtes. 0 place dans l’inventaire.' : '1,000 quests. 0 inventory slots.'));
    r.firstChild.src = 'assets/pointclick/icon.png'; r.firstChild.alt = '';
    this.bar = el('div', 'pc-ld-bar'); this.blocks = Array.from({ length: 24 }, () => this.bar.appendChild(el('i')));
    this.pct = el('span', 'pc-ld-p', '0 %'); this.msg = el('div', 'pc-ld-m'); this.wait = el('div', 'pc-ld-w', fr ? 'CHARGEMENT' : 'LOADING');
    r.append(this.wait, this.bar, this.pct, this.msg); root.append(r);
    this.setMsg(); this.raf = requestAnimationFrame(() => this.tick());
  }
  add() { this.total++; }
  tick1() { this.done++; }
  setMsg() { this.msg.textContent = (this.fr ? FR : EN)[this.msgI++ % FR.length]; }
  tick() {
    if (!this.el.isConnected && !this.fin) { this.raf = requestAnimationFrame(() => this.tick()); return; }
    const now = performance.now(), target = this.fin ? 1 : Math.min(0.95, this.total ? this.done / (this.total + 3) : 0.02 + (now - this.t0) / 60000);
    this.shown = Math.max(this.shown, this.shown + (target - this.shown) * 0.12);
    if (this.fin && this.shown > 0.995) this.shown = 1;
    const n = Math.round(this.shown * this.blocks.length); this.blocks.forEach((b, i) => b.classList.toggle('on', i < n));
    this.pct.textContent = Math.round(this.shown * 100) + ' %';
    this.wait.dataset.dots = '.'.repeat(1 + Math.floor(now / 400) % 3);
    if (now > this.msgAt) { this.msgAt = now + 1300; if (this.shown < 1) this.setMsg(); }
    if (this.fin && this.shown >= 1 && now - this.t0 > 900) { this.el.classList.add('out'); setTimeout(() => this.el.remove(), 450); return; }
    this.raf = requestAnimationFrame(() => this.tick());
  }
  finish() { this.fin = true; setTimeout(() => this.el.classList.add('out'), Math.max(600, 1100 - (performance.now() - this.t0))); setTimeout(() => this.el.remove(), 2200); }   /* filet : même si l'onglet est en arrière-plan (pas d'animation) */
}
