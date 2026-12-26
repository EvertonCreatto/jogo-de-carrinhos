// Motor do jogo. Coordenadas virtuais: altura fixa 720, largura W conforme a tela (sempre deitado).
const tela = document.getElementById('tela'), c = tela.getContext('2d'), H = 720, FONTE = '"Chalkboard SE","Baloo 2","Comic Sans MS",sans-serif';
let W = 1280, esc = 1, ox = 0, oy = 0, virado = false, T = 0, cena = null, botoes = [], particulas = [], cache = new Map();
const lim = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, sorte = (a, b) => a + Math.random() * (b - a);

function medir() {
  const w = tela.clientWidth || innerWidth, h = tela.clientHeight || innerHeight, dpr = Math.min(devicePixelRatio || 1, 2); virado = h > w; const maior = Math.max(w, h), menor = Math.min(w, h);
  tela.width = w * dpr; tela.height = h * dpr; W = lim(H * maior / menor, 960, 2600); esc = Math.min(maior * dpr / W, menor * dpr / H); ox = (maior * dpr - W * esc) / 2; oy = (menor * dpr - H * esc) / 2; cache.clear();
}
function posicao(e) { const r = tela.getBoundingClientRect(), px = (e.clientX - r.left) * tela.width / r.width, py = (e.clientY - r.top) * tela.height / r.height; return virado ? [(py - ox) / esc, (tela.width - px - oy) / esc] : [(px - ox) / esc, (py - oy) / esc]; }

// guarda desenhos parados como imagem, para a estrada rodar lisa
function figura(chave, w, h, f, base = true) {
  let s = cache.get(chave); if (!s) { const k = esc * 1.15, m = 24; s = document.createElement('canvas'); s.width = Math.ceil((w + m * 2) * k); s.height = Math.ceil((h + m * 2) * k); const g = s.getContext('2d'); g.scale(k, k); g.translate(w / 2 + m, (base ? h : h / 2) + m); f(g); s.lw = w + m * 2; s.lh = h + m * 2; s.oy = (base ? h : h / 2) + m; cache.set(chave, s); } return s;
}
const poe = (s, x, y, k = 1) => c.drawImage(s, x - s.lw * k / 2, y - s.oy * k, s.lw * k, s.lh * k);

