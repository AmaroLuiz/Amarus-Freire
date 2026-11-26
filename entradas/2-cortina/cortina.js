/* =================================================================
   ENTRADA 2 · CORTINA — GSAP.
   1. AMARUS / FREIRE entram letra a letra, girando de baixo.
   2. A linha entre as duas palavras carrega; embaixo, o que fazemos
      troca de palavra e o contador sobe.
   3. Carregou: AMARUS sai por cima, FREIRE por baixo, a linha abre em
      colunas azuis que cobrem a tela e sobem uma a uma, revelando a
      página.
   ================================================================= */
(function () {
  "use strict";
  var E = window.Entrada;
  var raiz = document.getElementById("cortina");
  function acabar() {
    if (raiz.parentNode) raiz.parentNode.removeChild(raiz);
  }
  if (!window.gsap || E.parado) {
    E.progresso(300, function () {}).then(function () { E.revelarAbertura(); acabar(); });
    return;
  }

  /* separa as palavras em letras */
  raiz.querySelectorAll("[data-split]").forEach(function (el) {
    var txt = el.textContent.trim();
    el.textContent = "";
    el.setAttribute("aria-label", txt);
    txt.split("").forEach(function (c) {
      var s = document.createElement("span");
      s.className = "ch";
      s.textContent = c;
      el.appendChild(s);
    });
  });
  var rows = raiz.querySelectorAll(".c__row");
  var cima = rows[0].querySelectorAll(".ch");
  var baixo = rows[1].querySelectorAll(".ch");
  var linha = raiz.querySelector(".c__linha b");
  var trilho = raiz.querySelector(".c__linha");
  var num = raiz.querySelector("[data-n]");
  var cols = raiz.querySelectorAll(".c__cols i");
  var palavras = raiz.querySelectorAll(".c__janela span");
  var ui = raiz.querySelectorAll(".c__top, .c__bottom");

  /* ---------- 1. o nome entra ---------- */
  gsap.set(ui, { autoAlpha: 0 });
  var entrada = gsap.timeline({ defaults: { ease: "expo.out" } })
    .from(cima, { yPercent: 115, rotationX: -95, duration: 1.4, stagger: 0.055 })
    .from(baixo, { yPercent: -115, rotationX: 95, duration: 1.4, stagger: { each: 0.055, from: "end" } }, 0.08)
    .from(trilho, { scaleX: 0, duration: 1.2, ease: "expo.inOut" }, 0.15)
    .to(ui, { autoAlpha: 1, duration: 0.8, ease: "power2.out" }, 0.5);

  /* ---------- 2. o que fazemos troca de palavra ---------- */
  var ticker = gsap.timeline({ repeat: -1, delay: 0.6 });
  for (var i = 1; i < palavras.length; i++) {
    ticker.to(palavras, { yPercent: -100 * i, duration: 0.55, ease: "expo.inOut" }, "+=0.35");
  }
  ticker.set(palavras, { yPercent: 0 });

  var carregado = E.progresso(2800, function (p) {
    gsap.set(linha, { scaleX: p });
    num.textContent = String(Math.round(p * 100)).padStart(3, "0");
  });

  /* espera o carregamento e o fim da entrada do nome */
  Promise.all([carregado, new Promise(function (r) { entrada.eventCallback("onComplete", r); })])
    .then(sair);

  /* ---------- 3. a cortina ---------- */
  function sair() {
    var r = trilho.getBoundingClientRect();
    var meio = (r.top + r.height / 2) / innerHeight;  /* as colunas abrem a partir da linha */
    gsap.set(cols, { transformOrigin: "50% " + (meio * 100).toFixed(2) + "%" });

    var tl = gsap.timeline({ onComplete: acabar });
    tl.to(cima, { yPercent: -115, rotationX: 70, duration: 0.8, ease: "power3.in", stagger: 0.035 }, 0)
      .to(baixo, { yPercent: 115, rotationX: -70, duration: 0.8, ease: "power3.in", stagger: { each: 0.035, from: "end" } }, 0)
      .to(ui, { autoAlpha: 0, duration: 0.4, ease: "power1.in" }, 0)
      .add(function () { ticker.kill(); }, 0.4)
      .to(trilho, { scaleY: 3, duration: 0.3, ease: "power2.in" }, 0.45)
      .to(cols, { scaleY: 1, duration: 0.9, ease: "expo.inOut", stagger: { each: 0.05, from: "center" } }, 0.62)
      .set(trilho, { autoAlpha: 0 }, 0.95)
      .set(raiz.querySelector(".c__noite"), { autoAlpha: 0 }, 1.6)
      .set(cols, { transformOrigin: "50% 0%" }, 1.6)
      .add(function () { E.revelarAbertura(180); }, 1.6)
      .to(cols, { scaleY: 0, duration: 1.05, ease: "expo.inOut", stagger: { each: 0.06, from: "start" } }, 1.62);
  }
})();
