/* =================================================================
   /quem-somos: Amarus Freire
   1. A equipe: nomes, links diretos e o tamanho dos nomes
   2. A mensagem do WhatsApp que se monta pelo caminho (e a conversa do fim)
   3. A abertura: três fotos que se trocam sozinhas
   4. O mapa da região: uma cidade por vez
   5. Rodapé (frases e ano)
   6. Google Analytics: evento "click_whatsapp"
   7. Movimento (GSAP + ScrollTrigger, os mesmos da página inicial)
   ================================================================= */
(function () {
  'use strict';

  var root = document.documentElement;
  var WA = 'https://wa.me/5544920011084';
  var MENSAGEM_PADRAO = 'Olá! Vi a página Quem somos da Amarus Freire e quero conversar sobre um projeto para a minha empresa.';
  var parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var comMouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (s, ctx) { return [].slice.call((ctx || document).querySelectorAll(s)); };

  /* -----------------------------------------------------------------
     1. A EQUIPE
     Os nomes usados na mensagem vêm de cada pessoa (data-nome e
     data-para). Trocar o nome ali já troca o link "Falar com…", a
     legenda "com…" dos serviços e o botão final.
     ----------------------------------------------------------------- */
  var equipe = {};
  $('[data-person][data-nome]').forEach(function (li) {
    var nome = li.getAttribute('data-nome');
    var para = li.getAttribute('data-para') || nome;
    equipe[li.getAttribute('data-person')] = { nome: nome, para: para };
    var link = li.querySelector('[data-person-link]');
    if (link) {
      link.href = WA + '?text=' + encodeURIComponent('Oi, ' + nome + '! Vi a página da Amarus Freire e quero conversar sobre um projeto para a minha empresa.');
      link.textContent = 'Falar com ' + para;
    }
  });
  $('.tile--svc').forEach(function (li) {
    var quem = equipe[li.getAttribute('data-quem')];
    var who = li.querySelector('.tile__who');
    if (quem && who) who.textContent = 'com ' + quem.para;
  });

  /* o nome usa o maior dos três tamanhos da página que couber na coluna:
     o de nome (enorme), o de cartaz (em até duas linhas) ou o de título */
  var regua = document.createElement('canvas').getContext('2d');
  /* largura de um texto na letra de cartaz (com o aperto entre as letras) */
  function largura(txt, tam, aperto) {
    regua.font = '700 ' + tam + 'px "Space Grotesk", "Helvetica Neue", Arial, sans-serif';
    return regua.measureText(txt).width + (aperto || -0.045) * tam * Math.max(0, txt.length - 1);
  }
  function ajustarNomes() {
    var css = getComputedStyle(root);
    var vw = window.innerWidth / 100;
    var tamanho = function (nome) {
      var v = css.getPropertyValue(nome).trim();
      var m = /clamp\(([\d.]+)px,\s*([\d.]+)vw,\s*([\d.]+)px\)/.exec(v);
      if (m) return Math.min(Math.max(+m[2] * vw, +m[1]), +m[3]);
      if (/vw$/.test(v)) return parseFloat(v) * vw;
      return parseFloat(v) || 0;
    };
    var degraus = [tamanho('--fs-name'), tamanho('--fs-poster'), tamanho('--fs-head')];
    $('.person__name').forEach(function (h) {
      var s = h.querySelector('[data-name]');
      if (!s) return;
      var coluna = h.clientWidth * 0.97;
      if (!coluna) return;
      var nome = s.textContent.replace(/[ \t\r\n]+/g, ' ').trim();
      var palavras = nome.split(' ');
      var escolhido = degraus[2];
      for (var d = 0; d < degraus.length; d++) {
        var tam = degraus[d];
        var cabe = largura(nome, tam) <= coluna;
        /* em duas linhas, só a partir do tamanho de cartaz */
        for (var k = 1; !cabe && d > 0 && k < palavras.length; k++) {
          cabe = Math.max(largura(palavras.slice(0, k).join(' '), tam), largura(palavras.slice(k).join(' '), tam)) <= coluna;
        }
        if (cabe) { escolhido = tam; break; }
      }
      h.style.fontSize = Math.round(escolhido) + 'px';
    });
  }
  ajustarNomes();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(ajustarNomes);

  /* -----------------------------------------------------------------
     2. A MENSAGEM
     O visitante toca nos serviços (Serviços) e na cidade (mapa);
     o fechamento mostra a conversa com a mensagem pronta, para quem faz.
     ----------------------------------------------------------------- */
  var estado = { servicos: [], cidade: null };

  var el = {
    texto: document.querySelector('[data-msg-text]'),
    para: document.querySelector('[data-msg-to]'),
    proximo: document.querySelector('[data-msg-next]'),
    balao: document.querySelector('[data-msg-bubble]'),
    hora: document.querySelector('[data-chat-time]'),
    limpar: document.querySelector('[data-reset]'),
    status: document.querySelector('[data-status-text]'),
    statusLink: document.querySelector('[data-status-link]'),
    links: $('[data-msg-link]'),
    servicos: $('.tile--svc'),
    cidades: $('[data-city]'),
    noMapa: $('[data-map-city]')
  };

  /* a hora do balão é a de agora, como numa conversa de verdade */
  function marcarHora() {
    if (!el.hora) return;
    var d = new Date();
    var hhmm = ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
    el.hora.textContent = hhmm;
    /* o relógio do tablet e a lista de conversas mostram a mesma hora */
    $('[data-status-time]').forEach(function (t) { t.textContent = hhmm; });
  }
  marcarHora();

  function juntar(lista) {
    if (lista.length < 2) return lista.join('');
    return lista.slice(0, -1).join(', ') + ' e ' + lista[lista.length - 1];
  }

  function montar() {
    var quem = [];
    estado.servicos.forEach(function (s) { if (quem.indexOf(s.quem) < 0 && equipe[s.quem]) quem.push(s.quem); });
    var nomes = quem.map(function (q) { return equipe[q].nome; });

    var texto;
    if (!estado.servicos.length && !estado.cidade) {
      texto = MENSAGEM_PADRAO;
    } else {
      texto = (nomes.length ? 'Oi, ' + juntar(nomes) + '!' : 'Olá!') + ' Vi a página da Amarus Freire.';
      if (estado.cidade) texto += ' Sou de ' + estado.cidade + '.';
      texto += estado.servicos.length
        ? ' Quero conversar sobre ' + juntar(estado.servicos.map(function (s) { return s.frase; })) + ' para a minha empresa.'
        : ' Quero conversar sobre um projeto para a minha empresa.';
    }

    var para = quem.length === 1 ? equipe[quem[0]].para : (quem.length > 1 ? 'a equipe' : null);
    return { texto: texto, para: para, nomes: nomes };
  }

  var primeira = true;
  function atualizar() {
    var m = montar();
    var href = WA + '?text=' + encodeURIComponent(m.texto);
    el.links.forEach(function (a) { a.href = href; });

    var escolheu = estado.servicos.length || estado.cidade;
    if (el.texto && el.texto.textContent !== m.texto) {
      el.texto.textContent = m.texto;
      marcarHora();
      /* o balão "chega" de novo quando a mensagem muda */
      if (!primeira && el.balao && window.gsap && !parado) {
        window.gsap.fromTo(el.balao, { scale: 0.92, opacity: 0.4 }, { scale: 1, opacity: 1, duration: 0.5, ease: 'back.out(2)', overwrite: true });
      }
    }
    /* o topo da conversa mostra com quem a pessoa vai falar */
    if (el.para) el.para.textContent = m.nomes.length === 1 ? m.nomes[0] + ', da Amarus Freire' : 'Amarus Freire';
    if (el.proximo) el.proximo.textContent = m.para ? 'Mandar para ' + m.para + ' no WhatsApp' : 'Enviar no WhatsApp';
    if (el.limpar) el.limpar.hidden = !escolheu;

    var n = estado.servicos.length;
    if (el.status) {
      el.status.textContent = n === 0
        ? (estado.cidade ? 'Nenhum serviço ainda; a sua cidade já está na mensagem.' : 'Nenhum serviço na mensagem ainda.')
        : (n === 1 ? '1 serviço na sua mensagem' : n + ' serviços na sua mensagem') + (m.para ? ', para ' + m.para + '.' : '.');
    }
    if (el.statusLink) el.statusLink.hidden = !escolheu;
    primeira = false;
  }

  function marcarServico(li, on) {
    var btn = li.querySelector('[data-add]');
    li.classList.toggle('is-on', on);
    if (btn) btn.setAttribute('aria-pressed', on ? 'true' : 'false');
  }

  el.servicos.forEach(function (li) {
    var btn = li.querySelector('[data-add]');
    if (!btn) return;
    btn.addEventListener('click', function () {
      var frase = li.getAttribute('data-servico');
      var i = -1;
      estado.servicos.forEach(function (s, k) { if (s.frase === frase) i = k; });
      if (i >= 0) estado.servicos.splice(i, 1);
      else estado.servicos.push({ frase: frase, quem: li.getAttribute('data-quem') });
      marcarServico(li, i < 0);
      atualizar();
      pulso(li.querySelector('.tile__mark'));
    });
  });

  /* a cidade escolhida: a lista e o mapa mostram a mesma */
  function marcarCidades() {
    el.cidades.forEach(function (b) {
      var on = b.getAttribute('data-city') === estado.cidade;
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      var n = b.querySelector('[data-city-note]');
      if (n) n.textContent = on ? 'sua cidade, já na mensagem' : (n.getAttribute('data-original') || '');
    });
    el.noMapa.forEach(function (p) {
      p.classList.toggle('is-picked', p.getAttribute('data-map-city') === estado.cidade);
    });
  }
  function escolherCidade(cidade) {
    estado.cidade = estado.cidade === cidade ? null : cidade;
    marcarCidades();
    atualizar();
  }
  el.cidades.forEach(function (btn) {
    var nota = btn.querySelector('[data-city-note]');
    if (nota) nota.setAttribute('data-original', nota.textContent);
    btn.addEventListener('click', function () { escolherCidade(btn.getAttribute('data-city')); });
  });
  /* tocar na cidade, no próprio mapa, faz o mesmo que tocar na lista */
  el.noMapa.forEach(function (p) {
    p.addEventListener('click', function () { escolherCidade(p.getAttribute('data-map-city')); });
  });

  if (el.limpar) {
    el.limpar.addEventListener('click', function () {
      estado.servicos = [];
      estado.cidade = null;
      el.servicos.forEach(function (li) { marcarServico(li, false); });
      marcarCidades();
      atualizar();
    });
  }

  atualizar();

  /* resposta ao toque (só com GSAP e sem pedido de menos movimento) */
  function pulso(alvo) {
    if (!alvo || parado || !window.gsap) return;
    window.gsap.fromTo(alvo, { scale: 0.7 }, { scale: 1, duration: 0.45, ease: 'back.out(3)', overwrite: true });
    var resumo = document.querySelector('[data-status]');
    if (resumo) window.gsap.fromTo(resumo, { opacity: 0.35, y: 6 }, { opacity: 1, y: 0, duration: 0.45, ease: 'expo.out', overwrite: true });
  }

  /* -----------------------------------------------------------------
     3. A ABERTURA
     Três fotos que se trocam sozinhas. Quem marca o tempo é a barrinha
     da foto da vez (uma animação de CSS com a duração de data-intervalo):
     quando ela enche, entra a próxima. Pausar, sair da tela ou trocar de
     aba congela a barrinha; quem pediu menos movimento começa pausado.
     ----------------------------------------------------------------- */
  var abertura = (function () {
    var hero = document.querySelector('[data-slides]');
    if (!hero) return null;
    var fotos = $('[data-slide]', hero);
    var passos = $('[data-go]', hero);
    var pausa = hero.querySelector('[data-pause]');
    var segundos = parseFloat(hero.getAttribute('data-intervalo')) || 6;
    hero.style.setProperty('--dur', segundos + 's');
    var atual = 0, pausado = parado, fora = false;
    /* o relógio só começa quando a tela de carregamento sai */
    var esperando = !!document.getElementById('preloader');
    if (esperando) window.addEventListener('preloader:done', function () { esperando = false; mostrar(0, false); marcarPausa(); }, { once: true });

    function marcarPausa() {
      var parada = pausado || fora || esperando || document.hidden;
      hero.classList.toggle('is-paused', parada);
      if (pausa) {
        pausa.setAttribute('aria-pressed', pausado ? 'true' : 'false');
        pausa.setAttribute('aria-label', pausado ? 'Continuar a troca das fotos' : 'Pausar a troca das fotos');
      }
    }

    /* a entrada do texto da foto: o título sobe linha por linha, a frase chega */
    function entrar(foto) {
      var gsap = window.gsap;
      if (!gsap || !root.classList.contains('motion')) return;
      gsap.fromTo($('[data-line]', foto), { y: 0, yPercent: 105 }, { yPercent: 0, duration: 1, ease: 'expo.out', stagger: 0.1, delay: 0.15, overwrite: true });
      gsap.fromTo($('[data-rise]', foto), { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: 'expo.out', delay: 0.4, overwrite: true });
    }

    function mostrar(i, anima) {
      i = (i + fotos.length) % fotos.length;
      atual = i;
      fotos.forEach(function (f, k) { f.classList.toggle('is-on', k === i); });
      passos.forEach(function (b, k) {
        b.classList.toggle('is-on', k === i);
        b.classList.toggle('is-done', k < i);
        if (k === i) b.setAttribute('aria-current', 'true');
        else b.removeAttribute('aria-current');
        /* recomeça a barrinha do zero */
        var enche = b.querySelector('.step__fill');
        enche.style.animation = 'none';
        void enche.offsetWidth;
        enche.style.animation = '';
      });
      /* a foto seguinte já vem carregando, para a troca não piscar */
      var prox = fotos[(i + 1) % fotos.length].querySelector('img');
      if (prox && prox.loading === 'lazy') prox.loading = 'eager';
      if (anima) entrar(fotos[i]);
    }

    passos.forEach(function (b, k) {
      b.addEventListener('click', function () { mostrar(k, true); });
      b.querySelector('.step__fill').addEventListener('animationend', function () {
        if (k === atual) mostrar(atual + 1, true);
      });
    });
    if (pausa) pausa.addEventListener('click', function () { pausado = !pausado; marcarPausa(); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) { fora = !e[0].isIntersecting; marcarPausa(); }).observe(hero);
    }
    document.addEventListener('visibilitychange', marcarPausa);

    marcarPausa();
    mostrar(0, false);
    return { primeira: function () { return fotos[0]; }, entrar: entrar };
  })();

  /* -----------------------------------------------------------------
     4. O MAPA DA REGIÃO
     A cidade "da vez" acende em azul no mapa, o nome dela aparece grande
     e o mapa se aproxima dela. Com movimento, quem conduz é a rolagem;
     sem, é a mão (passar ou focar uma cidade da lista).
     ----------------------------------------------------------------- */
  var mapa = (function () {
    var secao = document.querySelector('[data-region]');
    var svg = secao && secao.querySelector('[data-map]');
    if (!secao || !svg) return null;
    var botoes = $('[data-step]', secao);
    var nomeEl = secao.querySelector('[data-region-name]');
    var notaEl = secao.querySelector('[data-region-note]');
    var numEl = secao.querySelector('[data-region-n]');
    var formas = {};
    el.noMapa.forEach(function (p) { formas[p.getAttribute('data-map-city')] = p; });
    /* a lista já vem da mais perto para a mais longe; data-km é a distância
       em linha reta do centro de Goioerê */
    var cidades = botoes.map(function (b, k) {
      var km = b.getAttribute('data-km');
      return { nome: b.getAttribute('data-city'), nota: k === 0 ? 'a nossa casa' : 'a ' + km + ' km de Goioerê, em linha reta' };
    });
    var atual = -1;

    function ir(i, comAnimacao) {
      i = Math.max(0, Math.min(cidades.length - 1, i));
      if (i === atual) return;
      var antes = atual;
      atual = i;
      var gsap = window.gsap;
      cidades.forEach(function (c, k) {
        var f = formas[c.nome];
        if (!f) return;
        f.classList.toggle('is-active', k === i);
        f.classList.toggle('is-seen', k < i);
      });
      if (numEl) numEl.textContent = ('0' + (i + 1)).slice(-2);
      if (notaEl) notaEl.textContent = cidades[i].nota;
      if (!nomeEl) return;
      nomeEl.textContent = cidades[i].nome;
      /* a rolagem passa rápido por 34 cidades: o nome só dá um pequeno salto */
      if (comAnimacao && gsap && !parado && antes >= 0) {
        var dir = i > antes ? 1 : -1;
        gsap.fromTo(nomeEl, { yPercent: 40 * dir, opacity: 0.3 }, { yPercent: 0, opacity: 1, duration: 0.35, ease: 'expo.out', overwrite: true });
      }
    }
    ir(0, false);

    /* passar a mão numa cidade do mapa também a mostra */
    el.noMapa.forEach(function (p) {
      if (!comMouse) return;
      p.addEventListener('mouseenter', function () {
        var k = -1;
        cidades.forEach(function (c, j) { if (c.nome === p.getAttribute('data-map-city')) k = j; });
        if (k >= 0) ir(k, true);
      });
    });

    return { secao: secao, total: cidades.length, ir: ir };
  })();

  function comecarAbertura(fn) {
    if (document.getElementById('preloader')) window.addEventListener('preloader:done', fn, { once: true });
    else fn();
  }

  /* -----------------------------------------------------------------
     5. RODAPÉ
     ----------------------------------------------------------------- */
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

  /* -----------------------------------------------------------------
     6. GOOGLE ANALYTICS: todo botão ou link de WhatsApp da página
     ----------------------------------------------------------------- */
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('[data-wa]') : null;
    if (!a || typeof window.gtag !== 'function') return;
    var m = montar();
    window.gtag('event', 'click_whatsapp', {
      pagina: 'quem-somos',
      origem: a.getAttribute('data-origem') || 'quem-somos',
      servicos: estado.servicos.length,
      cidade: estado.cidade || '(nenhuma)',
      para: m.nomes.length ? m.nomes.join(' e ') : 'equipe'
    });
  });

  /* -----------------------------------------------------------------
     7. MOVIMENTO
     Só roda com html.motion (há JavaScript e o visitante não pediu menos
     movimento). Os estados de partida estão no fim de quem-somos.css;
     se o GSAP não carregar, a classe sai e tudo aparece no lugar.
     ----------------------------------------------------------------- */
  window.addEventListener('resize', (function () {
    var t;
    return function () { clearTimeout(t); t = setTimeout(ajustarNomes, 120); };
  })());

  if (!root.classList.contains('motion') || !window.gsap || !window.ScrollTrigger) {
    root.classList.remove('motion');
    return;
  }
  var gsap = window.gsap;
  var ST = window.ScrollTrigger;
  gsap.registerPlugin(ST);
  root.classList.add('motion-ready');

  var SAI = 'expo.out';        /* entradas: começa rápido e assenta */
  var VIAJA = 'power3.inOut';  /* coisas que se deslocam à vista */
  var umaVez = function (trigger, start) { return { trigger: trigger, start: start || 'top 78%', once: true }; };
  var subir = function (alvos, trigger, start, atraso) {
    if (!alvos || (alvos.length === 0)) return;
    gsap.fromTo(alvos, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: SAI, stagger: 0.08, delay: atraso || 0, scrollTrigger: umaVez(trigger, start) });
  };
  var linhas = function (titulo, start) {
    var l = $('[data-line]', titulo);
    if (l.length) gsap.fromTo(l, { y: 0, yPercent: 105 }, { yPercent: 0, duration: 0.95, ease: SAI, stagger: 0.11, scrollTrigger: umaVez(titulo, start || 'top 88%') });
  };

  /* abertura: quando a tela de carregamento sai, o texto da primeira foto entra
     e o botão do WhatsApp chega junto */
  comecarAbertura(function () {
    if (abertura) abertura.entrar(abertura.primeira());
    gsap.fromTo('.hero__base [data-rise]', { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: SAI, delay: 0.5 });
  });

  var fila = [];
  fila.push(function () {
    /* equipe */
    linhas(document.querySelector('.team__title'));
    subir($('.team__intro [data-rise]'), '.team__intro', 'top 60%', 0.25);
    $('.person').forEach(function (p) {
      var foto = p.querySelector('[data-shutter]');
      var img = foto && foto.querySelector('img');
      var nome = p.querySelector('[data-name]');
      gsap.fromTo(foto, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.25, ease: VIAJA, scrollTrigger: umaVez(p, 'top 75%') });
      if (img) {
        gsap.set(img, { scale: 1.14 });
        gsap.fromTo(img, { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: p, start: 'top bottom', end: 'bottom top', scrub: true } });
      }
      /* o nome entra pela borda de fora enquanto a pessoa sobe na tela */
      if (nome) {
        var lado = p.classList.contains('person--left') ? 1 : -1;
        gsap.fromTo(nome, { xPercent: 16 * lado }, { xPercent: 0, ease: 'none', scrollTrigger: { trigger: p, start: 'top bottom', end: 'top 25%', scrub: true } });
      }
      subir($('[data-rise]', p), p, 'top 55%', 0.2);
    });
  });
  fila.push(function () {
    /* manifesto: o avião atravessa o céu puxando a frase numa faixa.
       A rolagem conduz o voo e as nuvens (as de perto andam mais);
       a faixa ondula sozinha, letra por letra, só enquanto está na tela. */
    var manifesto = document.querySelector('[data-manifesto]');
    if (manifesto) {
      var voo = manifesto.querySelector('[data-run]');
      var bob = manifesto.querySelector('[data-bob]');
      var faixa = manifesto.querySelector('[data-banner]');
      var aviao = manifesto.querySelector('.plane');
      var resto = manifesto.querySelector('[data-rest]');

      /* a frase vira letras de pano; o texto inteiro fica para leitores de tela */
      var frase = faixa.textContent;
      faixa.textContent = '';
      var lida = document.createElement('span');
      lida.className = 'visually-hidden';
      lida.textContent = frase;
      faixa.appendChild(lida);
      var letras = frase.split('').map(function (c) {
        var l = document.createElement('span');
        l.className = 'banner__l';
        l.setAttribute('aria-hidden', 'true');
        l.textContent = c === ' ' || c === '\u00a0' ? '\u00a0' : c;
        faixa.appendChild(l);
        return l;
      });
      manifesto.setAttribute('data-ready', '');

      var percurso = function () { return window.innerWidth + voo.offsetWidth; };
      var altura = function () {
        var fator = window.innerWidth < 768 ? 0.6 : 0.42;
        manifesto.style.height = Math.round(window.innerHeight + Math.min(percurso() * fator, window.innerHeight * 2.6)) + 'px';
      };
      altura();
      ST.addEventListener('refreshInit', altura);
      gsap.timeline({ scrollTrigger: { trigger: manifesto, start: 'top top', end: 'bottom bottom', scrub: 0.8, invalidateOnRefresh: true } })
        .fromTo(voo, { x: function () { return window.innerWidth * 1.02; } }, { x: function () { return -voo.offsetWidth - 20; }, ease: 'none', duration: 1 }, 0)
        .fromTo('.sky__layer--far', { xPercent: -3 }, { xPercent: 3, ease: 'none', duration: 1 }, 0)
        .fromTo('.sky__layer--mid', { xPercent: -10 }, { xPercent: 10, ease: 'none', duration: 1 }, 0)
        .fromTo('.sky__layer--near', { xPercent: -24 }, { xPercent: 24, ease: 'none', duration: 1 }, 0)
        .fromTo(resto, { opacity: 0, y: 28 }, { opacity: 1, y: 0, ease: 'power2.out', duration: 0.16 }, 0.72);

      /* o vento: cada letra sobe e desce com um atraso em relação à da
         frente, e a onda cresce em direção à ponta solta da faixa */
      if (!parado) {
        var n = letras.length;
        var peso = letras.map(function (_, i) { return Math.pow(i / (n - 1), 0.8); });
        var ativo = false;
        var vento = function (tempo) {
          if (!ativo) return;
          var t = tempo / 1000;
          var em = parseFloat(getComputedStyle(voo).fontSize);
          var amp = em * 0.09;
          /* a dobra do pano: o lado que desce fica um pouco mais escuro;
             cada letra vai do tom dela ao da vizinha, sem emenda */
          var luz = function (i) { return (97 - Math.cos(t * 3.2 - i * 0.2) * 4 * peso[Math.min(i, n - 1)]).toFixed(1); };
          var atual = luz(0);
          for (var i = 0; i < n; i++) {
            var fase = t * 3.2 - i * 0.2;
            var prox = luz(i + 1);
            letras[i].style.transform = 'translate3d(0,' + (Math.sin(fase) * amp * peso[i]).toFixed(2) + 'px,0)';
            letras[i].style.backgroundImage = 'linear-gradient(90deg,hsl(220,40%,' + atual + '%),hsl(220,40%,' + prox + '%))';
            atual = prox;
          }
          /* o avião balança de leve no ar */
          bob.style.transform = 'translate3d(0,' + (Math.sin(t * 1.3) * em * 0.08).toFixed(2) + 'px,0)';
          aviao.style.transform = 'rotate(' + (Math.sin(t * 1.3 + 0.8) * 2.2).toFixed(2) + 'deg)';
          requestAnimationFrame(vento);
        };
        new IntersectionObserver(function (e) {
          var antes = ativo;
          ativo = e[0].isIntersecting;
          if (ativo && !antes) requestAnimationFrame(vento);
        }).observe(manifesto);
      }
    }
  });
  fila.push(function () {
    /* valores: as peças chegam de lados diferentes, giradas, e se encaixam
       conforme a página desce (a rolagem conduz; voltar a rolar as solta) */
    linhas(document.querySelector('.values__title'));
    var parede = document.querySelector('.values__wall');
    var pecas = $('.value', parede);
    var mm = gsap.matchMedia();
    mm.add('(min-width: 901px)', function () {
      /* de onde vem cada peça: a primeira fileira, de lado; a segunda, de baixo */
      var origem = [
        { xPercent: -55, yPercent: 35, rotation: -9 },
        { xPercent: -10, yPercent: 80, rotation: 6 },
        { xPercent: 60, yPercent: 30, rotation: 10 },
        { xPercent: -90, yPercent: 60, rotation: 12 },
        { xPercent: 15, yPercent: 120, rotation: -8 },
        { xPercent: 55, yPercent: 75, rotation: -10 }
      ];
      var encaixou = false;
      var tl = gsap.timeline({
        scrollTrigger: {
          trigger: parede, start: 'top 88%', end: 'center 58%', scrub: 0.8,
          /* quando a última peça entra, a parede inteira assenta com um toque */
          onUpdate: function (s) {
            if (s.progress > 0.995 && !encaixou) {
              encaixou = true;
              gsap.fromTo(parede, { scale: 1.012 }, { scale: 1, duration: 0.5, ease: 'power3.out', overwrite: true });
            } else if (s.progress < 0.9) {
              encaixou = false;
            }
          }
        }
      });
      pecas.forEach(function (p, i) {
        tl.fromTo(p, origem[i], { xPercent: 0, yPercent: 0, rotation: 0, ease: 'sine.out', duration: 0.62 }, i < 3 ? i * 0.04 : 0.3 + (i - 3) * 0.04);
      });
    });
    mm.add('(max-width: 900px)', function () {
      /* no celular, uma peça por vez, alternando os lados */
      pecas.forEach(function (p, i) {
        var lado = i % 2 ? 1 : -1;
        gsap.fromTo(p, { xPercent: 42 * lado, yPercent: 12, rotation: 7 * lado }, {
          xPercent: 0, yPercent: 0, rotation: 0, ease: 'sine.out',
          scrollTrigger: { trigger: p, start: 'top 98%', end: 'top 58%', scrub: 0.6 }
        });
      });
    });
  });
  fila.push(function () {
    /* serviços: os blocos chegam em lotes, linha a linha, e a tela assenta */
    linhas(document.querySelector('.services__title'));
    subir($('.services__head [data-rise]'), '.services__head', 'top 80%', 0.2);
    ST.batch('.tile', {
      start: 'top 92%',
      once: true,
      onEnter: function (lote) {
        gsap.to(lote, { opacity: 1, y: 0, duration: 0.9, ease: SAI, stagger: 0.07 });
        var imgs = lote.map(function (li) { return li.querySelector('.tile__pic img'); }).filter(Boolean);
        if (imgs.length) gsap.fromTo(imgs, { scale: 1.16 }, { scale: 1, duration: 1.4, ease: 'power2.out', stagger: 0.07, clearProps: 'transform' });
      }
    });
  });
  fila.push(function () {
    /* região: o palco segura a tela e a rolagem passa de cidade em cidade */
    linhas(document.querySelector('.region__title'));
    subir($('.region__head [data-rise]'), '.region__head', 'top 80%', 0.2);
    if (!mapa) return;
    var trilho = mapa.secao.querySelector('[data-region-track]');
    mapa.secao.setAttribute('data-ready', '');
    /* cada cidade ganha um trecho curto de rolagem (13% da tela) */
    var altura = function () { trilho.style.height = Math.round(window.innerHeight * (1.3 + mapa.total * 0.13)) + 'px'; };
    altura();
    ST.addEventListener('refreshInit', altura);
    ST.create({
      trigger: trilho, start: 'top top', end: 'bottom bottom',
      onUpdate: function (s) { mapa.ir(Math.floor(s.progress * mapa.total * 0.9999), true); }
    });
    gsap.fromTo('.region__map', { scale: 0.9, opacity: 0 }, { scale: 1, opacity: 1, duration: 1.1, ease: SAI, scrollTrigger: umaVez(trilho, 'top 70%') });
    gsap.fromTo('.region__cities li', { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: SAI, stagger: 0.015, scrollTrigger: umaVez('.region__all', 'top 85%') });
  });
  fila.push(function () {
    /* fechamento: a pergunta sobe linha por linha; a conversa chega */
    linhas(document.querySelector('.cta__title'));
    subir($('.cta [data-rise]'), '.cta', 'top 60%', 0.2);
  });

  /* monta uma seção por tarefa, para nenhuma tarefa travar a página;
     a rolagem só fica livre quando a tela de carregamento sai */
  (function rodar() {
    var fn = fila.shift();
    if (!fn) { ST.refresh(); return; }
    fn();
    setTimeout(rodar, 0);
  })();

  /* as fotos que chegam depois (carregamento preguiçoso) e as fontes mudam a altura da página */
  window.addEventListener('load', function () { ajustarNomes(); ST.refresh(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ST.refresh(); });
})();
