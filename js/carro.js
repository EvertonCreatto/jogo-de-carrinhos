// Carro personalizável. Origem no chão, no centro do carro; uns 270 de largura por 190 de altura.
const RODAS_X = [-80, 82];
const MODELOS = [
  { cor: '#ff7eb6', mot: [4, -113], corpo: 'M-130,-32 Q-140,-84 -95,-90 Q-76,-164 0,-166 Q70,-164 90,-96 Q136,-90 133,-38 Q132,-26 112,-26 L-112,-26 Q-128,-26 -130,-32Z', jan: ['M-70,-92 Q-55,-149 0,-150 Q54,-149 70,-92Z'] },
  { cor: '#5cc8ff', mot: [30, -108], corpo: 'M-136,-84 Q-136,-92 -128,-92 L-34,-92 L-22,-152 Q-18,-166 -4,-166 L44,-166 Q60,-166 68,-150 L90,-98 Q136,-94 136,-62 L136,-34 Q136,-26 128,-26 L-128,-26 Q-136,-26 -136,-34Z', jan: ['M-12,-94 L-3,-142 Q-1,-150 6,-150 L42,-150 Q50,-150 54,-140 L72,-94Z'] },
  { cor: '#ffd34d', mot: [40, -108], carona: [-78, -108], corpo: 'M-136,-34 L-136,-146 Q-136,-170 -112,-170 L82,-170 Q106,-170 114,-146 L134,-84 Q136,-78 136,-34 Q136,-26 128,-26 L-128,-26 Q-136,-26 -136,-34Z', jan: ['M-118,-92 L-118,-142 Q-118,-150 -110,-150 L-46,-150 Q-38,-150 -38,-142 L-38,-92Z', 'M-20,-92 L-20,-142 Q-20,-150 -12,-150 L76,-150 Q88,-150 92,-140 L108,-92Z'] },
  { cor: '#8ee35a', mot: [-14, -116], aberto: true, corpo: 'M-134,-40 Q-140,-96 -88,-96 L46,-96 Q132,-92 136,-44 Q136,-26 120,-26 L-118,-26 Q-134,-26 -134,-40Z', jan: [] }
].map(m => ({ ...m, corpo: new Path2D(m.corpo), jan: m.jan.map(j => new Path2D(j)) }));

