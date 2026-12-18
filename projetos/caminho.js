/* =================================================================
   /projetos — O CAMINHO
   -----------------------------------------------------------------
   As telas dos sites formam um rabisco feito à mão (com um laço) sobre
   uma folha de papel. Ao rolar, a câmera percorre o rabisco; cada
   cliente é um capítulo; no fim a câmera sobe e mostra o desenho
   inteiro visto de cima.

   É carregado por projetos.js só quando dá para rodar (WebGL e sem
   "reduzir movimento"). Se não der, a página mostra os cards de
   sempre. Os dados vêm de lista-de-projetos.js: não precisa editar
   este arquivo para trocar projetos ou telas.
   ================================================================= */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';

const { clamp, lerp, smootherstep } = THREE.MathUtils;

/* O traço do desenho original (pixels da imagem de 1160 x 420) */
const TRACO = [[115,120],[135,180],[160,235],[230,285],[320,330],[410,360],[510,372],[600,345],[680,300],[740,240],[768,170],[745,105],[680,75],[610,95],[565,160],[565,240],[600,295],[660,330],[740,345],[840,330],[920,318],[975,312],[1020,282],[1070,256],[1125,245]];
/* Altura fora do papel: o laço sobe para passar por cima do próprio caminho */
const ALT = [0,0,0,0,0,0,0,0.2,1.2,2.6,4,5,5.6,5.8,5.8,5.6,5.2,4.4,3,1.6,0.6,0,0,0,0];
const ESC = 0.16;          // pixels do desenho -> unidades 3D
const CHAO = -1.1;         // o papel fica abaixo da trilha: as telas flutuam
const FUNDO = 0x04070c;
const FIM_TRILHA = 0.84;   // até aqui a câmera anda no caminho; depois sobe

const VERT = /* glsl */`
  varying vec2 vUv;
  varying float vDepth;
  void main() {
    vUv = uv;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vDepth = -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;

/* Tela: mostra o site de verdade; a tela em foco rola devagar até a
   seção seguinte do mesmo site. */
const FRAG = /* glsl */`
  uniform sampler2D uA;
  uniform sampler2D uB;
  uniform float uHasA, uHasB, uShift, uLuz, uHover, uRaio, uAsp, uFogNear, uFogFar;
  uniform vec3 uFog;
  varying vec2 vUv;
  varying float vDepth;

  // a página como uma coluna: tela atual em cima, a próxima logo abaixo
  vec3 pagina(vec2 uv) {
    float py = (1.0 - uv.y) + uShift;
    if (py <= 1.0 || uHasB < 0.5) return texture2D(uA, vec2(uv.x, 1.0 - min(py, 1.0))).rgb;
    return texture2D(uB, vec2(uv.x, 2.0 - py)).rgb;
  }

  void main() {
    vec2 uv = vUv;
    if (uRaio > 0.0) { // cantos arredondados (celular)
      vec2 p = (uv - 0.5) * vec2(uAsp, 1.0);
      vec2 b = vec2(uAsp, 1.0) * 0.5 - uRaio;
      if (length(max(abs(p) - b, 0.0)) > uRaio) discard;
    }
    // enquanto a imagem não chega, um cinza-azulado liso no lugar
    vec3 col = mix(vec3(0.11, 0.14, 0.19), pagina(uv), uHasA);
    col *= uLuz;
    col += uHover * 0.05;
    col = mix(col, uFog, smoothstep(uFogNear, uFogFar, vDepth));
    gl_FragColor = vec4(col, 1.0);
  }
