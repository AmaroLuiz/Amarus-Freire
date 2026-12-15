/* CTAs finais especiais das páginas de serviço: o movimento.
   Gerado por montar_ctas_servicos a partir de /teste-cta-servicos/. */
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
