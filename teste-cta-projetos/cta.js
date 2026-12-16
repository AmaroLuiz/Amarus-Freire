/* Laboratório da chamada final de /projetos/ · rodada 2.
   Versão 4 lê preços e nomes de /servicos/dados-servicos.js (o mesmo
   arquivo que alimenta /servicos/ e o configurador): mudou o preço lá,
   muda aqui sozinho. Sem o script, o botão leva ao configurador com o
   site na mesa e nada fica escondido. */
(function () {
  'use strict';

  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reais = function (n) { return 'R$ ' + Math.round(n).toLocaleString('pt-BR'); };

  /* ---------- versão 4: o que entra no projeto e quanto fica ---------- */
  var D = window.SERVICOS;
  var lista = $('[data-pecas]');
  if (D && Array.isArray(D.servicos) && lista) {
    // ids fixos (o arquivo de dados pede para não trocar id depois de
    // publicado); os nomes aqui são a versão "de dono" de cada serviço
    var PECAS = [
      ['sites', 'Site da empresa'],
      ['ecommerce', 'Loja virtual'],
      ['google-business', 'Aparecer no Google Maps'],
      ['identidade-visual', 'Logo e identidade visual'],
      ['automacao-whatsapp', 'Atendimento automático no WhatsApp'],
      ['criacao-conteudo', 'Conteúdo para as redes']
    ];
    var porId = {};
    D.servicos.forEach(function (s) { porId[s.id] = s; });
    var pecas = PECAS.filter(function (p) { return porId[p[0]] && porId[p[0]].preco; });

    var precoDe = function (s) { // igual ao de /comecar-projeto/comecar.js
      var p = s.preco;
      if (p.recorrente) return { once: p.implantacao || 0, mes: p.inicial, rotulo: '' };
      return { once: p.inicial, mes: p.mensalidade ? p.mensalidade.valor : 0, rotulo: p.mensalidade ? p.mensalidade.rotulo : '' };
    };
    var textoPreco = function (v) {
      if (!v.once && v.mes) return reais(v.mes) + ' por mês';
      return reais(v.once) + (v.mes ? ' + ' + reais(v.mes) + '/mês' : '');
    };

    var check = '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-check"/></svg>';
    lista.innerHTML = pecas.map(function (p, i) {
      var v = precoDe(porId[p[0]]);
      return '<button class="peca" type="button" aria-pressed="' + (i === 0) + '" data-peca="' + p[0] + '">' +
        '<span class="peca__caixa">' + check + '</span>' +
        '<span class="peca__nome">' + p[1] + '</span>' +
        '<span class="peca__preco">' + textoPreco(v) + '</span></button>';
    }).join('');

    var total = $('[data-total]'), mes = $('[data-mes]'), ir = $('.c4 [data-ir]');
    var anterior = '';
    var somar = function () {
      var marcadas = $$('.peca[aria-pressed="true"]', lista);
      var once = 0, mensal = 0, rotulos = [];
      marcadas.forEach(function (b) {
        var v = precoDe(porId[b.getAttribute('data-peca')]);
        once += v.once; mensal += v.mes;
        if (v.mes) rotulos.push(v.rotulo);
      });
      var txt = once ? reais(once) : mensal ? reais(mensal) : reais(0);
      if (txt !== anterior && total) {
        total.textContent = txt;
        if (!reduce && anterior) { total.classList.remove('muda'); void total.offsetWidth; total.classList.add('muda'); }
        anterior = txt;
      }
      if (mes) {
        if (!marcadas.length) mes.textContent = 'Marque pelo menos uma peça.';
        else if (!once && mensal) mes.textContent = 'por mês';
        else if (mensal) mes.textContent = '+ ' + reais(mensal) + ' por mês' + (rotulos.length === 1 && rotulos[0] ? ' de ' + rotulos[0] : '');
        else mes.textContent = 'pagamento único, dividido por etapa';
      }
      if (ir) {
        var ids = marcadas.map(function (b) { return b.getAttribute('data-peca'); });
        ir.setAttribute('href', '/comecar-projeto/?' + (ids.length ? 'servico=' + ids.join(',') + '&' : '') + 'origem=projetos-cta');
      }
    };
    lista.addEventListener('click', function (e) {
      var b = e.target.closest('.peca');
      if (!b) return;
      b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'));
      somar();
    });
    somar();
  }

  /* ---------- entradas: cada parte sobe uma vez, em sequência ---------- */
  var itens = $$('[data-entra]');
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
  // versão 6: as frases dos dois lados se alternam, como numa conversa
  var voce = $$('.c6__campo--voce [data-entra]'), gente = $$('.c6__campo--gente [data-entra]');
  var ordem = [], i;
  for (i = 0; i < Math.max(voce.length, gente.length); i++) {
    if (voce[i]) ordem.push(voce[i]);
    if (gente[i]) ordem.push(gente[i]);
  }
  if (matchMedia('(min-width: 900px)').matches) ordem.forEach(function (n, k) { n.style.setProperty('--d', k + 2); });

  var io = new IntersectionObserver(function (en) {
    en.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('dentro');
      io.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -10% 0px' });
  itens.forEach(function (n) { io.observe(n); });
})();
