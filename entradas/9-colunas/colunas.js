/* =================================================================
   ENTRADA 9 · COLUNAS — GSAP.
   1. As 12 colunas entram alternadas (de cima / de baixo): o azul
      primeiro, a noite por cima.
   2. Cada coluna gira uma fita de letras, como um caça-níquel. A cada
      1/12 do carregamento, uma coluna trava na sua letra com um
      tranco e um brilho azul: A-M-A-R-U-S F-R-E-I-R-E.
   3. Tudo travado, o nome faz uma onda e as colunas saem alternadas,
      a noite e logo atrás o azul, revelando o site.
   ================================================================= */
(function () {
  "use strict";
  var E = window.Entrada;
  var raiz = document.getElementById("colunas");
  function acabar() { if (raiz.parentNode) raiz.parentNode.removeChild(raiz); }
  if (!window.gsap || E.parado) {
    E.progresso(300, function () {}).then(function () { E.revelarAbertura(); acabar(); });
    return;
  }
  gsap.registerPlugin(CustomEase);
  CustomEase.create("af", "M0,0 C0.8,0 0.12,1 1,1");

  var NOME = "AMARUSFREIRE";
  var SORTE = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789&#";
  var GIROS = 18;  /* letras de sorteio antes da letra certa */
  var ui = raiz.querySelector(".cl__ui");

  var cols = NOME.split("").map(function (letra, i) {
    var c = document.createElement("div");
    c.className = "cl__col" + (i >= 6 ? " cl__col--freire" : "");
    var fita = "";
    for (var k = 0; k < GIROS; k++) fita += "<span>" + SORTE[Math.floor(Math.random() * SORTE.length)] + "</span>";
    fita += "<span>" + letra + "</span>";
    c.innerHTML = '<div class="cl__azul"></div><div class="cl__noite"><span class="cl__idx">' + String(i + 1).padStart(2, "0") +
      '</span><div class="cl__janela"><div class="cl__fita">' + fita + '</div></div><div class="cl__brilho"></div></div>';
    raiz.insertBefore(c, ui);
    return {
      el: c,
      azul: c.querySelector(".cl__azul"),
      noite: c.querySelector(".cl__noite"),
      janela: c.querySelector(".cl__janela"),
      fita: c.querySelector(".cl__fita"),
      brilho: c.querySelector(".cl__brilho"),
      lado: i % 2 ? 1 : -1,
      giro: null,
      travada: false
    };
  });
  var N = GIROS + 1;
  var num = raiz.querySelector("[data-n]");
  var rotulos = raiz.querySelectorAll(".cl__top, .cl__base");
  var palavras = raiz.querySelectorAll(".cl__janela2 span");

  /* ---------- 1. entrada ---------- */
  gsap.set(rotulos, { autoAlpha: 0 });
  var entrada = gsap.timeline();
  cols.forEach(function (c, i) {
    var atraso = Math.abs(i - 5.5) * 0.045;
    entrada.from(c.azul, { yPercent: 100 * c.lado, duration: 1.0, ease: "af" }, atraso)
      .from(c.noite, { yPercent: 100 * c.lado, duration: 1.05, ease: "af" }, 0.14 + atraso);
  });
  entrada.to(rotulos, { autoAlpha: 1, duration: 0.6 }, 0.8);

  /* ---------- 2. caça-níquel ---------- */
  cols.forEach(function (c) {
    c.giro = gsap.fromTo(c.fita, { yPercent: 0 }, {
      yPercent: -100 * (GIROS - 2) / N, duration: 0.55 + Math.random() * 0.35, ease: "none", repeat: -1
    });
  });
  var ticker = gsap.timeline({ repeat: -1, delay: 0.6 });
  for (var i = 1; i < 5; i++) ticker.to(palavras, { yPercent: -100 * i, duration: 0.55, ease: "expo.inOut" }, "+=0.35");
  ticker.set(palavras, { yPercent: 0 });

  function travar(c) {
    c.travada = true;
    c.giro.kill();
    c.el.classList.add("travada");
    gsap.to(c.fita, { yPercent: -100 * GIROS / N, duration: 0.85, ease: "back.out(1.7)" });
    gsap.fromTo(c.brilho, { opacity: 0.55 }, { opacity: 0, duration: 0.7, ease: "power2.out" });
  }

  var travadas = 0;
  var carregado = E.progresso(3400, function (p) {
    num.textContent = String(Math.round(p * 100)).padStart(3, "0");
    if (entrada.progress() < 0.6) return;
    var alvo = Math.min(cols.length, Math.floor(p * cols.length * 1.02));
    while (travadas < alvo) travar(cols[travadas++]);
  });

  Promise.all([carregado, new Promise(function (r) { entrada.eventCallback("onComplete", r); })]).then(function () {
    while (travadas < cols.length) travar(cols[travadas++]);
    setTimeout(sair, 700);
  });

  /* ---------- 3. a onda e a saída ---------- */
  function sair() {
    var janelas = cols.map(function (c) { return c.janela; });
    var tl = gsap.timeline({ onComplete: acabar });
    tl.to(janelas, { yPercent: -22, duration: 0.28, ease: "power2.out", stagger: 0.035, yoyo: true, repeat: 1 }, 0)
      .to(rotulos, { autoAlpha: 0, duration: 0.35 }, 0.2)
      .add(function () { ticker.kill(); }, 0.55);
    cols.forEach(function (c, i) {
      var t0 = 0.75 + i * 0.045;
      tl.to(c.noite, { yPercent: -100 * c.lado, duration: 1.0, ease: "af" }, t0)
        .to(c.janela, { yPercent: 60 * c.lado, duration: 1.0, ease: "af" }, t0)
        .to(c.azul, { yPercent: -100 * c.lado, duration: 1.0, ease: "af" }, t0 + 0.15);
    });
    /* o fundo de papel some quando as colunas começam a sair; o título sobe enquanto elas abrem */
    tl.set(raiz, { backgroundColor: "transparent" }, 0.74)
      .add(function () { E.revelarAbertura(420); }, 0.74);
  }
})();
