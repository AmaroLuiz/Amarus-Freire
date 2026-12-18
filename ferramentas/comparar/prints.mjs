/* =================================================================
   Prints de página inteira, no computador e no celular, para comparar
   o site antes e depois de uma mudança.

   Uso:
     node ferramentas/comparar/prints.mjs <pasta-do-site> <pasta-dos-prints> [caminhos...]

     node ferramentas/comparar/prints.mjs .     admin-plano/prints/antes
     node ferramentas/comparar/prints.mjs _site admin-plano/prints/depois

   Um caminho pode pedir um clique antes do print:
     "/comecar-projeto/::[data-objetivo=encontrado]"
   Sem caminhos, tira a lista PADRAO abaixo. Cada caminho vira
   <nome>-desktop.png (1440 px) e <nome>-celular.png (390 px).

   Precisa do Google Chrome (ou Edge). Sobe um servidor temporário para
   a pasta pedida e abre o Chrome sem janela. As animações ficam no modo
   "movimento reduzido" do sistema, para os prints saírem iguais de uma
   vez para outra.
   ================================================================= */
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';

const [, , pastaSite, pastaPrints, ...pedidos] = process.argv;
if (!pastaSite || !pastaPrints) {
  console.error('Uso: node ferramentas/comparar/prints.mjs <pasta-do-site> <pasta-dos-prints> [caminhos...]');
  process.exit(1);
}
const RAIZ = path.resolve(pastaSite);
const SAIDA = path.resolve(pastaPrints);
fs.mkdirSync(SAIDA, { recursive: true });

export const PADRAO = [
  '/', '/servicos/', '/servicos/software/', '/servicos/marketing/', '/servicos/automacao/',
  '/servicos/software/sites/', '/servicos/software/sites-3d/', '/servicos/software/ecommerce/',
  '/servicos/marketing/motion/', '/servicos/marketing/trafego-pago/',
  '/servicos/automacao/automacao-whatsapp/', '/servicos/automacao/notificacoes/',
  '/comecar-projeto/', '/404.html'
];
const CAMINHOS = pedidos.length ? pedidos : PADRAO;
const TELAS = [
  { nome: 'desktop', width: 1440, height: 900, mobile: false, escala: 1 },
  { nome: 'celular', width: 390, height: 844, mobile: true, escala: 1 }
];
const ALTURA_MAX = 14000;

const CHROME = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome'
].find((c) => fs.existsSync(c));
if (!CHROME) throw new Error('Não achei o Chrome nem o Edge.');

const nomeArquivo = (u) => {
  const [c, clique] = u.split('::');
  const base = c.replace(/^\/|\/$/g, '').replace(/[/.]+/g, '_') || 'home';
  return clique ? base + '_' + clique.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') : base;
};
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

