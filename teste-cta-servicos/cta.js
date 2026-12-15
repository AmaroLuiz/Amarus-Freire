/* /teste-cta-servicos: o movimento das 21 chamadas finais */
(function () {
  'use strict';
  var semMov = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var esperar = function (ms) { return new Promise(function (r) { setTimeout(r, semMov ? 0 : ms); }); };

  /* dispara uma vez quando o elemento entra na tela */
  function quandoVisivel(el, fn, margem) {
    if (!('IntersectionObserver' in window)) { fn(); return; }
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (e) { if (e.isIntersecting) { io.disconnect(); fn(); } });
    }, { threshold: margem || 0.3 });
    io.observe(el);
  }

  /* roda enquanto estiver na tela, pausa fora dela */
  function enquantoVisivel(el, liga, desliga) {
    if (!('IntersectionObserver' in window)) { liga(); return; }
    new IntersectionObserver(function (ents) {
      ents.forEach(function (e) { if (e.isIntersecting) liga(); else desliga(); });
    }, { threshold: 0.15 }).observe(el);
  }

  /* ---------- todas as seções com movimento de entrada ---------- */
  document.querySelectorAll('[data-vista]').forEach(function (sec) {
    quandoVisivel(sec, function () { sec.classList.add('is-vista'); }, 0.3);
  });

  /* ---------- TR1 · caixa que gira e que se arrasta ---------- */
  document.querySelectorAll('[data-tr1]').forEach(function (palco) {
    var cubo = palco.querySelector('.tr1__cubo');
    var ry = -30, rx = -14, arrastando = false, ultimoX = 0, ultimoY = 0, rodando = false, parado = 0;
    function pinta() { cubo.style.setProperty('--ry', ry + 'deg'); cubo.style.setProperty('--rx', rx + 'deg'); }
    function passo() {
      if (!rodando) return;
      if (!arrastando && Date.now() - parado > 1200) ry -= 0.25;
      pinta();
      requestAnimationFrame(passo);
    }
    palco.addEventListener('pointerdown', function (e) { arrastando = true; ultimoX = e.clientX; ultimoY = e.clientY; palco.setPointerCapture(e.pointerId); });
    palco.addEventListener('pointermove', function (e) {
      if (!arrastando) return;
      ry += (e.clientX - ultimoX) * 0.45;
      rx = Math.max(-45, Math.min(25, rx - (e.clientY - ultimoY) * 0.3));
      ultimoX = e.clientX; ultimoY = e.clientY;
      if (semMov) pinta();
    });
    ['pointerup', 'pointercancel'].forEach(function (ev) { palco.addEventListener(ev, function () { arrastando = false; parado = Date.now(); }); });
    if (semMov) return;
    enquantoVisivel(palco, function () { if (!rodando) { rodando = true; passo(); } }, function () { rodando = false; });
  });

  /* ---------- TR2 · a rolagem anda para dentro do túnel ---------- */
  document.querySelectorAll('[data-tr2]').forEach(function (sec) {
    var qs = [].slice.call(sec.querySelectorAll('[data-q]'));
    var PASSO = 620, N = qs.length;
    function pinta() {
      var r = sec.getBoundingClientRect();
      var total = r.height - window.innerHeight;
      var p = semMov ? 1 : Math.max(0, Math.min(1, -r.top / total));
      var anda = p * ((N - 1) * PASSO - 140);
      qs.forEach(function (q, i) {
        var z = -i * PASSO + anda;
        var perto = Math.max(0, Math.min(1, (560 - z) / 260));
        var longe = Math.max(0, Math.min(1, (z + 4200) / 1400));
        q.style.transform = 'translateZ(' + z.toFixed(1) + 'px)';
        q.style.opacity = (perto * longe).toFixed(3);
      });
      sec.classList.toggle('is-andando', p > 0.04);
      sec.classList.toggle('is-fim', p > 0.86);
    }
    var pedido = false;
    window.addEventListener('scroll', function () {
      if (pedido) return; pedido = true;
      requestAnimationFrame(function () { pedido = false; pinta(); });
    }, { passive: true });
    window.addEventListener('resize', pinta);
    pinta();
  });

  /* ---------- TR3 · camadas que seguem o mouse ---------- */
  document.querySelectorAll('[data-tr3]').forEach(function (sec) {
    var temMouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (semMov) return;
    if (temMouse) {
      sec.addEventListener('pointermove', function (e) {
        var r = sec.getBoundingClientRect();
        sec.style.setProperty('--mx', (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3));
        sec.style.setProperty('--my', (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3));
      });
      sec.addEventListener('pointerleave', function () { sec.style.setProperty('--mx', 0); sec.style.setProperty('--my', 0); });
    } else {
      var rodando = false;
      var t0 = performance.now();
      (function balanca() {
        if (rodando) {
          var t = (performance.now() - t0) / 1000;
          sec.style.setProperty('--mx', (Math.sin(t * 0.7) * 0.7).toFixed(3));
          sec.style.setProperty('--my', (Math.cos(t * 0.5) * 0.4).toFixed(3));
        }
        requestAnimationFrame(balanca);
      })();
      enquantoVisivel(sec, function () { rodando = true; }, function () { rodando = false; });
    }
  });

  /* ---------- MV3 · flipbook quadro a quadro ---------- */
  document.querySelectorAll('[data-mv3]').forEach(function (sec) {
    var bola = sec.querySelector('[data-bola]');
    var num = sec.querySelector('[data-n]');
    var minis = [].slice.call(sec.querySelectorAll('[data-mini]'));
    var poses = [];
    for (var i = 0; i < 12; i++) {
      var alto = Math.abs(Math.sin(Math.PI * i / 6));
      var chao = i % 6 === 0, perto = i % 6 === 1 || i % 6 === 5;
      poses.push({ x: 12 + i * (76 / 11), y: alto, sx: chao ? 1.32 : perto ? 0.86 : 1, sy: chao ? 0.68 : perto ? 1.18 : 1 });
    }
    minis.forEach(function (m, i) {
      var p = poses[i];
      var bolinha = m.querySelector('i');
      bolinha.style.setProperty('--y', (p.y * 22).toFixed(1) + 'px');
      bolinha.style.setProperty('--sx', p.sx); bolinha.style.setProperty('--sy', p.sy);
    });
    var atual = 0, timer = null;
    function quadro(i) {
      var p = poses[i];
      bola.style.setProperty('--x', p.x.toFixed(1) + '%');
      bola.style.setProperty('--y', (p.y * 150).toFixed(1) + 'px');
      bola.style.setProperty('--sx', p.sx); bola.style.setProperty('--sy', p.sy);
      num.textContent = String(i + 1).padStart(2, '0');
      minis.forEach(function (m, j) { m.classList.toggle('is-atual', j === i); });
    }
    quadro(3);
    if (semMov) return;
    enquantoVisivel(sec, function () {
      if (timer) return;
      timer = setInterval(function () { atual = (atual + 1) % 12; quadro(atual); }, 110);
    }, function () { clearInterval(timer); timer = null; });
  });

  /* ---------- MT2 · contador de tempo e ângulo da câmera ---------- */
  document.querySelectorAll('[data-mt2]').forEach(function (sec) {
    var tc = sec.querySelector('[data-tc]');
    var angs = [].slice.call(sec.querySelectorAll('[data-ang]'));
    var t0 = performance.now(), rodando = false;
    function dois(n) { return String(n).padStart(2, '0'); }
    (function passo() {
      if (rodando) {
        var ms = performance.now() - t0;
        var s = Math.floor(ms / 1000);
        tc.textContent = '00:' + dois(Math.floor(s / 60)) + ':' + dois(s % 60) + ':' + dois(Math.floor((ms % 1000) / 1000 * 30));
        var giro = (ms % 12000) / 12000;
        var idx = Math.round(giro * 4) % 4;
        angs.forEach(function (a, i) { a.classList.toggle('is-on', i === idx); });
      }
      requestAnimationFrame(passo);
    })();
    if (semMov) { angs[0].classList.add('is-on'); return; }
    enquantoVisivel(sec, function () { rodando = true; }, function () { rodando = false; });
  });

  /* ---------- RD1 · contador de posts do mês ---------- */
  document.querySelectorAll('[data-rd1]').forEach(function (sec) {
    var conta = sec.querySelector('[data-conta]');
    var total = sec.querySelectorAll('.rd1__post[style]').length;
    quandoVisivel(sec, function () {
      if (semMov) { conta.textContent = total; return; }
      var n = 0;
      setTimeout(function () {
        var t = setInterval(function () { n++; conta.textContent = n; if (n >= total) clearInterval(t); }, 110);
      }, 450);
    }, 0.3);
  });

  /* ---------- LD1 · contatos caindo na mesma lista ---------- */
  document.querySelectorAll('[data-ld1]').forEach(function (sec) {
    var palco = sec.querySelector('.ld1__palco');
    var lista = sec.querySelector('[data-lista]');
    var conta = sec.querySelector('[data-conta]');
    var fontes = [].slice.call(sec.querySelectorAll('[data-fonte]'));
    var nomes = ['Ana', 'Carlos', 'Júlia', 'Pedro', 'Bia', 'Marcos', 'Luiza', 'Rafael', 'Camila', 'Diego', 'Sofia', 'Thiago'];
    var n = 0, timer = null;
    function linha(nome, fonte) {
      var li = document.createElement('li');
      li.innerHTML = '<i>' + nome.charAt(0) + '</i>' + nome + '<small>' + fonte + '</small>';
      lista.prepend(li);
      while (lista.children.length > 6) lista.lastElementChild.remove();
      n++; conta.textContent = n;
    }
    function chega() {
      var f = fontes[Math.floor(Math.random() * fontes.length)];
      var nome = nomes[n % nomes.length];
      var rp = palco.getBoundingClientRect(), rf = f.getBoundingClientRect(), rl = lista.parentNode.getBoundingClientRect();
      var ponto = document.createElement('span');
      ponto.className = 'ld1__ponto';
      palco.appendChild(ponto);
      var x0 = rf.left + rf.width / 2 - rp.left, y0 = rf.top + rf.height / 2 - rp.top;
      var x1 = rl.left + rl.width / 2 - rp.left, y1 = rl.top + 30 - rp.top;
      var anim = ponto.animate([
        { transform: 'translate(' + x0 + 'px,' + y0 + 'px) scale(.4)' },
        { transform: 'translate(' + x1 + 'px,' + y1 + 'px) scale(1)' }
      ], { duration: 900, easing: 'cubic-bezier(0.65, 0, 0.35, 1)' });
      anim.onfinish = function () { ponto.remove(); linha(nome, f.dataset.fonte); };
    }
    if (semMov) { for (var i = 0; i < 5; i++) linha(nomes[i], fontes[i].dataset.fonte); return; }
    enquantoVisivel(sec, function () {
      if (timer) return;
      chega();
      timer = setInterval(chega, 1300);
    }, function () { clearInterval(timer); timer = null; });
  });

  /* ---------- LD3 · triagem dos contatos ---------- */
  document.querySelectorAll('[data-ld3]').forEach(function (sec) {
    var palco = sec.querySelector('[data-palco]');
    var caixas = [].slice.call(sec.querySelectorAll('.ld3__caixa'));
    var contas = [0, 0, 0], timer = null;
    var pesos = [0.25, 0.4, 0.35];
    function escolhe() { var r = Math.random(), s = 0; for (var i = 0; i < 3; i++) { s += pesos[i]; if (r < s) return i; } return 2; }
    function solta() {
      var c = escolhe();
      var w = palco.clientWidth, h = palco.clientHeight;
      var xs = [w * 0.1666, w * 0.5, w * 0.8333];
      var p = document.createElement('span');
      p.className = 'ld3__p';
      palco.appendChild(p);
      var anim = p.animate([
        { transform: 'translate(' + w / 2 + 'px, 0px)' },
        { transform: 'translate(' + w / 2 + 'px,' + h * 0.3 + 'px)', offset: 0.35 },
        { transform: 'translate(' + xs[c] + 'px,' + h * 0.3 + 'px)', offset: 0.7 },
        { transform: 'translate(' + xs[c] + 'px,' + h * 0.6 + 'px)', opacity: 1, offset: 0.95 },
        { transform: 'translate(' + xs[c] + 'px,' + h * 0.62 + 'px)', opacity: 0 }
      ], { duration: 1600, easing: 'linear' });
      anim.onfinish = function () {
        p.remove();
        contas[c]++;
        caixas[c].querySelector('[data-caixa]').textContent = contas[c];
        caixas[c].classList.add('is-bate');
        setTimeout(function () { caixas[c].classList.remove('is-bate'); }, 220);
      };
    }
    if (semMov) { [3, 5, 4].forEach(function (v, i) { caixas[i].querySelector('[data-caixa]').textContent = v; }); return; }
    enquantoVisivel(sec, function () {
      if (timer) return;
      solta();
      timer = setInterval(solta, 750);
    }, function () { clearInterval(timer); timer = null; });
  });

  /* ---------- IG1 · digitar duas vezes, depois uma só ---------- */
  document.querySelectorAll('[data-ig1]').forEach(function (sec) {
    var esq = sec.querySelector('[data-esq]'), dir = sec.querySelector('[data-dir]');
    var estado = sec.querySelector('[data-estado]'), modo = sec.querySelector('[data-modo]');
    var bolinha = sec.querySelector('.ig1__ponte b');
    var ativo = false, rodando = false;
    function linhaNova(ul, texto) {
      var li = document.createElement('li');
      li.textContent = texto || '';
      ul.appendChild(li);
      while (ul.children.length > 4) ul.firstElementChild.remove();
      return li;
    }
    async function digita(li, texto, ms) {
      var cur = document.createElement('span'); cur.className = 'cursor';
      li.textContent = ''; li.appendChild(cur);
      for (var i = 1; i <= texto.length; i++) {
        if (!ativo) await new Promise(function (r) { var t = setInterval(function () { if (ativo) { clearInterval(t); r(); } }, 200); });
        li.textContent = texto.slice(0, i); li.appendChild(cur);
        await esperar(ms);
      }
      cur.remove();
    }
    function limpa() {
      esq.innerHTML = ''; dir.innerHTML = '';
      linhaNova(esq, 'Ana Lima · R$ 64,00'); linhaNova(dir, 'Ana Lima · R$ 64,00');
    }
    async function ciclo() {
      while (true) {
        limpa();
        sec.classList.remove('is-ligado'); modo.textContent = 'sem integração';
        estado.className = 'ig1__estado'; estado.textContent = '';
        await esperar(700);
        await digita(linhaNova(esq), 'Maria Souza · R$ 120,00', 45);
        await esperar(500);
        estado.className = 'ig1__estado is-mao'; estado.textContent = 'digitando de novo…';
        await digita(linhaNova(dir), 'Maria Souza · R$ 120,00', 120);
        await esperar(1300);
        estado.className = 'ig1__estado'; estado.textContent = '';
        sec.classList.add('is-ligado'); modo.textContent = 'com integração';
        await esperar(900);
        await digita(linhaNova(esq), 'João Pires · R$ 85,00', 45);
        bolinha.classList.remove('is-vai'); void bolinha.offsetWidth; bolinha.classList.add('is-vai');
        await esperar(500);
        var li = linhaNova(dir, 'João Pires · R$ 85,00'); li.classList.add('is-novo');
        estado.className = 'ig1__estado is-auto'; estado.textContent = 'foi sozinho';
        await esperar(3200);
        if (semMov) return;
      }
    }
    if (semMov) { ativo = true; limpa(); sec.classList.add('is-ligado'); modo.textContent = 'com integração'; linhaNova(esq, 'João Pires · R$ 85,00'); linhaNova(dir, 'João Pires · R$ 85,00'); return; }
    enquantoVisivel(sec, function () { ativo = true; if (!rodando) { rodando = true; ciclo(); } }, function () { ativo = false; });
  });

  /* ---------- IG3 · telefone sem fio, depois todo mundo junto ---------- */
  document.querySelectorAll('[data-ig3]').forEach(function (sec) {
    var baloes = [].slice.call(sec.querySelectorAll('[data-balao]'));
    var modo = sec.querySelector('[data-modo]');
    var CERTO = 'Maria comprou 2 caixas azuis.';
    var ERRADO = [CERTO, 'Maria comprou 3 caixas?', 'Mário levou umas caixas azuis?', 'Entregar o quê? Pra quem?'];
    var ativo = false, rodando = false;
    async function pausa(ms) {
      await esperar(ms);
      while (!ativo) await new Promise(function (r) { setTimeout(r, 200); });
    }
    function apaga() { baloes.forEach(function (b) { b.className = 'ig3__balao'; }); }
    async function ciclo() {
      while (true) {
        apaga(); sec.classList.remove('is-ligado'); modo.textContent = 'Rodada 1 · sem integração';
        await pausa(600);
        for (var i = 0; i < 4; i++) {
          baloes[i].textContent = ERRADO[i];
          baloes[i].className = 'ig3__balao is-on' + (i ? ' is-erro' : '');
          await pausa(1000);
        }
        await pausa(1800);
        apaga(); await pausa(500);
        sec.classList.add('is-ligado'); modo.textContent = 'Rodada 2 · com integração';
        await pausa(900);
        baloes.forEach(function (b) { b.textContent = CERTO; });
        for (var j = 0; j < 4; j++) { baloes[j].className = 'ig3__balao is-on'; await pausa(110); }
        await pausa(3400);
      }
    }
    if (semMov) { sec.classList.add('is-ligado'); modo.textContent = 'Com integração'; baloes.forEach(function (b) { b.textContent = CERTO; b.className = 'ig3__balao is-on'; }); return; }
    enquantoVisivel(sec, function () { ativo = true; if (!rodando) { rodando = true; ciclo(); } }, function () { ativo = false; });
  });
})();

