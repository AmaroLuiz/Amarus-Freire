/* =================================================================
   CENA 3D da página "Sites 3D imersivos" (Three.js 0.170, via CDN)
   - 576 colunas (InstancedMesh) que mudam de forma: terreno → anel →
     cidade. Na abertura, o terreno ondula e a câmera segue o mouse; na
     demonstração, a rolagem da seção decide a forma.
   - Só roda no computador (mouse fino, tela de 768 px ou mais) e com
     WebGL. No celular fica o desenho em CSS que já está no HTML.
   - O Three.js só é baixado quando a primeira cena entra na tela.
   ================================================================= */

const telas = Array.from(document.querySelectorAll('[data-cena]'));
const parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
const computador = matchMedia('(min-width: 768px) and (hover: hover) and (pointer: fine)').matches;

function temWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch (e) { return false; }
}

if (telas.length && computador && temWebGL()) {
  let threePromessa = null;
  const carregar = () => (threePromessa ||= import('three'));

  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      carregar().then((THREE) => montar(THREE, e.target)).catch(() => {});
    });
  }, { rootMargin: '200px 0px' });
  telas.forEach((t) => io.observe(t));
}

/* mouse compartilhado entre as cenas (-1 a 1) */
const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
window.addEventListener('pointermove', (e) => {
  mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
  mouse.y = (e.clientY / window.innerHeight) * 2 - 1;
}, { passive: true });

