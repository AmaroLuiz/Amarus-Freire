/* =================================================================
   ENTRADA 5 · PARTÍCULAS — Three.js, shader próprio, bloom.
   Cada partícula tem três endereços, calculados uma vez:
     aCaos  — um braço de galáxia
     aLogo  — um ponto dentro do AF (amostrado do SVG da marca)
     aTexto — um ponto dentro de AMARUS / FREIRE (amostrado do texto)
   O shader só mistura os três com uA (caos → logo) e uB (logo → texto),
   cada partícula com o seu atraso, e uX empurra todas contra a câmera.
   ================================================================= */
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";

const E = window.Entrada;
const raiz = document.getElementById("particulas");
const num = raiz.querySelector("[data-n]");
const fase = raiz.querySelector("[data-fase]");
const ui = raiz.querySelector(".pt__ui");
const flash = raiz.querySelector(".pt__flash");
raiz.dataset.vivo = "1";

const LOGO_ESCURO = "M 638.54 756.25 C639.17,757.89 637.23,758.00 606.24,758.00 L 573.26 758.00 L 543.26 704.25 C526.76,674.69 496.05,619.67 475.00,582.00 C453.96,544.33 424.61,491.77 409.78,465.21 C391.98,433.31 383.04,416.35 383.46,415.25 C385.37,410.25 507.44,198.05 508.01,198.71 C509.07,199.92 630.80,413.32 631.56,415.28 C632.17,416.90 626.79,417.00 541.11,417.00 C491.00,417.00 450.00,417.26 450.00,417.57 C450.00,417.88 467.39,449.27 488.63,487.32 C509.88,525.37 542.34,583.50 560.76,616.50 C579.18,649.50 604.07,694.05 616.06,715.50 C628.06,736.95 638.18,755.29 638.54,756.25 ZM 831.00 757.58 C831.00,757.81 803.84,758.00 770.65,758.00 L 710.31 758.00 L 693.24 728.75 C683.86,712.66 658.59,669.44 637.09,632.70 C615.59,595.96 598.00,565.70 598.00,565.46 C598.00,565.22 613.37,564.91 632.16,564.76 L 666.33 564.50 L 673.17 544.00 C676.94,532.72 680.27,522.71 680.58,521.75 C681.10,520.10 678.09,520.00 626.82,519.98 C596.94,519.98 572.01,519.64 571.41,519.23 C570.81,518.83 564.90,509.27 558.27,498.00 L 546.22 477.50 L 606.86 477.24 C640.21,477.10 667.62,477.33 667.76,477.74 C667.91,478.16 683.70,505.27 702.85,538.00 C789.82,686.63 831.00,757.19 831.00,757.58 Z";
const LOGO_AZUL = "M 526.97 757.25 C526.97,757.66 449.79,758.00 355.44,758.00 C261.22,758.00 184.29,757.66 184.29,757.25 L 184.29 757.25 C195.01,737.77 355.41,458.01 355.85,458.03 C356.34,458.06 412.17,555.18 426.84,581.52 L 429.18 585.72 L 411.02 617.47 C401.03,634.93 392.61,649.84 392.32,650.60 C391.88,651.75 397.97,652.02 429.61,652.24 L 467.42 652.50 L 497.18 704.50 C513.55,733.10 526.95,756.84 526.97,757.25 Z";

function acabar() { raiz.remove(); }

if (E.parado) {
  E.progresso(300, () => {}).then(() => { E.revelarAbertura(); acabar(); });
} else {
  iniciar();
}

/* desenha num canvas e devolve os pixels pintados: [x, y, azul?] */
function amostrar(w, h, desenhar) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  desenhar(ctx);
  const d = ctx.getImageData(0, 0, w, h).data;
  const pts = [];
  for (let y = 0; y < h; y += 2) {
    for (let x = 0; x < w; x += 2) {
      const i = (y * w + x) * 4;
      if (d[i + 3] > 128) pts.push(x, y, d[i + 2] > d[i] ? 1 : 0);
    }
  }
  return pts;
}

