/* =================================================================
   Imagens de compartilhamento (og:image, 1200 x 630) feitas com um
   print do topo (hero) de cada página.

   Uso:  node ferramentas/og/capturar.mjs            (todas)
         node ferramentas/og/capturar.mjs / /projetos/   (só essas)

   Precisa do Google Chrome e do ffmpeg. O script sobe um servidor
   temporário só para os prints (porta livre qualquer) e desliga no fim.
   O print é tirado numa janela de 1440 x 756 (mesma proporção da
   imagem final) e reduzido para 1200 x 630 em JPG.

   Onde cada imagem vai:
     /                   -> imagens/og-home.jpg
     /comecar-projeto/   -> imagens/og-comecar.jpg
     /projetos/          -> projetos/img/og-projetos.jpg
     /quem-somos/        -> quem-somos/img/og-quem-somos.jpg
     /servicos/...       -> servicos/midia/og-<último pedaço>.jpg
                            (o gerar.mjs usa essa imagem se existir)
   ================================================================= */
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const CHROME = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome'
].find((c) => fs.existsSync(c));
if (!CHROME) throw new Error('Não achei o Chrome nem o Edge.');

/* tempo real de espera depois que a página carrega: a tela de
   carregamento sai e a abertura do hero termina */
const ESPERA = 9000;
const TAM = [1440, 756];

/* acertos por página:
   espera  - outra espera (Quem somos troca de capítulo sozinha; aos 9 s já
             está no segundo, então o print sai antes)
   recorte - seletor do bloco a fotografar, em vez da tela (em Projetos o
             título ocupa a altura da tela mas começa abaixo do menu, e o
             "Goioerê" ficaria cortado)
   html    - troca o conteúdo de um elemento só no print (o site não muda) */
const AJUSTES = {
  '/': { espera: 12000, html: ['.hs__frase', 'Seu negócio merece tecnologias de <span class="hs__destaque">grandes empresas</span>.'] },
  '/quem-somos/': { espera: 4500 },
  '/projetos/': { recorte: '.hero__pin' }
};

/* ---------- as páginas ---------- */
function paginasDeServico() {
  const lista = [];
  (function andar(dir) {
    for (const e of fs.readdirSync(path.join(RAIZ, dir), { withFileTypes: true })) {
      if (!e.isDirectory() || e.name.startsWith('_') || e.name === 'midia') continue;
      const rel = dir + '/' + e.name;
      if (fs.existsSync(path.join(RAIZ, rel, 'index.html'))) { lista.push('/' + rel + '/'); andar(rel); }
    }
  })('servicos');
  return ['/servicos/', ...lista];
}
function destino(url) {
  if (url === '/') return 'imagens/og-home.jpg';
  if (url === '/comecar-projeto/') return 'imagens/og-comecar.jpg';
  if (url === '/projetos/') return 'projetos/img/og-projetos.jpg';
  if (url === '/quem-somos/') return 'quem-somos/img/og-quem-somos.jpg';
  const partes = url.split('/').filter(Boolean);
  return 'servicos/midia/og-' + partes[partes.length - 1] + '.jpg';
}
const todas = ['/', '/comecar-projeto/', '/projetos/', '/quem-somos/', ...paginasDeServico()];
const pedidas = process.argv.slice(2);
const paginas = pedidas.length ? todas.filter((u) => pedidas.includes(u)) : todas;

/* ---------- servidor temporário (igual ao .claude/servidor-estatico.mjs) ---------- */
const TIPOS = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp',
  '.avif': 'image/avif', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2', '.mp4': 'video/mp4',
  '.webm': 'video/webm', '.glb': 'model/gltf-binary', '.xml': 'application/xml'
};
const servidor = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  let arq = path.join(RAIZ, p);
  if (!arq.startsWith(RAIZ)) { res.writeHead(403); return res.end(); }
  if (fs.existsSync(arq) && fs.statSync(arq).isDirectory()) arq = path.join(arq, 'index.html');
  fs.readFile(arq, (e, dados) => {
    if (e) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': TIPOS[path.extname(arq).toLowerCase()] || 'application/octet-stream' });
    res.end(dados);
  });
});
await new Promise((ok) => servidor.listen(0, '127.0.0.1', ok));
const BASE = 'http://127.0.0.1:' + servidor.address().port;