/* ---------- servidor estático da pasta ---------- */
const TIPOS = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp',
  '.avif': 'image/avif', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2',
  '.mp4': 'video/mp4', '.webm': 'video/webm', '.glb': 'model/gltf-binary', '.xml': 'application/xml', '.txt': 'text/plain'
};
const servidor = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  let arq = path.join(RAIZ, p);
  if (!arq.startsWith(RAIZ)) { res.writeHead(403); return res.end(); }
  try { if (fs.statSync(arq).isDirectory()) arq = path.join(arq, 'index.html'); } catch { /* segue */ }
  fs.readFile(arq, (e, dados) => {
    if (e) {
      return fs.readFile(path.join(RAIZ, '404.html'), (e2, d404) => {
        res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(e2 ? '404' : d404);
      });
    }
    res.writeHead(200, { 'Content-Type': TIPOS[path.extname(arq).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(dados);
  });
});
await new Promise((r) => servidor.listen(0, '127.0.0.1', r));
const BASE = `http://127.0.0.1:${servidor.address().port}`;

/* ---------- Chrome sem janela, falando pelo protocolo de depuração ---------- */
const perfil = fs.mkdtempSync(path.join(os.tmpdir(), 'af-prints-'));
const chrome = spawn(CHROME, [
  '--headless=new', '--remote-debugging-port=0', `--user-data-dir=${perfil}`, '--hide-scrollbars', '--mute-audio',
  '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--force-color-profile=srgb', 'about:blank'
], { stdio: ['ignore', 'ignore', 'pipe'] });
const wsUrl = await new Promise((ok, falha) => {
  let buf = '';
  chrome.stderr.on('data', (d) => { buf += d; const m = buf.match(/DevTools listening on (ws:\/\/\S+)/); if (m) ok(m[1]); });
  setTimeout(() => falha(new Error('O Chrome não abriu a porta de depuração.')), 20000);
});

const ws = new WebSocket(wsUrl);
await new Promise((r) => ws.addEventListener('open', r, { once: true }));
let seq = 0;
const pendentes = new Map();
const ouvintes = [];
ws.addEventListener('message', (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pendentes.has(m.id)) {
    const { ok, falha } = pendentes.get(m.id); pendentes.delete(m.id);
    if (m.error) falha(new Error(m.error.message)); else ok(m.result);
  } else if (m.method) ouvintes.forEach((f) => f(m));
});
const cdp = (method, params = {}, sessionId) => new Promise((ok, falha) => {
  const id = ++seq; pendentes.set(id, { ok, falha });
  ws.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
});
const evento = (nome, sessionId, ms = 30000) => new Promise((ok) => {
  const f = (m) => { if (m.method === nome && m.sessionId === sessionId) { ouvintes.splice(ouvintes.indexOf(f), 1); ok(m); } };
  ouvintes.push(f);
  setTimeout(() => { const i = ouvintes.indexOf(f); if (i >= 0) { ouvintes.splice(i, 1); ok(null); } }, ms);
});

async function print(caminho, tela) {
  const { targetId } = await cdp('Target.createTarget', { url: 'about:blank' });
  const { sessionId: s } = await cdp('Target.attachToTarget', { targetId, flatten: true });
  await cdp('Page.enable', {}, s);
  await cdp('Emulation.setDeviceMetricsOverride', { width: tela.width, height: tela.height, deviceScaleFactor: tela.escala, mobile: tela.mobile }, s);
  await cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] }, s);
  if (tela.mobile) {
    await cdp('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 }, s);
    await cdp('Emulation.setUserAgentOverride', { userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36' }, s);
  }
  const carregou = evento('Page.loadEventFired', s);
  const [endereco, clique] = caminho.split('::');
  await cdp('Page.navigate', { url: BASE + endereco }, s);
  await carregou;
  await espera(3500);
  /* desce a página aos poucos (imagens com loading="lazy" e blocos que
     aparecem na rolagem) e volta ao topo */
  await cdp('Runtime.evaluate', {
    awaitPromise: true,
    expression: `(async () => { const p = (ms) => new Promise((r) => setTimeout(r, ms));
      for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight * 0.8) { scrollTo(0, y); await p(120); }
      scrollTo(0, 0); await p(600); document.querySelectorAll('video').forEach((v) => v.pause()); })()`
  }, s);
  await espera(1200);
  if (clique) {
    await cdp('Runtime.evaluate', { expression: `document.querySelector(${JSON.stringify(clique)}).click()` }, s);
    await espera(1500);
  }
  const m = await cdp('Page.getLayoutMetrics', {}, s);
  const altura = Math.min(Math.ceil(m.cssContentSize.height), ALTURA_MAX);
  const { data } = await cdp('Page.captureScreenshot', {
    format: 'png', captureBeyondViewport: true,
    clip: { x: 0, y: 0, width: tela.width, height: altura, scale: 1 }
  }, s);
  const arq = path.join(SAIDA, `${nomeArquivo(caminho)}-${tela.nome}.png`);
  fs.writeFileSync(arq, Buffer.from(data, 'base64'));
  await cdp('Target.closeTarget', { targetId });
  return { arq, altura };
}

try {
  for (const c of CAMINHOS) {
    for (const t of TELAS) {
      const r = await print(c, t);
      console.log(`${c} ${t.nome}: ${r.altura}px → ${path.relative(process.cwd(), r.arq)}`);
    }
  }
} finally {
  ws.close();
  chrome.kill();
  servidor.close();
  try { fs.rmSync(perfil, { recursive: true, force: true }); } catch { /* o Chrome às vezes segura a pasta */ }
}
