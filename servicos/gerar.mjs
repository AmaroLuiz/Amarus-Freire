/* =====================================================================
   GERADOR DAS PÁGINAS DE SERVIÇOS — Amarus Freire
   ---------------------------------------------------------------------
   Lê o conteúdo de conteudo/ (categorias, serviços, pacotes, planos…)
   pelo ferramentas/build/carregar.mjs e escreve na pasta do site
   montado (padrão: _site/):

       servicos/.../index.html  índice, categorias e cada serviço ativo
       servicos/<cat>/<id>/     serviço INATIVO: página "não disponível"
       servicos/dados-servicos.js   dados do configurador (só ativos)
       404.html e sitemap.xml   na raiz

   Normalmente quem chama é o build completo:

       node ferramentas/build/construir.mjs

   Cada página sai pronta, com título, descrição, H1, conteúdo, JSON-LD
   e links de WhatsApp já no HTML (bom para o Google e para quem abre
   sem JavaScript). O servicos.js só cuida do movimento e das
   demonstrações. Textos se editam em conteudo/ (ou no painel); o
   desenho das páginas, aqui.
   ===================================================================== */

import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';
import { waConversa, AUTOMACAO } from './telas-automacao.mjs';
import { MARKETING } from './telas-marketing.mjs';
import { SOFTWARE } from './telas-software.mjs';
import { CTAS, SPRITE_CTA } from './ctas.mjs';
import { CTAS_SERV, SPRITE_SERV } from './ctas-servicos.mjs';
import { carregar, dadosServicosJS, RAIZ } from '../ferramentas/build/carregar.mjs';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const SAIDA = path.resolve(process.argv[2] || path.join(RAIZ, '_site'));
const D = carregar();

const SITE = D.site;
const ORG = SITE + '/#organizacao';
const VERSAO = Date.now().toString(36); // quebra o cache do CSS/JS a cada geração

/* ---------------------------------------------------------------------
   AJUDANTES
   --------------------------------------------------------------------- */
