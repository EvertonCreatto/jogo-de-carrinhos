// Carro personalizável. Origem no chão, no centro do carro; uns 270 de largura por 190 de altura.
const RODAS_X = [-80, 82];
const MODELOS = [
  { cor: '#ff7eb6', mot: [4, -113], corpo: 'M-130,-32 Q-140,-84 -95,-90 Q-76,-164 0,-166 Q70,-164 90,-96 Q136,-90 133,-38 Q132,-26 112,-26 L-112,-26 Q-128,-26 -130,-32Z', jan: ['M-70,-92 Q-55,-149 0,-150 Q54,-149 70,-92Z'] },
  { cor: '#5cc8ff', mot: [30, -108], corpo: 'M-136,-84 Q-136,-92 -128,-92 L-34,-92 L-22,-152 Q-18,-166 -4,-166 L44,-166 Q60,-166 68,-150 L90,-98 Q136,-94 136,-62 L136,-34 Q136,-26 128,-26 L-128,-26 Q-136,-26 -136,-34Z', jan: ['M-12,-94 L-3,-142 Q-1,-150 6,-150 L42,-150 Q50,-150 54,-140 L72,-94Z'] },
  { cor: '#ffd34d', mot: [40, -108], carona: [-78, -108], corpo: 'M-136,-34 L-136,-146 Q-136,-170 -112,-170 L82,-170 Q106,-170 114,-146 L134,-84 Q136,-78 136,-34 Q136,-26 128,-26 L-128,-26 Q-136,-26 -136,-34Z', jan: ['M-118,-92 L-118,-142 Q-118,-150 -110,-150 L-46,-150 Q-38,-150 -38,-142 L-38,-92Z', 'M-20,-92 L-20,-142 Q-20,-150 -12,-150 L76,-150 Q88,-150 92,-140 L108,-92Z'] },
  { cor: '#8ee35a', mot: [-14, -116], aberto: true, corpo: 'M-134,-40 Q-140,-96 -88,-96 L46,-96 Q132,-92 136,-44 Q136,-26 120,-26 L-118,-26 Q-134,-26 -134,-40Z', jan: [] }
].map(m => ({ ...m, corpo: new Path2D(m.corpo), jan: m.jan.map(j => new Path2D(j)) }));

const PESSOAS = [['#ffd9bd', '#7a4526'], ['#ffe2cc', '#f2c14e'], ['#e9b48a', '#3d2620'], ['#a9714b', '#2e1c18'], ['#ffd9bd', '#d9632e'], ['#c98d62', '#5a3322']];
// cabeça do motorista centrada em (0,0), raio ~28
const MOTORISTAS = [
  (c, v) => { const [p, h] = PESSOAS[v % 6]; A.ov(c, -36, 4, 12, 19, h, 3, .4); A.ov(c, 36, 4, 12, 19, h, 3, -.4); A.ov(c, 0, -4, 31, 31, h, 3); A.ov(c, 0, 4, 26, 24, p, 3); c.beginPath(); c.moveTo(-27, 0); c.quadraticCurveTo(-20, -30, 4, -29); c.quadraticCurveTo(26, -26, 27, 0); c.quadraticCurveTo(12, -4, 4, -16); c.quadraticCurveTo(-8, -2, -27, 0); A.fim(c, h, 0); A.rosto(c, 1, 5, 23, 4); A.ov(c, -31, -13, 7, 7, '#ff5fa2', 3); A.ov(c, 31, -13, 7, 7, '#ff5fa2', 3); },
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
  c => { ['#ff5d5d', '#ff9d3c', '#ffe04d', '#6ddb6a', '#5cb8ff', '#b07bff'].forEach((k, i) => A.ov(c, 0, 0, 30 - i * 4.6, 30 - i * 4.6, k, i ? 0 : 4)); }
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
  foguinho: c => { A.suave(c, [[32, -14], [32, 14], [0, 22], [-46, 12], [-24, 2], [-50, -10], [0, -22]], '#ff8c2e'); A.suave(c, [[28, -7], [28, 8], [2, 11], [-20, 0], [2, -11]], '#ffe04d', 0); }
};
const ADESIVOS = ['coracao', 'estrela', 'flor', 'arcoiris', 'borboleta', 'carinha'], ENFEITES = ['laco', 'coroa', 'baloes', 'asa', 'catavento', 'foguinho'];
Mundos.lista.forEach(m => m.itens.forEach((it, i) => { COISAS[m.id + i] = c => A.em(c, 0, 0, 0, .62, it.desenha); })); // prêmios de cada mundo viram adesivos

const Carro = {
  d: { nome: '', modelo: 0, mot: 0, var: 0, rodas: [0, 0], coisas: [], ganhos: {}, estrelas: 0 },
  camada: null, PX: 2, // camada de tinta: x -145..145, y -180..0
  inicia() {
    this.camada = document.createElement('canvas'); this.camada.width = 580; this.camada.height = 360; this.t = this.camada.getContext('2d'); this.t.setTransform(2, 0, 0, 2, 290, 360);
    try { const s = JSON.parse(localStorage.getItem('carrinhos') || 'null'); if (s) { Object.assign(this.d, s); this.d.coisas = this.d.coisas.filter(k => COISAS[k.id]); if (s.tinta) { const i = new Image(); i.onload = () => this.t.drawImage(i, -145, -180, 290, 180); i.src = s.tinta; } } } catch (e) { }
  },
  salva() { try { localStorage.setItem('carrinhos', JSON.stringify({ ...this.d, tinta: this.camada.toDataURL() })); } catch (e) { } },
  dentro(x, y) { return x > -150 && x < 150 && y > -190 && y < 10; },
  cabeca(c, n, v) { MOTORISTAS[n % 4](c, v); },
  desenha(c, giro = 0, semRodas) {
    const d = this.d, m = MODELOS[d.modelo], cab = (p, n, v) => A.em(c, p[0], p[1], 0, .95, c => this.cabeca(c, n, v));
    if (m.aberto) { A.li(c, [[44, -96], [68, -140]], A.cor, 10); A.li(c, [[44, -96], [68, -140]], '#d6f4ff', 5); cab(m.mot, d.mot, d.var); }
    c.save(); c.clip(m.corpo); c.fillStyle = m.cor; c.fillRect(-150, -190, 300, 200); c.drawImage(this.camada, -145, -180, 290, 180); c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(-150, -88, 300, 9); c.restore();
    m.jan.forEach((j, i) => { c.save(); c.clip(j); c.fillStyle = '#c9f1ff'; c.fillRect(-150, -190, 300, 200); if (i === m.jan.length - 1) cab(m.mot, d.mot, d.var); else cab(m.carona, d.mot + 1, d.var); c.restore(); c.strokeStyle = A.cor; c.lineWidth = 4; c.stroke(j); });
    c.strokeStyle = A.cor; c.lineWidth = 5; c.lineJoin = 'round'; c.stroke(m.corpo);
    A.ov(c, 126, -62, 9, 13, '#fff3a8'); A.rr(c, -140, -70, 13, 22, 5, '#ff5d5d'); A.rr(c, -146, -40, 30, 15, 7, '#e6e9f2'); A.rr(c, 116, -40, 30, 15, 7, '#e6e9f2');
    d.coisas.forEach(k => A.em(c, k.x, k.y, 0, 1, COISAS[k.id]));
    if (!semRodas) this.rodas(c, giro);
  },
  rodas(c, giro) { RODAS_X.forEach((x, i) => A.em(c, x, -30, giro, 1, RODAS[this.d.rodas[i]])); }
};
