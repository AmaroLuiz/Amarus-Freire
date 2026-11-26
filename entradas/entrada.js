/* =================================================================
   ENTRADAS — utilidades comuns às três propostas.
   Entrada.progresso(min, aCada) → Promise
     Conta de 0 a 1 em pelo menos `min` ms, segurando em 90% até a
     página terminar de carregar (limite de 6 s). Chama aCada(p).
   Entrada.revelarAbertura()
     Tira html.is-entering e anima a abertura da página.
   ================================================================= */
(function () {
  "use strict";
  var parado = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

  function progresso(min, aCada) {
    return new Promise(function (pronto) {
      var carregou = document.readyState === "complete";
      if (!carregou) {
        window.addEventListener("load", function () { carregou = true; }, { once: true });
        setTimeout(function () { carregou = true; }, 6000);
      }
      if (parado) min = Math.min(min, 300);
      var inicio = performance.now();
      var p = 0;
      (function passo(agora) {
        var t = Math.min(1, (agora - inicio) / min);
        /* curva com pausas curtas, para parecer carregamento de verdade */
        var curva = t - Math.sin(t * Math.PI * 4) * 0.035 * (1 - t);
        var alvo = carregou ? curva : Math.min(0.9, curva);
        p += (alvo - p) * 0.16;
        if (carregou && t >= 1 && p > 0.996) p = 1;
        aCada(p);
        if (p < 1) requestAnimationFrame(passo);
        else pronto();
      })(inicio);
    });
  }

  function revelarAbertura(atraso) {
    atraso = atraso || 0;
    var root = document.documentElement;
    root.classList.remove("is-entering");
    if (parado) return;
    var linhas = document.querySelectorAll(".hero__title .line > span");
    linhas.forEach(function (s, i) {
      s.animate(
        [{ transform: "translateY(112%) rotate(4deg)" }, { transform: "none" }],
        { duration: 1250, delay: atraso + i * 95, easing: EASE, fill: "backwards" }
      );
    });
    document.querySelectorAll("[data-in]").forEach(function (el, i) {
      el.animate(
        [{ opacity: 0, transform: "translateY(16px)" }, { opacity: 1, transform: "none" }],
        { duration: 900, delay: atraso + 320 + i * 70, easing: EASE, fill: "backwards" }
      );
    });
  }

  window.Entrada = { parado: parado, progresso: progresso, revelarAbertura: revelarAbertura };
})();