const esc = (s) => String(s ?? '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const brl = (n) => 'R$ ' + Number(n).toLocaleString('pt-BR', { maximumFractionDigits: 0 });

const wa = (msg) => `https://wa.me/${D.whatsapp}?text=${encodeURIComponent(msg)}`;

/* ---------------------------------------------------------------------
   BOTÕES (os 8 escolhidos em /teste-botoes/, estilos em /css/botoes.css)
   --------------------------------------------------------------------- */
const SETA_BT = '<svg class="bt-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square"/></svg>';
const SETA_BAIXO_BT = '<svg class="bt-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v15M6 13l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square"/></svg>';

/* 14 · Conversa no WhatsApp: o balão mostra a primeira mensagem */
function btWhats({ href, rotulo, origem, classe = '', balao = 'Oi! Quero tirar meu projeto do papel.', extra = '' }) {
  return `<a class="${classe} bt-whats" href="${href}" target="_blank" rel="noopener" data-wa data-origem="${origem}"${extra}><span class="bt-whats__balao" aria-hidden="true"><span class="bt-whats__dig"><i></i><i></i><i></i></span><span class="bt-whats__msg">${esc(balao)}</span></span><span class="bt-whats__ponto" aria-hidden="true"></span>${esc(rotulo)}</a>`;
}

/* 05 · Traço que acende: ações secundárias */
function btTraco({ href, rotulo, classe = '', icone = SETA_BT }) {
  return `<a class="bt-traco${classe ? ' ' + classe : ''}" href="${href}"><svg class="bt-traco__svg" aria-hidden="true" preserveAspectRatio="none"><rect pathLength="100"/></svg>${esc(rotulo)} ${icone}</a>`;
}

/* 19 · Tíquete de vitrine: pacotes e planos */
function btTicket({ href, rotulo, origem, classe = '', etiqueta = 'Pacote', variante = '' }) {
  return `<a class="${classe} bt-ticket${variante ? ' ' + variante : ''}" href="${href}" target="_blank" rel="noopener" data-wa data-origem="${origem}"><span class="bt-ticket__corpo"><small>${esc(etiqueta)}</small>${esc(rotulo)}</span><span class="bt-ticket__canhoto" aria-hidden="true">${SETA_BT}</span></a>`;
}

/* botão final: cada categoria fala a sua língua.
   Software → 08 Compilar · 3D → 12 Camadas · Marketing → 16 Gráfico · Automação → 15 Fluxo */
const SERVICOS_3D = new Set(['sites-3d', 'produtos-3d', 'motion-3d']);
function tipoFinal(categoria, id) {
  if (id && SERVICOS_3D.has(id)) return 'camadas';
  return { software: 'build', marketing: 'graf', automacao: 'fluxo' }[categoria] || 'build';
}
function btFinal({ tipo, href, origem, rotulo = 'Pedir orçamento', classe = 'final__bt' }) {
  const a = (cls, dentro) => `<a class="${cls} ${classe}" href="${href}" target="_blank" rel="noopener" data-wa data-origem="${origem}" data-rise>${dentro}</a>`;
  if (tipo === 'graf') return a('bt-graf', `${esc(rotulo)} <span class="bt-graf__barras" aria-hidden="true"><i></i><i></i><i></i><i></i></span>`);
  if (tipo === 'fluxo') return a('bt-fluxo', `<span>${esc(rotulo)}</span><span class="bt-fluxo__mapa" aria-hidden="true"><span class="bt-fluxo__no"><i></i>você</span><span class="bt-fluxo__fio"><b></b></span><span class="bt-fluxo__no"><i></i>bot</span><span class="bt-fluxo__fio"><b></b></span><span class="bt-fluxo__no"><i></i>cliente</span></span>`);
  if (tipo === 'camadas') return a('bt-camadas', `<span class="bt-camadas__c bt-camadas__c--3" aria-hidden="true"></span><span class="bt-camadas__c bt-camadas__c--2" aria-hidden="true"></span><span class="bt-camadas__c bt-camadas__c--1">${esc(rotulo)} ${SETA_BT}</span>`);
  return a('bt-build', `<span class="bt-build__txt">${esc(rotulo)} ${SETA_BT}</span><span class="bt-build__status" aria-hidden="true"><span>pronto para compilar</span><span>build ok · 100%</span></span><span class="bt-build__barra" aria-hidden="true"></span>`);
}

const cat = (id) => D.categorias.find((c) => c.id === id);
/* só os serviços ATIVOS (null quando o serviço está desligado) */
const svc = (id) => D.servicos.find((s) => s.id === id) || null;
/* qualquer serviço, mesmo inativo (só para reaproveitar um desenho) */
const svcTodos = (id) => D.todos.find((s) => s.id === id);
const urlServico = (s) => `/servicos/${s.categoria}/${s.id}/`;
const urlCategoria = (c) => `/servicos/${c.id}/`;

/* serviços de uma categoria, os de mais peso primeiro (a ordem do arquivo desempata) */
const daCategoria = (catId) => D.servicos
  .map((s, i) => ({ s, i }))
  .filter(({ s }) => s.categoria === catId)
  .sort((a, b) => (b.s.peso - a.s.peso) || (a.i - b.i))
  .map(({ s }) => s);

const dois = (n) => String(n).padStart(2, '0');

/* mensagens de WhatsApp */
const msgServico = (s) => `Olá! Vi a página de ${s.nome} no site da Amarus Freire e quero pedir um orçamento.`;
const msgCategoria = (c) => `Olá! Vi os serviços de ${c.nome} no site da Amarus Freire e quero pedir um orçamento.`;
const MSG_GERAL = 'Olá! Vi a página de serviços da Amarus Freire e quero pedir um orçamento para a minha empresa.';
const MSG_RODAPE = 'Olá! Vim pelo site da Amarus Freire e quero conversar sobre um projeto.';

/* preço: o valor principal e as linhas de apoio */
function precoTexto(p) {
  const valor = brl(p.inicial);
  const per = p.recorrente ? '/mês' : '';
  const apoio = [];
  if (p.unidade) apoio.push(p.unidade);
  if (p.implantacao) apoio.push(`+ ${brl(p.implantacao)} de implantação`);
  if (p.mensalidade) apoio.push(`+ ${brl(p.mensalidade.valor)}/mês de ${p.mensalidade.rotulo}, opcional`);
  return { valor, per, apoio };
}

function precoHTML(p, { classe = '', apoio = true } = {}) {
  const t = precoTexto(p);
  return `<p class="preco ${classe}"><span class="preco__de">a partir de</span> <span class="preco__valor">${t.valor}</span>${t.per ? `<span class="preco__per">${t.per}</span>` : ''}</p>` +
    (apoio && t.apoio.length ? `<p class="preco__apoio">${t.apoio.map(esc).join('<br>')}</p>` : '');
}

/* soma dos serviços separados, para mostrar a economia do pacote */
function somaSeparados(ids) {
  let unico = 0; let mensal = 0;
  ids.forEach((id) => {
    const p = svc(id).preco;
    if (p.recorrente) { mensal += p.inicial; unico += p.implantacao || 0; }
    else { unico += p.inicial; if (p.mensalidade) mensal += p.mensalidade.valor; }
  });
  return { unico, mensal };
}

/* título em linhas (cada linha sobe por trás da própria base) */
const linhas = (arr) => arr.map((l) => `<span class="line"><span>${esc(l)}</span></span>`).join('');

/* ---------------------------------------------------------------------
   CAPAS: a imagem de cada serviço (foto real quando existe; senão, um
   fragmento de interface ou desenho feito em HTML/CSS com a cara do
   serviço). Servem nas linhas, no visor, nos destaques e no "combina".
   --------------------------------------------------------------------- */
function foto(f, sizes) {
  const b = `/quem-somos/img/servicos/${f.base}`;
  const w = f.largura;
  const h = Math.round(w * 1.25);
  return `<picture>
      <source type="image/avif" srcset="${b}-400.avif 400w, ${b}-${w}.avif ${w}w" sizes="${sizes}">
      <img src="${b}-${w}.webp" srcset="${b}-400.webp 400w, ${b}-${w}.webp ${w}w" sizes="${sizes}" width="${w}" height="${h}" loading="lazy" decoding="async" alt="${esc(f.alt)}">
    </picture>`;
}

const FLUXOS = {
  whatsapp: ['Mensagem chega', 'Entende a pergunta', 'Responde e agenda', 'Avisa o atendente'],
  leads: ['Formulário enviado', 'Qualifica o contato', 'Cria no CRM', 'Avisa o vendedor'],
  integracoes: ['Venda no sistema', 'Confere o estoque', 'Emite a nota', 'Atualiza a planilha'],
  n8n: ['Gatilho', 'Condição', 'Banco de dados', 'Resposta'],
  processos: ['Todo dia, 7h', 'Junta os números', 'Monta o relatório', 'Envia ao gestor'],
  notificacoes: ['Consulta amanhã', 'Lembrete no WhatsApp', 'Cliente confirma', 'Agenda atualizada'],
  apis: ['Pedido pago', 'API do frete', 'API da nota', 'Rastreio ao cliente']
};

function capaDesenho(s) {
  const d = s.demo;
  switch (d.tipo) {
    case 'sistema':
      if (d.variante === 'plataforma') {
        return `<div class="ui ui--plataforma" data-ui>
          <div class="ui__barra"><i></i><i></i><i></i><b>Área do cliente</b></div>
          <div class="ui__pl">
            <p class="ui__ola">Olá, Mariana</p>
            <div class="ui__pl-grade">
              <p><small>Plano</small><b>Profissional</b></p>
              <p><small>Próxima cobrança</small><b>10/02</b></p>
              <p><small>Pedidos no mês</small><b>14</b></p>
              <p><small>Suporte</small><b>Aberto</b></p>
            </div>
            <p class="ui__pl-btn">Novo pedido</p>
          </div>
        </div>`;
      }
      return `<div class="ui ui--sistema" data-ui>
          <div class="ui__barra"><i></i><i></i><i></i><b>Ordens de serviço</b></div>
          <div class="ui__corpo">
            <p class="ui__lado"><span class="on">Ordens</span><span>Clientes</span><span>Estoque</span><span>Agenda</span></p>
            <div class="ui__tab">
              <p class="ui__kpi"><b>18</b> abertas <b>6</b> para hoje</p>
              <p class="ui__lin"><span>#1042</span><span>Troca de embreagem</span><em class="st st--a">Em andamento</em></p>
              <p class="ui__lin"><span>#1041</span><span>Revisão 40 mil km</span><em class="st st--b">Aguardando peça</em></p>
              <p class="ui__lin"><span>#1040</span><span>Alinhamento</span><em class="st st--c">Pronta</em></p>
              <p class="ui__lin"><span>#1039</span><span>Freios dianteiros</span><em class="st st--c">Pronta</em></p>
              <p class="ui__lin"><span>#1038</span><span>Ar-condicionado</span><em class="st st--a">Em andamento</em></p>
            </div>
          </div>
        </div>`;
    case 'cena-3d': {
      let cels = '';
      for (let i = 0; i < 49; i++) cels += `<i style="--i:${i};--x:${i % 7};--y:${Math.floor(i / 7)}"></i>`;
      return `<div class="desenho desenho--cena" aria-hidden="true"><div class="cena-css">${cels}</div></div>`;
    }
    case 'produto-3d':
      return `<div class="desenho desenho--produto" aria-hidden="true">
          <div class="garrafa"><i class="garrafa__tampa"></i><i class="garrafa__corpo"></i><i class="garrafa__brilho"></i></div>
          <p class="amostras"><i></i><i></i><i></i><i></i></p>
        </div>`;
    case 'video':
      if (s.id === 'motion-3d') {
        return `<div class="desenho desenho--cubo" aria-hidden="true">
            <div class="cubo"><i>AF</i><i></i><i></i><i>AF</i><i></i><i></i></div>
            <p class="tempo"><span>00:00</span><b><i></i></b><span>00:20</span></p>
          </div>`;
      }
      return `<div class="desenho desenho--kinetic" aria-hidden="true">
          <p class="kin"><span>Gancho.</span><span>Ideia.</span><span>Marca.</span></p>
          <p class="tempo"><span>00:00</span><b><i></i></b><span>00:15</span></p>
        </div>`;
    case 'marca':
      return `<div class="desenho desenho--marca" aria-hidden="true">
          <p class="marca__aa">Aa</p>
          <p class="marca__cores"><i style="--c:#03060B"></i><i style="--c:#155EE7"></i><i style="--c:#6E9CF5"></i><i style="--c:#F5F7FA"></i></p>
          <p class="marca__nome">Sua marca <small>Space Grotesk · 700</small></p>
        </div>`;
    case 'funil':
      return `<div class="desenho desenho--funil" aria-hidden="true">
          <p style="--w:100%"><b>Descobre</b><small>Reels, anúncio, Google</small></p>
          <p style="--w:74%"><b>Considera</b><small>Site, avaliações</small></p>
          <p style="--w:48%"><b>Chama</b><small>WhatsApp</small></p>
          <p style="--w:30%"><b>Compra</b></p>
        </div>`;
    case 'campanha':
      return `<div class="ui ui--anuncio" data-ui>
          <p class="anuncio__topo"><i></i><span><b>Sua Empresa</b><small>Patrocinado</small></span></p>
          <div class="anuncio__arte"><p>Orçamento em 1 minuto pelo WhatsApp.</p></div>
          <p class="anuncio__cta"><span>Goioerê e 30 km</span><b>Enviar mensagem</b></p>
        </div>`;
    case 'mapa':
      return `<div class="desenho desenho--mapa" aria-hidden="true">
          <div class="mapa__ruas"></div>
          <i class="mapa__pino"></i>
          <div class="mapa__card"><b>Sua Empresa</b><small>Aberto · fecha às 18h</small><span>Como chegar</span><span>Ligar</span></div>
        </div>`;
    case 'criativos':
      return `<div class="desenho desenho--criativos" aria-hidden="true">
          <p class="cr cr--story"><span>Seu carro pronto no mesmo dia.</span></p>
          <p class="cr cr--quad"><span>Agenda aberta para sábado.</span></p>
          <p class="cr cr--feed"><span>Peça o orçamento.</span></p>
        </div>`;
    case 'fluxo': {
      const etapas = FLUXOS[d.variante] || FLUXOS.n8n;
      return `<div class="desenho desenho--fluxo" aria-hidden="true">
          ${etapas.map((e, i) => `<p class="no" style="--i:${i}"><small>${i === 0 ? 'gatilho' : i === etapas.length - 1 ? 'resultado' : 'ação'}</small>${esc(e)}</p>`).join('')}
        </div>`;
    }
    case 'loja':
    case 'landing':
    case 'feed':
    case 'pauta':
    case 'projetos':
    default:
      return `<div class="desenho desenho--nome" aria-hidden="true"><p>${esc(s.nome)}</p></div>`;
  }
}

function capa(s, { sizes = '(max-width: 767px) 92vw, 30vw', foto: usarFoto = true } = {}) {
  const corpo = (usarFoto && s.foto) ? foto(s.foto, sizes) : capaDesenho(s);
  return `<div class="capa capa--${s.demo.tipo}${s.foto && usarFoto ? ' capa--foto' : ''}">${corpo}</div>`;
}

/* ---------------------------------------------------------------------
   PEDAÇOS COMUNS
   --------------------------------------------------------------------- */
function head({ title, description, canonical, jsonld, three = false, css = [], semCarregamento = false }) {
  /* imagem de compartilhamento: a da categoria (midia/og-software.jpg…),
     senão a geral de Serviços, senão a da Quem somos */
  // print do hero da própria página (ferramentas/og/capturar.mjs); se faltar, o da categoria, depois o geral
  const partes = canonical.split('/').filter(Boolean);
  const ogArq = [partes.length && `og-${partes[partes.length - 1]}.jpg`, partes[1] && `og-${partes[1]}.jpg`, 'og-servicos.jpg'].find((a) => a && fs.existsSync(path.join(AQUI, 'midia', a)));
  const og = ogArq ? `${SITE}/servicos/midia/${ogArq}` : `${SITE}/quem-somos/img/og-quem-somos.jpg`;
  return `<!DOCTYPE html>
<html lang="pt-BR"${semCarregamento ? '' : ' class="is-preloading"'}>

<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="theme-color" content="#03060B">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <meta name="robots" content="index, follow">
  <link rel="canonical" href="${SITE}${canonical}">

  <!-- Google tag (gtag.js): a mesma propriedade GA4 das outras páginas.
       O script do Google só é carregado depois que a página abre. -->
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag() { dataLayer.push(arguments); }
    gtag('js', new Date());
    gtag('config', 'G-6SG0ZPD6FY');
    (function () {
      var feito = false;
      function carregar() {
        if (feito) return;
        feito = true;
        var s = document.createElement('script');
        s.async = true;
        s.src = 'https://www.googletagmanager.com/gtag/js?id=G-6SG0ZPD6FY';
        document.head.appendChild(s);
      }
      ['pointerdown', 'keydown', 'scroll', 'touchstart'].forEach(function (ev) {
        window.addEventListener(ev, carregar, { once: true, passive: true });
      });
      window.addEventListener('load', function () { setTimeout(carregar, 3500); });
    })();
  </script>
  <link rel="icon" type="image/svg+xml" href="/favicon.svg">

  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Amarus Freire">
  <meta property="og:locale" content="pt_BR">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${SITE}${canonical}">
  <meta property="og:image" content="${og}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(description)}">
  <meta name="twitter:image" content="${og}">

  <!-- fontes: Space Grotesk e Inter servidas pelo próprio site; a JetBrains Mono
       (preços e fichas) vem do Google Fonts sem segurar a abertura -->
  <link rel="preload" as="font" type="font/woff2" href="/quem-somos/fontes/space-grotesk-latin.woff2" crossorigin>
  <link rel="preload" as="font" type="font/woff2" href="/quem-somos/fontes/inter-latin.woff2" crossorigin>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500&display=swap" media="print" onload="this.media='all'">

${semCarregamento ? '' : '  <link rel="stylesheet" href="/css/preloader.css">\n'}  <link rel="stylesheet" href="/servicos/servicos.css?v=${VERSAO}">
${css.filter((c) => c !== 'ctas.css' && c !== 'ctas-servicos.css').map((c) => `  <link rel="stylesheet" href="/servicos/${c}?v=${VERSAO}">
`).join('')}  <link rel="stylesheet" href="/css/botoes.css?v=${VERSAO}">
${css.filter((c) => c === 'ctas.css' || c === 'ctas-servicos.css').map((c) => `  <link rel="stylesheet" href="/servicos/${c}?v=${VERSAO}">\n`).join('')}  <link rel="stylesheet" href="/css/footer.css" media="print" onload="this.media='all'">
  <noscript><link rel="stylesheet" href="/css/footer.css"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500&display=swap"></noscript>
  <link rel="stylesheet" href="/css/cursor-notebook.css?v=5">
${three ? `  <script type="importmap">{ "imports": { "three": "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js", "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/" } }</script>\n` : ''}
  <!-- com JavaScript e sem pedido de menos movimento, liga as animações.
       Travas: se o script não iniciar, tudo aparece; a tela de carregamento sai sozinha. -->
  <script>
    (function (d) {
      d.classList.add('js');
      if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        d.classList.add('motion');
        setTimeout(function () { if (!d.classList.contains('motion-ready')) d.classList.remove('motion'); }, 5000);
      }
      setTimeout(function () {
        var p = document.getElementById('preloader');
        if (p && p.parentNode) { p.parentNode.removeChild(p); d.classList.remove('is-preloading'); window.dispatchEvent(new Event('preloader:done')); }
      }, 7000);
    })(document.documentElement);
  </script>
  <noscript>
    <style>
      #preloader { display: none !important; }
      html.is-preloading, html.is-preloading body { overflow: visible; height: auto; }
    </style>
  </noscript>

  <script type="application/ld+json">
${JSON.stringify(jsonld, null, 2)}
  </script>
</head>`;
}

function nav() {
  return `  <!-- navegação: a mesma das outras páginas (abre e fecha com /js/hero.js) -->
  <header class="nav" id="nav">
    <div class="nav__inner">
      <a class="nav__logo" href="/" aria-label="Amarus Freire — início">
        <span class="nav__logo-stage">
          <img class="nav__logo-img nav__logo-img--mark" src="/imagens/logoBranca.webp" alt="Amarus Freire" width="125" height="111" decoding="async">
          <img class="nav__logo-img nav__logo-img--word" src="/imagens/nomeLogo.webp" alt="" width="443" height="33" decoding="async">
        </span>
      </a>
      <nav class="nav__links" aria-label="Páginas">
        <a href="/servicos/" aria-current="page">Serviços</a>
        <a href="/projetos/">Projetos</a>
        <a href="/quem-somos/">Quem somos</a>
      </nav>
      <button class="nav__toggle" id="nav-toggle" type="button" aria-label="Abrir menu" aria-expanded="false" aria-controls="nav-menu">
        <span></span><span></span><span></span>
      </button>
    </div>
    <nav class="nav__menu" id="nav-menu" aria-label="Menu principal">
      <div class="nav__menu-panel">
        <ul class="nav__menu-list">
          <li><a href="/">Início</a></li>
          <li><a href="/quem-somos/">Quem somos</a></li>
          <li>
            <a href="/servicos/" aria-current="page">Serviços</a>
          </li>
          <li><a href="/#depoimentos">Caso real</a></li>
          <li><a href="#contato">Contato</a></li>
        </ul>
        <a class="nav__menu-outline" href="/projetos/">Nossos projetos</a>
        <div class="nav__menu-actions">
          <a class="nav__menu-action" href="${wa('Olá! Quero agendar uma conversa com a Amarus Freire.')}" target="_blank" rel="noopener" data-wa data-origem="menu">Agendar conversa</a>
          <a class="nav__menu-action nav__menu-action--solid" href="/comecar-projeto/?origem=menu">Começar projeto</a>
        </div>
      </div>
    </nav>
  </header>`;
}

function rodape({ servicosAtual = false } = {}) {
  return `  <footer class="site-footer" id="rodape">
    <div class="site-footer__grain" aria-hidden="true"></div>
    <div class="site-footer__inner">
      <div class="site-footer__top">
        <p class="site-footer__salve" role="presentation">SALVE<span class="site-footer__bang">!</span></p>
        <ul class="site-footer__social">
          <li class="site-footer__social-item">
            <a href="https://instagram.com/amarus_freire" target="_blank" rel="noopener">
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" stroke-width="1.6" /><circle cx="12" cy="12" r="4.2" stroke="currentColor" stroke-width="1.6" /><circle cx="17.3" cy="6.7" r="1.1" fill="currentColor" /></svg>
              <span class="site-footer__social-divider" aria-hidden="true"></span><span>@amarus_freire</span>
            </a>
          </li>
          <li class="site-footer__social-item">
            <a href="${wa(MSG_RODAPE)}" target="_blank" rel="noopener" data-wa data-origem="rodape-social">
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6.2 17.7 4.5 21l3.4-1.7A8.5 8.5 0 1 0 4.5 12a8.4 8.4 0 0 0 1.7 5.1Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" /><path d="M9 9.6c0-.6.5-1.1 1-1.1.4 0 .6.1.8.5.2.5.6 1.5.6 1.6.1.2.1.4 0 .6-.1.2-.2.3-.4.5-.2.2-.4.4-.2.7.2.4 1 1.5 2.1 2.1.6.3.9.3 1.2.1.2-.1.4-.5.7-.7.2-.2.4-.2.6-.1l1.6.8c.2.1.4.2.4.5 0 .8-.4 1.5-1.2 1.8-.8.3-1.7.4-3.7-.6-2.1-1.1-3.4-3-3.5-3.2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" /></svg>
              <span class="site-footer__social-divider" aria-hidden="true"></span><span>(44) 92001-1084</span>
            </a>
          </li>
          <li class="site-footer__social-item">
            <a href="https://tiktok.com/@amarus_freire" target="_blank" rel="noopener">
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14 3v10.2a2.6 2.6 0 1 1-2-2.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" /><path d="M14 3.3c.5 2 2.1 3.4 4 3.6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" /><path d="M18 6.9v3a6.3 6.3 0 0 1-4-1.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" /></svg>
              <span class="site-footer__social-divider" aria-hidden="true"></span><span>amarus_freire</span>
            </a>
          </li>
          <li class="site-footer__social-item">
            <a href="https://www.facebook.com/profile.php?id=61594200395837" target="_blank" rel="noopener">
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14.5 21v-7h2.4l.4-3H14.5v-1.9c0-.9.2-1.5 1.5-1.5h1.6V4.9c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9V11H9v3h2.5v7h3Z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" /></svg>
              <span class="site-footer__social-divider" aria-hidden="true"></span><span>amarus_freire</span>
            </a>
          </li>
        </ul>
      </div>
      <div class="site-footer__cta">
        <p class="site-footer__cta-line1" data-reveal>Vamos construir o próximo passo do seu negócio?</p>
        <p class="site-footer__cta-line2" data-reveal>Chama no WhatsApp ou manda um e-mail.</p>
      </div>
      <div class="site-footer__email-row">
        <span class="site-footer__rule" aria-hidden="true"></span>
        <a class="site-footer__email" href="mailto:contato@amarusfreire.com.br">contato@amarusfreire.com.br</a>
        <span class="site-footer__rule" aria-hidden="true"></span>
      </div>
      <div class="site-footer__bottom">
        <nav class="site-footer__nav" aria-label="Links do rodapé">
          <a href="/servicos/"${servicosAtual ? ' aria-current="page"' : ''}>Serviços</a>
          <a href="/projetos/">Projetos</a>
          <a href="/quem-somos/">Quem somos</a>
          <a href="/comecar-projeto/?origem=rodape">Começar projeto</a>
        </nav>
        <a class="site-footer__btn" href="${wa(MSG_RODAPE)}" target="_blank" rel="noopener" data-wa data-origem="rodape">Falar com a gente</a>
      </div>
      <p class="site-footer__copyright">&copy; <span id="copyright-year">2026</span> Amarus Freire · Goioerê, PR. Todos os direitos reservados.</p>
    </div>
  </footer>`;
}

function scripts({ modulo, semCarregamento = false } = {}) {
  return `  <script src="/js/hero.js" defer></script>
${semCarregamento ? '' : '  <script src="/js/preloader.js" defer></script>\n'}
  <script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js" defer></script>
  <script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/ScrollTrigger.min.js" defer></script>
  <script src="/servicos/servicos.js?v=${VERSAO}" defer></script>
${modulo ? `  <script type="module" src="/servicos/${modulo}?v=${VERSAO}"></script>\n` : ''}  <script src="/js/cursor-notebook.js?v=7" defer></script>`;
}

function pagina({ headOpts, corpo, classe, modulo, pular = '#conteudo' }) {
  return `${head(headOpts)}

<body class="${classe}">

${headOpts.semCarregamento ? '' : '  <div id="preloader" aria-hidden="true" data-rapido></div>\n'}  <a class="skip" href="${pular}">Pular para o conteúdo</a>

${nav()}

  <main id="conteudo" tabindex="-1">
${corpo}
  </main>

${rodape({ servicosAtual: headOpts.canonical === '/servicos/' })}

${scripts({ modulo, semCarregamento: headOpts.semCarregamento })}
<script src="/js/aviso.js" defer></script>
</body>

</html>
`;
}

/* migalhas: visual + JSON-LD */
function migalhas(itens) {
  /* a trilha visual saiu a pedido ("todo site de IA tem"); fica só o
     BreadcrumbList no JSON-LD, que é o que o Google lê */
  const _visual = `<nav class="migalhas" aria-label="Você está em"><ol>${itens.map((it, i) =>
    i === itens.length - 1
      ? `<li aria-current="page">${esc(it.nome)}</li>`
      : `<li><a href="${it.url}">${esc(it.nome)}</a></li>`).join('')}</ol></nav>`;
  const ld = {
    '@type': 'BreadcrumbList',
    itemListElement: itens.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.nome, item: SITE + it.url }))
  };
  return { html: '', ld };
}

