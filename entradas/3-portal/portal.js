/* =================================================================
   ENTRADA 3 · PORTAL — Three.js.
   1. As três peças do AF (o A, o F e o triângulo azul), extrudadas
      do SVG da marca, chegam do escuro e se encaixam com o
      carregamento. O mouse inclina a marca.
   2. Pronta, a marca gira de frente, depois voa contra a câmera.
   3. Um portal circular se abre do centro e revela a página.
   ================================================================= */
import * as THREE from "three";
import { SVGLoader } from "three/addons/loaders/SVGLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const E = window.Entrada;
const raiz = document.getElementById("portal");
const anel = document.querySelector(".p__anel");
const num = raiz.querySelector("[data-n]");
const barra = raiz.querySelector(".p__barra b");
const ui = raiz.querySelector(".p__ui");
raiz.dataset.vivo = "1";

function acabar() {
  raiz.remove();
  anel.remove();
}

if (E.parado) {
  E.progresso(300, () => {}).then(() => { E.revelarAbertura(); acabar(); });
} else {
  iniciar();
}

function iniciar() {
  const SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="152 170 711 616">
<path d="M 638.54 756.25 C639.17,757.89 637.23,758.00 606.24,758.00 L 573.26 758.00 L 543.26 704.25 C526.76,674.69 496.05,619.67 475.00,582.00 C453.96,544.33 424.61,491.77 409.78,465.21 C391.98,433.31 383.04,416.35 383.46,415.25 C385.37,410.25 507.44,198.05 508.01,198.71 C509.07,199.92 630.80,413.32 631.56,415.28 C632.17,416.90 626.79,417.00 541.11,417.00 C491.00,417.00 450.00,417.26 450.00,417.57 C450.00,417.88 467.39,449.27 488.63,487.32 C509.88,525.37 542.34,583.50 560.76,616.50 C579.18,649.50 604.07,694.05 616.06,715.50 C628.06,736.95 638.18,755.29 638.54,756.25 ZM 831.00 757.58 C831.00,757.81 803.84,758.00 770.65,758.00 L 710.31 758.00 L 693.24 728.75 C683.86,712.66 658.59,669.44 637.09,632.70 C615.59,595.96 598.00,565.70 598.00,565.46 C598.00,565.22 613.37,564.91 632.16,564.76 L 666.33 564.50 L 673.17 544.00 C676.94,532.72 680.27,522.71 680.58,521.75 C681.10,520.10 678.09,520.00 626.82,519.98 C596.94,519.98 572.01,519.64 571.41,519.23 C570.81,518.83 564.90,509.27 558.27,498.00 L 546.22 477.50 L 606.86 477.24 C640.21,477.10 667.62,477.33 667.76,477.74 C667.91,478.16 683.70,505.27 702.85,538.00 C789.82,686.63 831.00,757.19 831.00,757.58 Z" fill="#0B0B0B"/>
<path d="M 526.97 757.25 C526.97,757.66 449.79,758.00 355.44,758.00 C261.22,758.00 184.29,757.66 184.29,757.25 L 184.29 757.25 C195.01,737.77 355.41,458.01 355.85,458.03 C356.34,458.06 412.17,555.18 426.84,581.52 L 429.18 585.72 L 411.02 617.47 C401.03,634.93 392.61,649.84 392.32,650.60 C391.88,651.75 397.97,652.02 429.61,652.24 L 467.42 652.50 L 497.18 704.50 C513.55,733.10 526.95,756.84 526.97,757.25 Z" fill="#2A4FFB"/>
</svg>`;

  /* ---------- palco ---------- */
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
  renderer.setSize(innerWidth, innerHeight);
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(0x03060b, 1);
  raiz.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(32, innerWidth / innerHeight, 0.05, 100);
  camera.position.set(0, 0, 9);

  const luz = new THREE.DirectionalLight(0x6e9cf5, 2.2);
  luz.position.set(-4, 3, 5);
  scene.add(luz);
  const recorte = new THREE.DirectionalLight(0xffffff, 1.4);
  recorte.position.set(5, -2, -3);
  scene.add(recorte);

  /* ---------- as peças da marca ---------- */
  const matPorcelana = new THREE.MeshPhysicalMaterial({
    color: 0xeef1f6, roughness: 0.28, metalness: 0.0, clearcoat: 1, clearcoatRoughness: 0.12,
  });
  const matAzul = new THREE.MeshPhysicalMaterial({
    color: 0x0a2fd0, roughness: 0.32, metalness: 0.0, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 0.55,
  });

  const ESC = 1 / 210;
  const data = new SVGLoader().parse(SVG);
  const marca = new THREE.Group();
  scene.add(marca);
  const pecas = [];
  data.paths.forEach((path) => {
    const azul = /42,\s*79,\s*251|2a4ffb/i.test(path.userData.style.fill || "");
    SVGLoader.createShapes(path).forEach((shape) => {
      const g = new THREE.ExtrudeGeometry(shape, {
        depth: 70, bevelEnabled: true, bevelThickness: 9, bevelSize: 6, bevelSegments: 8, curveSegments: 40,
      });
      g.rotateX(Math.PI);          /* SVG tem y para baixo: vira sem inverter as faces */
      g.scale(ESC, ESC, ESC);
      g.computeBoundingBox();
      const c = new THREE.Vector3();
      g.boundingBox.getCenter(c);
      g.translate(-c.x, -c.y, -c.z);
      const m = new THREE.Mesh(g, azul ? matAzul : matPorcelana);
      m.userData.casa = c.clone();
      marca.add(m);
      pecas.push(m);
    });
  });
  /* centraliza o conjunto */
  const centro = new THREE.Vector3();
  pecas.forEach((m) => centro.add(m.userData.casa));
  centro.divideScalar(pecas.length);
  const caixa = new THREE.Box3();
  pecas.forEach((m) => {
    m.userData.casa.sub(centro);
    m.geometry.computeBoundingBox();
    caixa.union(m.geometry.boundingBox.clone().translate(m.userData.casa));
  });
  const meio = new THREE.Vector3();
  caixa.getCenter(meio);
  pecas.forEach((m, i) => {
    m.userData.casa.sub(meio);
    /* de onde cada peça vem: longe, girada, cada uma de um lado */
    const lado = [-1, 1, 0][i % 3];
    m.userData.de = new THREE.Vector3(lado * 4.5, (i === 2 ? -3.8 : 2.6 * (i ? -1 : 1)), -9 - i * 2);
    m.userData.giro = new THREE.Euler(Math.PI * (0.8 + i * 0.3), Math.PI * (i % 2 ? -1.2 : 1.1), Math.PI * 0.5 * lado);
    m.userData.atraso = i * 0.14;
  });

  /* ---------- poeira ao fundo ---------- */
  const N = 900;
  const pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 22;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 14;
    pos[i * 3 + 2] = -Math.random() * 18 - 1;
  }
  const pg = new THREE.BufferGeometry();
  pg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const poeira = new THREE.Points(pg, new THREE.PointsMaterial({
    color: 0x6e9cf5, size: 0.035, transparent: true, opacity: 0.7, depthWrite: false,
  }));
  scene.add(poeira);

  /* ---------- estado ---------- */
  const est = { p: 0, monta: 0, giroExtra: 0, voo: 0, frente: 0 };
  const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
  addEventListener("pointermove", (e) => {
    mouse.x = e.clientX / innerWidth * 2 - 1;
    mouse.y = e.clientY / innerHeight * 2 - 1;
  });
  addEventListener("resize", () => {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
  });

  const expoOut = (k) => (k >= 1 ? 1 : 1 - Math.pow(2, -10 * k));
  const clamp01 = (k) => Math.max(0, Math.min(1, k));
  const q0 = new THREE.Quaternion();
  const qA = new THREE.Quaternion();
  const relogio = new THREE.Clock();
  let vivo = true;

  /* em telas estreitas a marca fica menor */
  const tamanho = () => Math.min(1, innerWidth / innerHeight / 1.2) * 0.95 + 0.05;

  function quadro() {
    if (!vivo) return;
    const t = relogio.getElapsedTime();
    est.monta += (est.p - est.monta) * 0.07;
    mouse.sx += (mouse.x - mouse.sx) * 0.05;
    mouse.sy += (mouse.y - mouse.sy) * 0.05;

    pecas.forEach((m) => {
      const k = expoOut(clamp01((est.monta - m.userData.atraso) / (1 - 0.28)));
      m.position.lerpVectors(m.userData.de, m.userData.casa, k);
      qA.setFromEuler(m.userData.giro);
      m.quaternion.slerpQuaternions(qA, q0, k);
    });

    const calma = 1 - est.frente;
    marca.rotation.y = (Math.sin(t * 0.6) * 0.32 + mouse.sx * 0.55) * calma + est.giroExtra;
    marca.rotation.x = (Math.cos(t * 0.5) * 0.08 + mouse.sy * 0.3) * calma;
    marca.position.z = est.voo;
    marca.scale.setScalar(tamanho());

    poeira.rotation.y = t * 0.015 + mouse.sx * 0.05;
    poeira.position.z = est.voo * 0.6;

    renderer.render(scene, camera);
    requestAnimationFrame(quadro);
  }
  quadro();

  function anima(dur, ease, aCada) {
    return new Promise((pronto) => {
      const ini = performance.now();
      (function passo(agora) {
        const k = Math.min(1, (agora - ini) / dur);
        aCada(ease(k));
        if (k < 1) requestAnimationFrame(passo); else pronto();
      })(ini);
    });
  }
  const inOut = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
  const expoIn = (k) => (k <= 0 ? 0 : Math.pow(2, 10 * k - 10));
  const expoInOut = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : k < 0.5 ? Math.pow(2, 20 * k - 10) / 2 : (2 - Math.pow(2, -20 * k + 10)) / 2);
  const espera = (ms) => new Promise((r) => setTimeout(r, ms));

  /* ---------- 1. monta com o carregamento ---------- */
  E.progresso(3000, (p) => {
    est.p = p;
    num.textContent = String(Math.round(p * 100)).padStart(3, "0");
    barra.style.transform = `scaleX(${p})`;
  })
    .then(() => espera(900))   /* deixa a última peça assentar */
    .then(() => {
      /* ---------- 2. de frente, depois o voo ---------- */
      ui.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, fill: "forwards" });
      return anima(900, inOut, (k) => { est.frente = k; });
    })
    .then(() => {
      const portal = anima(1500, expoInOut, (k) => {
        const r = k * Math.hypot(innerWidth, innerHeight) * 0.55;
        const mask = `radial-gradient(circle at 50% 50%, transparent ${r}px, #000 ${r + 1}px)`;
        raiz.style.webkitMaskImage = mask;
        raiz.style.maskImage = mask;
        anel.style.width = anel.style.height = `${r * 2}px`;
        anel.style.opacity = k < 0.02 ? 0 : String(1 - k);
      });
      E.revelarAbertura(500);
      anima(1700, expoIn, (k) => {
        est.giroExtra = k * Math.PI * 1.5;
        est.voo = k * 8.6;
      });
      return portal;
    })
    .then(() => {
      vivo = false;
      renderer.dispose();
      acabar();
    });
}