function montar(THREE, canvas) {
  const modo = canvas.dataset.cena; // 'hero' | 'demo'
  const secao = canvas.closest('section');

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.setClearColor(0x03060b, 0);

  const cena = new THREE.Scene();
  cena.fog = new THREE.Fog(0x03060b, 20, 52);
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 120);

  /* luz: um ambiente frio, um sol branco e um ponto azul da marca no centro */
  cena.add(new THREE.AmbientLight(0x6e9cf5, 0.5));
  const sol = new THREE.DirectionalLight(0xffffff, 1.6);
  sol.position.set(8, 16, 10);
  cena.add(sol);
  const ponto = new THREE.PointLight(0x155ee7, 60, 34, 1.6);
  ponto.position.set(0, 5, 0);
  cena.add(ponto);

  /* as colunas */
  const N = 24;
  const TOTAL = N * N;
  const geo = new THREE.BoxGeometry(0.74, 1, 0.74);
  geo.translate(0, 0.5, 0);
  const mat = new THREE.MeshStandardMaterial({ roughness: 0.42, metalness: 0.18 });
  const malha = new THREE.InstancedMesh(geo, mat, TOTAL);
  malha.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  cena.add(malha);

  /* três formas: posições de base de cada coluna */
  const hash = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const formas = [0, 1, 2].map(() => ({ x: new Float32Array(TOTAL), z: new Float32Array(TOTAL), h: new Float32Array(TOTAL) }));
  for (let i = 0; i < TOTAL; i++) {
    const c = i % N; const r = Math.floor(i / N);
    const gx = (c - (N - 1) / 2) * 1.05; const gz = (r - (N - 1) / 2) * 1.05;
    formas[0].x[i] = gx; formas[0].z[i] = gz;
    const t = i / TOTAL; const ang = t * Math.PI * 2 * 5; const raio = 2.4 + t * 10;
    formas[1].x[i] = Math.cos(ang) * raio; formas[1].z[i] = Math.sin(ang) * raio;
    formas[2].x[i] = gx * 0.92; formas[2].z[i] = gz * 0.92;
    const dist = Math.hypot(gx, gz) / 13;
    formas[2].h[i] = 0.3 + Math.pow(hash(i), 3) * 9 * Math.max(0, 1 - dist) + (1 - dist) * 1.2;
  }
  const altura = (k, i, tempo) => {
    if (k === 0) { const x = formas[0].x[i]; const z = formas[0].z[i]; return 2 + Math.sin(x * 0.42 + tempo * 1.1) * 0.95 + Math.cos(z * 0.36 + tempo * 0.8) * 0.95; }
    if (k === 1) { const t = i / TOTAL; return 0.5 + (Math.sin(t * 44 - tempo * 2.2) * 0.5 + 0.5) * 3.6; }
    return formas[2].h[i] * (0.9 + 0.1 * Math.sin(tempo * 1.3 + i));
  };

  const corBaixa = new THREE.Color(0x0d1420);
  const corMeio = new THREE.Color(0x155ee7);
  const corAlta = new THREE.Color(0xdce6fb);
  const cor = new THREE.Color();
  const dummy = new THREE.Object3D();
  const suave = (f) => f * f * (3 - 2 * f);

  function atualizar(p, tempo) {
    const k = Math.min(1, Math.floor(p));
    const f = suave(Math.min(1, Math.max(0, p - k)));
    const A = formas[k]; const B = formas[k + 1];
    for (let i = 0; i < TOTAL; i++) {
      const x = A.x[i] + (B.x[i] - A.x[i]) * f;
      const z = A.z[i] + (B.z[i] - A.z[i]) * f;
      const h = Math.max(0.08, altura(k, i, tempo) + (altura(k + 1, i, tempo) - altura(k, i, tempo)) * f);
      dummy.position.set(x, 0, z);
      dummy.scale.set(1, h, 1);
      dummy.updateMatrix();
      malha.setMatrixAt(i, dummy.matrix);
      const n = Math.min(1, h / 6);
      if (n < 0.5) cor.copy(corBaixa).lerp(corMeio, n * 2); else cor.copy(corMeio).lerp(corAlta, (n - 0.5) * 2);
      malha.setColorAt(i, cor);
    }
    malha.instanceMatrix.needsUpdate = true;
    if (malha.instanceColor) malha.instanceColor.needsUpdate = true;
  }

  /* tamanho */
  function medir() {
    const w = canvas.clientWidth; const h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(medir).observe(canvas);
  medir();

  /* só desenha quando está na tela */
  let visivel = true;
  new IntersectionObserver((es) => { visivel = es[0].isIntersecting; if (visivel) pedir(); }).observe(canvas);

  let tempo = 0;
  let antes = performance.now();
  let pedido = 0;
  function pedir() { if (!pedido) pedido = requestAnimationFrame(quadro); }

  function quadro(agora) {
    pedido = 0;
    const dt = Math.min(0.05, (agora - antes) / 1000);
    antes = agora;
    if (!parado) tempo += dt;
    mouse.sx += (mouse.x - mouse.sx) * 0.05;
    mouse.sy += (mouse.y - mouse.sy) * 0.05;

    let p = 0;
    if (modo === 'demo') {
      p = parseFloat(secao.dataset.progresso || '0') * 2;
      const ang = -0.6 + p * 0.55 + mouse.sx * 0.35;
      const raio = 27 - p * 2;
      camera.position.set(Math.sin(ang) * raio, 14 - p * 1.5 - mouse.sy * 2.5, Math.cos(ang) * raio);
      camera.lookAt(0, 1.5, 0);
    } else {
      const r = secao.getBoundingClientRect();
      const saida = Math.min(1, Math.max(0, -r.top / r.height));
      camera.position.set(mouse.sx * 4, 15 - saida * 7 - mouse.sy * 2, 24 - saida * 8);
      camera.lookAt(mouse.sx * 1.5, 0.5, 0);
      malha.rotation.y = tempo * 0.03;
    }
    ponto.position.x = mouse.sx * 6;
    ponto.position.z = mouse.sy * 6;

    atualizar(p, tempo);
    renderer.render(cena, camera);

    if (!canvas.classList.contains('is-pronto')) {
      canvas.classList.add('is-pronto');
      document.documentElement.classList.add('tem-3d');
    }
    if (visivel) pedir();
  }
  pedir();
}