const AREA = ['Goioerê', 'Rancho Alegre d’Oeste', 'Moreira Sales', 'Quarto Centenário', 'Mariluz', 'Janiópolis', 'Formosa do Oeste',
  'Boa Esperança', 'Juranda', 'Alto Piquiri', 'Ubiratã', 'Tuneiras do Oeste', 'Perobal', 'Iracema do Oeste', 'Nova Aurora', 'Farol']
  .map((n) => ({ '@type': 'City', name: n }))
  .concat([{ '@type': 'AdministrativeArea', name: 'Noroeste do Paraná' }]);

const ORG_LD = {
  '@type': ['Organization', 'ProfessionalService'],
  '@id': ORG,
  name: 'Amarus Freire',
  url: SITE + '/',
  logo: SITE + '/imagens/logo.svg',
  telephone: '+5544920011084',
  email: 'contato@amarusfreire.com.br',
  address: { '@type': 'PostalAddress', addressLocality: 'Goioerê', addressRegion: 'PR', addressCountry: 'BR' },
  areaServed: AREA
};

function ofertaLD(s) {
  const p = s.preco;
  return {
    '@type': 'Offer',
    priceCurrency: 'BRL',
    price: p.inicial,
    priceSpecification: {
      '@type': 'UnitPriceSpecification',
      price: p.inicial,
      priceCurrency: 'BRL',
      ...(p.recorrente ? { unitCode: 'MON', unitText: 'por mês' } : {}),
      description: 'Preço inicial. O valor final depende do escopo do projeto.'
    },
    url: SITE + urlServico(s)
  };
}

function servicoLD(s) {
  return {
    '@type': 'Service',
    '@id': SITE + urlServico(s) + '#servico',
    name: s.nome,
    serviceType: s.nome,
    description: s.seo.description,
    url: SITE + urlServico(s),
    category: cat(s.categoria).nome,
    provider: { '@id': ORG },
    areaServed: AREA,
    offers: ofertaLD(s)
  };
}

/* ---------------------------------------------------------------------
   BLOCOS DE SEÇÃO REAPROVEITADOS
   --------------------------------------------------------------------- */
const ETAPAS = [
  ['diagnostico', 'Diagnóstico'],
  ['estrategia', 'Estratégia'],
  ['desenvolvimento', 'Desenvolvimento'],
  ['otimizacao', 'Otimização']
];

/* moldura comum das telas que se montam */
function moldura(i, { url, selo, corpo, pe, notas }) {
  return `<div class="obra obra--${i}" aria-hidden="true">
              <p class="obra__barra"><span class="obra__bolas"><i></i><i></i><i></i></span><span class="obra__url">${url[i]}</span>${i === 3 ? `<b class="obra__ar">${selo}</b>` : ''}</p>
              ${corpo}
              ${pe[i] ? `<p class="obra__pe">${pe[i]}</p>` : ''}${i === 0 ? `<div class="obra__notas">${notas.map((n, k) => `<p style="--r:${[-5, 4, -2][k]}deg">${n}</p>`).join('')}</div>` : ''}
            </div>`;
}

/* Marketing: um perfil de rede social que vai ganhando padrão */
function telaPerfil(i) {
  const pecas = [['Novo.', 'az'], ['Antes<br>e depois', 'gelo'], ['▶ 0:15', 'noite'], ['Oferta<br>do mês', 'az'], ['Bastidores', 'gelo'], ['Dica<br>da semana', 'noite']];
  return moldura(i, {
    url: ['rascunho.pdf', 'grade · v2', 'calendário · semana 2', '@suaempresa'],
    selo: 'Publicado',
    corpo: `<div class="obra__perfil">
                <p class="obra__topo"><span class="obra__av">AF</span><span class="obra__nomep">@suaempresa</span><span class="obra__tags"><i>Posts</i><i>Reels</i><i>Destaques</i></span></p>
                <ul class="obra__grade">${pecas.map(([t, c], j) => `<li class="obra__peca obra__peca--${c}" style="--j:${j}"><span>${t}</span></li>`).join('')}</ul>
              </div>`,
    pe: ['', '', '<span>Calendário: 9 de 12 peças</span><span class="obra__carga"><i></i></span><span>75%</span>', '<span>Relatório do mês pronto ✓</span><span>Custo por contato acompanhado</span>'],
    notas: ['Post sem<br>padrão', 'Concorrente<br>aparece mais', '“Quem é o<br>meu cliente?”']
  });
}

/* Automação: um fluxo que sai do papel e passa a rodar sozinho */
function telaFluxo(i) {
  const nos = ['Chega mensagem no WhatsApp', 'Lê o pedido do cliente', 'Salva na planilha', 'Avisa a equipe no grupo'];
  return moldura(i, {
    url: ['rascunho.pdf', 'diagrama · v2', 'teste · dados reais', 'fluxo-pedidos'],
    selo: 'Ativo',
    corpo: `<div class="obra__fluxo"><ol class="obra__nos">${nos.map((t, j) => `<li style="--j:${j}"><span class="obra__no-ic">${j + 1}</span><span class="obra__no-t">${t}</span></li>`).join('')}</ol></div>`,
    pe: ['', '', '<span>Teste em paralelo 3 de 5</span><span class="obra__carga"><i></i></span><span>60%</span>', '<span>Última execução há 2 min</span><span>Aviso de falha ligado ✓</span>'],
    notas: ['Orçamento<br>respondido à mão', 'Pedido copiado<br>para a planilha', '“Esqueci de<br>cobrar”']
  });
}

/* tela de sistema que se monta ao longo das etapas: rascunho,
   wireframe, em construção, no ar. Desenhada em HTML, sem foto. */
function telaObra(i, tipo = 'software') {
  if (tipo === 'marketing') return telaPerfil(i);
  if (tipo === 'automacao') return telaFluxo(i);
  const linhas = [['#1042', 'Troca de embreagem', 'Em andamento', 'and'], ['#1041', 'Revisão 40 mil km', 'Aguardando peça', 'agu'], ['#1040', 'Alinhamento', 'Pronta', 'ok'], ['#1039', 'Freios dianteiros', 'Pronta', 'ok']];
  const url = ['rascunho.pdf', 'wireframe · v2', 'teste.suaempresa.app', 'oficina.suaempresa.app'][i];
  const notas = i === 0 ? `<div class="obra__notas">
                <p style="--r:-5deg">Planilha de OS<br>no Excel</p>
                <p style="--r:4deg">Caderno da<br>recepção</p>
                <p style="--r:-2deg">“Cadê o carro<br>do João?”</p>
              </div>` : '';
  const pe = i === 2 ? '<p class="obra__pe"><span>Ciclo 3 de 5</span><span class="obra__carga"><i></i></span><span>68%</span></p>'
    : i === 3 ? '<p class="obra__pe"><span>Tempo de resposta 0,3 s</span><span>Backup de hoje ✓</span></p>' : '';
  return `<div class="obra obra--${i}" aria-hidden="true">
              <p class="obra__barra"><span class="obra__bolas"><i></i><i></i><i></i></span><span class="obra__url">${url}</span>${i === 3 ? '<b class="obra__ar">No ar</b>' : ''}</p>
              <div class="obra__corpo">
                <ul class="obra__lado"><li class="is-ativo">Ordens</li><li>Clientes</li><li>Estoque</li><li>Agenda</li></ul>
                <div class="obra__main">
                  <p class="obra__kpis"><span><b>18</b> abertas</span><span><b>6</b> para hoje</span></p>
                  <ul class="obra__linhas">${linhas.map(([n, t, s, k], j) => `<li style="--j:${j}"><span class="obra__id">${n}</span><span class="obra__txt">${t}</span><span class="obra__st obra__st--${k}">${s}</span></li>`).join('')}</ul>
                </div>
              </div>
              ${pe}${notas}
            </div>`;
}

/* Versão empilhada: cada etapa é um cartaz de tela inteira que gruda no
   topo e é coberto pelo seguinte, que encolhe e escurece o de baixo.
   O cartaz alterna azul e gelo (60), número gigante e tela (30), e o
   traço de conferido nos itens (10). */
function listaEtapasEmpilhada(etapas, detalhe, tipo) {
  return `<ol class="pilha" style="--total:${ETAPAS.length}" data-pilha>
          ${ETAPAS.map(([k, nome], i) => {
            const d = detalhe[k] || { itens: [] };
            return `<li class="pilha__vaga" style="--i:${i}">
            <article class="pilha__cartao pilha__cartao--${i % 2 ? 'gelo' : 'azul'}" aria-labelledby="etapa-${k}">
              <div class="pilha__lado">
                <div class="pilha__marca">
                  <h3 class="pilha__nome" id="etapa-${k}">${nome}</h3>
                  <p class="pilha__num" aria-hidden="true">${dois(i + 1)}</p>
                </div>
                ${d.tag ? `<p class="pilha__tag">${esc(d.tag)}</p>` : ''}
                ${d.itens.length ? `<ul class="pilha__itens">${d.itens.map((t, j) => `<li style="--j:${j}">${esc(t)}</li>`).join('')}</ul>` : ''}
                <p class="pilha__texto">${esc(etapas[k])}</p>
              </div>
              <div class="pilha__tela">${telaObra(i, tipo)}</div>
            </article>
          </li>`;
          }).join('')}
        </ol>`;
}

function blocoEtapas(etapas, { titulo, id = 'como-fazemos', lede, detalhe, tipo }) {
  return `
    <section class="etapas f-night" id="${id}" aria-labelledby="${id}-titulo">
      <div class="wrap">
        <div class="etapas__topo">
          <h2 class="t-xl" id="${id}-titulo" data-lines>${linhas(titulo)}</h2>
          ${lede ? `<p class="etapas__lede" data-rise>${esc(lede)}</p>` : ''}
        </div>
        ${detalhe ? listaEtapasEmpilhada(etapas, detalhe, tipo) : `<ol class="etapas__lista">
          ${ETAPAS.map(([k, nome], i) => `<li class="etapa" data-rise>
            <p class="etapa__num">${dois(i + 1)}</p>
            <h3 class="etapa__nome">${nome}</h3>
            <p class="etapa__texto">${esc(etapas[k])}</p>
          </li>`).join('')}
        </ol>`}
        <p class="etapas__nota" data-rise>Pagamento em parcelas ligadas às etapas: parte no início, parte na entrega.</p>
      </div>
    </section>`;
}

function blocoPacote(p) {
  const sep = somaSeparados(p.servicos);
  const economia = sep.unico - p.preco.inicial;
  return `<article class="pacote" data-rise id="pacote-${p.id}">
          <div class="pacote__cabeca">
            <h3 class="pacote__nome">${esc(p.nome)}</h3>
            <p class="pacote__frase">${esc(p.frase)}</p>
          </div>
          <ul class="pacote__inclui" aria-label="O que inclui">
            ${p.servicos.map((id) => { const s = svc(id); return `<li><a href="${urlServico(s)}">${esc(s.nome)}</a></li>`; }).join('')}
          </ul>
          <div class="pacote__preco">
            <p class="preco"><span class="preco__de">a partir de</span> <span class="preco__valor">${brl(p.preco.inicial)}</span></p>
            <p class="preco__apoio">+ ${brl(p.preco.mensal)}/mês${economia > 0 ? `<br>separados: ${brl(sep.unico)} + ${brl(sep.mensal)}/mês` : ''}</p>
          </div>
          ${btTicket({ href: wa(p.mensagem), rotulo: `Pedir o ${p.nome}`, origem: `pacote-${p.id}`, classe: 'btn btn--pacote', variante: 'bt-ticket--escuro' })}
        </article>`;
}

