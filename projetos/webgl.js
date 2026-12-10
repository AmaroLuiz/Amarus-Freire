/* =================================================================
   /projetos — camada WebGL (só computador com mouse e GPU capaz)
   -----------------------------------------------------------------
   As <img> continuam na página (para leitores de tela, SEO e como
   reserva). Quando a textura de uma capa está pronta, a <img> fica
   transparente e um plano WebGL é desenhado exatamente por cima,
   acompanhando a posição dela a cada quadro.

   - Cards: lente líquida em volta do mouse, separação RGB sutil,
     curvatura pela velocidade da rolagem e entrada com borda de ruído.
   - Índice: troca de capa com deslocamento por ruído e um glitch leve.

   Não precisa ser editado para trocar projetos.
   ================================================================= */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';

const COMMON = /* glsl */ `
  varying vec2 vUv;
  float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    float a = hash(i), b = hash(i + vec2(1.0, 0.0)), c = hash(i + vec2(0.0, 1.0)), d = hash(i + vec2(1.0, 1.0));
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(a, b, u.x) + (c - a) * u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
  }
  // equivalente ao object-fit: cover
  vec2 cover(vec2 uv, vec2 box, vec2 img) {
    float rb = box.x / box.y, ri = img.x / img.y;
    vec2 s = rb < ri ? vec2(rb / ri, 1.0) : vec2(1.0, ri / rb);
    return (uv - 0.5) * s + 0.5;
  }
`;

const VERT = /* glsl */ `
  uniform float uVel;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec3 p = position;
    p.y += sin(uv.x * 3.14159265) * uVel * 0.035;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const CARD_FRAG = /* glsl */ `
  uniform sampler2D uTex;
  uniform vec2 uBox;
  uniform vec2 uImg;
  uniform vec2 uMouse;
  uniform float uHover;
  uniform float uGlitch;
  uniform float uReveal;
  uniform float uAlpha;
  uniform float uVel;
  uniform float uTime;
  ${COMMON}
  void main() {
    vec2 uv = vUv;

    // entrada: começa aproximada e assenta
    uv = (uv - 0.5) * (1.0 - 0.12 * (1.0 - uReveal)) + 0.5;
    // hover: aproxima um pouco
    uv = (uv - 0.5) * (1.0 - 0.04 * uHover) + 0.5;

    // lente em volta do mouse
    vec2 d = vUv - uMouse;
    vec2 da = d; da.x *= uBox.x / uBox.y;
    float lens = smoothstep(0.42, 0.0, length(da)) * uHover;
    uv -= d * lens * 0.13;

    // glitch curto ao entrar no card
    float band = step(0.82, hash(vec2(floor(vUv.y * 22.0), floor(uTime * 30.0))));
    uv.x += band * uGlitch * 0.01;

    vec2 c = cover(uv, uBox, uImg);
    float sh = 0.0016 * uHover + abs(uVel) * 0.0035 + uGlitch * 0.0035;
    vec3 col;
    col.r = texture2D(uTex, c + vec2(sh, 0.0)).r;
    col.g = texture2D(uTex, c).g;
    col.b = texture2D(uTex, c - vec2(sh, 0.0)).b;
    col *= 1.0 + 0.05 * uHover;

    // borda de ruído que sobe de baixo para cima
    float n = noise(vUv * vec2(5.0, 2.5) + uTime * 0.2);
    float front = uReveal * 1.25 - 0.125;
    float mask = smoothstep(0.0, 0.015, front + (n - 0.5) * 0.15 - vUv.y);

    gl_FragColor = vec4(col, mask * uAlpha);
  }
`;

const FRAME_FRAG = /* glsl */ `
  uniform sampler2D uA;
  uniform sampler2D uB;
  uniform vec2 uImgA;
  uniform vec2 uImgB;
  uniform vec2 uBox;
  uniform float uP;
  uniform float uTime;
  ${COMMON}
  void main() {
    vec2 uv = vUv;
    float n = noise(uv * 3.5 + uTime * 0.05);
    float wave = sin(uP * 3.14159265);

    vec2 uvA = uv + vec2(0.0, (n - 0.5) * 0.26 * uP);
    vec2 uvB = uv - vec2(0.0, (n - 0.5) * 0.26 * (1.0 - uP));

    // glitch leve: faixas horizontais deslocadas no meio da troca
    float band = step(0.9, hash(vec2(floor(uv.y * 18.0), floor(uTime * 24.0)))) * wave;
    uvA.x += band * 0.014;
    uvB.x -= band * 0.014;

    float sh = wave * 0.0035;
    vec2 ca = cover(uvA, uBox, uImgA);
    vec2 cb = cover(uvB, uBox, uImgB);
    vec3 a = vec3(texture2D(uA, ca + vec2(sh, 0.0)).r, texture2D(uA, ca).g, texture2D(uA, ca - vec2(sh, 0.0)).b);
    vec3 b = vec3(texture2D(uB, cb + vec2(sh, 0.0)).r, texture2D(uB, cb).g, texture2D(uB, cb - vec2(sh, 0.0)).b);

    float t = smoothstep(0.0, 1.0, uP * 1.35 - n * 0.35);
    gl_FragColor = vec4(mix(a, b, t), 1.0);
  }
