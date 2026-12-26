// Biblioteca de desenho: tudo vetorial, arte própria. "c" é sempre o contexto Canvas 2D.
const A = {
  cor: '#4a2f3a', // cor do contorno
  fim(c, fill, lw) { if (fill) { c.fillStyle = fill; c.fill(); } if (lw) { c.strokeStyle = A.cor; c.lineWidth = lw; c.lineJoin = c.lineCap = 'round'; c.stroke(); } },
  // elipse
  ov(c, x, y, rx, ry, fill, lw = 4, rot = 0) { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, 7); A.fim(c, fill, lw); },
  // retângulo arredondado (x,y = canto superior esquerdo)
  rr(c, x, y, w, h, r, fill, lw = 4) { r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); A.fim(c, fill, lw); },
  // polígono [[x,y],...]
  pol(c, p, fill, lw = 4) { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); A.fim(c, fill, lw); },
  // forma suave fechada que passa perto dos pontos
  suave(c, p, fill, lw = 4) { const n = p.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; c.beginPath(); let s = m(p[n - 1], p[0]); c.moveTo(s[0], s[1]); for (let i = 0; i < n; i++) { const e = m(p[i], p[(i + 1) % n]); c.quadraticCurveTo(p[i][0], p[i][1], e[0], e[1]); } c.closePath(); A.fim(c, fill, lw); },
  // linha aberta
  li(c, p, cor = A.cor, lw = 4) { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.strokeStyle = cor; c.lineWidth = lw; c.lineJoin = c.lineCap = 'round'; c.stroke(); },
  estrela(c, x, y, r, fill, lw = 4, n = 5, dentro = .55) { const p = []; for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n, q = i % 2 ? r * dentro : r; p.push([x + Math.cos(a) * q, y + Math.sin(a) * q]); } A.pol(c, p, fill, lw); },
  olho(c, x, y, r) { A.ov(c, x, y, r, r * 1.15, '#3a2230', 0); A.ov(c, x - r * .3, y - r * .4, r * .38, r * .38, '#fff', 0); },
  sorriso(c, x, y, r, lw = 4) { c.beginPath(); c.arc(x, y, r, .15 * Math.PI, .85 * Math.PI); A.fim(c, null, lw); },
  // rostinho completo: dois olhos, sorriso e bochechas; d = distância entre os olhos
  rosto(c, x, y, d, r = d * .16) { A.olho(c, x - d / 2, y, r); A.olho(c, x + d / 2, y, r); A.sorriso(c, x, y + r * .8, d * .2, Math.max(2, r * .5)); A.ov(c, x - d * .72, y + r * 1.6, r * .9, r * .6, '#ff9db0', 0); A.ov(c, x + d * .72, y + r * 1.6, r * .9, r * .6, '#ff9db0', 0); },
  // escopo com translação/rotação/escala
  em(c, x, y, rot, esc, f) { c.save(); c.translate(x, y); if (rot) c.rotate(rot); if (esc !== 1) c.scale(esc, esc); f(c); c.restore(); }
};
const Mundos = { lista: [], registrar(m) { this.lista.push(m); } };
if (typeof globalThis !== 'undefined') { globalThis.A = A; globalThis.Mundos = Mundos; }