/* ---------- LD4 · do primeiro contato à venda ---------- */
(function () {
  'use strict';
  var semMov = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var esperar = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  document.querySelectorAll('[data-ld4]').forEach(function (sec) {
    var quadro = sec.querySelector('[data-quadro]');
    var fontes = [].slice.call(quadro.querySelectorAll('[data-fonte]'));
    var tria = quadro.querySelector('[data-tria]');
    var faixas = [].slice.call(quadro.querySelectorAll('[data-faixa]')).map(function (f) { return [].slice.call(f.querySelectorAll('[data-passo]')); });
    var caixa = quadro.querySelector('[data-vend]');
    var alvoVend = caixa.querySelector('.ld4__vend-ic');
    var conta = quadro.querySelector('[data-conta]');
    var fila = quadro.querySelector('[data-fila]');
    var T = ['q', 'm', 'f'];
    var nomes = ['Ana', 'Bruno', 'Carla', 'Diego', 'Elisa', 'Fábio', 'Gabi', 'Hugo', 'Íris', 'João', 'Lara', 'Marcos', 'Nina', 'Otávio', 'Paula', 'Rafa'];
    var vendidos = 0, n = 0, timer = null;

    function centro(el) {
      var r = quadro.getBoundingClientRect(), e = el.getBoundingClientRect();
      return [e.left + e.width / 2 - r.left, e.top + e.height / 2 - r.top];
    }
    function tf(p) { return 'translate(' + p[0].toFixed(1) + 'px,' + p[1].toFixed(1) + 'px) translate(-50%,-50%)'; }
    function pisca(el, cls, ms) { el.classList.add(cls); setTimeout(function () { el.classList.remove(cls); }, ms); }
    function anda(tok, de, para) {
      var d = Math.hypot(para[0] - de[0], para[1] - de[1]);
      var a = tok.animate([{ transform: tf(de) }, { transform: tf(para) }], { duration: Math.max(380, d / 0.42), easing: 'cubic-bezier(0.65, 0, 0.35, 1)' });
      tok.style.transform = tf(para);
      return a.finished;
    }
    function chegaNoVendedor(nome, t) {
      vendidos++;
      conta.textContent = vendidos;
      pisca(caixa, 'is-bate', 320);
      var av = document.createElement('span');
      av.textContent = nome.charAt(0);
      av.dataset.t = t;
      fila.prepend(av);
      while (fila.children.length > 6) fila.lastElementChild.remove();
    }
    async function viaja() {
      var nome = nomes[n % nomes.length]; n++;
      var fonte = fontes[Math.floor(Math.random() * fontes.length)];
      var r = Math.random(), L = r < 0.3 ? 0 : r < 0.68 ? 1 : 2;
      var tok = document.createElement('span');
      tok.className = 'ld4__lead';
      tok.innerHTML = '<i>' + nome.charAt(0) + '</i><span>' + nome + '</span>';
      quadro.appendChild(tok);
      var p = centro(fonte);
      tok.style.transform = tf(p);
      tok.animate([{ opacity: 0 }, { opacity: 1 }], 250);
      pisca(fonte, 'is-on', 500);
      await esperar(300);
      var q = centro(tria);
      await anda(tok, p, q); p = q;
      pisca(tria, 'is-on', 260);
      tok.dataset.t = T[L];
      await esperar(260);
      for (var s = 0; s < 3; s++) {
        var faixa = L;
        if (s === 2 && L > 0 && Math.random() < (L === 1 ? 0.7 : 0.55)) faixa = L - 1;
        var passo = faixas[faixa][s];
        q = centro(passo.querySelector('[data-parada]'));
        await anda(tok, p, q); p = q;
        if (faixa !== L) { L = faixa; tok.dataset.t = T[L]; tok.classList.add('is-subiu'); }
        pisca(passo, 'is-on', 1100);
        await esperar(480);
      }
      if (L === 2) {
        await tok.animate([{ opacity: 1 }, { opacity: 0 }], 450).finished;
        tok.remove();
        return;
      }
      await anda(tok, p, centro(alvoVend));
      tok.remove();
      chegaNoVendedor(nome, T[L]);
    }
    if (semMov) {
      ['Ana', 'Bruno', 'Carla', 'Diego', 'Elisa'].forEach(function (nm, i) { chegaNoVendedor(nm, i % 2 ? 'm' : 'q'); });
      return;
    }
    if (!('IntersectionObserver' in window)) { timer = setInterval(viaja, 1500); return; }
    new IntersectionObserver(function (ents) {
      ents.forEach(function (e) {
        if (e.isIntersecting && !timer) { viaja(); timer = setInterval(viaja, 1500); }
        else if (!e.isIntersecting && timer) { clearInterval(timer); timer = null; }
      });
    }, { threshold: 0.15 }).observe(quadro);
  });
})();

