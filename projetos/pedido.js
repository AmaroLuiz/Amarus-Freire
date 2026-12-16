/* =================================================================
   Fechamento de /projetos/: o talão de pedido
   - o nome da empresa e os itens marcados viram o link do botão
     (/comecar-projeto/?servico=...&empresa=...&origem=projetos-cta);
   - o carimbo "Anotado" desce no primeiro item marcado;
   - no clique, a folha solta pelo picote antes de seguir.
   Sem JS, o botão continua levando para o configurador.
   ================================================================= */
(function () {
  'use strict';

  var s = document.querySelector('[data-pedido]');
  if (!s) return;

  var talao = s.querySelector('[data-talao]');
  var folha = s.querySelector('[data-folha]');
  var empresa = s.querySelector('[data-pedido-empresa]');
  var ir = s.querySelector('[data-pedido-ir]');
  var qtd = s.querySelector('[data-pedido-qtd]');
  var caixas = Array.prototype.slice.call(s.querySelectorAll('.item input'));
  var calmo = window.matchMedia('(prefers-reduced-motion: reduce)');

  function atualizar() {
    var ids = [], marcados = 0;
    caixas.forEach(function (c) {
      if (!c.checked) return;
      marcados++;
      if (c.value) ids.push(c.value);
    });

    var p = [];
    if (ids.length) p.push('servico=' + ids.join(','));
    var nome = empresa.value.trim().slice(0, 80);
    if (nome) p.push('empresa=' + encodeURIComponent(nome));
    p.push('origem=projetos-cta');
    ir.href = '/comecar-projeto/?' + p.join('&');

    qtd.textContent = marcados === 0 ? 'Seu pedido'
      : marcados === 1 ? '1 item anotado'
      : marcados + ' itens anotados';
    talao.classList.toggle('tem-pedido', marcados > 0);
  }

  caixas.forEach(function (c) { c.addEventListener('change', atualizar); });
  empresa.addEventListener('input', atualizar);
  /* Enter no nome leva para a lista, em vez de não fazer nada */
  empresa.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { e.preventDefault(); caixas[0].focus(); }
  });

  ir.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    atualizar();
    if (calmo.matches) return;
    e.preventDefault();
    var destino = ir.href;
    folha.classList.add('destaca');
    window.setTimeout(function () { window.location.href = destino; }, 520);
  });

  /* voltando pelo histórico, a folha está de novo no bloco */
  window.addEventListener('pageshow', function () {
    folha.classList.remove('destaca');
    atualizar();
  });

  /* entrada: só quando há movimento e o observador existe */
  if (!calmo.matches && 'IntersectionObserver' in window) {
    s.classList.add('pedido--anima');
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        s.classList.add('is-vis');
        io.disconnect();
      });
    }, { threshold: 0.18 });
    io.observe(s);
  }

  atualizar();
})();
