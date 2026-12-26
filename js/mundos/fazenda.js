// Mundo-modelo: os outros mundos seguem exatamente esta estrutura.
(() => {
  const flor = (c, x, y, r, cor) => { for (let i = 0; i < 5; i++) { const a = i * 1.257 - 1.57; A.ov(c, x + Math.cos(a) * r, y + Math.sin(a) * r, r * .72, r * .72, cor, 3); } A.ov(c, x, y, r * .6, r * .6, '#ffd84d', 3); };
  Mundos.registrar({
    id: 'fazenda', nome: 'Fazenda', particula: null,
    ceu: ['#8fe0ff', '#dff8ff'], morroLonge: '#b5e8c4', morroPerto: '#8fd67a', chao: '#74c653', chaoEscuro: '#5cae40', estrada: '#ffd98a', estradaBorda: '#e0a955',
    fundo: [
      { w: 220, h: 290, desenha(c) { A.rr(c, -20, -120, 40, 120, 8, '#a8683f'); A.suave(c, [[-100, -90], [-115, -190], [-60, -275], [30, -290], [100, -220], [110, -120], [50, -80]], '#4fb84a'); A.ov(c, -35, -200, 12, 12, '#ff5a5a', 3); A.ov(c, 40, -160, 12, 12, '#ff5a5a', 3); A.ov(c, 10, -240, 12, 12, '#ff5a5a', 3); } },
      { w: 280, h: 260, desenha(c) { A.rr(c, -115, -150, 230, 150, 6, '#e4574f'); A.pol(c, [[-135, -145], [-80, -225], [0, -255], [80, -225], [135, -145]], '#8c4a3c'); A.rr(c, -45, -95, 90, 95, 6, '#fff3dc'); A.li(c, [[-45, -95], [45, 0]]); A.li(c, [[45, -95], [-45, 0]]); A.ov(c, 0, -178, 24, 24, '#fff3dc'); } },
      { w: 150, h: 300, desenha(c) { A.rr(c, -14, -70, 28, 70, 6, '#a8683f'); A.pol(c, [[0, -295], [55, -190], [-55, -190]], '#38a169'); A.pol(c, [[0, -230], [65, -120], [-65, -120]], '#38a169'); A.pol(c, [[0, -165], [73, -55], [-73, -55]], '#38a169'); } }
    ],
    frente: [
      { w: 90, h: 80, desenha(c) { A.li(c, [[-25, 0], [-25, -45]], '#3c9142', 6); A.li(c, [[22, 0], [22, -35]], '#3c9142', 6); flor(c, -25, -52, 13, '#ff8fc0'); flor(c, 22, -40, 11, '#b58bff'); } },
      { w: 130, h: 70, desenha(c) { A.suave(c, [[-62, 0], [-65, -35], [-25, -65], [25, -62], [64, -30], [60, 0]], '#4fae44'); } },
      { w: 110, h: 85, desenha(c) { A.rr(c, -50, -75, 14, 75, 5, '#d79a5b', 3); A.rr(c, 36, -75, 14, 75, 5, '#d79a5b', 3); A.rr(c, -54, -60, 108, 13, 5, '#f0bd7c', 3); A.rr(c, -54, -34, 108, 13, 5, '#f0bd7c', 3); } }
    ],
    bichos: [
      { w: 100, h: 110, desenha(c, t, feliz) { const o = Math.sin(t * 3) * .1 + feliz * .3; A.em(c, -16, -72, -o, 1, c => { A.ov(c, 0, -20, 10, 26, '#f7f0f2'); A.ov(c, 0, -20, 4, 16, '#ffb3c6', 0); }); A.em(c, 16, -72, o, 1, c => { A.ov(c, 0, -20, 10, 26, '#f7f0f2'); A.ov(c, 0, -20, 4, 16, '#ffb3c6', 0); }); A.ov(c, 0, -24, 32, 25, '#f7f0f2'); A.ov(c, 0, -58, 32, 27, '#f7f0f2'); A.rosto(c, 0, -60, 28); } },
      { w: 130, h: 115, desenha(c, t, feliz) { A.rr(c, -38, -24, 14, 24, 5, '#ffb0c4'); A.rr(c, 22, -24, 14, 24, 5, '#ffb0c4'); A.ov(c, 0, -46, 54, 36, '#ffb0c4'); A.pol(c, [[-46, -80], [-44, -105 - feliz * 8], [-22, -90]], '#ff8fae'); A.pol(c, [[-12, -90], [6, -105 - feliz * 8], [10, -80]], '#ff8fae'); A.ov(c, -18, -66, 32, 29, '#ffb0c4'); A.rosto(c, -18, -72, 34, 5); A.ov(c, -18, -58, 13, 9, '#ff8fae', 3); } },
      { w: 90, h: 95, desenha(c, t, feliz) { A.li(c, [[-8, -18], [-8, -2]], '#f29a2e', 5); A.li(c, [[10, -18], [10, -2]], '#f29a2e', 5); A.ov(c, 0, -44, 34, 32, '#ffe066'); A.em(c, 24, -46, -feliz * 1.2 * Math.abs(Math.sin(t * 14)), 1, c => A.ov(c, 2, 0, 11, 18, '#ffc93c')); A.pol(c, [[-30, -50], [-46, -44], [-30, -38]], '#ff8c3a', 3); A.olho(c, -12, -54, 5); A.ov(c, 0, -80, 5, 10, '#ff6b5e', 3); } }
    ],
    itens: [
      { nome: 'pá', desenha(c) { A.em(c, 0, 0, .7, 1, c => { A.rr(c, -6, -50, 12, 58, 6, '#d9823b'); A.rr(c, -18, -54, 36, 13, 6, '#d9823b'); A.suave(c, [[-24, 5], [24, 5], [24, 34], [0, 62], [-24, 34]], '#ffd34d'); }); } },
      { nome: 'sementes', desenha(c) { A.ov(c, -18, -12, 22, 30, '#6cc4ff', 4, -.5); A.ov(c, 20, 14, 22, 30, '#d57bff', 4, .5); A.ov(c, -24, -22, 5, 9, '#fff', 0, -.5); A.ov(c, 14, 4, 5, 9, '#fff', 0, .5); } },
      { nome: 'regador', desenha(c) { A.li(c, [[24, -18], [48, -22], [46, 20], [26, 22]], A.cor, 13); A.li(c, [[24, -18], [48, -22], [46, 20], [26, 22]], '#ff6b6b', 6); A.pol(c, [[-28, 6], [-50, -26], [-40, -32], [-22, -12]], '#ff6b6b'); A.rr(c, -30, -26, 60, 60, 12, '#ff6b6b'); A.ov(c, -10, -6, 6, 6, '#fff', 0); A.ov(c, 12, 12, 6, 6, '#fff', 0); A.ov(c, 10, -12, 5, 5, '#fff', 0); } }
    ],
    falas: ['Vamos cavar a terra!', 'Agora coloque as sementinhas!', 'Hora de regar!'],
    // etapa vai de 0 a 3 de forma contínua: 1 = primeiro item usado, 2 = segundo, 3 = pronto
    cena: { w: 420, h: 380, desenha(c, t, etapa) {
      const k = i => Math.max(0, Math.min(1, etapa - i));
      A.suave(c, [[-190, 0], [-185, -50], [-90, -72], [90, -72], [185, -50], [190, 0]], '#9a623d');
      [-110, 0, 110].forEach((x, i) => {
        if (k(0)) A.ov(c, x, -46, 38 * k(0), 17 * k(0), '#6d412a');
        if (k(1) && !k(2)) A.ov(c, x, -48, 12 * k(1), 9 * k(1), i % 2 ? '#d57bff' : '#6cc4ff');
        if (k(2)) A.em(c, x, -46, Math.sin(t * 2 + i) * .05, k(2), c => { const h = [170, 235, 185][i]; A.li(c, [[0, 0], [0, -h]], A.cor, 16); A.li(c, [[0, 0], [0, -h]], '#4fae44', 9); A.ov(c, -24, -h * .45, 24, 11, '#5cc04e', 4, .4); A.ov(c, 24, -h * .6, 24, 11, '#5cc04e', 4, -.4); flor(c, 0, -h, 38, ['#ff8fc0', '#ffb13d', '#b58bff'][i]); A.rosto(c, 0, -h - 4, 20, 4); });
      });
    } }
  });
})();