/* pacotes em cartaz largo, um por tela, com âncora de preço (índice e categorias) */
function blocoOfertas(lista, { titulo, lede, teaser = false }) {
  if (!lista.length) return '';
  const comConta = lista.map((p) => {
    const sep = somaSeparados(p.servicos);
    const anoSep = sep.unico + sep.mensal * 12;
    const anoPac = p.preco.inicial + p.preco.mensal * 12;
    return { p, sep, eco: anoSep - anoPac, pct: Math.round(((anoSep - anoPac) / anoSep) * 100) };
  });
  const maisBarato = comConta.reduce((a, b) => (b.p.preco.inicial < a.p.preco.inicial ? b : a));
  const maiorEco = comConta.reduce((a, b) => (b.pct > a.pct ? b : a));
  const CAPA_PACOTE = { presenca: 'sites', crescimento: 'trafego-pago', operacao: 'sistemas', 'impacto-3d': 'sites-3d' };
  return `
    <section class="ofertas f-night" id="pacotes" aria-labelledby="pacotes-titulo" data-ofertas>
        <div class="ofertas__topo">
          <h2 class="ofertas__titulo" id="pacotes-titulo" data-lines>${linhas(titulo)}</h2>
          <div class="ofertas__apoio">
            <p class="ofertas__lede" data-rise>${esc(lede)}</p>
            <p class="ofertas__dica" aria-hidden="true">Role para ver ${lista.length === 1 ? 'o pacote' : `os ${lista.length}`} →</p>
            ${teaser ? `<p class="teaser ofertas__teaser"><span class="teaser__ponto" aria-hidden="true"></span>Em breve: monte seu próprio pacote, serviço por serviço, e veja o total na hora.</p>` : ''}
          </div>
        </div>
      <div class="ofertas__pista" data-ofertas-pista>
      <div class="ofertas__palco">
        <div class="ofertas__janela" data-ofertas-janela>
          <div class="ofertas__fila" data-ofertas-trilho>
          <ol class="ofertas__lista">
            ${comConta.map(({ p, sep, eco, pct }, i) => {
              const selos = [];
              if (p === maisBarato.p) selos.push('Menor entrada');
              if (p === maiorEco.p) selos.push('Maior economia');
              const destaque = p === maiorEco.p;
              const s = svc(CAPA_PACOTE[p.id] || p.servicos[0]);
              return `<li class="oferta${destaque ? ' oferta--destaque' : ''}" style="--i:${i}" id="pacote-${p.id}">
              <p class="oferta__num" aria-hidden="true">${dois(i + 1)}</p>
              <div class="oferta__midia">${capa(s, { sizes: '(max-width: 767px) 80vw, 26vw' })}</div>
              <article class="oferta__cartao" aria-labelledby="oferta-${p.id}">
                ${selos.length ? `<p class="oferta__selos">${selos.map((x) => `<span>${x}</span>`).join('')}</p>` : ''}
                <h3 class="oferta__nome" id="oferta-${p.id}">${esc(p.nome)}</h3>
                <p class="oferta__frase">${esc(p.frase)}</p>
                <ul class="oferta__inclui" aria-label="O que inclui">
                  ${p.servicos.map((id) => { const x = svc(id); return `<li><a href="${urlServico(x)}">${esc(x.nome)}</a></li>`; }).join('')}
                </ul>
                <div class="oferta__preco">
                  <p class="oferta__antes"><span>separados</span> <s>${brl(sep.unico)}</s></p>
                  <p class="oferta__agora">${brl(p.preco.inicial)}</p>
                  <p class="oferta__mes">+ ${brl(p.preco.mensal)}/mês <s>${brl(sep.mensal)}/mês</s></p>
                </div>
                ${eco > 0 ? `<p class="oferta__eco"><b>${brl(eco)}</b> a menos no primeiro ano <span>(${pct}%)</span></p>` : ''}
                ${btTicket({ href: wa(p.mensagem), rotulo: `Quero o ${p.nome}`, origem: `pacote-${p.id}`, classe: 'btn oferta__btn', variante: destaque ? 'bt-ticket--canhoto-noite' : 'bt-ticket--escuro' })}
              </article>
            </li>`;
            }).join('\n            ')}
          </ol>
          </div>
        </div>
        <div class="ofertas__pe">
          <div class="ofertas__barra" aria-hidden="true"><span data-ofertas-barra></span></div>
        </div>
      </div>
      </div>
    </section>`;
}

function blocoPacotes(lista, { titulo, lede, id = 'pacotes' }) {
  if (!lista.length) return '';
  return `
    <section class="pacotes f-paper" id="${id}" aria-labelledby="${id}-titulo">
      <div class="wrap">
        <div class="pacotes__topo">
          <h2 class="t-xl" id="${id}-titulo" data-lines>${linhas(titulo)}</h2>
          <p class="pacotes__lede" data-rise>${esc(lede)}</p>
        </div>
        <div class="pacotes__lista">
          ${lista.map(blocoPacote).join('\n          ')}
        </div>
        <p class="teaser" data-rise><span class="teaser__ponto" aria-hidden="true"></span>Em breve: monte seu próprio pacote, serviço por serviço, e veja o total na hora.</p>
      </div>
    </section>`;
}

function ctaFinal({ titulo, texto, msg, origem, tipo = 'build' }) {
  return `
    <section class="final f-night" id="orcamento" aria-labelledby="final-titulo">
      <div class="wrap">
        <h2 class="t-mega final__titulo" id="final-titulo" data-lines>${linhas(titulo)}</h2>
        <div class="final__baixo">
          <p class="final__texto" data-rise>${esc(texto)}</p>
          ${btFinal({ tipo, href: wa(msg), origem })}
          <dl class="ficha ficha--final" data-rise>
            <div><dt>WhatsApp</dt><dd>(44) 92001-1084</dd></div>
            <div><dt>Resposta</dt><dd>em poucas horas, em horário comercial</dd></div>
            <div><dt>Onde</dt><dd>Goioerê, PR, e região</dd></div>
          </dl>
        </div>
      </div>
    </section>`;
}

/* CTA final novo das páginas de serviço (opção C de /teste-cta/): campo azul,
   título enorme, uma linha e um botão só. Liga serviço por serviço enquanto
   está em teste; os carros-chefe vão ganhar página própria. */
/* Os serviços com "cartaz" no conteúdo abrem com o cartaz azul e, se não
   tiverem CTA especial, fecham com esse CTA. */
const temCartaz = (s) => Boolean(s.cartaz);

/* CTAs finais especiais (escolhidos em /teste-cta-categorias/ e
   /teste-cta-servicos/): o campo "cta.especial" de cada categoria e de
   cada serviço diz qual usar ("padrao" = o CTA normal da página). */
const especialDe = (x) => {
  const k = x && x.cta && x.cta.especial;
  if (!k || k === 'padrao') return null;
  if (!CTAS_SERV[k] && !CTAS[k]) throw new Error(`${x.nome}: CTA especial "${k}" não existe`);
  return k;
};
/* qual arquivo de CSS a CTA especial da página usa */
function cssEspecial(x) {
  const k = especialDe(x);
  return !k ? [] : CTAS_SERV[k] ? ['ctas-servicos.css'] : ['ctas.css'];
}
function ctaEspecial(x, { msg, origem }) {
  const k = especialDe(x);
  if (!k) return '';
  const serv = Boolean(CTAS_SERV[k]);
  const sprite = serv ? SPRITE_SERV : SPRITE_CTA;
  return `
    <svg width="0" height="0" style="position:absolute" aria-hidden="true">${sprite.replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>
    ${(serv ? CTAS_SERV : CTAS)[k].replaceAll('__WA__', wa(msg)).replaceAll('__ORIGEM__', origem)}
    <script src="/servicos/${serv ? 'ctas-servicos' : 'ctas'}.js?v=${VERSAO}" defer></script>`;
}

function ctaServico({ titulo, texto, msg, origem }) {
  return `
    <section class="final final--azul f-blue" id="orcamento" aria-labelledby="final-titulo">
      <div class="wrap">
        <h2 class="t-mega final__titulo" id="final-titulo" data-lines>${linhas(titulo)}</h2>
        <p class="final__texto" data-rise>${esc(texto)}</p>
        <div class="forja" data-forja data-rise>
          <a class="final__btn" href="${wa(msg)}" target="_blank" rel="noopener" data-wa data-origem="${origem}">Pedir orçamento <span class="final__seta" aria-hidden="true">→</span></a>
          <span class="forja__clarao" aria-hidden="true"></span>
          <span class="forja__martelo" aria-hidden="true"></span>
        </div>
        <p class="final__nota" data-rise>Resposta em poucas horas, em horário comercial</p>
      </div>
    </section>`;
}


/* abertura em cartaz para a página de serviço (mesma linguagem do cartaz das
   categorias): 60 azul · 30 gelo · 10 noite. A categoria vem em letra
   desenhada, o serviço é a palavra grande e o celular mostra o produto. */
const TELA_SERVICO = {
  'trafego-pago': () => `
              <div class="ig" aria-label="Exemplo de anúncio patrocinado no feed do Instagram">
                <p class="ig__topo"><span class="ig__marca">Instagram</span><span class="ig__acoes"><svg class="ig-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 8 3.6 4.5 7 4.5c2 0 3.6 1.1 5 3 1.4-1.9 3-3 5-3 3.4 0 5.6 3.5 4.3 6.8-1.8 4.6-9.3 9.2-9.3 9.2z"/></svg><svg class="ig-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M21.5 3 10 13.6M21.5 3l-6.8 18-4.7-7.4L2.5 9.6 21.5 3z"/></svg></span></p>
                <ul class="ig__stories" aria-hidden="true">
                  <li class="ig__story ig__story--eu"><i></i><span>Seu story</span></li>
                  <li class="ig__story"><i style="--h:18"></i><span>padaria.gyr</span></li>
                  <li class="ig__story"><i style="--h:210"></i><span>autocenter</span></li>
                  <li class="ig__story"><i style="--h:330"></i><span>studio.bela</span></li>
                  <li class="ig__story"><i style="--h:140"></i><span>agro.max</span></li>
                </ul>
                <article class="ig__post">
                  <p class="ig__autor"><i></i><span><b>suaempresa</b><small>Patrocinado</small></span><em aria-hidden="true">•••</em></p>
                  <div class="ig__arte"><small>Goioerê e região</small><p>Orçamento em 1&nbsp;minuto pelo WhatsApp.</p></div>
                  <p class="ig__cta"><span>Enviar mensagem</span><b aria-hidden="true">›</b></p>
                  <p class="ig__barra" aria-hidden="true"><svg class="ig-i ig-i--curtido" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 8 3.6 4.5 7 4.5c2 0 3.6 1.1 5 3 1.4-1.9 3-3 5-3 3.4 0 5.6 3.5 4.3 6.8-1.8 4.6-9.3 9.2-9.3 9.2z"/></svg><svg class="ig-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.6 16.4A9 9 0 1 0 17 20l3.9 1-0.3-4.6z"/></svg><svg class="ig-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M21.5 3 10 13.6M21.5 3l-6.8 18-4.7-7.4L2.5 9.6 21.5 3z"/></svg><span class="ig__pontos"><i></i><i></i><i></i></span><svg class="ig-i ig-i--salvar" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 21l-7-5.5L5 21V3.5h14V21z"/></svg></p>
                  <p class="ig__curtidas"><b>1.248 curtidas</b></p>
                  <p class="ig__legenda"><b>suaempresa</b> Atendimento hoje. Chama no WhatsApp e já sai com o preço.</p>
                  <p class="ig__coment">Ver todos os 32 comentários</p>
                </article>
                <p class="ig__abas" aria-hidden="true"><svg class="ig-i ig-i--ativo" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5V21h-6v-6.5H9V21H3V10.5z"/></svg><svg class="ig-i" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="7"/><path d="M15.8 15.8 21 21"/></svg><svg class="ig-i" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><path d="M12 8v8M8 12h8"/></svg><svg class="ig-i" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><path d="M3 8.5h18M8.5 3l3 5.5M14.5 3l3 5.5M10 12v5.5l4.8-2.75L10 12z"/></svg><i class="ig__perfil"></i></p>
              </div>`
};
TELA_SERVICO['automacao-whatsapp'] = waConversa;
const VOOS_SERVICO = [['#como-funciona', 'Como funciona'], ['#demonstracao', 'Demonstração'], ['#investimento', 'Quanto custa'], ['#perguntas', 'Perguntas']];

/* o desenho de código (celular do cartaz e colagem da demonstração) que o
   serviço usa: campo "demo.modelo" do conteúdo */
const modelo = (s) => (s.demo && s.demo.modelo) || null;

/* cartaz do serviço, vindo do conteúdo ("cartaz"):
   script/grande  a letra desenhada e a palavra grande (vazios: nome da
                  categoria e nome do serviço)
   canto          as linhas do canto direito
   hora           a hora no celular (vazia: 9:41) */
