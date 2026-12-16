/* =================================================================
   "Nós resolvemos isso." (home, #solutions)
   1) motor do palco: abas → vídeo → fotos, rolagem, entradas
   2) extras: título que reage ao mouse, tela cheia, foto ampliada,
      medição do WhatsApp
   Base: teste-solucoes/comum/palco.js + teste-solucoes/v4/v4.js
   ================================================================= */

/* =================================================================
   "Nós resolvemos isso." · motor comum às 3 versões
   O palco é: 3 opções (abas) → 1 vídeo → 3 fotos. As fotos são
   momentos do vídeo: acendem quando o vídeo passa por elas e, se
   clicadas, levam o vídeo até lá.
     [data-palco]              raiz
     [data-opcao]              cada aba (role=tab)
     [data-filme]              um por opção; data-dur, data-src (mp4 real)
       .quadro                 um por foto: faz o papel do vídeo sem mp4
     [data-fotos]              um grupo de 3 fotos por opção (role=tabpanel)
       [data-foto data-t="5"]  a foto e o segundo do vídeo que ela mostra
     [data-tempo] [data-pausa] [data-selo]   opcionais
   Também: [data-rolagem="a,b"] recebe --r (0→1) enquanto o topo do
   elemento vai de a·altura até b·altura da janela; [data-entra] ganha
   .entrou na primeira vez que aparece.
   ================================================================= */
