/* =============================================================
   HOLOGRAMA 3D DA LOGO AF (hero da mesa, etapa 12)
   -------------------------------------------------------------
   A logo AF sobe do papel como holograma (8,3 s do roteiro) e, a
   partir daí, a ROLAGEM da página conduz os 3 focos, na ordem
   Software → Marketing → Automação. O hero fica preso na tela
   (position: sticky) enquanto se rola a "trilha" e a logo gira para
   apresentar cada ponta. No fim da trilha a logo fica girando devagar
   e libera o espaço para o título e o botão (etapa 13).
   Não depende de mouse: funciona igual com toque, roda e teclado.

   Uso:
     <section class="holo-trilha">          ← alta (ex.: 420svh): é o "caminho" da rolagem
       <div class="holo-palco">             ← sticky, 100svh: vídeo + holograma
         <video …></video>
         <div class="holo" id="holograma">
       <nav class="holo__temas" aria-label="O que fazemos">
         <a class="holo-tema" data-tema="software" href="#software">…</a>
         <a class="holo-tema" data-tema="marketing" href="#marketing">…</a>
         <a class="holo-tema" data-tema="automacao" href="#automacao">…</a>
       </nav>
     </div></div></section>
     <script src="/js/holograma.js"></script>
     const holo = Holograma.criar(document.getElementById('holograma'), { midia: '#fundo', trilha: '.holo-trilha' });
     holo.iniciar();                 // a subida (8,3 s no roteiro do hero; rolar antes também inicia)

   Os textos e os links ficam no HTML (o Google lê). Para trocar
   o destino de um tema, troque o href do link.

   Eventos (disparados no elemento, com bubbles):
     holograma:pronto   o 3D carregou (ou caiu no modo plano)
     holograma:inicio   a logo começou a subir
     holograma:foco     detail.tema = 'software' | 'marketing' | 'automacao' | null
     holograma:livre    chegou ao fim da trilha: os focos acabaram. GANCHO DA ETAPA 13
                        (título e botão). Também existe a promessa holo.quandoLivre.
     holograma:preso    voltou da parte livre para os focos (rolou para cima).
   O elemento também recebe a variável CSS --holo-progresso (0 a 1).

   POSIÇÃO: tudo é medido em frações do quadro do vídeo (0 a 1), em
   PADRAO.enquadramentos, logo abaixo. Quando o Vídeo 3 real chegar,
   ajuste só `papel` (de onde sai o feixe), `centro` (onde a logo
   para) e `altura` (tamanho da logo).
   ============================================================= */