function heroCartazServico(s, c) {
  const t = precoTexto(s.preco);
  const cz = s.cartaz || {};
  const script = cz.script || c.nome;
  const grande = cz.grande || s.nome;
  const tela = TELA_SERVICO[modelo(s)];
  return `    <section class="cartaz cartaz--servico${c.id === 'automacao' || SOFTWARE[modelo(s)] ? ' cartaz--noite' : ''}" aria-labelledby="sv-titulo" data-cartaz>
      <div class="cartaz__trama" aria-hidden="true"></div>
      ${cz.canto && cz.canto.length ? `<p class="cartaz__canto cartaz__canto--dir" aria-hidden="true">${cz.canto.map(esc).join('<br>')}</p>` : ''}
      <h1 class="cartaz__titulo" id="sv-titulo">
        <span class="cartaz__script">${letras(script)}</span>
        <span class="cartaz__grande" style="--c:${[...grande].length}; view-transition-name: sv-${s.id}">${letras(grande)}</span>
      </h1>
        <div class="fone-palco">
          <div class="fone">
            <div class="fone__tela">
              <p class="fone__status" aria-hidden="true"><span>${esc(cz.hora || '9:41')}</span><span class="fone__ilha"></span><span class="fone__icones"><i></i><i></i><i></i></span></p>${tela ? tela() : `<div class="fone__capa">${capa(s, { sizes: '300px' })}</div>`}
            </div>
          </div>
        </div>
      <ul class="cartaz__voos" aria-label="Nesta página">
        ${VOOS_SERVICO.map(([href, rot], i) => `<li class="voo voo--${i + 1}" data-voo="${(i % 3) + 1}"><a href="${href}">${esc(rot)}</a></li>`).join('')}
      </ul>
      <div class="cartaz__lado">
        <p class="cartaz__preco"><small>a partir de</small><b>${t.valor}${t.per ? `<span>${t.per}</span>` : ''}</b>${t.apoio.length ? `<small>${esc(t.apoio.join(' · '))}</small>` : ''}</p>
        <p class="cartaz__promessa">${esc(s.promessa)}</p>
      </div>
      <div class="cartaz__acao">
        ${btWhats({ classe: 'cartaz__btn', href: wa(msgServico(s)), rotulo: 'Pedir orçamento no WhatsApp', origem: 'servico-abertura', balao: `Oi! Quero um orçamento de ${s.nome}.` })}
        ${btTraco({ href: '#demonstracao', rotulo: 'Ver a demonstração', classe: 'cartaz__seta bt-traco--claro', icone: SETA_BAIXO_BT })}
      </div>
    </section>`;
}

/* uma linha da lista de serviços (categoria e "combina com") */
function linhaServico(s, i, { comVisor = true, numero = true } = {}) {
  const t = precoTexto(s.preco);
  const selos = s.selos.map((x) => `<span class="selo selo--${x}">${x === 'prioridade' ? 'Mais pedido' : 'Novo'}</span>`).join('');
  return `<li class="linha linha--p${s.peso}" data-id="${s.id}">
            <a class="linha__link" href="${urlServico(s)}">
              ${numero ? `<span class="linha__num" aria-hidden="true">${dois(i + 1)}</span>` : ''}
              <span class="linha__nome" style="view-transition-name: sv-${s.id}">${esc(s.nome)}</span>
              <span class="linha__resumo">${esc(s.resumo)}</span>
              <span class="linha__preco"><span class="linha__de">a partir de</span> ${t.valor}${t.per}</span>
              ${selos ? `<span class="linha__selos">${selos}</span>` : ''}
              <span class="linha__seta" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square"/></svg></span>
            </a>
            ${comVisor ? `<div class="linha__midia" aria-hidden="true">${capa(s, { sizes: '(max-width: 767px) 92vw, 1px' })}</div>` : ''}
          </li>`;
}

/* ---------------------------------------------------------------------
   PÁGINA: ÍNDICE /servicos/
   --------------------------------------------------------------------- */
/* ---------------------------------------------------------------------
   ABERTURA EM CARTAZ (índice e categorias): script fina sobre a palavra
   condensada, celular com a vitrine de preços no centro, etiquetas soltas
   --------------------------------------------------------------------- */
/* rótulo das pílulas do cartaz: campo "rotuloAtalho" do serviço */
const curto = (s) => s.rotuloAtalho || s.nome;

/* ícones de traço no desenho do Instagram (sem a marca: só a linguagem) */
const IG_ICONES = {
  coracao: '<path d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 8 3.6 4.5 7 4.5c2 0 3.6 1.1 5 3 1.4-1.9 3-3 5-3 3.4 0 5.6 3.5 4.3 6.8-1.8 4.6-9.3 9.2-9.3 9.2z"/>',
  aviao: '<path d="M21.5 3 10 13.6M21.5 3l-6.8 18-4.7-7.4L2.5 9.6 21.5 3z"/>',
  fechar: '<path d="M5 5l14 14M19 5 5 19"/>'
};
const igIcone = (nome, cls = '') => `<svg class="ig-i${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" aria-hidden="true">${IG_ICONES[nome]}</svg>`;

/* o celular do cartaz: um Stories patrocinado por serviço, passando sozinho
   (as barrinhas marcam o tempo; toque à esquerda volta, à direita avança) */
function celularPlaca(lista, msg) {
  return `
        <div class="fone-palco">
          <div class="fone" data-fone>
            <div class="fone__tela">
              <p class="fone__status" aria-hidden="true"><span>9:41</span><span class="fone__ilha"></span><span class="fone__icones"><i></i><i></i><i></i></span></p>
              <aside class="placa placa--story" aria-label="Preços iniciais dos serviços" data-placa>
                <ol class="placa__lista">
                  ${lista.map((s) => {
                    const t = precoTexto(s.preco);
                    return `<li class="placa__item" data-wa-href="${esc(wa(msgServico(s)))}"><a href="${urlServico(s)}">
                    <span class="placa__capa">${capa(s, { sizes: '(max-width: 767px) 70vw, 300px' })}</span>
                    <span class="placa__texto">
                      <span class="placa__cat">${esc(cat(s.categoria).nome)}</span>
                      <span class="placa__nome">${esc(s.nome)}</span>
                      <span class="placa__valor"><small>a partir de</small> ${t.valor}${t.per ? `<small>${t.per}</small>` : ''}</span>
                    </span>
                  </a></li>`;
                  }).join('\n                  ')}
                </ol>
                <div class="placa__cabeca">
                  <div class="placa__barras" aria-hidden="true">${lista.map(() => '<i></i>').join('')}</div>
                  <p class="placa__topo"><span class="placa__app"><img src="/favicon.svg" alt="" width="22" height="22"><b>amarusfreire</b><small>Patrocinado</small></span><span class="placa__menu" aria-hidden="true">•••${igIcone('fechar')}</span></p>
                </div>
                <div class="placa__ctrl">
                  <button type="button" class="placa__toque placa__toque--ant" data-placa-ant aria-label="Serviço anterior"></button>
                  <button type="button" class="placa__toque placa__toque--prox" data-placa-prox aria-label="Próximo serviço"></button>
                  <a class="placa__pedir" href="${wa(msg)}" target="_blank" rel="noopener" data-wa data-origem="celular" data-placa-wa><span aria-hidden="true">⌃</span>Pedir este no WhatsApp</a>
                  <p class="placa__rodape" aria-hidden="true"><span>Enviar mensagem</span>${igIcone('coracao')}${igIcone('aviao')}</p>
                </div>
              </aside>
            </div>
          </div>
        </div>`;
}

function blocoCartaz({ script, grande, fundo, rotulo, lista, voos, canto, apartir, msg, origem, seta }) {
  return `    <section class="cartaz" aria-labelledby="cartaz-titulo" data-cartaz>
      <div class="cartaz__trama" aria-hidden="true"></div>
      <p class="cartaz__fundo" aria-hidden="true">${esc(fundo)}</p>
      <p class="cartaz__canto cartaz__canto--dir" aria-hidden="true">${canto.map(esc).join('<br>')}</p>
      <h1 class="cartaz__titulo" id="cartaz-titulo">
        <span class="cartaz__script">${letras(script)}</span>
        <span class="cartaz__grande" style="--c:${[...grande].length}">${letras(grande)}</span>
      </h1>
${celularPlaca(lista, msg)}
      <ul class="cartaz__voos" aria-label="Atalhos para os serviços">
        ${voos.filter((v) => svc(Array.isArray(v) ? v[0] : v)).slice(0, 6).map((v, i) => { const [id, rot] = Array.isArray(v) ? v : [v, curto(svc(v))]; return `<li class="voo voo--${i + 1}" data-voo="${(i % 3) + 1}"><a href="${urlServico(svc(id))}">${esc(rot)}</a></li>`; }).join('')}
      </ul>
      <div class="cartaz__acao">
        ${btWhats({ classe: 'cartaz__btn', href: wa(msg), rotulo: 'Pedir orçamento no WhatsApp', origem })}
        ${btTraco({ href: seta[0], rotulo: seta[1], classe: 'cartaz__seta bt-traco--claro', icone: SETA_BAIXO_BT })}
      </div>
    </section>`;
}

/* cada letra num span (a palavra inteira fica junta, para não quebrar
   no meio); --n dá a ordem da entrada */
function letras(texto, inicio = 0) {
  let n = inicio;
  return texto.split(' ').map((p) => `<span class="pal">${[...p].map((ch) => `<span class="let" style="--n:${n++}">${esc(ch)}</span>`).join('')}</span>`).join(' ');
}