/* ---------- Chrome controlado pelo protocolo de depuração ---------- */
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'og-'));
const PORTA = 9400 + Math.floor(Math.random() * 400);
const { spawn } = await import('node:child_process');
const chrome = spawn(CHROME, [
  '--headless=new', '--user-data-dir=' + path.join(TMP, 'perfil'), '--no-first-run', '--disable-gpu',
  '--hide-scrollbars', '--force-device-scale-factor=1', '--window-size=1440,756',
  '--remote-debugging-port=' + PORTA, 'about:blank'
], { stdio: 'ignore' });
const dorme = (ms) => new Promise((r) => setTimeout(r, ms));

async function abaNova() {
  for (let i = 0; i < 50; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${PORTA}/json/new?about:blank`, { method: 'PUT' });
      if (r.ok) return (await r.json());
    } catch { }
    await dorme(200);
  }
  throw new Error('O Chrome não respondeu.');
}
function conectar(wsUrl) {
  const ws = new WebSocket(wsUrl);
  let id = 0;
  const pendentes = new Map(), ouvintes = [];
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data);
    if (d.id && pendentes.has(d.id)) { pendentes.get(d.id)(d); pendentes.delete(d.id); }
    else ouvintes.forEach((fn) => fn(d));
  };
  const pronto = new Promise((ok) => (ws.onopen = ok));
  const mandar = (method, params = {}) => new Promise((ok, falha) => {
    const n = ++id;
    pendentes.set(n, (d) => (d.error ? falha(new Error(d.error.message)) : ok(d.result)));
    ws.send(JSON.stringify({ id: n, method, params }));
  });
  const esperar = (metodo) => new Promise((ok) => ouvintes.push((d) => d.method === metodo && ok(d.params)));
  return { pronto, mandar, esperar, fechar: () => ws.close() };
}

/* ---------- prints ---------- */
try {
  for (const url of paginas) {
    // aba nova a cada página: a tela de carregamento roda inteira (sessionStorage limpo)
    const aba = await abaNova();
    const cdp = conectar(aba.webSocketDebuggerUrl);
    await cdp.pronto;
    await cdp.mandar('Page.enable');
    await cdp.mandar('Emulation.setDeviceMetricsOverride', { width: TAM[0], height: TAM[1], deviceScaleFactor: 1, mobile: false });
    const carregou = cdp.esperar('Page.loadEventFired');
    await cdp.mandar('Page.navigate', { url: BASE + url });
    await Promise.race([carregou, dorme(20000)]);
    const aj = AJUSTES[url] || {};
    await dorme(aj.espera || ESPERA);
    if (aj.html) {
      await cdp.mandar('Runtime.evaluate', { expression: `document.querySelector(${JSON.stringify(aj.html[0])}).innerHTML = ${JSON.stringify(aj.html[1])}` });
      await dorme(300);
    }
    let clip;
    if (aj.recorte) {
      const r = await cdp.mandar('Runtime.evaluate', {
        returnByValue: true,
        expression: `(() => { const b = document.querySelector(${JSON.stringify(aj.recorte)}).getBoundingClientRect(); return { x: b.left + scrollX, y: b.top + scrollY, width: b.width, height: b.height, scale: 1 }; })()`
      });
      clip = r.result.value;
    }
    const { data } = await cdp.mandar('Page.captureScreenshot', clip ? { format: 'png', clip, captureBeyondViewport: true } : { format: 'png' });
    const png = path.join(TMP, 'print.png');
    fs.writeFileSync(png, Buffer.from(data, 'base64'));
    cdp.fechar();
    await fetch(`http://127.0.0.1:${PORTA}/json/close/${aba.id}`).catch(() => { });

    const saida = path.join(RAIZ, destino(url));
    fs.mkdirSync(path.dirname(saida), { recursive: true });
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', png, '-vf', 'scale=1200:630:flags=lanczos', '-q:v', '3', saida]);
    console.log('ok', url, '->', destino(url));
  }
} finally {
  chrome.kill();
  servidor.close();
  await dorme(500);
  fs.rmSync(TMP, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });
}
