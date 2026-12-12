/* =============================================================
   HERO DA MESA · A SEQUÊNCIA DOS VÍDEOS (etapa 11 do PLANO-HERO-MESA.md)
   Vai junto de /css/hero-videos.css e, se houver, /js/holograma.js.

     parado  1-cima.webp   a mesa de cima, PARADA (= quadro q1), com a frase
     V2      2-inclinacao  q180–q283  o papel acende e a câmera inclina (1 vez)
     V3      3-frente      q284–q462  de frente, em loop; o holograma sobe

   Nada toca sozinho. O hero fica parado na vista de cima até a primeira
   rolagem (roda do mouse, toque, barra de rolagem ou teclado: setas,
   PageDown, PageUp, espaço). Aí o V2 começa direto.
   Por que direto no V2, sem o V1? O V1 é um loop que fecha no q1, e o
   q1 é o mesmo quadro que vem antes do q180 (diferença medida de 0,49
   em 255, igual à de um quadro para o seguinte dentro do V2). Então a
   imagem parada já é o começo do V2, e a rolagem responde na hora,
   sem esperar uma volta. O 1-cima.webm/.mp4 deixa de ser baixado.

   Emendas sem pulo:
   - o V2 e o V3 ficam empilhados sobre a imagem e já "aquecidos"
     (decodificados, parados no 1º quadro): aparecem no mesmo instante
     em que a imagem sai (rolagem) ou o V2 termina;
   - se o próximo ainda não estiver pronto, o que está na tela segura
     até o 1º quadro dele aparecer.

   Carregamento: a imagem parada primeiro; enquanto ela está na tela,
   o V2 e depois o V3 (WebM AV1 primeiro, MP4 de reserva). Com "reduzir
   movimento", ou se algum vídeo falhar, fica a imagem 3-frente-fim.webp
   (o estado final) com o holograma.

   O holograma (se for ligado aqui) só sobe com o V3 na tela. Até lá a
   rolagem não conduz os focos: o JS entrega ao holograma uma "porta"
   no lugar da trilha, que fica fechada (progresso 0) até o V3.

   Uso:
     const hero = HeroVideos.criar('#hero', {
       visivel: promessaDoFimDaEntrada,          // opcional
       holograma: { el: '#holograma', trilha: '#hero' }
     });
   Classes no hero: hs--aberto (a entrada acabou: a frase entra),
   hs--rolou (a 1ª rolagem: a frase sai), hs--holo, hs--parado,
   hs--calmo (reduzir movimento), hs--fim (título e botão na tela:
   no fim dos focos; na imagem parada, sempre que não há foco).
   Eventos no hero (com bubbles): hero:rolou, hero:v2, hero:v3,
   hero:parado (detail.motivo). hero.holo é o Holograma criado.
   ============================================================= */
