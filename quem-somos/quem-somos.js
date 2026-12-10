/* =================================================================
   /quem-somos: Amarus Freire
   1. A equipe: nomes, links diretos e o tamanho dos nomes
   2. A mensagem do WhatsApp que se monta pelo caminho
   3. O AF em pontos (canvas), que reage ao mouse, ao dedo e à inclinação
   4. Rodapé (frases e ano)
   5. Google Analytics: evento "click_whatsapp"
   6. Movimento (GSAP + ScrollTrigger, os mesmos da página inicial)
   ================================================================= */
(function () {
  'use strict';

  var root = document.documentElement;
  var WA = 'https://wa.me/5544920011084';
  var MENSAGEM_PADRAO = 'Olá! Vi a página Quem somos da Amarus Freire e quero conversar sobre um projeto para a minha empresa.';
  var parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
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
      for (var d = h.closest('.person--small') ? 2 : 0; d < degraus.length; d++) {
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
     O visitante toca nos serviços (Serviços) e na cidade (Região);
     o fechamento mostra a mensagem pronta, endereçada a quem faz.
     ----------------------------------------------------------------- */
  var estado = { servicos: [], cidade: null };

  var el = {
    texto: document.querySelector('[data-msg-text]'),
    para: document.querySelector('[data-msg-to]'),
    proximo: document.querySelector('[data-msg-next]'),
    palavra: document.querySelector('[data-msg-word]'),
    botao: document.querySelector('[data-msg-button]'),
    limpar: document.querySelector('[data-reset]'),
    status: document.querySelector('[data-status-text]'),
    statusLink: document.querySelector('[data-status-link]'),
    links: $('[data-msg-link]'),
    servicos: $('.tile--svc'),
    cidades: $('[data-city]')
  };

  /* a palavra da faixa ocupa a largura toda, sem passar de 26,5% da tela */
  function ajustarPalavra() {
    if (!el.palavra || !el.botao) return;
    var caixa = el.palavra.parentNode;
    var cs = getComputedStyle(el.botao);
    var livre = el.botao.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    var porPx = largura(el.palavra.textContent, 100, -0.06) / 100;
    if (!livre || !porPx) return;
    caixa.style.fontSize = Math.floor(Math.min(window.innerWidth * 0.265, livre * 0.98 / porPx)) + 'px';
  }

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

  function atualizar() {
    var m = montar();
    var href = WA + '?text=' + encodeURIComponent(m.texto);
    el.links.forEach(function (a) { a.href = href; });

    var escolheu = estado.servicos.length || estado.cidade;
    if (el.texto) el.texto.textContent = m.texto;
    if (el.para) el.para.textContent = m.para ? 'Sua mensagem para ' + m.para + ':' : (escolheu ? 'Sua mensagem:' : 'Mensagem pronta:');
    if (el.proximo) el.proximo.textContent = m.para ? 'Mandar para ' + m.para + ' no WhatsApp, com a mensagem pronta.' : 'Abre o WhatsApp com essa mensagem pronta.';
    if (el.limpar) el.limpar.hidden = !escolheu;

    /* a palavra enorme da faixa vira o nome de quem vai receber */
    if (el.palavra) {
      var nova = m.nomes.length === 1 ? m.nomes[0] : (m.nomes.length > 1 ? 'Equipe' : 'Mandar');
      if (el.palavra.textContent !== nova) {
        el.palavra.textContent = nova;
        ajustarPalavra();
        if (window.gsap && root.classList.contains('motion-ready')) {
          window.gsap.fromTo(el.palavra, { yPercent: 105 }, { yPercent: 0, duration: 0.7, ease: 'expo.out', overwrite: true });
        }
      }
    }

    var n = estado.servicos.length;
    if (el.status) {
      el.status.textContent = n === 0
        ? (estado.cidade ? 'Nenhum serviço ainda; a sua cidade já está na mensagem.' : 'Nenhum serviço na mensagem ainda.')
        : (n === 1 ? '1 serviço na sua mensagem' : n + ' serviços na sua mensagem') + (m.para ? ', para ' + m.para + '.' : '.');
    }
    if (el.statusLink) el.statusLink.hidden = !escolheu;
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

  el.cidades.forEach(function (btn) {
    var nota = btn.querySelector('[data-city-note]');
    if (nota) nota.setAttribute('data-original', nota.textContent);
    btn.addEventListener('click', function () {
      var cidade = btn.getAttribute('data-city');
      estado.cidade = estado.cidade === cidade ? null : cidade;
      el.cidades.forEach(function (b) {
        var on = b.getAttribute('data-city') === estado.cidade;
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
        var n = b.querySelector('[data-city-note]');
        if (n) n.textContent = on ? 'sua cidade' : (n.getAttribute('data-original') || '');
      });
      atualizar();
    });
  });

  if (el.limpar) {
    el.limpar.addEventListener('click', function () {
      estado.servicos = [];
      estado.cidade = null;
      el.servicos.forEach(function (li) { marcarServico(li, false); });
      el.cidades.forEach(function (b) {
        b.setAttribute('aria-pressed', 'false');
        var n = b.querySelector('[data-city-note]');
        if (n) n.textContent = n.getAttribute('data-original') || '';
      });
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
     3. O AF EM PONTOS
     Os pontos são tirados do próprio desenho do logo (o <svg> da
     abertura), em duas camadas com profundidade, e ligados como a
     constelação da página inicial. O mouse afasta os pontos e gira o
     logo; no celular, o dedo e a inclinação do aparelho fazem o mesmo.
     Ao rolar, o AF se desfaz de volta na constelação.
     ----------------------------------------------------------------- */
  var af = (function () {
    var canvas = document.querySelector('[data-af]');
    var caixa = document.querySelector('[data-af-box]');
    var hero = document.querySelector('.hero');
    if (!canvas || !caixa || !hero || !canvas.getContext || typeof Path2D === 'undefined') return null;
    var ctx = canvas.getContext('2d');
    if (!ctx) return null;
    var tracos = caixa.querySelectorAll('path');
    if (tracos.length < 2) return null;

    var toque = matchMedia('(pointer: coarse)').matches;
    var celular = toque || window.innerWidth < 768;
    var N = celular ? 680 : 1500;
    var VIZ = celular ? 0.068 : 0.046;   /* raio das ligações, em alturas do logo */
    var PROF = 0.075;                     /* meia espessura do logo */
    var F = 2.4;                          /* distância da câmera */

    var mx = new Float32Array(N), my = new Float32Array(N), mz = new Float32Array(N);
    var pc = new Uint8Array(N), cor = new Uint8Array(N);
    var sx = new Float32Array(N), sy = new Float32Array(N);
    var atraso = new Float32Array(N), raio = new Float32Array(N);
    var ox = new Float32Array(N), oy = new Float32Array(N), vx = new Float32Array(N), vy = new Float32Array(N);
    var X = new Float32Array(N), Y = new Float32Array(N), K = new Float32Array(N);
    var pares = new Uint16Array(0);

    /* --- 1º passo: os pontos, tirados do próprio desenho do logo --- */
    function amostrar() {
      var VBX = 152, VBY = 170, VBW = 711, VBH = 616;
      var ah = 150, esc = ah / VBH, aw = Math.ceil(VBW * esc);
      var off = document.createElement('canvas');
      off.width = aw; off.height = ah;
      var o = off.getContext('2d', { willReadFrequently: true });
      o.setTransform(esc, 0, 0, esc, -VBX * esc, -VBY * esc);
      o.fillStyle = '#ff0000'; o.fill(new Path2D(tracos[0].getAttribute('d')));
      o.fillStyle = '#00ff00'; o.fill(new Path2D(tracos[1].getAttribute('d')));
      var px = o.getImageData(0, 0, aw, ah).data;
      /* um mapa de peças (0 vazio, 1 a peça clara, 2 o triângulo azul) */
      var total = aw * ah, mapa = new Uint8Array(total), i, q;
      for (i = 0, q = 0; i < total; i++, q += 4) if (px[q + 3] >= 140) mapa[i] = px[q] > px[q + 1] ? 1 : 2;
      /* borda: o vizinho é vazio ou da outra peça (o desenho tem folga nas margens) */
      var miolo = [], borda = [];
      for (var y = 1; y < ah - 1; y++) {
        for (var x = 1, k = y * aw + 1; x < aw - 1; x++, k++) {
          var p = mapa[k];
          if (!p) continue;
          if (mapa[k + 1] !== p || mapa[k - 1] !== p || mapa[k + aw] !== p || mapa[k - aw] !== p) borda.push(x, y, p);
          else miolo.push(x, y, p);
        }
      }
      var nBorda = Math.round(N * 0.4);
      for (i = 0; i < N; i++) {
        var deBorda = i < nBorda;
        var fonte = deBorda ? borda : miolo;
        var j = Math.floor(Math.random() * (fonte.length / 3)) * 3;
        var qx = fonte[j] + Math.random() - 0.5, qy = fonte[j + 1] + Math.random() - 0.5;
        q = fonte[j + 2];
        mx[i] = (qx - aw / 2) / ah;
        my[i] = (qy - ah / 2) / ah;
        var zoff = q === 2 ? -0.07 : 0.0;     /* o triângulo azul fica na frente */
        mz[i] = (deBorda ? (Math.random() * 2 - 1) * PROF : (Math.random() < 0.5 ? -PROF : PROF)) + zoff;
        pc[i] = q;
        cor[i] = q === 2 ? (Math.random() < 0.55 ? 2 : 3) : 1;
        sx[i] = Math.random();
        sy[i] = Math.random();
        atraso[i] = Math.random() * 0.55 + (my[i] + 0.5) * 0.35;
        raio[i] = (deBorda ? 1.15 : 0.9) + Math.random() * 0.75;
      }
    }

    /* --- 2º passo: as ligações, entre vizinhos próximos (grade de busca) --- */
    function ligar() {
      var grade = {}, cel = VIZ, i, t;
      /* chave numérica da célula (as coordenadas do logo ficam bem dentro de ±50 células) */
      var chave = function (a, b, c) { return (a + 50) * 10000 + (b + 50) * 100 + (c + 50); };
      for (i = 0; i < N; i++) {
        var k = chave(Math.floor(mx[i] / cel), Math.floor(my[i] / cel), Math.floor(mz[i] / cel));
        (grade[k] || (grade[k] = [])).push(i);
      }
      var lista2 = [];
      var LIG = celular ? 2 : 3;
      var perto = [];
      for (i = 0; i < N; i++) {
        var gx = Math.floor(mx[i] / cel), gy = Math.floor(my[i] / cel), gz = Math.floor(mz[i] / cel);
        perto.length = 0;
        for (var a = -1; a <= 1; a++) for (var bb = -1; bb <= 1; bb++) for (var c = -1; c <= 1; c++) {
          var lista = grade[chave(gx + a, gy + bb, gz + c)];
          if (!lista) continue;
          for (t = 0; t < lista.length; t++) {
            var jj = lista[t];
            if (jj <= i || pc[jj] !== pc[i]) continue;
            var dx = mx[i] - mx[jj], dy = my[i] - my[jj], dz = mz[i] - mz[jj];
            var d2 = dx * dx + dy * dy + dz * dz;
            if (d2 < VIZ * VIZ) perto.push(d2, jj);
          }
        }
        var usados = 0;
        while (perto.length && usados < LIG) {
          var menor = 0;
          for (t = 2; t < perto.length; t += 2) if (perto[t] < perto[menor]) menor = t;
          lista2.push(i, perto[menor + 1]);
          perto.splice(menor, 2);
          usados++;
        }
      }
      pares = new Uint16Array(lista2);
    }

    /* --- a constelação de fundo, a mesma da página inicial --- */
    var M = celular ? 26 : 54;
    var fx = new Float32Array(M), fy = new Float32Array(M), fvx = new Float32Array(M), fvy = new Float32Array(M);
    for (var i = 0; i < M; i++) {
      fx[i] = Math.random(); fy[i] = Math.random();
      fvx[i] = (Math.random() - 0.5) * 0.00012; fvy[i] = (Math.random() - 0.5) * 0.00012;
    }

    /* --- medidas --- */
    var W = 0, H = 0, DPR = Math.min(window.devicePixelRatio || 1, celular ? 1.6 : 2);
    var CX = 0, CY = 0, S = 0;
    function medir() {
      var r = hero.getBoundingClientRect();
      var c = caixa.getBoundingClientRect();
      W = Math.round(r.width); H = Math.round(r.height);
      canvas.width = Math.round(W * DPR);
      canvas.height = Math.round(H * DPR);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      S = c.height;
      CX = c.left - r.left + c.width / 2;
      CY = c.top - r.top + c.height / 2;
    }

    /* --- mão, dedo e inclinação --- */
    var mao = { x: -9999, y: -9999, ativa: false, ate: 0 };
    var giro = { y: 0, x: 0, alvoY: 0, alvoX: 0 };
    var inclinou = 0;
    function posicao(cx, cy) {
      var r = canvas.getBoundingClientRect();
      mao.x = cx - r.left; mao.y = cy - r.top;
      mao.ativa = true;
      giro.alvoY = Math.max(-1, Math.min(1, (mao.x - CX) / (W * 0.5))) * 0.55;
      giro.alvoX = Math.max(-1, Math.min(1, (mao.y - CY) / (H * 0.5))) * -0.32;
    }
    if (!toque) {
      window.addEventListener('mousemove', function (e) { posicao(e.clientX, e.clientY); acordar(); }, { passive: true });
      document.addEventListener('mouseleave', function () { mao.ativa = false; giro.alvoX = giro.alvoY = 0; });
    }
    hero.addEventListener('touchstart', function (e) { var t = e.touches[0]; if (t) posicao(t.clientX, t.clientY); acordar(); }, { passive: true });
    hero.addEventListener('touchmove', function (e) { var t = e.touches[0]; if (t) posicao(t.clientX, t.clientY); }, { passive: true });
    hero.addEventListener('touchend', function () { mao.ate = performance.now() + 350; }, { passive: true });

    function inclinar(e) {
      if (e.gamma == null) return;
      inclinou = performance.now();
      if (mao.ativa) return;
      giro.alvoY = Math.max(-1, Math.min(1, e.gamma / 28)) * 0.6;
      giro.alvoX = Math.max(-1, Math.min(1, ((e.beta || 45) - 45) / 30)) * -0.35;
    }
    window.addEventListener('deviceorientation', inclinar, { passive: true });
    /* iPhone: a inclinação só funciona depois que a pessoa toca no logo */
    if (toque && window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === 'function') {
      var pediu = false;
      hero.addEventListener('click', function (e) {
        if (pediu) return;
        var c = caixa.getBoundingClientRect();
        if (e.clientX < c.left || e.clientX > c.right || e.clientY < c.top || e.clientY > c.bottom) return;
        pediu = true;
        DeviceOrientationEvent.requestPermission().catch(function () {});
      });
    }

    /* --- o desenho de cada quadro --- */
    var inicio = -1, saida = 0, rodando = false, visivel = true, montado = parado;
    var CORES = ['', '245,247,250', '21,94,231', '110,156,245'];

    function quadro(agora) {
      rodando = false;
      if (inicio < 0) inicio = agora;
      var tempo = (agora - inicio) / 1000;
      if (mao.ate && agora > mao.ate) { mao.ativa = false; mao.ate = 0; if (performance.now() - inclinou > 1500) giro.alvoX = giro.alvoY = 0; }

      var balanco = parado ? 0 : Math.sin(tempo * 0.5) * 0.2;
      giro.y += (giro.alvoY + balanco + saida * 1.1 - giro.y) * 0.06;
      giro.x += (giro.alvoX + (parado ? 0 : Math.sin(tempo * 0.37) * 0.05) - giro.x) * 0.06;
      var cyR = Math.cos(giro.y), syR = Math.sin(giro.y), cxR = Math.cos(giro.x), sxR = Math.sin(giro.x);

      var sai = saida * saida * (3 - 2 * saida);
      var RAIO = S * 0.24, R2 = RAIO * RAIO;
      var montando = false;

      for (var i = 0; i < N; i++) {
        var x1 = mx[i] * cyR + mz[i] * syR;
        var z1 = -mx[i] * syR + mz[i] * cyR;
        var y1 = my[i] * cxR - z1 * sxR;
        var z2 = my[i] * sxR + z1 * cxR;
        var k = F / (F + z2);
        var px1 = CX + x1 * S * k, py1 = CY + y1 * S * k;

        var a = montado ? 1 : Math.max(0, Math.min(1, (tempo - atraso[i]) / 1.5));
        if (a < 1) montando = true;
        a = a === 1 ? 1 : 1 - Math.pow(2, -10 * a);
        var mix = a * (1 - sai);
        var qx = sx[i] * W, qy = sy[i] * H - sai * H * 0.12;
        var xx = qx + (px1 - qx) * mix, yy = qy + (py1 - qy) * mix;

        if (!parado) {
          if (mao.ativa) {
            var dx = xx - mao.x, dy = yy - mao.y, d2 = dx * dx + dy * dy;
            if (d2 < R2) {
              var d = Math.sqrt(d2) || 1, f = 1 - d / RAIO;
              f = f * f * 2.6;
              vx[i] += dx / d * f; vy[i] += dy / d * f;
            }
          }
          vx[i] = (vx[i] - ox[i] * 0.045) * 0.88;
          vy[i] = (vy[i] - oy[i] * 0.045) * 0.88;
          ox[i] += vx[i]; oy[i] += vy[i];
        }
        X[i] = xx + ox[i]; Y[i] = yy + oy[i]; K[i] = k;
      }
      if (!montando && !montado) montado = true;

      ctx.clearRect(0, 0, W, H);

      /* fundo: a constelação que anda devagar */
      var luz = 1 - sai * 0.4;
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(21,94,231,' + (0.16 * luz) + ')';
      ctx.beginPath();
      var LD = Math.min(W, H) * 0.2, LD2 = LD * LD;
      for (i = 0; i < M; i++) {
        if (!parado) {
          fx[i] += fvx[i]; fy[i] += fvy[i];
          if (fx[i] < 0 || fx[i] > 1) fvx[i] *= -1;
          if (fy[i] < 0 || fy[i] > 1) fvy[i] *= -1;
        }
        for (var j = i + 1; j < M; j++) {
          var ex = (fx[i] - fx[j]) * W, ey = (fy[i] - fy[j]) * H;
          if (ex * ex + ey * ey < LD2) { ctx.moveTo(fx[i] * W, fy[i] * H); ctx.lineTo(fx[j] * W, fy[j] * H); }
        }
      }
      ctx.stroke();
      ctx.fillStyle = 'rgba(170,178,192,' + (0.5 * luz) + ')';
      ctx.beginPath();
      for (i = 0; i < M; i++) { ctx.moveTo(fx[i] * W + 1.3, fy[i] * H); ctx.arc(fx[i] * W, fy[i] * H, 1.3, 0, 6.2832); }
      ctx.fill();

      /* as ligações do logo */
      var fio = Math.max(0, Math.min(1, (tempo - 1.2) / 0.9));
      if (montado) fio = 1;
      fio *= (1 - sai);
      if (fio > 0.01) {
        for (var peca = 1; peca <= 2; peca++) {
          ctx.strokeStyle = peca === 1 ? 'rgba(245,247,250,' + (0.13 * fio) + ')' : 'rgba(110,156,245,' + (0.3 * fio) + ')';
          ctx.beginPath();
          for (var q = 0; q < pares.length; q += 2) {
            var p1 = pares[q], p2 = pares[q + 1];
            if (pc[p1] !== peca) continue;
            ctx.moveTo(X[p1], Y[p1]); ctx.lineTo(X[p2], Y[p2]);
          }
          ctx.stroke();
        }
      }

      /* os pontos: três cores, dois brilhos (o que está atrás é mais apagado) */
      for (var c = 1; c <= 3; c++) {
        for (var frente = 0; frente <= 1; frente++) {
          ctx.fillStyle = 'rgba(' + CORES[c] + ',' + ((frente ? 0.95 : 0.5) * luz) + ')';
          ctx.beginPath();
          for (i = 0; i < N; i++) {
            if (cor[i] !== c || (K[i] > 1) !== !!frente) continue;
            var r = raio[i] * K[i] * (celular ? 1.15 : 1);
            ctx.moveTo(X[i] + r, Y[i]);
            ctx.arc(X[i], Y[i], r, 0, 6.2832);
          }
          ctx.fill();
        }
      }

      if (!parado && visivel && !document.hidden) agendar();
    }

    function agendar() { if (!rodando) { rodando = true; requestAnimationFrame(quadro); } }
    function acordar() { if (visivel && !parado) agendar(); }

    /* o preparo é dividido em duas tarefas curtas, feitas enquanto a tela de
       carregamento ainda está na frente; o desenho começa quando ela sai */
    var pronto = false, pedido = false, iniciado = false;
    var depois = window.requestIdleCallback || function (fn) { return setTimeout(fn, 1); };
    depois(function () {
      amostrar();
      setTimeout(function () {
        ligar();
        pronto = true;
        if (pedido) comecar();
      }, 0);
    }, { timeout: 1500 });
    function iniciar() { pedido = true; if (pronto) comecar(); }
    function comecar() {
      if (iniciado) return;
      iniciado = true;
      medir();
      root.classList.add('af-live');
      agendar();
      new IntersectionObserver(function (e) {
        visivel = e[0].isIntersecting;
        if (visivel) agendar();
      }).observe(hero);
      document.addEventListener('visibilitychange', function () { if (!document.hidden) acordar(); });
      var espera;
      window.addEventListener('resize', function () {
        clearTimeout(espera);
        espera = setTimeout(function () { medir(); agendar(); }, 150);
      });
    }

    return {
      iniciar: iniciar,
      /* 0 com a abertura inteira na tela, 1 quando ela já saiu */
      saida: function (v) { saida = v; if (parado) return; acordar(); }
    };
  })();

  function comecarAbertura(fn) {
    if (document.getElementById('preloader')) window.addEventListener('preloader:done', fn, { once: true });
    else fn();
  }
  if (af) comecarAbertura(af.iniciar);
  else root.classList.add('af-falhou');

  /* -----------------------------------------------------------------
     4. RODAPÉ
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
     5. GOOGLE ANALYTICS: todo botão ou link de WhatsApp da página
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
     6. MOVIMENTO
     Só roda com html.motion (há JavaScript e o visitante não pediu menos
     movimento). Os estados de partida estão no fim de quem-somos.css;
     se o GSAP não carregar, a classe sai e tudo aparece no lugar.
     ----------------------------------------------------------------- */
  window.addEventListener('resize', (function () {
    var t;
    return function () { clearTimeout(t); t = setTimeout(function () { ajustarNomes(); ajustarPalavra(); }, 120); };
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

  /* abertura: o título já está pintado por baixo da tela de carregamento;
     as duas linhas chegam de lados opostos quando ela sai (e se afastam de
     novo quando a página desce) */
  var linhaA = document.querySelector('.hero__title .line--a [data-line]');
  var linhaB = document.querySelector('.hero__title .line--b [data-line]');
  gsap.set(linhaA, { xPercent: -9 });
  gsap.set(linhaB, { xPercent: 9 });
  comecarAbertura(function () {
    gsap.timeline()
      .to([linhaA, linhaB], { xPercent: 0, duration: 1.2, ease: SAI, stagger: 0.1 }, 0.05)
      .fromTo('.hero [data-rise]', { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: SAI, stagger: 0.08 }, 0.4);
  });
  /* ao rolar, as duas linhas do título se afastam e o AF se desfaz */
  gsap.to('.hero__title .line--a', { xPercent: -7, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero__title .line--b', { xPercent: 7, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  ST.create({
    trigger: '.hero', start: 'top top', end: 'bottom 15%',
    onUpdate: function (s) { if (af) af.saida(s.progress); }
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
    /* manifesto: a frase atravessa a tela enquanto o palco segura */
    var manifesto = document.querySelector('[data-manifesto]');
    if (manifesto) {
      var corre = manifesto.querySelector('[data-run]');
      var resto = manifesto.querySelector('[data-rest]');
      var palco = manifesto.querySelector('.manifesto__stage');
      manifesto.setAttribute('data-ready', '');
      var distancia = function () { return Math.max(0, corre.scrollWidth - palco.clientWidth + 2 * parseFloat(getComputedStyle(palco).paddingLeft)); };
      var altura = function () {
        var fator = window.innerWidth < 768 ? 0.85 : 0.5;
        manifesto.style.height = Math.round(window.innerHeight + Math.min(distancia() * fator, window.innerHeight * 1.2)) + 'px';
      };
      altura();
      ST.addEventListener('refreshInit', altura);
      gsap.timeline({ scrollTrigger: { trigger: manifesto, start: 'top top', end: 'bottom bottom', scrub: 0.6, invalidateOnRefresh: true } })
        .fromTo(corre, { x: function () { return window.innerWidth * 0.06; } }, { x: function () { return -distancia(); }, ease: 'none', duration: 1 }, 0)
        .fromTo(resto, { opacity: 0, y: 28 }, { opacity: 1, y: 0, ease: 'power2.out', duration: 0.18 }, 0.74);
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
    /* região: a foto da cidade afasta devagar; a faixa abre; as cidades entram da esquerda */
    var cidade = document.querySelector('.region__img');
    if (cidade) gsap.fromTo(cidade, { scale: 1.2 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.region__view', start: 'top bottom', end: 'bottom 30%', scrub: true } });
    gsap.fromTo('.region__bar', { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1, ease: VIAJA, scrollTrigger: umaVez('.region__view', 'top 70%') });
    gsap.fromTo('.region__title [data-line]', { y: 0, yPercent: 105 }, { yPercent: 0, duration: 0.95, ease: SAI, delay: 0.35, scrollTrigger: umaVez('.region__view', 'top 70%') });
    subir($('.region__bar [data-rise]'), '.region__view', 'top 70%', 0.5);
    gsap.fromTo('.rows__item', { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.9, ease: VIAJA, stagger: 0.07, scrollTrigger: umaVez('.rows', 'top 85%') });
  });
  fila.push(function () {
    /* fechamento: a pergunta sobe linha por linha; a mensagem; a palavra da faixa */
    linhas(document.querySelector('.cta__title'));
    subir($('.cta__top [data-rise]'), '.cta__top', 'top 55%', 0.25);
    linhas(document.querySelector('.cta__band'), 'top 85%');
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