// ---- personagem: aparência escolhida no editor ----
const PELES = ['#ffe6d3', '#ffd9bd', '#f3c19a', '#d99f70', '#a9714b', '#7a4a30'];
const CABELOS = ['#f7dc7a', '#e0a83c', '#d9632e', '#a86a3a', '#6e4023', '#2e1c18', '#ff8fc0', '#9a7bf0'];
const ROUPAS = ['abelha', '#ff7eb6', '#b58bff', '#5cc8ff', '#5fd45f', '#ff5d5d', '#ffffff'];
const PENTEADOS = [ // [parte de trás, parte da frente]
  [(c, h) => { A.ov(c, -36, 6, 13, 22, h, 3, .4); A.ov(c, 36, 6, 13, 22, h, 3, -.4); A.ov(c, 0, -4, 31, 31, h, 3); }],
  [(c, h) => { A.suave(c, [[-34, 46], [-38, -14], [-24, -40], [24, -40], [38, -14], [34, 46], [0, 34]], h, 3); }],
  [(c, h) => { [[-30, 20], [30, 20], [-36, 2], [36, 2], [-30, -16], [30, -16], [-16, -29], [16, -29], [0, -33]].forEach(p => A.ov(c, p[0], p[1], 14, 14, h, 3)); A.ov(c, 0, -4, 30, 28, h, 0); }],
  [(c, h) => { A.rr(c, -33, -35, 66, 56, 26, h, 3); }],
  [(c, h) => { A.suave(c, [[-14, -26], [-50, -36], [-62, 0], [-50, 34], [-38, 18], [-34, -4]], h, 3); A.ov(c, 0, -4, 31, 31, h, 3); }],
  [(c, h) => { A.ov(c, -23, -33, 14, 14, h, 3); A.ov(c, 23, -33, 14, 14, h, 3); A.ov(c, 0, -4, 31, 31, h, 3); }]
];
const laco = (c, x, y, k, cor) => A.em(c, x, y, 0, k, c => { A.suave(c, [[0, 0], [-24, -16], [-24, 16]], cor, 4); A.suave(c, [[0, 0], [24, -16], [24, 16]], cor, 4); A.ov(c, 0, 0, 6, 6, cor, 3); });
const ACESSORIOS = [
  (c, m) => [-31, 31].forEach(x => m.penteado === 0 || m.penteado === 5 ? A.ov(c, x * (m.penteado ? .72 : 1), m.penteado ? -22 : -13, 6.5, 6.5, '#ff5fa2', 3) : A.ov(c, x * .8, -14, 6, 6, '#ff5fa2', 3)),
  c => laco(c, 0, -32, .95, '#ff5fa2'),
  c => { A.li(c, [[-4, 5], [4, 5]], '#e0457f', 3); [-12, 12].forEach(x => { c.beginPath(); c.arc(x, 5, 9.5, 0, 7); c.fillStyle = 'rgba(200,240,255,.35)'; c.fill(); c.strokeStyle = '#e0457f'; c.lineWidth = 3.5; c.stroke(); }); },
  c => { c.beginPath(); c.arc(0, 0, 32, -2.6, -.54); c.strokeStyle = '#ffd034'; c.lineWidth = 6; c.stroke(); [-14, 14].forEach(x => { A.li(c, [[x * .7, -30], [x, -46]], A.cor, 4); A.ov(c, x * 1.1, -49, 6.5, 6.5, '#ffd034', 3); }); },
  c => { A.pol(c, [[-19, -24], [-22, -46], [-10, -36], [0, -51], [10, -36], [22, -46], [19, -24]], '#ffd34d', 3); A.ov(c, 0, -32, 3.5, 3.5, '#ff5d86', 0); },
  c => { for (let i = 0; i < 5; i++) A.ov(c, 20 + Math.cos(i * 1.257) * 7, -21 + Math.sin(i * 1.257) * 7, 6, 6, '#fff', 2.5); A.ov(c, 20, -21, 5, 5, '#ffd034', 2.5); }
];
const cabecaMenina = (c, m = Carro.d.menina) => {
  const p = PELES[m.pele], h = CABELOS[m.cabelo]; PENTEADOS[m.penteado][0](c, h); A.ov(c, 0, 4, 26, 24, p, 3);
  c.beginPath(); c.moveTo(-27, 0); c.quadraticCurveTo(-22, -31, 2, -30); c.quadraticCurveTo(24, -28, 27, 0); if (m.penteado === 3) { c.lineTo(20, -9); c.lineTo(-20, -9); } else { c.quadraticCurveTo(12, -4, 4, -16); c.quadraticCurveTo(-8, -2, -27, 0); } c.closePath(); A.fim(c, h, 0);
  A.rosto(c, 1, 5, 23, 4); ACESSORIOS[m.acessorio](c, m);
};
// menina em pé: origem nos pés, ~185 de altura; feliz = 0..1 levanta os braços
const corpoMenina = (c, t = 0, feliz = 0, m = Carro.d.menina) => {
  const p = PELES[m.pele], r = ROUPAS[m.roupa], ab = r === 'abelha', cor = ab ? '#ffd034' : r, b = 30 - feliz * 74 + Math.sin(t * (feliz ? 9 : 2)) * 5;
  if (ab) [-1, 1].forEach(s => A.ov(c, s * 38, -88 + Math.sin(t * 12) * 2, 20, 13, '#e4f7ff', 3, s * -.5));
  [-12, 12].forEach(x => { A.li(c, [[x, -40], [x, -8]], A.cor, 17); A.li(c, [[x, -40], [x, -8]], p, 10); A.ov(c, x + 3, -6, 13, 7, '#ff5d86', 3); });
  [-1, 1].forEach(s => { const q = [[s * 18, -92], [s * 46, -92 + b]]; A.li(c, q, A.cor, 16); A.li(c, q, p, 9); });
  const vest = () => { c.beginPath(); c.moveTo(-17, -102); c.lineTo(17, -102); c.quadraticCurveTo(24, -62, 40, -36); c.quadraticCurveTo(0, -24, -40, -36); c.quadraticCurveTo(-24, -62, -17, -102); c.closePath(); };
  vest(); A.fim(c, cor, 0); c.save(); vest(); c.clip(); if (ab) { c.fillStyle = '#4a2f3a'; c.fillRect(-50, -84, 100, 11); c.fillRect(-50, -59, 100, 12); } else { c.fillStyle = 'rgba(255,255,255,.45)'; c.fillRect(-50, -48, 100, 8); } c.restore(); vest(); A.fim(c, null, 4);
  A.em(c, 0, -130, Math.sin(t * 2) * .04, 1.12, c => cabecaMenina(c, m));
};
const abelhinha = (c, t = 0) => { const w = Math.sin(t * 28) * .35; A.ov(c, -4, -17, 9, 15, '#e4f7ff', 3, -.4 + w); A.ov(c, 8, -17, 8, 13, '#e4f7ff', 3, .5 - w); c.save(); c.beginPath(); c.ellipse(0, 0, 24, 17, 0, 0, 7); A.fim(c, '#ffd034', 0); c.clip(); c.fillStyle = A.cor; c.fillRect(-15, -20, 7, 40); c.fillRect(-2, -20, 7, 40); c.restore(); A.ov(c, 0, 0, 24, 17, null, 3.5); A.olho(c, 14, -3, 3.5); A.sorriso(c, 15, 3, 4, 2); A.li(c, [[16, -14], [21, -24]], A.cor, 3); A.ov(c, 22, -25, 3, 3, A.cor, 0); };
// cabeça do motorista centrada em (0,0), raio ~28
const MOTORISTAS = [
  c => cabecaMenina(c),
  (c) => { A.pol(c, [[-27, -8], [-25, -40], [-4, -26]], '#ffb45e', 3); A.pol(c, [[27, -8], [25, -40], [4, -26]], '#ffb45e', 3); A.ov(c, 0, 0, 30, 27, '#ffb45e', 3); A.li(c, [[0, -25], [0, -15]], '#e0862e', 5); A.rosto(c, 0, 0, 26, 5); A.li(c, [[-38, 4], [-24, 6]], A.cor, 2); A.li(c, [[38, 4], [24, 6]], A.cor, 2); },
  (c) => { A.ov(c, -13, -38, 9, 22, '#fff', 3, -.15); A.ov(c, 13, -38, 9, 22, '#fff', 3, .15); A.ov(c, -13, -38, 3, 13, '#ffb3c6', 0, -.15); A.ov(c, 13, -38, 3, 13, '#ffb3c6', 0, .15); A.ov(c, 0, 0, 29, 27, '#fff', 3); A.rosto(c, 0, 0, 26, 5); },
  (c) => { [-20, 0, 20].forEach(x => A.pol(c, [[x - 10, -20], [x, -40 + Math.abs(x) * .3], [x + 10, -20]], '#ff9d3c', 3)); A.ov(c, 0, 0, 31, 27, '#7bd86a', 3); A.rosto(c, 0, -2, 28, 5); }
];

