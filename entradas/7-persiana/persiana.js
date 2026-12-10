/* =================================================================
   ENTRADA 7 · PERSIANA — GSAP.
   1. As faixas entram de lados alternados: primeiro o azul, depois a
      noite por cima (a mesma profundidade da Cortina).
   2. Os nomes correm em sentidos alternados; quanto mais carrega,
      mais devagar. O selo azul no centro conta.
   3. Carregou: as faixas freiam e param, o selo some e cada faixa sai
      para o lado em que corria — a noite, e logo atrás o azul.
   ================================================================= */
(function () {
  "use strict";
  var E = window.Entrada;
  var raiz = document.getElementById("persiana");
  function acabar() { if (raiz.parentNode) raiz.parentNode.removeChild(raiz); }
  if (!window.gsap || E.parado) {
    E.progresso(300, function () {}).then(function () { E.revelarAbertura(); acabar(); });
    return;
  }
  gsap.registerPlugin(CustomEase);
  CustomEase.create("af", "M0,0 C0.8,0 0.12,1 1,1");

  /* monta as faixas: duas metades iguais, para o laço não ter emenda */
  raiz.querySelectorAll(".pr__track").forEach(function (t) {
    var grupo;
    if (t.hasAttribute("data-meio")) {
      grupo = "<span>Amarus <b>Freire</b><i>✦</i></span>";
    } else {
      grupo = t.dataset.txt.split("|").map(function (w) { return "<span>" + w + "<i>✦</i></span>"; }).join("");
    }
    var metade = grupo + grupo + grupo;
    t.innerHTML = metade + metade;
  });

  var rows = Array.prototype.slice.call(raiz.querySelectorAll(".pr__row"));
  var noites = rows.map(function (r) { return r.querySelector(".pr__noite"); });
  var azuis = rows.map(function (r) { return r.querySelector(".pr__azul"); });
  var tracks = rows.map(function (r) { return r.querySelector(".pr__track"); });
  var selo = raiz.querySelector(".pr__selo");
  var num = raiz.querySelector("[data-n]");
  var ui = raiz.querySelectorAll(".pr__top, .pr__base");
  var lado = function (i) { return i % 2 ? 1 : -1; };   /* pares correm para a esquerda */

  /* ---------- as faixas correm ---------- */
  var lacos = tracks.map(function (t, i) {
    var meio = rows[i].classList.contains("pr__row--meio");
    var dur = meio ? 26 : 16 + i * 1.7;
    return lado(i) < 0
      ? gsap.fromTo(t, { xPercent: 0 }, { xPercent: -50, duration: dur, ease: "none", repeat: -1 })
      : gsap.fromTo(t, { xPercent: -50 }, { xPercent: 0, duration: dur, ease: "none", repeat: -1 });
  });
  lacos.forEach(function (l) { l.timeScale(2.4); });

  /* ---------- 1. entrada ---------- */
  gsap.set(selo, { scale: 0, rotate: -12 });
  gsap.set(ui, { autoAlpha: 0 });
  var entrada = gsap.timeline();
  rows.forEach(function (r, i) {
    var de = { xPercent: -100 * lado(i) };
    entrada.from(azuis[i], { xPercent: de.xPercent, duration: 1.0, ease: "af" }, Math.abs(i - 3) * 0.07)
      .from(noites[i], { xPercent: de.xPercent, duration: 1.1, ease: "af" }, 0.14 + Math.abs(i - 3) * 0.07);
  });
  entrada.to(selo, { scale: 1, rotate: 0, duration: 0.9, ease: "back.out(1.8)" }, 0.9)
    .to(ui, { autoAlpha: 1, duration: 0.6 }, 0.9);

  /* ---------- 2. carregando: as faixas freiam ---------- */
  var carregado = E.progresso(2800, function (p) {
    num.textContent = String(Math.round(p * 100)).padStart(3, "0");
    lacos.forEach(function (l) { l.timeScale(2.4 - p * 1.9); });
  });

  Promise.all([carregado, new Promise(function (r) { entrada.eventCallback("onComplete", r); })]).then(sair);

  /* ---------- 3. a persiana abre ---------- */
  function sair() {
    var tl = gsap.timeline({ onComplete: acabar });
    lacos.forEach(function (l) { tl.to(l, { timeScale: 0, duration: 0.9, ease: "power2.out" }, 0); });
    tl.to(selo, { scale: 1.12, duration: 0.25, ease: "power2.out" }, 0.05)
      .to(selo, { scale: 0, rotate: 10, duration: 0.45, ease: "back.in(2)" }, 0.35)
      .to(ui, { autoAlpha: 0, duration: 0.35 }, 0.35);
    var ordem = [3, 2, 4, 1, 5, 0, 6];   /* do meio para as bordas */
    ordem.forEach(function (i, k) {
      var t0 = 0.75 + k * 0.06;
      tl.to(noites[i], { xPercent: 100 * lado(i), duration: 1.05, ease: "af" }, t0)
        .to(azuis[i], { xPercent: 100 * lado(i), duration: 1.05, ease: "af" }, t0 + 0.16);
    });
    /* o fundo de papel some quando as faixas começam a sair; o título sobe enquanto elas abrem */
    tl.set(raiz, { backgroundColor: "transparent" }, 0.74)
      .add(function () { E.revelarAbertura(420); }, 0.74);
  }
})();