`;

function ok(v) { return v !== undefined && v !== null && v !== ''; }

/* Eventos no Google Analytics (cada um só uma vez por visita à página):
   caminho_entrou, caminho_capitulo, caminho_final, caminho_pulou_final,
   caminho_abriu_projeto. Mostram quantas pessoas chegam até o botão. */
const enviados = new Set();
function evento(nome, dados, chave) {
  const id = chave || nome;
  if (enviados.has(id)) return;
  enviados.add(id);
  if (typeof window.gtag === 'function') window.gtag('event', nome, dados || {});
}

/* -----------------------------------------------------------------
   criarCaminho({ raiz, projetos, abrir, whatsapp })
   raiz      elemento [data-caminho] (vazio) dentro de #trabalhos
   projetos  a lista já lida por projetos.js (com p.i e telas)
   abrir     abre a janela do projeto: abrir(i, { el, img })
   whatsapp  link do botão do final
   Devolve null se não conseguir criar a cena.
   ----------------------------------------------------------------- */
export function criarCaminho({ raiz, projetos, abrir, whatsapp, rolar }) {
  // rolar(y): usa a rolagem suave da página (Lenis) quando existe
  const irPara = typeof rolar === 'function' ? rolar : y => window.scrollTo({ top: y, behavior: 'smooth' });
  const root = document.documentElement;
  const toque = matchMedia('(pointer: coarse)').matches;
  const estreito = () => window.innerWidth < 768;
  const mouseFino = matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- telas em sequência, agrupadas por cliente ---------- */
  const telas = [];
  projetos.forEach(p => {
    // no caminho, só as telas marcadas com caminho: true (ou as 5 primeiras)
    const marcadas = (p.telas || []).filter(t => t.caminho);
    const lista = marcadas.length ? marcadas
      : p.telas && p.telas.length ? p.telas.slice(0, 5)
      : [{ imagem: p.capa, imagemPequena: p.capaPequena, legenda: p.titulo || p.cliente, formato: '' }];
    lista.forEach((t, ti) => telas.push({ p, t, ti, cel: t.formato === 'celular', src: t.imagemPequena || t.imagem }));
  });
  if (!telas.length) return null;
  // a próxima tela de computador do mesmo site: é até ela que a tela "rola"
  telas.forEach((x, i) => {
    if (x.cel) return;
    for (let j = i + 1; j < telas.length && telas[j].p === x.p; j++) if (!telas[j].cel) { x.prox = telas[j]; break; }
  });

  /* ---------- renderer ---------- */
  const canvas = document.createElement('canvas');
  canvas.className = 'caminho__cena';
  canvas.setAttribute('aria-hidden', 'true');
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: !toque, powerPreference: 'high-performance' });
  } catch (e) {
    return null;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, toque ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const aniso = renderer.capabilities.getMaxAnisotropy();

  /* ---------- a curva e a posição de cada tela ---------- */
  const pts = TRACO.map(([x, y], i) => new THREE.Vector3((x - 620) * ESC, -(y - 230) * ESC, ALT[i] * 1.4));
  const curva = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
  const L = curva.getLength();
  const GAP = 0.45, GAP_CAP = 9, MARGEM_FIM = 4;
  const tam = x => x.cel ? { w: 1.15, h: 2.5 } : { w: 3.2, h: 2.0 }; // w atravessa o caminho, h vai ao longo dele
  let soma = 0;
  telas.forEach((x, i) => { if (i === 0 || x.p !== telas[i - 1].p) soma += GAP_CAP; soma += tam(x).h + GAP; });
  const k = (L - MARGEM_FIM - 1) / soma;
  const capitulos = [];
  let s = 1;
  telas.forEach((x, i) => {
    if (i === 0 || x.p !== telas[i - 1].p) {
      capitulos.push({ p: x.p, n: capitulos.length, s: s + GAP_CAP * k * 0.5, ini: s, telas: [] });
      s += GAP_CAP * k;
    }
    const cap = capitulos[capitulos.length - 1];
    cap.telas.push(x); x.cap = cap;
    const { h } = tam(x);
    x.s = s + h * k / 2;
    s += (h + GAP) * k;
  });
  capitulos.forEach(c => { c.fim = c.telas[c.telas.length - 1].s; });

  const uIni = Math.max(0, capitulos[0].s - 5);
  const uFim = telas[telas.length - 1].s + 2;

  /* Rolagem -> posição. Perto de cada capítulo a rolagem "pesa" mais:
     a câmera desacelera ali sem travar a página. */
  const M = 2000, acum = new Float32Array(M + 1);
  const peso = u => 1 + capitulos.reduce((a, c) => a + 2.4 * Math.exp(-(((u - c.s) / 3.2) ** 2)), 0);
  for (let i = 1; i <= M; i++) acum[i] = acum[i - 1] + peso(uIni + (uFim - uIni) * (i - 0.5) / M);
  function uDe(f) {
    const alvo = f * acum[M];
    let lo = 0, hi = M;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (acum[m] < alvo) lo = m; else hi = m; }
    const t = (alvo - acum[lo]) / ((acum[hi] - acum[lo]) || 1);
    return uIni + (uFim - uIni) * (lo + t) / M;
  }
  function fDe(u) {
    const x = clamp((u - uIni) / (uFim - uIni), 0, 1) * M, i = Math.floor(x), j = Math.min(M, i + 1);
    return (acum[i] + (acum[j] - acum[i]) * (x - i)) / acum[M];
  }

  const UP = new THREE.Vector3(0, 0, 1);
  function moldura(u) { // ponto, tangente, lado e normal no comprimento u
    const t = clamp(u / L, 0, 1);
    const P = curva.getPointAt(t), T = curva.getTangentAt(t).normalize();
    const R = new THREE.Vector3().crossVectors(T, UP).normalize();
    const N = new THREE.Vector3().crossVectors(R, T).normalize();
    return { P, T, R, N };
  }

  /* =================================================================
     DOM: textos, mapa, capítulos, final
     ================================================================= */
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (ok(txt)) e.textContent = txt; return e; };
  raiz.textContent = '';
  raiz.hidden = false;
  const aviso = el('p', 'visually-hidden');
  aviso.append('Percurso visual pelas telas dos sites. Para abrir cada projeto pelo teclado, use o ');
  const avisoLink = el('a', null, 'índice de projetos'); avisoLink.href = '#indice';
  aviso.append(avisoLink, '.');
  const palco = el('div', 'caminho__palco');
  raiz.append(aviso, palco);

  palco.append(canvas);
  const vinheta = el('div', 'caminho__vinheta'); vinheta.setAttribute('aria-hidden', 'true');
  const grao = el('div', 'caminho__grao'); grao.setAttribute('aria-hidden', 'true');
  palco.append(vinheta, grao);

  // rabisco do desenho original em SVG (abertura e mapa)
  const NS = 'http://www.w3.org/2000/svg';
  const amostrasMapa = curva.getSpacedPoints(240).map(v => [v.x / ESC + 620, -v.y / ESC + 230]);
  const dRabisco = 'M' + amostrasMapa.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' L');
  function svg(cls, viewBox) { const e = document.createElementNS(NS, 'svg'); e.setAttribute('class', cls); e.setAttribute('viewBox', viewBox); e.setAttribute('aria-hidden', 'true'); return e; }
  function caminhoSvg(cls) { const e = document.createElementNS(NS, 'path'); e.setAttribute('d', dRabisco); e.setAttribute('class', cls); return e; }

  // abertura: o rabisco se desenha enquanto as telas carregam
  const abertura = el('div', 'caminho__abertura'); abertura.setAttribute('aria-hidden', 'true');
  const aberturaSvg = svg('caminho__rabisco', '90 50 1060 350');
  const aberturaTraco = caminhoSvg('caminho__rabisco-traco');
  aberturaSvg.append(aberturaTraco);
  const aberturaTitulo = el('p', 'caminho__abertura-titulo', 'Todo site começa num rabisco.');
  const aberturaDica = el('p', 'caminho__abertura-dica', 'Role para percorrer');
  abertura.append(aberturaSvg, aberturaTitulo, aberturaDica);
  palco.append(abertura);

  // mapa no canto (clicável com o mouse)
  const mapa = svg('caminho__mapa', '90 50 1060 350');
  const mapaFundo = caminhoSvg('caminho__mapa-fundo');
  const mapaFeito = caminhoSvg('caminho__mapa-feito');
  const mapaPonto = document.createElementNS(NS, 'circle'); mapaPonto.setAttribute('r', '16'); mapaPonto.setAttribute('class', 'caminho__mapa-ponto');
  mapa.append(mapaFundo, mapaFeito, mapaPonto);
  palco.append(mapa);

  // atalho para quem tem pressa: vai direto ao desenho inteiro e ao botão
  const pular = el('button', 'caminho__pular', 'Ir para o final');
  pular.type = 'button';
  pular.addEventListener('click', () => {
    evento('caminho_pulou_final');
    const topo = raiz.getBoundingClientRect().top + window.scrollY;
    irPara(topo + 0.975 * (raiz.offsetHeight - window.innerHeight));
  });
  palco.append(pular);

  // legenda da tela atual
  const hud = el('div', 'caminho__hud'); hud.setAttribute('aria-hidden', 'true');
  const hudCliente = el('p', 'caminho__hud-cliente');
  const hudLinha = el('p', 'caminho__hud-tela');
  const hudNum = el('span', 'caminho__hud-num'), hudTela = el('span');
  hudLinha.append(hudNum, hudTela);
  hud.append(hudCliente, hudLinha);
  palco.append(hud);

  // capítulos (botões de verdade: também servem de atalho pelo teclado)
  const nav = el('nav', 'caminho__capitulos'); nav.setAttribute('aria-label', 'Capítulos do caminho');
  capitulos.forEach(c => {
    const b = el('button', 'caminho__cap');
    b.type = 'button';
    b.append(el('span', 'caminho__cap-num', String(c.n + 1).padStart(2, '0')), el('span', 'caminho__cap-nome', c.p.cliente));
    const barra = el('span', 'caminho__cap-barra'); const enche = el('span'); barra.append(enche); b.append(barra);
    b.setAttribute('aria-label', 'Ir para ' + c.p.cliente);
    b.addEventListener('click', () => rolarParaU(c.s));
    nav.append(b);
    c.botao = b; c.enche = enche;
  });
  palco.append(nav);

  // final: o desenho visto de cima
  const cidades = [...new Set(projetos.map(p => p.cidade).filter(Boolean))];
  const onde = cidades.length === 1 ? 'feitos em ' + cidades[0] : 'feitos aqui na região';
  const revela = el('div', 'caminho__revela'); revela.setAttribute('aria-hidden', 'true');
  revela.append(el('p', 'caminho__revela-titulo', 'Este foi o nosso rabisco.'),
    el('p', 'caminho__revela-conta', `Você acabou de percorrer ${telas.length} telas de ${projetos.length} sites ${onde}.`));
  const fim = el('div', 'caminho__fim');
  const fimTitulo = el('p', 'caminho__fim-titulo', 'O próximo pode ser o seu.');
  const fimAcoes = el('div', 'caminho__fim-acoes');
  const fimBtn = el('a', 'btn', 'Começar projeto');
  fimBtn.href = '/comecar-projeto/?origem=caminho';
  const fimIndice = el('a', 'caminho__fim-link', 'Ver todos ano a ano'); fimIndice.href = '#indice';
  fimAcoes.append(fimBtn, fimIndice);
  fim.append(fimTitulo, fimAcoes);
  palco.append(revela, fim);

  /* =================================================================
     Cena
     ================================================================= */
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(FUNDO);
  scene.fog = new THREE.Fog(FUNDO, 18, 65);
  const FOG_SRGB = new THREE.Vector3(4 / 255, 7 / 255, 12 / 255);
  const cam = new THREE.PerspectiveCamera(55, 1, 0.1, 700);

  function canvasTex(w, h, desenha, srgb = true) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    desenha(c.getContext('2d'), w, h);
    const tex = new THREE.CanvasTexture(c);
    if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }
  const descartar = [];

  // papel grafite: manchas suaves + fibras + grão (repete sem emenda)
  const texPapel = canvasTex(1024, 1024, (g, W) => {
    g.fillStyle = '#141a23'; g.fillRect(0, 0, W, W);
    const rnd = Math.random;
    for (let i = 0; i < 70; i++) {
      const x = rnd() * W, y = rnd() * W, r = 90 + rnd() * 260, claro = rnd() < 0.45;
      for (const ox of [-W, 0, W]) for (const oy of [-W, 0, W]) {
        const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r);
        gr.addColorStop(0, claro ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.07)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = gr; g.fillRect(x + ox - r, y + oy - r, r * 2, r * 2);
      }
    }
    for (let i = 0; i < 5000; i++) {
      const x = rnd() * W, y = rnd() * W, a = rnd() * Math.PI, l = 3 + rnd() * 18;
      g.strokeStyle = rnd() < 0.6 ? `rgba(255,255,255,${0.015 + rnd() * 0.045})` : `rgba(0,0,0,${0.05 + rnd() * 0.1})`;
      g.lineWidth = 0.4 + rnd() * 0.8;
      g.beginPath(); g.moveTo(x, y);
      g.quadraticCurveTo(x + Math.cos(a + 0.6) * l * 0.5, y + Math.sin(a + 0.6) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l);
      g.stroke();
    }
    const img = g.getImageData(0, 0, W, W), d = img.data;
    for (let i = 0; i < d.length; i += 4) { const n = (rnd() - 0.5) * 14; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
    g.putImageData(img, 0, 0);
  });
  texPapel.wrapS = texPapel.wrapT = THREE.RepeatWrapping; texPapel.anisotropy = aniso;
  texPapel.repeat.set(520 / 64, 320 / 64);
  // sombra macia: o miolo (metade do quadro) tem o tamanho da tela
  const texSombra = canvasTex(256, 256, g => { g.filter = 'blur(26px)'; g.fillStyle = '#000'; g.fillRect(64, 64, 128, 128); });
  const texBrilho = canvasTex(128, 128, g => {
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  });
  descartar.push(texPapel, texSombra, texBrilho);

  const papel = new THREE.Mesh(new THREE.PlaneGeometry(520, 320), new THREE.MeshBasicMaterial({ map: texPapel }));
  papel.position.set(0, 0, CHAO);
  scene.add(papel);

  /* o traço no papel: lápis fraco inteiro + tinta azul que vai sendo desenhada */
  function fitaNoPapel(largura, z, tremor) {
    const N = 1400, pos = [], idx = [];
    const pl = curva.getSpacedPoints(N);
    for (let i = 0; i <= N; i++) {
      const a = pl[Math.max(0, i - 1)], b = pl[Math.min(N, i + 1)];
      const dir = new THREE.Vector2(b.x - a.x, b.y - a.y).normalize();
      const lado = new THREE.Vector2(-dir.y, dir.x);
      const ponta = Math.min(1, i / 30, (N - i) / 30);  // afina nas pontas, como caneta
      const w = largura * (0.82 + 0.18 * Math.sin(i * 0.05) + tremor * Math.sin(i * 0.37)) * (0.35 + 0.65 * ponta);
      pos.push(pl[i].x + lado.x * w / 2, pl[i].y + lado.y * w / 2, z, pl[i].x - lado.x * w / 2, pl[i].y - lado.y * w / 2, z);
      if (i < N) { const j = i * 2; idx.push(j, j + 1, j + 2, j + 1, j + 3, j + 2); }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx);
    return { geo, N };
  }
  const lapis = fitaNoPapel(0.35, CHAO + 0.01, 0.15);
  scene.add(new THREE.Mesh(lapis.geo, new THREE.MeshBasicMaterial({ color: 0x2b3340, transparent: true, opacity: 0.8, depthWrite: false })));
  const tinta = fitaNoPapel(1.0, CHAO + 0.02, 0.08);
  scene.add(new THREE.Mesh(tinta.geo, new THREE.MeshBasicMaterial({ color: 0x2f6bf0, transparent: true, opacity: 0.92, depthWrite: false })));

  /* ---------- telas ---------- */
  const texVazia = new THREE.DataTexture(new Uint8Array([20, 26, 35, 255]), 1, 1);
  texVazia.needsUpdate = true;
  function retArred(w, h, r) {
    const sh = new THREE.Shape(), x = -w / 2, y = -h / 2;
    sh.moveTo(x + r, y); sh.lineTo(x + w - r, y); sh.quadraticCurveTo(x + w, y, x + w, y + r);
    sh.lineTo(x + w, y + h - r); sh.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    sh.lineTo(x + r, y + h); sh.quadraticCurveTo(x, y + h, x, y + h - r);
    sh.lineTo(x, y + r); sh.quadraticCurveTo(x, y, x + r, y);
    return sh;
  }
  const COR_BORDA = new THREE.Color(0x2a3446), COR_FOCO = new THREE.Color(0x6e9cf5);
  const geoSombra = new THREE.PlaneGeometry(1, 1);
  const matCorpo = new THREE.MeshBasicMaterial({ color: 0x0a0f17 });
  const telasMesh = [];
  telas.forEach(x => {
    const { w, h } = tam(x);
    const W = w * k, H = h * k;
    const { P, T, R, N } = moldura(x.s);
    const suporte = new THREE.Object3D();
    suporte.matrix.makeBasis(R, T, N).setPosition(P); // topo da imagem aponta para frente no caminho
    suporte.matrixAutoUpdate = false;
    scene.add(suporte);
    suporte.updateMatrixWorld(true);
    const pivo = new THREE.Group();
    suporte.add(pivo);

    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uA: { value: texVazia }, uB: { value: texVazia }, uHasA: { value: 0 }, uHasB: { value: 0 },
        uShift: { value: 0 }, uLuz: { value: 0.6 }, uHover: { value: 0 },
        uRaio: { value: x.cel ? 0.14 / H : 0 }, uAsp: { value: W / H },
        uFog: { value: FOG_SRGB }, uFogNear: { value: 18 }, uFogFar: { value: 65 }
      },
      vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide
    });
    const tela = new THREE.Mesh(new THREE.PlaneGeometry(W, H), mat);
    tela.userData.x = x;
    pivo.add(tela);

    // corpo com espessura: placa fina para o site, aparelho arredondado para o celular
    let corpoGeo;
    if (x.cel) {
      corpoGeo = new THREE.ExtrudeGeometry(retArred(W + 0.14, H + 0.14, 0.2), { depth: 0.14, bevelEnabled: false, curveSegments: 6 });
      corpoGeo.translate(0, 0, -0.15);
    } else {
      corpoGeo = new THREE.BoxGeometry(W, H, 0.08);
      corpoGeo.translate(0, 0, -0.045);
    }
    pivo.add(new THREE.Mesh(corpoGeo, matCorpo));
    const borda = new THREE.LineSegments(new THREE.EdgesGeometry(corpoGeo, 30), new THREE.LineBasicMaterial({ color: COR_BORDA.clone() }));
    pivo.add(borda);

    // sombra no papel: quanto mais alta a tela, maior, mais deslocada e mais fraca
    const alt = P.z - CHAO;
    const sombra = new THREE.Mesh(geoSombra, new THREE.MeshBasicMaterial({
      map: texSombra, transparent: true, depthWrite: false, opacity: clamp(0.85 / (1 + alt * 0.22), 0.15, 0.85) }));
    const espalha = 1 + alt * 0.06;
    sombra.scale.set(W / 0.5 * espalha, H / 0.5 * espalha, 1);
    sombra.rotation.z = Math.atan2(T.y, T.x) - Math.PI / 2;
    sombra.position.set(P.x + alt * 0.35, P.y - alt * 0.45, CHAO + 0.03);
    sombra.renderOrder = 1;
    scene.add(sombra);

    Object.assign(x, { W, H, suporte, pivo, mat, tela, borda, luz: 0.6, hover: 0, shift: 0, tv: 0 });
    telasMesh.push(tela);
  });

  /* ---------- carregamento das imagens: em ordem, 4 por vez ---------- */
  const loader = new THREE.TextureLoader();
  const urls = [...new Set(telas.map(x => x.src))];
  const texturas = new Map();
  let proxUrl = 0, ativos = 0, carregadas = 0, vivo = true;
  function aplicar(url, tex) {
    telas.forEach(x => {
      if (x.src === url) {
        x.mat.uniforms.uA.value = tex; x.mat.uniforms.uHasA.value = 1;
      }
      if (x.prox && x.prox.src === url) { x.mat.uniforms.uB.value = tex; x.mat.uniforms.uHasB.value = 1; }
    });
  }
  function bombear() {
    while (vivo && ativos < 4 && proxUrl < urls.length) {
      const url = urls[proxUrl++];
      ativos++;
      loader.load(url, tex => {
        ativos--; carregadas++;
        if (!vivo) { tex.dispose(); return; }
        tex.anisotropy = aniso;
        texturas.set(url, tex);
        aplicar(url, tex);
        bombear();
      }, undefined, () => { ativos--; carregadas++; bombear(); });
    }
  }
  bombear();

  /* ---------- capítulos: texto impresso no papel, no vão antes de cada cliente ---------- */
  function quebra(g, texto, largura) {
    const palavras = String(texto).split(/\s+/), linhas = [];
    let linha = '';
    palavras.forEach(p => {
      const t = linha ? linha + ' ' + p : p;
      if (g.measureText(t).width > largura && linha) { linhas.push(linha); linha = p; } else linha = t;
    });
    if (linha) linhas.push(linha);
    return linhas;
  }
  function placaCapitulo(c) {
    const W = 2048, H = 1280, pad = 120;
    const tex = canvasTex(W, H, g => {
      g.fillStyle = 'rgba(12,17,25,0.94)';
      g.beginPath();
      if (g.roundRect) g.roundRect(8, 8, W - 16, H - 16, 48); else g.rect(8, 8, W - 16, H - 16);
      g.fill();
      g.strokeStyle = 'rgba(110,156,245,0.35)'; g.lineWidth = 4; g.stroke();
      let y = pad + 90;
      g.textBaseline = 'alphabetic';
      g.fillStyle = '#6E9CF5'; g.font = '600 110px "Space Grotesk", Arial, sans-serif';
      g.fillText('Capítulo ' + String(c.n + 1).padStart(2, '0'), pad, y);
      y += 60;
      g.fillStyle = '#F5F7FA'; g.font = '600 168px "Space Grotesk", Arial, sans-serif';
      quebra(g, c.p.cliente, W - pad * 2).slice(0, 2).forEach(l => { y += 170; g.fillText(l, pad, y); });
      if (c.p.titulo) {
        y += 40;
        g.fillStyle = '#AAB2C0'; g.font = '400 62px Inter, Arial, sans-serif';
        quebra(g, c.p.titulo, W - pad * 2).slice(0, 2).forEach(l => { y += 82; g.fillText(l, pad, y); });
      }
      // só dados reais da lista: cidade, ano, telas e serviços
      const meta = [c.p.cidade, c.p.ano, c.telas.length + (c.telas.length === 1 ? ' tela' : ' telas')].filter(ok).join('   ·   ');
      g.fillStyle = '#F5F7FA'; g.font = '500 58px Inter, Arial, sans-serif';
      g.fillText(meta, pad, H - pad - (c.p.servicos.length ? 90 : 0));
      if (c.p.servicos.length) {
        g.fillStyle = '#AAB2C0'; g.font = '400 50px Inter, Arial, sans-serif';
        const linha = quebra(g, c.p.servicos.join('  ·  '), W - pad * 2)[0];
        g.fillText(linha, pad, H - pad);
      }
    });
    tex.anisotropy = aniso;
    descartar.push(tex);
    const largura = 9.5, altura = largura * H / W;
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false });
    const placa = new THREE.Mesh(new THREE.PlaneGeometry(largura, altura), mat);
    c.placaMat = mat; // a do capítulo 01 fica escondida enquanto o título da abertura está na tela
    const { P, T } = moldura(c.s);
    const t2 = new THREE.Vector3(T.x, T.y, 0).normalize();
    const r2 = new THREE.Vector3(t2.y, -t2.x, 0);
    placa.matrix.makeBasis(r2, t2, UP).setPosition(P.x, P.y, CHAO + 0.06);
    placa.matrixAutoUpdate = false;
    placa.renderOrder = 3;
    scene.add(placa);
  }
  const fontes = document.fonts && document.fonts.load
    ? Promise.all([document.fonts.load('600 100px "Space Grotesk"'), document.fonts.load('400 60px Inter'), document.fonts.load('500 60px Inter')]).catch(() => {})
    : Promise.resolve();
  fontes.then(() => { if (vivo) capitulos.forEach(placaCapitulo); });

  /* ---------- luz da tela em foco, no papel ---------- */
  const brilho = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({
    map: texBrilho, color: 0x9fbcff, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false }));
  brilho.scale.set(9, 9, 1); brilho.position.z = CHAO + 0.04; brilho.renderOrder = 2;
  scene.add(brilho);

  /* ---------- poeira no ar ---------- */
  const NP = toque ? 600 : 1600;
  const poeiraBase = new Float32Array(NP * 3), poeiraFase = new Float32Array(NP);
  for (let i = 0; i < NP; i++) {
    poeiraBase[i * 3] = (Math.random() - 0.5) * 190;
    poeiraBase[i * 3 + 1] = (Math.random() - 0.5) * 70;
    poeiraBase[i * 3 + 2] = CHAO + Math.random() * 14;
    poeiraFase[i] = Math.random() * Math.PI * 2;
  }
  const geoPoeira = new THREE.BufferGeometry();
  geoPoeira.setAttribute('position', new THREE.BufferAttribute(poeiraBase.slice(), 3));
  const matPoeira = new THREE.PointsMaterial({ map: texBrilho, size: 0.16, sizeAttenuation: true, color: 0xc9d6ff,
    transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending });
  scene.add(new THREE.Points(geoPoeira, matPoeira));

  /* ---------- grão de filme (CSS) ---------- */
  {
    const c = document.createElement('canvas'); c.width = c.height = 220;
    const g = c.getContext('2d'), img = g.createImageData(220, 220);
    for (let i = 0; i < img.data.length; i += 4) { const v = Math.random() * 255; img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = Math.random() * 22; }
    g.putImageData(img, 0, 0);
    grao.style.backgroundImage = `url(${c.toDataURL()})`;
  }

  /* ---------- vista de cima (o desenho inteiro) ---------- */
  const caixa = new THREE.Box3().setFromPoints(pts);
  const centro = caixa.getCenter(new THREE.Vector3()); centro.z = CHAO;
  function vistaDeCima(saida) {
    const tg = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    let w = (caixa.max.x - caixa.min.x) + 14, h = (caixa.max.y - caixa.min.y) + 14;
    const deitado = cam.aspect < 0.85;   // celular em pé: o desenho fica na vertical
    if (deitado) [w, h] = [h, w];
    // em pé sobra pouco espaço entre o texto de cima e o botão: o desenho fica menor
    const folga = deitado ? 1.75 : 1.08;
    saida.pos.set(centro.x, centro.y - 0.001, CHAO + Math.max(h / 2 / tg, w / 2 / (tg * cam.aspect)) * folga);
    saida.up.set(deitado ? 1 : 0, deitado ? 0 : 1, 0);
  }

  /* =================================================================
     Rolagem, mouse, clique
     ================================================================= */
  let alvo = 0, atual = 0, atualAnt = 0;
  function lerRolagem() {
    const r = raiz.getBoundingClientRect();
    const total = raiz.offsetHeight - window.innerHeight;
    alvo = total > 0 ? clamp(-r.top / total, 0, 1) : 0;
  }
  function rolarParaU(u) {
    const f = fDe(u) * FIM_TRILHA;
    const topo = raiz.getBoundingClientRect().top + window.scrollY;
    irPara(topo + f * (raiz.offsetHeight - window.innerHeight));
  }
  mapa.addEventListener('click', e => {
    const r = mapa.getBoundingClientRect();
    const vb = mapa.viewBox.baseVal;
    const px = vb.x + (e.clientX - r.left) / r.width * vb.width, py = vb.y + (e.clientY - r.top) / r.height * vb.height;
    let melhor = 0, dMin = Infinity;
    amostrasMapa.forEach(([x, y], i) => { const d = (x - px) ** 2 + (y - py) ** 2; if (d < dMin) { dMin = d; melhor = i; } });
    rolarParaU(melhor / (amostrasMapa.length - 1) * L);
  });

  const ray = new THREE.Raycaster(), ponteiro = new THREE.Vector2();
  let mouseDentro = false, hoverX = null;
  const hoverUv = new THREE.Vector2(0.5, 0.5);
  const olhar = { x: 0, y: 0, ax: 0, ay: 0 };
  function ponto(e) {
    const r = canvas.getBoundingClientRect();
    ponteiro.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  }
  function acerto() {
    ray.setFromCamera(ponteiro, cam);
    const hit = ray.intersectObjects(telasMesh, false)[0];
    return hit ? { x: hit.object.userData.x, uv: hit.uv } : null;
  }
  canvas.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    mouseDentro = true; ponto(e);
    olhar.ax = ponteiro.x; olhar.ay = ponteiro.y;
  });
  canvas.addEventListener('pointerleave', () => { mouseDentro = false; olhar.ax = olhar.ay = 0; });
  canvas.addEventListener('click', e => {
    if (voo) return;
    ponto(e);
    const h = acerto();
    if (h) iniciarVoo(h.x);
  });

  /* clique: a tela voa até a câmera e vira a janela do projeto */
  let voo = null;
  const tmpM = new THREE.Matrix4(), tmpP = new THREE.Vector3(), tmpQ = new THREE.Quaternion(), tmpS = new THREE.Vector3();
  const p0 = new THREE.Vector3(), q0 = new THREE.Quaternion(), p1 = new THREE.Vector3(), q1 = new THREE.Quaternion(), um = new THREE.Vector3(1, 1, 1);
  const suave = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  function iniciarVoo(x) {
    x.pivo.updateMatrixWorld(true);
    x.pivo.matrixWorld.decompose(p0, q0, tmpS);
    voo = { x, t: 0, dir: 1, p0: p0.clone(), q0: q0.clone(), aberto: false };
    canvas.removeAttribute('data-cursor');
    hoverX = null;
  }
  function poseNaFrente(x) {
    const tg = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    const dist = Math.max(x.H / (0.88 * 2 * tg), x.W / (0.88 * 2 * tg * cam.aspect));
    const frente = new THREE.Vector3(0, 0, -1).applyQuaternion(cam.quaternion);
    p1.copy(cam.position).addScaledVector(frente, dist);
    q1.copy(cam.quaternion);
  }
  function retanguloNaTela(x) {
    const r = canvas.getBoundingClientRect();
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b]) => {
      const v = new THREE.Vector3(a * x.W / 2, b * x.H / 2, 0).applyMatrix4(x.pivo.matrixWorld).project(cam);
      const sx = r.left + (v.x + 1) / 2 * r.width, sy = r.top + (1 - v.y) / 2 * r.height;
      minX = Math.min(minX, sx); maxX = Math.max(maxX, sx); minY = Math.min(minY, sy); maxY = Math.max(maxY, sy);
    });
    return { left: minX, top: minY, width: maxX - minX, height: maxY - minY };
  }
  function abrirProjeto(x) {
    x.pivo.updateMatrixWorld(true);
    const ret = retanguloNaTela(x);
    const origem = el('div', 'caminho__origem');
    Object.assign(origem.style, { left: ret.left + 'px', top: ret.top + 'px', width: ret.width + 'px', height: ret.height + 'px' });
    document.body.append(origem);
    const img = new Image(); img.src = x.src;
    evento('caminho_abriu_projeto', { cliente: x.p.cliente, tela: x.t.legenda }, 'abriu:' + x.p.i);
    abrir(x.p.i, { el: origem, img });
    setTimeout(() => origem.remove(), 2000);
    // se a janela não abriu (ex.: navegador sem <dialog>), a tela volta
    setTimeout(() => { if (voo && voo.x === x && !root.classList.contains('sheet-open')) voo.dir = -1; }, 600);
  }
  const dlg = document.getElementById('projeto');
  const aoFechar = () => { if (voo) voo.dir = -1; };
  if (dlg) dlg.addEventListener('close', aoFechar);

  /* ---------- tamanho e visibilidade ---------- */
  let visivel = true;
  function redimensionar() {
    const w = palco.clientWidth, h = palco.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    cam.aspect = w / h;
    cam.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(redimensionar); ro.observe(palco);
  const io = new IntersectionObserver(es => { visivel = es[0].isIntersecting; }, { rootMargin: '100px' });
  io.observe(raiz);

  /* =================================================================
     Laço de animação
     ================================================================= */
  const camPos = new THREE.Vector3(), camAlvo = new THREE.Vector3(), camUp = new THREE.Vector3(0, 0, 1);
  const cima = { pos: new THREE.Vector3(), up: new THREE.Vector3() };
  const olhaFinal = new THREE.Vector3();
  let primeiro = true, tinta01 = 0, roll = 0, fov = 55, rabisco01 = 0, ultimo = performance.now(), tempo = 0, raf = 0;
  let ultimoCliente = null, ultimaTela = null, ultimoNum = '';
  const mapaLen = mapaFeito.getTotalLength();
  mapaFeito.style.strokeDasharray = mapaLen;
  const rabiscoLen = aberturaTraco.getTotalLength();
  aberturaTraco.style.strokeDasharray = rabiscoLen;

  function quadro(agora) {
    raf = requestAnimationFrame(quadro);
    passo(agora);
  }
  function passo(agora) {
    const dt = Math.min(0.05, Math.max(0.001, (agora - ultimo) / 1000));
    ultimo = agora;
    if (!visivel) return;
    if (root.classList.contains('sheet-open') && !(voo && voo.dir === 1 && voo.t < 1)) return;
    tempo += dt;
    const f60 = a => 1 - Math.pow(1 - a, dt * 60);   // suavização igual em qualquer taxa de quadros

    lerRolagem();
    atual += (alvo - atual) * f60(0.08);
    const vel = (atual - atualAnt) / dt; atualAnt = atual;
    const anda = clamp(atual / FIM_TRILHA, 0, 1);
    const rev = smootherstep(atual, FIM_TRILHA + 0.01, 0.95); // 0 = na trilha, 1 = desenho visto de cima
    const u = uDe(anda);
    const celular = estreito();

    // capítulo: perto do começo de cada cliente a câmera sobe e mostra o grupo
    let bump = 0;
    capitulos.forEach(c => { bump = Math.max(bump, Math.exp(-(((u - c.s) / 4.5) ** 2))); });
    const ALTURA = celular ? 4.4 : 3.2, ATRAS = celular ? 5.6 : 4.2, FRENTE = 4.5;
    const altura = ALTURA + 6.5 * bump, atras = ATRAS + 2.5 * bump;
    const a = moldura(u - atras), b = moldura(u + FRENTE + 2 * bump), c = moldura(u);
    const pos = a.P.clone().addScaledVector(a.N, altura);
    const olha = b.P.clone().addScaledVector(b.N, 0.2);
    // o mouse inclina o olhar alguns graus
    if (mouseFino) {
      olhar.x += (olhar.ax - olhar.x) * f60(0.05); olhar.y += (olhar.ay - olhar.y) * f60(0.05);
      olha.addScaledVector(c.R, olhar.x * 0.7).addScaledVector(c.N, olhar.y * 0.4);
    }
    if (primeiro) { camPos.copy(pos); camAlvo.copy(olha); camUp.copy(c.N); primeiro = false; }
    camPos.lerp(pos, f60(0.15)); camAlvo.lerp(olha, f60(0.15)); camUp.lerp(c.N, f60(0.1)).normalize();

    // inclina nas curvas, como um avião
    const ta = moldura(u - 4).T, tb = moldura(u + 4).T;
    const giro = ta.x * tb.y - ta.y * tb.x;
    roll += (clamp(giro * 0.3, -0.15, 0.15) * (1 - bump) * (1 - rev) - roll) * f60(0.05);

    // sensação de velocidade: rolou rápido, o campo de visão abre
    const fovBase = cam.aspect < 0.85 ? 68 : 55;
    fov += (fovBase + clamp(Math.abs(vel) * 110, 0, 4.5) * (1 - rev) - fov) * f60(0.08);
    if (Math.abs(cam.fov - fov) > 0.01) { cam.fov = fov; cam.updateProjectionMatrix(); }

    vistaDeCima(cima);
    cam.position.copy(camPos).lerp(cima.pos, rev);
    cam.up.copy(camUp).lerp(cima.up, rev).normalize();
    olhaFinal.copy(camAlvo).lerp(centro, rev);
    cam.lookAt(olhaFinal);
    cam.rotateZ(roll);
    cam.updateMatrixWorld();
    scene.fog.near = lerp(18, 500, rev); scene.fog.far = lerp(65, 900, rev);

    // tela em foco
    const foco = u + 1.5 + 2 * bump;
    let ativo = 0, melhor = Infinity;
    telas.forEach((x, i) => { const d = Math.abs(x.s - foco); if (d < melhor) { melhor = d; ativo = i; } });

    // hover (só mouse)
    if (mouseFino && mouseDentro && !voo && rev < 0.5) {
      const h = acerto();
      hoverX = h ? h.x : null;
      if (h) hoverUv.copy(h.uv);
      if (hoverX) canvas.setAttribute('data-cursor', 'Ver projeto'); else canvas.removeAttribute('data-cursor');
    } else if (!mouseDentro) hoverX = null;

    telas.forEach((x, i) => {
      const d = Math.abs(x.s - foco);
      const emFoco = i === ativo && rev < 0.5;
      // a tela em foco acende; as outras ficam só um pouco mais baixas (nunca pretas)
      x.luz += (lerp(x === hoverX ? 1 : clamp(1.1 - d / 14, 0.62, 1), 1, rev) - x.luz) * f60(0.15);
      // site vivo: a tela em foco rola devagar até a próxima seção do mesmo site
      x.tv = emFoco ? x.tv + dt : 0;
      const shiftAlvo = emFoco && x.prox ? (0.5 - 0.5 * Math.cos(x.tv * 0.6)) * 0.92 : 0;
      x.shift += (shiftAlvo - x.shift) * f60(0.06);
      x.hover += ((x === hoverX ? 1 : 0) - x.hover) * f60(0.12);
      const un = x.mat.uniforms;
      un.uLuz.value = x.luz; un.uShift.value = x.shift; un.uHover.value = x.hover;
      un.uFogNear.value = scene.fog.near; un.uFogFar.value = scene.fog.far;
      x.borda.material.color.copy(COR_BORDA).lerp(COR_FOCO, Math.max(x.hover, emFoco ? 0.6 : 0));
      if (!(voo && voo.x === x)) {
        // levanta e inclina na direção do mouse
        x.pivo.position.z = x.hover * 0.45;
        x.pivo.rotation.set(x.hover * (hoverUv.y - 0.5) * 0.35, -x.hover * (hoverUv.x - 0.5) * 0.35, 0);
      }
    });

    // voo da tela clicada
    if (voo) {
      voo.t = clamp(voo.t + dt / 0.8 * voo.dir, 0, 1);
      const e = suave(voo.t), x = voo.x;
      poseNaFrente(x);
      tmpP.copy(voo.p0).lerp(p1, e);
      tmpQ.copy(voo.q0).slerp(q1, e);
      tmpM.compose(tmpP, tmpQ, um);
      x.pivo.matrixAutoUpdate = false;
      x.pivo.matrix.copy(x.suporte.matrixWorld).invert().multiply(tmpM);
      x.pivo.matrixWorldNeedsUpdate = true;
      if (voo.dir === 1 && voo.t >= 1 && !voo.aberto) { voo.aberto = true; abrirProjeto(x); }
      if (voo.dir === -1 && voo.t <= 0) { x.pivo.matrixAutoUpdate = true; voo = null; }
    }

    // luz no papel embaixo da tela em foco
    const ta2 = telas[ativo], pa = moldura(ta2.s).P;
    brilho.position.x += (pa.x - brilho.position.x) * f60(0.12);
    brilho.position.y += (pa.y - brilho.position.y) * f60(0.12);
    brilho.material.opacity = 0.22 * (1 - rev);

    // poeira flutuando
    const arr = geoPoeira.attributes.position.array;
    for (let i = 0; i < NP; i++) {
      const fz = poeiraFase[i];
      arr[i * 3] = poeiraBase[i * 3] + Math.sin(tempo * 0.15 + fz) * 0.6;
      arr[i * 3 + 1] = poeiraBase[i * 3 + 1] + Math.cos(tempo * 0.12 + fz * 1.3) * 0.6;
      arr[i * 3 + 2] = poeiraBase[i * 3 + 2] + Math.sin(tempo * 0.2 + fz * 0.7) * 0.35;
    }
    geoPoeira.attributes.position.needsUpdate = true;
    matPoeira.opacity = 0.55 * (1 - rev);

    // tinta: vai na frente da câmera; no final termina de desenhar sozinha
    const frac = clamp(u / L, 0, 1);
    const alvoTinta = rev > 0 ? 1 : clamp((u + 10) / L, 0, 1);
    tinta01 += (alvoTinta - tinta01) * f60(rev > 0 ? 0.04 : 0.2);
    tinta.geo.setDrawRange(0, Math.floor(tinta01 * tinta.N) * 6);

    // textos e mapa
    const naPlaca = u < ta2.cap.telas[0].s - 1.2;
    if (ta2.p !== ultimoCliente) { hudCliente.textContent = ta2.p.cliente; ultimoCliente = ta2.p; }
    const num = naPlaca ? 'Capítulo ' + String(ta2.cap.n + 1).padStart(2, '0') : String(ativo + 1).padStart(2, '0') + '/' + telas.length;
    if (num !== ultimoNum) { hudNum.textContent = num; ultimoNum = num; }
    const legenda = naPlaca ? '' : ta2.t.legenda;
    if (legenda !== ultimaTela) { hudTela.textContent = legenda; ultimaTela = legenda; }
    hud.style.opacity = String((1 - rev) * clamp(atual * 40, 0, 1));
    mapa.style.opacity = String((1 - rev) * clamp(atual * 40, 0, 1));
    nav.style.opacity = String((1 - rev) * clamp(atual * 40, 0, 1));
    nav.style.visibility = rev > 0.98 ? 'hidden' : '';
    mapaFeito.style.strokeDashoffset = String(mapaLen * (1 - frac));
    const mp = mapaFeito.getPointAtLength(mapaLen * frac);
    mapaPonto.setAttribute('cx', mp.x); mapaPonto.setAttribute('cy', mp.y);
    capitulos.forEach(cp => {
      const pr = clamp((u - cp.ini) / (cp.fim - cp.ini), 0, 1);
      cp.enche.style.transform = `scaleX(${pr})`;
      const aqui = u >= cp.ini && u < (capitulos[cp.n + 1] ? capitulos[cp.n + 1].ini : Infinity);
      if (aqui !== cp.aqui) { cp.aqui = aqui; cp.botao.classList.toggle('is-on', aqui); if (aqui) cp.botao.setAttribute('aria-current', 'step'); else cp.botao.removeAttribute('aria-current'); }
    });

    // abertura: o rabisco se desenha enquanto as primeiras telas carregam
    const prontas = clamp(carregadas / Math.min(16, urls.length), 0, 1);
    rabisco01 += (prontas - rabisco01) * f60(0.04);
    aberturaTraco.style.strokeDashoffset = String(rabiscoLen * (1 - rabisco01));
    const aberturaOp = clamp(1 - atual * 40, 0, 1);
    abertura.style.opacity = String(aberturaOp);
    // a placa do capítulo 01 fica bem atrás do título: só aparece quando ele sai
    if (capitulos[0] && capitulos[0].placaMat) capitulos[0].placaMat.opacity = 1 - aberturaOp;
    aberturaDica.style.opacity = String(smootherstep(rabisco01, 0.85, 1));

    if (atual > 0.01) evento('caminho_entrou');
    if (atual > 0.01) evento('caminho_capitulo', { capitulo: ta2.cap.n + 1, cliente: ta2.p.cliente }, 'cap:' + ta2.cap.n);
    if (rev > 0.5) evento('caminho_final');
    pular.style.opacity = String((1 - rev) * clamp(atual * 40, 0, 1));
    pular.style.visibility = rev > 0.3 ? 'hidden' : '';

    revela.style.opacity = String(smootherstep(atual, 0.92, 0.95));
    fim.classList.toggle('is-on', atual > 0.965);

    renderer.render(scene, cam);
  }
  raf = requestAnimationFrame(quadro);
  redimensionar();
  // só para testes: /projetos/?caminho-teste expõe um avanço quadro a quadro
  if (/caminho-teste/.test(location.search)) {
    window.__caminho = { passos(n = 120) { for (let i = 0; i < n; i++) passo(ultimo + 1000 / 60); return { atual, alvo }; } };
  }

  return {
    destruir() {
      vivo = false;
      cancelAnimationFrame(raf);
      ro.disconnect(); io.disconnect();
      if (dlg) dlg.removeEventListener('close', aoFechar);
      texturas.forEach(t => t.dispose());
      descartar.forEach(t => t.dispose());
      scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
      renderer.dispose();
      raiz.textContent = '';
      raiz.hidden = true;
    }
  };
}
