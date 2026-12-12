/* =================================================================
   /projetos — comportamento da página
   -----------------------------------------------------------------
   Os projetos vêm de lista-de-projetos.js (window.PROJETOS).
   Este arquivo NÃO precisa ser editado para trocar projetos.

   Camadas, da mais simples para a mais rica:
   1. Sem JavaScript: texto, links e a mensagem do <noscript>.
   2. Celular, tablet, "reduzir movimento" ou aparelho fraco:
      cards e índice com transições de CSS (zoom e crossfade).
   3. Computador com mouse e WebGL: Lenis (rolagem suave), cursor
      com rótulo e as capas desenhadas por shader (webgl.js).
      Se o WebGL falhar a qualquer momento, volta para a camada 2.
   ================================================================= */
(function () {
  'use strict';

  var root = document.documentElement;
  var BASE = new URL('./', (document.currentScript && document.currentScript.src) || location.href);
  var WHATSAPP = '5544920011084';
  var GENERIC_MSG = 'Olá! Vi o portfólio da Amarus Freire e quero conversar sobre um projeto para a minha empresa.';

  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

  var state = { filter: null, open: -1 };
  var lenis = null;
  var gl = null;
  var openCase = null; // abre a janela de um projeto (definido em setupCase)

  function run() {
    var projects = readProjects();

    renderFacts(projects);
    var vitrine = renderVitrine(projects);
    var next = document.querySelector('[data-next-chapter]');
    if (next && projects.length) next.textContent = 'Capítulo ' + String(projects.length + 1).padStart(2, '0') + ': o seu';
    var cats = categories(projects);
    renderFilters(cats, projects);
    renderServiceLinks(cats);
    var cards = renderCards(projects);
    var rows = renderIndex(projects);
    injectItemList(projects);

    setupFilters(projects, cards);
    setupCase(projects);
    setupCaminho(projects);
    var preview = setupIndexPreview(rows);
    setupCountUp();
    setupWhatsAppTracking();
    var year = document.getElementById('copyright-year');
    if (year) year.textContent = String(new Date().getFullYear());

    // filtro vindo do endereço, ex.: /projetos/?servico=Sites
    var fromUrl = new URLSearchParams(location.search).get('servico');
    if (fromUrl && cats.some(function (c) { return c.name === fromUrl; })) applyFilter(fromUrl, true);

    setupReveals();
    setupFooter();
    setupLoop(projects, cards, vitrine, preview);
  }

  /* ---------------------------------------------------------------
     Dados
     --------------------------------------------------------------- */
  function readProjects() {
    var list = Array.isArray(window.PROJETOS) ? window.PROJETOS : [];
    var out = [];
    list.forEach(function (p, n) {
      if (!p || !p.cliente || !p.capa) {
        console.warn('[projetos] item ' + (n + 1) + ' ignorado: falta "cliente" ou "capa".');
        return;
      }
      out.push({
        cliente: String(p.cliente),
        titulo: p.titulo ? String(p.titulo) : '',
        categoria: p.categoria ? String(p.categoria).trim() : 'Outros',
        ano: Number(p.ano) || '',
        cidade: p.cidade ? String(p.cidade) : '',
        capa: url(p.capa),
        capaPequena: p.capaPequena ? url(p.capaPequena) : '',
        alt: p.descricaoDaImagem ? String(p.descricaoDaImagem) : 'Capa do projeto ' + p.cliente,
        descricao: p.descricao ? String(p.descricao) : '',
        servicos: Array.isArray(p.servicos) ? p.servicos.map(String) : [],
        link: p.link ? String(p.link) : '',
        exemplo: p.exemplo === true,
        telas: Array.isArray(p.telas) ? p.telas.filter(function (t) { return t && t.imagem; }).map(function (t) {
          return {
            imagem: url(t.imagem),
            imagemPequena: t.imagemPequena ? url(t.imagemPequena) : '',
            legenda: t.legenda ? String(t.legenda) : '',
            formato: t.formato === 'celular' ? 'celular' : ''
          };
        }) : []
      });
    });
    out.forEach(function (p, i) { p.i = i; });
    return out;
  }

  function url(path) {
    try { return new URL(path, BASE).href; } catch (e) { return path; }
  }

  function categories(projects) {
    var map = [];
    projects.forEach(function (p) {
      var found = map.filter(function (c) { return c.name === p.categoria; })[0];
      if (found) found.count++;
      else map.push({ name: p.categoria, count: 1 });
    });
    return map;
  }

  function place(p) {
    return [p.cidade, p.ano].filter(Boolean).join(', ');
  }

  function waLink(msg) {
    return 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(msg);
  }

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  function arrowSvg() {
    var ns = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 16 16');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    var path = document.createElementNS(ns, 'path');
    path.setAttribute('d', 'M4 12 12 4M5.5 4H12v6.5');
    path.setAttribute('fill', 'none');
    path.setAttribute('stroke', 'currentColor');
    path.setAttribute('stroke-width', '1.6');
    svg.appendChild(path);
    return svg;
  }

  /* ---------------------------------------------------------------
     Números do topo (sempre calculados a partir da lista)
     --------------------------------------------------------------- */
  function renderFacts(projects) {
    var box = document.querySelector('[data-facts]');
    if (!box) return;
    var n = projects.length;
    var telas = projects.reduce(function (t, p) { return t + p.telas.length; }, 0);
    var years = projects.map(function (p) { return p.ano; }).filter(Boolean);
    var min = Math.min.apply(null, years), max = Math.max.apply(null, years);

    // [número, sufixo, texto]; o número sobe do zero quando aparece na tela
    var facts = [
      [n, '', n === 1 ? 'projeto nesta página, com cliente, cidade e ano' : 'projetos nesta página, com cliente, cidade e ano'],
      [telas, '', 'telas desenhadas uma a uma, do celular ao computador'],
      [years.length ? max : null, years.length && min !== max ? min + '–' : '', 'o ano dos projetos que você vê aqui'],
      [100, '%', 'feito em Goioerê, PR: layout, código e textos na mesma mesa']
    ];
    if (!telas) facts.splice(1, 1);
    facts.forEach(function (f, k) {
      var li = el('li');
      li.style.setProperty('--i', k);
      li.appendChild(el('span', 'facts__n', String(k + 1).padStart(2, '0')));
      var strong = el('strong');
      if (f[0] === null) strong.textContent = '—';
      else {
        var num = el('span', null, String(f[0]));
        num.dataset.count = f[0];
        // ano não conta do zero: sobe só os últimos anos
        if (f[0] > 1900) num.dataset.from = f[0] - 6;
        if (f[1] && f[1] !== '%') strong.appendChild(document.createTextNode(f[1]));
        strong.appendChild(num);
        if (f[1] === '%') strong.appendChild(el('span', 'facts__suf', '%'));
      }
      li.appendChild(strong);
      li.appendChild(el('span', 'facts__txt', f[2]));
      box.appendChild(li);
    });
  }

  // números contam do zero até o valor (uma vez, quando a lista aparece)
  function setupCountUp() {
    var box = document.querySelector('[data-facts]');
    if (!box || reduce || !('IntersectionObserver' in window)) return;
    var nums = box.querySelectorAll('[data-count]');
    nums.forEach(function (n) { n.textContent = n.dataset.from || '0'; });
    var io = new IntersectionObserver(function (en) {
      if (!en[0].isIntersecting) return;
      io.disconnect();
      var t0 = performance.now();
      (function tick(now) {
        var t = Math.min(1, (now - t0) / 1600);
        var e = 1 - Math.pow(1 - t, 4);
        nums.forEach(function (n) {
          var from = Number(n.dataset.from || 0), to = Number(n.dataset.count);
          n.textContent = String(Math.round(from + (to - from) * e));
        });
        if (t < 1) requestAnimationFrame(tick);
      })(t0);
    }, { rootMargin: '0px 0px -15% 0px' });
    io.observe(box);
  }

  /* ---------------------------------------------------------------
     Vitrine: as capas dos sites em janelas de navegador, numa faixa
     inclinada que desliza de lado conforme a página rola.
     --------------------------------------------------------------- */
  function renderVitrine(projects) {
    var box = document.querySelector('[data-vitrine]');
    if (!box || !projects.length) return null;
    var track = el('div', 'vitrine__trilho');
    var list = projects.slice(0, 8);
    // poucos projetos: repete as capas (só como enfeite) para encher a faixa
    var fill = list.slice();
    while (fill.length < 6) fill = fill.concat(list);
    fill.forEach(function (p, k) {
      var copy = k >= list.length;
      var b = el('button', 'vit');
      b.type = 'button';
      b.style.setProperty('--k', k);
      if (copy) { b.tabIndex = -1; b.setAttribute('aria-hidden', 'true'); }
      else {
        b.dataset.open = p.i;
        b.dataset.cursor = 'Ver projeto';
        b.setAttribute('aria-haspopup', 'dialog');
        b.setAttribute('aria-label', 'Ver o projeto ' + p.cliente);
      }
      if (copy) b.dataset.open = p.i;
      var bar = el('span', 'vit__bar');
      bar.appendChild(el('i')); bar.appendChild(el('i')); bar.appendChild(el('i'));
      var host = '';
      try {
        var u = p.link ? new URL(p.link) : null;
        host = u ? (u.host + u.pathname).replace(/^www\./, '').replace(/\/$/, '') : '';
      } catch (e) { host = ''; }
      bar.appendChild(el('span', 'vit__url', host || p.cliente.toLowerCase().replace(/\s+/g, '') + '.com.br'));
      b.appendChild(bar);
      // as janelas ficam fora da tela de lado (a faixa desliza), e o
      // carregamento "lazy" do navegador não as pegaria a tempo: todas
      // carregam juntas quando a vitrine chega perto (ver abaixo)
      var img = new Image();
      img.alt = '';
      img.decoding = 'async';
      img.width = 1600;
      img.height = 1000;
      if (p.capaPequena) {
        img.dataset.srcset = p.capaPequena + ' 800w, ' + p.capa + ' 1600w';
        img.sizes = '(max-width: 767px) 80vw, 34vw';
      }
      img.dataset.src = p.capa;
      b.appendChild(img);
      var cap = el('span', 'vit__cap');
      cap.appendChild(el('span', 'vit__name', p.cliente));
      cap.appendChild(el('span', 'vit__cat', p.servicos[0] || p.categoria));
      b.appendChild(cap);
      track.appendChild(b);
    });
    box.appendChild(track);
    function load() {
      track.querySelectorAll('img[data-src]').forEach(function (img) {
        if (img.dataset.srcset) img.srcset = img.dataset.srcset;
        img.src = img.dataset.src;
        img.removeAttribute('data-src');
      });
    }
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (en) {
        if (en[0].isIntersecting) { io.disconnect(); load(); }
      }, { rootMargin: '800px 0px' });
      io.observe(box);
    } else load();
    return { box: box, track: track };
  }

  function joinPt(list) {
    if (list.length < 2) return list.join('');
    return list.slice(0, -1).join(', ') + ' e ' + list[list.length - 1];
  }

  /* ---------------------------------------------------------------
     Filtros
     --------------------------------------------------------------- */
  function renderFilters(cats, projects) {
    var box = document.querySelector('[data-filters]');
    if (!box) return;
    var all = [{ name: null, label: 'Todos', count: projects.length }].concat(
      cats.map(function (c) { return { name: c.name, label: c.name, count: c.count }; })
    );
    all.forEach(function (c) {
      var b = el('button', 'filter');
      b.type = 'button';
      b.setAttribute('aria-pressed', c.name === null ? 'true' : 'false');
      if (c.name !== null) b.dataset.filtro = c.name;
      b.appendChild(el('span', null, c.label));
      var n = el('span', 'filter__n', String(c.count));
      n.setAttribute('aria-label', '(' + c.count + (c.count === 1 ? ' projeto)' : ' projetos)'));
      b.appendChild(n);
      box.appendChild(b);
    });
  }

  function renderServiceLinks(cats) {
    var box = document.querySelector('[data-services]');
    if (!box || !cats.length) return;
    box.textContent = 'Veja por serviço: ';
    cats.forEach(function (c) {
      var a = el('a', null, c.name);
      a.href = '#trabalhos';
      a.dataset.filtro = c.name;
      box.appendChild(a);
      box.appendChild(document.createTextNode(' '));
    });
  }

  /* ---------------------------------------------------------------
     Cards grandes
     --------------------------------------------------------------- */
  function renderCards(projects) {
    var box = document.querySelector('[data-work]');
    if (!box) return [];
    var cards = projects.map(function (p) {
      var art = el('article', 'proj');
      art.dataset.i = p.i;
      art.dataset.cat = p.categoria;
      art.dataset.cursor = 'Ver projeto';

      var meta = el('p', 'proj__meta');
      meta.appendChild(el('span', null, place(p)));
      if (p.exemplo) meta.appendChild(el('span', 'proj__flag', 'exemplo'));
      art.appendChild(meta);

      var media = el('div', 'proj__media');
      var img = new Image();
      img.width = 1600;
      img.height = 1000;
      img.loading = 'lazy';
      img.decoding = 'async';
      img.alt = p.alt;
      if (p.capaPequena) {
        img.srcset = p.capaPequena + ' 800w, ' + p.capa + ' 1600w';
        img.sizes = '(max-width: 767px) 100vw, 56vw';
      }
      img.src = p.capa;
      media.appendChild(img);
      art.appendChild(media);

      var cap = el('div', 'proj__cap');
      var h3 = el('h3', 'proj__name');
      var open = el('button', 'proj__open', p.cliente);
      open.type = 'button';
      open.setAttribute('aria-haspopup', 'dialog');
      open.dataset.open = p.i;
      h3.appendChild(open);
      cap.appendChild(h3);
      cap.appendChild(el('span', 'proj__cat', p.categoria));
      art.appendChild(cap);
      if (p.titulo) art.appendChild(el('p', 'proj__title', p.titulo));

      box.appendChild(art);
      return { el: art, media: media, img: img, p: p };
    });

    var remark = el('p', 'remark', 'Nenhum destes projetos saiu de um modelo pronto. Todos começaram com uma conversa.');
    remark.setAttribute('data-rv', '');
    remark.dataset.remark = '';
    box.appendChild(remark);

    layoutCards(cards);
    return cards;
  }

  // posições a / b / c em sequência; a frase solta entra depois do segundo card visível
  function layoutCards(cards) {
    var seq = ['pos-a', 'pos-b', 'pos-c'];
    var visible = cards.filter(function (c) { return !c.el.hidden; });
    var remark = document.querySelector('[data-remark]');
    cards.forEach(function (c) { c.el.classList.remove('pos-a', 'pos-b', 'pos-c', 'is-first'); });
    visible.forEach(function (c, k) {
      c.el.classList.add(seq[k % 3]);
      if (k === 0) c.el.classList.add('is-first');
    });
    if (remark) {
      if (visible.length >= 3) {
        remark.hidden = false;
        visible[1].el.after(remark);
      } else {
        remark.hidden = true;
      }
    }
  }

  /* ---------------------------------------------------------------
     Índice ano a ano
     --------------------------------------------------------------- */
  function renderIndex(projects) {
    var box = document.querySelector('[data-index]');
    var float = document.querySelector('[data-float]');
    var count = document.querySelector('[data-index-count]');
    if (!box) return [];
    var floatIn = null;
    if (float) { floatIn = el('span', 'index__float-in'); float.appendChild(floatIn); }
    if (count) count.textContent = String(projects.length).padStart(2, '0') + (projects.length === 1 ? ' projeto' : ' projetos');
    var sorted = projects.slice().sort(function (a, b) { return (b.ano || 0) - (a.ano || 0) || a.i - b.i; });
    var porAno = {};
    sorted.forEach(function (p) { porAno[p.ano] = (porAno[p.ano] || 0) + 1; });
    var lastYear = null;
    var k = 0;
    var rows = sorted.map(function (p, n) {
      if (p.ano !== lastYear) {
        // cabeçalho do ano: "2026 ........ 4 projetos"
        var h = el('li', 'index__year');
        h.style.setProperty('--i', k++);
        h.appendChild(el('span', null, p.ano ? String(p.ano) : 'Sem ano'));
        h.appendChild(el('span', null, porAno[p.ano] + (porAno[p.ano] === 1 ? ' projeto' : ' projetos')));
        box.appendChild(h);
        lastYear = p.ano;
      }
      var li = el('li');
      li.style.setProperty('--i', k++);
      var b = el('button', 'row');
      b.type = 'button';
      b.dataset.open = p.i;
      b.setAttribute('aria-haspopup', 'dialog');
      b.appendChild(el('span', 'row__num', String(n + 1).padStart(2, '0')));
      var th = el('span', 'row__thumb');
      var ti = new Image();
      ti.alt = ''; ti.loading = 'lazy'; ti.decoding = 'async'; ti.width = 800; ti.height = 500;
      ti.src = p.capaPequena || p.capa;
      th.appendChild(ti);
      b.appendChild(th);
      var name = el('span', 'row__name', p.cliente);
      b.appendChild(name);
      b.appendChild(el('span', 'row__tags', (p.servicos.length ? p.servicos.slice(0, 3) : [p.categoria]).join(' · ')));
      var city = el('span', 'row__city', p.cidade);
      b.appendChild(city);
      var go = el('span', 'row__go');
      go.appendChild(arrowSvg());
      b.appendChild(go);
      li.appendChild(b);
      box.appendChild(li);

      if (float) {
        var img = new Image();
        img.alt = '';
        img.decoding = 'async';
        img.width = 1600;
        img.height = 1000;
        if (p.capaPequena) {
          img.srcset = p.capaPequena + ' 800w, ' + p.capa + ' 1600w';
          img.sizes = '420px';
        }
        img.src = p.capaPequena || p.capa;
        img.dataset.i = p.i;
        floatIn.appendChild(img);
      }
      return { el: b, p: p };
    });
    return rows;
  }

  // a capa do projeto acompanha o mouse enquanto ele passa pelas linhas
  function setupIndexPreview(rows) {
    var float = document.querySelector('[data-float]');
    var list = document.querySelector('[data-index]');
    if (!float || !list || !finePointer) return null;
    var imgs = float.querySelectorAll('img');
    var x = 0, y = 0, tx = 0, ty = 0, rot = 0, on = false, placed = false;
    function show(i) {
      on = i !== null;
      float.classList.toggle('is-on', on);
      imgs.forEach(function (img) { img.classList.toggle('is-on', String(i) === img.dataset.i); });
    }
    rows.forEach(function (r) {
      r.el.addEventListener('pointerenter', function () { show(r.p.i); });
    });
    list.addEventListener('pointermove', function (e) {
      tx = e.clientX; ty = e.clientY;
      if (!placed) { x = tx; y = ty; placed = true; }
    });
    list.addEventListener('pointerleave', function () { show(null); });
    window.addEventListener('scroll', function () { if (on && !list.matches(':hover')) show(null); }, { passive: true });
    return {
      update: function () {
        if (!on && !float.classList.contains('is-on')) return;
        var dx = tx - x;
        x += dx * (reduce ? 1 : 0.16);
        y += (ty - y) * (reduce ? 1 : 0.16);
        rot += (Math.max(-8, Math.min(8, dx * 0.08)) - rot) * 0.12;
        float.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) rotate(' + rot.toFixed(2) + 'deg)';
      }
    };
  }


  /* ---------------------------------------------------------------
     Filtro: aplica, reorganiza e ajusta a mensagem do WhatsApp
     --------------------------------------------------------------- */
  var applyFilter = function () {}; // definido em setupFilters

  function setupFilters(projects, cards) {
    var buttons = Array.prototype.slice.call(document.querySelectorAll('[data-filters] .filter'));
    var count = document.querySelector('[data-count]');
    var timer = null;

    applyFilter = function (name, instant) {
      state.filter = name || null;
      buttons.forEach(function (b) {
        b.setAttribute('aria-pressed', String((b.dataset.filtro || null) === state.filter));
      });

      var match = function (c) { return !state.filter || c.p.categoria === state.filter; };
      var shown = cards.filter(match).length;
      if (count) {
        count.textContent = state.filter
          ? 'Mostrando ' + shown + ' de ' + cards.length + ' projetos: ' + state.filter + '.'
          : 'Mostrando todos os ' + cards.length + ' projetos.';
      }
      updateMessages();

      var params = new URLSearchParams(location.search);
      if (state.filter) params.set('servico', state.filter); else params.delete('servico');
      var q = params.toString();
      history.replaceState(null, '', location.pathname + (q ? '?' + q : '') + location.hash);

      clearTimeout(timer);
      var quick = instant || reduce;
      cards.forEach(function (c) { if (!match(c) && !c.el.hidden) c.el.classList.add('is-out'); });
      timer = setTimeout(function () {
        cards.forEach(function (c) {
          var m = match(c);
          if (!m) { c.el.hidden = true; c.el.classList.remove('is-out'); }
          else if (c.el.hidden) { c.el.hidden = false; c.el.classList.add('is-out'); }
        });
        layoutCards(cards);
        requestAnimationFrame(function () {
          requestAnimationFrame(function () {
            cards.forEach(function (c) { c.el.classList.remove('is-out'); });
          });
        });
        if (lenis && typeof lenis.resize === 'function') lenis.resize();
      }, quick ? 0 : 320);
    };

    buttons.forEach(function (b) {
      b.addEventListener('click', function () { applyFilter(b.dataset.filtro || null); });
    });

    // atalhos "Veja por serviço" da abertura
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a[data-filtro]');
      if (!a) return;
      applyFilter(a.dataset.filtro, true);
    });

    if (count) count.textContent = 'Mostrando todos os ' + cards.length + ' projetos.';
  }

  function filterMessage() {
    if (!state.filter) return GENERIC_MSG;
    return 'Olá! Vi os projetos de ' + state.filter.toLocaleLowerCase('pt-BR') +
      ' no portfólio da Amarus Freire e quero algo assim para a minha empresa.';
  }

  function updateMessages() {
    var msg = filterMessage();
    document.querySelectorAll('[data-wa-main]').forEach(function (a) { a.href = waLink(msg); });
    var q = document.querySelector('[data-msg]');
    if (q) q.textContent = msg;
  }

  /* ---------------------------------------------------------------
     Janela de detalhes
     --------------------------------------------------------------- */
  /* ---------------------------------------------------------------
     Página do projeto: uma faixa só, que anda para o lado enquanto se
     rola para baixo (abertura do caso, telas do site, próximo projeto)
     --------------------------------------------------------------- */
  function setupCase(projects) {
    var dlg = document.getElementById('projeto');
    if (!dlg) return;
    var $ = function (s) { return dlg.querySelector(s); };
    var canModal = typeof dlg.showModal === 'function';
    var stage = $('[data-case-stage]');
    var track = $('[data-case-track]');
    var nextWrap = $('[data-case-next-wrap]');
    var nextCard = $('[data-case-next-card]');
    var bar = $('.case__bar');
    var logo = $('.case__logo');
    var pills = $('.case__pills');
    var flight = $('[data-case-flight]');
    var nextImg = new Image();
    nextImg.width = 1600;
    nextImg.height = 1000;
    nextImg.decoding = 'async';
    nextImg.alt = '';
    nextCard.appendChild(nextImg);
    // véu escuro da entrada (anima só a opacidade)
    var veil = el('div', 'case__veil');
    veil.setAttribute('aria-hidden', 'true');
    dlg.insertBefore(veil, dlg.firstChild);
    var flightImg = new Image();
    flightImg.alt = '';
    flightImg.decoding = 'async';
    flight.appendChild(flightImg);
    var items = [];
    var stacked = false;
    var x = 0, maxX = 0, raf = 0;
    var busy = false, flights = [];

    function visibleOrder() {
      return projects.filter(function (p) { return !state.filter || p.categoria === state.filter; });
    }
    function neighbour(dir) {
      var order = visibleOrder();
      var pos = order.findIndex(function (p) { return p.i === state.open; });
      return order[(pos + dir + order.length) % order.length];
    }
    function list(ul, values) {
      ul.textContent = '';
      values.filter(Boolean).forEach(function (v) { ul.appendChild(el('li', null, String(v))); });
    }
    function shortUrl(u) {
      return u.replace(/^https?:\/\//, '').replace(/\/$/, '');
    }

    function fill(i) {
      var p = projects[i];
      if (!p) return;
      state.open = i;
      var wa = waLink('Olá! Vi o projeto ' + p.cliente + ' (' + p.categoria.toLocaleLowerCase('pt-BR') +
        ') no portfólio da Amarus Freire e quero um projeto assim para a minha empresa.');

      $('[data-case-title]').textContent = p.cliente;
      $('[data-case-desc]').textContent = p.descricao || p.titulo;
      var more = $('[data-case-more]');
      more.textContent = '';
      if (p.link) {
        more.appendChild(document.createTextNode('O site está no ar em '));
        var a = el('a', null, shortUrl(p.link));
        a.href = p.link;
        a.target = '_blank';
        a.rel = 'noopener';
        more.appendChild(a);
        more.appendChild(document.createTextNode('. Quer algo assim para a sua empresa? '));
        var w = el('a', null, 'Fale com a gente pelo WhatsApp');
        w.href = wa;
        w.target = '_blank';
        w.rel = 'noopener';
        w.dataset.wa = '';
        w.dataset.origem = 'projeto-texto';
        more.appendChild(w);
        more.appendChild(document.createTextNode('.'));
      }
      more.hidden = !p.link;
      $('[data-case-note]').hidden = !p.exemplo;
      list($('[data-case-services]'), p.servicos.length ? p.servicos : [p.categoria]);
      list($('[data-case-facts]'), [p.categoria, p.cidade ? p.cidade + ', PR' : '', p.ano]);

      var launch = $('[data-case-launch]');
      launch.href = p.link || wa;
      $('[data-case-launch-text]').textContent = p.link ? 'Abrir o site' : 'Quero um projeto assim';
      $('[data-case-talk]').href = wa;

      // as telas: cards (computador) e painéis de altura total (celular)
      items.forEach(function (it) { it.el.remove(); });
      var telas = p.telas.length ? p.telas : [{ imagem: p.capa, imagemPequena: p.capaPequena, legenda: 'Capa', formato: '' }];
      items = telas.map(function (t, k) {
        var phone = t.formato === 'celular';
        var fig = el('figure', 'case__item ' + (phone ? 'case__item--phone' : 'case__item--card'));
        var img = new Image();
        img.decoding = 'async';
        if (k > 3) img.loading = 'lazy';
        if (phone) { img.width = 860; img.height = 1864; } else { img.width = 1920; img.height = 1200; }
        if (t.imagemPequena) {
          img.srcset = t.imagemPequena + ' 960w, ' + t.imagem + ' 1920w';
          img.sizes = '(max-width: 767px) 92vw, 102vh';
        }
        img.src = t.imagem;
        img.alt = (t.legenda || 'Tela') + ' do site ' + p.cliente;
        fig.appendChild(img);
        track.insertBefore(fig, nextWrap);
        return { el: fig, img: img, card: !phone };
      });

      var next = neighbour(1);
      var multi = visibleOrder().length > 1;
      nextWrap.hidden = !multi;
      dlg.classList.toggle('case--solo', !multi);
      if (multi && next) {
        $('[data-case-next]').textContent = next.cliente;
        $('[data-case-next-sub]').textContent = next.titulo;
        nextImg.src = next.capa;
        [$('[data-case-next]'), nextCard, $('[data-case-next-go]')].forEach(function (b) { b.dataset.i = next.i; });
      }

      x = 0;
      dlg.scrollTop = 0;
      layout();
      if (typeof window.gtag === 'function') window.gtag('event', 'ver_projeto', { projeto: p.cliente, categoria: p.categoria });
    }

    // computador: a faixa fica presa e o rolar vertical vira horizontal
    function layout() {
      stacked = window.innerWidth < 768;
      dlg.classList.toggle('case--stack', stacked);
      if (stacked) {
        stage.style.height = '';
        track.style.transform = '';
        return;
      }
      maxX = Math.max(0, track.scrollWidth - dlg.clientWidth);
      stage.style.height = (dlg.clientHeight + maxX) + 'px';
    }

    function progressX() {
      var p = Math.min(1, Math.max(0, dlg.scrollTop / Math.max(1, stage.offsetHeight - dlg.clientHeight)));
      return p * maxX;
    }

    function tick() {
      raf = 0;
      if (!dlg.open) return;
      if (!stacked) {
        var tx = progressX();
        x = reduce ? tx : x + (tx - x) * 0.1;
        if (Math.abs(tx - x) < 0.1) x = tx;
        track.style.transform = 'translate3d(' + (-x).toFixed(1) + 'px,0,0)';
        var nr = nextWrap.hidden ? null : nextWrap.getBoundingClientRect();
        var over = function (n) {
          var r = n.getBoundingClientRect();
          return !!nr && nr.left < r.right && nr.right > r.left;
        };
        bar.classList.toggle('on-light-left', over(logo));
        bar.classList.toggle('on-light-right', over(pills));
      } else {
        bar.classList.remove('on-light-left', 'on-light-right');
      }
      raf = requestAnimationFrame(tick);
    }

    function scrollToX(targetX) {
      var p = maxX ? Math.min(1, Math.max(0, targetX / maxX)) : 0;
      dlg.scrollTo({ top: p * (stage.offsetHeight - dlg.clientHeight), behavior: reduce ? 'auto' : 'smooth' });
    }

    // Abre o projeto i. "source" é de onde a imagem decola: o card clicado
    // ou o quadro de prévia do índice ({ el, img }).
    function open(i, source) {
      var p = projects[i];
      if (busy || !p) return;
      if (!canModal) {
        if (p.link) window.open(p.link, '_blank', 'noopener');
        return;
      }
      var animate = !reduce && typeof flight.animate === 'function' && !!source && !dlg.open;
      var from = null, src = p.capa;
      if (animate) {
        // mede antes de abrir: a barra de rolagem da página ainda está lá
        var r = source.el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > window.innerHeight || !r.width) {
          from = { left: window.innerWidth * 0.3 + 'px', top: window.innerHeight * 0.3 + 'px', width: window.innerWidth * 0.4 + 'px', height: window.innerHeight * 0.4 + 'px', borderRadius: '0px' };
        } else {
          from = { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', borderRadius: getComputedStyle(source.el).borderTopLeftRadius };
        }
        if (source.img && source.img.complete && source.img.naturalWidth) src = source.img.currentSrc || source.img.src;
        busy = true;
        dlg.classList.add('is-entering');
        stage.classList.add('is-arriving');
        stage.style.opacity = '0';
      }
      fill(i);
      if (!dlg.open) {
        dlg.showModal();
        root.classList.add('sheet-open');
      }
      layout();
      if (!raf) raf = requestAnimationFrame(tick);
      if (!animate) {
        if (lenis) lenis.stop();
        return;
      }

      // 1) a imagem decola do card e cresce até a tela inteira; o fundo escurece por trás
      var f = launch(from, src);
      var dark = veil.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 650, delay: 200, easing: 'ease', fill: 'both' });
      flights.push(dark);
      f.grow.finished.then(function () {
        if (lenis) lenis.stop();
        // 2) pousa no primeiro card do projeto e a abertura aparece
        requestAnimationFrame(function () { land(f.full); });
      }, endFlight);
    }

    function box(n) {
      var r = n.getBoundingClientRect();
      return { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' };
    }
    function endFlight() {
      flights.forEach(function (a) { a.cancel(); });
      flights = [];
      flight.hidden = true;
      stage.classList.remove('is-arriving');
      stage.style.opacity = '';
      dlg.classList.remove('is-entering');
      busy = false;
    }

    var GROW = 'cubic-bezier(0.76, 0, 0.24, 1)';
    var SETTLE = 'cubic-bezier(0.22, 1, 0.36, 1)';

    // a imagem sai de "from" e cresce até cobrir a tela
    function launch(from, src) {
      var full = { left: '0px', top: '0px', width: dlg.clientWidth + 'px', height: dlg.clientHeight + 'px', borderRadius: '0px' };
      flightImg.src = src;
      Object.assign(flight.style, from);
      flight.hidden = false;
      var grow = flight.animate([from, full], { duration: 950, easing: GROW, fill: 'forwards' });
      var push = flightImg.animate([{ transform: 'scale(1.06)' }, { transform: 'scale(1)' }], { duration: 950, easing: GROW, fill: 'forwards' });
      flights.push(grow, push);
      return { grow: grow, full: full };
    }

    // com a tela coberta e o projeto montado por baixo: pousa no 1º card
    function land(full) {
      stage.style.opacity = '';
      stage.classList.remove('is-arriving');
      dlg.classList.remove('is-entering');
      var first = items[0];
      var anim;
      if (first && first.card && !stacked) {
        var to = Object.assign(box(first.el), { borderRadius: getComputedStyle(first.el).borderTopLeftRadius });
        anim = flight.animate([full, to], { duration: 1000, easing: SETTLE, fill: 'forwards' });
      } else {
        anim = flight.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 550, easing: 'ease', fill: 'forwards' });
      }
      flights.push(anim);
      anim.finished.then(function () {
        endFlight();
        $('[data-case-title]').focus({ preventScroll: true });
      }, endFlight);
    }

    function travel(i) {
      if (busy || !projects[i]) return;
      if (reduce || typeof flight.animate !== 'function') {
        fill(i);
        $('[data-case-title]').focus({ preventScroll: true });
        return;
      }
      busy = true;
      var from = Object.assign(box(nextCard), { borderRadius: getComputedStyle(nextCard).borderTopLeftRadius });
      var f = launch(from, nextImg.currentSrc || nextImg.src);
      var fade = stage.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 450, delay: 380, easing: 'ease', fill: 'forwards' });
      flights.push(fade);
      f.grow.finished.then(function () {
        stage.classList.add('is-arriving');
        fill(i);
        x = 0;
        track.style.transform = 'translate3d(0,0,0)';
        fade.cancel();
        requestAnimationFrame(function () {
          requestAnimationFrame(function () { land(f.full); });
        });
      }, endFlight);
    }

    // fechar: some rápido em vez de cortar
    function closeCase() {
      if (!dlg.open) return;
      if (reduce || typeof dlg.animate !== 'function') { dlg.close(); return; }
      var out = dlg.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 320, easing: 'ease', fill: 'forwards' });
      out.finished.then(function () { dlg.close(); out.cancel(); }, function () { dlg.close(); });
    }

    document.addEventListener('click', function (e) {
      var opener = e.target.closest('[data-open]');
      if (!opener) return;
      var i = Number(opener.dataset.open);
      var source = null;
      var card = opener.closest('.proj');
      if (card) {
        var media = card.querySelector('.proj__media');
        source = { el: media, img: media.querySelector('img') };
      } else if (opener.classList.contains('vit')) {
        var vi = opener.querySelector('img');
        source = { el: vi, img: vi };
      } else if (opener.closest('[data-index]')) {
        // sai da capa que acompanha o mouse; no celular, da miniatura da linha
        var fl = document.querySelector('[data-float].is-on img.is-on');
        var th = opener.querySelector('.row__thumb img');
        var pick = fl || (th && th.offsetWidth ? th : null);
        if (pick) source = { el: pick, img: pick };
      }
      open(i, source);
    });
    dlg.querySelectorAll('[data-case-close]').forEach(function (b) {
      b.addEventListener('click', closeCase);
    });
    openCase = open;
    // Esc também fecha com a saída suave
    dlg.addEventListener('cancel', function (e) {
      e.preventDefault();
      if (!busy) closeCase();
    });
    [$('[data-case-next]'), nextCard, $('[data-case-next-go]')].forEach(function (b) {
      b.addEventListener('click', function () { travel(Number(b.dataset.i)); });
    });
    dlg.addEventListener('close', function () {
      endFlight();
      root.classList.remove('sheet-open');
      if (lenis) lenis.start();
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
    });
    window.addEventListener('resize', function () { if (dlg.open) layout(); });
    // imagens carregadas podem mudar a largura da faixa
    track.addEventListener('load', function () { if (dlg.open && !stacked) layout(); }, true);

    // gesto horizontal no trackpad também anda a faixa
    dlg.addEventListener('wheel', function (e) {
      if (stacked || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      dlg.scrollTop += e.deltaX;
    }, { passive: false });

    // setas do teclado: de tela em tela
    track.addEventListener('keydown', function (e) {
      if (stacked || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft')) return;
      e.preventDefault();
      var stops = [0].concat(items.map(function (it) { return it.el.offsetLeft - (dlg.clientWidth - it.el.offsetWidth) / 2; }), [maxX]);
      stops = stops.map(function (s) { return Math.max(0, Math.min(maxX, s)); });
      var cur = progressX();
      var target = e.key === 'ArrowRight'
        ? stops.filter(function (s) { return s > cur + 4; })[0]
        : stops.filter(function (s) { return s < cur - 4; }).pop();
      if (target !== undefined) scrollToX(target);
    });
  }

  /* ---------------------------------------------------------------
     Cliques no WhatsApp viram evento no Google Analytics
     --------------------------------------------------------------- */
  function setupWhatsAppTracking() {
    document.addEventListener('click', function (e) {
      var a = e.target.closest('[data-wa]');
      if (!a || typeof window.gtag !== 'function') return;
      window.gtag('event', 'clique_whatsapp', { origem: a.dataset.origem || 'projetos', filtro: state.filter || 'todos' });
    });
  }

  /* ---------------------------------------------------------------
     Entradas ao rolar (uma vez cada)
     --------------------------------------------------------------- */
  function setupReveals() {
    if (!root.classList.contains('motion')) return;

    // escalona as entradas dentro de cada seção
    document.querySelectorAll('main > section, .footer').forEach(function (sec) {
      sec.querySelectorAll('[data-rv]').forEach(function (n, k) { n.style.setProperty('--i', k); });
    });

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('in');
        io.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.01 });

    document.querySelectorAll('[data-rv], .proj, .facts, .index__rows, .cta__title').forEach(function (n) { io.observe(n); });
    root.classList.add('motion-ready');

    var go = function () { requestAnimationFrame(function () { root.classList.add('is-loaded'); }); };
    if (document.fonts && document.fonts.ready) {
      Promise.race([document.fonts.ready, new Promise(function (r) { setTimeout(r, 900); })]).then(go);
    } else go();
  }

  /* ---------------------------------------------------------------
     Laço único: Lenis -> WebGL -> cursor -> foto da abertura
     (tudo no mesmo quadro, para as capas não "escorregarem" do texto)
     --------------------------------------------------------------- */
  function setupLoop(projects, cards, vitrine, preview) {
    var motion = root.classList.contains('motion');
    // o cursor do site agora é o notebook (js/cursor-notebook.js)
    var cursor = null;
    var heroImg = document.querySelector('.hero__photo img');
    var drift = vitrine && motion && !reduce;
    var parallax = motion && !reduce && heroImg;

    var lastY = window.scrollY;
    var vel = 0;
    var last = performance.now();

    function frame(now) {
      var dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (lenis) lenis.raf(now);

      var y = window.scrollY;
      var dy = y - lastY;
      lastY = y;
      vel += (Math.max(-1, Math.min(1, dy / 70)) - vel) * 0.18;

      if (gl) gl.update(now / 1000, dt, vel);
      if (preview) preview.update();
      if (drift) {
        // a faixa da vitrine anda de lado enquanto atravessa a tela
        var r = vitrine.box.getBoundingClientRect();
        if (r.bottom > 0 && r.top < window.innerHeight) {
          var t = (window.innerHeight - r.top) / (window.innerHeight + r.height);
          var span = Math.max(0, vitrine.track.scrollWidth - vitrine.box.clientWidth * 0.75);
          vitrine.track.style.transform = 'translate3d(' + (-t * span).toFixed(1) + 'px,0,0)';
        }
      }
      if (cursor) cursor.update();
      if (parallax) {
        var p = Math.min(1.2, y / window.innerHeight);
        heroImg.style.transform = 'translate3d(0,' + (p * 5).toFixed(2) + '%,0) scale(1.12)';
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);

    if (cursor) cursor.start();

    // Desktop com mouse e sem "reduzir movimento": rolagem suave + WebGL
    if (finePointer && !reduce) {
      loadLenis();
      // com o caminho ativo os cards ficam escondidos: o WebGL cuida só do índice
      if (canUseWebGL() && !root.classList.contains('caminho')) startWebGL(cards);
    }
    setupAnchors();
  }

  /* ---------------------------------------------------------------
     O caminho (caminho.js): as telas dos sites formam um rabisco 3D
     que a pessoa percorre ao rolar. Só com WebGL e sem "reduzir
     movimento"; se algo falhar, os cards de sempre continuam.
     --------------------------------------------------------------- */
  function setupCaminho(projects) {
    var box = document.querySelector('[data-caminho]');
    if (!box || reduce || !projects.length) return;
    var nav = navigator;
    if (nav.connection && nav.connection.saveData) return;
    if (nav.deviceMemory && nav.deviceMemory < 2) return;
    try {
      var c = document.createElement('canvas');
      var ctx = c.getContext('webgl2') || c.getContext('webgl');
      if (!ctx) return;
      var lose = ctx.getExtension('WEBGL_lose_context');
      if (lose) lose.loseContext();
    } catch (e) { return; }

    root.classList.add('caminho');
    var css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = new URL('caminho.css', BASE).href;
    document.head.appendChild(css);

    function desistir(err) {
      if (err) console.warn('[projetos] caminho indisponível, usando os cards.', err);
      root.classList.remove('caminho');
      box.hidden = true;
      if (lenis && typeof lenis.resize === 'function') lenis.resize();
    }
    import(new URL('caminho.js', BASE).href)
      .then(function (mod) {
        var caminho = mod.criarCaminho({
          raiz: box,
          projetos: projects,
          abrir: function (i, source) { if (openCase) openCase(i, source); },
          whatsapp: waLink(GENERIC_MSG),
          rolar: function (y) {
            if (lenis && typeof lenis.scrollTo === 'function') lenis.scrollTo(y, { duration: 2.4 });
            else window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
          }
        });
        if (!caminho) desistir();
      })
      .catch(desistir);
  }

  function loadLenis() {
    var s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/lenis@1.1.20/dist/lenis.min.js';
    s.async = true;
    s.onload = function () {
      if (typeof window.Lenis !== 'function') return;
      try {
        lenis = new window.Lenis({ lerp: 0.1, smoothWheel: true, wheelMultiplier: 1, autoRaf: false });
        if (root.classList.contains('sheet-open')) lenis.stop();
      } catch (e) { lenis = null; }
    };
    document.head.appendChild(s);
  }

  function setupAnchors() {
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a[href^="#"]');
      if (!a) return;
      var id = a.getAttribute('href');
      var target = id === '#topo' ? document.body : document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(id === '#topo' ? 0 : target, { duration: 1.4 });
      else target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      if (id !== '#topo' && target.focus) target.focus({ preventScroll: true });
      history.replaceState(null, '', location.pathname + location.search + (id === '#topo' ? '' : id));
    });
  }

  /* ---------------------------------------------------------------
     WebGL: só em computador capaz; qualquer falha volta ao CSS
     --------------------------------------------------------------- */
  function canUseWebGL() {
    if (window.innerWidth < 1024) return false;
    var nav = navigator;
    if (nav.connection && nav.connection.saveData) return false;
    if (nav.deviceMemory && nav.deviceMemory < 4) return false;
    if (nav.hardwareConcurrency && nav.hardwareConcurrency < 4) return false;
    try {
      var c = document.createElement('canvas');
      var ctx = c.getContext('webgl2') || c.getContext('webgl');
      if (!ctx) return false;
      var lose = ctx.getExtension('WEBGL_lose_context');
      if (lose) lose.loseContext();
      return true;
    } catch (e) {
      return false;
    }
  }

  function startWebGL(cards) {
    var frameEl = document.querySelector('[data-frame]');
    import(new URL('webgl.js', BASE).href)
      .then(function (mod) {
        gl = mod.createGL({
          cards: cards.map(function (c) { return { el: c.el, media: c.media, img: c.img, i: c.p.i }; }),
          frame: frameEl ? {
            el: frameEl,
            base: frameEl.querySelector('.index__default'),
            previews: Array.prototype.slice.call(frameEl.querySelectorAll('.index__preview'))
          } : null,
          onLost: stopWebGL
        });
        root.classList.add('webgl');
      })
      .catch(function (err) {
        console.warn('[projetos] WebGL indisponível, usando a versão em CSS.', err);
        stopWebGL();
      });
  }

  function stopWebGL() {
    if (gl && gl.destroy) { try { gl.destroy(); } catch (e) { /* já perdido */ } }
    gl = null;
    root.classList.remove('webgl');
    document.querySelectorAll('.gl-on').forEach(function (n) { n.classList.remove('gl-on'); });
  }

  /* ---------------------------------------------------------------
     Cursor com rótulo ("Ver projeto", "Ver")
     --------------------------------------------------------------- */
  function makeCursor() {
    var node = document.querySelector('[data-cursor-el]');
    var label = document.querySelector('[data-cursor-label]');
    if (!node) return null;
    var x = -200, y = -200, tx = -200, ty = -200, s = 0.1, ts = 0.1;
    var seen = false;

    function setState(target) {
      if (root.classList.contains('sheet-open')) return;
      var tagged = target && target.closest ? target.closest('[data-cursor]') : null;
      var link = target && target.closest ? target.closest('a, button, [role="button"]') : null;
      var dark = target && target.closest ? target.closest('[data-ink="dark"]') : null;
      node.classList.toggle('is-dark', !!dark && !tagged);
      if (tagged) {
        label.textContent = tagged.dataset.cursor;
        node.classList.add('is-label');
        ts = tagged.dataset.cursor.length > 4 ? 1 : 0.78;
      } else {
        node.classList.remove('is-label');
        ts = link ? 0.42 : 0.1;
      }
      node.classList.toggle('is-link', !!link && !tagged);
    }

    return {
      start: function () {
        root.classList.add('has-cursor');
        window.addEventListener('pointermove', function (e) {
          if (e.pointerType && e.pointerType !== 'mouse') return;
          tx = e.clientX; ty = e.clientY;
          if (!seen) { x = tx; y = ty; seen = true; }
          node.classList.add('is-visible');
        }, { passive: true });
        document.addEventListener('pointerover', function (e) { setState(e.target); });
        document.documentElement.addEventListener('pointerleave', function () { node.classList.remove('is-visible'); });
        window.addEventListener('blur', function () { node.classList.remove('is-visible'); });
        var dlg = document.getElementById('projeto');
        if (dlg) {
          new MutationObserver(function () {
            var open = dlg.hasAttribute('open');
            root.classList.toggle('has-cursor', !open);
            if (open) node.classList.remove('is-visible', 'is-label');
          }).observe(dlg, { attributes: true, attributeFilter: ['open'] });
        }
      },
      update: function () {
        x += (tx - x) * 0.24;
        y += (ty - y) * 0.24;
        s += (ts - s) * 0.2;
        node.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) scale(' + s.toFixed(3) + ')';
      }
    };
  }

  /* ---------------------------------------------------------------
     Dados estruturados da lista (para o Google)
     --------------------------------------------------------------- */
  function injectItemList(projects) {
    if (!projects.length) return;
    var data = {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'Projetos da Amarus Freire',
      itemListElement: projects.map(function (p, k) {
        var item = {
          '@type': 'CreativeWork',
          name: p.cliente + (p.titulo ? ' — ' + p.titulo : ''),
          genre: p.categoria,
          image: p.capa,
          creator: { '@type': 'Organization', name: 'Amarus Freire' }
        };
        if (p.ano) item.dateCreated = String(p.ano);
        if (p.descricao) item.description = p.descricao;
        if (p.cidade) item.locationCreated = { '@type': 'Place', name: p.cidade + ', PR' };
        if (p.link) item.url = p.link;
        return { '@type': 'ListItem', position: k + 1, item: item };
      })
    };
    var s = document.createElement('script');
    s.type = 'application/ld+json';
    s.textContent = JSON.stringify(data);
    document.head.appendChild(s);
  }
  /* ---------------------------------------------------------------
     Rodapé (o mesmo da página inicial): as duas frases sobem ao aparecer
     --------------------------------------------------------------- */
  function setupFooter() {
    var lines = document.querySelectorAll('.site-footer [data-reveal]');
    if (!lines.length) return;
    if (reduce || !('IntersectionObserver' in window)) {
      lines.forEach(function (n) { n.classList.add('is-in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('is-in');
        io.unobserve(en.target);
      });
    }, { threshold: 0.3, rootMargin: '0px 0px -10% 0px' });
    lines.forEach(function (n) { io.observe(n); });
  }

  /* ---------------------------------------------------------------
     Início (no fim do arquivo, depois de todas as declarações)
     --------------------------------------------------------------- */
  try {
    run();
  } catch (err) {
    console.error('[projetos] erro ao montar a página:', err);
    root.classList.remove('motion');
  }
})();