function texto(t, x, y, tam, cor = '#fff', borda = A.cor) { c.font = `bold ${tam}px ${FONTE}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; if (borda) { c.strokeStyle = borda; c.lineWidth = tam * .2; c.strokeText(t, x, y); } c.fillStyle = cor; c.fillText(t, x, y); }
function botao(x, y, r, cor, icone, acao, pulsa) {
  const k = pulsa ? 1 + Math.sin(T * 4) * .06 : 1; A.em(c, x, y, 0, k, c => { A.ov(c, 0, 5, r, r, A.cor, 0); A.ov(c, 0, 0, r, r, cor, 5); A.ov(c, -r * .3, -r * .5, r * .35, r * .18, 'rgba(255,255,255,.55)', 0, -.5); icone(c, r); }); botoes.push({ x, y, r: r + 14, acao });
}
const I = {
  frente: (c, r) => A.pol(c, [[-r * .55, -r * .2], [0, -r * .2], [0, -r * .52], [r * .6, 0], [0, r * .52], [0, r * .2], [-r * .55, r * .2]], '#fff', 4), cima: (c, r) => A.em(c, 0, 0, -Math.PI / 2, 1, c => I.frente(c, r)),
  play: (c, r) => A.pol(c, [[-r * .3, -r * .48], [r * .55, 0], [-r * .3, r * .48]], '#fff', 4), esq: (c, r) => A.li(c, [[r * .2, -r * .4], [-r * .25, 0], [r * .2, r * .4]], '#fff', r * .24), dir: (c, r) => A.li(c, [[-r * .2, -r * .4], [r * .25, 0], [-r * .2, r * .4]], '#fff', r * .24),
  casa: (c, r) => { A.pol(c, [[-r * .6, 0], [0, -r * .55], [r * .6, 0]], '#fff', 3); A.rr(c, -r * .4, -r * .02, r * .8, r * .5, 4, '#fff', 3); A.rr(c, -r * .12, r * .16, r * .24, r * .32, 3, '#ff9d3c', 0); },
  carro: (c, r) => A.em(c, 0, r * .42, 0, r / 190, c => Carro.desenha(c)), mapa: (c, r) => { A.pol(c, [[-r * .55, -r * .35], [-r * .18, -r * .48], [r * .18, -r * .35], [r * .55, -r * .48], [r * .55, r * .35], [r * .18, r * .48], [-r * .18, r * .35], [-r * .55, r * .48]], '#fff3c9', 3); A.ov(c, r * .1, 0, r * .13, r * .13, '#ff5d5d', 0); },
  buzina: (c, r) => { A.pol(c, [[-r * .5, -r * .15], [-r * .1, -r * .15], [r * .3, -r * .48], [r * .3, r * .48], [-r * .1, r * .15], [-r * .5, r * .15]], '#fff', 3); A.li(c, [[r * .5, -r * .2], [r * .5, r * .2]], '#fff', 5); },
  denovo: (c, r) => { c.beginPath(); c.arc(0, 0, r * .42, -.6, 4.4); c.strokeStyle = '#fff'; c.lineWidth = r * .2; c.lineCap = 'round'; c.stroke(); A.em(c, r * .36, -r * .24, .9, 1, c => A.pol(c, [[-r * .25, r * .1], [r * .25, r * .1], [0, -r * .25]].map(p => [p[0], -p[1]]), '#fff', 0)); },
  engrenagem: (c, r) => { A.estrela(c, 0, 0, r * .62, '#fff', 0, 8, .7); A.ov(c, 0, 0, r * .22, r * .22, '#9aa3b5', 0); }, som: (c, r) => { I.buzina(c, r); if (!Som.ligado) A.li(c, [[-r * .55, r * .55], [r * .55, -r * .55]], '#ff5d5d', 8); }
};

function solta(n, x, y, o = {}) { for (let i = 0; i < n && particulas.length < 260; i++) particulas.push({ x: x + sorte(-1, 1) * (o.larg || 10), y, vx: sorte(-1, 1) * (o.v || 260), vy: sorte(-1, .1) * (o.v || 260) - (o.sobe || 0), g: o.g ?? 700, r: sorte(6, o.r || 14), cor: o.cores ? o.cores[i % o.cores.length] : '#fff', v: o.vida || 1, tot: o.vida || 1, tipo: o.tipo, tela: o.tela, a: sorte(0, 6) }); }
const FESTA = ['#ff5d86', '#ffd84d', '#5cc8ff', '#8ee35a', '#b58bff', '#ff9d3c'];
const confete = () => { for (let i = 0; i < 6; i++) solta(18, W * (i + .5) / 6, -20, { larg: 120, v: 160, g: 330, vida: 3, cores: FESTA, tipo: 'papel', tela: true }); };
function desenhaParticulas(naTela) { particulas.forEach(p => { if (!!p.tela !== naTela) return; c.globalAlpha = lim(p.v / p.tot * 2, 0, 1); if (p.tipo === 'estrela') A.estrela(c, p.x, p.y, p.r, p.cor, 0); else if (p.tipo === 'papel') A.em(c, p.x, p.y, p.a + p.v * 5, 1, c => { c.fillStyle = p.cor; c.fillRect(-7, -4, 14, 8); }); else A.ov(c, p.x, p.y, p.r, p.r, p.cor, p.tipo === 'bolha' ? 2 : 0); }); c.globalAlpha = 1; }

const MUITO_BEM = ['Muito bem', 'Parabéns', 'Você conseguiu', 'Que legal', 'Uau'];
const elogia = () => { const n = Carro.d.nome, f = MUITO_BEM[Math.floor(Math.random() * 5)]; Som.fala(n ? `${f}, ${n}!` : `${f}!`); };
function vai(nova) { particulas = []; preso = null; cena = nova; nova.entra?.(); troca = 1; }
let troca = 0, preso = null;

function ceu(m, desl = 0) {
  const g = c.createLinearGradient(0, 0, 0, 520); g.addColorStop(0, m.ceu[0]); g.addColorStop(1, m.ceu[1]); c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 5; i++) { const L = Math.max(1950, W + 400), x = ((i * L / 5 - desl * .06 + T * 6) % L + L) % L - 150, y = 90 + (i * 67) % 130; if (m.particula === 'estrelas') { for (let k = 0; k < 5; k++) A.estrela(c, x + k * 71, (y * (k + 1) * 1.7) % 380, 5 + k % 3 * 2, '#fff6c2', 0); } else if (m.particula !== 'bolhas') { c.globalAlpha = .85; A.ov(c, x, y, 52, 26, '#fff', 0); A.ov(c, x - 34, y + 8, 34, 18, '#fff', 0); A.ov(c, x + 36, y + 7, 36, 19, '#fff', 0); c.globalAlpha = 1; } }
  [[m.morroLonge, .15, 400, 55, 310], [m.morroPerto, .32, 465, 42, 210]].forEach(([cor, k, y, a, l]) => { c.fillStyle = cor; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W + 40; x += 40) c.lineTo(x, y + Math.sin((x + desl * k) / l) * a + Math.sin((x + desl * k) / (l * .43)) * a * .35); c.lineTo(W + 40, H); c.fill(); });
}
function clima(m, desl = 0) { if (m.particula !== 'neve' && m.particula !== 'bolhas') return; const b = m.particula === 'bolhas'; for (let i = 0; i < 34; i++) { const v = 40 + i % 5 * 18, x = ((i * 137 - desl * .5 + Math.sin(T + i) * 30) % W + W) % W; let y = (i * 97 + T * v) % (H + 40) - 20; if (b) { y = H - y; c.globalAlpha = .6; c.beginPath(); c.arc(x, y, 5 + i % 4 * 3, 0, 7); c.strokeStyle = '#fff'; c.lineWidth = 3; c.stroke(); } else { c.globalAlpha = .9; A.ov(c, x, y, 4 + i % 4, 4 + i % 4, '#fff', 0); } } c.globalAlpha = 1; }

// ---------- ABERTURA ----------
const Abertura = {
  entra() { Som.mundo = 0; }, upd(dt) { this.seg = this.segurando ? (this.seg || 0) + dt : 0; if (this.seg > 1.5) { this.segurando = false; preso = null; setTimeout(() => { const n = prompt('Área dos pais\nNome da criança (aparece no jogo e é falado pela voz do aparelho; fica salvo só aqui):', Carro.d.nome); if (n !== null) { Carro.d.nome = n.trim().slice(0, 14); Carro.salva(); if (Carro.d.nome) Som.fala(`Oi, ${Carro.d.nome}! Vamos passear?`); } }, 30); } },
  des() {
    const m = Mundos.lista[0]; ceu(m, T * 40); c.fillStyle = m.chao; c.fillRect(0, 510, W, 210); poe(figura('fa0', 220, 290, m.fundo[0].desenha), W * .13, 530); poe(figura('fa1', 280, 260, m.fundo[1].desenha), W * .85, 530);
    c.fillStyle = m.estradaBorda; c.fillRect(0, 540, W, 86); c.fillStyle = m.estrada; c.fillRect(0, 548, W, 68);
    A.em(c, W / 2 - 170, 590 + Math.sin(T * 9) * 2, 0, 1.25, c => Carro.desenha(c, T * 6, false, Carro.d.mot === 0)); if (Carro.d.mot === 0) A.em(c, W / 2 - 390, 612, 0, 1.25, c => corpoMenina(c, T, Math.max(0, Math.sin(T * .8)) > .5 ? 1 : 0)); A.em(c, W / 2 - 20 + Math.sin(T * 1.3) * 60, 340 + Math.sin(T * 3) * 18, 0, 1.4, c => abelhinha(c, T));
    const n = Carro.d.nome; texto(n ? 'Os Carrinhos da' : 'Meus', W / 2, 92, 58, '#fff'); texto(n || 'Carrinhos', W / 2, 190, 118, '#ffd84d', '#d9417f');
    botao(W / 2 + 190, 470, 84, '#ff5d86', I.play, () => { Som.toca('festa'); Som.fala('Vamos arrumar o carrinho!'); vai(Garagem); }, true);
    botao(W - 70, 64, 32, '#9aa3b5', I.engrenagem, () => { }); botoes[botoes.length - 1].segura = true; if (this.segurando) texto('Segure...', W - 180, 64, 28);
    botao(70, 64, 36, '#5cc8ff', I.som, () => { Som.ligado = !Som.ligado; if (Som.ligado) { Som.toca('festa'); Som.fala('Som ligado!'); } if (!Som.ligado) { window.speechSynthesis?.cancel(); window.AndroidVoz?.cala(); } });
  }, solta() { this.segurando = false; }
};

// ---------- GARAGEM ----------
const CORES = ['#ff4d4d', '#ff9d2e', '#ffe03c', '#5fd45f', '#3fd0e0', '#4d7dff', '#9a5cf0', '#ff66b8', '#ffffff', '#8a5a3c', 'arco'];
const FERR = [
  c => { A.rr(c, -28, -20, 56, 40, 12, '#ffd84d'); A.ov(c, -10, -4, 5, 5, '#f0b429', 0); A.ov(c, 10, 6, 6, 6, '#f0b429', 0); A.ov(c, 20, -22, 9, 9, '#dff6ff', 3); A.ov(c, 6, -28, 6, 6, '#dff6ff', 3); },
  (c, k) => A.em(c, 0, 0, .6, 1, c => { A.rr(c, -8, -44, 16, 42, 7, '#e8a765'); A.rr(c, -15, -8, 30, 12, 3, '#cfd5e2'); A.suave(c, [[-17, 4], [17, 4], [15, 26], [0, 44], [-15, 26]], k); }),
  (c, k) => { A.rr(c, -17, -14, 34, 50, 7, k); A.rr(c, -12, -26, 24, 14, 5, '#cfd5e2'); A.rr(c, -6, -36, 12, 11, 3, '#fff'); [[24, -34], [34, -42], [36, -28]].forEach(p => A.ov(c, p[0], p[1], 4, 4, k, 0)); },
  (c, k) => A.em(c, 0, 0, -.5, 1, c => { A.pol(c, [[-26, -20], [26, -20], [20, 26], [-20, 26]], '#cfd5e2'); A.ov(c, 0, -20, 26, 9, k); A.suave(c, [[-26, -20], [-38, 0], [-34, 22], [-24, 0]], k, 3); })
];
const Garagem = {
  passo: 0, ferr: 1, cor: 7, pag: 0, S: 1.75, entra() { this.passo = 0; this.pag = 0; Som.mundo = 1; },
  get cx() { return this.passo === 1 ? Math.max(W / 2, 612) : W / 2; }, cy: 520, corAtual(x = 0) { const k = CORES[this.cor]; return k === 'arco' ? `hsl(${(T * 200 + x) % 360},95%,60%)` : k; },
  lista() { const g = Mundos.lista.filter(m => Carro.d.ganhos[m.id]).flatMap(m => [0, 1, 2].map(i => m.id + i)); return this.passo === 2 ? [...ADESIVOS, ...g] : this.passo === 3 ? RODAS.map((_, i) => i) : ENFEITES; },
  muda(d) { this.passo = lim(this.passo + d, 0, 4); this.pag = 0; Som.toca('toque'); Som.fala(['Escolha o carrinho!', 'Lave e pinte!', 'Cole os adesivos!', 'Troque as rodas!', 'Coloque os enfeites!'][this.passo]); Carro.salva(); },
  upd(dt) { this.gira = (this.gira || 0) * (1 - dt * 3); },
  des() {
    c.fillStyle = '#ffe3c2'; c.fillRect(0, 0, W, H); for (let x = 0; x < W; x += 160) { c.fillStyle = '#ffd6ab'; c.fillRect(x, 0, 80, 540); } c.fillStyle = '#b9c3dd'; c.fillRect(0, 540, W, 180); c.fillStyle = '#9ca8c8'; c.fillRect(0, 540, W, 12);
    A.rr(c, 150, 120, 170, 110, 14, '#bfefff'); A.li(c, [[235, 122], [235, 228]]); A.rr(c, W - 330, 200, 180, 14, 5, '#c98d5a'); [['#ff5d86', 0], ['#5cc8ff', 55], ['#8ee35a', 110]].forEach(([k, x]) => A.rr(c, W - 312 + x, 158, 36, 42, 6, k));
    A.ov(c, this.cx, this.cy + 14, 330, 44, '#8b97ba', 0); A.ov(c, this.cx, this.cy + 6, 330, 40, '#dfe5f5'); for (let i = 0; i < 9; i++) A.ov(c, this.cx - 280 + i * 70, this.cy + 42 - Math.abs(i - 4) * 5, 6, 6, (i + Math.floor(T * 3)) % 2 ? '#ffd84d' : '#ff9d3c', 0);
    A.em(c, this.cx, this.cy, 0, this.S, c => Carro.desenha(c, this.gira || 0));
    botao(66, 62, 38, '#ff9d3c', I.casa, () => { Carro.salva(); vai(Abertura); }); botao(W - 100, 96, 62, '#5fd45f', I.play, () => { Carro.salva(); Som.toca('festa'); Som.fala('Para onde vamos?'); vai(Mapa); }, this.passo === 4);
    if (this.passo > 0) botao(84, 380, 46, '#b58bff', I.esq, () => this.muda(-1)); if (this.passo < 4) botao(W - 84, 380, 46, '#b58bff', I.dir, () => this.muda(1), true);
    for (let i = 0; i < 5; i++) A.ov(c, W / 2 - 60 + i * 30, 40, i === this.passo ? 11 : 7, i === this.passo ? 11 : 7, i === this.passo ? '#ff5d86' : '#fff', 3);
    const tem = [4, 4][this.passo], bandeja = n => { const l = n * 104 + 24; A.rr(c, W / 2 - l / 2, 588, l, 116, 24, '#fff8e8', 5); return i => W / 2 - (n - 1) * 52 + i * 104; }, caixa = (x, sel) => A.rr(c, x - 45, 601, 90, 90, 18, sel ? '#ffe27a' : '#ffe9d6', sel ? 5 : 0);
    if (this.passo === 0) {
      const x = bandeja(8); MODELOS.forEach((m, i) => { caixa(x(i), Carro.d.modelo === i); const g = Carro.d.modelo; A.em(c, x(i), 674, 0, .29, c => { const v = Carro.d; Carro.d = { ...v, modelo: i, coisas: [] }; Carro.desenha(c); Carro.d = v; }); botoes.push({ x: x(i), y: 646, r: 50, acao: () => { Carro.d.modelo = i; Som.toca('mola'); solta(14, this.cx, this.cy - 60, { v: 420, cores: FESTA, tipo: 'estrela' }); } }); });
      MOTORISTAS.forEach((f, i) => { const k = x(i + 4); caixa(k, Carro.d.mot === i); A.em(c, k, 654, 0, .95, c => f(c)); if (i === 0) { A.ov(c, k + 36, 610, 17, 17, '#5fd45f', 3); A.em(c, k + 36, 610, .7, 1, c => { A.rr(c, -4, -11, 8, 15, 2, '#fff', 0); A.pol(c, [[-4, 5], [4, 5], [0, 11]], '#fff', 0); }); } botoes.push({ x: k, y: 646, r: 50, acao: () => { const abre = i === 0 && Carro.d.mot === 0; Carro.d.mot = i; Som.toca('bicho'); if (abre) vai(Personagem); } }); });
    } else if (this.passo === 1) {
      const x = bandeja(tem); FERR.forEach((f, i) => { caixa(x(i), this.ferr === i); A.em(c, x(i), 648, 0, .85, c => f(c, this.corAtual())); botoes.push({ x: x(i), y: 646, r: 50, acao: () => { this.ferr = i; Som.toca('toque'); } }); });
      A.rr(c, 138, 78, 206, 500, 28, '#fff8e8', 6); const marca = (x, y) => { A.ov(c, x, y, 15, 15, '#fff', 3); A.li(c, [[x - 6, y], [x - 1, y + 6], [x + 7, y - 6]], '#3fae4c', 5); };
      CORES.forEach((k, i) => {
        const sel = this.cor === i, arco = k === 'arco', X = arco ? 241 : 193 + i % 2 * 96, Y = arco ? 528 : 126 + Math.floor(i / 2) * 78;
        if (arco) { const e = sel ? 4 : 0; c.save(); A.rr(c, 154 - e, 494 - e, 174 + e * 2, 68 + e * 2, 24, '#fff', 0); c.clip(); ['#ff4d4d', '#ff9d2e', '#ffe03c', '#5fd45f', '#3fd0e0', '#4d7dff', '#9a5cf0'].forEach((q, n) => { c.fillStyle = q; c.fillRect(150 + n * 26, 480, 27, 96); }); c.restore(); A.rr(c, 154 - e, 494 - e, 174 + e * 2, 68 + e * 2, 24, null, sel ? 8 : 4); }
        else A.ov(c, X, Y, sel ? 38 : 33, sel ? 38 : 33, k, sel ? 8 : 4);
        if (sel) marca(X + (arco ? 74 : 26), Y + (arco ? -28 : -24));
        botoes.push({ x: X, y: Y, rw: arco ? 95 : 47, rh: arco ? 42 : 39, acao: () => { this.cor = i; if (!this.ferr) this.ferr = 1; Som.toca('toque'); } });
      });
    } else {
      const l = this.lista(), pags = Math.ceil(l.length / 6), it = l.slice(this.pag * 6, this.pag * 6 + 6), x = bandeja(6); this.slots = it.map((id, i) => ({ id, x: x(i), y: 646 }));
      this.slots.forEach(s => { caixa(s.x, false); A.em(c, s.x, s.y, 0, this.passo === 3 ? 1.1 : 1.05, this.passo === 3 ? RODAS[s.id] : (c => A.em(c, 0, s.id === 'baloes' ? 10 : 0, 0, s.id === 'baloes' ? .75 : .92, COISAS[s.id]))); });
      if (pags > 1) botao(W / 2 + 390, 646, 36, '#ff8fc0', I.dir, () => { this.pag = (this.pag + 1) % pags; Som.toca('toque'); });
    }
    if (preso?.tipo) A.em(c, preso.x, preso.y, 0, preso.tipo === 'ferr' ? 1.5 : this.S * 1.1, preso.tipo === 'ferr' ? c => FERR[this.ferr](c, this.corAtual(preso.x)) : preso.tipo === 'roda' ? RODAS[preso.id] : COISAS[preso.id]);
  },
  local(x, y) { return [(x - this.cx) / this.S, (y - this.cy) / this.S]; },
  toca(x, y) {
    const [lx, ly] = this.local(x, y), d = Carro.d;
    if (this.passo === 1) { if (Carro.dentro(lx, ly)) { preso = { tipo: 'ferr', x, y, ux: lx, uy: ly }; if (this.ferr === 3) this.balde(); else this.pinta(lx, ly, lx, ly); } return; }
    if (this.passo < 2) { if (Carro.dentro(lx, ly)) { Som.toca('buzina'); this.gira = 9; } return; }
    const s = this.slots?.find(s => Math.abs(s.x - x) < 52 && Math.abs(s.y - y) < 56); if (s) { preso = { tipo: this.passo === 3 ? 'roda' : 'coisa', id: s.id, x, y, x0: x, y0: y }; Som.toca('toque'); return; }
    if (this.passo !== 3) for (let i = d.coisas.length - 1; i >= 0; i--) { const k = d.coisas[i]; if (Math.hypot(k.x - lx, k.y - ly) < 32) { d.coisas.splice(i, 1); preso = { tipo: 'coisa', id: k.id, x, y, x0: -999, y0: 0 }; Som.toca('toque'); return; } }
  },
  move(x, y) { if (!preso?.tipo) return; preso.x = x; preso.y = y; if (preso.tipo === 'ferr' && this.ferr !== 3) { const [lx, ly] = this.local(x, y); this.pinta(preso.ux, preso.uy, lx, ly); preso.ux = lx; preso.uy = ly; } },
  balde() { const g = Carro.t; if (CORES[this.cor] === 'arco') { const q = g.createLinearGradient(-140, 0, 140, 0); for (let i = 0; i <= 6; i++) q.addColorStop(i / 6, `hsl(${i * 52},95%,62%)`); g.fillStyle = q; } else g.fillStyle = this.corAtual(); g.fillRect(-150, -190, 300, 200); Som.toca('agua'); solta(24, this.cx, this.cy - 160, { v: 460, larg: 160, cores: CORES[this.cor] === 'arco' ? FESTA : [CORES[this.cor]] }); },
  pinta(x1, y1, x2, y2) {
    const g = Carro.t, X = this.cx + x2 * this.S, Y = this.cy + y2 * this.S; g.save(); g.lineCap = 'round';
    if (this.ferr === 2) { const n = 10 + Math.hypot(x2 - x1, y2 - y1); g.fillStyle = this.corAtual(x2 * 2); for (let i = 0; i < n * 2; i++) { const a = Math.random() * 7, r = Math.sqrt(Math.random()) * 26, k = Math.random(); g.beginPath(); g.arc(mix(x1, x2, k) + Math.cos(a) * r, mix(y1, y2, k) + Math.sin(a) * r, 1.6, 0, 7); g.fill(); } }
    else { if (!this.ferr) { g.globalCompositeOperation = 'destination-out'; const a = Carro.d.coisas.length; Carro.d.coisas = Carro.d.coisas.filter(k => Math.hypot(k.x - x2, k.y - y2) > 24); if (a > Carro.d.coisas.length) Som.toca('nao'); solta(1, X, Y, { v: 90, g: -60, r: 18, tipo: 'bolha', cores: ['#e8faff'] }); } g.strokeStyle = this.corAtual(x2 * 2); g.lineWidth = this.ferr ? 32 : 46; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2 + .1, y2); g.stroke(); }
    g.restore(); if (T - (this.ultSom || 0) > .22) { this.ultSom = T; if (!this.ferr) Som.toca('agua'); }
  },
  solta(x, y) {
    if (!preso?.tipo || preso.tipo === 'ferr') return; const [lx, ly] = this.local(x, y), d = Carro.d, tocou = Math.hypot(x - preso.x0, y - preso.y0) < 18;
    if (preso.tipo === 'roda') { if (tocou) d.rodas = [preso.id, preso.id]; else if (Carro.dentro(lx, ly)) d.rodas[lx < 0 ? 0 : 1] = preso.id; else return; this.gira = 12; Som.toca('mola'); return; }
    if (tocou) d.coisas.push({ id: preso.id, x: this.passo === 4 ? sorte(-60, 60) : sorte(-105, 105), y: this.passo === 4 ? -170 : sorte(-76, -50) }); else if (Math.abs(lx) < 175 && ly > -240 && ly < 15) d.coisas.push({ id: preso.id, x: lx, y: ly }); else return;
    if (d.coisas.length > 40) d.coisas.shift(); const k = d.coisas[d.coisas.length - 1]; Som.toca('estrela'); solta(8, this.cx + k.x * this.S, this.cy + k.y * this.S, { v: 250, cores: FESTA, tipo: 'estrela' });
  }
};

// ---------- PERSONAGEM ----------
const Personagem = {
  f: 0, entra() { Som.fala('Vamos arrumar a menina!'); }, upd(dt) { this.f = Math.max(0, this.f - dt); },
  des() {
    c.fillStyle = '#ffe0ef'; c.fillRect(0, 0, W, H); for (let i = 0; i < 30; i++) A.pol(c, [0, 1, 2, 3, 4, 5].map(k => [(i * 211) % W + Math.sin(k * 1.047) * 30, (i * 157) % H + Math.cos(k * 1.047) * 30]), '#ffd2e6', 0);
    const m = Carro.d.menina, x0 = W - 690, gx = x0 / 2; A.ov(c, gx, 640, Math.min(150, gx - 10), 28, '#ffb9d8', 0); A.em(c, gx, 640, 0, Math.min(2.7, gx / 62), c => corpoMenina(c, T, this.f > 0 ? 1 : 0)); A.em(c, gx + Math.sin(T) * gx * .5, 100 + Math.sin(T * 3) * 14, 0, 1.4, c => abelhinha(c, T));
    A.rr(c, x0, 104, 670, 590, 34, '#fff8e8', 6);
    [['pele', PELES], ['cabelo', CABELOS], ['penteado', PENTEADOS], ['acessorio', ACESSORIOS], ['roupa', ROUPAS]].forEach(([k, l], j) => l.forEach((v, i) => {
      const x = x0 + 335 + (i - (l.length - 1) / 2) * 81, y = 164 + j * 117, sel = m[k] === i; if (k === 'penteado' || k === 'acessorio') { A.rr(c, x - 37, y - 45, 74, 92, 18, sel ? '#ffe27a' : '#ffe9d6', sel ? 5 : 0); A.em(c, x, y + 6, 0, .76, c => cabecaMenina(c, { ...m, [k]: i })); }
      else if (v === 'abelha') { A.ov(c, x, y, sel ? 35 : 30, sel ? 35 : 30, '#ffd034', sel ? 8 : 4); c.save(); c.beginPath(); c.arc(x, y, 26, 0, 7); c.clip(); c.fillStyle = A.cor; c.fillRect(x - 30, y - 14, 60, 9); c.fillRect(x - 30, y + 5, 60, 9); c.restore(); } else A.ov(c, x, y, sel ? 35 : 30, sel ? 35 : 30, v, sel ? 8 : 4);
      botoes.push({ x, y, rw: 40, rh: 50, acao: () => { m[k] = i; this.f = 1; Som.toca('estrela'); solta(10, gx, 330, { v: 380, cores: FESTA, tipo: 'estrela' }); } });
    }));
    botao(W - 72, 54, 44, '#5fd45f', (c, r) => A.li(c, [[-r * .4, 0], [-r * .08, r * .32], [r * .42, -r * .32]], '#fff', r * .24), () => { Carro.salva(); Som.toca('festa'); elogia(); vai(Garagem); }, true);
  }
};

// ---------- MAPA ----------
const Mapa = {
  entra() { Som.mundo = 2; }, upd() { },
  des() {
    c.fillStyle = '#ffdca8'; c.fillRect(0, 0, W, H); for (let i = 0; i < 40; i++) A.ov(c, (i * 173) % W, (i * 271) % H, 7, 7, '#ffd091', 0);
    texto(Carro.d.nome ? `Para onde vamos, ${Carro.d.nome}?` : 'Para onde vamos?', W / 2 + 20, 58, 46); const n = Mundos.lista.length, col = n > 6 ? 4 : 3, cw = Math.min(330, (W - (n > 6 ? 230 : 260)) / col), ch = 264;
    Mundos.lista.forEach((m, i) => {
      const lin = Math.floor(i / col), naLinha = Math.min(col, n - lin * col), x = W / 2 + 40 + (i % col - (naLinha - 1) / 2) * cw, y = 248 + Math.floor(i / col) * 300, w = cw - 34, k = 1 + (this.apertou === i ? .04 : 0);
      A.em(c, x, y, Math.sin(T * 1.5 + i) * .012, k, () => {
        A.rr(c, -w / 2 - 9, -ch / 2 - 9, w + 18, ch + 18, 30, '#fff', 5); c.save(); A.rr(c, -w / 2, -ch / 2, w, ch, 22, m.ceu[0], 0); c.clip(); c.fillStyle = m.ceu[1]; c.fillRect(-w / 2, -30, w, 60); c.fillStyle = m.morroPerto; c.beginPath(); c.ellipse(0, 70, w * .7, 70, 0, 0, 7); c.fill(); c.fillStyle = m.chao; c.fillRect(-w / 2, 62, w, 80);
        poe(figura('m0' + m.id, m.fundo[0].w, m.fundo[0].h, m.fundo[0].desenha), -w * .28, 84, .62); poe(figura('m1' + m.id, m.fundo[1].w, m.fundo[1].h, m.fundo[1].desenha), w * .2, 84, .62); A.em(c, 0, 116, 0, .72, c => m.bichos[0].desenha(c, T, 0)); c.restore();
      }); texto(m.nome, x, y + ch / 2 - 8, Math.min(32, cw * .13)); if (Carro.d.ganhos[m.id]) A.estrela(c, x + w / 2 - 8, y - ch / 2 + 12, 32 + Math.sin(T * 3 + i) * 2, '#ffd84d', 5);
      botoes.push({ x, y, rw: w / 2, rh: ch / 2, acao: () => { Som.toca('festa'); Som.fala(m.nome + '! Segure a seta verde para andar!'); vai(new Estrada(i)); } });
    });
    botao(66, 62, 38, '#ff9d3c', I.casa, () => vai(Abertura)); botao(70, H - 80, 46, '#5cc8ff', I.carro, () => vai(Garagem));
  }
};

// ---------- ESTRADA ----------
const ESC = .64, RAIO = 195;
class Estrada {
  constructor(i) { this.i = i; this.m = Mundos.lista[i]; }
  entra() {
    Som.mundo = this.i; const P = this.p = [[-900, 0], [900, 0]]; this.loops = []; this.molas = []; this.setas = []; this.pocas = []; this.estrelas = []; this.itens = []; let x = 900, y = 0;
    const plano = l => P.push([x += l, y]), morro = (dx, ny) => P.push([x += dx, y = ny]), linha = (a, b, h = 62) => { for (let q = a; q <= b; q += 105) this.estrelas.push({ x: q, y: this.alt(q) - h }); };
    const item = () => { const a = x; plano(620); this.itens.push({ x: a + 330, n: this.itens.length }); };
    const partes = [() => { const a = x; morro(520, -120); morro(560, 60); linha(a + 100, x - 60); }, () => { const a = x; plano(420); this.setas.push(a + 60); this.loops.push(a + 420); plano(560); linha(a + 640, x); }, () => { const a = x; plano(300); this.molas.push(a + 260); plano(900); for (let q = 0; q < 6; q++) this.estrelas.push({ x: a + 380 + q * 95, y: y - 130 - Math.sin((q + .5) / 6 * 3.14) * 170 }); }, () => { const a = x; plano(200); this.pocas.push(a + 330); plano(560); linha(a + 480, x); }, () => { const a = x; [-60, 20, -70, 30].forEach(v => morro(330, v)); linha(a + 100, x - 60); }];
    [0, 1, 2, 'i', 3, 4, 1, 'i', 2, 0, 3, 1, 'i', 4, 2].map((q, k) => typeof q === 'number' ? (q + this.i * (k > 2 && k % 2 ? 2 : 0)) % 5 : q).forEach(q => q === 'i' ? item() : partes[q]());
    this.fim = x + 700; P.push([x + 3200, y]);
    const longe = q => this.loops.every(l => Math.abs(l - q) > 360); this.fundos = []; this.frentes = []; this.bichos = []; let k = this.i;
    for (let q = -500; q < x + 2600; q += sorte(230, 420)) if (longe(q)) this.fundos.push({ x: q, k: k++ % 3, s: sorte(.75, 1.1) });
    for (let q = -500; q < x + 2600; q += sorte(200, 380)) this.frentes.push({ x: q, k: Math.floor(Math.random() * 3), dy: sorte(150, 235), s: sorte(.8, 1.15) });
    for (let q = 700; q < x + 1400; q += sorte(520, 820)) this.bichos.push({ x: q, k: k++ % 3, dy: sorte(145, 175), f: 0 });
    Object.assign(this, { x: 120, y: this.alt(120), vy: 0, v: 0, ar: false, giro: 0, rot: 0, cambalhota: 0, loop: null, feitos: new Set(), cont: 0, chegou: 0, camx: 0, camy: 0, acel: null, quieto: 0 }); this.camx = this.x - W * .3; this.camy = 0;
    const cv = figura('carro' + (Estrada.n = (Estrada.n || 0) + 1), 400, 290, g => { g.translate(0, -20); Carro.desenha(g, 0, true); }); this.sprite = cv; cache.delete('carro' + Estrada.n);
  }
  alt(x) { const P = this.p; let i = 1; while (i < P.length - 1 && P[i][0] < x) i++; const a = P[i - 1], b = P[i], k = lim((x - a[0]) / (b[0] - a[0]), 0, 1); return mix(a[1], b[1], (1 - Math.cos(k * Math.PI)) / 2); }
  get pos() { if (!this.loop) return [this.x, this.y]; const a = this.loop.a; return [this.loop.x + Math.sin(a) * RAIO, this.loop.y - RAIO + Math.cos(a) * RAIO]; }
  upd(dt) {
    const anda = this.acel != null && !this.chegou; if (!this.ar) this.v += ((anda ? 410 : 0) - this.v) * dt * (anda ? 1.9 : this.chegou ? 1.8 : 2.6); if (!anda && this.v < 25) this.v = 0;
    this.quieto = anda || this.loop || this.chegou ? 0 : this.quieto + dt; if (this.quieto > 7) { this.quieto = 3; Som.fala('Segure a seta verde para andar!'); }
    if (this.loop) { this.loop.a += dt * 3.3; this.giro += dt * 14; this.rot = -this.loop.a; if (this.loop.a >= Math.PI * 2) { this.feitos.add(this.loop.id); this.loop = null; this.rot = 0; this.v = 650; } }
    else {
      const x0 = this.x; this.x += this.v * dt; this.giro += this.v * dt / 19; const g = this.alt(this.x);
      if (this.ar) { this.vy += 1750 * dt; this.y += this.vy * dt; if (this.cambalhota > 0) this.cambalhota = Math.max(0, this.cambalhota - dt * 9); if (this.vy > 0 && this.y >= g) { this.y = g; this.ar = false; this.cambalhota = 0; this.vy = 0; solta(8, this.x, this.y, { larg: 60, v: 160, g: 200, vida: .6, cores: [this.m.estradaBorda, '#fff'] }); } } else this.y = g;
      const inc = this.ar ? this.rot * (1 - dt * 3) : Math.atan2(this.alt(this.x + 45) - this.alt(this.x - 45), 90); this.rot = mix(this.rot, inc, lim(dt * 14, 0, 1));
      const passou = q => x0 < q && this.x >= q;
      this.setas.forEach(q => { if (passou(q)) { this.v = 720; Som.toca('veloz'); } }); this.molas.forEach(q => { if (passou(q)) { this.vy = -1020; this.ar = true; this.v = Math.max(this.v, 410); Som.toca('mola'); solta(14, q, this.y, { v: 300, cores: FESTA, tipo: 'estrela' }); } });
      this.pocas.forEach(q => { if (Math.abs(q - this.x) < 130 && !this.ar && this.v > 60 && Math.random() < dt * 45) { solta(3, this.x - 50, this.y, { v: 330, sobe: 120, cores: ['#7fd4ff', '#b9ecff'] }); if (T - (this.sp || 0) > .5) { this.sp = T; Som.toca('agua'); } } });
      this.loops.forEach((q, id) => { if (passou(q) && !this.feitos.has(id)) { this.x = q; this.y = this.alt(q); this.ar = false; this.cambalhota = 0; this.loop = { x: q, y: this.y, a: 0, id }; Som.toca('veloz'); } });
      this.itens.forEach(it => { if (!it.ok && this.x > it.x - 30) { it.ok = true; it.t = 0; Som.toca('item'); elogia(); solta(26, it.x, this.alt(it.x) - 110, { v: 420, cores: FESTA, tipo: 'estrela' }); } });
      if (!this.chegou && this.x > this.fim) { this.chegou = .001; this.v = Math.max(this.v, 380); Som.toca('festa'); Som.fala('Chegamos!'); confete(); }
    }
    this.itens.forEach(it => { if (it.ok) it.t = Math.min(1, it.t + dt * 1.4); }); this.bichos.forEach(b => b.f = Math.max(0, b.f - dt * .8));
    const [px, py] = this.pos; this.estrelas.forEach(e => { if (!e.ok && Math.abs(e.x - px) < 85 && Math.abs(e.y - (py - 50)) < 115) { e.ok = true; this.cont++; Carro.d.estrelas++; Som.toca('estrela'); solta(5, e.x, e.y, { v: 200, vida: .6, cores: ['#ffd84d', '#fff3a8'], tipo: 'estrela' }); } });
    if (this.v > 520 && !this.loop) solta(1, px - 90, py - 14, { v: 60, g: -80, vida: .5, r: 16, cores: ['#fff'] });
    this.camx = mix(this.camx, px - W * .32, lim(dt * 7, 0, 1)); this.camy = mix(this.camy, this.loop ? this.loop.y - 95 : lim(py, -230, 90), lim(dt * 4, 0, 1));
    if (this.chegou) { this.chegou += dt; if (this.chegou > 3.6) { Carro.salva(); vai(new Atividade(this.i)); } }
  }
  pula() { if (this.loop || this.chegou) return; if (!this.ar) { this.ar = true; this.vy = -760; Som.toca('pulo'); } else if (!this.cambalhota) { this.cambalhota = Math.PI * 2; this.vy = Math.min(this.vy, -420); Som.toca('mola'); } }
  toca(x, y) { const X = x + this.camx, b = this.bichos.find(b => Math.abs(b.x - X) < 80 && Math.abs(this.alt(b.x) - this.camy + 470 + b.dy - 50 - y) < 85); if (b) { b.f = 1; Som.toca('bicho'); solta(8, b.x, this.alt(b.x) + b.dy - 100, { v: 260, g: 100, cores: ['#ff5d86', '#ff9db0'] }); } }
  des() {
    const m = this.m, cx = this.camx, ve = (x, f = 260) => x > cx - f && x < cx + W + f; ceu(m, cx); c.save(); c.translate(-cx, 470 - this.camy);
    this.fundos.forEach(o => { if (ve(o.x)) { const d = m.fundo[o.k]; poe(figura(m.id + 'f' + o.k, d.w, d.h, d.desenha), o.x, this.alt(o.x) - 4, o.s); } });
    const pts = []; for (let x = Math.floor(cx / 30) * 30 - 60; x < cx + W + 90; x += 30) pts.push([x, this.alt(x)]);
    c.fillStyle = m.chao; c.beginPath(); c.moveTo(pts[0][0], 1500); pts.forEach(p => c.lineTo(p[0], p[1] - 8)); c.lineTo(pts[pts.length - 1][0], 1500); c.fill();
    c.fillStyle = m.chaoEscuro; c.globalAlpha = .45; for (let x = Math.floor(cx / 170) * 170; x < cx + W + 170; x += 170) { const y = this.alt(x) + 105 + (x * 7 % 130 + 130) % 130; c.beginPath(); c.ellipse(x, y, 40, 9, 0, 0, 7); c.fill(); } c.globalAlpha = 1;
    c.save(); c.translate(0, 18); A.li(c, pts, m.estradaBorda, 78); A.li(c, pts, m.estrada, 62); c.restore();
    this.pocas.forEach(q => { if (ve(q)) { A.ov(c, q, this.alt(q) + 16, 135, 20, '#5cc3f5', 0); A.ov(c, q - 30, this.alt(q) + 11, 60, 6, '#a8e6ff', 0); } });
    this.setas.forEach(q => { if (ve(q)) for (let i = 0; i < 3; i++) { c.globalAlpha = .5 + .5 * Math.sin(T * 9 - i); A.li(c, [[q - 40 + i * 42, this.alt(q) + 2], [q - 18 + i * 42, this.alt(q) + 17], [q - 40 + i * 42, this.alt(q) + 32]], '#ff7a2e', 11); } c.globalAlpha = 1; });
    this.molas.forEach(q => { if (ve(q)) { const y = this.alt(q); A.li(c, [[q - 14, y + 18], [q + 14, y + 10], [q - 14, y + 2], [q + 14, y - 5]], A.cor, 6); A.rr(c, q - 44, y - 18, 88, 15, 7, '#ff5d86'); } });
    this.loops.forEach(q => { if (ve(q, 500)) { const y = this.alt(q) - RAIO; [[56, A.cor], [48, m.estradaBorda], [30, m.estrada]].forEach(([l, k]) => { c.beginPath(); c.arc(q, y, RAIO + 22, 0, 7); c.strokeStyle = k; c.lineWidth = l; c.stroke(); }); for (let i = 0; i < 12; i++) A.estrela(c, q + Math.cos(i * .5236) * (RAIO + 42), y + Math.sin(i * .5236) * (RAIO + 42), 13, FESTA[(i + Math.floor(T * 4)) % 6], 0); } });
    if (ve(this.fim, 500)) { const x = this.fim + 120, y = this.alt(x); [-150, 150].forEach(d => A.rr(c, x + d - 10, y - 330, 20, 340, 8, '#ff5d86')); A.rr(c, x - 172, y - 350, 344, 74, 12, '#fff'); for (let i = 0; i < 12; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2) { c.fillStyle = A.cor; c.fillRect(x - 162 + i * 27, y - 340 + j * 27, 27, 27); } if (Carro.d.nome) texto(Carro.d.nome, x, y - 385, 60, '#ffd84d', '#d9417f'); }
    this.estrelas.forEach((e, i) => { if (!e.ok && ve(e.x)) poe(figura('est', 50, 50, c => A.estrela(c, 0, 0, 23, '#ffd034'), false), e.x, e.y + Math.sin(T * 4 + i) * 5); });
    this.itens.forEach(it => { if (!it.ok && ve(it.x)) { const y = this.alt(it.x) - 95 + Math.sin(T * 3) * 9; A.em(c, it.x, y, T * .5, 1, c => A.estrela(c, 0, 0, 92, 'rgba(255,255,255,.6)', 0, 10, .7)); A.em(c, it.x, y, 0, 1, c => m.itens[it.n].desenha(c, T)); } });
    const [px, py] = this.pos; if (this.ar) A.ov(c, px, this.alt(px) + 14, 70, 9, 'rgba(60,40,60,.2)', 0);
    A.em(c, px, py + 14, 0, 1, c => { c.translate(0, -45); c.rotate(this.rot - this.cambalhota); c.translate(0, 45); c.scale(ESC, ESC); c.save(); c.translate(0, this.loop ? 0 : Math.sin(T * 18) * 1.5); c.drawImage(this.sprite, -this.sprite.lw / 2, -this.sprite.oy + 20, this.sprite.lw, this.sprite.lh); c.restore(); Carro.rodas(c, this.giro); });
    { const bx = this.bx = mix(this.bx ?? px, px + 125, .08), by = this.by = mix(this.by ?? py, py - 150, .08); A.em(c, bx + Math.sin(T * 1.7) * 26, by + Math.sin(T * 3.1) * 16, 0, 1, c => abelhinha(c, T)); }
    this.frentes.forEach(o => { if (ve(o.x)) { const d = m.frente[o.k]; poe(figura(m.id + 'p' + o.k, d.w, d.h, d.desenha), o.x, this.alt(o.x) + o.dy, o.s); } });
    this.bichos.forEach(b => { if (ve(b.x)) A.em(c, b.x, this.alt(b.x) + b.dy - Math.abs(Math.sin(b.f * 9)) * 38 * (b.f > 0), 0, 1, c => m.bichos[b.k].desenha(c, T + b.k, b.f)); });
    desenhaParticulas(false); c.restore(); clima(m, cx);
    // painel
    const l = 340, x0 = W / 2 - l / 2; A.rr(c, x0 - 14, 26, l + 28, 26, 13, '#fff', 4); A.rr(c, x0 - 9, 31, 18 + l * lim(this.x / this.fim, 0, 1), 16, 8, '#ff8fc0', 0); this.itens.forEach(it => { if (!it.ok) A.estrela(c, x0 + l * it.x / this.fim, 39, 15, '#ffd84d', 3); }); A.em(c, x0 + l * lim(this.x / this.fim, 0, 1), 38, 0, .75, c => Carro.cabeca(c, Carro.d.mot));
    A.rr(c, W - 400, 18, 246, 84, 24, 'rgba(255,255,255,.75)', 4); this.itens.forEach((it, i) => { const X = W - 354 + i * 77; if (!it.ok) A.ov(c, X, 60, 24, 24, 'rgba(120,90,110,.25)', 0); else { const k = it.t * it.t * (3 - 2 * it.t); A.em(c, mix(W * .35, X, k), mix(330, 60, k), 0, mix(1.3, .6, k), c => m.itens[i].desenha(c, T)); } });
    A.estrela(c, 154, 62, 27, '#ffd034', 4); texto(this.cont, 214, 64, 38);
    botao(66, 62, 38, '#ff9d3c', I.casa, () => { Carro.salva(); vai(Mapa); }); botao(76, H - 80, 46, '#ffb03c', I.buzina, () => { Som.toca('buzina'); this.bichos.forEach(b => { if (ve(b.x, 0)) b.f = 1; }); });
    if (!this.chegou) {
      const ap = this.acel != null; A.em(c, W - 112, H - 108, 0, ap ? .92 : 1, c => { c.translate(-(W - 112), -(H - 108)); botao(W - 112, H - 108, 80, ap ? '#3fae4c' : '#5fd45f', I.frente, () => { }, !ap && this.quieto > 1); }); const g = botoes[botoes.length - 1]; g.gas = true; g.r = 100;
      botao(W - 112, H - 292, 62, this.ar ? '#3f9be0' : '#5cc8ff', I.cima, () => this.pula()); botoes[botoes.length - 1].r = 76;
    }
  }
}

// ---------- ATIVIDADE FINAL ----------
class Atividade {
  constructor(i) { this.i = i; this.m = Mundos.lista[i]; this.alvo = 0; this.etapa = 0; this.parado = 0; this.usados = []; this.fim = 0; }
  entra() { setTimeout(() => { if (cena === this) Som.fala(this.m.falas[0]); }, 700); }
  lugar(i) { return [W - 150, 190 + i * 170]; }
  usa(i) {
    if (this.usados.includes(i) || this.fim) return; if (i !== this.alvo) { Som.toca('nao'); Som.fala(this.m.falas[this.alvo]); this.parado = 9; return; }
    this.usados.push(i); this.alvo++; this.parado = 0; Som.toca('item'); solta(34, W * .47, 380, { v: 480, larg: 90, cores: FESTA, tipo: 'estrela' }); if (this.alvo < 3) setTimeout(() => { if (cena === this) Som.fala(this.m.falas[this.alvo]); }, 1300); else { this.fim = .001; confete(); Som.toca('festa'); elogia(); }
  }
  upd(dt) { this.parado += dt; this.etapa = Math.min(this.alvo, this.etapa + dt * .8); if (this.fim && (this.fim += dt) > 4.4) vai(new Premio(this.i)); if (this.voa && (this.voa.k += dt * 2.4) >= 1) { const i = this.voa.i; this.voa = null; this.usa(i); } }
  des() {
    const m = this.m; ceu(m, 300); c.fillStyle = m.chao; c.fillRect(0, 500, W, 220); poe(figura(m.id + 'f0', m.fundo[0].w, m.fundo[0].h, m.fundo[0].desenha), W * .08, 520); poe(figura(m.id + 'f1', m.fundo[1].w, m.fundo[1].h, m.fundo[1].desenha), W * .74, 520, .9);
    A.em(c, W * .19, 640, 0, .95, c => Carro.desenha(c, 0, false, Carro.d.mot === 0)); if (Carro.d.mot === 0) A.em(c, W * .19 + 165, 664, 0, .92, c => corpoMenina(c, T, this.fim || this.etapa < this.alvo ? 1 : 0)); A.ov(c, W * .47, 600, 270, 34, m.chaoEscuro, 0); A.em(c, W * .47, 606, 0, 1.3, c => m.cena.desenha(c, T, this.etapa));
    m.bichos.forEach((b, i) => A.em(c, W * .36 + i * 170, 704 - (this.fim ? Math.abs(Math.sin(T * 6 + i)) * 40 : 0), 0, .9, c => b.desenha(c, T + i, this.fim ? 1 : 0)));
    for (let i = 0; i < 3; i++) { if (this.usados.includes(i) || preso?.i === i || this.voa?.i === i) continue; const [x, y] = this.lugar(i), k = i === this.alvo; A.ov(c, x, y, 74, 74, k ? '#fff6c2' : 'rgba(255,255,255,.65)', k ? 6 : 3); A.em(c, x, y, k ? Math.sin(T * 4) * .1 : 0, k ? 1.08 + Math.sin(T * 5) * .06 : .85, c => m.itens[i].desenha(c, T)); }
    const solto = (i, x, y) => A.em(c, x, y, Math.sin(T * 9) * .12, 1.5, c => m.itens[i].desenha(c, T)); if (preso?.item) solto(preso.i, preso.x, preso.y); if (this.voa) solto(this.voa.i, mix(this.lugar(this.voa.i)[0], W * .47, this.voa.k), mix(this.lugar(this.voa.i)[1], 430, this.voa.k));
    if (!this.fim && !preso && !this.voa && this.parado > 4) { const k = (T * .55) % 1, [x, y] = this.lugar(this.alvo); c.globalAlpha = Math.sin(k * 3.14); A.em(c, mix(x, W * .47, k), mix(y, 430, k) + 30, -.3, 1, c => { A.rr(c, -11, -34, 22, 52, 11, '#ffe2cc'); A.rr(c, -24, 2, 52, 42, 18, '#ffe2cc'); }); c.globalAlpha = 1; }
    clima(m); botao(66, 62, 38, '#ff9d3c', I.casa, () => vai(Mapa));
  }
  toca(x, y) { for (let i = 0; i < 3; i++) { const [a, b] = this.lugar(i); if (!this.usados.includes(i) && !this.voa && Math.hypot(a - x, b - y) < 86) { preso = { item: true, i, x, y, x0: x, y0: y }; Som.toca('toque'); return; } } }
  move(x, y) { if (preso?.item) { preso.x = x; preso.y = y; } }
  solta(x, y) { if (!preso?.item) return; const i = preso.i; if (Math.hypot(x - preso.x0, y - preso.y0) < 20) { if (i === this.alvo) this.voa = { i, k: 0 }; else this.usa(i); } else if (x < W - 260) this.usa(i); }
}

// ---------- PRÊMIO ----------
class Premio {
  constructor(i) { this.i = i; this.m = Mundos.lista[i]; this.t = 0; this.ab = 0; }
  entra() { Carro.d.ganhos[this.m.id] = 1; Carro.salva(); setTimeout(() => { if (cena === this) Som.fala('Abra o presente!'); }, 1500); }
  upd(dt) { const a = this.t; this.t += dt; [.4, .8, 1.2].forEach(q => { if (a < q && this.t >= q) Som.toca('estrela'); }); if (this.ab) this.ab += dt; }
  des() {
    ceu(this.m, 700); c.fillStyle = 'rgba(70,30,80,.35)'; c.fillRect(0, 0, W, H); const x = W / 2; A.em(c, x, 330, T * .15, 1, c => A.estrela(c, 0, 0, 420, 'rgba(255,240,170,.35)', 0, 14, .7));
    A.rr(c, x - 330, 90, 660, 470, 50, '#fff8e8', 7); for (let i = 0; i < 3; i++) { const k = lim((this.t - .4 - i * .4) * 4, 0, 1); if (k) A.em(c, x - 150 + i * 150, 120 - (i === 1) * 24, (1 - k) * 2, k * (1 + Math.sin(T * 3 + i) * .04), c => A.estrela(c, 0, 0, 68, '#ffd034', 6)); }
    if (Carro.d.mot === 0) A.em(c, Math.max(80, x - 460), 690 - Math.abs(Math.sin(T * 5)) * 34, 0, 1.4, c => corpoMenina(c, T, 1)); A.em(c, Math.min(W - 60, x + 430) + Math.sin(T * 2) * 24, 260 + Math.sin(T * 3) * 24, 0, 1.7, c => abelhinha(c, T));
    if (!this.ab) { const b = Math.sin(T * 14) * .04 * (Math.sin(T * 2) > 0); A.em(c, x, 500, b, 1.35, c => { A.rr(c, -85, -120, 170, 120, 12, '#5fd4c0'); A.rr(c, -98, -150, 196, 42, 12, '#7be8d4'); A.rr(c, -16, -150, 32, 150, 2, '#ff5d86'); A.em(c, 0, -166, 0, 1.3, COISAS.laco); }); botoes.push({ x, y: 400, r: 170, acao: () => { this.ab = .001; Som.toca('item'); Som.fala('Você ganhou adesivos novos para o carrinho!'); confete(); solta(30, x, 380, { v: 520, cores: FESTA, tipo: 'estrela', tela: true }); } }); }
    else { texto('Adesivos novos!', x, 236, 46, '#ff5d86', '#fff'); for (let i = 0; i < 3; i++) { const k = lim((this.ab - i * .2) * 3, 0, 1); if (k) A.em(c, x - 200 + i * 200, 390, Math.sin(T * 3 + i) * .08, k * 1.45, c => { A.ov(c, 0, 0, 62, 62, ['#ffd9ea', '#d9f3ff', '#e6f9d2'][i], 0); this.m.itens[i].desenha(c, T); }); }
      if (this.ab > 1.2) { botao(x - 200, 610, 60, '#ff9d3c', I.denovo, () => vai(new Estrada(this.i))); botao(x, 610, 60, '#5cc8ff', I.carro, () => { vai(Garagem); Garagem.muda(2); Garagem.pag = 1; }); botao(x + 200, 610, 60, '#5fd45f', I.mapa, () => vai(Mapa), true); } }
  }
}

// ---------- LAÇO PRINCIPAL ----------
let ult = 0, dedo = null;
function passo(dt) { T += dt; troca = Math.max(0, troca - dt * 2.5); cena.upd(dt); particulas.forEach(p => { p.v -= dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; }); particulas = particulas.filter(p => p.v > 0); }
function pinta() {
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.fillStyle = '#8fe0ff'; c.fillRect(0, 0, tela.width, tela.height); c.save(); if (virado) c.setTransform(0, esc, -esc, 0, tela.width - oy, ox); else c.setTransform(esc, 0, 0, esc, ox, oy); c.beginPath(); c.rect(0, 0, W, H); c.clip(); botoes = []; c.save(); cena.des(); c.restore(); if (!(cena instanceof Estrada)) desenhaParticulas(false); desenhaParticulas(true); if (troca) { c.globalAlpha = troca; c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); c.globalAlpha = 1; } c.restore();
}
function quadro(t) { requestAnimationFrame(quadro); const dt = Math.min(.04, (t - ult) / 1000 || 0); ult = t; passo(dt); pinta(); Som.musica(); }
tela.addEventListener('pointerdown', e => {
  e.preventDefault(); Som.acorda(); const [x, y] = posicao(e); if (dedo !== null && !(cena instanceof Estrada)) return; dedo = e.pointerId; try { tela.setPointerCapture(dedo); } catch (_) { }
  const b = [...botoes].reverse().find(b => b.rw ? Math.abs(x - b.x) < b.rw && Math.abs(y - b.y) < b.rh : Math.hypot(x - b.x, y - b.y) < b.r); if (b) { if (b.gas) cena.acel = e.pointerId; else if (b.segura) cena.segurando = true; else if (troca < .6) b.acao(); } else cena.toca?.(x, y);
});
tela.addEventListener('pointermove', e => { if (e.pointerId === dedo) cena.move?.(...posicao(e)); });
const larga = cancelado => e => { Som.acorda(true); if (cena.acel === e.pointerId) cena.acel = null; if (e.pointerId !== dedo) return; dedo = null; if (!cancelado) cena.solta?.(...posicao(e)); else cena.segurando = false; preso = null; };
tela.addEventListener('pointerup', larga(false)); tela.addEventListener('pointercancel', larga(true));
document.addEventListener('touchmove', e => e.preventDefault(), { passive: false }); document.addEventListener('contextmenu', e => e.preventDefault());
document.addEventListener('visibilitychange', () => { if (document.hidden) { cena.acel = null; Carro.salva(); Som.ctx?.suspend(); window.speechSynthesis?.cancel(); Som.mudo?.pause(); Som.solto = false; } });
addEventListener('resize', medir); window.visualViewport?.addEventListener('resize', medir); if (window.ResizeObserver) new ResizeObserver(medir).observe(tela);
['touchend', 'click', 'keydown'].forEach(n => addEventListener(n, () => Som.acorda(true), { passive: true })); addEventListener('orientationchange', () => setTimeout(medir, 300));
medir(); Carro.inicia(); cena = Abertura; cena.entra(); requestAnimationFrame(quadro);
if ('serviceWorker' in navigator && isSecureContext) navigator.serviceWorker.register('sw.js').catch(() => { });
