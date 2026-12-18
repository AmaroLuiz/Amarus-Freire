/* =================================================================
   Compara duas pastas de prints (as que o prints.mjs tira) e monta uma
   página lado a lado, com a área diferente pintada.

   Uso: node ferramentas/comparar/diferenca.mjs <antes> <depois> [pagina.html]

   Precisa do ffmpeg. Para cada par de mesmo nome:
     idêntico   os pixels batem 100%
     diferente  mostra quanto (PSNR em dB; acima de ~45 dB é invisível a
                olho) e grava <nome>-dif.png com o que mudou
   ================================================================= */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';

const [, , dirA, dirB, pagina] = process.argv;
if (!dirA || !dirB) { console.error('Uso: node ferramentas/comparar/diferenca.mjs <antes> <depois> [pagina.html]'); process.exit(1); }
const A = path.resolve(dirA); const B = path.resolve(dirB);
const DIF = path.join(path.dirname(B), 'diferencas-' + path.basename(B));
fs.mkdirSync(DIF, { recursive: true });

const ff = (args) => execFileSync('ffmpeg', ['-hide_banner', '-v', 'error', ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1 << 26 });
const ffErr = (args) => String(spawnSync('ffmpeg', ['-hide_banner', ...args], { encoding: 'utf8', maxBuffer: 1 << 26 }).stderr);
const tamanho = (f) => {
  const s = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', f], { encoding: 'utf8' }).trim();
  const [w, h] = s.split(',').map(Number); return { w, h };
};
const hash = (f) => ff(['-i', f, '-f', 'md5', '-']).trim();

const nomes = fs.readdirSync(A).filter((n) => n.endsWith('.png') && fs.existsSync(path.join(B, n))).sort();
const linhas = [];
for (const n of nomes) {
  const fa = path.join(A, n); const fb = path.join(B, n);
  const ta = tamanho(fa); const tb = tamanho(fb);
  let r;
  if (ta.w !== tb.w || ta.h !== tb.h) r = { estado: 'altura', txt: `tamanho diferente: ${ta.w}×${ta.h} → ${tb.w}×${tb.h}` };
  else if (hash(fa) === hash(fb)) r = { estado: 'igual', txt: 'idêntico' };
  else {
    const saida = ffErr(['-i', fa, '-i', fb, '-lavfi', 'psnr', '-f', 'null', '-']);
    const m = saida.match(/average:([\d.]+|inf)/);
    const dif = path.join(DIF, n.replace('.png', '-dif.png'));
    ff(['-y', '-i', fa, '-i', fb, '-lavfi', 'blend=all_mode=difference,eq=brightness=0.25:contrast=6', '-frames:v', '1', dif]);
    r = { estado: 'dif', txt: `diferente (PSNR ${m ? m[1] : '?'} dB)`, dif };
  }
  linhas.push({ n, ...r });
  console.log(`${n}: ${r.txt}`);
}

const iguais = linhas.filter((l) => l.estado === 'igual').length;
console.log(`\n${iguais} de ${linhas.length} prints idênticos`);

if (pagina) {
  const rel = (f) => path.relative(path.dirname(path.resolve(pagina)), f).split(path.sep).join('/');
  const html = `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>Antes × depois</title>
<style>body{font:15px/1.4 system-ui,sans-serif;margin:24px;background:#f4f5f7;color:#111}h1{font-size:22px}
section{background:#fff;border-radius:10px;padding:16px;margin:0 0 24px}h2{font-size:16px;margin:0 0 4px}
.ok{color:#0a7a2f}.nao{color:#b42318}.grade{display:grid;grid-template-columns:repeat(var(--c),1fr);gap:12px;align-items:start}
.grade img{width:100%;border:1px solid #ddd}.grade p{margin:0 0 6px;font-size:13px;color:#555}</style></head><body>
<h1>Antes × depois — ${iguais} de ${linhas.length} prints idênticos</h1>
${linhas.map((l) => `<section><h2>${l.n.replace('.png', '')}</h2><p class="${l.estado === 'igual' ? 'ok' : 'nao'}">${l.txt}</p>
<div class="grade" style="--c:${l.dif ? 3 : 2}"><div><p>Antes</p><img loading="lazy" src="${rel(path.join(A, l.n))}"></div><div><p>Depois</p><img loading="lazy" src="${rel(path.join(B, l.n))}"></div>${l.dif ? `<div><p>Diferença</p><img loading="lazy" src="${rel(l.dif)}"></div>` : ''}</div></section>`).join('\n')}
</body></html>`;
  fs.writeFileSync(pagina, html);
  console.log(`página: ${pagina}`);
}
