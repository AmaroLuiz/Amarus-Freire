/* =================================================================
   Versão 4 · extras
   2. O título gigante reage ao mouse (a tinta e a sombra se separam).
   3. Tela cheia: o cartaz vai para um <dialog> e volta ao fechar.
   4. Cliques no WhatsApp contam no Google Analytics (click_whatsapp).
   5. A foto clicada amplia no centro da tela.
   A virada de papel ao trocar de vídeo e a cor que sobe são CSS.
   ================================================================= */
(function () {
  'use strict';

  var reduz = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var mouseFino = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- 2. título que reage ao mouse ---------- */
  var secao = document.querySelector('.v4');
  if (secao && mouseFino && !reduz) {
    var pedido = false, mx = 0, my = 0;
    window.addEventListener('pointermove', function (e) {
      mx = e.clientX / window.innerWidth - 0.5;
      my = e.clientY / window.innerHeight - 0.5;
      if (pedido) return;
      pedido = true;
      requestAnimationFrame(function () {
        pedido = false;
        secao.style.setProperty('--mx', mx.toFixed(3));
        secao.style.setProperty('--my', my.toFixed(3));
      });
    }, { passive: true });
  }

  /* ---------- título gigante sob medida no celular ----------
     mede a palavra e grava --tam na frente para ela ocupar a largura
     exata, sem cortar (ex.: "Automação") nem sobrar espaço */
  function ajustaTitulos() {
    document.querySelectorAll('.v4-p').forEach(function (art) {
      if (window.innerWidth > 900) { art.style.removeProperty('--tam'); return; }
      var h = art.querySelector('.v4-tit'), sp = h && h.querySelector('span');
      if (!sp) return;
      var cs = getComputedStyle(h);
      var livre = h.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      var proporcao = sp.getBoundingClientRect().width / parseFloat(getComputedStyle(sp).fontSize);
      if (proporcao > 0) art.style.setProperty('--tam', Math.floor(livre / proporcao * 0.98) + 'px');
    });
  }
  var espera;
  window.addEventListener('resize', function () { clearTimeout(espera); espera = setTimeout(ajustaTitulos, 120); });
  ajustaTitulos();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(ajustaTitulos);

  /* ---------- 3. tela cheia ---------- */
  var modal = document.querySelector('[data-modal]');
  var aberto = null; // { papel, lugar }
  function texto(botao, aberto) {
    var t = botao.querySelector('[data-cheia-texto]');
    if (t) t.textContent = aberto ? 'Fechar' : 'Tela cheia';
    botao.setAttribute('aria-label', aberto ? 'Fechar a tela cheia' : 'Abrir o vídeo em tela cheia');
  }
  function fecha() {
    if (!aberto) return;
    aberto.lugar.appendChild(aberto.papel);
    texto(aberto.botao, false);
    aberto.botao.focus();
    aberto = null;
    document.documentElement.classList.remove('v4-travado');
  }
  if (modal && typeof modal.showModal === 'function') {
    document.querySelectorAll('[data-tela-cheia]').forEach(function (botao) {
      botao.addEventListener('click', function () {
        if (aberto) { modal.close(); return; }
        var papel = botao.closest('.v4-cartaz__papel');
        aberto = { papel: papel, lugar: papel.parentNode, botao: botao };
        modal.appendChild(papel);
        texto(botao, true);
        document.documentElement.classList.add('v4-travado');
        modal.showModal();
        botao.focus();
      });
    });
    modal.addEventListener('close', fecha);
    // clicar fora do papel fecha
    modal.addEventListener('click', function (e) { if (e.target === modal) modal.close(); });
  } else {
    document.querySelectorAll('[data-tela-cheia]').forEach(function (b) { b.hidden = true; });
  }

  /* ---------- 5. foto clicada amplia ----------
     A foto impressa sai do lugar e cresce até o centro da tela (FLIP),
     em versão de alta resolução. Setas, teclado e deslize trocam entre
     as 3 fotos do vídeo; Esc, o X ou clicar fora fecham e ela volta.
     O vídeo continua pulando para o momento da foto (palco.js). */
  var amp = null;
  function criaAmplia() {
    var d = document.createElement('dialog');
    d.className = 'v4-amplia';
    d.setAttribute('aria-label', 'Foto ampliada');
    d.innerHTML =
      '<div class="v4-amplia__papel" data-amp-papel>' +
        '<div class="v4-amplia__tela" data-amp-tela><img alt="" draggable="false" data-amp-img></div>' +
        '<div class="v4-amplia__pe">' +
          '<p class="v4-amplia__nome" data-amp-nome></p>' +
          '<p class="v4-amplia__info" data-amp-info></p>' +
        '</div>' +
      '</div>' +
      '<button class="v4-amplia__fechar" type="button" data-amp-fechar aria-label="Fechar a foto">' +
        '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" stroke-width="2"/></svg></button>' +
      '<button class="v4-amplia__seta v4-amplia__seta--ant" type="button" data-amp-ir="-1" aria-label="Foto anterior">' +
        '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 2L4 8l6 6" fill="none" stroke="currentColor" stroke-width="2"/></svg></button>' +
      '<button class="v4-amplia__seta v4-amplia__seta--prox" type="button" data-amp-ir="1" aria-label="Próxima foto">' +
        '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 2l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2"/></svg></button>';
    document.body.appendChild(d);
    return {
      d: d,
      papel: d.querySelector('[data-amp-papel]'),
      tela: d.querySelector('[data-amp-tela]'),
      img: d.querySelector('[data-amp-img]'),
      nome: d.querySelector('[data-amp-nome]'),
      info: d.querySelector('[data-amp-info]'),
      fotos: [], i: 0
    };
  }
  function altaRes(src) { return src.replace(/-960\.(webp|avif|jpg)$/, '.$1'); }
  function graus(f) { return parseFloat(f.style.getPropertyValue('--rot')) || 0; }

  function mostra(k) {
    var f = amp.fotos[k], im = f.querySelector('img');
    amp.i = k;
    var nome = f.querySelector('.v4-foto__pe > span');
    var t = f.querySelector('.v4-foto__t');
    amp.nome.textContent = nome ? nome.textContent : '';
    amp.info.textContent = (t ? 'No vídeo em ' + t.textContent + ' · ' : '') + (k + 1) + ' de ' + amp.fotos.length;
    // mostra já a que está carregada; troca pela grande quando chegar
    var baixa = im.currentSrc || im.src, alta = altaRes(baixa);
    amp.img.src = baixa;
    if (alta !== baixa) {
      var pre = new Image();
      pre.onload = function () { if (amp.i === k) amp.img.src = alta; };
      pre.src = alta;
    }
    // captura comprida (Instagram, WhatsApp, formulário): rola dentro da moldura,
    // começando no trecho que a foto impressa mostrava
    var longa = im.naturalHeight / Math.max(1, im.naturalWidth) > 1.35;
    amp.papel.classList.toggle('is-longa', longa);
    amp.tela.scrollTop = 0;
    if (longa) {
      var de = parseFloat(f.querySelector('.v4-foto__img').style.getPropertyValue('--de')) || 0;
      var vai = function () { amp.tela.scrollTop = (amp.tela.scrollHeight - amp.tela.clientHeight) * de / 100; };
      if (amp.img.complete) requestAnimationFrame(vai); else amp.img.onload = vai;
    }
    // a impressa fica escondida enquanto a ampliada está aberta; o vídeo acompanha
    if (amp.d.open) {
      amp.fotos.forEach(function (x) { x.classList.toggle('is-ampliada', x === f); });
      f.click();
    }
  }

  // FLIP: anima o papel da foto pequena até onde ele está (ou do centro de volta)
  function voo(f, abrindo) {
    var r1 = f.getBoundingClientRect(), r2 = amp.papel.getBoundingClientRect();
    if (reduz || !r1.width || !amp.papel.animate) {
      return amp.papel.animate
        ? amp.papel.animate([{ opacity: abrindo ? 0 : 1 }, { opacity: abrindo ? 1 : 0 }], { duration: 200, fill: 'both' })
        : null;
    }
    var dx = (r1.left + r1.width / 2) - (r2.left + r2.width / 2);
    var dy = (r1.top + r1.height / 2) - (r2.top + r2.height / 2);
    var esc = Math.max(r1.width / r2.width, r1.height / r2.height * 0.6);
    var perto = 'translate(' + dx + 'px,' + dy + 'px) scale(' + esc + ') rotate(' + graus(f) + 'deg)';
    var quadros = [{ transform: perto, opacity: 0.6 }, { transform: 'none', opacity: 1 }];
    if (!abrindo) quadros.reverse();
    return amp.papel.animate(quadros, {
      duration: abrindo ? 620 : 420,
      easing: abrindo ? 'cubic-bezier(.16,1,.3,1)' : 'cubic-bezier(.5,0,.75,0)',
      fill: 'both'
    });
  }

  function abreFoto(f) {
    if (!amp) amp = criaAmplia(), ligaAmplia();
    amp.fotos = Array.prototype.slice.call(f.closest('[data-fotos]').querySelectorAll('[data-foto]'));
    amp.origem = f;
    amp.d.classList.toggle('is-uma', amp.fotos.length < 2);
    mostra(amp.fotos.indexOf(f));
    document.documentElement.classList.add('v4-travado');
    amp.d.showModal();
    f.classList.add('is-ampliada');
    voo(f, true);
  }
  function fechaFoto() {
    if (!amp || !amp.d.open || amp.fechando) return;
    amp.fechando = true;
    var f = amp.fotos[amp.i];
    var r = f.getBoundingClientRect(), visivel = r.bottom > 0 && r.top < window.innerHeight;
    var a = visivel ? voo(f, false) : amp.papel.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'both' });
    amp.d.classList.add('is-saindo');
    var fim = function () {
      amp.d.close();
      amp.fotos.forEach(function (x) { x.classList.remove('is-ampliada'); });
      amp.d.classList.remove('is-saindo');
      amp.papel.getAnimations().forEach(function (x) { x.cancel(); });
      document.documentElement.classList.remove('v4-travado');
      amp.fechando = false;
      f.focus({ preventScroll: true });
    };
    if (a) a.onfinish = fim; else fim();
  }
  function passa(dir) {
    var n = amp.fotos.length;
    if (n < 2) return;
    var k = (amp.i + dir + n) % n;
    amp.papel.getAnimations().forEach(function (x) { x.cancel(); });
    mostra(k);
    if (!reduz) amp.papel.animate(
      [{ transform: 'translateX(' + (dir * 60) + 'px) rotate(' + (dir * 2) + 'deg)', opacity: 0 }, { transform: 'none', opacity: 1 }],
      { duration: 380, easing: 'cubic-bezier(.16,1,.3,1)' });
  }
  function ligaAmplia() {
    amp.d.addEventListener('cancel', function (e) { e.preventDefault(); fechaFoto(); });
    amp.d.addEventListener('click', function (e) {
      if (e.target === amp.d) return fechaFoto();
      if (e.target.closest('[data-amp-fechar]')) return fechaFoto();
      var ir = e.target.closest('[data-amp-ir]');
      if (ir) passa(parseInt(ir.getAttribute('data-amp-ir'), 10));
    });
    amp.d.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); passa(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); passa(-1); }
    });
    // deslizar para o lado troca a foto (no celular)
    var x0 = null, y0 = 0;
    amp.papel.addEventListener('pointerdown', function (e) { x0 = e.clientX; y0 = e.clientY; });
    amp.papel.addEventListener('pointercancel', function () { x0 = null; });
    amp.papel.addEventListener('pointerup', function (e) {
      if (x0 === null) return;
      var dx = e.clientX - x0, dy = e.clientY - y0;
      x0 = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) passa(dx < 0 ? 1 : -1);
    });
  }

  if (typeof HTMLDialogElement === 'function') {
    document.querySelectorAll('.v4 [data-foto]').forEach(function (f) {
      var nome = f.querySelector('.v4-foto__pe > span');
      f.setAttribute('aria-haspopup', 'dialog');
      f.setAttribute('aria-label', 'Ampliar a foto' + (nome ? ' ' + nome.textContent : ''));
      f.addEventListener('click', function () {
        if (amp && amp.d.open) return;
        abreFoto(f);
      });
    });
  }

  /* ---------- 4. medição do WhatsApp ---------- */
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('[data-wa]') : null;
    if (a && typeof window.gtag === 'function') {
      window.gtag('event', 'click_whatsapp', { origem: a.getAttribute('data-origem') || 'solucoes' });
    }
  });
})();
