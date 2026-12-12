/* =============================================================
   HERO DA MESA (home). A rolagem conduz tudo:

     1. a foto da mesa vista de cima, com a frase (é onde a entrada cai);
     2. rolando, a câmera levanta até a altura dos olhos e a parede aparece
        (o Vídeo 2 do Blender, quadro a quadro, preso à rolagem);
     3. com a câmera na parede, a logo sobe como holograma e a rolagem
        passa pelos 3 focos (/js/holograma.js);
     4. no fim da trilha, o botão de orçamento.

   QUADROS DA INCLINAÇÃO: quando o Vídeo 2 estiver renderizado e
   convertido para webp, ponha no <section id="hero">:
     data-quadros="/imagens/hero-mesa/inclinacao/q_####.webp"
     data-quadros-de="180" data-quadros-ate="284"
   (#### = número do quadro com 4 dígitos). Sem isso, a inclinação é
   simulada com as duas imagens paradas (provisório).
   ============================================================= */
(function () {
  "use strict";
  var hero = document.getElementById("hero");
  var raiz = document.getElementById("holograma");
  if (!hero || !raiz || !window.Holograma) return;

  hero.classList.add("mesa-hero--js");
  var calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var cima = hero.querySelector(".mesa-hero__cima");
  var frente = hero.querySelector(".mesa-hero__frente");
  var tela = hero.querySelector(".mesa-hero__quadros");

  var holo = window.Holograma.criar(raiz, { midia: "#hero-frente", trilha: ".mesa-hero__trilha-holo" });
  window.heroHolo = holo; // para mexer pelo console
  raiz.addEventListener("holograma:livre", function () { hero.classList.add("mesa-hero--livre"); });
  raiz.addEventListener("holograma:preso", function () { hero.classList.remove("mesa-hero--livre"); });

  /* a frase entra quando a entrada termina */
  function abrir() { hero.classList.add("mesa-hero--aberto"); }
  if (document.getElementById("portal-a") && document.documentElement.classList.contains("is-preloading")) {
    window.addEventListener("preloader:done", abrir, { once: true });
    setTimeout(abrir, 6000);
  } else abrir();

  /* ---------- curvas ---------- */
  function limitar(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function suave(k) { return k * k * k * (k * (k * 6 - 15) + 10); }   /* smootherstep, como no Blender */
  function trecho(t, a, b) { return limitar((t - a) / (b - a)); }

  /* ---------- quadros do Vídeo 2 (se existirem) ---------- */
  var Q = null;
  var molde = hero.dataset.quadros;
  if (molde && tela && !calmo) {
    var de = parseInt(hero.dataset.quadrosDe, 10), ate = parseInt(hero.dataset.quadrosAte, 10);
    Q = { imgs: [], prontos: 0, ultimo: -1 };
    for (var n = de; n <= ate; n++) {
      var im = new Image();
      im.decoding = "async";
      im.src = molde.replace("####", String(n).padStart(4, "0"));
      im.onload = function () { Q.prontos++; if (Q.prontos === 1) hero.classList.add("mesa-hero--quadros"); desenhar(true); };
      Q.imgs.push(im);
    }
  }
  var ctx = tela && tela.getContext("2d");
  function medirTela() {
    if (!tela) return;
    var dpr = Math.min(devicePixelRatio || 1, 2);
    var palco = tela.parentNode;   /* a tela pode estar escondida: mede o palco */
    tela.width = Math.round(palco.clientWidth * dpr);
    tela.height = Math.round(palco.clientHeight * dpr);
    if (Q) Q.ultimo = -1;
  }
  /* o quadro pronto mais perto do pedido (enquanto os outros carregam) */
  function quadroPerto(i) {
    for (var d = 0; d < Q.imgs.length; d++) {
      var a = Q.imgs[i - d], b = Q.imgs[i + d];
      if (a && a.complete && a.naturalWidth) return i - d;
      if (b && b.complete && b.naturalWidth) return i + d;
    }
    return -1;
  }
  function pintarQuadro(t) {
    var i = quadroPerto(Math.round(t * (Q.imgs.length - 1)));
    if (i < 0 || i === Q.ultimo) return;
    Q.ultimo = i;
    var im = Q.imgs[i], W = tela.width, H = tela.height;
    var k = Math.max(W / im.naturalWidth, H / im.naturalHeight);   /* cover */
    var w = im.naturalWidth * k, h = im.naturalHeight * k;
    ctx.drawImage(im, (W - w) * 0.503, (H - h) / 2, w, h);
  }

  /* ---------- a inclinação ---------- */
  var tAtual = -1, naParede = false;
  function lerT() {
    var r = hero.getBoundingClientRect();
    var curso = hero.querySelector(".mesa-hero__trilha-holo").offsetTop;   /* = --mh-inclina */
    return curso > 0 ? limitar(-r.top / curso) : 1;
  }

  function desenhar(forcar) {
    var t = lerT();
    if (t === tAtual && !forcar) return;
    tAtual = t;
    hero.style.setProperty("--mh-t", t.toFixed(4));

    if (Q && Q.prontos) {
      pintarQuadro(t);
      frente.style.opacity = t >= 0.999 ? 1 : 0;   /* no fim, a mesma imagem do holograma */
    } else if (calmo) {
      /* reduzir movimento: só troca de uma imagem para a outra */
      var f = suave(trecho(t, 0.35, 0.65));
      cima.style.opacity = 1 - f;
      frente.style.opacity = f;
    } else {
      /* PROVISÓRIO, até os quadros do Vídeo 2: a mesa de cima "deita"
         para longe (a câmera levanta) e a vista de frente assenta no lugar */
      var e = suave(t);
      var a = trecho(t, 0, 0.75);
      cima.style.transform = "perspective(1400px) translateY(" + (-14 * e).toFixed(2) + "%) rotateX(" + (38 * suave(a)).toFixed(2) + "deg) scale(" + (1 + 0.35 * e).toFixed(4) + ")";
      cima.style.opacity = (1 - suave(trecho(t, 0.35, 0.8))).toFixed(3);
      cima.style.filter = "blur(" + (6 * suave(trecho(t, 0.3, 0.8))).toFixed(2) + "px)";
      var b = suave(trecho(t, 0.3, 1));
      frente.style.opacity = suave(trecho(t, 0.35, 0.8)).toFixed(3);
      frente.style.transform = "translateY(" + (12 * (1 - b)).toFixed(2) + "%) scale(" + (1.22 - 0.22 * b).toFixed(4) + ")";
      frente.style.filter = "blur(" + (5 * (1 - suave(trecho(t, 0.45, 0.95)))).toFixed(2) + "px)";
    }

    /* câmera na parede: o holograma pode subir */
    var parede = t >= 0.98;
    if (parede !== naParede) {
      naParede = parede;
      hero.classList.toggle("mesa-hero--parede", parede);
      if (parede) holo.iniciar();
    }
  }

  var pedido = 0;
  function agendar() { if (!pedido) pedido = requestAnimationFrame(function () { pedido = 0; desenhar(); }); }
  addEventListener("scroll", agendar, { passive: true });
  addEventListener("resize", function () { medirTela(); desenhar(true); });
  medirTela();
  desenhar(true);
})();