async function iniciar() {
  try { await document.fonts.load('600 200px "Space Grotesk"'); } catch (e) { /* segue com a fonte de reserva */ }

  const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
  renderer.setSize(innerWidth, innerHeight);
  /* preto puro: no composer a cor de fundo seria codificada duas vezes e clarearia */
  renderer.setClearColor(0x000000, 1);
  raiz.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, innerWidth / innerHeight, 0.1, 100);
  camera.position.set(0, 0, 10);

  /* área visível no plano z = 0 */
  const visH = 2 * 10 * Math.tan(THREE.MathUtils.degToRad(35 / 2));
  const visW = visH * camera.aspect;

  /* ---------- os endereços ---------- */
  const N = innerWidth < 760 ? 10000 : 16000;

  const logoPts = amostrar(720, 620, (ctx) => {
    ctx.translate(-152, -170);
    ctx.fillStyle = "#ff0000"; ctx.fill(new Path2D(LOGO_ESCURO));
    ctx.fillStyle = "#0000ff"; ctx.fill(new Path2D(LOGO_AZUL));
  });
  const logoEsc = Math.min(3.4 / 620, (visW * 0.62) / 720);

  const TW = 1400, TH = 720;
  const textoPts = amostrar(TW, TH, (ctx) => {
    ctx.font = '600 300px "Space Grotesk", Arial, sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#ff0000"; ctx.fillText("AMARUS", TW / 2, TH * 0.28);
    ctx.fillStyle = "#0000ff"; ctx.fillText("FREIRE", TW / 2, TH * 0.72);
  });
  const textoEsc = Math.min(4.6 / TH, (visW * 0.86) / TW);

  const aCaos = new Float32Array(N * 3);
  const aLogo = new Float32Array(N * 3);
  const aTexto = new Float32Array(N * 3);
  const aCorL = new Float32Array(N);
  const aCorT = new Float32Array(N);
  const aRnd = new Float32Array(N);
  const nL = logoPts.length / 3, nT = textoPts.length / 3;
  for (let i = 0; i < N; i++) {
    /* galáxia de três braços, achatada e inclinada */
    const r = Math.pow(Math.random(), 0.55) * 6.2 + 0.25;
    const braco = (i % 3) * (Math.PI * 2 / 3);
    const ang = braco + r * 0.9 + (Math.random() - 0.5) * (0.9 / (r * 0.35 + 0.5));
    aCaos[i * 3] = Math.cos(ang) * r;
    aCaos[i * 3 + 1] = (Math.random() - 0.5) * 0.35 * (1.6 - r / 6.5);
    aCaos[i * 3 + 2] = Math.sin(ang) * r;

    const l = (Math.random() * nL | 0) * 3;
    aLogo[i * 3] = (logoPts[l] - 360 + Math.random() * 2) * logoEsc;
    aLogo[i * 3 + 1] = -(logoPts[l + 1] - 310 + Math.random() * 2) * logoEsc;
    aLogo[i * 3 + 2] = (Math.random() - 0.5) * 0.25;
    aCorL[i] = logoPts[l + 2];

    const t = (Math.random() * nT | 0) * 3;
    aTexto[i * 3] = (textoPts[t] - TW / 2 + Math.random() * 2) * textoEsc;
    aTexto[i * 3 + 1] = -(textoPts[t + 1] - TH / 2 + Math.random() * 2) * textoEsc;
    aTexto[i * 3 + 2] = (Math.random() - 0.5) * 0.15;
    aCorT[i] = textoPts[t + 2];

    aRnd[i] = Math.random();
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(aCaos, 3));
  geo.setAttribute("aLogo", new THREE.BufferAttribute(aLogo, 3));
  geo.setAttribute("aTexto", new THREE.BufferAttribute(aTexto, 3));
  geo.setAttribute("aCorL", new THREE.BufferAttribute(aCorL, 1));
  geo.setAttribute("aCorT", new THREE.BufferAttribute(aCorT, 1));
  geo.setAttribute("aRnd", new THREE.BufferAttribute(aRnd, 1));

  const U = {
    uT: { value: 0 }, uA: { value: 0 }, uB: { value: 0 }, uX: { value: 0 },
    uPix: { value: renderer.getPixelRatio() * innerHeight / 900 },
    uMouse: { value: new THREE.Vector3(99, 99, 0) },
    uIncl: { value: 0.5 },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms: U,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      uniform float uT, uA, uB, uX, uPix, uIncl;
      uniform vec3 uMouse;
      attribute vec3 aLogo, aTexto;
      attribute float aCorL, aCorT, aRnd;
      varying vec3 vCor;
      varying float vA;
      vec3 rotY(vec3 p, float a) { float c = cos(a), s = sin(a); return vec3(c*p.x + s*p.z, p.y, -s*p.x + c*p.z); }
      vec3 rotX(vec3 p, float a) { float c = cos(a), s = sin(a); return vec3(p.x, c*p.y - s*p.z, s*p.y + c*p.z); }
      float suave(float k) { k = clamp(k, 0., 1.); return k*k*k*(k*(k*6.-15.)+10.); }
      void main() {
        /* a galáxia gira mais rápido no centro */
        vec3 caos = rotY(position, uT * 0.22 / (0.45 + length(position.xz) * 0.25));
        caos = rotX(caos, uIncl);
        caos.y += sin(uT * 0.9 + aRnd * 6.28) * 0.04;

        float a = suave(uA * 1.5 - aRnd * 0.5);
        float b = suave(uB * 1.5 - aRnd * 0.5);
        vec3 p = mix(caos, aLogo, a);
        /* no caminho, cada partícula faz uma curva própria */
        p += vec3(sin(aRnd*41.+uT*.7), cos(aRnd*29.+uT), sin(aRnd*17.)*2.) * 0.9 * sin(a * 3.1416);
        vec3 q = mix(p, aTexto, b);
        q += vec3(cos(aRnd*33.+uT), sin(aRnd*21.+uT*.8), cos(aRnd*13.)*2.) * 0.7 * sin(b * 3.1416);
        /* respiração quando assentadas */
        q += vec3(sin(uT*1.3+aRnd*30.), cos(uT*1.1+aRnd*24.), sin(uT*1.7+aRnd*12.)) * 0.012;

        /* o mouse empurra */
        vec2 d = q.xy - uMouse.xy;
        float f = exp(-dot(d, d) * 2.2);
        q.xy += normalize(d + 1e-4) * 0.55 * f;
        q.z += 0.9 * f;

        /* explosão: para fora e contra a câmera */
        vec2 fora = normalize(q.xy + vec2(sin(aRnd*91.), cos(aRnd*57.)) * 0.4 + 1e-4);
        q.xy += fora * uX * (2. + aRnd * 5.);
        q.z += uX * uX * (6. + aRnd * 16.);

        vec4 mv = modelViewMatrix * vec4(q, 1.);
        gl_Position = projectionMatrix * mv;
        float tam = mix(2.2, 1.6, max(a, b)) * (0.55 + aRnd * 0.9);
        gl_PointSize = tam * uPix * 14. / -mv.z;

        vec3 branco = vec3(.86,.9,1.), azul = vec3(.1,.32,1.), ceu = vec3(.43,.61,.96);
        vec3 cCaos = mix(azul, ceu, aRnd) * (0.55 + 0.6 * smoothstep(5.5, 0., length(position.xz)));
        vec3 cLogo = mix(branco, azul * 1.3, aCorL);
        vec3 cTexto = mix(branco, azul * 1.3, aCorT);
        vCor = mix(mix(cCaos, cLogo, a), cTexto, b) + f * ceu * 0.6;
        vA = (1. - uX * 0.85) * 0.55;
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 vCor;
      varying float vA;
      void main() {
        float d = length(gl_PointCoord - .5);
        if (d > .5) discard;
        float k = smoothstep(.5, .0, d);

        gl_FragColor = vec4(vCor * k * vA, 1.);
      }`,
  });
  const pontos = new THREE.Points(geo, mat);
  scene.add(pontos);

  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.7, 0.4, 0.3);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  addEventListener("resize", () => {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
    composer.setSize(innerWidth, innerHeight);
    U.uPix.value = renderer.getPixelRatio() * innerHeight / 900;
  });

  /* mouse projetado no plano z = 0 */
  const ndc = new THREE.Vector2(9, 9);
  const alvoMouse = new THREE.Vector3(99, 99, 0);
  addEventListener("pointermove", (e) => {
    ndc.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
    const v = new THREE.Vector3(ndc.x, ndc.y, 0.5).unproject(camera).sub(camera.position).normalize();
    const t = -camera.position.z / v.z;
    alvoMouse.copy(camera.position).addScaledVector(v, t);
  });

  const est = { p: 0, b: 0, x: 0, incl: 0.55 };
  const relogio = new THREE.Clock();
  let vivo = true;
  function quadro() {
    if (!vivo) return;
    const t = relogio.getElapsedTime();
    U.uT.value = t;
    U.uA.value += (est.p - U.uA.value) * 0.05;
    U.uB.value = est.b;
    U.uX.value = est.x;
    U.uIncl.value += (est.incl - U.uIncl.value) * 0.04;
    U.uMouse.value.lerp(alvoMouse, 0.12);
    camera.position.x += (ndc.x * 0.6 * (1 - est.x) - camera.position.x) * 0.04;
    camera.position.y += (ndc.y * 0.4 * (1 - est.x) - camera.position.y) * 0.04;
    if (Math.abs(ndc.x) > 2) { camera.position.x *= 0.96; camera.position.y *= 0.96; }
    camera.lookAt(0, 0, 0);
    bloom.strength = 0.7 + est.x * 1.8;
    composer.render();
    requestAnimationFrame(quadro);
  }
  quadro();

  const anima = (dur, ease, aCada) => new Promise((pronto) => {
    const ini = performance.now();
    (function passo(agora) {
      const k = Math.min(1, (agora - ini) / dur);
      aCada(ease(k));
      if (k < 1) requestAnimationFrame(passo); else pronto();
    })(ini);
  });
  const inOut = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
  const quadIn = (k) => k * k * k;
  const espera = (ms) => new Promise((r) => setTimeout(r, ms));
  function trocarFase(txt) {
    fase.animate([{ transform: "none" }, { transform: "translateY(-100%)" }], { duration: 220, easing: "ease-in", fill: "forwards" })
      .onfinish = () => {
        fase.textContent = txt;
        fase.animate([{ transform: "translateY(100%)" }, { transform: "none" }], { duration: 420, easing: "cubic-bezier(.22,1,.36,1)", fill: "forwards" });
      };
  }

  /* ---------- 1. a galáxia vira o AF com o carregamento ---------- */
  let trocou = false;
  await E.progresso(3400, (p) => {
    num.textContent = String(Math.round(p * 100)).padStart(3, "0");
    est.p = Math.max(0, (p - 0.25) / 0.75);
    est.incl = 0.55 * (1 - Math.min(1, p * 1.4));
    if (p > 0.45 && !trocou) { trocou = true; trocarFase("Desenhando a marca"); }
  });
  est.p = 1;
  await espera(1100);

  /* ---------- 2. o AF vira AMARUS FREIRE ---------- */
  trocarFase("Amarus Freire");
  await anima(1700, inOut, (k) => { est.b = k; });
  await espera(900);

  /* ---------- 3. explode contra a câmera ---------- */
  ui.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, fill: "forwards" });
  const explosao = anima(1500, quadIn, (k) => { est.x = k; });
  await espera(850);
  flash.animate([{ opacity: 0 }, { opacity: 0.5, offset: 0.35 }, { opacity: 0 }], { duration: 900, easing: "ease-out", fill: "forwards" });
  raiz.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 800, delay: 250, easing: "ease-in-out", fill: "forwards" });
  E.revelarAbertura(250);
  await explosao;
  await espera(400);
  vivo = false;
  renderer.dispose();
  acabar();
}
