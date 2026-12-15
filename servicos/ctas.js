/* CTAs finais especiais das páginas de serviço: o movimento */
(function () {
  'use strict';
  var semMov = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var NUM = '5544920011084';
  var wa = function (msg) { return 'https://wa.me/' + NUM + '?text=' + encodeURIComponent(msg); };

  /* dispara uma vez quando o elemento entra na tela */
  function quandoVisivel(el, fn, margem) {
    if (!('IntersectionObserver' in window)) { fn(); return; }
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (e) { if (e.isIntersecting) { io.disconnect(); fn(); } });
    }, { threshold: margem || 0.35 });
    io.observe(el);
  }

  /* ---------- M2 · a linha se desenha ---------- */
  document.querySelectorAll('[data-m2]').forEach(function (sec) {
    quandoVisivel(sec.querySelector('.m2__grafico'), function () { sec.classList.add('is-vista'); }, 0.5);
  });

  /* ---------- S1 · o cartão vira site ---------- */
  document.querySelectorAll('[data-s1]').forEach(function (sec) {
    var peca = sec.querySelector('[data-s1-peca]');
    var botoes = sec.querySelectorAll('[data-s1-modo]');
    var mexeu = false;
    function modo(m) {
      peca.dataset.modo = m;
      botoes.forEach(function (b) { b.setAttribute('aria-checked', String(b.dataset.s1Modo === m)); });
    }
    botoes.forEach(function (b) { b.addEventListener('click', function () { mexeu = true; modo(b.dataset.s1Modo); }); });
    quandoVisivel(peca, function () { setTimeout(function () { if (!mexeu) modo('site'); }, semMov ? 0 : 900); }, 0.6);
  });

  /* ---------- S2 · endereço digitado e página que carrega ---------- */
  document.querySelectorAll('[data-s2]').forEach(function (sec) {
    var url = sec.querySelector('[data-s2-url]');
    var texto = 'www.suaempresa.com.br';
    quandoVisivel(sec.querySelector('.s2__nav'), function () {
      if (semMov) { url.textContent = texto; sec.classList.add('is-pronto'); return; }
      var i = 0;
      (function passo() {
        url.textContent = texto.slice(0, ++i);
        if (i < texto.length) setTimeout(passo, 55 + Math.random() * 50);
        else setTimeout(function () { sec.classList.add('is-pronto'); }, 450);
      })();
    }, 0.4);
  });

  /* ---------- S3 · a fita se desenrola ---------- */
  document.querySelectorAll('[data-s3]').forEach(function (sec) {
    quandoVisivel(sec.querySelector('.s3__fita'), function () { sec.classList.add('is-vista'); }, 0.5);
  });

  /* ---------- A1 · fios entre os nós, com pulsos ---------- */
  document.querySelectorAll('[data-a1]').forEach(function (sec) {
    var canvas = sec.querySelector('[data-a1-canvas]');
    var svg = sec.querySelector('[data-a1-fios]');
    var nos = canvas.querySelectorAll('[data-no]');
    var NS = 'http://www.w3.org/2000/svg';
    var caminhos = [];

    function desenhar() {
      svg.innerHTML = '';
      caminhos = [];
      var base = canvas.getBoundingClientRect();
      var vertical = window.matchMedia('(max-width: 900px)').matches;
      for (var i = 0; i < nos.length - 1; i++) {
        var a = nos[i].getBoundingClientRect(), b = nos[i + 1].getBoundingClientRect();
        var d;
        if (vertical) {
          var x1 = a.left - base.left + 30, y1 = a.bottom - base.top;
          var x2 = b.left - base.left + 30, y2 = b.top - base.top;
          var my = (y1 + y2) / 2;
          d = 'M' + x1 + ' ' + y1 + ' C ' + x1 + ' ' + my + ', ' + x2 + ' ' + my + ', ' + x2 + ' ' + y2;
        } else {
          var sx = a.right - base.left, sy = a.top + a.height / 2 - base.top;
          var ex = b.left - base.left, ey = b.top + b.height / 2 - base.top;
          var mx = (sx + ex) / 2;
          d = 'M' + sx + ' ' + sy + ' C ' + mx + ' ' + sy + ', ' + mx + ' ' + ey + ', ' + ex + ' ' + ey;
        }
        var p = document.createElementNS(NS, 'path');
        p.setAttribute('d', d);
        svg.appendChild(p);
        var c = document.createElementNS(NS, 'circle');
        c.setAttribute('r', '5');
        svg.appendChild(c);
        caminhos.push({ p: p, c: c, len: p.getTotalLength(), atraso: i * 0.33 });
      }
    }
    desenhar();
    window.addEventListener('resize', desenhar);
    if (document.fonts) document.fonts.ready.then(desenhar);

    if (semMov) return;
    var t0 = performance.now();
    (function quadro(t) {
      var s = (t - t0) / 1000;
      caminhos.forEach(function (k) {
        var f = ((s / 1.6) - k.atraso) % 1;
        if (f < 0) f += 1;
        var pt = k.p.getPointAtLength(f * k.len);
        k.c.setAttribute('cx', pt.x);
        k.c.setAttribute('cy', pt.y);
      });
      requestAnimationFrame(quadro);
    })(t0);
  });

  /* ---------- A2 · notificações de madrugada ---------- */
  document.querySelectorAll('[data-a2]').forEach(function (sec) {
    var itens = sec.querySelectorAll('.a2__notifs li');
    quandoVisivel(sec.querySelector('.a2__cel'), function () {
      itens.forEach(function (li, i) { setTimeout(function () { li.classList.add('is-vista'); }, semMov ? 0 : 500 + i * 1100); });
    });
  });

  /* ---------- A3 · régua antes / depois ---------- */
  document.querySelectorAll('[data-a3]').forEach(function (sec) {
    var palco = sec.querySelector('[data-a3-palco]');
    var range = sec.querySelector('[data-a3-range]');
    function mover() { palco.style.setProperty('--corte', range.value + '%'); }
    range.addEventListener('input', mover);
    /* um empurrão quando aparece, para mostrar que dá para arrastar */
    quandoVisivel(palco, function () {
      if (semMov) return;
      var ini = performance.now();
      (function q(t) {
        var f = Math.min(1, (t - ini) / 1400);
        var v = 50 + Math.sin(f * Math.PI * 2) * 22 * (1 - f);
        range.value = v; mover();
        if (f < 1) requestAnimationFrame(q);
      })(ini);
    }, 0.6);
  });
})();
