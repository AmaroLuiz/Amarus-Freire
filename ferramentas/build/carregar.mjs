/* =====================================================================
   CARREGAR O CONTEÚDO — Amarus Freire
   ---------------------------------------------------------------------
   Lê a pasta conteudo/ (os arquivos que o painel edita), confere tudo e
   devolve um objeto no mesmo formato que o antigo
   servicos/dados-servicos.js tinha, só com o que está ATIVO:

     servicos     serviços com "ativo": true, na ordem do campo "ordem"
     pacotes      só os pacotes ativos cujos serviços estão todos ativos
     combinaCom   sem os serviços inativos
     depoimentos  sem os ligados a serviço inativo

   e mais:
     todos        todos os serviços, inclusive os inativos
     inativos     os serviços desligados (ganham a página "não disponível")
     avisos       o que o build deve mostrar no terminal
     pendencias   textos públicos que ainda têm "TODO"

   Erro de conteúdo (id repetido, serviço que aponta para outro que não
   existe, campo obrigatório vazio…) para o build com uma lista clara.
   ===================================================================== */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const CONTEUDO = path.join(RAIZ, 'conteudo');

const ler = (rel) => {
  const f = path.join(CONTEUDO, rel);
  try { return JSON.parse(fs.readFileSync(f, 'utf8')); }
  catch (e) { throw new Error(`conteudo/${rel}: ${e.message}`); }
};
const lerPasta = (rel) => fs.readdirSync(path.join(CONTEUDO, rel))
  .filter((n) => n.endsWith('.json'))
  .map((n) => ({ arquivo: `${rel}/${n}`, dados: ler(`${rel}/${n}`) }));

const ID = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const porOrdem = (a, b) => ((a.ordem ?? 1e9) - (b.ordem ?? 1e9)) || String(a.id).localeCompare(String(b.id));
const ativo = (x) => x.ativo !== false;