function paginaIndice() {
  const visiveis = D.servicos.filter((s) => s.peso > 0);
  const placa = [...visiveis].sort((a, b) => b.peso - a.peso);
  const mig = migalhas([{ nome: 'Início', url: '/' }, { nome: 'Serviços', url: '/servicos/' }]);

  const jsonld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': SITE + '/servicos/#pagina',
        url: SITE + '/servicos/',
        name: 'Serviços | Amarus Freire',
        inLanguage: 'pt-BR',
        about: { '@id': ORG },
        breadcrumb: mig.ld,
        mainEntity: { '@id': SITE + '/servicos/#catalogo' }
      },
      {
        '@type': 'OfferCatalog',
        '@id': SITE + '/servicos/#catalogo',
        name: 'Serviços da Amarus Freire',
        itemListElement: D.categorias.map((c) => ({
          '@type': 'OfferCatalog',
          name: c.nome,
          url: SITE + urlCategoria(c),
          itemListElement: daCategoria(c.id).map((s) => ({
            '@type': 'Offer',
            priceCurrency: 'BRL',
            price: s.preco.inicial,
            url: SITE + urlServico(s),
            itemOffered: { '@type': 'Service', name: s.nome, url: SITE + urlServico(s) }
          }))
        }))
      },
      ORG_LD
    ]
  };

  const frentes = D.categorias.map((c) => {
    const lista = daCategoria(c.id);
    const top = lista.filter((s) => s.peso > 0).slice(0, 3);
    return `<li class="frente" data-rise>
            <a class="frente__link" href="${urlCategoria(c)}">
              <span class="frente__num" aria-hidden="true">${c.numero}</span>
              <span class="frente__nome">${esc(c.nome)}</span>
              <span class="frente__frase">${esc(c.frase)}</span>
              <span class="frente__conta">${dois(lista.length)} serviços <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square"/></svg></span>
            </a>
            <ul class="frente__previa" aria-label="Principais serviços de ${esc(c.nome)}">
              ${top.map((s) => `<li><a href="${urlServico(s)}">${capa(s, { sizes: '(max-width: 767px) 30vw, 12vw' })}<span class="previa__nome">${esc(s.nome)}</span><span class="previa__preco">${precoTexto(s.preco).valor}${precoTexto(s.preco).per}</span></a></li>`).join('')}
            </ul>
          </li>`;
  }).join('\n          ');

  /* ---------- vitrine diagonal: o carro-chefe, um produto por tela,
     cada um com a sua cor de fundo ---------- */
  /* cada cartão da vitrine depende de serviços; se um deles estiver
     inativo, o cartão sai (os textos daqui vão para o conteúdo na fase 3) */
  const sis = svc('sistemas'); const sit = svc('sites'); const mot = svc('motion'); const s3 = svc('sites-3d'); const p3 = svc('produtos-3d');
  const vitrine = [
    sis && { cor: '#155EE7', c30: '#D9E6FF', c10: '#03060B', claro: false, nome: 'Sistemas por assinatura', frase: sis.promessa, preco: precoHTML(sis.preco), link: [urlServico(sis), 'Ver como funciona'],
      palavra: 'Organiza.', midia: capa(sis, { foto: false }) },
    sit && { cor: '#03060B', c30: '#155EE7', c10: '#D9E6FF', claro: false, nome: 'Sites com manutenção mensal', frase: sit.promessa, preco: precoHTML(sit.preco), link: [urlServico(sit), 'Ver sites que já fizemos'],
      palavra: 'Convence.', midia: `<img src="/projetos/img/capa-af-arquitetura.webp" srcset="/projetos/img/capa-af-arquitetura-800.webp 800w, /projetos/img/capa-af-arquitetura.webp 1600w" sizes="(max-width: 767px) 92vw, 46vw" width="1600" height="1000" loading="lazy" decoding="async" alt="Página inicial do site Amarus Freire Arquitetura: uma casa moderna iluminada ao entardecer">` },
    mot && { cor: '#D9E6FF', c30: '#03060B', c10: '#155EE7', claro: true, nome: 'Vídeos motion', frase: mot.promessa, preco: precoHTML(mot.preco), link: [urlServico(mot), 'Ver os vídeos'],
      palavra: 'Prende.', midia: videoPlayer('motion-reel-01', 'Exemplo de vídeo motion: texto e marca em movimento', 'vertical', mot) },
    s3 && p3 && { cor: '#155EE7', c30: '#03060B', c10: '#D9E6FF', claro: false, nome: 'A dupla 3D', frase: 'Sites que o cliente atravessa e produtos que ele gira na mão. O que as marcas grandes fazem, no tamanho da sua.',
      preco: `<p class="dest__par"><a class="link-seta" href="${urlServico(s3)}">Sites 3D imersivos</a> <span>${precoTexto(s3.preco).valor}</span></p><p class="dest__par"><a class="link-seta" href="${urlServico(p3)}">Produtos em 3D</a> <span>${precoTexto(p3.preco).valor} ${esc(p3.preco.unidade)}</span></p>`,
      link: null, palavra: 'Impressiona.', midia: `<div class="vit__dupla">${capa(s3)}${capa(p3)}</div>` }
  ].filter(Boolean);
  const destaques = !vitrine.length ? '' : `
    <section class="vitrine" id="destaques" aria-labelledby="destaques-titulo" data-vitrine style="--n:${vitrine.length}; background-color:${vitrine[0].cor}">
      <div class="vitrine__palco">
        <h2 class="vitrine__titulo" id="destaques-titulo">Onde a gente joga mais forte</h2>
        <p class="vitrine__conta" aria-hidden="true"><b data-vitrine-n>01</b> / ${dois(vitrine.length)}</p>
        <div class="vitrine__trilho" data-vitrine-trilho>
          ${vitrine.map((v, i) => `<article class="vit${v.claro ? ' vit--claro' : ''}" style="--i:${i}; --cor:${v.cor}; --c30:${v.c30}; --c10:${v.c10}; --c:${[...v.palavra].length}" data-cor="${v.cor}" data-claro="${v.claro ? 1 : 0}" aria-labelledby="vit-${i}">
            <div class="vit__cartaz">
              <h3 class="vit__nome" id="vit-${i}">${esc(v.nome)}</h3>
              <p class="vit__palavra" aria-hidden="true">${esc(v.palavra)}</p>
            </div>
            <div class="vit__texto">
              <p class="vit__frase">${esc(v.frase)}</p>
              ${v.preco}
              ${v.link ? `<a class="link-seta" href="${v.link[0]}">${esc(v.link[1])}</a>` : ''}
            </div>
            <div class="vit__midia">${v.midia}</div>
          </article>`).join('\n          ')}
        </div>
        <div class="vitrine__barra" aria-hidden="true"><span data-vitrine-barra></span></div>
      </div>
    </section>`;

  /* ---------- pacotes: cartões lado a lado, com âncora de preço ---------- */
  const ofertas = blocoOfertas(D.pacotes, { titulo: ['Pacotes prontos', 'para começar.'], lede: 'Serviços que já funcionam juntos, por menos do que comprados separados. O preço riscado é a soma de cada um.', teaser: true });

  /* ---------- planos: o contraste entre comprar e largar e pagar por mês ---------- */
  const porDia = (v) => 'R$ ' + (v / 30).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const planos = D.planos.map((pl, i) => {
    const t = precoTexto(pl.preco);
    const forte = i === D.planos.length - 1;
    return `<article class="plano2${forte ? ' plano2--forte' : ''}" data-rise>
            ${forte ? '<p class="plano2__selo">Mais completo</p>' : '<p class="plano2__selo plano2__selo--leve">Para o seu site</p>'}
            <h3 class="plano2__nome">${esc(pl.nome)}</h3>
            <p class="plano2__frase">${esc(pl.frase)}</p>
            <p class="plano2__preco"><span class="plano2__de">a partir de</span><span class="plano2__valor">${t.valor}</span><span class="plano2__per">/mês</span></p>
            <p class="plano2__dia">≈ ${porDia(pl.preco.inicial)} por dia${pl.preco.implantacao ? ` · + ${brl(pl.preco.implantacao)} de implantação, uma vez` : ' · sem fidelidade longa <span class="todo">TODO: confirmar</span>'}</p>
            <ul class="plano2__inclui">${pl.inclui.map((x) => `<li>${esc(x).replace('(TODO: confirmar)', '<span class="todo">TODO: confirmar</span>')}</li>`).join('')}</ul>
            ${btTicket({ href: wa(pl.mensagem), rotulo: 'Quero este plano', origem: `plano-${pl.id}`, classe: 'btn plano2__btn', etiqueta: pl.nome, variante: forte ? 'bt-ticket--canhoto-noite' : 'bt-ticket--escuro' })}
          </article>`;
  }).join('\n          ');

  const projetos = [
    ['capa-af-arquitetura', 'Amarus Freire Arquitetura', 'Site de arquitetura e interiores', 'Página inicial do site Amarus Freire Arquitetura: uma casa moderna iluminada ao entardecer'],
    ['capa-af-marcenaria', 'Amarus Freire Marcenaria', 'Site de móveis planejados', 'Página inicial do site Amarus Freire Marcenaria: uma cozinha planejada em madeira escura'],
    ['capa-japa-arte', 'Japa Arte', 'Site de artista do metal', 'Página inicial do site Japa Arte: faíscas de solda sobre metal'],
    ['capa-af-estetica', 'Amarus Freire Estética', 'Site de clínica de estética', 'Página inicial do site Amarus Freire Estética']
  ];

  /* ---------- final: a conversa que começa sozinha no celular ---------- */
  const final = `
    <section class="conversa f-night" id="orcamento" aria-labelledby="final-titulo" data-conversa>
      <div class="wrap conversa__grade">
        <div class="conversa__texto">
          <h2 class="conversa__titulo" id="final-titulo">
            <span class="conversa__linha" data-texto="Manda">Manda</span>
            <span class="conversa__linha" data-texto="mensagem.">mensagem.</span>
          </h2>
          <p class="conversa__lede" data-rise>Quem responde é quem faz o trabalho. Em poucas horas, em horário comercial, você recebe o caminho e o preço por etapa.</p>
          ${btWhats({ classe: 'btn btn--grande', href: wa(MSG_GERAL), rotulo: 'Começar a conversa', origem: 'final', extra: ' data-rise' })}
        </div>
        <div class="fone fone--chat" aria-label="Exemplo de como a conversa começa no WhatsApp" role="img">
          <div class="fone__tela">
            <p class="fone__status" aria-hidden="true"><span>9:41</span><span class="fone__ilha"></span><span class="fone__icones"><i></i><i></i><i></i></span></p>
            <div class="chat" aria-hidden="true">
              <p class="chat__topo"><img src="/favicon.svg" alt="" width="34" height="34"><span><b>Amarus Freire</b><small>Goioerê, PR · responde em poucas horas</small></span></p>
              <ol class="chat__msgs">
                <li class="msg msg--eu" style="--k:0">Olá! Vi a página de serviços e quero um orçamento para a minha empresa.<time>09:41</time></li>
                <li class="msg msg--digitando" style="--k:1"><i></i><i></i><i></i></li>
                <li class="msg msg--af" style="--k:2">Oi! Aqui é da Amarus Freire. Me conta o que a sua empresa faz e o que está travando hoje?<time>09:43</time></li>
                <li class="msg msg--af" style="--k:3">Com isso a gente volta com o caminho e o preço de cada etapa.<time>09:43</time></li>
              </ol>
              <p class="chat__campo"><span>Mensagem</span><i></i></p>
            </div>
          </div>
        </div>
      </div>
    </section>`;

  const corpo = `
    <!-- ============ ABERTURA: o manifesto, o pedido e o celular com os preços ============ -->
${blocoCartaz({
      script: 'Tudo o que sua empresa precisa para', grande: 'avançar.', fundo: 'Amarus', rotulo: 'Serviços',
      lista: placa, voos: ['sites', 'sistemas', 'motion', ['automacao-whatsapp', 'Automação'], 'trafego-pago', ['sites-3d', '3D']],
      canto: ['Sites', 'Sistemas', 'Vídeo', 'Automação'], apartir: 'R$ 149/mês',
      msg: MSG_GERAL, origem: 'abertura', seta: ['#frentes', 'Ver tudo o que fazemos']
    })}

    <!-- ============ AS TRÊS FRENTES ============ -->
    <section class="frentes f-paper" id="frentes" aria-labelledby="frentes-titulo">
      <div class="wrap">
        <div class="frentes__topo">
          <h2 class="t-xl" id="frentes-titulo" data-lines>${linhas(['Três frentes.', 'Uma equipe só.'])}</h2>
          <p class="frentes__lede" data-rise>O site traz o cliente, o vídeo segura a atenção, a automação responde e o sistema organiza. Tudo feito pelas mesmas pessoas, conversando entre si.</p>
        </div>
        <ol class="frentes__lista">
          ${frentes}
        </ol>
      </div>
    </section>
${destaques}
${ofertas}

    <!-- ============ PLANOS RECORRENTES ============ -->
    <section class="planos2 f-night" id="planos" aria-labelledby="planos-titulo">
      <div class="wrap">
        <h2 class="t-xl planos2__titulo" id="planos-titulo" data-lines>${linhas(['Por mês.', 'E nunca parado.'])}</h2>
        <div class="versus" data-rise>
          <div class="versus__lado versus__lado--nao">
            <h3>Comprar e largar</h3>
            <ul><li>Paga tudo de uma vez</li><li>O site envelhece</li><li>A hospedagem vence</li><li>Ninguém atende quando quebra</li></ul>
          </div>
          <p class="versus__vs" aria-hidden="true">vs</p>
          <div class="versus__lado versus__lado--sim">
            <h3>Pagar por mês</h3>
            <ul><li>Entrada menor</li><li>Tudo funcionando</li><li>Segurança em dia</li><li>Alguém melhorando o que já é seu</li></ul>
          </div>
        </div>
        <div class="planos2__lista">
          ${planos}
        </div>
      </div>
    </section>

    <!-- ============ CONFIANÇA ============ -->
    <section class="confianca f-paper" id="confianca" aria-labelledby="confianca-titulo">
      <div class="wrap">
        <div class="confianca__topo">
          <h2 class="t-xl" id="confianca-titulo" data-lines>${linhas(['Somos novos.', 'Por isso mostramos tudo.'])}</h2>
          <p class="confianca__lede" data-rise>Sem depoimento inventado e sem número de resultado que não dá para provar. Os preços estão aqui, o processo está aqui e os projetos estão no ar.</p>
        </div>

        <ol class="compromissos">
          ${D.compromissos.map((c, i) => `<li class="compromisso" data-rise>
            <p class="compromisso__num" aria-hidden="true">${dois(i + 1)}</p>
            <h3 class="compromisso__titulo">${esc(c.titulo)}</h3>
            <p class="compromisso__texto">${esc(c.texto)}${c.todo ? ' <span class="todo">TODO: confirmar</span>' : ''}</p>
          </li>`).join('\n          ')}
        </ol>

        <div class="no-ar">
          <h3 class="no-ar__titulo" data-rise>Projetos no ar, para você abrir agora</h3>
          <ul class="no-ar__lista">
            ${projetos.map(([f, nome, txt, alt]) => `<li data-rise><a href="/projetos/">
              <span class="no-ar__img" data-mask><img src="/projetos/img/${f}-800.webp" width="800" height="500" loading="lazy" decoding="async" alt="${esc(alt)}"></span>
              <span class="no-ar__nome">${esc(nome)}</span><span class="no-ar__txt">${esc(txt)}</span>
            </a></li>`).join('\n            ')}
          </ul>
        </div>

        <div class="depoimentos" aria-label="Depoimentos">
          ${D.depoimentos.map((dp) => `<figure class="depoimento" data-rise>
            <blockquote><p>${dp.nome ? esc(dp.texto) : 'Espaço reservado para o depoimento real de um cliente de ' + esc(svc(dp.servico).nome) + '.'}</p></blockquote>
            <figcaption>${dp.nome ? esc(dp.nome) + ', ' + esc(dp.cargo) : '<span class="todo">TODO: inserir depoimento real</span>'} · ${esc(svc(dp.servico).nome)}</figcaption>
          </figure>`).join('\n          ')}
        </div>
      </div>
    </section>
${final}`;

  return pagina({
    headOpts: {
      title: 'Serviços | Sites, sistemas, vídeo e automação em Goioerê, PR | Amarus Freire',
      description: 'Software, marketing e automação para pequenas e médias empresas de Goioerê e região, com preços à vista: sites, sistemas por assinatura, vídeos motion, 3D, tráfego e WhatsApp automático.',
      canonical: '/servicos/',
      jsonld,
      css: ['indice.css'],
      semCarregamento: true
    },
    corpo,
    classe: 'pg pg--indice'
  });
}

/* player de vídeo com cartaz desenhado: enquanto o arquivo não existe, o
   desenho em movimento fica no lugar (ver a lista de mídias a produzir) */
function videoPlayer(arquivo, alt, formato, s) {
  const temVideo = fs.existsSync(path.join(AQUI, 'midia', arquivo + '.mp4'));
  const temCartaz = fs.existsSync(path.join(AQUI, 'midia', arquivo + '.webp'));
  return `<div class="video video--${formato}" data-video>
            ${temVideo ? `<video muted loop playsinline preload="none"${temCartaz ? ` poster="/servicos/midia/${arquivo}.webp"` : ''} data-src="/servicos/midia/${arquivo}.mp4" aria-label="${esc(alt)}"></video>` : `<!-- vídeo a produzir: /servicos/midia/${arquivo}.mp4 e .webp -->`}
            ${capaDesenho(s)}
          </div>`;
}

/* ---------------------------------------------------------------------
   PÁGINA: CATEGORIA
   --------------------------------------------------------------------- */
/* frase de cada categoria (campo "cartaz" do conteúdo): a parte cursiva
   e a palavra grande */

