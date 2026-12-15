/* /teste-botoes: interações dos botões e da escolha */
(function () {
  'use strict';
  var semMov = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // links de demonstração não navegam
  document.querySelectorAll('.palco a[href="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); });
  });

  // ---------- campo de fundo ----------
  var catalogo = document.getElementById('catalogo');
  var campos = document.querySelectorAll('[data-campo]');
  campos.forEach(function (b) {
    b.addEventListener('click', function () {
      catalogo.classList.remove('f-night', 'f-paper', 'f-blue');
      catalogo.classList.add(b.dataset.campo);
      campos.forEach(function (o) { o.setAttribute('aria-checked', String(o === b)); });
    });
  });

  // ---------- 20 · letras que rolam ----------
  document.querySelectorAll('[data-letras]').forEach(function (el) {
    var txt = el.textContent;
    el.setAttribute('aria-label', txt);
    el.textContent = '';
    var dentro = document.createElement('span');
    dentro.className = 'b-rola__in';
    el.appendChild(dentro);
    Array.from(txt).forEach(function (ch, i) {
      var s = document.createElement('span');
      s.textContent = ch;
      s.style.setProperty('--i', i);
      s.setAttribute('aria-hidden', 'true');
      dentro.appendChild(s);
    });
  });

  // ---------- 10 · medida real na seleção ----------
  document.querySelectorAll('.b-sel').forEach(function (el) {
    var med = el.querySelector('.b-sel__med');
    function medir() { med.textContent = 'Botão · ' + Math.round(el.offsetWidth) + ' × ' + Math.round(el.offsetHeight); }
    medir();
    el.addEventListener('mouseenter', medir);
  });

  // ---------- 11 · deploy ----------
  document.querySelectorAll('.b-deploy').forEach(function (b) {
    var txt = b.querySelector('.b-deploy__txt');
    var original = txt.textContent;
    b.addEventListener('click', function () {
      if (b.dataset.estado !== 'parado') return;
      b.dataset.estado = 'indo';
      txt.textContent = 'Publicando…';
      setTimeout(function () {
        b.dataset.estado = 'no-ar';
        txt.textContent = 'Seu site está no ar';
        setTimeout(function () { b.dataset.estado = 'parado'; txt.textContent = original; }, 2600);
      }, 1700);
    });
  });

  // ---------- 17 · interruptor ----------
  document.querySelectorAll('.b-switch').forEach(function (b) {
    var small = b.querySelector('small');
    b.addEventListener('click', function () {
      var on = b.getAttribute('aria-checked') !== 'true';
      b.setAttribute('aria-checked', String(on));
      small.textContent = on ? 'ligado' : 'desligado';
    });
  });

  // ---------- 18 · arrastar ----------
  document.querySelectorAll('[data-arraste]').forEach(function (trilho) {
    var mao = trilho.querySelector('.b-arraste__mao');
    var txt = trilho.querySelector('.b-arraste__txt');
    var original = txt.textContent;
    var inicio = 0, x = 0, arrastando = false;
    function max() { return trilho.clientWidth - mao.offsetWidth - 12; }
    function pintar(v) {
      x = Math.max(0, Math.min(v, max()));
      trilho.style.setProperty('--x', x + 'px');
      trilho.style.setProperty('--p', (x + 64) + 'px');
      trilho.style.setProperty('--f', (x / max()).toFixed(3));
    }
    function concluir() {
      trilho.classList.add('solto', 'feito');
      pintar(max());
      txt.textContent = 'Vamos conversar';
      setTimeout(function () {
        trilho.classList.remove('feito');
        txt.textContent = original;
        pintar(0);
      }, 2400);
    }
    mao.addEventListener('pointerdown', function (e) {
      if (trilho.classList.contains('feito')) return;
      arrastando = true;
      inicio = e.clientX - x;
      trilho.classList.remove('solto');
      mao.setPointerCapture(e.pointerId);
    });
    mao.addEventListener('pointermove', function (e) { if (arrastando) pintar(e.clientX - inicio); });
    mao.addEventListener('pointerup', function () {
      if (!arrastando) return;
      arrastando = false;
      trilho.classList.add('solto');
      if (x > max() * 0.82) concluir(); else pintar(0);
    });
    mao.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); concluir(); }
    });
  });

  // ---------- 21 · magnético ----------
  if (!semMov) {
    document.querySelectorAll('[data-mag]').forEach(function (b) {
      var palco = b.closest('.palco');
      var span = b.querySelector('span');
      palco.addEventListener('mousemove', function (e) {
        var r = b.getBoundingClientRect();
        var dx = e.clientX - (r.left + r.width / 2);
        var dy = e.clientY - (r.top + r.height / 2);
        b.classList.add('ativo');
        b.style.transform = 'translate(' + dx * 0.3 + 'px,' + dy * 0.3 + 'px)';
        span.style.transform = 'translate(' + dx * 0.15 + 'px,' + dy * 0.15 + 'px)';
      });
      palco.addEventListener('mouseleave', function () {
        b.classList.remove('ativo');
        b.style.transform = '';
        span.style.transform = '';
      });
    });
  }

  // ---------- 22 · preenche de onde entrou ----------
  document.querySelectorAll('[data-gota]').forEach(function (b) {
    function ponto(e) {
      var r = b.getBoundingClientRect();
      b.style.setProperty('--x', (e.clientX - r.left) + 'px');
      b.style.setProperty('--y', (e.clientY - r.top) + 'px');
    }
    b.addEventListener('mouseenter', ponto);
    b.addEventListener('mouseleave', ponto);
  });

  // ---------- escolha ----------
  var CHAVE = 'af-botoes-escolhidos';
  var escolhidos = [];
  try { escolhidos = JSON.parse(localStorage.getItem(CHAVE)) || []; } catch (e) { escolhidos = []; }
  var qtd = document.querySelector('[data-qtd]');
  var lista = document.querySelector('[data-lista]');
  var itens = document.querySelectorAll('.item');

  function nome(n) {
    var item = document.querySelector('.item[data-n="' + n + '"] .nota-b b');
    return item ? item.textContent : n;
  }
  function render() {
    escolhidos.sort();
    itens.forEach(function (item) {
      var on = escolhidos.indexOf(item.dataset.n) > -1;
      item.classList.toggle('escolhido', on);
      var p = item.querySelector('.pick');
      p.setAttribute('aria-pressed', String(on));
      p.textContent = on ? 'Escolhido' : 'Escolher';
    });
    qtd.textContent = escolhidos.length;
    lista.textContent = escolhidos.length ? escolhidos.join(', ') : 'Nenhum ainda';
    try { localStorage.setItem(CHAVE, JSON.stringify(escolhidos)); } catch (e) { /* sem armazenamento */ }
  }
  itens.forEach(function (item) {
    item.querySelector('.pick').addEventListener('click', function () {
      var n = item.dataset.n;
      var i = escolhidos.indexOf(n);
      if (i > -1) escolhidos.splice(i, 1); else escolhidos.push(n);
      render();
    });
  });
  document.querySelector('[data-limpar]').addEventListener('click', function () { escolhidos = []; render(); });
  var copiar = document.querySelector('[data-copiar]');
  copiar.addEventListener('click', function () {
    var texto = escolhidos.length ? 'Botões escolhidos:\n' + escolhidos.map(nome).join('\n') : 'Nenhum botão escolhido';
    navigator.clipboard.writeText(texto).then(function () {
      copiar.textContent = 'Copiado';
      setTimeout(function () { copiar.textContent = 'Copiar lista'; }, 1600);
    }, function () { window.prompt('Copie a lista:', texto); });
  });
  render();
})();
