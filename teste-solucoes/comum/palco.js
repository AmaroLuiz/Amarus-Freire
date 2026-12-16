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
      this.trocou = setTimeout(function () { el.classList.remove('is-trocando'); }, 900);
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