const RODAS = [
  c => { A.ov(c, 0, 0, 30, 30, '#4a4a58'); A.ov(c, 0, 0, 16, 16, '#e6e9f2', 3); for (let i = 0; i < 5; i++) A.ov(c, Math.cos(i * 1.257) * 9, Math.sin(i * 1.257) * 9, 2.5, 2.5, A.cor, 0); },
  c => { A.ov(c, 0, 0, 30, 30, '#3fae4c'); A.ov(c, 0, 0, 23, 23, '#fff3dc', 0); A.ov(c, 0, 0, 20, 20, '#ff5d6c', 0); for (let i = 0; i < 6; i++) A.ov(c, Math.cos(i * 1.047) * 12, Math.sin(i * 1.047) * 12, 2, 4, A.cor, 0, i * 1.047 + 1.57); },
  c => { for (let i = 0; i < 6; i++) A.ov(c, Math.cos(i * 1.047) * 18, Math.sin(i * 1.047) * 18, 12, 12, i % 2 ? '#ff8fc0' : '#ffc4de', 3); A.ov(c, 0, 0, 12, 12, '#ffd84d', 3); },
  c => { A.ov(c, 0, 0, 30, 30, '#e8a765'); A.ov(c, 0, 0, 24, 24, '#ff9ccb', 0); A.ov(c, 0, 0, 9, 9, '#fff3dc', 3); for (let i = 0; i < 8; i++) A.em(c, Math.cos(i * .785) * 17, Math.sin(i * .785) * 17, i * 1.9, 1, c => A.li(c, [[-3, 0], [3, 0]], ['#5cc8ff', '#fff', '#ffe066', '#8ee35a'][i % 4], 4)); },
  c => { A.ov(c, 0, 0, 30, 30, '#8a5cf0'); A.estrela(c, 0, 0, 24, '#ffd84d', 3); },
  c => { ['#ff5d5d', '#ff9d3c', '#ffe04d', '#6ddb6a', '#5cb8ff', '#b07bff'].forEach((k, i) => A.ov(c, 0, 0, 30 - i * 4.6, 30 - i * 4.6, k, i ? 0 : 4)); },
  c => { A.ov(c, 0, 0, 30, 30, '#ffb52e'); for (let i = 0; i < 6; i++) A.ov(c, Math.cos(i * 1.047) * 17, Math.sin(i * 1.047) * 17, 6.5, 6.5, '#ffe28a', 2.5); A.ov(c, 0, 0, 8, 8, '#ffe28a', 2.5); }
];

