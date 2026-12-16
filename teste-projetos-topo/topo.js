/* Laboratório do topo de /projetos/: dados de lista-de-projetos.js */
(function () {
  'use strict';

  var P = (window.PROJETOS || []).map(function (p) {
    var fix = function (s) { return s ? '/projetos/' + s.replace(/^\//, '') : ''; };
    return {
      cliente: p.cliente,
      titulo: p.titulo,
      ano: p.ano,
      cidade: p.cidade,
      link: p.link,
      capa: fix(p.capa),
      capaP: fix(p.capaPequena || p.capa),
      telas: (p.telas || []).map(function (t) {
        return { img: fix(t.imagemPequena || t.imagem), legenda: t.legenda, pe: t.formato === 'celular' };
      })
    };
  });
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function el(tag, cls, txt) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (txt != null) n.textContent = txt;
    return n;
  }
  function host(url) {
    try { var u = new URL(url); return { host: u.host, curto: (u.host + u.pathname).replace(/\/$/, '') }; }
    catch (e) { return { host: '', curto: '' }; }
  }

  /* ---------- versão 1: a janela segue a miniatura ---------- */
  (function () {
    var img = document.querySelector('[data-janela-img]');
    var cap = document.querySelector('[data-janela-cap]');
    if (!img) return;
    var quadro = img.parentNode;
    var chips = document.querySelectorAll('.chip');
    function mostra(chip) {
      chips.forEach(function (c) { c.classList.toggle('ativo', c === chip); });
      if (img.getAttribute('src') === chip.dataset.img) return;
      img.classList.add('trocando');
      setTimeout(function () {
        img.src = chip.dataset.img;
        quadro.classList.toggle('pe', chip.hasAttribute('data-pe'));
        cap.textContent = chip.dataset.cap;
        img.classList.remove('trocando');
      }, reduce ? 0 : 180);
    }
    chips.forEach(function (c) {
      c.addEventListener('mouseenter', function () { mostra(c); });
      c.addEventListener('focus', function () { mostra(c); });
      c.addEventListener('click', function () { mostra(c); });
    });
    if (chips[0]) chips[0].classList.add('ativo');
  })();

  /* ---------- versão 2: escolher o projeto e mandar o link ----------
     Troca de projeto: "digitando…" no topo, o link é digitado na barra,
     a seta de enviar aparece, chega o balão só com o link, a prévia se
     monta e os tiques ficam azuis. Sem mexer, troca sozinho a cada 6 s. */
  (function () {
    var lista = document.querySelector('[data-v2-lista]');
    if (!lista || !P.length) return;
    var q = function (s) { return document.querySelector(s); };
    var balao = q('[data-zap-link]');
    var campo = q('[data-zap-digitando]');
    var barra = campo.closest('.wa__barra');
    var enviar = q('[data-zap-enviar]');
    var estado = q('[data-zap-estado]');
    var tiques = q('[data-zap-tiques]');
    var fone = q('[data-fone]');
    var secao = fone.closest('section');
    var cta = q('[data-v2-cta]');
    var TEMPO = 6000;
    var historico = q('[data-zap-historico]');
    var teclado = q('[data-zap-teclado]');
    var palavra = q('[data-v2-palavra]');
    var site = q('[data-zap-site]');
    var tela = fone.querySelector('.fone__tela');
    var ultimo = null;    // último projeto enviado, vai para o histórico

    // 6 · monta o teclado uma vez
    var teclas = [];
    ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'].forEach(function (linha) {
      var l = el('div', 'tecla-linha');
      linha.split('').forEach(function (c) { var t = el('span', 'tecla', c); teclas.push(t); l.appendChild(t); });
      teclado.appendChild(l);
    });
    var base = el('div', 'tecla-linha');
    base.appendChild(el('span', 'tecla tecla--meia', '123'));
    base.appendChild(el('span', 'tecla tecla--larga', 'espaço'));
    base.appendChild(el('span', 'tecla tecla--meia', '.com'));
    teclado.appendChild(base);
    function bate() {
      var t = teclas[Math.floor(Math.random() * teclas.length)];
      t.classList.add('batida');
      setTimeout(function () { t.classList.remove('batida'); }, 110);
    }

    // 1 · o link anterior fica na conversa, menor e apagado
    function guarda(p) {
      var b = el('p', 'wa__antigo');
      b.appendChild(el('u', null, host(p.link).curto));
      b.appendChild(el('small', null, '9:41'));
      historico.appendChild(b);
      while (historico.children.length > 3) historico.removeChild(historico.firstChild);
    }
    var botoes = [];
    var atual = 0;
    var vez = 0;          // cancela uma animação antiga quando a pessoa troca rápido
    var auto = !reduce;   // troca automática até a pessoa mexer
    var visivel = false;
    var relogio = null;

    function preenche(p) {
      var h = host(p.link);
      q('[data-zap-nome]').textContent = p.cliente;
      q('[data-zap-avatar]').src = p.capaP;
      q('[data-zap-capa]').src = p.capaP;
      q('[data-zap-titulo]').textContent = p.cliente;
      q('[data-zap-desc]').textContent = p.titulo;
      q('[data-zap-host]').textContent = h.host;
      q('[data-zap-url]').textContent = h.curto;
      balao.href = p.link;
      // 14 · o botão já leva o projeto escolhido na mensagem
      var nome = p.cliente;
      cta.href = 'https://wa.me/5544920011084?text=' + encodeURIComponent('Olá! Vi o site da ' + nome + ' no portfólio da Amarus Freire e quero um site assim para a minha empresa.');
      q('[data-v2-cta-msg]').textContent = 'Oi! Quero um site como o da ' + nome + '.';
    }

    function espera(ms, minha, fn) { setTimeout(function () { if (minha === vez) fn(); }, ms); }

    function escolhe(i, animar) {
      atual = i;
      var p = P[i], minha = ++vez;
      botoes.forEach(function (b, k) {
        b.setAttribute('aria-checked', String(k === i));
        b.tabIndex = k === i ? 0 : -1;
      });
      if (lista.scrollWidth > lista.clientWidth) {
        var b = botoes[i];
        lista.scrollTo({ left: b.offsetLeft - lista.offsetLeft - 16, behavior: reduce ? 'auto' : 'smooth' });
      }
      agenda();
      if (!animar || reduce) { if (ultimo && ultimo !== p && entrouJa()) guarda(ultimo); ultimo = p; preenche(p); tiques.classList.add('lido'); return; }

      var url = host(p.link).curto, n = 0;
      balao.classList.remove('chegando');
      balao.classList.add('saindo');
      barra.classList.add('digitando');
      teclado.classList.add('aberto');
      estado.textContent = 'digitando…';
      estado.classList.add('digitando');
      campo.textContent = '';
      (function digita() {
        if (minha !== vez) return;
        n += 1 + Math.round(Math.random() * 2);       // ritmo irregular, de gente
        campo.textContent = url.slice(0, n);
        bate();
        if (n < url.length) return setTimeout(digita, 18 + Math.random() * 40);
        espera(220, minha, function () {
          enviar.classList.remove('toque'); void enviar.offsetWidth; enviar.classList.add('toque');
          if (ultimo && ultimo !== p) guarda(ultimo);
          ultimo = p;
          preenche(p);
          teclado.classList.remove('aberto');
          palavra.classList.remove('pisca'); void palavra.offsetWidth; palavra.classList.add('pisca');
          campo.textContent = 'Mensagem';
          barra.classList.remove('digitando');
          estado.textContent = 'online';
          estado.classList.remove('digitando');
          tiques.classList.remove('lido');
          balao.classList.add('so-link');               // 8 · primeiro só o link
          balao.classList.remove('saindo');
          void balao.offsetWidth;
          balao.classList.add('chegando');
          espera(500, minha, function () { balao.classList.remove('so-link'); });   // depois a prévia
          espera(1300, minha, function () { tiques.classList.add('lido'); });       // 7 · lido
        });
      })();
    }

    /* 12 · troca automática, com a barra correndo na aba ativa */
    function agenda() {
      clearTimeout(relogio);
      botoes.forEach(function (b) { b.classList.remove('contando'); });
      if (!auto || !visivel) return;
      var b = botoes[atual];
      void b.offsetWidth;
      b.style.setProperty('--tempo', TEMPO + 'ms');
      b.classList.add('contando');
      relogio = setTimeout(function () { escolhe((atual + 1) % P.length, true); }, TEMPO);
    }
    function paraAuto() {
      if (!auto) return;
      auto = false;
      agenda();
    }

    P.forEach(function (p, i) {
      var b = el('button', 'v2-op');
      b.type = 'button';
      b.setAttribute('role', 'radio');
      b.setAttribute('aria-label', p.cliente);
      b.appendChild(el('span', 'v2-op__nome', p.cliente));
      b.appendChild(el('span', 'v2-op__curto', p.cliente.replace(/^Amarus Freire\s+/, '')));
      b.appendChild(el('span', 'v2-op__info', p.telas.length + ' telas · ' + p.ano));
      b.addEventListener('click', function () { paraAuto(); if (i !== atual) escolhe(i, true); });
      b.addEventListener('keydown', function (e) {
        var d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
        if (!d) return;
        e.preventDefault();
        paraAuto();
        var n = (i + d + P.length) % P.length;
        escolhe(n, true);
        botoes[n].focus();
      });
      lista.appendChild(b);
      botoes.push(b);
    });

    // deslizar o dedo no aparelho troca de projeto
    var x0 = null, y0 = 0;
    fone.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; paraAuto(); }, { passive: true });
    fone.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
      x0 = null;
      if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy)) return;
      escolhe((atual + (dx < 0 ? 1 : -1) + P.length) % P.length, true);
    });
    fone.addEventListener('mouseenter', paraAuto);

    // 11 · tocar na prévia: o site cresce dentro do aparelho (a aba nova abre junto)
    balao.addEventListener('click', function () {
      paraAuto();
      if (reduce) return;
      var rt = tela.getBoundingClientRect(), rp = balao.querySelector('.wa__previa').getBoundingClientRect();
      var pc = function (v, t) { return Math.max(0, v / t * 100).toFixed(1) + '%'; };
      site.style.setProperty('--ct', pc(rp.top - rt.top, rt.height));
      site.style.setProperty('--cb', pc(rt.bottom - rp.bottom, rt.height));
      site.style.setProperty('--cl', pc(rp.left - rt.left, rt.width));
      site.style.setProperty('--cr', pc(rt.right - rp.right, rt.width));
      site.querySelector('img').src = P[atual].capaP;
      site.classList.remove('abrindo'); void site.offsetWidth; site.classList.add('abrindo');
      setTimeout(function () { site.classList.remove('abrindo'); }, 1800);
    });

    // 9 · o aparelho acompanha o mouse, com um reflexo que desliza na tela
    var brilho = fone.querySelector('.fone__brilho');
    if (!reduce && matchMedia('(hover: hover) and (pointer: fine)').matches) {
      secao.addEventListener('mousemove', function (e) {
        if (fone.classList.contains('apagado')) return;
        var r = fone.getBoundingClientRect();
        var x = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (innerWidth / 2)));
        var y = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (innerHeight / 2)));
        fone.classList.add('seguindo');
        fone.style.setProperty('--ry', (x * 7).toFixed(2) + 'deg');
        fone.style.setProperty('--rx', (-y * 5).toFixed(2) + 'deg');
        brilho.style.setProperty('--brilho', (50 - x * 40).toFixed(1) + '%');
      });
      secao.addEventListener('mouseleave', function () {
        fone.classList.remove('seguindo');
        fone.style.setProperty('--ry', '0deg');
        fone.style.setProperty('--rx', '0deg');
        brilho.style.setProperty('--brilho', '50%');
      });
    }

    // 10 · na rolagem, o aparelho anda um pouco mais devagar que o texto
    var largo = matchMedia('(min-width: 1024px)');
    function profundidade() {
      if (reduce || !largo.matches) { fone.style.setProperty('--py', '0px'); return; }
      var r = secao.getBoundingClientRect();
      var d = (r.top + r.height / 2) - innerHeight / 2;
      fone.style.setProperty('--py', Math.max(-90, Math.min(90, d * 0.12)).toFixed(1) + 'px');
    }
    var pedidoP = false;
    addEventListener('scroll', function () {
      if (pedidoP) return;
      pedidoP = true;
      requestAnimationFrame(function () { pedidoP = false; profundidade(); });
    }, { passive: true });
    profundidade();
    cta.addEventListener('pointerdown', paraAuto);

    preenche(P[0]);

    /* 5 · entrada: o aparelho gira até ficar de frente, a tela acende
       e o primeiro link é digitado e enviado sozinho */
    var entrou = false;
    function entrouJa() { return entrou; }
    if (!('IntersectionObserver' in window) || reduce) {
      fone.classList.remove('apagado');
      escolhe(0, false);
      return;
    }
    new IntersectionObserver(function (en) {
      visivel = en[0].isIntersecting;
      if (visivel && !entrou) {
        entrou = true;
        fone.classList.remove('apagado');
        balao.classList.add('saindo');
        setTimeout(function () { escolhe(0, true); }, 1150);
        return;
      }
      if (entrou) agenda();
    }, { threshold: 0.35 }).observe(secao);
  })();

  /* ---------- versão 3: uma faixa de telas por projeto ---------- */
  var faixas = [];
  (function () {
    var box = document.querySelector('[data-v3-faixas]');
    if (!box) return;
    P.forEach(function (p, i) {
      var f = el('div', 'faixa');
      var r = el('div', 'faixa__rotulo');
      r.appendChild(el('span', 'faixa__nome', p.cliente));
      r.appendChild(el('span', 'faixa__conta', p.telas.length + ' telas · ' + p.cidade + ', ' + p.ano));
      var j = el('div', 'faixa__janela');
      var t = el('div', 'faixa__trilho');
      p.telas.forEach(function (tela) {
        var a = el('a', 'tela' + (tela.pe ? ' tela--pe' : ''));
        a.href = p.link;
        a.target = '_blank';
        a.rel = 'noopener';
        a.title = p.cliente + ' · ' + tela.legenda;
        var im = new Image();
        im.src = tela.img;
        im.alt = p.cliente + ': ' + tela.legenda;
        im.loading = 'lazy';
        im.decoding = 'async';
        a.appendChild(im);
        t.appendChild(a);
      });
      j.appendChild(t);
      f.appendChild(r);
      f.appendChild(j);
      box.appendChild(f);
      faixas.push({ trilho: t, janela: j, dir: i % 2 ? 1 : -1 });
    });
  })();

  // as faixas andam de lado conforme a seção atravessa a tela
  var box3 = document.querySelector('[data-v3-faixas]');
  var desk = matchMedia('(min-width: 768px)');
  function anda() {
    if (!box3 || reduce || !desk.matches) return;
    var r = box3.getBoundingClientRect();
    var vh = innerHeight;
    var t = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
    faixas.forEach(function (f) {
      var sobra = Math.max(0, f.trilho.scrollWidth - f.janela.clientWidth);
      var x = f.dir < 0 ? -t * sobra : -(1 - t) * sobra;
      f.trilho.style.transform = 'translate3d(' + x.toFixed(1) + 'px,0,0)';
    });
  }
  var pedido = false;
  addEventListener('scroll', function () {
    if (pedido) return;
    pedido = true;
    requestAnimationFrame(function () { pedido = false; anda(); });
  }, { passive: true });
  addEventListener('resize', anda);
  anda();

  /* ---------- entradas: cada parte sobe uma vez, em sequência ---------- */
  var itens = document.querySelectorAll('[data-entra]');
  if (!('IntersectionObserver' in window) || reduce) {
    itens.forEach(function (n) { n.classList.add('dentro'); });
    return;
  }
  var porSecao = new Map();
  itens.forEach(function (n) {
    var s = n.closest('section');
    var k = porSecao.get(s) || 0;
    n.style.setProperty('--d', k);
    porSecao.set(s, k + 1);
  });
  var io = new IntersectionObserver(function (en) {
    en.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('dentro');
      io.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -10% 0px' });
  itens.forEach(function (n) { io.observe(n); });
})();
