/* =====================================================================
   BUILD DO SITE — Amarus Freire
   ---------------------------------------------------------------------
   Monta o site inteiro na pasta _site/ (é ela que vai para a Hostinger):

       node ferramentas/build/construir.mjs               monta _site/
       node ferramentas/build/construir.mjs --pendencias  lista os "TODO"
       node ferramentas/build/construir.mjs --estrito     falha se houver "TODO"
                                                          em texto público
   Passos:
     1. copia para _site/ os arquivos do site (os do git, menos os de
        trabalho: ferramentas, conteúdo bruto, rascunhos, .md, fontes do
        Blender). Só copia o que mudou, então a segunda vez é rápida;
     2. apaga de _site/ o que não existe mais (página de serviço antiga,
        arquivo removido);
     3. gera Serviços, 404, sitemap e os dados do configurador a partir
        de conteudo/ (servicos/gerar.mjs);
     4. ajusta as páginas ainda escritas à mão para os serviços inativos
        (o talão de /projetos/).

   Para ver no computador: node .claude/servidor-estatico.mjs 4179 _site
   ===================================================================== */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { carregar, RAIZ } from './carregar.mjs';

const args = process.argv.slice(2);
const SAIDA = path.join(RAIZ, '_site');
const inicio = Date.now();

/* ---------- 0. conteúdo (para parar cedo se tiver erro) ---------- */
let D;
try { D = carregar(); } catch (e) { console.error(e.message); process.exit(1); }

if (args.includes('--pendencias') || args.includes('--estrito')) {
  if (D.pendencias.length) {
    console.log(`Textos públicos ainda com "TODO" (${D.pendencias.length}):\n  - ` + D.pendencias.join('\n  - '));
    if (args.includes('--estrito')) { console.error('Publicação bloqueada até esses textos serem confirmados.'); process.exit(1); }
  } else console.log('Nenhum "TODO" em texto público.');
  if (args.includes('--pendencias')) process.exit(0);
}

/* ---------- 1. o que entra no site ---------- */
const FORA_PASTAS = [
  '.git/', '.claude/', '.github/', '.taste-skill/', '.impeccable/', 'node_modules/', '_site/',
  'admin-plano/', 'auditoria-prints/', 'conteudo/', 'ferramentas/',
  'hero-mesa/blender/', 'servicos/_capturas/'
];
/* gerados no passo 3 (não copiar a versão velha que está no repositório) */
const GERADOS = (rel) => rel === '404.html' || rel === 'sitemap.xml' || rel === 'servicos/dados-servicos.js' ||
  (rel.startsWith('servicos/') && rel.endsWith('/index.html')) || rel === 'servicos/index.html';
const fica = (rel) => {
  if (FORA_PASTAS.some((p) => rel.startsWith(p))) return false;
  if (/\.md$/i.test(rel)) return false;
  if (/^servicos\/[^/]+\.mjs$/.test(rel)) return false;
  const nome = rel.split('/').pop();
  if (nome.startsWith('.') && nome !== '.htaccess') return false;
  return !GERADOS(rel);
};

const lista = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '-z'], { cwd: RAIZ, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
  .split('\0').filter(Boolean)
  .filter((rel) => fs.existsSync(path.join(RAIZ, rel)))
  .filter(fica);
const naLista = new Set(lista);

let copiados = 0;
for (const rel of lista) {
  const de = path.join(RAIZ, rel);
  const para = path.join(SAIDA, rel);
  const a = fs.statSync(de);
  let b = null;
  try { b = fs.statSync(para); } catch { /* ainda não existe */ }
  if (b && b.size === a.size && Math.floor(b.mtimeMs / 1000) >= Math.floor(a.mtimeMs / 1000)) continue;
  fs.mkdirSync(path.dirname(para), { recursive: true });
  fs.copyFileSync(de, para);
  fs.utimesSync(para, a.atime, a.mtime);
  copiados++;
}

/* ---------- 2. tira o que não existe mais ---------- */
let apagados = 0;
(function limpar(dir) {
  if (!fs.existsSync(dir)) return;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const abs = path.join(dir, e.name);
    const rel = path.relative(SAIDA, abs).split(path.sep).join('/');
    if (e.isDirectory()) {
      limpar(abs);
      if (!fs.readdirSync(abs).length) fs.rmdirSync(abs);
    } else if (!naLista.has(rel)) {
      fs.rmSync(abs);
      apagados++;
    }
  }
})(SAIDA);
console.log(`_site/: ${lista.length} arquivos do site (${copiados} copiados agora, ${apagados} apagados)`);

/* ---------- 3. Serviços, 404, sitemap e dados do configurador ---------- */
execFileSync(process.execPath, [path.join(RAIZ, 'servicos', 'gerar.mjs'), SAIDA], { cwd: RAIZ, stdio: 'inherit' });

/* ---------- 4. páginas escritas à mão × serviços inativos ---------- */
/* (na fase 3 essas páginas passam a sair do conteúdo e isto some) */
const inativos = new Set(D.inativos.map((s) => s.id));
if (inativos.size) {
  const f = path.join(SAIDA, 'projetos', 'index.html');
  const antes = fs.readFileSync(f, 'utf8');
  const depois = antes.replace(/\n\s*<label class="item"><input type="checkbox" name="servico" value="([a-z0-9-]+)">[\s\S]*?<\/label>/g,
    (m, id) => (inativos.has(id) ? '' : m));
  if (depois !== antes) {
    fs.rmSync(f); // é cópia: não mexe no arquivo do repositório
    fs.writeFileSync(f, depois);
    console.log('projetos/index.html: itens de serviço inativo tirados do talão');
  }
}

console.log(`Pronto em ${((Date.now() - inicio) / 1000).toFixed(1)} s. Para ver: node .claude/servidor-estatico.mjs 4179 _site`);
