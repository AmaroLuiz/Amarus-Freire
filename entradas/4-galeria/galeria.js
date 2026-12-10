/* =================================================================
   ENTRADA 4 · GALERIA — GSAP + CustomEase.
   1. AMARUS e FREIRE sobem letra a letra; entre eles abre uma janela.
   2. Na janela, os trabalhos passam como um flip-book, um a cada
      trecho do carregamento; o nome do projeto rola no topo.
   3. A última imagem é Goioerê: ela é uma camada de tela inteira
      recortada no tamanho da janela, então "abrir a janela" é só
      soltar o recorte — sem salto de enquadramento.
   4. A frase sobe; a foto inteira sobe como uma página e revela o site.
   ================================================================= */
(function () {
  "use strict";
  var E = window.Entrada;
  var raiz = document.getElementById("galeria");
  function acabar() { if (raiz.parentNode) raiz.parentNode.removeChild(raiz); }
  if (!window.gsap || E.parado) {
    E.progresso(300, function () {}).then(function () { E.revelarAbertura(); acabar(); });
    return;
  }
  gsap.registerPlugin(CustomEase);
  CustomEase.create("abre", "M0,0 C0.83,0 0.17,1 1,1");
  CustomEase.create("sobe", "M0,0 C0.16,1 0.3,1 1,1");

  raiz.querySelectorAll("[data-split]").forEach(function (el) {
    var txt = el.textContent.trim();
    el.textContent = "";
    txt.split("").forEach(function (c) {
      var s = document.createElement("span");
      s.className = "ch"; s.textContent = c; el.appendChild(s);
    });
  });

  var esq = raiz.querySelectorAll(".g__w--l .ch");
  var dir = raiz.querySelectorAll(".g__w--r .ch");
  var palavras = raiz.querySelectorAll(".g__w");
  var frame = raiz.querySelector(".g__frame");
  var imgs = frame.querySelectorAll("img");
  var num = raiz.querySelector(".g__num");
  var nome = raiz.querySelector("[data-nome]");
  var full = raiz.querySelector(".g__full");
  var fullImg = full.querySelector("img");
  var frase = raiz.querySelectorAll(".g__frase .line > span");
  var rotulos = raiz.querySelectorAll(".g__top, .g__base");

  /* troca o texto do rótulo rolando */
  function rolarNome(txt) {
    gsap.timeline()
      .to(nome, { yPercent: -110, duration: 0.22, ease: "power2.in" })
      .add(function () { nome.textContent = txt; })
      .fromTo(nome, { yPercent: 110 }, { yPercent: 0, duration: 0.4, ease: "sobe" });
  }

  /* ---------- 1. o nome e a janela ---------- */
  gsap.set(rotulos, { autoAlpha: 0 });
  var entrada = gsap.timeline()
    .from(esq, { yPercent: 115, duration: 1.2, ease: "sobe", stagger: 0.04 }, 0)
    .from(dir, { yPercent: 115, duration: 1.2, ease: "sobe", stagger: 0.04 }, 0.12)
    .fromTo(frame, { clipPath: "inset(50% 0% 50% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.1, ease: "abre" }, 0.2)
    .to(rotulos, { autoAlpha: 1, duration: 0.8, ease: "power2.out" }, 0.5);

  /* ---------- 2. o flip-book segue o carregamento ---------- */
  var mostradas = 0;
  function mostrar(i) {
    var img = imgs[i];
    gsap.set(img, { zIndex: i + 1 });
    gsap.fromTo(img, { clipPath: "inset(100% 0% 0% 0%)", scale: 1.35 },
      { clipPath: "inset(0% 0% 0% 0%)", scale: 1, duration: 0.75, ease: "expo.out" });
    rolarNome(img.dataset.nome);
  }
  var carregado = E.progresso(2600, function (p) {
    num.textContent = "(" + String(Math.round(p * 100)).padStart(3, "0") + ")";
    var alvo = Math.min(imgs.length, Math.floor(p * imgs.length * 0.999) + 1);
    if (entrada.progress() > 0.35) {
      while (mostradas < alvo) mostrar(mostradas++);
    }
  });

  Promise.all([carregado, new Promise(function (r) { entrada.eventCallback("onComplete", r); })])
    .then(function () {
      while (mostradas < imgs.length) mostrar(mostradas++);
      setTimeout(abrir, 250);
    });

  /* ---------- 3. Goioerê abre a janela ---------- */
  function recorte(r) {
    return "inset(" + r.top + "px " + (innerWidth - r.right) + "px " + (innerHeight - r.bottom) + "px " + r.left + "px)";
  }
  function abrir() {
    var r = frame.getBoundingClientRect();
    var fechado = { top: r.bottom, right: r.right, bottom: r.bottom, left: r.left };
    gsap.set(full, { visibility: "visible", clipPath: recorte(fechado) });
    gsap.set(fullImg, { scale: 1.6, transformOrigin: "50% " + ((r.top + r.height / 2) / innerHeight * 100) + "%" });
    rolarNome("Goioerê, PR");

    var tl = gsap.timeline();
    tl.to(full, { clipPath: recorte(r), duration: 0.8, ease: "expo.out" })
      .to(num, { autoAlpha: 0, duration: 0.2 }, 0)
      /* a janela vira a tela */
      .to(full, { clipPath: "inset(0px 0px 0px 0px)", duration: 1.5, ease: "abre" }, 0.6)
      .to(fullImg, { scale: 1.04, duration: 1.8, ease: "abre" }, 0.6)
      .to(palavras[0], { xPercent: -60, autoAlpha: 0, duration: 1.2, ease: "abre" }, 0.6)
      .to(palavras[1], { xPercent: 60, autoAlpha: 0, duration: 1.2, ease: "abre" }, 0.6)
      .to(rotulos, { color: "#F5F7FA", duration: 0.6 }, 1.1)
      .to(frase, { y: 0, yPercent: 0, duration: 1.2, ease: "sobe", stagger: 0.1 }, 1.45)
      .from(frase, { rotate: 3, duration: 1.2, ease: "sobe", stagger: 0.1 }, 1.45)
      /* ---------- 4. a página sobe ---------- */
      .to(raiz, { yPercent: -100, duration: 1.35, ease: "abre" }, 3.1)
      .to(fullImg, { yPercent: 30, duration: 1.35, ease: "abre" }, 3.1)
      .to(".g__frase", { yPercent: 60, duration: 1.35, ease: "abre" }, 3.1)
      .add(function () { E.revelarAbertura(250); }, 3.2)
      .add(acabar);
  }
})();