`;

const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t) => 1 - Math.pow(1 - t, 3);

export function createGL({ cards, frame, onLost }) {
  // cores sem conversão: a imagem sai exatamente como no arquivo
  THREE.ColorManagement.enabled = false;

  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));

  const canvas = renderer.domElement;
  canvas.className = 'gl';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -10, 10);
  camera.position.z = 1;
  const geo = new THREE.PlaneGeometry(1, 1, 24, 24);

  let W = 0;
  let H = 0;
  function resize() {
    W = document.documentElement.clientWidth;
    H = window.innerHeight;
    renderer.setSize(W, H, false);
    camera.left = -W / 2;
    camera.right = W / 2;
    camera.top = H / 2;
    camera.bottom = -H / 2;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize);

  let lost = false;
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    lost = true;
    if (onLost) onLost();
  });

  function textureFrom(img) {
    const tex = new THREE.Texture(img);
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.generateMipmaps = false;
    tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.needsUpdate = true;
    return tex;
  }

  // Quando a <img> da página termina de carregar, abre uma cópia "limpa"
  // do mesmo arquivo (já está no cache, não baixa de novo). Com srcset, a
  // <img> informa um tamanho corrigido pela densidade da tela, diferente
  // dos pixels reais do arquivo, e a textura sairia com o tamanho errado.
  function whenReady(img, cb) {
    const done = () => {
      if (!img.naturalWidth) return;
      const clean = new Image();
      clean.decoding = 'async';
      clean.src = img.currentSrc || img.src;
      clean.dataset.i = img.dataset.i || '';
      const go = () => { if (clean.naturalWidth) cb(clean); };
      if (clean.decode) clean.decode().then(go, () => clean.addEventListener('load', go, { once: true }));
      else clean.addEventListener('load', go, { once: true });
    };
    if (img.complete && img.naturalWidth) done();
    else img.addEventListener('load', done, { once: true });
  }

  // com WebGL ativo (só computador), as capas carregam já no início
  cards.forEach((c) => { c.img.loading = 'eager'; });
  if (frame) frame.previews.forEach((img) => { img.loading = 'eager'; });

  /* ---------- cards ---------- */
  const planes = cards.map((c) => {
    const uniforms = {
      uTex: { value: null },
      uBox: { value: new THREE.Vector2(1, 1) },
      uImg: { value: new THREE.Vector2(16, 10) },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uHover: { value: 0 },
      uGlitch: { value: 0 },
      uReveal: { value: 0 },
      uAlpha: { value: 1 },
      uVel: { value: 0 },
      uTime: { value: 0 }
    };
    const mesh = new THREE.Mesh(
      geo,
      new THREE.ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader: CARD_FRAG, transparent: true, depthTest: false })
    );
    mesh.visible = false;
    scene.add(mesh);

    const plane = { c, mesh, uniforms, ready: false, hover: 0, hoverTo: 0, revealStart: 0, alpha: 1, mouse: new THREE.Vector2(0.5, 0.5) };

    whenReady(c.img, (img) => {
      if (lost) return;
      uniforms.uTex.value = textureFrom(img);
      uniforms.uImg.value.set(img.naturalWidth, img.naturalHeight);
      // se o card já apareceu pela versão CSS, não repete a entrada
      plane.preRevealed = c.el.classList.contains('in');
      plane.ready = true;
      c.media.classList.add('gl-on');
    });

    c.el.addEventListener('pointerenter', () => {
      plane.hoverTo = 1;
      uniforms.uGlitch.value = 1;
    });
    c.el.addEventListener('pointerleave', () => { plane.hoverTo = 0; });
    c.el.addEventListener('pointermove', (e) => {
      const r = c.media.getBoundingClientRect();
      plane.mouse.set((e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height);
    });
    return plane;
  });

  /* ---------- quadro do índice ---------- */
  let framePlane = null;
  if (frame && frame.el && frame.base) {
    const uniforms = {
      uA: { value: null },
      uB: { value: null },
      uImgA: { value: new THREE.Vector2(4, 5) },
      uImgB: { value: new THREE.Vector2(4, 5) },
      uBox: { value: new THREE.Vector2(1, 1) },
      uP: { value: 0 },
      uTime: { value: 0 },
      uVel: { value: 0 }
    };
    const mesh = new THREE.Mesh(
      geo,
      new THREE.ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader: FRAME_FRAG, depthTest: false })
    );
    mesh.visible = false;
    scene.add(mesh);

    const tex = new Map(); // chave: 'base' ou índice do projeto
    framePlane = { mesh, uniforms, tex, ready: false, from: 'base', to: 'base', p: 1, queued: undefined };

    whenReady(frame.base, (img) => {
      if (lost) return;
      tex.set('base', { t: textureFrom(img), w: img.naturalWidth, h: img.naturalHeight });
      setPair('base', 'base');
      framePlane.ready = true;
      frame.el.classList.add('gl-on');
    });
    frame.previews.forEach((img) => {
      // as prévias são "lazy": pede o carregamento quando o índice chegar perto
      whenReady(img, (ok) => {
        if (lost) return;
        tex.set(Number(ok.dataset.i), { t: textureFrom(ok), w: ok.naturalWidth, h: ok.naturalHeight });
        if (framePlane.queued === Number(ok.dataset.i)) { framePlane.queued = undefined; frameTo(Number(ok.dataset.i)); }
      });
    });

    function setPair(a, b) {
      const A = tex.get(a);
      const B = tex.get(b);
      if (A) { uniforms.uA.value = A.t; uniforms.uImgA.value.set(A.w, A.h); }
      if (B) { uniforms.uB.value = B.t; uniforms.uImgB.value.set(B.w, B.h); }
    }
    framePlane.setPair = setPair;
  }

  function frameTo(i) {
    if (!framePlane || !framePlane.ready) return;
    const key = i === null || i === undefined ? 'base' : i;
    if (!framePlane.tex.has(key)) { framePlane.queued = key; return; }
    if (key === framePlane.to) return;
    // se a troca anterior passou da metade, ela vira o ponto de partida
    const from = framePlane.p > 0.5 ? framePlane.to : framePlane.from;
    framePlane.from = from;
    framePlane.to = key;
    framePlane.p = 0;
    framePlane.setPair(from, key);
  }

  /* ---------- quadro a quadro ---------- */
  const syncRect = (mesh, el, uBox) => {
    const r = el.getBoundingClientRect();
    const on = r.width > 0 && r.bottom > -80 && r.top < H + 80;
    mesh.visible = on;
    if (!on) return false;
    mesh.scale.set(r.width, r.height, 1);
    mesh.position.set(r.left + r.width / 2 - W / 2, H / 2 - (r.top + r.height / 2), 0);
    uBox.value.set(r.width, r.height);
    return true;
  };

  let wasDrawing = true;

  function update(time, dt, vel) {
    if (lost) return;
    let drawing = false;

    for (const pl of planes) {
      const { c, mesh, uniforms } = pl;
      if (!pl.ready || c.el.hidden) { mesh.visible = false; continue; }
      if (!syncRect(mesh, c.media, uniforms.uBox)) continue;
      drawing = true;

      pl.hover += (pl.hoverTo - pl.hover) * Math.min(1, dt * 7);
      uniforms.uHover.value = pl.hover;
      uniforms.uMouse.value.lerp(pl.mouse, Math.min(1, dt * 10));
      uniforms.uGlitch.value = Math.max(0, uniforms.uGlitch.value - dt * 3.2);
      uniforms.uVel.value = vel;
      uniforms.uTime.value = time;

      const revealed = c.el.classList.contains('in') || !document.documentElement.classList.contains('motion');
      if (revealed && !pl.revealStart) pl.revealStart = time;
      uniforms.uReveal.value = pl.preRevealed ? 1 : pl.revealStart ? easeOut(Math.min(1, (time - pl.revealStart) / 1.5)) : 0;

      const alphaTo = c.el.classList.contains('is-out') ? 0 : 1;
      pl.alpha += (alphaTo - pl.alpha) * Math.min(1, dt * 12);
      uniforms.uAlpha.value = pl.alpha;
    }

    if (framePlane && framePlane.ready) {
      const { mesh, uniforms } = framePlane;
      if (syncRect(mesh, frame.el, uniforms.uBox)) {
        drawing = true;
        framePlane.p = Math.min(1, framePlane.p + dt / 0.95);
        uniforms.uP.value = easeInOut(framePlane.p);
        uniforms.uTime.value = time;
        uniforms.uVel.value = vel * 0.5;
      }
    }

    // nada visível: limpa, esconde a tela e descansa
    if (drawing) {
      if (canvas.style.display) canvas.style.display = '';
      renderer.render(scene, camera);
    } else if (wasDrawing) {
      renderer.render(scene, camera);
      canvas.style.display = 'none';
    }
    wasDrawing = drawing;
  }

  function destroy() {
    window.removeEventListener('resize', resize);
    scene.traverse((o) => {
      if (o.material) {
        Object.values(o.material.uniforms || {}).forEach((u) => { if (u.value && u.value.isTexture) u.value.dispose(); });
        o.material.dispose();
      }
    });
    geo.dispose();
    renderer.dispose();
    canvas.remove();
  }

  return { update, frameTo, destroy };
}
