/* =================================================================
   /servicos: movimento e interações (índice, categorias e serviços)
   O conteúdo já vem todo no HTML; este arquivo só dá vida a ele.
   Sem JavaScript ou com "menos movimento" pedido, tudo fica no lugar.
   ================================================================= */
(function () {
  'use strict';

  var doc = document.documentElement;
  var parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var comMouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  /* -----------------------------------------------------------------
     1. ENTRADAS: títulos sobem linha a linha, blocos sobem, mídias
        abrem com máscara. Cada grupo que entra junto ganha um atraso
        em escada (70 ms).
     ----------------------------------------------------------------- */
  function entradas() {
    $('[data-lines]').forEach(function (t) {
      $('.line > span', t).forEach(function (s, i) { s.parentNode.style.setProperty('--li', i); });
    });
    var alvos = $('[data-rise], [data-lines], [data-mask], .etapa');
    if (!doc.classList.contains('motion')) {
      alvos.forEach(function (a) { a.classList.add('is-in'); });
      return;
    }
    var fila = [];
    var agendado = false;
    /* a máscara recorta o próprio elemento (o observador não o veria
       entrar), então quem é observado é o pai dele */
    var vigia = new Map();
    var conjunto = new Set(alvos);
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        if (conjunto.has(e.target) && !e.target.hasAttribute('data-mask')) fila.push(e.target);
        (vigia.get(e.target) || []).forEach(function (el) { fila.push(el); });
      });
      if (fila.length && !agendado) {
        agendado = true;
        requestAnimationFrame(function () {
          fila.sort(function (a, b) {
            var ra = a.getBoundingClientRect(); var rb = b.getBoundingClientRect();
            return (ra.top - rb.top) || (ra.left - rb.left);
          });
          fila.forEach(function (el, i) {
            el.style.setProperty('--d', Math.min(i, 8) * 70 + 'ms');
            el.classList.add('is-in');
          });
          fila = [];
          agendado = false;
        });
      }
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    alvos.forEach(function (a) {
      var alvo = a.hasAttribute('data-mask') ? a.parentElement : a;
      if (alvo !== a) {
        if (!vigia.has(alvo)) vigia.set(alvo, []);
        vigia.get(alvo).push(a);
      }
      io.observe(alvo);
    });
    doc.classList.add('motion-ready');
  }

  /* -----------------------------------------------------------------
     2. PLACA DE PREÇOS (índice): um serviço por vez, como placa de
        rodoviária. Pausa com o mouse ou o foco; setas para navegar.
     ----------------------------------------------------------------- */
  function placa() {
    var raiz = document.querySelector('[data-placa]');
    if (!raiz) return;
    var itens = $('.placa__item', raiz);
    var barras = $('.placa__barras i', raiz);
    var num = raiz.querySelector('[data-placa-n]');
    var pedir = raiz.querySelector('[data-placa-wa]');
    var atual = 0;
    var timer = null;
    var pausado = false;

    /* com as barrinhas (celular), quem manda no tempo é a animação da
       barra: ao terminar, passa para o próximo; pausar a barra pausa tudo */
    function marcar() {
      barras.forEach(function (b, i) {
        b.classList.remove('is-on');
        b.classList.toggle('is-feito', i < atual);
      });
      if (barras[atual]) { void barras[atual].offsetWidth; barras[atual].classList.add('is-on'); }
      if (pedir && itens[atual].dataset.waHref) pedir.href = itens[atual].dataset.waHref;
    }
    function mostrar(n) {
      n = (n + itens.length) % itens.length;
      if (n === atual) return;
      var velho = itens[atual];
      velho.classList.remove('is-on');
      velho.classList.add('is-saindo');
      setTimeout(function () { velho.classList.remove('is-saindo'); }, 720);
      atual = n;
      itens[atual].classList.add('is-on');
      itens.forEach(function (it, i) { it.querySelector('a').tabIndex = i === atual ? 0 : -1; });
      if (num) num.textContent = String(atual + 1).padStart(2, '0');
      marcar();
    }
    itens[0].classList.add('is-on');
    itens.forEach(function (it, i) { it.querySelector('a').tabIndex = i === 0 ? 0 : -1; });
    marcar();

    function rodar() {
      clearInterval(timer);
      raiz.classList.toggle('is-pausado', pausado);
      if (parado || pausado || barras.length) return;
      timer = setInterval(function () { mostrar(atual + 1); }, 2800);
    }
    barras.forEach(function (b, i) {
      b.addEventListener('animationend', function () { if (i === atual && !parado) mostrar(atual + 1); });
    });
    raiz.querySelector('[data-placa-prox]').addEventListener('click', function () { mostrar(atual + 1); rodar(); });
    raiz.querySelector('[data-placa-ant]').addEventListener('click', function () { mostrar(atual - 1); rodar(); });
    raiz.addEventListener('mouseenter', function () { pausado = true; rodar(); });
    raiz.addEventListener('mouseleave', function () { pausado = false; rodar(); });
    raiz.addEventListener('focusin', function () { pausado = true; rodar(); });
    raiz.addEventListener('focusout', function () { pausado = false; rodar(); });
    document.addEventListener('visibilitychange', function () { if (document.hidden) clearInterval(timer); else rodar(); });
    rodar();

    /* o aparelho acompanha o mouse de leve */
    var fone = document.querySelector('[data-fone]');
    if (fone && comMouse && !parado) {
      var palco = fone.closest('section');
      palco.addEventListener('mousemove', function (e) {
        var x = e.clientX / innerWidth - 0.5; var y = e.clientY / innerHeight - 0.5;
        fone.style.setProperty('--ry', (-12 + x * 14).toFixed(2) + 'deg');
        fone.style.setProperty('--rx', (4 - y * 8).toFixed(2) + 'deg');
        fone.style.setProperty('--gx', x.toFixed(3));
      });
      palco.addEventListener('mouseleave', function () { fone.style.removeProperty('--ry'); fone.style.removeProperty('--rx'); fone.style.removeProperty('--gx'); });
    }
  }

  /* -----------------------------------------------------------------
     2a. CARTAZ (índice): a abertura entra montada como um pôster —
         a palavra sobe, o celular chega de baixo, as etiquetas pousam
     ----------------------------------------------------------------- */
  function cartaz() {
    var c = document.querySelector('[data-cartaz]');
    if (!c) return;
    /* começa quando as fontes do cartaz chegam (ou em 1,2 s, o que vier
       antes), para as letras não trocarem de desenho no meio */
    var foi = false;
    function vai() {
      if (foi) return; foi = true;
      requestAnimationFrame(function () { requestAnimationFrame(function () { c.classList.add('is-pronto'); }); });
    }
    if (document.fonts && document.fonts.load) {
      Promise.all([document.fonts.load('40px Anton'), document.fonts.load('40px "Pinyon Script"')]).then(vai, vai);
    }
    setTimeout(vai, 1200);
    if (parado || !comMouse) return;
    var voos = $('.voo', c);
    c.addEventListener('mousemove', function (e) {
      var x = e.clientX / innerWidth - 0.5; var y = e.clientY / innerHeight - 0.5;
      voos.forEach(function (v) {
        var f = (+v.dataset.voo) * 10;
        v.style.setProperty('--mx', (x * f).toFixed(1) + 'px');
        v.style.setProperty('--my', (y * f).toFixed(1) + 'px');
      });
    });
  }

  /* -----------------------------------------------------------------
     2b. PEDIDO (índice): a opção escolhida entra na frase
     ----------------------------------------------------------------- */
  function pedido() {
    var f = document.querySelector('[data-pedido]');
    if (!f) return;
    var alvo = f.querySelector('[data-pedido-alvo]');
    f.addEventListener('change', function (e) {
      if (e.target.dataset.rotulo) alvo.textContent = e.target.dataset.rotulo;
    });
  }

  /* desktop com movimento: onde as seções grandes ganham rolagem própria */
  var grande = matchMedia('(min-width: 1024px) and (min-height: 640px)');
  function quadros(fn) {
    var pedido = false;
    function tick() { pedido = false; fn(); }
    function pede() { if (!pedido) { pedido = true; requestAnimationFrame(tick); } }
    addEventListener('scroll', pede, { passive: true });
    addEventListener('resize', pede);
    fn();
  }
  function progresso(sec) {
    var r = sec.getBoundingClientRect();
    var total = r.height - innerHeight;
    return total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 0;
  }
  function hex(c) { c = c.replace('#', ''); return [0, 2, 4].map(function (i) { return parseInt(c.substr(i, 2), 16); }); }
  function mistura(a, b, t) {
    return 'rgb(' + a.map(function (v, i) { return Math.round(v + (b[i] - v) * t); }).join(',') + ')';
  }

  /* -----------------------------------------------------------------
     2c. VITRINE (índice): os produtos descem na diagonal e o fundo
         troca de cor conforme o produto que está na tela
     ----------------------------------------------------------------- */
  function vitrine() {
    var sec = document.querySelector('[data-vitrine]');
    if (!sec || parado || !grande.matches || !window.CSS || !CSS.supports('position', 'sticky')) return;
    var trilho = sec.querySelector('[data-vitrine-trilho]');
    var vits = $('.vit', sec);
    var cores = vits.map(function (v) { return hex(v.dataset.cor); });
    var claros = vits.map(function (v) { return v.dataset.claro === '1'; });
    var conta = sec.querySelector('[data-vitrine-n]');
    var barra = sec.querySelector('[data-vitrine-barra]');
    var n = vits.length;
    sec.classList.add('vitrine--viva');
    var ultimo = -1;
    quadros(function () {
      var p = progresso(sec);
      /* fica um pouco parado em cada produto: a curva achata perto dos inteiros */
      var bruto = p * (n - 1);
      var base = Math.floor(bruto); var frac = bruto - base;
      var suave = frac < 0.25 ? 0 : frac > 0.75 ? 1 : (frac - 0.25) / 0.5;
      suave = suave * suave * (3 - 2 * suave);
      var pos = Math.min(n - 1, base + suave);
      trilho.style.setProperty('--pos', pos.toFixed(4));
      vits.forEach(function (v, i) { v.style.setProperty('--d', Math.min(1, Math.abs(pos - i)).toFixed(3)); });
      var a = Math.min(n - 1, Math.floor(pos)); var b = Math.min(n - 1, a + 1);
      sec.style.backgroundColor = mistura(cores[a], cores[b], pos - a);
      var perto = Math.round(pos);
      if (perto !== ultimo) {
        sec.style.setProperty('--tinta', claros[perto] ? '#03060B' : '#F5F7FA');
        if (conta) conta.textContent = String(perto + 1).padStart(2, '0');
        ultimo = perto;
      }
      if (barra) barra.parentNode.style.setProperty('--p', (pos / (n - 1)).toFixed(4));
    });
  }

  /* -----------------------------------------------------------------
     2d. PACOTES (índice): a fila anda de lado enquanto se rola para baixo.
         Sem o modo vivo, a lista rola com o dedo e a barra acompanha.
     ----------------------------------------------------------------- */
  function ofertas() {
    var sec = document.querySelector('[data-ofertas]');
    if (!sec) return;
    var fila = sec.querySelector('[data-ofertas-trilho]');
    var lista = sec.querySelector('.ofertas__lista');
    var barra = sec.querySelector('[data-ofertas-barra]');
    function pinta(p) { if (barra) barra.parentNode.style.setProperty('--p', Math.max(0.12, p).toFixed(4)); }
    if (parado || !grande.matches) {
      lista.addEventListener('scroll', function () {
        var max = lista.scrollWidth - lista.clientWidth;
        pinta(max > 0 ? lista.scrollLeft / max : 1);
      }, { passive: true });
      pinta(0);
      return;
    }
    sec.classList.add('ofertas--viva');
    var distancia = 0;
    var pista = sec.querySelector('[data-ofertas-pista]');
    var palco = sec.querySelector('.ofertas__palco');
    var pe = sec.querySelector('.ofertas__pe');
    /* em tela baixa, os cartões encolhem por inteiro para caber
       entre o título e a barra (nada é cortado) */
    function medir() {
      fila.style.setProperty('--k', 1);
      fila.style.marginBottom = '0px';
      var estilo = getComputedStyle(palco);
      var livre = palco.clientHeight - parseFloat(estilo.paddingTop) - parseFloat(estilo.paddingBottom);
      var alto = fila.offsetHeight;
      var k = Math.max(0.6, Math.min(1, livre / alto));
      fila.style.setProperty('--k', k.toFixed(3));
      fila.style.marginBottom = (-(1 - k) * alto).toFixed(1) + 'px';
      distancia = Math.max(0, fila.scrollWidth * k - innerWidth);
      pista.style.height = (innerHeight + distancia) + 'px';
    }
    medir();
    addEventListener('resize', medir);
    addEventListener('load', medir);
    quadros(function () {
      var p = progresso(pista);
      fila.style.setProperty('--x', (-p * distancia).toFixed(1) + 'px');
      pinta(p);
    });
  }

  /* -----------------------------------------------------------------
     2e. FINAL (índice): o título enche com a rolagem e a conversa
         começa quando o celular aparece
     ----------------------------------------------------------------- */
  function conversa() {
    var sec = document.querySelector('[data-conversa]');
    if (!sec || parado || !('IntersectionObserver' in window)) return;
    sec.classList.add('conversa--viva');
    var fone = sec.querySelector('.fone--chat');
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { sec.classList.add('is-falando'); io.disconnect(); } });
    }, { threshold: 0.45 });
    io.observe(fone);
    var linhas = $('.conversa__linha', sec);
    quadros(function () {
      var r = sec.getBoundingClientRect();
      /* de quando o topo entra até o meio da tela */
      var p = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight * 0.75)));
      linhas.forEach(function (l, i) {
        var f = Math.min(1, Math.max(0, p * linhas.length - i * 0.6));
        l.style.setProperty('--f', f.toFixed(3));
      });
    });
  }

  /* -----------------------------------------------------------------
     3. VISOR (categoria): no computador, passar o mouse ou o foco numa
        linha revela a mídia dela no visor ao lado. No celular, a linha
        que cruza o meio da tela abre a própria mídia.
     ----------------------------------------------------------------- */
  function visor() {
    var lista = document.querySelector('[data-linhas]');
    if (!lista) return;
    var linhas = $('.linha', lista);
    var vis = document.querySelector('[data-visor]');
    var legenda = document.querySelector('[data-visor-legenda]');
    var itens = vis ? $('.visor__item', vis) : [];
    var atual = null;

    function ativar(id, nome) {
      if (!vis || id === atual) return;
      itens.forEach(function (it) {
        if (it.dataset.id === atual) { it.classList.remove('is-on'); it.classList.add('is-saindo'); }
        else it.classList.remove('is-saindo');
      });
      var novo = itens.filter(function (it) { return it.dataset.id === id; })[0];
      if (novo) novo.classList.add('is-on');
      linhas.forEach(function (l) { l.classList.toggle('is-on', l.dataset.id === id); });
      if (legenda) legenda.textContent = nome;
      atual = id;
    }

    if (comMouse && vis) {
      linhas.forEach(function (l) {
        var nome = l.querySelector('.linha__nome').textContent;
        l.addEventListener('mouseenter', function () { ativar(l.dataset.id, nome); });
        l.addEventListener('focusin', function () { ativar(l.dataset.id, nome); });
      });
      ativar(linhas[0].dataset.id, linhas[0].querySelector('.linha__nome').textContent);
      /* sem hover, o visor acompanha a rolagem */
      var ioV = new IntersectionObserver(function (entries) {
        if (lista.matches(':hover')) return;
        entries.forEach(function (e) {
          if (e.isIntersecting) ativar(e.target.dataset.id, e.target.querySelector('.linha__nome').textContent);
        });
      }, { rootMargin: '-48% 0px -48% 0px' });
      linhas.forEach(function (l) { ioV.observe(l); });
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { if (e.isIntersecting) e.target.classList.add('is-on'); });
      }, { rootMargin: '-35% 0px -35% 0px' });
      linhas.forEach(function (l) { io.observe(l); });
    }
  }

  /* -----------------------------------------------------------------
     4. VÍDEOS: o arquivo só é pedido quando o player aparece na tela.
        Enquanto não houver arquivo, o desenho em movimento fica.
     ----------------------------------------------------------------- */
  function videos() {
    var vs = $('[data-video] video[data-src]');
    if (!vs.length) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) {
          if (!v.src) v.src = v.dataset.src;
          if (!parado) {
            var p = v.play();
            if (p && p.catch) p.catch(function () {});
          }
        } else if (!v.paused) v.pause();
      });
    }, { threshold: 0.25 });
    vs.forEach(function (v) {
      v.addEventListener('playing', function () { v.parentNode.classList.add('is-playing'); });
      io.observe(v);
    });
  }

  /* -----------------------------------------------------------------
     5. DEMONSTRAÇÃO DO SITE 3D: os passos acendem conforme a rolagem
        atravessa a seção (a cena em si fica em cena-3d.js).
     ----------------------------------------------------------------- */
  /* etapas em cartaz: o cartaz que está sendo coberto encolhe e escurece;
     o que chega acende os itens e a tela */
  function pilha() {
    var ol = document.querySelector('[data-pilha]');
    if (!ol) return;
    var vagas = $('.pilha__vaga', ol);
    var cartoes = vagas.map(function (v) { return v.querySelector('.pilha__cartao'); });
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-on'); io.unobserve(e.target); } });
      }, { threshold: 0.45 });
      cartoes.forEach(function (c) { io.observe(c); });
    } else { cartoes.forEach(function (c) { c.classList.add('is-on'); }); }
    if (parado || !matchMedia('(min-width: 901px)').matches) return;
    quadros(function () {
      for (var i = 0; i < vagas.length - 1; i++) {
        var alvo = parseFloat(getComputedStyle(vagas[i + 1]).top) || 0;
        var t = vagas[i + 1].getBoundingClientRect().top;
        var c = 1 - (t - alvo) / Math.max(1, innerHeight - alvo);
        cartoes[i].style.setProperty('--cobre', Math.max(0, Math.min(1, c)).toFixed(3));
      }
    });
  }

  function passosDemo() {
    var sec = document.querySelector('[data-demo="cena"]');
    if (!sec) return;
    var passos = $('.demo-passo', sec);
    var forma = sec.querySelector('[data-cena-forma]');
    var nomes = ['terreno', 'anel', 'cidade'];
    var ultimo = -1;
    function medir() {
      var r = sec.getBoundingClientRect();
      var total = r.height - window.innerHeight;
      var p = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 0;
      sec.style.setProperty('--p', p.toFixed(4));
      sec.dataset.progresso = p.toFixed(4);
      var n = Math.min(2, Math.floor(p * 3));
      if (n !== ultimo) {
        passos.forEach(function (ps, i) { ps.classList.toggle('is-on', i === n); });
        if (forma) forma.textContent = nomes[n];
        ultimo = n;
      }
    }
    window.addEventListener('scroll', medir, { passive: true });
    window.addEventListener('resize', medir);
    medir();
  }

  /* -----------------------------------------------------------------
     6. GSAP: o título da abertura recua devagar com a rolagem
     ----------------------------------------------------------------- */
  function rolagem() {
    if (parado || !window.gsap || !window.ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);
    $('.ix-hero__titulo, .cat-hero__titulo').forEach(function (t) {
      gsap.to(t, {
        yPercent: -14,
        opacity: 0.35,
        ease: 'none',
        scrollTrigger: { trigger: t.closest('section'), start: 'top top', end: 'bottom top', scrub: true }
      });
    });
    var grande = document.querySelector('.cartaz__grande');
    if (grande) {
      var sc = { trigger: '[data-cartaz]', start: 'top top', end: 'bottom top', scrub: true };
      gsap.to(grande, { yPercent: 18, scale: 0.94, ease: 'none', scrollTrigger: sc });
      /* por variável: o GSAP leria o translate da entrada como base */
      gsap.to('.cartaz .fone-palco', { '--py': '-90px', ease: 'none', scrollTrigger: sc });
      /* só o cartaz antigo tem a palavra de fundo */
      if (document.querySelector('.cartaz__fundo')) gsap.to('.cartaz__fundo', { xPercent: -8, ease: 'none', scrollTrigger: sc });
    }
    /* colagem: cada peça rola numa velocidade própria */
    $('[data-colagem] .peca').forEach(function (p) {
      var v = +p.dataset.vel || 0;
      gsap.fromTo(p, { yPercent: v }, {
        yPercent: -v,
        ease: 'none',
        scrollTrigger: { trigger: p.parentElement, start: 'top bottom', end: 'bottom top', scrub: true }
      });
    });
    $('.final__titulo').forEach(function (t) {
      gsap.fromTo(t, { xPercent: -4 }, {
        xPercent: 0,
        ease: 'none',
        scrollTrigger: { trigger: t, start: 'top bottom', end: 'bottom 40%', scrub: true }
      });
    });
    $('.dest__midia--larga img, .no-ar__img img').forEach(function (img) {
      gsap.fromTo(img, { scale: 1.12 }, {
        scale: 1,
        ease: 'none',
        scrollTrigger: { trigger: img, start: 'top bottom', end: 'bottom top', scrub: true }
      });
    });
  }

  /* -----------------------------------------------------------------
     7. RODAPÉ: o ano e as duas frases que sobem
     ----------------------------------------------------------------- */
  function rodape() {
    var ano = document.getElementById('copyright-year');
    if (ano) ano.textContent = new Date().getFullYear();
    var frases = $('#rodape [data-reveal]');
    if ('IntersectionObserver' in window && !parado) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
        });
      }, { threshold: 0.3, rootMargin: '0px 0px -10% 0px' });
      frases.forEach(function (f) { io.observe(f); });
    } else {
      frases.forEach(function (f) { f.classList.add('is-in'); });
    }
  }

  /* -----------------------------------------------------------------
     8. GOOGLE ANALYTICS: todo link de WhatsApp da seção
     ----------------------------------------------------------------- */
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('[data-wa]') : null;
    if (!a || typeof window.gtag !== 'function') return;
    window.gtag('event', 'click_whatsapp', {
      pagina: location.pathname,
      origem: a.getAttribute('data-origem') || 'servicos'
    });
  });

  /* -----------------------------------------------------------------
     9. FORJA (CTA final, só PC): o martelo arma, desce e bate no ouro;
        no impacto saem faíscas e o WhatsApp abre; a bigorna fica imóvel.
        Sem mouse ou com "menos movimento" pedido, o link abre direto.
     ----------------------------------------------------------------- */
  function forja() {
    var pc = matchMedia('(min-width: 1024px) and (hover: hover) and (pointer: fine)');
    $('[data-forja]').forEach(function (caixa) {
      var link = caixa.querySelector('a');
      var martelo = caixa.querySelector('.forja__martelo');
      var clarao = caixa.querySelector('.forja__clarao');
      if (!link || !martelo) return;
      var batendo = false;

      link.addEventListener('click', function (e) {
        if (!pc.matches || parado) return;
        e.preventDefault();
        if (batendo) return;
        batendo = true;
        var url = link.href;

        // arma (sobe), desce rápido, bate (0°), quica e volta a esperar erguido
        var golpe = martelo.animate([
          { transform: 'rotate(36deg)' },
          { transform: 'rotate(46deg)', offset: 0.42, easing: 'cubic-bezier(0.55, 0, 1, 0.5)' },
          { transform: 'rotate(0deg)', offset: 0.62, easing: 'cubic-bezier(0.2, 0.8, 0.3, 1)' },
          { transform: 'rotate(9deg)', offset: 0.72, easing: 'ease-in-out' },
          { transform: 'rotate(30deg)' }
        ], { duration: 720 });
        var impacto = 720 * 0.62;

        setTimeout(function () {
          faiscas(caixa);
          if (clarao) clarao.animate([
            { opacity: 1, transform: 'translate(-50%, -50%) scale(0.25)' },
            { opacity: 0, transform: 'translate(-50%, -50%) scale(1.25)' }
          ], { duration: 520, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
          // a bigorna não se mexe: é ferro maciço, só o martelo e as faíscas se movem
        }, impacto);

        // abre o WhatsApp logo depois da batida, ainda no tempo que o navegador dá ao clique
        setTimeout(function () {
          var w = window.open(url, '_blank', 'noopener');
          if (!w) location.href = url;
        }, impacto + 260);

        golpe.onfinish = function () { batendo = false; };
      });
    });

    // faíscas: tracinhos incandescentes que saem do ponto da batida em leque
    // para cima e para os lados e caem com a gravidade
    function faiscas(caixa) {
      var r = caixa.getBoundingClientRect();
      var ox = r.left + r.width * 0.3858, oy = r.top + r.height * 0.2815;
      var camada = document.createElement('div');
      camada.className = 'forja-faiscas';
      document.body.appendChild(camada);
      var maior = 0;
      for (var i = 0; i < 46; i++) {
        var f = document.createElement('i');
        f.className = 'forja-faisca';
        var comp = 6 + Math.random() * 16;
        f.style.height = comp + 'px';
        camada.appendChild(f);
        // ângulo: leque para cima (de -170° a -10°), mais denso nos lados
        var a = (-170 + Math.random() * 160) * Math.PI / 180;
        var v = 160 + Math.random() * 380;
        var vx = Math.cos(a) * v, vy = Math.sin(a) * v;
        var g = 900 + Math.random() * 400;
        var dur = 500 + Math.random() * 650;
        var quadros = [];
        for (var k = 0; k <= 8; k++) {
          var t = (k / 8) * dur / 1000;
          var x = ox + vx * t, y = oy + vy * t + 0.5 * g * t * t;
          var dx = vx, dy = vy + g * t;
          var giro = Math.atan2(dy, dx) * 180 / Math.PI - 90;
          quadros.push({
            transform: 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) rotate(' + giro.toFixed(1) + 'deg)',
            opacity: k < 6 ? 1 : 1 - (k - 5) / 3
          });
        }
        maior = Math.max(maior, dur);
        f.animate(quadros, { duration: dur, easing: 'linear', fill: 'both' });
      }
      setTimeout(function () { camada.remove(); }, maior + 80);
    }
  }

  function iniciar() {
    entradas();
    placa();
    cartaz();
    vitrine();
    forja();
    ofertas();
    conversa();
    visor();
    videos();
    passosDemo();
    pilha();
    rolagem();
    rodape();
  }

  /* espera a tela de carregamento sair para as entradas começarem à vista */
  if (doc.classList.contains('is-preloading')) {
    var foi = false;
    var vai = function () { if (!foi) { foi = true; iniciar(); } };
    window.addEventListener('preloader:done', vai, { once: true });
    setTimeout(vai, 2600);
  } else {
    iniciar();
  }
})();