export function carregar() {
  const erros = [];
  const avisos = [];
  const erro = (onde, msg) => erros.push(`${onde}: ${msg}`);

  const site = ler('site.json');
  const naoDisponivel = ler('paginas/nao-disponivel.json');
  const extras = ler('servicos-extras.json');

  /* ---------- categorias ---------- */
  const categorias = lerPasta('categorias').map(({ arquivo, dados }) => {
    if (`categorias/${dados.id}.json` !== arquivo) erro(arquivo, `o "id" (${dados.id}) tem de ser igual ao nome do arquivo`);
    return dados;
  }).sort(porOrdem);
  const catIds = new Set(categorias.map((c) => c.id));

  /* ---------- serviços ---------- */
  const todos = lerPasta('servicos').map(({ arquivo, dados: s }) => {
    if (!ID.test(s.id || '')) erro(arquivo, `"id" inválido (${s.id}): use só letras minúsculas, números e hífen`);
    if (`servicos/${s.id}.json` !== arquivo) erro(arquivo, `o "id" (${s.id}) tem de ser igual ao nome do arquivo`);
    if (!catIds.has(s.categoria)) erro(arquivo, `categoria "${s.categoria}" não existe`);
    for (const campo of ['nome', 'resumo', 'promessa', 'paraQuem', 'problema']) if (!String(s[campo] || '').trim()) erro(arquivo, `"${campo}" está vazio`);
    if (!s.preco || typeof s.preco.inicial !== 'number') erro(arquivo, '"preco.inicial" precisa ser um número');
    if (s.foto && !String(s.foto.alt || '').trim()) erro(arquivo, 'a foto está sem texto alternativo ("alt")');
    if (s.foto && !/-\d+\.webp$/.test(s.foto.arquivo || '')) erro(arquivo, `foto "${s.foto.arquivo}" fora do padrão <nome>-<largura>.webp`);
    return s;
  }).sort(porOrdem);

  const porId = new Map();
  todos.forEach((s) => {
    if (porId.has(s.id)) erro(`servicos/${s.id}.json`, 'id repetido');
    porId.set(s.id, s);
  });
  const existe = (id) => porId.has(id);
  const estaAtivo = (id) => porId.has(id) && ativo(porId.get(id));

  todos.forEach((s) => (s.combinaCom || []).forEach((id) => { if (!existe(id)) erro(`servicos/${s.id}.json`, `"combinaCom" cita "${id}", que não existe`); }));
  (extras.pacotes || []).forEach((p) => p.servicos.forEach((id) => { if (!existe(id)) erro(`pacote ${p.id}`, `cita o serviço "${id}", que não existe`); }));
  (extras.depoimentos || []).forEach((d, i) => { if (d.servico && !existe(d.servico)) erro(`depoimento ${i + 1}`, `cita o serviço "${d.servico}", que não existe`); });

  if (erros.length) {
    const e = new Error('O conteúdo tem erros:\n  - ' + erros.join('\n  - '));
    e.erros = erros;
    throw e;
  }

  /* ---------- só o que está ativo ---------- */
  const inativos = todos.filter((s) => !ativo(s));
  const ativos = todos.filter(ativo);

  categorias.forEach((c) => {
    if (!ativos.some((s) => s.categoria === c.id)) throw new Error(`A categoria ${c.nome} ficou sem nenhum serviço ativo. Ative pelo menos um.`);
  });

  /* formato antigo (o do dados-servicos.js), que o gerador e o
     configurador já conhecem */
  const paraAntigo = (s) => {
    const o = { ...s };
    o.combinaCom = (s.combinaCom || []).filter(estaAtivo);
    if ((s.combinaCom || []).length !== o.combinaCom.length && o.combinaCom.length < 2) {
      avisos.push(`${s.nome}: o "Combina com" ficou com ${o.combinaCom.length} serviço(s) por causa de serviço inativo`);
    }
    o.perguntas = (s.perguntas || []).map((q) => ({ p: q.pergunta, r: q.resposta }));
    if (s.foto) {
      const m = s.foto.arquivo.match(/^\/quem-somos\/img\/servicos\/(.+)-(\d+)\.webp$/);
      o.foto = { base: m[1], largura: Number(m[2]), alt: s.foto.alt };
    }
    o.selos = s.selos || [];
    return o;
  };
  const servicos = ativos.map(paraAntigo);

  const pacotes = [];
  (extras.pacotes || []).forEach((p) => {
    if (!ativo(p)) return;
    const fora = p.servicos.filter((id) => !estaAtivo(id));
    if (fora.length) { avisos.push(`Pacote ${p.nome} saiu do site: inclui ${fora.map((id) => porId.get(id).nome).join(', ')}, que está inativo`); return; }
    const { ativo: _, ...resto } = p;
    pacotes.push(resto);
  });
  const depoimentos = (extras.depoimentos || []).filter((d) => !d.servico || estaAtivo(d.servico));

  /* ---------- textos públicos com TODO ---------- */
  const pendencias = [];
  const procurar = (onde, v) => {
    if (typeof v === 'string') { if (/TODO/.test(v)) pendencias.push(`${onde}: ${v.length > 90 ? v.slice(0, 90) + '…' : v}`); }
    else if (Array.isArray(v)) v.forEach((x, i) => procurar(`${onde}[${i}]`, x));
    else if (v && typeof v === 'object') Object.entries(v).forEach(([k, x]) => procurar(`${onde}.${k}`, x));
  };
  ativos.forEach((s) => procurar(`servicos/${s.id}`, s));
  pacotes.forEach((p) => procurar(`pacote ${p.id}`, p));
  (extras.planos || []).forEach((p) => procurar(`plano ${p.id}`, p));
  (extras.compromissos || []).forEach((c, i) => { procurar(`compromisso ${i + 1}`, c); if (c.todo) pendencias.push(`compromisso ${i + 1} (${c.titulo}): marcado "a confirmar"`); });
  depoimentos.forEach((d, i) => procurar(`depoimento ${i + 1}`, d));

  return {
    site: site.url,
    whatsapp: site.whatsapp,
    siteDados: site,
    categorias,
    servicos,
    todos: todos.map(paraAntigo),
    inativos: inativos.map(paraAntigo),
    pacotes,
    planos: extras.planos || [],
    compromissos: extras.compromissos || [],
    depoimentos,
    naoDisponivel,
    avisos,
    pendencias
  };
}

/* o arquivo que o configurador (/comecar-projeto/) carrega no navegador */
export function dadosServicosJS(D) {
  const limpo = (s) => {
    const { todos, inativos, avisos, pendencias, siteDados, naoDisponivel, ...resto } = s;
    return resto;
  };
  const dados = limpo(D);
  dados.servicos = D.servicos.map(({ ativo: _a, ordem: _o, cartaz: _c, cta: _t, seo: _s, ...s }) => s);
  dados.categorias = D.categorias.map(({ ordem: _o, cartaz: _c, cta: _t, ...c }) => c);
  return `/* GERADO pelo build a partir de conteudo/ — não edite à mão (edite pelo painel ou em conteudo/servicos/). */
(function (raiz) {
  var SERVICOS = ${JSON.stringify(dados, null, 2).replace(/\n/g, '\n  ')};
  raiz.SERVICOS = SERVICOS;
  if (typeof module !== 'undefined' && module.exports) module.exports = SERVICOS;
})(typeof window !== 'undefined' ? window : globalThis);
`;
}