/* ---------- IG4 · a mesma língua: digitar de novo, errar, e depois encaixar ---------- */
(function () {
  'use strict';
  var semMov = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var REG = [
    { ok: 'Maria · 2 caixas azuis · R$ 120' },
    { ok: 'Baixar 2 caixas azuis', plano: 'Baixar 3 caixas azuis', erro: 'Baixar <mark>3</mark> caixas azuis' },
    { ok: 'Receber R$ 120 da Maria', plano: 'Receber R$ 210 da Maria', erro: 'Receber R$ <mark>210</mark> da Maria' },
    { ok: 'Entregar 2 caixas pra Maria', plano: 'Entregar caixas pro Mário?', erro: 'Entregar caixas pro <mark>Mário</mark>?' }
  ];
  var FINAL = [{ vezes: '4', erros: '3', tempo: '12 min' }, { vezes: '1', erros: '0', tempo: 'na hora' }];

  document.querySelectorAll('[data-ig4]').forEach(function (sec) {
    var quebra = sec.querySelector('[data-quebra]');
    var selo = sec.querySelector('[data-selo]');
    var setores = [].slice.call(sec.querySelectorAll('[data-setor]')).map(function (p) {
      return { reg: p.querySelector('[data-reg]'), tag: p.querySelector('[data-tag]') };
    });
    var chave = sec.querySelector('[data-chave]');
    var chaveTxt = sec.querySelector('[data-chave-txt]');
    var venda = sec.querySelector('[data-venda]');
    var placar = sec.querySelector('[data-placar]');
    var ativo = false, geracao = 0, modoAtual = 0;

    function v(col, k, txt) {
      var b = placar.querySelector('[data-v="' + col + '-' + k + '"]');
      if (b.textContent === txt) return;
      b.textContent = txt;
      b.classList.remove('is-bump'); void b.offsetWidth; b.classList.add('is-bump');
    }
    function tag(s, estado, txt) {
      var t = setores[s].tag;
      if (estado) t.dataset.estado = estado; else t.removeAttribute('data-estado');
      t.textContent = txt || '';
    }
    function modo(m) {
      modoAtual = m;
      quebra.classList.toggle('is-solto', m === 0);
      selo.classList.toggle('is-junto', m === 1);
      selo.textContent = m === 1 ? 'tudo encaixado' : 'cada setor por conta própria';
      chave.setAttribute('aria-checked', m === 1 ? 'true' : 'false');
      chaveTxt.textContent = m === 1 ? 'Com integração' : 'Sem integração';
      placar.dataset.modo = m;
      setores.forEach(function (s, i) { s.reg.textContent = ''; tag(i); });
    }
    function passo(g, ms) {
      return new Promise(function (ok, falha) {
        (function espera() {
          if (g !== geracao) return falha('parou');
          if (!ativo) return setTimeout(espera, 200);
          setTimeout(function () { g === geracao ? ok() : falha('parou'); }, ms);
        })();
      });
    }
    async function digita(g, el, texto, ms) {
      var cur = document.createElement('span'); cur.className = 'cursor';
      for (var i = 1; i <= texto.length; i++) {
        el.textContent = texto.slice(0, i); el.appendChild(cur);
        await passo(g, ms);
      }
      cur.remove();
    }
    function novaVenda() { venda.classList.remove('is-nova'); void venda.offsetWidth; venda.classList.add('is-nova'); }

    async function semIntegracao(g) {
      modo(0);
      ['vezes', 'erros', 'tempo'].forEach(function (k) { v(0, k, k === 'tempo' ? '0 min' : '0'); });
      await passo(g, 1100);
      novaVenda();
      await passo(g, 500);
      tag(0, 'mao', 'digitando…');
      await digita(g, setores[0].reg, REG[0].ok, 45);
      tag(0, 'mao', 'digitado à mão');
      v(0, 'vezes', '1'); v(0, 'tempo', '3 min');
      for (var s = 1; s < 4; s++) {
        await passo(g, 450);
        tag(s, 'mao', 'digitando de novo…');
        await digita(g, setores[s].reg, REG[s].plano, 80);
        setores[s].reg.innerHTML = REG[s].erro;
        tag(s, 'erro', 'chegou errado');
        v(0, 'vezes', String(s + 1)); v(0, 'erros', String(s)); v(0, 'tempo', (s + 1) * 3 + ' min');
      }
      await passo(g, 2600);
    }
    async function comIntegracao(g) {
      modo(1);
      ['vezes', 'erros', 'tempo'].forEach(function (k) { v(1, k, k === 'tempo' ? '—' : '0'); });
      await passo(g, 1400);
      novaVenda();
      await passo(g, 500);
      await digita(g, setores[0].reg, REG[0].ok, 45);
      tag(0, 'auto', 'digitado 1 vez');
      v(1, 'vezes', '1');
      await passo(g, 300);
      for (var s = 1; s < 4; s++) {
        setores[s].reg.textContent = REG[s].ok;
        setores[s].reg.classList.remove('is-pulso'); void setores[s].reg.offsetWidth; setores[s].reg.classList.add('is-pulso');
        tag(s, 'auto', '✓ veio sozinho');
        await passo(g, 170);
      }
      v(1, 'erros', '0'); v(1, 'tempo', 'na hora');
      await passo(g, 3800);
    }
    async function roda(m) {
      var g = ++geracao;
      try {
        while (true) {
          if (m === 0) await semIntegracao(g); else await comIntegracao(g);
          m = 1 - m;
        }
      } catch (e) { /* outra rodada começou */ }
    }
    function estatico(m) {
      modo(m);
      [0, 1].forEach(function (col) { Object.keys(FINAL[col]).forEach(function (k) { v(col, k, FINAL[col][k]); }); });
      setores.forEach(function (s, i) {
        if (m === 1 || i === 0) { s.reg.textContent = REG[i].ok; tag(i, m ? 'auto' : 'mao', m ? (i ? '✓ veio sozinho' : 'digitado 1 vez') : 'digitado à mão'); }
        else { s.reg.innerHTML = REG[i].erro; tag(i, 'erro', 'chegou errado'); }
      });
    }

    chave.addEventListener('click', function () {
      var m = modoAtual === 1 ? 0 : 1;
      if (semMov) { estatico(m); return; }
      roda(m);
    });
    if (semMov) { estatico(1); return; }
    if (!('IntersectionObserver' in window)) { ativo = true; roda(0); return; }
    var comecou = false;
    new IntersectionObserver(function (ents) {
      ents.forEach(function (e) {
        ativo = e.isIntersecting;
        if (ativo && !comecou) { comecou = true; roda(0); }
      });
    }, { threshold: 0.25 }).observe(sec);
  });
})();

