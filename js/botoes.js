/* Botões do site (ver /css/botoes.css).
   17 · Modo grande empresa: o interruptor da chamada final da home muda
   a mensagem que vai pronta para o WhatsApp. */
(function () {
  'use strict';
  var NUMERO = '5544920011084';
  var MSG_LIGADO = 'Olá! Liguei o modo grande empresa no site da Amarus Freire e quero tecnologia de grande empresa no meu negócio.';
  var BALAO_LIGADO = 'Oi! Quero o modo grande empresa ligado aqui.';

  document.querySelectorAll('[data-modo-grande]').forEach(function (chave) {
    var raiz = chave.closest('section') || document;
    var estado = chave.querySelector('[data-modo-estado]');
    var link = raiz.querySelector('[data-modo-link]');
    var balao = raiz.querySelector('[data-modo-balao]');
    var hrefOriginal = link ? link.getAttribute('href') : '';
    var balaoOriginal = balao ? balao.textContent : '';

    chave.addEventListener('click', function () {
      var ligado = chave.getAttribute('aria-checked') !== 'true';
      chave.setAttribute('aria-checked', String(ligado));
      if (estado) estado.textContent = ligado ? 'ligado' : 'desligado';
      if (link) {
        link.setAttribute('href', ligado ? 'https://wa.me/' + NUMERO + '?text=' + encodeURIComponent(MSG_LIGADO) : hrefOriginal);
        link.classList.toggle('is-grande', ligado);
      }
      if (balao) balao.textContent = ligado ? BALAO_LIGADO : balaoOriginal;
    });
  });
})();
