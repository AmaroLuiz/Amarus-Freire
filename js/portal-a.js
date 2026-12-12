/* =================================================================
   ENTRADA 10 · PORTAL NO A — SVG + requestAnimationFrame, sem biblioteca.

   Linha do tempo (3 s):
     0,00 s  tela quase preta
     0,15 s  a logo AF aparece no centro, com fade, crescendo de leve
     0,85 s  a logo desliza para a esquerda; o traço | cresce de cima para baixo
     1,25 s  "Amarus Freire" entra pela direita, letra por letra
     1,95 s  pausa, com "Logo | Amarus Freire" centralizado
     2,15 s  o vão de dentro do primeiro A se abre como uma janela para a
             mesa; a câmera mergulha no A até a mesa ocupar a tela
     3,00 s  fim: o visitante está no hero

   A entrada dura 3 s sempre (tempos em COMPLETA, mais abaixo).
   ?versao=completa ou ?versao=curta forçam uma das duas (para testar).
   ?quadro=3400 congela a entrada nesse instante (para revisar).
   Com prefers-reduced-motion: o conjunto parado e um fade simples.

   A mesa é o elemento .pa-mesa do hero (por enquanto uma imagem; na
   etapa 11, o vídeo 1-cima.mp4). Antes de abrir o portal a entrada
   espera a mídia ficar pronta (no máximo 2,5 s a mais).
   ================================================================= */
