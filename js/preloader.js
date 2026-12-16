/* =================================================================
   PRELOADER — a Persiana.
   1. As sete faixas entram de lados alternados: primeiro o azul,
      depois a noite por cima. O selo azul aparece no centro.
   2. Os textos correm em sentidos alternados; quanto mais a página
      carrega, mais devagar. O selo conta de 000 a 100.
   3. Carregou: as faixas freiam e param, o selo some e cada faixa sai
      para o lado em que corria, do meio para as bordas — a noite e
      logo atrás o azul —, abrindo a página.
   Sem bibliotecas (Web Animations API), para funcionar em todas as
   páginas, com ou sem GSAP. Avisa a página com o evento
   "preloader:done" (quando as faixas começam a abrir, para a abertura
   da página entrar junto) e tira a classe html.is-preloading.

   <div id="preloader" data-rapido> não espera as imagens da página
   (só o tempo mínimo). Sem o atributo, espera o "load" (limite de 6 s).

   A persiana inteira só roda na primeira página da visita. Nas
   seguintes (mesma aba, sessionStorage) ela só conta e some, como
   com "reduzir movimento".
   ================================================================= */
(function () {
    "use strict";

    var root = document.documentElement;
    var pre = document.getElementById("preloader");
    if (!pre) return;

    var parado = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var rapido = pre.hasAttribute("data-rapido");
    var visto = false;
    try {
        visto = sessionStorage.getItem("af-persiana") === "1";
        sessionStorage.setItem("af-persiana", "1");
    } catch (e) { }
    var AF = "cubic-bezier(0.8, 0, 0.12, 1)";

    /* ---------- avisos para a página ---------- */
    var avisou = false;
    function avisar() {
        if (avisou) return;
        avisou = true;
        root.classList.remove("is-preloading");
        window.dispatchEvent(new Event("preloader:done"));
    }
    function remover() {
        avisar();
        if (pre.parentNode) pre.parentNode.removeChild(pre);
    }
    /* trava de segurança: a página nunca fica presa atrás das faixas */
    setTimeout(remover, 9000);

    if (typeof pre.animate !== "function") { remover(); return; }

    /* ---------- monta as faixas ---------- */
    var LOGO = '<svg viewBox="152 170 711 616" focusable="false"><path fill="#F5F7FA" d="M 638.54 756.25 C639.17,757.89 637.23,758.00 606.24,758.00 L 573.26 758.00 L 543.26 704.25 C526.76,674.69 496.05,619.67 475.00,582.00 C453.96,544.33 424.61,491.77 409.78,465.21 C391.98,433.31 383.04,416.35 383.46,415.25 C385.37,410.25 507.44,198.05 508.01,198.71 C509.07,199.92 630.80,413.32 631.56,415.28 C632.17,416.90 626.79,417.00 541.11,417.00 C491.00,417.00 450.00,417.26 450.00,417.57 C450.00,417.88 467.39,449.27 488.63,487.32 C509.88,525.37 542.34,583.50 560.76,616.50 C579.18,649.50 604.07,694.05 616.06,715.50 C628.06,736.95 638.18,755.29 638.54,756.25 ZM 831.00 757.58 C831.00,757.81 803.84,758.00 770.65,758.00 L 710.31 758.00 L 693.24 728.75 C683.86,712.66 658.59,669.44 637.09,632.70 C615.59,595.96 598.00,565.70 598.00,565.46 C598.00,565.22 613.37,564.91 632.16,564.76 L 666.33 564.50 L 673.17 544.00 C676.94,532.72 680.27,522.71 680.58,521.75 C681.10,520.10 678.09,520.00 626.82,519.98 C596.94,519.98 572.01,519.64 571.41,519.23 C570.81,518.83 564.90,509.27 558.27,498.00 L 546.22 477.50 L 606.86 477.24 C640.21,477.10 667.62,477.33 667.76,477.74 C667.91,478.16 683.70,505.27 702.85,538.00 C789.82,686.63 831.00,757.19 831.00,757.58 Z"/><path fill="#03060B" d="M 526.97 757.25 C526.97,757.66 449.79,758.00 355.44,758.00 C261.22,758.00 184.29,757.66 184.29,757.25 L 184.29 757.25 C195.01,737.77 355.41,458.01 355.85,458.03 C356.34,458.06 412.17,555.18 426.84,581.52 L 429.18 585.72 L 411.02 617.47 C401.03,634.93 392.61,649.84 392.32,650.60 C391.88,651.75 397.97,652.02 429.61,652.24 L 467.42 652.50 L 497.18 704.50 C513.55,733.10 526.95,756.84 526.97,757.25 Z"/></svg>';
    var FAIXAS = [
        ["Marketing", "Software", "Automação"],
        ["Amarus Freire", "Goioerê"],
        ["Sites", "Sistemas", "Marcas"],
        null, /* a do meio: Amarus Freire cheio */
        ["Automação", "Marketing", "Software"],
        ["Goioerê", "Amarus Freire"],
        ["Marcas", "Sites", "Sistemas"]
    ];
    var html = "";
    FAIXAS.forEach(function (palavras) {
        var grupo = palavras
            ? palavras.map(function (w) { return "<span>" + w + "<i>✦</i></span>"; }).join("")
            : "<span>Amarus <b>Freire</b><i>✦</i></span>";
        var metade = grupo + grupo + grupo;   /* duas metades iguais: o laço não tem emenda */
        html += '<div class="pl__row' + (palavras ? "" : " pl__row--meio") + '"><div class="pl__azul"></div>' +
            '<div class="pl__noite"><div class="pl__track">' + metade + metade + "</div></div></div>";
    });
    html += '<div class="pl__ui">' +
        '<div class="pl__top"><span>Estúdio digital</span><span>Goioerê · PR</span></div>' +
        '<div class="pl__selo">' + LOGO + '<span data-n>000</span><small>carregando</small></div>' +
        '<div class="pl__base"><span>Amarus Freire</span><span>Marketing · Software · Automação</span></div>' +
        "</div>";
    pre.innerHTML = html;

    var rows = Array.prototype.slice.call(pre.querySelectorAll(".pl__row"));
    var noites = rows.map(function (r) { return r.querySelector(".pl__noite"); });
    var azuis = rows.map(function (r) { return r.querySelector(".pl__azul"); });
    var tracks = rows.map(function (r) { return r.querySelector(".pl__track"); });
    var selo = pre.querySelector(".pl__selo");
    var num = pre.querySelector("[data-n]");
    var rotulos = pre.querySelectorAll(".pl__top, .pl__base");
    function lado(i) { return i % 2 ? 1 : -1; }   /* pares correm para a esquerda */
    var MEIO = 3;

    /* ---------- sem movimento, ou já vista nesta visita: só conta e some ---------- */
    if (parado || visto) {
        esperarCarga(250, function (p) { num.textContent = pad(p); }).then(function () {
            avisar();
            pre.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: "forwards" }).onfinish = remover;
        });
        return;
    }

    /* ---------- 1. entrada ---------- */
    rows.forEach(function (r, i) {
        var de = "translateX(" + (-100 * lado(i)) + "%)";
        var atraso = Math.abs(i - MEIO) * 70;
        azuis[i].animate([{ transform: de }, { transform: "none" }], { duration: 1000, delay: atraso, easing: AF, fill: "backwards" });
        noites[i].animate([{ transform: de }, { transform: "none" }], { duration: 1100, delay: 140 + atraso, easing: AF, fill: "backwards" });
    });
    selo.animate(
        [{ transform: "scale(0) rotate(-12deg)" }, { transform: "none" }],
        { duration: 900, delay: 900, easing: "cubic-bezier(0.34, 1.7, 0.64, 1)", fill: "backwards" }
    );
    for (var k = 0; k < rotulos.length; k++) {
        rotulos[k].animate([{ opacity: 0 }, { opacity: 1 }], { duration: 600, delay: 900, fill: "backwards" });
    }

    /* ---------- 2. as faixas correm e freiam com o carregamento ---------- */
    var lacos = tracks.map(function (t, i) {
        var dur = (i === MEIO ? 26 : 16 + i * 1.7) * 1000;
        var a = t.animate(
            [{ transform: "translateX(0)" }, { transform: "translateX(-50%)" }],
            { duration: dur, iterations: Infinity, direction: lado(i) < 0 ? "normal" : "reverse" }
        );
        a.playbackRate = 2.4;
        return a;
    });
    function velocidade(v) { lacos.forEach(function (a) { a.playbackRate = v; }); }

    var MINIMO = 1700;   /* igual à entrada: a persiana não fica parada esperando */
    Promise.all([
        esperarCarga(MINIMO, function (p) { num.textContent = pad(p); velocidade(2.4 - p * 1.9); }),
        new Promise(function (r) { setTimeout(r, 1700); })   /* a entrada termina */
    ]).then(sair);

    /* ---------- 3. a persiana abre ---------- */
    function sair() {
        /* as faixas freiam até parar */
        var ini = performance.now();
        (function frear(agora) {
            var k = Math.min(1, (agora - ini) / 900);
            velocidade(0.5 * (1 - k) * (1 - k));
            if (k < 1) requestAnimationFrame(frear);
            else lacos.forEach(function (a) { a.pause(); });
        })(ini);

        selo.animate(
            [{ transform: "none" }, { transform: "scale(1.12)", offset: 0.35 }, { transform: "scale(0) rotate(10deg)" }],
            { duration: 750, delay: 50, easing: "cubic-bezier(0.6, -0.28, 0.74, 0.05)", fill: "forwards" }
        );
        for (var k = 0; k < rotulos.length; k++) {
            rotulos[k].animate([{ opacity: 1 }, { opacity: 0 }], { duration: 350, delay: 350, fill: "forwards" });
        }

        var ordem = [3, 2, 4, 1, 5, 0, 6];   /* do meio para as bordas */
        var ultima;
        ordem.forEach(function (i, n) {
            var para = "translateX(" + (100 * lado(i)) + "%)";
            var t0 = 750 + n * 60;
            noites[i].animate([{ transform: "none" }, { transform: para }], { duration: 1050, delay: t0, easing: AF, fill: "forwards" });
            ultima = azuis[i].animate([{ transform: "none" }, { transform: para }], { duration: 1050, delay: t0 + 160, easing: AF, fill: "forwards" });
        });
        /* o papel some e a página começa a sua abertura enquanto as faixas abrem */
        setTimeout(function () {
            pre.style.background = "transparent";
            avisar();
        }, 740);
        ultima.onfinish = remover;
    }

    /* ---------- utilidades ---------- */
    function pad(p) { return String(Math.round(p * 100)).padStart(3, "0"); }

    /* conta de 0 a 1 em pelo menos `min` ms; segura em 90% até a página
       carregar (se não for data-rapido) */
    function esperarCarga(min, aCada) {
        return new Promise(function (pronto) {
            var carregou = rapido || document.readyState === "complete";
            if (!carregou) {
                window.addEventListener("load", function () { carregou = true; }, { once: true });
                setTimeout(function () { carregou = true; }, 6000);
            }
            var inicio = performance.now();
            var p = 0;
            (function passo(agora) {
                var t = Math.min(1, (agora - inicio) / min);
                var alvo = carregou ? t : Math.min(0.9, t);
                p += (alvo - p) * 0.16;
                if (carregou && t >= 1 && p > 0.996) p = 1;
                aCada(p);
                if (p < 1) requestAnimationFrame(passo);
                else pronto();
            })(inicio);
        });
    }
})();