/* ---------- IG5 · telefone sem fio: aviãozinho de mão em mão, depois o cabo ---------- */
(function () {
  'use strict';
  var semMov = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var CERTO = 'Maria comprou 2 caixas azuis';
  var ERRADO = [
    null,
    { plano: 'Maria comprou 3 caixas azuis', html: 'Maria comprou <mark>3</mark> caixas azuis' },
    { plano: 'Mário comprou 3 caixas?', html: '<mark>Mário</mark> comprou 3 <mark>caixas?</mark>' },
    { plano: 'Entregar o quê, pra quem?', html: '<mark>Entregar o quê, pra quem?</mark>' }
  ];
  document.querySelectorAll('[data-ig5]').forEach(function (sec) {
    var palco = sec.querySelector('[data-palco]');
    var pcs = [].slice.call(sec.querySelectorAll('[data-pc]')).map(function (pc) {
      return { el: pc, tela: pc.querySelector('.ig5__tela'), pe: pc.querySelector('.ig5__pe'), msg: pc.querySelector('[data-msg]'), st: pc.querySelector('[data-st]') };
    });
    var rodada = sec.querySelector('[data-rodada]');
    var vezes = sec.querySelector('[data-vezes]'), erros = sec.querySelector('[data-erros]');
    var cabo = sec.querySelector('[data-cabo]'), svg = cabo.ownerSVGElement;
    var pulso = sec.querySelector('[data-pulso]');
    var aviao = sec.querySelector('[data-aviao]');
    var carimbo = sec.querySelector('[data-carimbo]');
    var ativo = false, geracao = 0, fracoes = [];

    function centro(el, emBaixo) {
      var r = palco.getBoundingClientRect(), e = el.getBoundingClientRect();
      return [e.left + e.width / 2 - r.left, (emBaixo ? e.bottom - 3 : e.top + e.height / 2) - r.top];
    }
    function desenhaCabo() {
      var w = palco.clientWidth, h = palco.clientHeight;
      svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
      var pts = pcs.map(function (p) { return centro(p.pe, true); });
      var d = 'M' + pts.map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' L');
      cabo.setAttribute('d', d);
      var tot = 0, acc = [0];
      for (var i = 1; i < pts.length; i++) { tot += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); acc.push(tot); }
      fracoes = acc.map(function (a) { return tot ? a / tot : 0; });
      pulso.style.offsetPath = 'path("' + d + '")';
    }
    function conta(el, n, ruim) {
      if (el.textContent === String(n)) return;
      el.textContent = n;
      el.classList.toggle('is-ruim', !!ruim);
      el.classList.remove('is-bump'); void el.offsetWidth; el.classList.add('is-bump');
    }
    function st(i, estado, txt) {
      var s = pcs[i].st;
      if (estado) s.dataset.estado = estado; else s.removeAttribute('data-estado');
      s.textContent = txt || '';
    }
    function bate(i, cls) { var e = pcs[i].el; e.classList.remove(cls); void e.offsetWidth; e.classList.add(cls); }
    function passo(g, ms) {
      return new Promise(function (ok, falha) {
        (function espera() {
          if (g !== geracao) return falha('parou');
          if (!ativo) return setTimeout(espera, 200);
          setTimeout(function () { g === geracao ? ok() : falha('parou'); }, ms);
        })();
      });
    }
    async function digita(g, el, texto, ms) {
      var cur = document.createElement('span'); cur.className = 'cursor';
      for (var i = 1; i <= texto.length; i++) {
        el.textContent = texto.slice(0, i); el.appendChild(cur);
        await passo(g, ms);
      }
      cur.remove();
    }
    function limpa(ligado, txt) {
      sec.classList.toggle('is-ligado', ligado);
      rodada.textContent = txt;
      carimbo.classList.remove('is-on');
      pcs.forEach(function (p, i) { p.msg.textContent = ''; st(i); });
      conta(vezes, 0); conta(erros, 0);
    }
    function carimba(txt, tipo) {
      carimbo.textContent = txt;
      carimbo.className = 'ig5__carimbo is-' + tipo;
      void carimbo.offsetWidth;
      carimbo.classList.add('is-on');
    }
    async function voa(g, de, para, n) {
      var a = centro(pcs[de].tela), b = centro(pcs[para].tela);
      var ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI + 22;
      var meio = [(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 90];
      var giro = 10 + n * 8;
      function t(p, r, s) { return 'translate(' + p[0] + 'px,' + p[1] + 'px) translate(-50%,-50%) rotate(' + r + 'deg) scale(' + s + ')'; }
      var anim = aviao.animate([
        { transform: t(a, ang - giro, 0.6), opacity: 0 },
        { transform: t(a, ang - giro, 1), opacity: 1, offset: 0.12 },
        { transform: t(meio, ang + giro, 1.05), opacity: 1, offset: 0.5 },
        { transform: t(b, ang - giro / 2, 0.9), opacity: 1, offset: 0.9 },
        { transform: t(b, ang, 0.5), opacity: 0 }
      ], { duration: 1100, easing: 'cubic-bezier(0.45, 0, 0.55, 1)' });
      await anim.finished;
      if (g !== geracao) throw 'parou';
    }
    async function maoEmMao(g) {
      limpa(false, 'Rodada 1 · de mão em mão');
      await passo(g, 900);
      st(0, 'mao', 'digitando…');
      await digita(g, pcs[0].msg, CERTO, 45);
      st(0, 'mao', 'digitado à mão');
      conta(vezes, 1);
      for (var i = 1; i < 4; i++) {
        await passo(g, 350);
        await voa(g, i - 1, i, i);
        st(i, 'mao', 'digitando de novo…');
        await digita(g, pcs[i].msg, ERRADO[i].plano, 75);
        pcs[i].msg.innerHTML = ERRADO[i].html;
        bate(i, 'is-treme');
        st(i, 'erro', 'entendeu errado');
        conta(vezes, i + 1); conta(erros, i, true);
      }
      await passo(g, 700);
      carimba('Chegou tudo errado.', 'erro');
      await passo(g, 2600);
    }
    async function conectado(g) {
      limpa(false, 'Rodada 2 · tudo conectado');
      desenhaCabo();
      await passo(g, 300);
      sec.classList.add('is-ligado');
      await passo(g, 1200);
      st(0, 'mao', 'digitando…');
      await digita(g, pcs[0].msg, CERTO, 45);
      st(0, 'ok', 'digitado 1 vez');
      conta(vezes, 1);
      await passo(g, 250);
      var dur = 1000;
      pulso.animate([{ offsetDistance: '0%', opacity: 1 }, { offsetDistance: '100%', opacity: 1 }], { duration: dur, easing: 'cubic-bezier(0.45, 0, 0.55, 1)' });
      pcs.forEach(function (p, i) {
        if (!i) return;
        setTimeout(function () {
          if (g !== geracao) return;
          p.msg.textContent = CERTO;
          bate(i, 'is-flash');
          st(i, 'ok', '✓ chegou certo');
        }, dur * fracoes[i] * 0.92);
      });
      await passo(g, dur + 500);
      carimba('Todo mundo sabe. Na hora.', 'ok');
      await passo(g, 3400);
    }
    async function roda() {
      var g = ++geracao;
      try { while (true) { await maoEmMao(g); await conectado(g); } } catch (e) { /* parou */ }
    }
    var demora;
    window.addEventListener('resize', function () { clearTimeout(demora); demora = setTimeout(desenhaCabo, 150); });
    if (semMov) {
      desenhaCabo(); sec.classList.add('is-ligado'); rodada.textContent = 'Com tudo conectado';
      pcs.forEach(function (p, i) { p.msg.textContent = CERTO; st(i, 'ok', i ? '✓ chegou certo' : 'digitado 1 vez'); });
      vezes.textContent = '1'; erros.textContent = '0';
      return;
    }
    if (!('IntersectionObserver' in window)) { ativo = true; roda(); return; }
    var comecou = false;
    new IntersectionObserver(function (ents) {
      ents.forEach(function (e) {
        ativo = e.isIntersecting;
        if (ativo && !comecou) { comecou = true; roda(); }
      });
    }, { threshold: 0.25 }).observe(sec);
  });
})();