const coracao = (c, r, f, lw = 4) => { c.beginPath(); c.moveTo(0, r * .9); c.bezierCurveTo(-r * 1.7, -r * .2, -r * .8, -r * 1.3, 0, -r * .45); c.bezierCurveTo(r * .8, -r * 1.3, r * 1.7, -r * .2, 0, r * .9); A.fim(c, f, lw); };
const petalas = (c, n, d, r, f) => { for (let i = 0; i < n; i++) A.ov(c, Math.cos(i * 6.283 / n) * d, Math.sin(i * 6.283 / n) * d, r, r, typeof f === 'string' ? f : f[i % f.length], 3); A.ov(c, 0, 0, r * .85, r * .85, '#ffe04d', 3); };
// adesivos/enfeites centrados em (0,0), ~60 px
const COISAS = {
  coracao: c => coracao(c, 26, '#ff5d86'), estrela: c => A.estrela(c, 0, 0, 30, '#ffd84d'), flor: c => petalas(c, 5, 17, 12, '#ff8fc0'),
  arcoiris: c => { ['#ff5d5d', '#ffb03c', '#ffe95c', '#6ddb6a', '#5cb8ff'].forEach((k, i) => { c.beginPath(); c.arc(0, 16, 31 - i * 5.5, Math.PI, 0); c.strokeStyle = k; c.lineWidth = 6; c.lineCap = 'butt'; c.stroke(); }); A.ov(c, -23, 17, 13, 9, '#fff', 3); A.ov(c, 23, 17, 13, 9, '#fff', 3); },
  borboleta: c => { A.ov(c, -16, -9, 15, 17, '#b58bff', 3, -.4); A.ov(c, 16, -9, 15, 17, '#b58bff', 3, .4); A.ov(c, -12, 14, 11, 11, '#ff9ccb', 3); A.ov(c, 12, 14, 11, 11, '#ff9ccb', 3); A.ov(c, 0, 0, 5, 22, '#6b4a5a', 0); },
  carinha: c => { A.ov(c, 0, 0, 27, 27, '#ffe04d'); A.rosto(c, 0, -4, 22, 4.5); },
  laco: c => { A.suave(c, [[0, 0], [-42, -28], [-42, 28]], '#ff5fa2'); A.suave(c, [[0, 0], [42, -28], [42, 28]], '#ff5fa2'); A.ov(c, 0, 0, 9, 10, '#ff8fc0'); },
  coroa: c => { A.pol(c, [[-32, 22], [-36, -18], [-16, 0], [0, -28], [16, 0], [36, -18], [32, 22]], '#ffd34d'); A.ov(c, 0, 9, 6, 6, '#ff5d86', 3); A.ov(c, -18, 11, 4, 4, '#5cc8ff', 3); A.ov(c, 18, 11, 4, 4, '#5cc8ff', 3); },
  baloes: c => { [[-18, -36, '#ff6b6b'], [18, -38, '#5cc8ff'], [0, -52, '#ffd84d']].forEach(([x, y, k]) => { A.li(c, [[x, y + 18], [0, 34]], A.cor, 2.5); A.ov(c, x, y, 16, 20, k, 3); }); },
  asa: c => A.suave(c, [[34, 14], [20, -14], [-10, -34], [-46, -34], [-34, -16], [-40, -4], [-24, 6], [-26, 18], [0, 24]], '#fff'),
  catavento: c => petalas(c, 4, 18, 14, ['#ff5d5d', '#ffb03c', '#5cb8ff', '#b07bff']),
  abelha: c => A.em(c, 0, 5, 0, 1.25, c => abelhinha(c)), pote: c => { A.rr(c, -24, -16, 48, 44, 14, '#ffb52e'); A.rr(c, -20, -28, 40, 13, 6, '#fff3dc'); A.suave(c, [[-22, -14], [-18, 6], [-8, -4], [2, 12], [12, -2], [22, -14]], '#ffd866', 0); coracao(c, 7, '#ff5d86', 0); },
  favo: c => [[0, -17], [-15, 9], [15, 9]].forEach(([x, y]) => A.pol(c, [0, 1, 2, 3, 4, 5].map(i => [x + Math.sin(i * 1.047) * 16, y + Math.cos(i * 1.047) * 16]), '#ffc53c', 3.5)),
  antenas: c => [-1, 1].forEach(s => { A.li(c, [[s * 8, 26], [s * 12, 0], [s * 24, -18]], A.cor, 6); A.ov(c, s * 26, -22, 11, 11, '#ffd034'); }),
  foguinho: c => { A.suave(c, [[32, -14], [32, 14], [0, 22], [-46, 12], [-24, 2], [-50, -10], [0, -22]], '#ff8c2e'); A.suave(c, [[28, -7], [28, 8], [2, 11], [-20, 0], [2, -11]], '#ffe04d', 0); }
};
const ADESIVOS = ['coracao', 'estrela', 'flor', 'arcoiris', 'borboleta', 'abelha', 'pote', 'favo', 'carinha'], ENFEITES = ['laco', 'coroa', 'antenas', 'baloes', 'asa', 'catavento', 'foguinho'];
Mundos.lista.forEach(m => m.itens.forEach((it, i) => { COISAS[m.id + i] = c => A.em(c, 0, 0, 0, .62, it.desenha); })); // prêmios de cada mundo viram adesivos