(function () {
  'use strict';

  var reduz = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var lista = function (raiz, sel) { return Array.prototype.slice.call(raiz.querySelectorAll(sel)); };
  function mmss(s) {
    s = Math.max(0, Math.floor(s));
    return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  }
  function reinicia(img) { img.style.animation = 'none'; void img.offsetWidth; img.style.animation = ''; }

  /* ---------------- palco ---------------- */
  function Palco(el) {
    var self = this;
    this.el = el;
    this.abas = lista(el, '[data-opcao]');
    this.filmes = lista(el, '[data-filme]');
    this.grupos = lista(el, '[data-fotos]');
    this.tempo = el.querySelector('[data-tempo]');
    this.pausa = el.querySelector('[data-pausa]');
    this.selo = el.querySelector('[data-selo]');
    this.i = 0; this.t = 0; this.agora = -1;
    this.visivel = false;
    this.perto = false; // só cria o <video> quando a frente chega perto da tela
    this.parado = reduz;

    this.abas.forEach(function (aba, n) {
      aba.addEventListener('click', function () { self.escolhe(n); self.toca(); });
      aba.addEventListener('keydown', function (e) {
        var k = self.abas.length, alvo = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') alvo = (n + 1) % k;
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') alvo = (n - 1 + k) % k;
        if (e.key === 'Home') alvo = 0;
        if (e.key === 'End') alvo = k - 1;
        if (alvo === null) return;
        e.preventDefault();
        self.escolhe(alvo); self.toca();
        self.abas[alvo].focus();
      });
    });
    this.grupos.forEach(function (g) {
      lista(g, '[data-foto]').forEach(function (f) {
        f.addEventListener('click', function () { self.vaiPara(parseFloat(f.dataset.t) || 0); self.toca(); });
      });
    });
    if (this.pausa) this.pausa.addEventListener('click', function () { self.parado ? self.toca() : self.para(); });

    this.escolhe(0);
    this.marcaPausa();
  }
  var P = Palco.prototype;

  P.filme = function () { return this.filmes[this.i]; };
  P.video = function () {
    var f = this.filme(), self = this;
    if (!f || !f.dataset.src || !this.perto) return null;
    var v = f.querySelector('video');
    if (!v) {
      v = document.createElement('video');
      v.muted = true; v.playsInline = true; v.preload = 'auto';
      var capa = f.querySelector('.quadro img');
      if (capa) v.poster = capa.currentSrc || capa.src;
      v.setAttribute('aria-hidden', 'true');
      v.src = f.dataset.src;
      v.addEventListener('ended', function () { self.proximo(); });
      f.appendChild(v);
    }
    return v;
  };
  P.dur = function () {
    var v = this.video();
    if (v && v.duration && isFinite(v.duration)) return v.duration;
    return parseFloat(this.filme().dataset.dur) || 15;
  };

  P.escolhe = function (n) {
    var antes = this.video(), el = this.el;
    // um "tranco" curto no palco quando a pessoa troca de vídeo (não na primeira vez)
    if (this.trocou !== undefined && !reduz) {
      el.classList.remove('is-trocando'); void el.offsetWidth; el.classList.add('is-trocando');
      clearTimeout(this.trocou);
      this.trocou = setTimeout(function () { el.classList.remove('is-trocando'); }, 760);
    } else this.trocou = 0;
    if (antes) antes.pause();
    this.i = n; this.t = 0; this.agora = -1;

    this.abas.forEach(function (a, k) {
      a.setAttribute('aria-selected', k === n ? 'true' : 'false');
      a.tabIndex = k === n ? 0 : -1;
      a.classList.toggle('is-ativo', k === n);
      a.style.setProperty('--p', 0);
    });
    this.filmes.forEach(function (f, k) { f.classList.toggle('is-ativo', k === n); });
    this.grupos.forEach(function (g, k) {
      g.classList.toggle('is-ativo', k === n);
      g.hidden = false;
      g.setAttribute('aria-hidden', k === n ? 'false' : 'true');
      lista(g, '[data-foto]').forEach(function (f) {
        f.style.setProperty('--p', 0);
        f.tabIndex = k === n ? 0 : -1;
      });
    });
    if (this.selo) this.selo.textContent = this.filme().dataset.tipo || '';
    var aba = this.abas[n], wa = this.el.querySelector('[data-wa-alvo]');
    if (wa && aba.dataset.waMsg) {
      wa.href = 'https://wa.me/5544920011084?text=' + encodeURIComponent(aba.dataset.waMsg);
      var balao = wa.querySelector('[data-wa-balao]'), rot = wa.querySelector('[data-wa-rotulo]');
      if (balao) balao.textContent = aba.dataset.waMsg;
      if (rot) rot.textContent = '(' + aba.dataset.waNome + ')';
    }
    this.el.style.setProperty('--opcao', n);

    var v = this.video();
    if (v) v.currentTime = 0;
    lista(this.filme(), '.quadro img').forEach(reinicia);
    this.desenha();
    this.aplica();
  };
  P.proximo = function () { this.escolhe((this.i + 1) % this.abas.length); };
  P.vaiPara = function (t) {
    this.t = t;
    var v = this.video();
    if (v) v.currentTime = t;
    this.desenha();
  };
  P.toca = function () { this.parado = false; this.marcaPausa(); this.aplica(); };
  P.para = function () { this.parado = true; this.marcaPausa(); this.aplica(); };
  P.tocando = function () { return this.visivel && !this.parado && !document.hidden; };
  P.aplica = function () {
    var v = this.video();
    if (!v) return;
    if (this.tocando()) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
    else v.pause();
  };
  P.marcaPausa = function () {
    var parado = this.parado;
    this.el.classList.toggle('is-pausado', parado);
    lista(this.el, '.quadro img').forEach(function (img) { img.style.animationPlayState = parado ? 'paused' : ''; });
    if (!this.pausa) return;
    this.pausa.setAttribute('aria-pressed', parado ? 'true' : 'false');
    this.pausa.setAttribute('aria-label', parado ? 'Tocar demonstração' : 'Pausar demonstração');
    var rot = this.pausa.querySelector('[data-pausa-texto]');
    if (rot) rot.textContent = parado ? 'Tocar' : 'Pausar';
  };
  P.passo = function (dt) {
    if (!this.tocando()) return;
    var v = this.video();
    if (v) this.t = v.currentTime;
    else {
      this.t += dt;
      if (this.t >= this.dur()) { this.proximo(); return; }
    }
    this.desenha();
  };
  P.desenha = function () {
    var dur = this.dur(), t = Math.min(this.t, dur);
    this.abas[this.i].style.setProperty('--p', (t / dur).toFixed(4));

    var fotos = lista(this.grupos[this.i], '[data-foto]');
    var ini = fotos.map(function (f) { return parseFloat(f.dataset.t) || 0; });
    var agora = 0;
    ini.forEach(function (s, k) { if (t >= s) agora = k; });
    fotos.forEach(function (f, k) {
      var fim = k + 1 < ini.length ? ini[k + 1] : dur;
      var p = t <= ini[k] ? 0 : t >= fim ? 1 : (t - ini[k]) / (fim - ini[k]);
      f.style.setProperty('--p', p.toFixed(4));
      f.classList.toggle('is-agora', k === agora);
    });

    if (agora !== this.agora) {
      this.agora = agora;
      var quadros = lista(this.filme(), '.quadro');
      quadros.forEach(function (q, k) {
        var liga = k === Math.min(agora, quadros.length - 1);
        if (liga && !q.classList.contains('is-ativo')) { var img = q.querySelector('img'); if (img) reinicia(img); }
        q.classList.toggle('is-ativo', liga);
      });
      // depois de trocar o quadro: quem ouve já encontra a imagem certa na tela
      if (this.tocando()) this.el.dispatchEvent(new CustomEvent('palco:momento', { detail: { foto: fotos[agora] } }));
    }
    if (this.tempo) this.tempo.textContent = mmss(t) + ' / ' + mmss(dur);
  };

  var palcos = lista(document, '[data-palco]').map(function (el) { return new Palco(el); });

  if ('IntersectionObserver' in window) {
    var obsPalco = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        palcos.forEach(function (p) {
          if (p.el !== e.target) return;
          p.visivel = e.isIntersecting;
          p.aplica();
        });
      });
    }, { threshold: 0.3 });
    palcos.forEach(function (p) { obsPalco.observe(p.el); });

    var obsPerto = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        palcos.forEach(function (p) {
          if (p.el !== e.target || p.perto) return;
          p.perto = true;
          // as imagens dos quadros também só baixam agora
          lista(p.el, 'img[loading="lazy"]').forEach(function (img) { img.loading = 'eager'; });
          // e já decodificadas, para a troca de vídeo não travar no primeiro quadro
          lista(p.el, '.filme img').forEach(function (img) { if (img.decode) img.decode().catch(function () {}); });
          p.aplica();
        });
        obsPerto.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px 900px 0px' });
    palcos.forEach(function (p) { obsPerto.observe(p.el); });

    var obsEntra = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('entrou');
        obsEntra.unobserve(e.target);
      });
    }, { threshold: 0.18 });
    lista(document, '[data-entra]').forEach(function (el) { obsEntra.observe(el); });
  } else {
    palcos.forEach(function (p) { p.visivel = true; p.perto = true; });
    lista(document, '[data-entra]').forEach(function (el) { el.classList.add('entrou'); });
  }
  document.addEventListener('visibilitychange', function () { palcos.forEach(function (p) { p.aplica(); }); });

  var antes = performance.now();
  (function relogio(agora) {
    var dt = Math.min((agora - antes) / 1000, 0.1);
    antes = agora;
    palcos.forEach(function (p) { p.passo(dt); });
    requestAnimationFrame(relogio);
  })(antes);

  /* ---------------- inclinação com o mouse: [data-inclina] ganha --ix/--iy (-0.5→0.5) ---------------- */
  if (!reduz && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    lista(document, '[data-inclina]').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        el.style.setProperty('--ix', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
        el.style.setProperty('--iy', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
      });
      el.addEventListener('pointerleave', function () { el.style.setProperty('--ix', 0); el.style.setProperty('--iy', 0); });
    });
  }

  /* ---------------- rolagem ---------------- */
  var rolaveis = lista(document, '[data-rolagem]').map(function (el) {
    var v = (el.dataset.rolagem || '1,0.4').split(',').map(parseFloat);
    return { el: el, a: v[0], b: v[1] };
  });
  var pedido = false;
  function mede() {
    pedido = false;
    var h = window.innerHeight;
    rolaveis.forEach(function (o) {
      var r = reduz ? 1 : (h * o.a - o.el.getBoundingClientRect().top) / (h * (o.a - o.b));
      o.el.style.setProperty('--r', Math.max(0, Math.min(1, r)).toFixed(4));
    });
  }
  function pede() { if (!pedido) { pedido = true; requestAnimationFrame(mede); } }
  if (rolaveis.length) {
    window.addEventListener('scroll', pede, { passive: true });
    window.addEventListener('resize', pede);
    mede();
  }
})();