function paginaCategoria(c) {
  const lista = daCategoria(c.id);
  const minimo = Math.min(...lista.map((s) => s.preco.inicial));
  const mig = migalhas([{ nome: 'Início', url: '/' }, { nome: 'Serviços', url: '/servicos/' }, { nome: c.nome, url: urlCategoria(c) }]);
  const pacotes = D.pacotes.filter((p) => p.servicos.some((id) => svc(id).categoria === c.id));

  const jsonld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': SITE + urlCategoria(c) + '#pagina',
        url: SITE + urlCategoria(c),
        name: c.seo.title,
        description: c.seo.description,
        inLanguage: 'pt-BR',
        breadcrumb: mig.ld,
        mainEntity: {
          '@type': 'ItemList',
          itemListElement: lista.map((s, i) => ({ '@type': 'ListItem', position: i + 1, url: SITE + urlServico(s), name: s.nome }))
        }
      },
      ORG_LD
    ]
  };

  const corpo = `
${blocoCartaz({
      script: c.cartaz.script, grande: c.cartaz.grande, fundo: c.nome, rotulo: c.nome,
      lista: [...lista].sort((x, y) => y.peso - x.peso),
      voos: [...lista].sort((x, y) => y.peso - x.peso).map((s) => s.id),
      canto: [...lista].sort((x, y) => y.peso - x.peso).slice(0, 4).map(curto),
      apartir: brl(minimo), msg: msgCategoria(c), origem: 'categoria-abertura',
      seta: ['#lista', `Ver os ${lista.length} serviços`]
    })}

    <section class="cat-lista f-paper" id="lista" aria-labelledby="lista-titulo">
      <div class="wrap">
        <h2 class="visually-hidden" id="lista-titulo">Todos os serviços de ${esc(c.nome)}</h2>
        <div class="cat-lista__grade">
          <ol class="linhas" data-linhas>
          ${lista.map((s, i) => linhaServico(s, i)).join('\n          ')}
          </ol>
          <div class="visor" aria-hidden="true" data-visor>
            <div class="visor__quadro">
              ${lista.map((s) => `<div class="visor__item" data-id="${s.id}">${capa(s, { sizes: '30vw' })}</div>`).join('\n              ')}
            </div>
            <p class="visor__legenda" data-visor-legenda>${esc(lista[0].nome)}</p>
          </div>
        </div>
      </div>
    </section>
${blocoEtapas(c.etapas, { titulo: ['Como fazemos', c.nome.toLowerCase() + '.'], lede: 'As mesmas quatro etapas para qualquer projeto. Você aprova cada uma antes da próxima começar.', detalhe: c.etapasDetalhe, tipo: c.id })}
${pacotes.length ? blocoOfertas(pacotes, { titulo: ['Pacotes com', c.nome.toLowerCase() + '.'], lede: 'Quando um serviço puxa o outro, sai mais barato contratar junto. O preço riscado é a soma de cada um.' }) : ''}
${ctaEspecial(c, { msg: msgCategoria(c), origem: 'categoria-final' }) || ctaFinal({ titulo: ['Qual desses', 'é o seu?'], texto: 'Se não souber qual escolher, tudo bem. Conta o problema e a gente indica o caminho mais curto e mais barato para resolver.', msg: msgCategoria(c), origem: 'categoria-final', tipo: tipoFinal(c.id) })}`;

  return pagina({
    headOpts: { title: c.seo.title, description: c.seo.description, canonical: urlCategoria(c), jsonld, css: ['indice.css', ...cssEspecial(c)], semCarregamento: true },
    corpo,
    classe: `pg pg--categoria pg--${c.id}`
  });
}

/* ---------------------------------------------------------------------
   DEMONSTRAÇÕES (o maior bloco da página de cada serviço)
   --------------------------------------------------------------------- */
function demoCena3d() {
  return `
    <section class="demo demo--cena f-night" id="demonstracao" aria-labelledby="demo-titulo" data-demo="cena">
      <div class="demo-cena__palco">
        <canvas class="demo-cena__canvas" data-cena="demo" aria-hidden="true"></canvas>
        <div class="demo-cena__fallback" aria-hidden="true">${capaDesenho(svcTodos('sites-3d'))}</div>
        <div class="wrap demo-cena__textos">
          <h2 class="t-xl demo-cena__titulo" id="demo-titulo" data-lines>${linhas(['Isto é um', 'site 3D.'])}</h2>
          <ol class="demo-cena__passos">
            <li class="demo-passo is-on" data-passo="0"><b>A cena obedece à rolagem.</b> Role devagar: as 576 peças saem do chão e mudam de forma em tempo real, no seu navegador.</li>
            <li class="demo-passo" data-passo="1"><b>E responde ao mouse.</b> Mexa o cursor: a câmera acompanha. No site do cliente, a mesma técnica mostra um produto, um terreno ou um prédio.</li>
            <li class="demo-passo" data-passo="2"><b>Sem travar.</b> O 3D só carrega quando aparece na tela, e no celular vira uma versão leve.</li>
          </ol>
          <p class="demo-cena__medidor" aria-hidden="true"><span>forma</span><b data-cena-forma>terreno</b></p>
        </div>
      </div>
    </section>`;
}

function demoPendente(s) {
  /* as outras demonstrações entram no passo 5; por enquanto, a capa grande */
  return `
    <section class="demo f-night" id="demonstracao" aria-labelledby="demo-titulo">
      <div class="wrap">
        <h2 class="t-xl" id="demo-titulo" data-lines>${linhas(['Veja funcionando.'])}</h2>
        <div class="demo__palco" data-mask>${capa(s, { sizes: '(max-width: 767px) 92vw, 70vw' })}</div>
      </div>
    </section>`;
}

/* três peças soltas, cada uma com tamanho, giro e velocidade próprios */
const COLAGEM = {
  'automacao-whatsapp': {
    pecas: [
      { classe: 'lista', legenda: ['01', 'Lista de conversas', 'cada cliente etiquetado sozinho'], vel: 6, html: `
              <p class="pc-lista__topo"><b>WhatsApp Business</b><span><i></i><i></i></span></p>
              <p class="pc-lista__filtros"><span class="is-on">Tudo</span><span>Não lidas</span><span>Novo cliente</span><span>Agendado</span></p>
              <ul class="pc-lista__itens">
                <li><i style="--h:18"></i><span><b>Marina Costa</b><small>✓✓ Sábado às 9h, confirmado</small></span><em>23:05<u class="et et--verde">Agendado</u></em></li>
                <li><i style="--h:210"></i><span><b>Carlos Auto Peças</b><small>Quanto fica a entrega para Moreira?</small></span><em class="is-nova">23:01<u>2</u></em></li>
                <li><i style="--h:330"></i><span><b>Juliana R.</b><small>Assistente: Aqui está a tabela de preços</small></span><em>22:47<u class="et et--azul">Novo cliente</u></em></li>
                <li><i style="--h:140"></i><span><b>Fazenda Boa Vista</b><small>Falar com atendente</small></span><em class="is-nova">22:30<u>1</u></em></li>
                <li><i style="--h:40"></i><span><b>Pedro Henrique</b><small>✓✓ Obrigado! Até amanhã</small></span><em>21:12</em></li>
              </ul>` },
      { classe: 'conversa', legenda: ['02', 'Atendimento automático', 'responde em segundos, 24 h'], vel: -10, html: `
              ${waConversa()}` },
      { classe: 'avisos', legenda: ['03', 'Lembrete na tela', 'confirma sem ninguém ligar'], vel: -3, html: `
              <p class="pc-avisos__hora"><b>9:00</b><small>segunda-feira, 15 de dezembro</small></p>
              <div class="pc-avisos__pilha">
                <p class="pc-avisos__item"><i></i><span><b>Sua Empresa <small>agora</small></b>Lembrete: sua entrega é hoje, entre 9h e 10h. Responda 1 para confirmar.</span></p>
                <p class="pc-avisos__item pc-avisos__item--atras"><i></i><span><b>Sua Empresa <small>sáb.</small></b>Pedido recebido! Número 2481.</span></p>
              </div>` }
    ]
  },
  'trafego-pago': {
    pecas: [
      { classe: 'feed', legenda: ['01', 'Feed do Instagram', 'raio de 30 km'], vel: 6, html: `
              <p class="pc-feed__autor"><i></i><span><b>Sua Empresa</b><small>Patrocinado</small></span><em>···</em></p>
              <div class="pc-feed__arte"><small>Goioerê e região</small><p>Orçamento em 1&nbsp;minuto pelo WhatsApp.</p></div>
              <p class="pc-feed__cta"><span>wa.me/suaempresa</span><b>Enviar mensagem</b></p>
              <p class="pc-feed__legenda"><b>Sua Empresa</b> Atendimento hoje. Chama e já sai com o preço.</p>` },
      { classe: 'story', legenda: ['02', 'Stories', 'público de 25 a 54 anos'], vel: -10, html: `
              <p class="pc-story__barra"><i></i><i></i><i></i></p>
              <p class="pc-story__autor"><i></i><b>Sua Empresa</b><small>Patrocinado</small></p>
              <p class="pc-story__selo">Só esta semana</p>
              <p class="pc-story__frase">Agenda aberta para sábado.</p>
              <p class="pc-story__cta"><span>↑</span>Enviar mensagem</p>` },
      { classe: 'google', legenda: ['03', 'Pesquisa no Google', 'quem já está procurando'], vel: -3, html: `
              <p class="pc-google__busca"><span>orçamento perto de mim</span><i></i></p>
              <div class="pc-google__res">
                <p class="pc-google__tag"><b>Patrocinado</b> suaempresa.com.br</p>
                <p class="pc-google__tit">Orçamento em 1 minuto · Atendimento em Goioerê</p>
                <p class="pc-google__txt">Peça pelo WhatsApp e receba o preço na hora. Aberto hoje até as 18h.</p>
                <p class="pc-google__links"><span>Ligar</span><span>Como chegar</span><span>WhatsApp</span></p>
              </div>` }
    ]
  }
};

/* os módulos telas-*.mjs trazem o celular do cartaz e as peças da colagem
   de cada serviço (o texto de apoio, "demo.lede", vem do conteúdo) */
for (const [id, a] of Object.entries({ ...AUTOMACAO, ...MARKETING, ...SOFTWARE })) {
  TELA_SERVICO[id] = a.tela;
  COLAGEM[id] = a.colagem;
}

function demoColagem(s) {
  const c = { ...COLAGEM[modelo(s)], lede: s.demo.lede || '' };
  return `
    <section class="demo demo--colagem f-night" id="demonstracao" aria-labelledby="demo-titulo">
      <div class="wrap">
        <div class="colagem__topo">
          <h2 class="t-xl" id="demo-titulo" data-lines>${linhas(['Veja', 'funcionando.'])}</h2>
          <p class="colagem__lede" data-rise>${esc(c.lede)}</p>
        </div>
        <div class="colagem" data-colagem data-rise>
          ${c.pecas.map((p, i) => `<figure class="peca peca--${'abc'[i]}" data-vel="${p.vel}" style="--k:${i}">
            <div class="peca__tela pc-${p.classe}" aria-hidden="true">${p.html || TELA_SERVICO[modelo(s)]()}
            </div>
            <figcaption class="peca__legenda"><b>${p.legenda[0]}</b>${esc(p.legenda[1])}<small>${esc(p.legenda[2])}</small></figcaption>
          </figure>`).join('\n          ')}
        </div>
      </div>
    </section>`;
}

function demonstracao(s) {
  if (s.demo.tipo === 'cena-3d') return demoCena3d();
  if (COLAGEM[modelo(s)]) return demoColagem(s);
  return demoPendente(s);
}

/* ---------------------------------------------------------------------
   PÁGINA: SERVIÇO
   --------------------------------------------------------------------- */