(function () {
  "use strict";

  const PADRAO = {
    pasta: "/hero-mesa/video/",
    cima: "1-cima",                      // a imagem parada do começo (.webp)
    nomes: ["2-inclinacao", "3-frente"],
    fim: "3-frente-fim",                 // imagem parada do estado final
    primeiroQuadro: [180, 284],          // quadro do Blender em que cada vídeo começa
    fps: 30,
    formatos: [
      ["webm", 'video/webm; codecs="av01.0.08M.10"'],
      ["mp4", 'video/mp4; codecs="avc1.640029"']
    ],

    /* ---------- CELULAR: PONTO DE TROCA PARA OS VÍDEOS VERTICAIS ----------
       Hoje o celular usa os mesmos vídeos horizontais, cortados pelo
       object-fit: cover e centrados no papel (--hs-foco, no CSS).
       Na 2ª rodada de render, quando existirem em /hero-mesa/video/
         1-cima-vertical.webp, 2-inclinacao-vertical e 3-frente-vertical
         (.webm .mp4 .webp) e 3-frente-fim-vertical.webp,
       troque a linha abaixo por:
         vertical: { sufixo: "-vertical", quando: "(max-aspect-ratio: 4/5)" },
       A escolha é feita uma vez, ao abrir a página (girar o aparelho no
       meio da sequência não troca de vídeo). O holograma usa sozinho o
       enquadramento "vertical" quando o vídeo é em pé. */
    vertical: null,

    esperaMax: 8,       // s depois da rolagem sem o V2 pronto: desiste e mostra a imagem final
    calmo: null,        // null: segue o "reduzir movimento" do aparelho; true/false força
    visivel: null,      // Promise: quando a entrada termina. null = já
    holograma: null     // { el, trilha, opcoes }: cria o Holograma ligado à sequência
  };

  // teclas que rolam a página (e por isso também começam o vídeo)
  const TECLAS = ["ArrowDown", "ArrowUp", "PageDown", "PageUp", " ", "Spacebar", "End"];
  const pegar = (x) => (typeof x === "string" ? document.querySelector(x) : x);

  function criar(raizOuSeletor, opcoes) {
    const op = Object.assign({}, PADRAO, opcoes || {});
    const raiz = pegar(raizOuSeletor);
    if (!raiz) return null;

    const calmo = typeof op.calmo === "boolean" ? op.calmo
      : window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const vertical = !!(op.vertical && window.matchMedia(op.vertical.quando).matches);
    const sufixo = vertical ? op.vertical.sufixo : "";
    const url = (nome, ext) => op.pasta + nome + sufixo + "." + ext;

    const imgCima = raiz.querySelector('[data-hs="cima"]');
    const v2 = raiz.querySelector('[data-hs="v2"]');
    const v3 = raiz.querySelector('[data-hs="v3"]');
    const imgParada = raiz.querySelector('[data-hs="parado"]');
    if (!imgCima || !v2 || !v3) return null;
    const videos = [v2, v3];
    const camadas = [imgCima, v2, v3];

    raiz.classList.add("hs--js");
    raiz.classList.toggle("hs--calmo", calmo);
    raiz.classList.toggle("hs--vertical", vertical);
    if (vertical) {
      imgCima.src = url(op.cima, "webp");
      if (imgParada) imgParada.src = url(op.fim, "webp");
    }

    /* ---------- registro (para conferir as emendas) ---------- */
    const t0 = performance.now();
    const registro = [];
    const emendas = [];
    const anotar = (evento, extra) => registro.push(Object.assign({ evento, ms: Math.round(performance.now() - t0) }, extra || {}));
    const emitir = (nome, detail) => raiz.dispatchEvent(new CustomEvent(nome, { detail: detail || {}, bubbles: true }));

    let estado = "cima";      // cima | v2 | v3 | parado
    let atual = null;         // o vídeo que deve estar tocando
    let rolou = false;
    const aquecido = new Set();
    const visto = new Map();  // vídeo → último quadro do Blender que apareceu

    /* ---------- fontes ---------- */
    function ligarFontes(v, i) {
      if (v.dataset.hsFontes) return;
      v.dataset.hsFontes = "1";
      v.poster = url(op.nomes[i], "webp");
      op.formatos.forEach(([ext, tipo], k) => {
        const s = document.createElement("source");
        s.src = url(op.nomes[i], ext);
        s.type = tipo;
        // o erro na última fonte = nenhuma serviu
        if (k === op.formatos.length - 1) s.addEventListener("error", () => falhar(op.nomes[i] + ": nenhuma fonte carregou"));
        v.appendChild(s);
      });
      v.addEventListener("error", () => falhar(op.nomes[i] + ": erro do vídeo"));
      v.preload = "auto";
      v.load();
    }

    function tocar(v) {
      const p = v.play();
      if (p && p.catch) p.catch((e) => { if (e && e.name !== "AbortError" && v === atual) falhar("play: " + e.name); });
    }

    // Toca um instante e volta ao 1º quadro: o decodificador fica pronto
    // e o 1º quadro já está pintado (invisível) para a troca.
    function aquecer(v) {
      return new Promise((ok) => {
        const fim = () => {
          if (v === atual) { ok(); return; }   // a rolagem já pediu este vídeo: não parar
          v.pause();
          const pronto = () => { aquecido.add(v); ok(); };
          if (v.currentTime === 0) pronto();
          else { v.addEventListener("seeked", pronto, { once: true }); v.currentTime = 0; }
        };
        const p = v.play();
        if (p && p.then) p.then(fim, () => ok());
        else fim();
      });
    }

    function mostrar(el) { camadas.forEach((x) => x.classList.toggle("is-ativa", x === el)); }

    /* quadro do Blender que cada vídeo está mostrando (só para o registro) */
    videos.forEach((v, i) => {
      if (!v.requestVideoFrameCallback) return;
      const cb = (agora, meta) => {
        if (v === atual) visto.set(v, op.primeiroQuadro[i] + Math.round(meta.mediaTime * op.fps));
        v.requestVideoFrameCallback(cb);
      };
      v.requestVideoFrameCallback(cb);
    });

    /* ---------- troca: da imagem para o V2, do V2 para o V3 ---------- */
    function trocar(de, para, nome) {
      estado = nome;
      atual = para;
      const tTroca = performance.now();
      const i = videos.indexOf(para);
      // o que estava na tela: a imagem (= q1, que equivale ao q179 + 1) ou o
      // último quadro do V2 (o "ended" deixa ele na tela)
      const ultimo = de === imgCima ? "cima (q1)"
        : op.primeiroQuadro[videos.indexOf(de)] + Math.round(de.currentTime * op.fps) - 1;
      const fazer = () => {
        if (estado !== nome) return;
        mostrar(para);
        const quadro = op.primeiroQuadro[i] + Math.round(para.currentTime * op.fps);
        emendas.push({ para: nome, antes: ultimo, depois: quadro, ms: Math.round(performance.now() - tTroca) });
        anotar(nome, { quadro });
        emitir("hero:" + nome, { quadro });
        if (nome === "v2") prepararV3();
        if (nome === "v3") liberarHolograma();
      };
      if (aquecido.has(para) && para.readyState >= 2 && para.currentTime === 0) {
        // o 1º quadro já está pintado: aparece agora e segue tocando
        fazer();
        tocar(para);
      } else {
        // ainda não estava pronto: o que está na tela segura até o
        // 1º quadro deste aparecer
        if (para.requestVideoFrameCallback) para.requestVideoFrameCallback(fazer);
        else para.addEventListener("playing", fazer, { once: true });
        tocar(para);
        if (para === v2) {
          setTimeout(() => { if (estado === "v2" && !v2.classList.contains("is-ativa")) falhar("V2 não ficou pronto em " + op.esperaMax + " s"); }, op.esperaMax * 1000);
        }
      }
    }
    v2.addEventListener("ended", () => { if (estado === "v2") trocar(v2, v3, "v3"); });

    function prepararV3() {
      const ir = () => { if (estado === "v2") aquecer(v3).then(() => anotar("v3-pronto")); };
      if (v3.readyState >= 2) ir();
      else v3.addEventListener("loadeddata", ir, { once: true });
    }

    /* ---------- a 1ª rolagem ---------- */
    function aoRolar(porque) {
      if (rolou) return;
      rolou = true;
      raiz.classList.add("hs--rolou");      // a frase sai
      anotar("rolou", { porque });
      emitir("hero:rolou", { porque });
      if (estado === "cima") trocar(imgCima, v2, "v2");
    }

    /* ---------- imagem parada: reduzir movimento ou falha ---------- */
    function falhar(motivo) { if (estado !== "parado") parar(motivo); }
    function parar(motivo) {
      estado = "parado";
      atual = null;
      if (imgParada) imgParada.loading = "eager";
      raiz.classList.add("hs--parado");
      // sem vídeo ou com "reduzir movimento": título e botão aparecem logo
      mostrarFinal(true);
      camadas.forEach((el) => el.classList.remove("is-ativa"));
      videos.forEach((v) => v.pause());
      anotar("parado", { motivo });
      emitir("hero:parado", { motivo });
      // para de baixar o que sobrou (depois do fade)
      setTimeout(() => videos.forEach((v) => {
        v.querySelectorAll("source").forEach((s) => s.remove());
        v.removeAttribute("src");
        v.load();
      }), 700);
      visivel.then(liberarHolograma);
    }

    /* ---------- o estado final: título e botão ---------- */
    function mostrarFinal(sim) { raiz.classList.toggle("hs--fim", sim); }
    raiz.addEventListener("holograma:livre", () => mostrarFinal(true));
    raiz.addEventListener("holograma:preso", () => { if (estado !== "parado") mostrarFinal(false); });
    // na imagem parada o título só sai enquanto um tema está em foco
    raiz.addEventListener("holograma:foco", (e) => { if (estado === "parado") mostrarFinal(!e.detail.tema); });

    /* ---------- holograma ---------- */
    let holo = null, porta = null;
    if (op.holograma && window.Holograma) {
      const trilha = pegar(op.holograma.trilha);
      // a "porta" faz o papel da trilha: fechada, o holograma lê progresso 0
      porta = {
        aberta: false,
        getBoundingClientRect() {
          const r = trilha.getBoundingClientRect();
          if (this.aberta) return r;
          const top = Math.max(0, r.top);
          return { top, bottom: top + r.height, left: r.left, right: r.right, width: r.width, height: r.height, x: r.left, y: top };
        }
      };
      holo = window.Holograma.criar(pegar(op.holograma.el), Object.assign({
        midia: calmo ? imgParada : v3,
        trilha: porta,
        calmo
      }, op.holograma.opcoes || {}));
    }
    function liberarHolograma() {
      if (raiz.classList.contains("hs--holo")) return;
      raiz.classList.add("hs--holo");
      anotar("holograma");
      if (!holo) { mostrarFinal(true); return; }
      porta.aberta = true;
      holo.iniciar();
      window.dispatchEvent(new Event("scroll"));   // o holograma relê a rolagem
    }

    /* ---------- quando a entrada termina ---------- */
    const visivel = Promise.resolve(op.visivel || null).then(() => {
      anotar("visivel");
      raiz.classList.add("hs--aberto");     // a frase entra
    });

    /* ---------- pausa fora da tela e com a aba escondida ---------- */
    let naTela = true;
    function retomar() {
      if (!atual || estado === "parado") return;
      if (document.hidden || !naTela) { if (!atual.paused) atual.pause(); return; }
      if (atual.paused && !atual.ended) tocar(atual);
    }
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((e) => { naTela = e[0].isIntersecting; retomar(); }).observe(raiz);
    }
    document.addEventListener("visibilitychange", retomar);

    /* ---------- começo ---------- */
    if (calmo) {
      parar("reduzir movimento");
    } else {
      mostrar(imgCima);
      // enquanto a mesa está parada: o V2 baixa e fica aquecido, depois o V3
      const carregar = () => {
        anotar("carrega-v2");
        ligarFontes(v2, 0);
        v2.addEventListener("loadeddata", () => {
          anotar("v2-carregado");
          ligarFontes(v3, 1);   // o V3 entra na fila depois do V2
          if (estado === "cima") aquecer(v2).then(() => anotar("v2-pronto"));
        }, { once: true });
      };
      // a imagem parada tem prioridade: o V2 começa a baixar logo depois dela
      if (imgCima.complete) carregar();
      else { imgCima.addEventListener("load", carregar, { once: true }); imgCima.addEventListener("error", carregar, { once: true }); }
    }

    // a 1ª rolagem, depois da entrada (antes dela a página está presa)
    visivel.then(() => {
      const tipos = ["wheel", "touchmove", "scroll", "keydown"];
      const ouvir = (e) => {
        if (e.type === "keydown" && TECLAS.indexOf(e.key) < 0) return;
        if (e.type === "scroll" && window.scrollY < 2) return;
        tipos.forEach((t) => window.removeEventListener(t, ouvir));
        aoRolar(e.type === "keydown" ? "tecla " + (e.key === " " ? "espaço" : e.key) : e.type);
      };
      tipos.forEach((t) => window.addEventListener(t, ouvir, { passive: true }));
    });

    return {
      get estado() { return estado; },
      get atual() { return atual; },
      get quadro() { return atual ? visto.get(atual) : null; },
      get holo() { return holo; },
      registro,
      emendas,
      comecar: () => aoRolar("manual"),
      opcoes: op
    };
  }

  window.HeroVideos = { criar, PADRAO };
})();
