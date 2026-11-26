/* =================================================================
   ENTRADA 8 · CONTADOR — GSAP.
   1. AMARUS/FREIRE entram letra a letra; o contador gigante sobe do
      desfoque e a linha fina atravessa a tela.
   2. Cada dígito é uma fita, como num odômetro: as unidades rolam
      contínuas e as dezenas só viram quando as unidades passam do 9.
   3. Em 100 as letras saem, a linha acende e a tela se parte nela: a
      metade de cima sobe, a de baixo desce, e o azul abre por último.
   O conteúdo é um só, clonado nas duas metades (cada uma recortada
   na altura da linha), então a quebra é perfeita.
   ================================================================= */
(function () {
  "use strict";
  var E = window.Entrada;
  var raiz = document.getElementById("contador");
  function acabar() { if (raiz.parentNode) raiz.parentNode.removeChild(raiz); }
  if (!window.gsap || E.parado) {
    E.progresso(300, function () {}).then(function () { E.revelarAbertura(); acabar(); });
    return;
  }
  gsap.registerPlugin(CustomEase);
  CustomEase.create("af", "M0,0 C0.8,0 0.12,1 1,1");

  var cima = raiz.querySelector(".ct__metade--cima");

  /* letras */
  cima.querySelectorAll("[data-split]").forEach(function (el) {
    var txt = el.textContent.trim();
    el.textContent = "";
    txt.split("").forEach(function (c) {
      var s = document.createElement("span");
      s.className = "ch"; s.textContent = c; el.appendChild(s);
    });
  });

  /* fitas do odômetro: centenas 0–1, dezenas 0–10, unidades 0–100 */
  var tamanhos = [2, 11, 101];
  cima.querySelectorAll(".ct__dig").forEach(function (d, i) {
    var f = document.createElement("span");
    f.className = "ct__fita";
    var html = "";
    for (var k = 0; k < tamanhos[i]; k++) html += "<span>" + (k % 10) + "</span>";
    f.innerHTML = html;
    d.appendChild(f);
  });

  /* clona para a metade de baixo */
  var baixo = cima.cloneNode(true);
  baixo.className = "ct__metade ct__metade--baixo";
  cima.after(baixo);
  var metades = [cima, baixo];

  var fitas = [0, 1, 2].map(function (i) {
    return metades.map(function (m) { return m.querySelectorAll(".ct__fita")[i]; });
  });
  var linhas = raiz.querySelectorAll(".ct__linha b");
  var trilhos = raiz.querySelectorAll(".ct__linha");
  var nomesCima = raiz.querySelectorAll(".ct__nome:not(.ct__nome--baixo) .ch");
  var nomesBaixo = raiz.querySelectorAll(".ct__nome--baixo .ch");
  var nums = raiz.querySelectorAll(".ct__num");
  var ui = raiz.querySelectorAll(".ct__top, .ct__base");
  var palavras = raiz.querySelectorAll(".ct__janela span");

  function mostrar(v) {
    var u = v;
    var d = Math.floor(v / 10) + Math.max(0, (v % 10) - 9);
    var c = Math.floor(v / 100) + Math.max(0, (v % 100) - 99);
    [c, d, u].forEach(function (idx, i) {
      gsap.set(fitas[i], { yPercent: -100 * idx / tamanhos[i] });
    });
  }
  mostrar(0);

  /* ---------- 1. entrada ---------- */
  gsap.set(ui, { autoAlpha: 0 });
  var entrada = gsap.timeline()
    .from(nomesCima, { yPercent: 120, duration: 1.1, ease: "expo.out", stagger: 0.05 }, 0.1)
    .from(nomesBaixo, { yPercent: -120, duration: 1.1, ease: "expo.out", stagger: { each: 0.05, from: "end" } }, 0.1)
    .from(nums, { yPercent: 18, autoAlpha: 0, filter: "blur(18px)", duration: 1.2, ease: "expo.out" }, 0)
    .from(trilhos, { scaleX: 0, duration: 1.2, ease: "expo.inOut" }, 0.1)
    .to(ui, { autoAlpha: 1, duration: 0.7 }, 0.4);

  var ticker = gsap.timeline({ repeat: -1, delay: 0.6 });
  for (var i = 1; i < 5; i++) ticker.to(palavras, { yPercent: -100 * i, duration: 0.55, ease: "expo.inOut" }, "+=0.35");
  ticker.set(palavras, { yPercent: 0 });

  /* ---------- 2. o odômetro ---------- */
  var carregado = E.progresso(3000, function (p) {
    mostrar(p * 100);
    gsap.set(linhas, { scaleX: p });
  });

  Promise.all([carregado, new Promise(function (r) { entrada.eventCallback("onComplete", r); })]).then(partir);

  /* ---------- 3. a tela se parte na linha ---------- */
  function partir() {
    var r = trilhos[0].getBoundingClientRect();
    var y = Math.round(r.top);
    var H = innerHeight;
    gsap.set(cima, { clipPath: "inset(0px 0px " + (H - y) + "px 0px)" });
    gsap.set(baixo, { clipPath: "inset(" + y + "px 0px 0px 0px)" });
    var azulCima = raiz.querySelector(".ct__azul--cima");
    var azulBaixo = raiz.querySelector(".ct__azul--baixo");
    gsap.set(azulCima, { height: y });
    gsap.set(azulBaixo, { height: H - y });

    var tl = gsap.timeline({ onComplete: acabar });
    tl.to(nomesCima, { yPercent: -120, duration: 0.6, ease: "power3.in", stagger: 0.03 }, 0)
      .to(nomesBaixo, { yPercent: 120, duration: 0.6, ease: "power3.in", stagger: { each: 0.03, from: "end" } }, 0)
      .to(ui, { autoAlpha: 0, duration: 0.35 }, 0)
      .add(function () { ticker.kill(); }, 0.35)
      .to(linhas, { backgroundColor: "#6E9CF5", scaleY: 4, duration: 0.25, ease: "power2.in" }, 0.45)
      .to(trilhos, { boxShadow: "0 0 24px 2px rgba(110,156,245,.8)", duration: 0.25 }, 0.45)
      .to(cima, { y: -y, duration: 1.15, ease: "af" }, 0.75)
      .to(baixo, { y: H - y, duration: 1.15, ease: "af" }, 0.75)
      .to(azulCima, { y: -y, duration: 1.15, ease: "af" }, 0.92)
      .to(azulBaixo, { y: H - y, duration: 1.15, ease: "af" }, 0.92)
      .add(function () { E.revelarAbertura(120); }, 1.1);
  }
})();