(function () {
    "use strict";

    const THREE_URL = "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js";

    /* Geometria exata de /favicon.svg, separada nas 3 peças da logo. */
    const LOGO = {
        caixa: { x: 507.645, y: 478.355, largura: 646.71, altura: 559.29 },
        pecas: {
            // ponta de cima: o "A"
            software: "M 638.54 756.25 C639.17,757.89 637.23,758.00 606.24,758.00 L 573.26 758.00 L 543.26 704.25 C526.76,674.69 496.05,619.67 475.00,582.00 C453.96,544.33 424.61,491.77 409.78,465.21 C391.98,433.31 383.04,416.35 383.46,415.25 C385.37,410.25 507.44,198.05 508.01,198.71 C509.07,199.92 630.80,413.32 631.56,415.28 C632.17,416.90 626.79,417.00 541.11,417.00 C491.00,417.00 450.00,417.26 450.00,417.57 C450.00,417.88 467.39,449.27 488.63,487.32 C509.88,525.37 542.34,583.50 560.76,616.50 C579.18,649.50 604.07,694.05 616.06,715.50 C628.06,736.95 638.18,755.29 638.54,756.25 Z",
            // ponta da esquerda: o triângulo azul
            marketing: "M 526.97 757.25 C526.97,757.66 449.79,758.00 355.44,758.00 C261.22,758.00 184.29,757.66 184.29,757.25 L 184.29 757.25 C195.01,737.77 355.41,458.01 355.85,458.03 C356.34,458.06 412.17,555.18 426.84,581.52 L 429.18 585.72 L 411.02 617.47 C401.03,634.93 392.61,649.84 392.32,650.60 C391.88,651.75 397.97,652.02 429.61,652.24 L 467.42 652.50 L 497.18 704.50 C513.55,733.10 526.95,756.84 526.97,757.25 Z",
            // ponta da direita: o "F"
            automacao: "M 831.00 757.58 C831.00,757.81 803.84,758.00 770.65,758.00 L 710.31 758.00 L 693.24 728.75 C683.86,712.66 658.59,669.44 637.09,632.70 C615.59,595.96 598.00,565.70 598.00,565.46 C598.00,565.22 613.37,564.91 632.16,564.76 L 666.33 564.50 L 673.17 544.00 C676.94,532.72 680.27,522.71 680.58,521.75 C681.10,520.10 678.09,520.00 626.82,519.98 C596.94,519.98 572.01,519.64 571.41,519.23 C570.81,518.83 564.90,509.27 558.27,498.00 L 546.22 477.50 L 606.86 477.24 C640.21,477.10 667.62,477.33 667.76,477.74 C667.91,478.16 683.70,505.27 702.85,538.00 C789.82,686.63 831.00,757.19 831.00,757.58 Z"
        },
        pontas: {
            software: [508.01, 198.71],
            marketing: [184.29, 757.25],
            automacao: [831.0, 757.58]
        }
    };
    const ORDEM = ["software", "marketing", "automacao"];
    const PROF = 26; // espessura da logo, em unidades do SVG
    const SALTO = 42; // quanto a peça em foco avança para a frente

    const PADRAO = {
        // No roteiro, iniciar() = 8,3 s do hero (fim do Vídeo 2).
        inicioNoHero: 8.3,

        // Onde cada fase começa, em progresso da trilha (0 = topo, 1 = fim).
        trechos: { software: 0.06, marketing: 0.34, automacao: 0.62, livre: 0.9 },
        // Pose da logo ao longo da trilha: [progresso, giro em y, inclinação em x],
        // em radianos. Entre dois pontos a pose muda suave; pontos iguais seguram.
        poses: [
            [0.00, -0.32, 0.00],  // entrada: de três-quartos
            [0.12, 0.00, 0.16],   // Software: de frente, ponta de cima vindo para a frente
            [0.28, 0.00, 0.16],
            [0.40, 0.50, 0.00],   // Marketing: ponta esquerda vem para a frente
            [0.56, 0.50, 0.00],
            [0.68, -0.50, 0.00],  // Automação: ponta direita vem para a frente
            [0.84, -0.50, 0.00],
            [0.96, 0.00, 0.00]    // livre: de frente, e começa a girar
        ],

        // Pontos em frações do quadro do vídeo (x, y), de 0 a 1.
        enquadramentos: {
            // Vídeo 3 de frente (1920×1080). Medido em blender/etapa6-frente.png.
            horizontal: {
                quadro: [1920, 1080],
                papel: [0.503, 0.885],  // desenho da logo no papel: de onde sai o feixe
                centro: [0.503, 0.535], // centro da logo quando termina de subir
                centroEstreito: [0.503, 0.505], // no celular em pé, um pouco mais alto (sobra lugar para o texto)
                altura: 0.27,           // altura da logo, em fração da altura do quadro
                larguraMax: 0.6         // nunca mais larga que 60% da tela
            },
            // Vídeo 3 vertical (1080×1920), do celular. PROVISÓRIO: conferir
            // quando o vídeo vertical chegar.
            vertical: {
                quadro: [1080, 1920],
                papel: [0.5, 0.8],
                centro: [0.5, 0.47],
                altura: 0.15,
                larguraMax: 0.6
            }
        },

        // Onde cada texto fica em relação à sua ponta, em alturas da logo.
        // lado: cima | esquerda | direita | baixo. Abaixo de `larguraEstreita`
        // (celular em pé) vale o grupo `estreito`.
        larguraEstreita: 720,
        rotulos: {
            largo: {
                software: { lado: "cima", dy: -0.13 },
                marketing: { lado: "esquerda", dx: -0.2, dy: -0.32, linha: 0.14 },
                automacao: { lado: "direita", dx: 0.2, dy: -0.66, linha: 0.14 }
            },
            estreito: {
                software: { lado: "cima", dy: -0.12 },
                marketing: { lado: "baixo", dy: 0.16, alinhar: "esquerda" },
                automacao: { lado: "baixo", dy: 0.16, alinhar: "direita" }
            }
        },

        calmo: null,      // null: segue o "reduzir movimento" do aparelho; true/false força
        plano: false,     // true: usa a logo plana em SVG, sem Three.js (também usada sem WebGL e com economia de dados)
        final: "lista",   // no fim da trilha: "lista" (os 3 nomes, pequenos, sob a logo) ou "nada"
        cores: { azul: "#155EE7", claro: "#7FA8FF", branco: "#EAF1FF" },
        fov: 22,
        dprMax: 1.75,
        esperaMax: 3,     // segundos que iniciar() espera o Three.js antes de usar a logo plana
        trilha: null,      // elemento (ou seletor) cuja rolagem conduz os focos
        voltaFinal: 26     // segundos por volta depois dos focos
    };

    /* ---------- utilitários ---------- */
    let promessaThree = null;
    function carregarThree() {
        if (!promessaThree) promessaThree = import(THREE_URL);
        return promessaThree;
    }

    const limitar = (v, a, b) => Math.min(b, Math.max(a, v));
    const suave = (t) => t * t * (3 - 2 * t);
    const saida = (t) => 1 - Math.pow(1 - t, 3);
    const misturar = (a, b, t) => a + (b - a) * t;
    const aproximar = (atual, alvo, vel, dt) => atual + (alvo - atual) * (1 - Math.exp(-vel * dt));
    const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

    function mesclar(base, extra) {
        const saidaObj = Array.isArray(base) ? base.slice() : Object.assign({}, base);
        Object.keys(extra || {}).forEach((chave) => {
            const v = extra[chave];
            const b = base ? base[chave] : undefined;
            saidaObj[chave] = (v && typeof v === "object" && !Array.isArray(v) && !(v instanceof Element) && b && typeof b === "object")
                ? mesclar(b, v) : v;
        });
        return saidaObj;
    }

    /* Lê M, L, C e Z (absolutos) e devolve um THREE.Shape centrado, com y para cima. */
    function formaDoCaminho(THREE, d) {
        const t = d.match(/[MLCZ]|-?\d*\.?\d+/gi);
        const forma = new THREE.Shape();
        const cx = LOGO.caixa.x, cy = LOGO.caixa.y;
        const p = (i) => [parseFloat(t[i]) - cx, cy - parseFloat(t[i + 1])];
        let i = 0, cmd = "";
        while (i < t.length) {
            if (/[MLCZ]/i.test(t[i])) {
                cmd = t[i++].toUpperCase();
                if (cmd === "Z") forma.closePath();
                continue;
            }
            if (cmd === "M") { const a = p(i); forma.moveTo(a[0], a[1]); i += 2; cmd = "L"; }
            else if (cmd === "L") { const a = p(i); forma.lineTo(a[0], a[1]); i += 2; }
            else if (cmd === "C") {
                const a = p(i), b = p(i + 2), c = p(i + 4);
                forma.bezierCurveTo(a[0], a[1], b[0], b[1], c[0], c[1]);
                i += 6;
            } else i++;
        }
        return forma;
    }

    /* ---------- shaders ---------- */
    // Luz somada no canvas transparente. O alfa é o maior canal da cor:
    // assim a soma continua sendo uma cor pré-multiplicada válida (sem
    // cores estranhas ao compor por cima do vídeo em nenhum navegador).
    const PM = /* glsl */`
        vec4 luzPM(vec3 c) {
            return vec4(c, max(c.r, max(c.g, c.b)));
        }
    `;

    const VS_PECA = /* glsl */`
        varying vec3 vN;
        varying vec3 vV;
        varying float vY;
        varying float vMundoY;
        void main() {
            vY = position.y / ${LOGO.caixa.altura.toFixed(2)} + 0.5;
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            vV = -mv.xyz;
            vN = normalMatrix * normal;
            vMundoY = (modelMatrix * vec4(position, 1.0)).y;
            gl_Position = projectionMatrix * mv;
        }`;

    // Corpo: fresnel (borda mais clara), linhas de varredura finas e uma
    // faixa de luz que passa devagar. A "frente" de revelação desenha a
    // logo de baixo para cima na subida.
    const FS_PECA = /* glsl */`
        uniform vec3 uAzul;
        uniform vec3 uClaro;
        uniform float uTempo;
        uniform float uRevela;
        uniform float uOpac;
        uniform float uMov;
        uniform float uDestaque;
        uniform float uApagado;
        varying vec3 vN;
        varying vec3 vV;
        varying float vY;
        varying float vMundoY;
        void main() {
            float frente = uRevela * 1.15 - 0.075;
            if (vY > frente) discard;
            float borda = (1.0 - smoothstep(0.0, 0.075, frente - vY)) * step(uRevela, 0.999);
            vec3 n = normalize(vN);
            vec3 v = normalize(vV);
            float fres = pow(1.0 - abs(dot(n, v)), 2.0);
            float linhas = 0.84 + 0.16 * sin(vMundoY * 2.1 - uTempo * 4.0 * uMov);
            float faixaY = fract(uTempo * 0.16) * 1.8 - 0.4;
            float faixa = exp(-pow((vY - faixaY) / 0.05, 2.0)) * uMov;
            float luz = (0.16 + 0.7 * fres) * linhas + faixa * 0.22;
            luz *= mix(1.0, 2.0, uDestaque) * mix(1.0, 0.36, uApagado);
            vec3 cor = mix(uAzul, uClaro, clamp(fres * 0.8 + uDestaque * 0.3, 0.0, 1.0));
            cor = mix(cor, vec3(0.9, 0.95, 1.0), borda * 0.8);
            float a = (luz + borda * 0.9) * uOpac;
            gl_FragColor = luzPM(cor * a);
        }`;

    const VS_BORDA = /* glsl */`
        varying float vY;
        varying float vMundoY;
        void main() {
            vY = position.y / ${LOGO.caixa.altura.toFixed(2)} + 0.5;
            vMundoY = (modelMatrix * vec4(position, 1.0)).y;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`;

    const FS_BORDA = /* glsl */`
        uniform vec3 uClaro;
        uniform vec3 uBranco;
        uniform float uTempo;
        uniform float uRevela;
        uniform float uOpac;
        uniform float uMov;
        uniform float uDestaque;
        uniform float uApagado;
        varying float vY;
        varying float vMundoY;
        void main() {
            float frente = uRevela * 1.15 - 0.075;
            if (vY > frente) discard;
            float linhas = 0.86 + 0.14 * sin(vMundoY * 2.1 - uTempo * 4.0 * uMov);
            float luz = 0.6 * linhas * mix(1.0, 1.7, uDestaque) * mix(1.0, 0.32, uApagado);
            vec3 cor = mix(uClaro, uBranco, 0.25 + uDestaque * 0.45);
            float a = luz * uOpac;
            gl_FragColor = luzPM(cor * a);
        }`;

    // Planos desenhados em coordenadas do mundo (pixels da tela).
    const VS_MUNDO = /* glsl */`
        varying vec2 vP;
        varying vec2 vUv;
        void main() {
            vUv = uv;
            vec4 m = modelMatrix * vec4(position, 1.0);
            vP = m.xy;
            gl_Position = projectionMatrix * viewMatrix * m;
        }`;

    const FS_HALO = /* glsl */`
        uniform vec3 uAzul;
        uniform float uForca;
        varying vec2 vUv;
        void main() {
            vec2 p = vUv * 2.0 - 1.0;
            float d = dot(p, p);
            float a = exp(-d * 3.2) * max(1.0 - d, 0.0) * 0.2 * uForca;
            gl_FragColor = luzPM(uAzul * a);
        }`;

    // Feixe que sai do papel e abre para cima até a logo.
    const FS_FEIXE = /* glsl */`
        uniform vec2 uB;
        uniform vec2 uT;
        uniform float uWB;
        uniform float uWT;
        uniform float uForca;
        uniform float uTempo;
        uniform float uMov;
        uniform vec3 uAzul;
        uniform vec3 uClaro;
        varying vec2 vP;
        void main() {
            float t = (vP.y - uB.y) / (uT.y - uB.y);
            if (t < 0.0 || t > 1.0) discard;
            float cx = mix(uB.x, uT.x, t);
            float hw = mix(uWB, uWT, t) * 0.5;
            float xn = (vP.x - cx) / hw;
            if (abs(xn) > 1.0) discard;
            float lados = pow(1.0 - xn * xn, 2.0);
            float nucleo = exp(-xn * xn * 9.0);
            float topo = 1.0 - smoothstep(0.62, 1.0, t);
            float raias = 0.78 + 0.22 * sin(xn * 17.0 + sin(vP.y * 0.018 - uTempo * 0.8 * uMov) * 1.6);
            float linhas = 0.9 + 0.1 * sin(vP.y * 2.1 - uTempo * 4.0 * uMov);
            float a = (lados * 0.3 + nucleo * 0.34) * mix(0.3, 1.0, pow(1.0 - t, 1.4)) * topo * raias * linhas * uForca;
            vec3 cor = mix(uAzul, uClaro, nucleo * 0.55);
            gl_FragColor = luzPM(cor * a);
        }`;

    // Mancha de luz no papel, na base do feixe.
    const FS_BASE = /* glsl */`
        uniform vec3 uAzul;
        uniform vec3 uBranco;
        uniform float uForca;
        varying vec2 vUv;
        void main() {
            vec2 p = vUv * 2.0 - 1.0;
            float r = dot(p, p);
            if (r > 1.0) discard;
            float miolo = exp(-r * 16.0);
            float a = (exp(-r * 3.5) * 0.55 + miolo * 0.5) * (1.0 - r) * uForca;
            vec3 cor = mix(uAzul, uBranco, miolo * 0.7);
            gl_FragColor = luzPM(cor * a);
        }`;

    // Poeira de luz subindo no feixe. A posição sai toda do shader.
    const VS_POEIRA = /* glsl */`
        attribute vec4 aSem;
        uniform vec2 uB;
        uniform vec2 uT;
        uniform float uWB;
        uniform float uWT;
        uniform float uTempo;
        uniform float uForca;
        uniform float uDpr;
        varying float vA;
        void main() {
            float t = fract(aSem.z + uTempo * (0.035 + aSem.w * 0.05));
            float cx = mix(uB.x, uT.x, t);
            float hw = mix(uWB, uWT, t) * 0.5;
            float x = cx + (aSem.x * 2.0 - 1.0) * hw * 0.8 + sin(uTempo * 0.6 + aSem.w * 6.283) * 3.0;
            float y = mix(uB.y, uT.y, t);
            vA = sin(3.14159 * t) * (0.3 + 0.7 * aSem.y) * uForca;
            gl_PointSize = (1.1 + aSem.y * 2.0) * uDpr;
            gl_Position = projectionMatrix * viewMatrix * vec4(x, y, 0.0, 1.0);
        }`;

    const FS_POEIRA = /* glsl */`
        uniform vec3 uClaro;
        varying float vA;
        void main() {
            vec2 c = gl_PointCoord - 0.5;
            float d = dot(c, c) * 4.0;
            if (d > 1.0) discard;
            float a = (1.0 - d) * vA * 0.7;
            gl_FragColor = luzPM(uClaro * a);
        }`;

    /* =============================================================
       criar(raiz, opcoes)
       ============================================================= */
    function criar(raiz, opcoesUsuario) {
        const op = mesclar(PADRAO, opcoesUsuario || {});
        const TR = op.trechos;
        const calmo = typeof op.calmo === "boolean" ? op.calmo : window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const economia = !!(navigator.connection && navigator.connection.saveData);
        const midia = typeof op.midia === "string" ? document.querySelector(op.midia) : op.midia || null;
        const trilha = typeof op.trilha === "string" ? document.querySelector(op.trilha) : op.trilha || null;
        const NS = "http://www.w3.org/2000/svg";

        /* ---------- montagem do DOM ---------- */
        raiz.classList.add("holo", "holo--montado");
        if (calmo) raiz.classList.add("holo--calmo");
        if (op.final === "nada") raiz.classList.add("holo--sem-lista");

        const temasEl = raiz.querySelector(".holo__temas");
        const links = {};
        ORDEM.forEach((t) => { links[t] = raiz.querySelector('.holo-tema[data-tema="' + t + '"]'); });

        const canvas = document.createElement("canvas");
        canvas.className = "holo__tela";
        canvas.setAttribute("aria-hidden", "true");

        const svgLinhas = document.createElementNS(NS, "svg");
        svgLinhas.setAttribute("class", "holo__linhas");
        svgLinhas.setAttribute("aria-hidden", "true");

        const alvo = document.createElement("div");
        alvo.className = "holo__alvo";
        alvo.setAttribute("aria-hidden", "true");

        const linhas = {}, pontos = {}, pulsos = {};
        ORDEM.forEach((t) => {
            const l = document.createElementNS(NS, "path");
            l.setAttribute("class", "holo__linha");
            l.setAttribute("pathLength", "1");
            const c = document.createElementNS(NS, "circle");
            c.setAttribute("class", "holo__ponto");
            c.setAttribute("r", "2.5");
            svgLinhas.append(l, c);
            linhas[t] = l;
            pontos[t] = c;
            const p = document.createElement("span");
            p.className = "holo__pulso";
            p.setAttribute("aria-hidden", "true");
            pulsos[t] = p;
        });

        const antes = temasEl || null;
        raiz.insertBefore(canvas, antes);
        raiz.insertBefore(svgLinhas, antes);
        ORDEM.forEach((t) => raiz.insertBefore(pulsos[t], antes));
        raiz.insertBefore(alvo, antes);

        /* ---------- estado ---------- */
        let L = null;                       // medidas da tela
        let modo = "carregando";            // "3d" | "plano"
        let G = null;                       // tudo do Three.js
        let plano = null;                   // logo em SVG, se não houver 3D
        let iniciado = false, esperando = false, livre = false;
        let relogio = 0, tempoVisual = 0, fase;
        let focoAuto = null, focoTeclado = null, focoAtual;
        let progresso = 0, progSuave = 0;   // rolagem da trilha, 0 a 1
        let theta = 0, phi = 0, giroLivre = 0;
        let visivel = true, pausado = false, raf = 0, ultimo = 0;
        const destaque = { software: 0, marketing: 0, automacao: 0 };
        const apagado = { software: 0, marketing: 0, automacao: 0 };
        const pontaTela = { software: [0, 0], marketing: [0, 0], automacao: [0, 0] };
        const ultimoRotulo = {};
        const quadroAtual = { cx: 0, cy: 0, escala: 1, opac: 0 };
        let resolverLivre;
        const quandoLivre = new Promise((r) => { resolverLivre = r; });
        let resolverPronto;
        const pronto = new Promise((r) => { resolverPronto = r; });

        const emitir = (nome, detail) => raiz.dispatchEvent(new CustomEvent(nome, { detail: detail || {}, bubbles: true }));

        /* ---------- medidas ---------- */
        function dimensoesMidia() {
            if (!midia) return null;
            const w = midia.videoWidth || midia.naturalWidth;
            const h = midia.videoHeight || midia.naturalHeight;
            return w && h ? [w, h] : null;
        }

        function posicaoDoObjeto() {
            if (!midia) return [0.5, 0.5];
            const palavras = { left: 0, top: 0, center: 0.5, right: 1, bottom: 1 };
            const partes = getComputedStyle(midia).objectPosition.split(/\s+/);
            return [0, 1].map((i) => {
                const v = partes[i] || "50%";
                if (v in palavras) return palavras[v];
                return v.endsWith("%") ? parseFloat(v) / 100 : 0.5;
            });
        }

        function medir() {
            const W = raiz.clientWidth, H = raiz.clientHeight;
            if (!W || !H) return;
            const nat = dimensoesMidia();
            const enq = op.enquadramentos[nat && nat[0] < nat[1] ? "vertical" : "horizontal"];
            const q = nat || enq.quadro;
            const pos = posicaoDoObjeto();
            const s = Math.max(W / q[0], H / q[1]);
            const dw = q[0] * s, dh = q[1] * s;
            const ox = (W - dw) * pos[0], oy = (H - dh) * pos[1];
            const mapa = (p) => [ox + p[0] * dw, oy + p[1] * dh];
            const k = Math.min(enq.altura * dh, enq.larguraMax * W * LOGO.caixa.altura / LOGO.caixa.largura);
            const estreito = W < op.larguraEstreita;
            const centro = mapa(estreito && enq.centroEstreito ? enq.centroEstreito : enq.centro);
            const papel = mapa(enq.papel);

            // O canvas cobre só a área da logo e do feixe: menos pixels para desenhar.
            const x0 = limitar(Math.floor(centro[0] - 1.05 * k), 0, W);
            const x1 = limitar(Math.ceil(centro[0] + 1.05 * k), 0, W);
            const y0 = limitar(Math.floor(centro[1] - 0.85 * k), 0, H);
            const y1 = limitar(Math.ceil(Math.max(papel[1] + 0.15 * k, centro[1] + 0.75 * k)), 0, H);

            L = { W, H, k, centro, papel, estreito, rect: [x0, y0, Math.max(1, x1 - x0), Math.max(1, y1 - y0)] };

            canvas.style.left = x0 + "px";
            canvas.style.top = y0 + "px";
            canvas.style.width = L.rect[2] + "px";
            canvas.style.height = L.rect[3] + "px";

            const larg = k * LOGO.caixa.largura / LOGO.caixa.altura;
            alvo.style.left = (centro[0] - larg * 0.55) + "px";
            alvo.style.top = (centro[1] - k * 0.55) + "px";
            alvo.style.width = (larg * 1.1) + "px";
            alvo.style.height = (k * 1.1) + "px";

            raiz.style.setProperty("--holo-x", centro[0].toFixed(1) + "px");
            raiz.style.setProperty("--holo-base", (centro[1] + k * 0.5 + Math.max(16, k * 0.09)).toFixed(1) + "px");
            raiz.style.setProperty("--holo-k", k.toFixed(1) + "px");

            const grupo = L.estreito ? op.rotulos.estreito : op.rotulos.largo;
            ORDEM.forEach((t) => {
                const c = grupo[t];
                const a = links[t];
                if (!a) return;
                a.classList.remove("holo-tema--cima", "holo-tema--baixo", "holo-tema--esquerda", "holo-tema--direita", "holo-tema--alinha-esquerda", "holo-tema--alinha-direita");
                a.classList.add("holo-tema--" + c.lado);
                if (c.alinhar) a.classList.add("holo-tema--alinha-" + c.alinhar);
                a._largura = a.offsetWidth;
                a._altura = a.offsetHeight;
                ultimoRotulo[t] = null;
            });

            if (G) dimensionar3D();
            if (plano) posicionarPlano();
        }

        /* ---------- 3D ---------- */
        function montar3D(THREE) {
            let renderer;
            try {
                renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
            } catch (e) {
                usarPlano();
                return;
            }
            renderer.setClearColor(0x000000, 0);

            const cena = new THREE.Scene();
            const camera = new THREE.PerspectiveCamera(op.fov, 1, 1, 10000);
            const grupo = new THREE.Group();
            const giro = new THREE.Group();
            grupo.add(giro);
            cena.add(grupo);

            const v3 = (hex) => new THREE.Vector3().fromArray(rgb(hex));
            const mistura = {
                transparent: true, depthWrite: false, depthTest: false,
                blending: THREE.CustomBlending, blendEquation: THREE.AddEquation,
                blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
                blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor
            };
            const comum = {
                uAzul: { value: v3(op.cores.azul) },
                uClaro: { value: v3(op.cores.claro) },
                uBranco: { value: v3(op.cores.branco) },
                uTempo: { value: 0 },
                uRevela: { value: 0 },
                uOpac: { value: 0 },
                uMov: { value: calmo ? 0 : 1 }
            };

            const pecas = {}, uniPecas = {};
            ORDEM.forEach((t) => {
                const geo = new THREE.ExtrudeGeometry(formaDoCaminho(THREE, LOGO.pecas[t]), { depth: PROF, bevelEnabled: false, curveSegments: 10 });
                geo.translate(0, 0, -PROF / 2);
                const u = Object.assign({}, comum, { uDestaque: { value: 0 }, uApagado: { value: 0 } });
                const malha = new THREE.Mesh(geo, new THREE.ShaderMaterial(Object.assign({
                    uniforms: u, vertexShader: VS_PECA, fragmentShader: PM + FS_PECA, side: THREE.DoubleSide
                }, mistura)));
                malha.renderOrder = 4;
                malha.userData.tema = t;
                const contorno = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 24), new THREE.ShaderMaterial(Object.assign({
                    uniforms: u, vertexShader: VS_BORDA, fragmentShader: PM + FS_BORDA
                }, mistura)));
                contorno.renderOrder = 5;
                malha.add(contorno);
                giro.add(malha);
                pecas[t] = malha;
                uniPecas[t] = u;
            });

            // brilho suave atrás da logo (não gira)
            const uHalo = { uAzul: comum.uAzul, uForca: { value: 0 } };
            const halo = new THREE.Mesh(new THREE.PlaneGeometry(LOGO.caixa.largura * 1.9, LOGO.caixa.altura * 1.6),
                new THREE.ShaderMaterial(Object.assign({ uniforms: uHalo, vertexShader: VS_MUNDO, fragmentShader: PM + FS_HALO }, mistura)));
            halo.position.z = -60;
            halo.renderOrder = 1;
            grupo.add(halo);

            // feixe, base no papel e poeira: dividem os mesmos parâmetros
            const uFeixe = {
                uAzul: comum.uAzul, uClaro: comum.uClaro, uBranco: comum.uBranco,
                uTempo: comum.uTempo, uMov: comum.uMov,
                uB: { value: new THREE.Vector2() }, uT: { value: new THREE.Vector2() },
                uWB: { value: 1 }, uWT: { value: 1 }, uForca: { value: 0 },
                uDpr: { value: 1 }
            };
            const feixe = new THREE.Mesh(new THREE.PlaneGeometry(1, 1),
                new THREE.ShaderMaterial(Object.assign({ uniforms: uFeixe, vertexShader: VS_MUNDO, fragmentShader: PM + FS_FEIXE }, mistura)));
            feixe.renderOrder = 2;
            feixe.frustumCulled = false;
            cena.add(feixe);

            const base = new THREE.Mesh(new THREE.PlaneGeometry(1, 1),
                new THREE.ShaderMaterial(Object.assign({ uniforms: uFeixe, vertexShader: VS_MUNDO, fragmentShader: PM + FS_BASE }, mistura)));
            base.renderOrder = 3;
            base.frustumCulled = false;
            cena.add(base);

            const N = 46;
            const sementes = new Float32Array(N * 4);
            for (let i = 0; i < sementes.length; i++) sementes[i] = Math.random();
            const geoPoeira = new THREE.BufferGeometry();
            geoPoeira.setAttribute("position", new THREE.BufferAttribute(new Float32Array(N * 3), 3));
            geoPoeira.setAttribute("aSem", new THREE.BufferAttribute(sementes, 4));
            const poeira = new THREE.Points(geoPoeira,
                new THREE.ShaderMaterial(Object.assign({ uniforms: uFeixe, vertexShader: VS_POEIRA, fragmentShader: PM + FS_POEIRA }, mistura)));
            poeira.frustumCulled = false;
            poeira.renderOrder = 3;
            poeira.visible = !calmo;
            cena.add(poeira);

            G = {
                THREE, renderer, cena, camera, grupo, giro, pecas, uniPecas, comum, uHalo, uFeixe, feixe, base,
                raycaster: new THREE.Raycaster(), vetor: new THREE.Vector3(), ndc: new THREE.Vector2()
            };
            modo = "3d";
            if (plano) { plano.remove(); plano = null; }
            raiz.classList.remove("holo--plano");
            raiz.classList.add("holo--3d");
            if (L) dimensionar3D();
            emitir("holograma:pronto", { modo });
            resolverPronto();
            acordar();
        }

        function dimensionar3D() {
            const dpr = Math.min(window.devicePixelRatio || 1, L.estreito ? Math.min(op.dprMax, 1.5) : op.dprMax);
            G.renderer.setPixelRatio(dpr);
            G.renderer.setSize(L.rect[2], L.rect[3], false);
            G.uFeixe.uDpr.value = dpr;
            const cam = G.camera;
            const D = (L.H / 2) / Math.tan(op.fov * Math.PI / 360);
            cam.aspect = L.W / L.H;
            cam.position.set(0, 0, D);
            cam.near = D * 0.1;
            cam.far = D * 3;
            cam.setViewOffset(L.W, L.H, L.rect[0], L.rect[1], L.rect[2], L.rect[3]);
            cam.updateProjectionMatrix();
        }

        /* ---------- logo plana (sem WebGL, economia de dados ou 3D atrasado) ---------- */
        function usarPlano() {
            if (modo === "3d" || plano) return;
            modo = "plano";
            const c = LOGO.caixa;
            plano = document.createElementNS(NS, "svg");
            plano.setAttribute("class", "holo__plano");
            plano.setAttribute("viewBox", (c.x - c.largura / 2) + " " + (c.y - c.altura / 2) + " " + c.largura + " " + c.altura);
            plano.setAttribute("aria-hidden", "true");
            ORDEM.forEach((t) => {
                const p = document.createElementNS(NS, "path");
                p.setAttribute("d", LOGO.pecas[t]);
                p.setAttribute("data-tema", t);
                plano.appendChild(p);
                p.addEventListener("click", () => links[t] && links[t].click());
            });
            raiz.insertBefore(plano, svgLinhas);
            raiz.classList.add("holo--plano");
            if (L) posicionarPlano();
            emitir("holograma:pronto", { modo });
            resolverPronto();
        }

        function posicionarPlano() {
            const k = L.k;
            plano.style.width = (k * LOGO.caixa.largura / LOGO.caixa.altura) + "px";
            plano.style.height = k + "px";
            plano.style.left = (L.centro[0] - k * LOGO.caixa.largura / LOGO.caixa.altura / 2) + "px";
            plano.style.top = (L.centro[1] - k / 2) + "px";
        }

        /* ---------- rolagem: a trilha conduz os focos ---------- */
        function lerProgresso() {
            if (!trilha) return 0;
            const r = trilha.getBoundingClientRect();
            const curso = r.height - window.innerHeight;
            return curso > 0 ? limitar(-r.top / curso, 0, 1) : 0;
        }

        function aoRolar() {
            progresso = lerProgresso();
            raiz.style.setProperty("--holo-progresso", progresso.toFixed(4));
            // quem rola antes da subida não fica esperando
            if (!iniciado && !esperando && progresso > 0.01) iniciar();
            acordar();
        }

        function faseNoProgresso(p) {
            if (p >= TR.livre) return "livre";
            if (p >= TR.automacao) return "automacao";
            if (p >= TR.marketing) return "marketing";
            if (p >= TR.software) return "software";
            return null;
        }

        // pose da logo (giro em y, inclinação em x) ao longo da trilha
        function poseEm(p) {
            const P = op.poses;
            if (p <= P[0][0]) return [P[0][1], P[0][2]];
            for (let i = 1; i < P.length; i++) {
                if (p <= P[i][0]) {
                    const a = P[i - 1], b = P[i];
                    const t = b[0] > a[0] ? suave((p - a[0]) / (b[0] - a[0])) : 1;
                    return [misturar(a[1], b[1], t), misturar(a[2], b[2], t)];
                }
            }
            const u = P[P.length - 1];
            return [u[1], u[2]];
        }

        function atualizarFase() {
            if (!iniciado) return;
            const f = faseNoProgresso(progresso);
            raiz.classList.toggle("holo--dica", f === null && relogio > 1.2);
            if (f === fase) return;
            fase = f;
            if (f === "livre") liberar();
            else {
                if (livre) {
                    livre = false;
                    raiz.classList.remove("holo--livre");
                    ORDEM.forEach((t) => { ultimoRotulo[t] = null; });
                    emitir("holograma:preso", {});
                }
                focoAuto = f;
                aplicarFoco();
            }
        }

        function liberar() {
            livre = true;
            focoAuto = null;
            ORDEM.forEach((t) => { if (links[t]) links[t].style.transform = ""; });
            raiz.classList.add("holo--livre");
            aplicarFoco();
            emitir("holograma:livre", { progresso });
            resolverLivre();
        }

        function aplicarFoco() {
            const f = focoTeclado || (livre ? null : focoAuto);
            if (f === focoAtual) return;
            focoAtual = f;
            ORDEM.forEach((t) => {
                const ligado = t === f;
                if (links[t]) links[t].classList.toggle("is-ativo", ligado);
                linhas[t].classList.toggle("is-ativo", ligado && !livre);
                pontos[t].classList.toggle("is-ativo", ligado && !livre);
                pulsos[t].classList.toggle("is-ativo", ligado);
            });
            raiz.classList.toggle("holo--com-foco", !!f);
            emitir("holograma:foco", { tema: f });
        }


        /* ---------- quadro a quadro ---------- */
        function quadro(agora) {
            raf = 0;
            const dt = Math.min((agora - ultimo) / 1000, 0.1);
            ultimo = agora;
            if (iniciado) relogio += dt;
            tempoVisual += dt;
            progresso = lerProgresso();
            progSuave = calmo ? progresso : aproximar(progSuave, progresso, 7, dt);
            atualizarFase();
            if (L && iniciado) {
                animar(dt);
                posicionarRotulos();
            }
            if (iniciado && !pausado && visivel && !document.hidden) raf = requestAnimationFrame(quadro);
        }

        function animar(dt) {
            const k = L.k;
            let forca, revela, opac, sub;
            if (calmo) {
                const f = suave(limitar(relogio / 0.9, 0, 1));
                forca = f; revela = 1; opac = f; sub = 1;
            } else {
                // feixe acende, a logo se desenha de baixo para cima e sobe;
                // a ponta de cima fica pronta antes do foco em Software (0,7 s)
                forca = suave(limitar(relogio / 0.4, 0, 1)) * (1 + 0.05 * Math.sin(tempoVisual * 1.3));
                revela = limitar((relogio - 0.05) / 0.6, 0, 1);
                opac = limitar((relogio - 0.04) / 0.3, 0, 1);
                sub = saida(limitar(relogio / 1.0, 0, 1));
                // tremidinha rara e leve, de holograma
                if (Math.sin(tempoVisual * 23.0) * Math.sin(tempoVisual * 7.3) > 0.82) opac *= 0.93;
            }

            const escala = 0.55 + 0.45 * sub;
            const inicioY = L.papel[1] - k * escala / 2;
            const flutua = calmo ? 0 : Math.sin(tempoVisual * 0.8) * k * 0.012 * sub;
            const cx = misturar(L.papel[0], L.centro[0], sub);
            const cy = misturar(inicioY, L.centro[1], sub) + flutua;
            quadroAtual.cx = cx; quadroAtual.cy = cy; quadroAtual.escala = escala; quadroAtual.opac = opac;

            // giro: a rolagem leva a logo de pose em pose (cada ponta vem para a
            // frente no seu foco); no fim da trilha ela dá voltas inteiras devagar
            if (calmo) { theta = 0; phi = 0; }
            else {
                const pose = poseEm(progSuave);
                const VOLTA = Math.PI * 2;
                if (livre) giroLivre += VOLTA / op.voltaFinal * dt;
                else giroLivre = aproximar(giroLivre, Math.round(giroLivre / VOLTA) * VOLTA, 2.5, dt);
                theta = pose[0] + giroLivre - (1 - sub) * 0.9 + Math.sin(tempoVisual * 0.45) * 0.05;
                phi = pose[1] + Math.sin(tempoVisual * 0.5) * 0.03;
            }

            const foco = focoAtual;
            ORDEM.forEach((t) => {
                destaque[t] = aproximar(destaque[t], foco === t ? 1 : 0, 6, dt);
                apagado[t] = aproximar(apagado[t], foco && foco !== t ? 1 : 0, 6, dt);
            });

            if (modo === "3d" && G) desenhar3D(cx, cy, escala, forca, revela, opac);
            else {
                if (plano) {
                    plano.style.opacity = opac.toFixed(3);
                    plano.style.transform = "translate3d(0," + (cy - L.centro[1]).toFixed(1) + "px,0) scale(" + escala.toFixed(3) + ")";
                    ORDEM.forEach((t) => plano.children[ORDEM.indexOf(t)].style.opacity = (1 - apagado[t] * 0.6).toFixed(3));
                }
                pontas2D(cx, cy, escala);
            }
        }

        function desenhar3D(cx, cy, escala, forca, revela, opac) {
            const { grupo, giro, pecas, uniPecas, comum, uHalo, uFeixe, feixe, base, renderer, cena, camera, vetor } = G;
            const W = L.W, H = L.H, k = L.k;
            const mx = (x) => x - W / 2, my = (y) => H / 2 - y;

            grupo.position.set(mx(cx), my(cy), 0);
            grupo.scale.setScalar(k * escala / LOGO.caixa.altura);
            giro.rotation.y = theta;
            giro.rotation.x = phi;

            comum.uTempo.value = tempoVisual;
            comum.uRevela.value = revela;
            comum.uOpac.value = opac;
            uHalo.uForca.value = opac;
            ORDEM.forEach((t) => {
                uniPecas[t].uDestaque.value = destaque[t];
                uniPecas[t].uApagado.value = apagado[t];
                pecas[t].position.z = destaque[t] * SALTO;
            });

            // feixe do papel até o meio da logo
            const bx = mx(L.papel[0]), by = my(L.papel[1]);
            const tx = mx(cx), ty = my(cy) + k * escala * 0.05;
            const wb = k * 0.36, wt = k * escala * 1.05;
            uFeixe.uB.value.set(bx, by);
            uFeixe.uT.value.set(tx, ty);
            uFeixe.uWB.value = wb;
            uFeixe.uWT.value = wt;
            uFeixe.uForca.value = forca;
            const xMin = Math.min(bx - wb / 2, tx - wt / 2), xMax = Math.max(bx + wb / 2, tx + wt / 2);
            feixe.position.set((xMin + xMax) / 2, (by + ty) / 2, -80);
            feixe.scale.set(Math.max(1, xMax - xMin), Math.max(1, Math.abs(ty - by)), 1);
            feixe.visible = ty > by + 1;
            base.position.set(bx, by, -80);
            base.scale.set(k * 1.0, k * 0.15, 1);

            renderer.render(cena, camera);

            // onde as pontas caíram na tela (para os textos e as linhas)
            const [x0, y0, rw, rh] = L.rect;
            const cxL = LOGO.caixa.x, cyL = LOGO.caixa.y;
            ORDEM.forEach((t) => {
                const pt = LOGO.pontas[t];
                vetor.set(pt[0] - cxL, cyL - pt[1], PROF / 2);
                pecas[t].localToWorld(vetor);
                vetor.project(camera);
                pontaTela[t][0] = x0 + (vetor.x + 1) / 2 * rw;
                pontaTela[t][1] = y0 + (1 - vetor.y) / 2 * rh;
            });
        }

        function pontas2D(cx, cy, escala) {
            const f = L.k * escala / LOGO.caixa.altura;
            ORDEM.forEach((t) => {
                const pt = LOGO.pontas[t];
                pontaTela[t][0] = cx + (pt[0] - LOGO.caixa.x) * f;
                pontaTela[t][1] = cy + (pt[1] - LOGO.caixa.y) * f;
            });
        }

        /* ---------- textos e linhas junto das pontas ---------- */
        function posicionarRotulos() {
            const grupo = L.estreito ? op.rotulos.estreito : op.rotulos.largo;
            const k = L.k, M = 14;
            ORDEM.forEach((t) => {
                const p = pontaTela[t];
                pulsos[t].style.transform = "translate3d(" + p[0].toFixed(1) + "px," + p[1].toFixed(1) + "px,0)";
                if (livre) return;
                const c = grupo[t], a = links[t];
                if (!a) return;
                const w = a._largura || 0, h = a._altura || 0;
                let caminho, x, y;
                if (c.lado === "cima" || c.lado === "baixo") {
                    const fim = [p[0], p[1] + c.dy * k];
                    caminho = [p, fim];
                    y = c.lado === "cima" ? fim[1] - 8 - h : fim[1] + 8;
                    if (c.alinhar === "esquerda") x = p[0] - 0.12 * k;
                    else if (c.alinhar === "direita") x = p[0] + 0.12 * k - w;
                    else x = p[0] - w / 2;
                } else {
                    const sinal = c.lado === "esquerda" ? -1 : 1;
                    const cotovelo = [p[0] + c.dx * k, p[1] + c.dy * k];
                    const fim = [cotovelo[0] + sinal * c.linha * k, cotovelo[1]];
                    caminho = [p, cotovelo, fim];
                    x = sinal < 0 ? fim[0] - 12 - w : fim[0] + 12;
                    y = fim[1] - h / 2;
                }
                x = limitar(x, M, L.W - M - w);
                y = limitar(y, M, L.H - M - h);

                const ant = ultimoRotulo[t];
                if (!ant || Math.abs(ant[0] - x) > 0.2 || Math.abs(ant[1] - y) > 0.2) {
                    a.style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0)";
                    ultimoRotulo[t] = [x, y];
                }
                linhas[t].setAttribute("d", "M" + caminho.map((q) => q[0].toFixed(1) + " " + q[1].toFixed(1)).join(" L"));
                pontos[t].setAttribute("cx", p[0].toFixed(1));
                pontos[t].setAttribute("cy", p[1].toFixed(1));
            });
        }

        /* ---------- clique ou toque numa peça da logo ---------- */
        function pecaSob(ev) {
            if (!G || modo !== "3d" || !iniciado) return null;
            const r = canvas.getBoundingClientRect();
            if (!r.width) return null;
            G.ndc.set((ev.clientX - r.left) / r.width * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
            G.raycaster.setFromCamera(G.ndc, G.camera);
            const achou = G.raycaster.intersectObjects(ORDEM.map((t) => G.pecas[t]), false)[0];
            return achou ? achou.object.userData.tema : null;
        }
        // Sem efeito de hover: só o cursor de link sobre as peças e o clique/toque.
        alvo.addEventListener("pointermove", (ev) => alvo.classList.toggle("is-sobre", !!pecaSob(ev)));
        alvo.addEventListener("pointerleave", () => alvo.classList.remove("is-sobre"));
        alvo.addEventListener("click", (ev) => {
            const t = pecaSob(ev);
            if (t && links[t]) links[t].click();
        });

        ORDEM.forEach((t) => {
            const a = links[t];
            if (!a) return;
            // teclado (Tab): o link em foco aparece, mesmo fora do seu trecho
            a.addEventListener("focus", () => { focoTeclado = t; aplicarFoco(); });
            a.addEventListener("blur", () => { focoTeclado = null; aplicarFoco(); });
        });

        /* ---------- pausa fora da tela ---------- */
        function acordar() {
            if (raf || !iniciado || pausado || !visivel || document.hidden) return;
            ultimo = performance.now();
            raf = requestAnimationFrame(quadro);
        }
        const observador = "IntersectionObserver" in window
            ? new IntersectionObserver(([e]) => { visivel = e.isIntersecting; acordar(); })
            : null;
        if (observador) observador.observe(raiz);
        const aoMudarAba = () => acordar();
        document.addEventListener("visibilitychange", aoMudarAba);

        const redimensionar = "ResizeObserver" in window ? new ResizeObserver(() => medir()) : null;
        if (redimensionar) redimensionar.observe(raiz);
        else window.addEventListener("resize", medir);
        if (midia) {
            midia.addEventListener("load", medir);
            midia.addEventListener("loadedmetadata", medir);
        }
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(medir);
        medir();

        window.addEventListener("scroll", aoRolar, { passive: true });
        aoRolar();

        /* ---------- carregar o Three.js ---------- */
        if (economia || op.plano) usarPlano();
        else {
            carregarThree().then((THREE) => {
                if (modo !== "3d" && raiz.isConnected) montar3D(THREE);
            }).catch(() => usarPlano());
        }

        /* ---------- API ---------- */
        function comecar() {
            esperando = false;
            iniciado = true;
            relogio = 0;
            fase = undefined;
            raiz.classList.add("holo--iniciado");
            emitir("holograma:inicio", {});
            acordar();
        }

        function iniciar() {
            if (iniciado || esperando) return;
            if (modo !== "carregando") { comecar(); return; }
            esperando = true;
            const limite = setTimeout(() => { usarPlano(); if (esperando) comecar(); }, op.esperaMax * 1000);
            pronto.then(() => { clearTimeout(limite); if (esperando) comecar(); });
        }

        // Rola a página até o meio do trecho de uma fase: null (início),
        // "software", "marketing", "automacao" ou "livre".
        const MEIOS = { software: 0.2, marketing: 0.48, automacao: 0.76, livre: 0.98 };
        function rolarPara(nomeFase, instantaneo) {
            if (!trilha) return;
            const r = trilha.getBoundingClientRect();
            const curso = r.height - window.innerHeight;
            const p = nomeFase ? MEIOS[nomeFase] : 0;
            window.scrollTo({ top: r.top + window.scrollY + curso * p, behavior: instantaneo ? "instant" : calmo ? "auto" : "smooth" });
        }

        function destruir() {
            iniciado = false;
            if (raf) cancelAnimationFrame(raf);
            if (observador) observador.disconnect();
            if (redimensionar) redimensionar.disconnect();
            else window.removeEventListener("resize", medir);
            window.removeEventListener("scroll", aoRolar);
            document.removeEventListener("visibilitychange", aoMudarAba);
            if (G) {
                G.cena.traverse((o) => {
                    if (o.geometry) o.geometry.dispose();
                    if (o.material) o.material.dispose();
                });
                G.renderer.dispose();
                G = null;
            }
            [canvas, svgLinhas, alvo, plano].concat(ORDEM.map((t) => pulsos[t])).forEach((el) => el && el.remove());
            raiz.classList.remove("holo--montado", "holo--iniciado", "holo--livre", "holo--dica", "holo--3d", "holo--plano", "holo--calmo", "holo--com-foco", "holo--sem-lista");
        }

        return {
            iniciar,
            rolarPara,
            pausar() { pausado = true; },
            retomar() { pausado = false; acordar(); },
            medir,
            destruir,
            quandoLivre,
            pronto,
            get tempo() { return relogio; },
            get progresso() { return progresso; },
            get fase() { return fase; },
            get modo() { return modo; },
            get opcoes() { return op; }
        };
    }

    window.Holograma = { criar, carregarThree, LOGO, PADRAO };
})();