/* =================================================================
   Versão 4 · extras
   2. O título gigante reage ao mouse (a tinta e a sombra se separam).
   3. Tela cheia: o cartaz vai para um <dialog> e volta ao fechar.
   4. Cliques no WhatsApp (da home toda) contam no Google Analytics (click_whatsapp).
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
    (secao || document.body).appendChild(d);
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
    var ant = amp.d.querySelector('.v4-amplia__seta--ant'), prox = amp.d.querySelector('.v4-amplia__seta--prox');
    ant.setAttribute('aria-label', k === 0 ? 'Fechar a foto' : 'Foto anterior');
    prox.setAttribute('aria-label', k === amp.fotos.length - 1 ? 'Fechar a foto' : 'Próxima foto');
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
    // nas pontas não dá a volta: voltar na primeira ou avançar na última fecha
    var k = amp.i + dir;
    if (k < 0 || k >= amp.fotos.length) { fechaFoto(); return; }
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

  /* ---------- 6. "Quero algo assim": a mensagem é enviada antes de abrir ----------
     Três tempos, um de cada vez (~1,1 s):
       1. o balão firma no lugar com a mensagem (0 → 0,35 s)
       2. ✓ cinza de entregue vira ✓✓ azul de lida, e o balão fica verde (0,35 → 0,6 s)
       3. a mensagem sobe num arco e sai; o ícone do WhatsApp toma o lugar do ponto (0,6 → 1,1 s)
     Se a mensagem ainda não estava à vista (toque no celular ou clique antes do
     "digitando…" terminar), o balão mostra "digitando…" por 0,3 s antes. */
  var ICONE_WA = '<svg viewBox="0 0 24 24"><path d="M6.2 17.7 4.5 21l3.4-1.7A8.5 8.5 0 1 0 4.5 12a8.4 8.4 0 0 0 1.7 5.1Z" fill="currentColor"/><path d="M9 9.6c0-.6.5-1.1 1-1.1.4 0 .6.1.8.5.2.5.6 1.5.6 1.6.1.2.1.4 0 .6-.1.2-.2.3-.4.5-.2.2-.4.4-.2.7.2.4 1 1.5 2.1 2.1.6.3.9.3 1.2.1.2-.1.4-.5.7-.7.2-.2.4-.2.6-.1l1.6.8c.2.1.4.2.4.5 0 .8-.4 1.5-1.2 1.8-.8.3-1.7.4-3.7-.6-2.1-1.1-3.4-3-3.5-3.2" fill="#25D366"/></svg>';
  var ESTADOS = ['is-digitando', 'is-enviando', 'is-entregue', 'is-enviada', 'is-saindo', 'is-chegou'];

  document.querySelectorAll('.v4 .v4-whats').forEach(function (bt) {
    var desde = 0; // quando o mouse entrou (no computador o balão mostra a mensagem após ~1 s)
    bt.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') desde = performance.now(); });
    bt.addEventListener('pointerleave', function () { desde = 0; });

    bt.addEventListener('click', function (e) {
      if (reduz || e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return;
      e.preventDefault();
      if (bt.classList.contains('is-enviando') || bt.classList.contains('is-digitando')) return;

      var href = bt.href, balao = bt.querySelector('.bt-whats__balao');
      var rotulo = bt.lastElementChild, antes = rotulo.innerHTML;
      var pt = bt.querySelector('.bt-whats__ponto');
      var ic = bt.querySelector('.v4-whats__ic');
      if (!ic) {
        ic = document.createElement('span');
        ic.className = 'v4-whats__ic';
        ic.setAttribute('aria-hidden', 'true');
        ic.innerHTML = ICONE_WA;
        pt.after(ic);
      }
      var rbt = bt.getBoundingClientRect(), rpt = pt.getBoundingClientRect();
      ic.style.left = (rpt.left + rpt.width / 2 - rbt.left - bt.clientLeft - 11) + 'px';

      var jaVisivel = desde && performance.now() - desde > 1100;
      var T = jaVisivel ? 0 : 300;
      var em = function (ms, fn) { setTimeout(fn, ms); };
      if (!jaVisivel) bt.classList.add('is-digitando');

      // 1. firma no lugar
      em(T, function () {
        bt.classList.remove('is-digitando');
        bt.classList.add('is-enviando');
        rotulo.textContent = 'Enviando…';
        if (balao.animate) balao.animate(
          [{ transform: 'translateY(6px) scale(0.96)' }, { transform: 'none' }],
          { duration: 320, easing: 'cubic-bezier(.34,1.56,.64,1)' });
      });
      // 2. entregue → lida
      em(T + 350, function () { bt.classList.add('is-entregue'); });
      em(T + 480, function () { bt.classList.add('is-enviada'); });
      // 3. sobe e sai; o ícone assume o botão
      em(T + 600, function () {
        bt.classList.add('is-saindo');
        if (balao.animate) balao.animate([
          { transform: 'none', opacity: 1, offset: 0 },
          { transform: 'translate(2px, 4px) scale(0.98)', opacity: 1, offset: 0.15 },
          { transform: 'translate(12px, -28px) rotate(-2deg)', opacity: 1, offset: 0.6 },
          { transform: 'translate(24px, -66px) rotate(-4deg) scale(0.94)', opacity: 0, offset: 1 }
        ], { duration: 500, easing: 'cubic-bezier(.45,0,.2,1)', fill: 'forwards' });
      });
      em(T + 1100, function () {
        bt.classList.add('is-chegou');
        rotulo.textContent = 'Abrindo o WhatsApp';
        var w = window.open(href, '_blank');
        if (w) w.opener = null;      // mesma proteção do rel="noopener"
        else location.href = href;   // navegador barrou a aba: abre aqui mesmo
      });
      em(T + 2700, function () {
        ESTADOS.forEach(function (c) { bt.classList.remove(c); });
        rotulo.innerHTML = antes;
        balao.getAnimations().forEach(function (x) { x.cancel(); });
      });
    });
  });

  /* ---------- 4. medição do WhatsApp (todos os links [data-wa] da home) ---------- */
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('[data-wa]') : null;
    if (a && typeof window.gtag === 'function') {
      window.gtag('event', 'click_whatsapp', { pagina: '/', origem: a.getAttribute('data-origem') || 'home' });
    }
  });
})();