(function () {
  "use strict";
  /* versão da home: a "mesa" é o hero da mesa (#nav + #hero). No fim tira
     html.is-preloading e avisa "preloader:done", como a Persiana fazia. */
  var E = { parado: matchMedia("(prefers-reduced-motion: reduce)").matches };
  var raizDoc = document.documentElement;
  var avisou = false;
  function avisar() { if (avisou) return; avisou = true; window.dispatchEvent(new Event("preloader:done")); }
  var raiz = document.getElementById("portal-a");
  if (!raiz) return;
  raiz.dataset.vivo = "1";

  var svg = raiz.querySelector(".pa__palco");
  var noite = svg.querySelector(".pa__noite");
  var moldura = svg.querySelector(".pa__moldura");
  var cena = svg.querySelector(".pa__cena");
  var logo = svg.querySelector(".pa__logo");
  var traco = svg.querySelector(".pa__traco");
  var letras = Array.prototype.slice.call(svg.querySelectorAll(".pa__letra"));
  var botaoPular = raiz.querySelector(".pa__pular");
  /* os elementos que a câmera atravessa (o script roda antes deles existirem) */
  var alvos = null;
  function pegarAlvos() {
    if (!alvos || !alvos.length) {
      alvos = Array.prototype.slice.call(document.querySelectorAll("#nav, #hero"));
      alvos.forEach(function (a) { a.style.transformOrigin = "50% 50vh"; });
    }
    return alvos;
  }
  var mesa = { set: function (tr, op) { pegarAlvos().forEach(function (a) { a.style.transform = tr; a.style.opacity = op; }); } };
  var midia = null;

  /* ---------- geometria do conjunto (unidades do SVG) ---------- */
  var LW = 582.77, LH = 76;               /* "Logo | Amarus Freire" inteiro */
  var LOGO_W = 87.77;                     /* a logo ocupa x 0..87,77 */
  var NOME_X = 139.77, NOME_Y = 21.6;     /* onde começa o nome */
  var TRACO_Y = 2, TRACO_H = 72;
  var LOGO_DX = LW / 2 - LOGO_W / 2;      /* logo sozinha, no centro */
  /* o vão de dentro do primeiro A (um triângulo aberto na base) */
  var VAO = [[5.556, 32.3], [15.9, 11.776], [26.244, 32.3]].map(function (p) {
    return [p[0] + NOME_X, p[1] + NOME_Y];
  });
  var CV = [(VAO[0][0] + VAO[1][0] + VAO[2][0]) / 3, (VAO[0][1] + VAO[1][1] + VAO[2][1]) / 3];
  /* normais para dentro de cada lado e a distância do centro até ele */
  var LADOS = [0, 1, 2].map(function (i) {
    var a = VAO[i], b = VAO[(i + 1) % 3];
    var nx = -(b[1] - a[1]), ny = b[0] - a[0];
    var len = Math.hypot(nx, ny); nx /= len; ny /= len;
    var d = nx * (CV[0] - a[0]) + ny * (CV[1] - a[1]);
    if (d < 0) { nx = -nx; ny = -ny; d = -d; }
    return { nx: nx, ny: ny, h: d };
  });
  /* a mesa na imagem: o desenho da logo no papel fica em ~(985, 640) de 1920 x 1080 */
  var IMG_W = 1280, IMG_H = 720, DESENHO = [655 - 640, 430 - 360], DESENHO_H = 300;   /* o desenho da logo no papel */

  /* ---------- as duas versões ---------- */
  /* a entrada dura 3 s, sempre (também para quem volta ao site) */
  var COMPLETA = {
    logo: [150, 550], desliza: [850, 480], traco: [950, 420],
    nome: { ini: 1250, passo: 26, dur: 380 },
    conjunto: null, abre: [2150, 360], mergulho: [2250, 750], fim: 3000
  };
  var CURTA = {
    logo: null, desliza: null, traco: null, nome: null,
    conjunto: [0, 320], abre: [380, 320], mergulho: [450, 750], fim: 1200
  };

  var CHAVE = "af:entrada-vista";
  function jaViu() { try { return localStorage.getItem(CHAVE) === "1"; } catch (e) { return false; } }
  function marcarVista() { try { localStorage.setItem(CHAVE, "1"); } catch (e) { /* modo privado */ } }
  var pedido = new URLSearchParams(location.search).get("versao");
  var plano = pedido === "curta" ? CURTA : COMPLETA;   /* a curta só por ?versao=curta */
  raiz.dataset.versao = plano === CURTA ? "curta" : "completa";

  /* ---------- curvas ---------- */
  function clamp01(k) { return k < 0 ? 0 : k > 1 ? 1 : k; }
  function trecho(seg, t) { return seg ? clamp01((t - seg[0]) / seg[1]) : 1; }
  function saida3(k) { return 1 - Math.pow(1 - k, 3); }
  function saidaExpo(k) { return k >= 1 ? 1 : 1 - Math.pow(2, -10 * k); }
  function vaiVolta(k) { return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; }
  function vaiVoltaSeno(k) { return -(Math.cos(Math.PI * k) - 1) / 2; }

  /* ---------- tamanho da tela ---------- */
  var vw, vh, s0, o0x, o0y, capa;
  function medir() {
    vw = document.documentElement.clientWidth || innerWidth;
    vh = innerHeight;
    svg.setAttribute("viewBox", "0 0 " + vw + " " + vh);
    var largura = Math.min(vw * (vw < 700 ? 0.84 : 0.56), 860);
    s0 = largura / LW;
    o0x = (vw - LW * s0) / 2;
    o0y = (vh - LH * s0) / 2;
    capa = Math.max(vw / IMG_W, vh / IMG_H);   /* a mídia cobre a tela (object-fit: cover) */
  }
  medir();
  addEventListener("resize", function () { medir(); if (!acabou) desenhar(ultimoT); });

  /* escala em que o vão, centrado no meio da tela, cobre a tela inteira */
  function escalaQueCobre() {
    var cx = vw / 2, cy = vh / 2, s = 0;
    [[0, 0], [vw, 0], [0, vh], [vw, vh]].forEach(function (q) {
      LADOS.forEach(function (l) {
        var precisa = -(l.nx * (q[0] - cx) + l.ny * (q[1] - cy)) / l.h;
        if (precisa > s) s = precisa;
      });
    });
    return s;
  }

  /* ---------- desenha o quadro do instante t ---------- */
  var ultimoT = 0;
  function desenhar(t) {
    ultimoT = t;
    var p;

    /* logo: aparece no centro e desliza para a esquerda */
    if (plano.logo) {
      p = trecho(plano.logo, t);
      var esc = 0.86 + 0.14 * saidaExpo(p);
      var dx = (1 - vaiVolta(trecho(plano.desliza, t))) * LOGO_DX;
      var cx = LOGO_W / 2, cy = LH / 2;
      logo.setAttribute("transform", "translate(" + (dx + cx * (1 - esc)) + " " + cy * (1 - esc) + ") scale(" + esc + ")");
      logo.style.opacity = saida3(p);
    } else {
      logo.removeAttribute("transform");
      logo.style.opacity = 1;
    }

    /* o traço cresce de cima para baixo */
    p = plano.traco ? saida3(trecho(plano.traco, t)) : 1;
    traco.setAttribute("height", (TRACO_H * p).toFixed(3));
    traco.setAttribute("y", TRACO_Y);

    /* o nome entra pela direita, letra por letra */
    letras.forEach(function (l, i) {
      if (!plano.nome) { l.removeAttribute("transform"); l.style.opacity = 1; return; }
      var k = clamp01((t - plano.nome.ini - i * plano.nome.passo) / plano.nome.dur);
      l.setAttribute("transform", "translate(" + ((1 - saidaExpo(k)) * 34).toFixed(3) + " 0)");
      l.style.opacity = Math.min(1, k * 1.7);
    });

    /* versão curta: o conjunto inteiro aparece de uma vez */
    var cj = plano.conjunto ? saida3(trecho(plano.conjunto, t)) : 1;
    /* no mergulho, as letras gigantes somem para não virar um clarão branco */
    var apaga = 1 - saida3(clamp01((trecho(plano.mergulho, t) - 0.45) / 0.45));
    cena.style.opacity = cj * apaga;
    var escCj = plano.conjunto ? 0.965 + 0.035 * cj : 1;

    /* a câmera: escala s e deslocamento o, com o vão como âncora */
    var abre = saidaExpo(trecho(plano.abre, t));
    var m = trecho(plano.mergulho, t);
    var z = vaiVolta(m);
    var sTotal = escalaQueCobre() * 1.04;
    var s = s0 * escCj * Math.pow(sTotal / (s0 * escCj), z);
    /* onde o centro do vão está na tela: sai do lugar dele e vai para o meio */
    var b0x = o0x + LW * s0 * (1 - escCj) / 2, b0y = o0y + LH * s0 * (1 - escCj) / 2;
    var p0x = b0x + CV[0] * s0 * escCj, p0y = b0y + CV[1] * s0 * escCj;
    var mira = vaiVoltaSeno(m);
    var px = p0x + (vw / 2 - p0x) * mira, py = p0y + (vh / 2 - p0y) * mira;
    var ox = px - s * CV[0], oy = py - s * CV[1];
    cena.setAttribute("transform", "matrix(" + s + " 0 0 " + s + " " + ox + " " + oy + ")");

    /* a noite, com a janela recortada (o vão cresce do centro) */
    var tri = null;
    if (abre > 0) {
      tri = VAO.map(function (v) {
        return [ox + s * (CV[0] + (v[0] - CV[0]) * abre), oy + s * (CV[1] + (v[1] - CV[1]) * abre)];
      });
    }
    var d = "M0,0H" + vw + "V" + vh + "H0Z";
    if (tri) d += "M" + tri[0][0].toFixed(2) + "," + tri[0][1].toFixed(2) + "L" + tri[1][0].toFixed(2) + "," + tri[1][1].toFixed(2) + "L" + tri[2][0].toFixed(2) + "," + tri[2][1].toFixed(2) + "Z";
    noite.setAttribute("d", d);
    if (tri) {
      moldura.setAttribute("d", "M" + tri[0][0].toFixed(2) + "," + tri[0][1].toFixed(2) + "L" + tri[1][0].toFixed(2) + "," + tri[1][1].toFixed(2) + "L" + tri[2][0].toFixed(2) + "," + tri[2][1].toFixed(2));
      moldura.style.opacity = (Math.min(1, abre * 1.6) * (1 - saida3(clamp01(m * 1.8)))).toFixed(3);
    } else {
      moldura.style.opacity = 0;
    }

    /* a mesa atrás da janela: começa pequena (vê-se o papel inteiro dentro
       do A) e cresce mais devagar que o A, até cobrir a tela */
    if (mesa && abre > 0) {
      var altVao = (VAO[0][1] - VAO[1][1]) * s0;
      var k0 = Math.min(1, 1.35 * altVao / (DESENHO_H * capa));
      var kPar = Math.pow(k0, 1 - z);
      var desvio = 1 - z;
      var ex = px - DESENHO[0] * capa * kPar * desvio;
      var ey = py - DESENHO[1] * capa * kPar * desvio;
      /* nunca deixar a noite aparecer dentro da janela */
      var x0 = Math.max(0, Math.min(tri[0][0], tri[1][0], tri[2][0]));
      var x1 = Math.min(vw, Math.max(tri[0][0], tri[1][0], tri[2][0]));
      var y0 = Math.max(0, Math.min(tri[0][1], tri[1][1], tri[2][1]));
      var y1 = Math.min(vh, Math.max(tri[0][1], tri[1][1], tri[2][1]));
      var kPrecisa = Math.max(
        (2 * Math.max(Math.abs(x0 - ex), Math.abs(x1 - ex)) + 2) / vw,
        (2 * Math.max(Math.abs(y0 - ey), Math.abs(y1 - ey)) + 2) / vh
      );
      var k = Math.max(kPar, kPrecisa);
      avisar();
      mesa.set("translate(" + (ex - vw / 2).toFixed(2) + "px," + (ey - vh / 2).toFixed(2) + "px) scale(" + k.toFixed(5) + ")",
        (0.35 + 0.65 * abre).toFixed(3));
    }
  }

  /* ---------- a mídia da mesa está pronta? ---------- */
  var pronta = false;
  function prontaAgora() { pronta = true; }
  /* pronta quando a imagem de fundo do hero já foi decodificada */
  var fundo = new Image();
  fundo.onload = function () { (fundo.decode ? fundo.decode() : Promise.resolve()).then(prontaAgora, prontaAgora); };
  fundo.onerror = prontaAgora;
  fundo.src = "/hero-mesa/video/1-cima.webp";

  /* ---------- fim ---------- */
  var acabou = false;
  function terminar() {
    if (acabou) return;
    acabou = true;
    marcarVista();
    mesa.set("", "");
    raiz.remove();
    raizDoc.classList.remove("is-preloading");
    avisar();
  }

  /* pular: a noite some rápido e a mesa volta ao lugar */
  function pular() {
    if (acabou || saindo) return;
    saindo = true;
    raiz.classList.add("is-saindo");
    var dur = E.parado ? 450 : 380;
    var al = pegarAlvos();
    if (al[0] && al[0].style.transform && !E.parado) {
      al.forEach(function (a) {
        a.animate([{ transform: a.style.transform, opacity: a.style.opacity || 1 }, { transform: "none", opacity: 1 }],
          { duration: dur, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
      });
    }
    mesa.set("", "");
    avisar();
    raiz.animate([{ opacity: 1 }, { opacity: 0 }], { duration: dur, easing: "ease-out", fill: "forwards" })
      .finished.then(terminar, terminar);
    setTimeout(terminar, dur + 150);   /* se a aba estiver em segundo plano, a animação não anda */
  }
  var saindo = false;
  botaoPular.addEventListener("click", pular);
  addEventListener("keydown", function (e) { if (e.key === "Escape") pular(); });

  /* ---------- movimento reduzido: o conjunto parado e um fade ---------- */
  if (E.parado) {
    plano = CURTA;
    raiz.dataset.versao = "reduzida";
    desenhar(plano.abre[0] - 1);     /* conjunto montado, janela fechada */
    cena.style.opacity = 1;
    var inicio = performance.now();
    (function esperar() {
      if (acabou || saindo) return;
      if ((pronta && performance.now() - inicio > 700) || performance.now() - inicio > 3200) pular();
      else setTimeout(esperar, 60);
    })();
    return;
  }

  /* ---------- revisão: ?quadro=3400 congela a entrada nesse instante ---------- */
  var quadroFixo = parseFloat(new URLSearchParams(location.search).get("quadro"));
  if (!isNaN(quadroFixo)) {
    raiz.dataset.congelado = String(quadroFixo);
    (function fixar() {
      if (quadroFixo >= plano.abre[0] && !pronta) { desenhar(plano.abre[0] - 1); requestAnimationFrame(fixar); return; }
      desenhar(Math.min(quadroFixo, plano.fim));
    })();
    return;
  }

  /* ---------- o relógio ---------- */
  var t0 = performance.now(), pausa = 0, anterior = t0, esperaDesde = 0, desistiu = false;
  var portao = plano.abre[0];
  desenhar(0);
  requestAnimationFrame(function quadro(agora) {
    if (acabou || saindo) return;
    /* aba escondida ou travada: retoma de onde parou, sem pular cenas */
    var dt = agora - anterior;
    anterior = agora;
    if (dt > 400) pausa += dt - 50;   /* quadros lentos seguem o relógio; só travadas longas pausam */
    var t = agora - t0 - pausa;
    /* segura a pausa antes do portal até a mesa estar pronta */
    if (t > portao && !pronta && !desistiu) {
      if (!esperaDesde) esperaDesde = agora;
      if (agora - esperaDesde > 2500) desistiu = true;
      else { pausa += t - portao; t = portao; }
    }
    if (t >= plano.fim) { desenhar(plano.fim); terminar(); return; }
    desenhar(t);
    requestAnimationFrame(quadro);
  });
})();