const Carro = {
  d: { nome: '', modelo: 0, mot: 0, menina: { pele: 1, cabelo: 4, penteado: 0, acessorio: 0, roupa: 0 }, rodas: [0, 0], coisas: [], ganhos: {}, estrelas: 0 },
  camada: null, PX: 2, // camada de tinta: x -145..145, y -180..0
  inicia() {
    this.camada = document.createElement('canvas'); this.camada.width = 580; this.camada.height = 360; this.t = this.camada.getContext('2d'); this.t.setTransform(2, 0, 0, 2, 290, 360);
    try { const s = JSON.parse(localStorage.getItem('carrinhos') || 'null'); if (s) { const me = { ...this.d.menina, ...s.menina }; Object.assign(this.d, s); this.d.menina = me; this.d.coisas = this.d.coisas.filter(k => COISAS[k.id]); if (s.tinta) { const i = new Image(); i.onload = () => this.t.drawImage(i, -145, -180, 290, 180); i.src = s.tinta; } } } catch (e) { }
    this.personaliza();
  },
  personaliza() { if (!this.d.nome && window.NOME_PADRAO) this.d.nome = window.NOME_PADRAO; },
  salva() { try { localStorage.setItem('carrinhos', JSON.stringify({ ...this.d, tinta: this.camada.toDataURL() })); } catch (e) { } },
  dentro(x, y) { return x > -150 && x < 150 && y > -190 && y < 10; },
  cabeca(c, n) { MOTORISTAS[n % 4](c); },
  desenha(c, giro = 0, semRodas, semMot) {
    const d = this.d, m = MODELOS[d.modelo], cab = (p, n) => { if (!semMot) A.em(c, p[0], p[1], 0, .95, c => this.cabeca(c, n)); };
    if (m.aberto) { A.li(c, [[44, -96], [68, -140]], A.cor, 10); A.li(c, [[44, -96], [68, -140]], '#d6f4ff', 5); cab(m.mot, d.mot); }
    c.save(); c.clip(m.corpo); c.fillStyle = m.cor; c.fillRect(-150, -190, 300, 200); c.drawImage(this.camada, -145, -180, 290, 180); c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(-150, -88, 300, 9); c.restore();
    m.jan.forEach((j, i) => { c.save(); c.clip(j); c.fillStyle = '#c9f1ff'; c.fillRect(-150, -190, 300, 200); if (i === m.jan.length - 1) cab(m.mot, d.mot); else cab(m.carona, d.mot + 1); c.restore(); c.strokeStyle = A.cor; c.lineWidth = 4; c.stroke(j); });
    c.strokeStyle = A.cor; c.lineWidth = 5; c.lineJoin = 'round'; c.stroke(m.corpo);
    A.ov(c, 126, -62, 9, 13, '#fff3a8'); A.rr(c, -140, -70, 13, 22, 5, '#ff5d5d'); A.rr(c, -146, -40, 30, 15, 7, '#e6e9f2'); A.rr(c, 116, -40, 30, 15, 7, '#e6e9f2');
    if (d.nome) { c.font = 'bold 17px "Chalkboard SE","Comic Sans MS",sans-serif'; const l = Math.max(40, Math.min(92, c.measureText(d.nome).width + 16)); A.rr(c, 1 - l / 2, -49, l, 25, 6, '#fff', 3); c.fillStyle = A.cor; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(d.nome, 1, -36, l - 10); }
    d.coisas.forEach(k => A.em(c, k.x, k.y, 0, 1, COISAS[k.id]));
    if (!semRodas) this.rodas(c, giro);
  },
  rodas(c, giro) { RODAS_X.forEach((x, i) => A.em(c, x, -30, giro, 1, RODAS[this.d.rodas[i]])); }
};
