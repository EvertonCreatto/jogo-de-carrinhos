// Sons e música sintetizados na hora (nenhum arquivo de áudio) + voz em português do próprio aparelho.
const Som = {
  ctx: null, ligado: true, passo: 0, prox: 0, mundo: 0,
  // O iPhone só libera som quando o dedo SAI da tela (gesto = true) e, no modo silencioso, só toca o que é "mídia".
  acorda(gesto) {
    try { if (navigator.audioSession && navigator.audioSession.type !== 'playback') navigator.audioSession.type = 'playback'; } catch (e) { }
    if (!this.ctx) { const K = window.AudioContext || window.webkitAudioContext; if (!K) return; this.ctx = new K(); this.sai = this.ctx.createGain(); this.sai.gain.value = .5; const lm = this.ctx.createDynamicsCompressor(); lm.threshold.value = -12; lm.ratio.value = 12; this.sai.connect(lm); lm.connect(this.ctx.destination); this.prox = this.ctx.currentTime + .1; }
    if (this.ctx.state !== 'running') this.ctx.resume().catch(() => { });
    if (!gesto || this.solto) return; this.solto = true;
    const b = this.ctx.createBufferSource(); b.buffer = this.ctx.createBuffer(1, 1, 22050); b.connect(this.ctx.destination); b.start(0);
    if (window.speechSynthesis) { const f = this.espera; this.espera = null; if (f && this.ligado) speechSynthesis.speak(this.frase(f)); else { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } }
    if (!navigator.audioSession && /iPhone|iPad|iPod/.test(navigator.userAgent)) { // iOS antigo: um áudio mudo em repetição faz o jogo contar como mídia
      const n = 4000, w = new DataView(new ArrayBuffer(44 + n)), t = (o, s) => [...s].forEach((q, i) => w.setUint8(o + i, q.charCodeAt(0)));
      t(0, 'RIFF'); w.setUint32(4, 36 + n, true); t(8, 'WAVEfmt '); w.setUint32(16, 16, true); w.setUint16(20, 1, true); w.setUint16(22, 1, true); w.setUint32(24, 8000, true); w.setUint32(28, 8000, true); w.setUint16(32, 1, true); w.setUint16(34, 8, true); t(36, 'data'); w.setUint32(40, n, true); for (let i = 0; i < n; i++) w.setUint8(44 + i, 128);
      this.mudo = new Audio(URL.createObjectURL(new Blob([w], { type: 'audio/wav' }))); this.mudo.loop = true; this.mudo.play().catch(() => { this.solto = false; });
    }
  },
  nota(f, quando, dur, tipo = 'sine', vol = .2, f2) {
    if (!this.ctx || !this.ligado) return; const x = this.ctx, o = x.createOscillator(), g = x.createGain(), t = x.currentTime + quando;
    o.type = tipo; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g); g.connect(this.sai); o.start(t); o.stop(t + dur + .05);
  },
  toca(n) {
    const N = (...a) => this.nota(...a);
    ({
      toque: () => N(600, 0, .12, 'sine', .25, 900), estrela: () => { N(1047, 0, .12, 'triangle', .2); N(1568, .07, .2, 'triangle', .2); },
      pulo: () => N(280, 0, .3, 'sine', .3, 820), mola: () => { N(200, 0, .45, 'triangle', .35, 1100); }, buzina: () => { N(392, 0, .22, 'square', .1); N(494, 0, .22, 'square', .1); N(392, .3, .35, 'square', .1); N(494, .3, .35, 'square', .1); },
      agua: () => { for (let i = 0; i < 5; i++) N(300 + Math.random() * 500, i * .05, .1, 'sine', .15, 900); }, bicho: () => { N(700, 0, .1, 'triangle', .25, 1100); N(900, .13, .14, 'triangle', .25, 1400); },
      item: () => [523, 659, 784, 1047].forEach((f, i) => N(f, i * .09, .25, 'triangle', .25)), festa: () => [523, 523, 523, 659, 784, 659, 784, 1047].forEach((f, i) => N(f, i * .13, .3, 'triangle', .28)),
      nao: () => N(330, 0, .2, 'sine', .2, 250), veloz: () => N(200, 0, .5, 'sawtooth', .07, 900)
    })[n]?.();
  },
  musica() { // chamada a cada quadro: agenda as próximas notas
    if (!this.ctx || !this.ligado || this.ctx.state !== 'running') return; const agora = this.ctx.currentTime; if (this.prox < agora - .5) this.prox = agora + .05;
    while (this.prox < agora + .2) {
      const mel = [[0, 2, 4, 2, 5, 4, 2, -9, 1, 3, 5, 3, 4, 2, 0, -9], [4, -9, 2, 4, 5, -9, 4, 2, 3, -9, 1, 3, 2, 1, 0, -9], [0, 0, 4, 4, 5, 5, 4, -9, 3, 3, 2, 2, 1, 1, 0, -9]][this.mundo % 3], esc = [0, 2, 4, 5, 7, 9, 11, 12];
      const i = this.passo % 16, tom = 261.6 * Math.pow(2, [0, 2, -1, 3, -3, 5][this.mundo % 6] / 12), q = this.prox - agora, s = d => tom * Math.pow(2, d / 12);
      if (mel[i] > -9 && this.passo % 64 < 48) this.nota(s(esc[mel[i]] + 12), q, .28, 'triangle', .055);
      if (i % 2 === 0) this.nota(s([0, 0, 5, 7][Math.floor(this.passo / 8) % 4] - 12 + (i % 4 ? 7 : 0)), q, .25, 'sine', .11);
      this.passo++; this.prox += .24;
    }
  },
  frase(txt) {
    const u = new SpeechSynthesisUtterance(txt); u.lang = 'pt-BR'; u.pitch = 1.25; u.rate = .95;
    const v = speechSynthesis.getVoices().find(v => /pt[-_]BR/i.test(v.lang)); if (v) u.voice = v; return u;
  },
  fala(txt) {
    if (window.AndroidVoz) { if (this.ligado) AndroidVoz.fala(txt); return; } // app Android: usa a voz do aparelho
    if (!this.ligado || !window.speechSynthesis) return; if (!this.solto) { this.espera = txt; return; } const ocupado = speechSynthesis.speaking || speechSynthesis.pending; if (ocupado) speechSynthesis.cancel(); const u = this.frase(txt); clearTimeout(this.pend); this.pend = setTimeout(() => { this.pend = 0; if (this.ligado) speechSynthesis.speak(u); }, ocupado ? 120 : 40); // o Safari perde a fala se vier colada ao cancelamento
  }
};