function paginaServico(s) {
  const c = cat(s.categoria);
  const lista = daCategoria(c.id);
  const i = lista.indexOf(s);
  const ant = lista[(i - 1 + lista.length) % lista.length];
  const prox = lista[(i + 1) % lista.length];
  const mig = migalhas([{ nome: 'Início', url: '/' }, { nome: 'Serviços', url: '/servicos/' }, { nome: c.nome, url: urlCategoria(c) }, { nome: s.nome, url: urlServico(s) }]);
  const t = precoTexto(s.preco);
  const e3d = s.demo.tipo === 'cena-3d';

  const jsonld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': SITE + urlServico(s) + '#pagina',
        url: SITE + urlServico(s),
        name: s.seo.title,
        description: s.seo.description,
        inLanguage: 'pt-BR',
        breadcrumb: mig.ld,
        mainEntity: { '@id': SITE + urlServico(s) + '#servico' }
      },
      servicoLD(s),
      {
        '@type': 'FAQPage',
        mainEntity: s.perguntas.map((q) => ({ '@type': 'Question', name: q.p, acceptedAnswer: { '@type': 'Answer', text: q.r.replace(/\s*TODO: confirmar[^.]*\.?/g, '') } }))
      },
      ORG_LD
    ]
  };

  const selos = s.selos.map((x) => `<span class="selo selo--${x}">${x === 'prioridade' ? 'Mais pedido' : 'Novo'}</span>`).join('');
  const todo = (txt) => esc(txt).replace(/TODO: confirmar[^.]*\.?/g, (m) => `<span class="todo">${m}</span>`);

  const cartazNovo = temCartaz(s);
  const heroPadrao = `
    <section class="sv-hero f-night${e3d ? ' sv-hero--3d' : ''}" aria-labelledby="sv-titulo">
      ${e3d ? `<div class="sv-hero__fallback" aria-hidden="true">${capaDesenho(s)}</div>
      <canvas class="sv-hero__canvas" data-cena="hero" aria-hidden="true"></canvas>` : ''}
      <div class="wrap sv-hero__grade">
        ${mig.html}
        <div class="sv-hero__texto">
          ${selos ? `<p class="sv-hero__selos" data-rise>${selos}</p>` : ''}
          <h1 class="t-mega sv-hero__titulo${s.nome.length > 18 ? ' t-mega--longo' : ''}" id="sv-titulo" style="view-transition-name: sv-${s.id}">${esc(s.nome)}</h1>
          <p class="sv-hero__promessa" data-rise>${esc(s.promessa)}</p>
          <div class="sv-hero__preco" data-rise>
            ${precoHTML(s.preco, { classe: 'preco--claro' })}
          </div>
          <p class="sv-hero__acoes" data-rise>
            ${btWhats({ classe: 'btn', href: wa(msgServico(s)), rotulo: 'Pedir orçamento', origem: 'servico-abertura', balao: `Oi! Quero um orçamento de ${s.nome}.` })}
            ${btTraco({ href: '#demonstracao', rotulo: 'Ver a demonstração', icone: SETA_BAIXO_BT })}
          </p>
        </div>
        ${e3d ? '' : `<div class="sv-hero__midia" data-mask>${capa(s, { sizes: '(max-width: 767px) 92vw, 40vw' })}</div>`}
      </div>
    </section>
`;
  const corpo = (cartazNovo ? '\n' + heroCartazServico(s, c) + '\n' : heroPadrao) + `
    <section class="sv-quem f-paper" aria-labelledby="quem-titulo">
      <div class="wrap sv-quem__grade">
        <h2 class="t-lg sv-quem__titulo" id="quem-titulo" data-rise>Para quem é</h2>
        <p class="sv-quem__texto sv-quem__texto--a" data-rise>${esc(s.paraQuem)}</p>
        <h2 class="t-lg sv-quem__titulo sv-quem__titulo--b" data-rise>O que resolve</h2>
        <p class="sv-quem__texto sv-quem__texto--b" data-rise>${esc(s.problema)}</p>
      </div>
    </section>

    <section class="sv-inclui f-paper2" aria-labelledby="inclui-titulo">
      <div class="wrap sv-inclui__grade">
        <h2 class="t-xl sv-inclui__titulo" id="inclui-titulo" data-lines>${linhas(['O que', 'está incluso.'])}</h2>
        <ol class="inclui">
          ${s.inclui.map((x, k) => `<li data-rise><span class="inclui__num" aria-hidden="true">${dois(k + 1)}</span>${esc(x)}</li>`).join('\n          ')}
        </ol>
        ${s.formatos ? `<div class="formatos" data-rise>
          <h3 class="formatos__titulo">Formatos</h3>
          <dl>${s.formatos.map((f) => `<div><dt>${esc(f.nome)}<small>${esc(f.texto)}</small></dt><dd>${brl(f.preco)}</dd></div>`).join('')}</dl>
        </div>` : ''}
      </div>
    </section>
${blocoEtapas(s.etapas, { titulo: ['Como funciona.'], id: 'como-funciona', lede: 'Quatro etapas, cada uma com entrega e aprovação. Sem caixa-preta.' })}
${demonstracao(s)}

    <section class="sv-preco f-blue" id="investimento" aria-labelledby="preco-titulo">
      <div class="wrap sv-preco__grade">
        <h2 class="t-lg sv-preco__titulo" id="preco-titulo" data-rise>Investimento</h2>
        <div class="sv-preco__valor" data-rise>
          <p class="preco preco--gigante"><span class="preco__de">a partir de</span> <span class="preco__valor">${t.valor}</span>${t.per ? `<span class="preco__per">${t.per}</span>` : ''}</p>
          ${t.apoio.length ? `<p class="preco__apoio">${t.apoio.map(esc).join('<br>')}</p>` : ''}
        </div>
        <p class="sv-preco__nota" data-rise>O valor final depende do escopo. Você recebe a proposta fechada, dividida por etapa, antes de qualquer pagamento.</p>
        <p class="sv-preco__acao" data-rise><a class="btn btn--claro" href="${wa(msgServico(s))}" target="_blank" rel="noopener" data-wa data-origem="servico-preco">Pedir orçamento deste serviço</a></p>
      </div>
    </section>

    <section class="sv-combina f-paper" aria-labelledby="combina-titulo">
      <div class="wrap">
        <h2 class="t-xl" id="combina-titulo" data-lines>${linhas(['Combina com.'])}</h2>
        <ul class="linhas linhas--combina">
          ${s.combinaCom.map((id, k) => linhaServico(svc(id), k, { comVisor: false, numero: false }).replace('<li class="linha', `<li data-rise class="linha`)).join('\n          ')}
        </ul>
      </div>
    </section>

    <section class="sv-faq f-paper" id="perguntas" aria-labelledby="faq-titulo">
      <div class="wrap sv-faq__grade">
        <h2 class="t-xl sv-faq__titulo" id="faq-titulo" data-lines>${linhas(['Perguntas', 'rápidas.'])}</h2>
        <div class="faqs">
          ${s.perguntas.map((q) => `<details class="faq" data-rise>
            <summary><span>${esc(q.p)}</span><i aria-hidden="true"></i></summary>
            <p>${todo(q.r)}</p>
          </details>`).join('\n          ')}
        </div>
      </div>
    </section>
${especialDe(s)
    ? ctaEspecial(s, { msg: msgServico(s), origem: 'servico-final' })
    : temCartaz(s)
    ? ctaServico({ titulo: ['Vamos fazer', 'o seu?'], texto: 'A mensagem já vai pronta. Você conta o contexto e recebe a proposta.', msg: msgServico(s), origem: 'servico-final' })
    : ctaFinal({ titulo: ['Vamos fazer', 'o seu?'], texto: `A mensagem já vai pronta, citando ${s.nome}. Você conta o contexto e recebe a proposta por etapa.`, msg: msgServico(s), origem: 'servico-final', tipo: tipoFinal(s.categoria, s.id) })}

    <nav class="vizinhos f-night" aria-label="Outros serviços de ${esc(c.nome)}">
      <div class="wrap vizinhos__grade">
        <a class="vizinho vizinho--ant" href="${urlServico(ant)}" rel="prev"><small>Anterior</small><span>${esc(ant.nome)}</span></a>
        <a class="vizinho vizinho--cat vizinho--voltar" href="${urlCategoria(c)}" aria-label="Voltar para ${esc(c.nome)}"><small>← Voltar</small><span style="font-size: clamp(16px, 1.3vw, 20px)">${esc(c.nome)}</span></a>
        <a class="vizinho vizinho--prox" href="${urlServico(prox)}" rel="next"><small>Próximo</small><span>${esc(prox.nome)}</span></a>
      </div>
    </nav>`;

  return pagina({
    headOpts: { title: s.seo.title, description: s.seo.description, canonical: urlServico(s), jsonld, three: e3d, css: [...(cartazNovo ? ['indice.css'] : []), ...cssEspecial(s)] },
    corpo,
    classe: `pg pg--servico pg--${s.categoria} pg--${s.id}`,
    modulo: e3d ? 'cena-3d.js' : null
  });
}

/* ---------------------------------------------------------------------
   ESCREVER
   --------------------------------------------------------------------- */
function escrever(rel, html) {
  const alvo = path.join(SAIDA, 'servicos', rel, 'index.html');
  fs.mkdirSync(path.dirname(alvo), { recursive: true });
  fs.writeFileSync(alvo, html);
  return rel || '.';
}

const feitos = [];
feitos.push(escrever('', paginaIndice()));
D.categorias.forEach((c) => {
  feitos.push(escrever(c.id, paginaCategoria(c)));
  daCategoria(c.id).forEach((s) => feitos.push(escrever(path.join(s.categoria, s.id), paginaServico(s))));
});

console.log(`${feitos.length} páginas geradas em /servicos/`);

/* ---------------------------------------------------------------------
   SERVIÇO INATIVO: o mesmo endereço mostra "Este serviço não está mais
   disponível" (fora do Google, sem canonical, com caminho de volta).
   Textos em conteudo/paginas/nao-disponivel.json; {nome} = nome do serviço.
   --------------------------------------------------------------------- */
function paginaNaoDisponivel(s) {
  const T = D.naoDisponivel;
  const troca = (x) => String(x || '').replaceAll('{nome}', s.nome);
  const corpo = `    <section class="erro f-night" aria-labelledby="erro-titulo">
      <style>
        .erro { min-height: 100svh; display: grid; align-content: center; padding-block: 140px 96px; }
        .erro__codigo { margin: 0 0 12px; font-family: var(--mono, 'JetBrains Mono', monospace); color: var(--accent); letter-spacing: .12em; }
        .erro h1 { margin: 0; max-width: 16ch; font-family: var(--display, 'Space Grotesk', sans-serif); font-size: clamp(44px, 7vw, 104px); line-height: .98; letter-spacing: -0.035em; }
        .erro__lede { max-width: 46ch; margin: 24px 0 0; color: var(--soft); font-size: clamp(17px, 1.4vw, 20px); }
        .erro__acoes { display: flex; flex-wrap: wrap; gap: 16px; margin-top: 40px; }
      </style>
      <div class="wrap">
        <p class="erro__codigo">${esc(s.nome)}</p>
        <h1 id="erro-titulo">${esc(troca(T.titulo))}</h1>
        <p class="erro__lede">${esc(troca(T.texto))}</p>
        <div class="erro__acoes">
          <a class="btn btn--claro" href="/servicos/">${esc(troca(T.botaoServicos))}</a>
          ${btWhats({ classe: 'btn', href: wa(troca(T.whatsapp.mensagem)), rotulo: troca(T.whatsapp.rotulo), origem: 'servico-inativo' })}
        </div>
      </div>
    </section>`;
  return pagina({
    headOpts: { title: troca(T.seo.title), description: troca(T.texto), canonical: urlServico(s), jsonld: { '@context': 'https://schema.org', '@graph': [ORG_LD] }, semCarregamento: true },
    corpo,
    classe: 'pg pg--404 pg--indisponivel'
  })
    .replace('<meta name="robots" content="index, follow">', '<meta name="robots" content="noindex, follow">')
    .replace(/\n  <link rel="canonical"[^>]*>/, '')
    .replace(/\n  <meta property="og:url"[^>]*>/, '');
}
D.inativos.forEach((s) => {
  escrever(path.join(s.categoria, s.id), paginaNaoDisponivel(s));
  console.log(`inativo: /servicos/${s.categoria}/${s.id}/ mostra "não disponível"`);
});

/* os dados do configurador (/comecar-projeto/), só com o que está ativo */
fs.writeFileSync(path.join(SAIDA, 'servicos', 'dados-servicos.js'), dadosServicosJS(D));
console.log('servicos/dados-servicos.js gerado');

/* ---------------------------------------------------------------------
   404 (na raiz: /404.html). Usa o mesmo cabeçalho, rodapé e estilos das
   páginas de serviço; não entra no Google (noindex) nem tem canonical.
   --------------------------------------------------------------------- */
function pagina404() {
  const corpo = `    <section class="erro f-night" aria-labelledby="erro-titulo">
      <style>
        .erro { min-height: 100svh; display: grid; align-content: center; padding-block: 140px 96px; }
        .erro__codigo { margin: 0 0 12px; font-family: var(--mono, 'JetBrains Mono', monospace); color: var(--accent); letter-spacing: .12em; }
        .erro h1 { margin: 0; max-width: 16ch; font-family: var(--display, 'Space Grotesk', sans-serif); font-size: clamp(44px, 7vw, 104px); line-height: .98; letter-spacing: -0.035em; }
        .erro__lede { max-width: 46ch; margin: 24px 0 0; color: var(--soft); font-size: clamp(17px, 1.4vw, 20px); }
        .erro__links { display: flex; flex-wrap: wrap; gap: 10px 28px; margin: 32px 0 0; padding: 0; list-style: none; font-size: 18px; }
        .erro__links a { color: var(--ink); text-underline-offset: 5px; }
        .erro__acoes { display: flex; flex-wrap: wrap; gap: 16px; margin-top: 40px; }
      </style>
      <div class="wrap">
        <p class="erro__codigo">Erro 404</p>
        <h1 id="erro-titulo">Essa página não existe por aqui.</h1>
        <p class="erro__lede">O link pode estar errado ou a página mudou de endereço. Daqui você chega no que procura:</p>
        <ul class="erro__links">
          <li><a href="/">Início</a></li>
          <li><a href="/servicos/">Serviços</a></li>
          <li><a href="/projetos/">Projetos</a></li>
          <li><a href="/quem-somos/">Quem somos</a></li>
        </ul>
        <div class="erro__acoes">
          <a class="btn btn--claro" href="/comecar-projeto/?origem=404">Começar projeto</a>
          ${btWhats({ classe: 'btn', href: wa('Olá! Cheguei numa página que não existe no site da Amarus Freire e quero conversar.'), rotulo: 'Falar no WhatsApp', origem: '404' })}
        </div>
      </div>
    </section>`;
  return pagina({
    headOpts: { title: 'Página não encontrada | Amarus Freire', description: 'Essa página não existe. Veja os serviços, os projetos ou fale com a Amarus Freire no WhatsApp.', canonical: '/404.html', jsonld: { '@context': 'https://schema.org', '@graph': [ORG_LD] }, semCarregamento: true },
    corpo,
    classe: 'pg pg--404'
  })
    .replace('<meta name="robots" content="index, follow">', '<meta name="robots" content="noindex, follow">')
    .replace(/\n  <link rel="canonical"[^>]*>/, '')
    .replace(/ aria-current="page"/g, ''); // no 404 nenhuma página do menu é "a atual"
}
fs.writeFileSync(path.join(SAIDA, '404.html'), pagina404());
console.log('404.html gerado');

/* ---------------------------------------------------------------------
   SITEMAP (o do site inteiro, na raiz). As páginas fora de /servicos/
   ficam nesta lista: página nova no site, acrescente aqui.
   --------------------------------------------------------------------- */
const FORA = [
  ['/', '1.0'],
  ['/servicos/', '0.9'],
  ['/projetos/', '0.8'],
  ['/quem-somos/', '0.8'],
  ['/comecar-projeto/', '0.7']
];
const urls = [...FORA];
D.categorias.forEach((c) => {
  urls.push([urlCategoria(c), '0.7']);
  daCategoria(c.id).forEach((s) => urls.push([urlServico(s), '0.6']));
});
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(([u, p]) => `  <url>
    <loc>${SITE}${u}</loc>
    <changefreq>monthly</changefreq>
    <priority>${p}</priority>
  </url>`).join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(SAIDA, 'sitemap.xml'), sitemap);
console.log(`sitemap.xml com ${urls.length} endereços`);

D.avisos.forEach((a) => console.log(`aviso: ${a}`));
if (D.pendencias.length) console.log(`${D.pendencias.length} texto(s) público(s) ainda com "TODO" (ver: node ferramentas/build/construir.mjs --pendencias)`);
