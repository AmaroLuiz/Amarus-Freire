/* =================================================================
   Renderiza o vídeo de um projeto e gera os arquivos do padrão
   (PADRAO-VIDEOS.md): .webm (VP9), .mp4 (H.264), sem áudio, dentro
   do peso, e o pôster .webp com o 1º quadro.

   Uso:
     node renderizar.mjs <slug> --gravacoes <pasta> [--so pc|celular] [--reusar]

   --reusar: usa o mestre já renderizado em out/ (só refaz a codificação).
   Os vídeos são codificados em duas passadas, com a taxa calculada para
   ficar logo abaixo do peso máximo (o trigo e os grãos têm muito detalhe).

   <pasta> tem as gravações brutas que o projetos/<slug>.ts cita
   (ex.: d/hero.mp4, m/hero.mp4). Saída: videos/<slug>/ na raiz do site.
   Precisa do ffmpeg no PATH.
   ================================================================= */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(AQUI, '..', '..');

const args = process.argv.slice(2);
const slug = args[0];
const opt = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined; };
const gravacoes = opt('--gravacoes');
const so = opt('--so');
const reusar = args.includes('--reusar');
if (!slug || !gravacoes) {
  console.error('Uso: node renderizar.mjs <slug> --gravacoes <pasta> [--so pc|celular]');
  process.exit(1);
}

// limites do padrão (bytes)
const LIMITE = {
  pc: { video: 4 * 1024 * 1024, poster: 150 * 1024 },
  celular: { video: 3 * 1024 * 1024, poster: 120 * 1024 },
};

const saida = path.join(RAIZ, 'videos', slug);
const tmp = path.join(AQUI, 'out');
fs.mkdirSync(saida, { recursive: true });
fs.mkdirSync(tmp, { recursive: true });

const ff = (a) => execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...a], { stdio: 'inherit' });
const kb = (f) => (fs.statSync(f).size / 1024).toFixed(0) + ' KB';

/** tenta qualidades em ordem até caber no limite */
function caber(nome, limite, qualidades, gerar) {
  for (const q of qualidades) {
    gerar(q);
    const t = fs.statSync(nome).size;
    console.log(`   ${path.basename(nome)} q=${q}: ${kb(nome)}`);
    if (t <= limite * 0.98) return q;
  }
  throw new Error(`${nome} não coube em ${limite} bytes`);
}

for (const versao of ['pc', 'celular']) {
  if (so && so !== versao) continue;
  const id = `${slug}-${versao}`;
  const mestre = path.join(tmp, `${id}-mestre.mp4`);
  console.log(`\n== ${id}`);
  if (!(reusar && fs.existsSync(mestre))) execFileSync(
    process.platform === 'win32' ? 'npx.cmd' : 'npx',
    ['remotion', 'render', 'src/index.ts', id, mestre, '--codec=h264', '--crf=8', '--muted', `--public-dir=${gravacoes}`],
    { cwd: AQUI, stdio: 'inherit', shell: process.platform === 'win32' },
  );

  const lim = LIMITE[versao];
  const mp4 = path.join(saida, `${versao}.mp4`);
  const webm = path.join(saida, `${versao}.webm`);
  const poster = path.join(saida, `${versao}-poster.webp`);

  // taxa-alvo: peso máximo × 0,94 dividido pela duração (sem áudio)
  const dur = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', mestre]).toString());
  const alvo = Math.floor((lim.video * 8 * 0.94) / dur / 1000); // kbit/s
  const passes = path.join(tmp, `${id}-2pass`);
  const taxas = [alvo, Math.round(alvo * 0.92), Math.round(alvo * 0.84)];

  caber(mp4, lim.video, taxas, (k) => {
    const base = ['-i', mestre, '-an', '-c:v', 'libx264', '-preset', 'veryslow', '-profile:v', 'high', '-b:v', `${k}k`,
      '-maxrate', `${Math.round(k * 1.6)}k`, '-bufsize', `${k * 3}k`, '-pix_fmt', 'yuv420p', '-r', '30', '-passlogfile', passes];
    ff([...base, '-pass', '1', '-f', 'mp4', process.platform === 'win32' ? 'NUL' : '/dev/null']);
    ff([...base, '-pass', '2', '-movflags', '+faststart', mp4]);
  });

  caber(webm, lim.video, taxas, (k) => {
    const base = ['-i', mestre, '-an', '-c:v', 'libvpx-vp9', '-b:v', `${k}k`, '-minrate', `${Math.round(k * 0.5)}k`,
      '-maxrate', `${Math.round(k * 1.45)}k`, '-deadline', 'good', '-row-mt', '1', '-tile-columns', '2',
      '-auto-alt-ref', '1', '-lag-in-frames', '25', '-pix_fmt', 'yuv420p', '-r', '30', '-passlogfile', passes];
    ff([...base, '-pass', '1', '-cpu-used', '4', '-f', 'webm', process.platform === 'win32' ? 'NUL' : '/dev/null']);
    ff([...base, '-pass', '2', '-cpu-used', '1', webm]);
  });

  caber(poster, lim.poster, [82, 76, 70, 64, 58, 50], (q) =>
    ff(['-i', mestre, '-frames:v', '1', '-c:v', 'libwebp', '-quality', String(q), '-compression_level', '6', poster]));
}
console.log(`\nPronto: ${saida}`);
