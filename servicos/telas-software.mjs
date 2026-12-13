/* =====================================================================
   TELAS DOS SERVIÇOS DE SOFTWARE (menos os dois 3D, que terão página própria)
   ===================================================================== */
import { painel, codigo, formulario } from './telas-automacao.mjs';
import { resultados, documento } from './telas-marketing.mjs';

const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* ---------- site no celular (barra do navegador + página) ---------- */
export function siteMovel({ rotulo, url, marca, h = 215, selo, titulo, texto, botao, cards = [], prova }) {
  return `<div class="mk sw-site" aria-label="${esc(rotulo)}">
                <p class="sw-site__url"><i></i>${esc(url)}</p>
                <p class="sw-site__nav"><b><i style="--h:${h}"></i>${esc(marca)}</b><span></span></p>
                <div class="sw-site__hero" style="--h:${h}">
                  ${selo ? `<small>${esc(selo)}</small>` : ''}
                  <p>${esc(titulo)}</p>
                  <span>${esc(texto)}</span>
                  <b class="sw-site__btn">${esc(botao)}</b>
                  ${prova ? `<em class="sw-site__prova"><i></i><i></i><i></i>${esc(prova)}</em>` : ''}
                </div>
                ${cards.length ? `<ul class="sw-site__cards">${cards.map(([t, s, hh]) => `<li><i style="--h:${hh ?? h}"></i><b>${esc(t)}</b><small>${esc(s)}</small></li>`).join('')}</ul>` : ''}
              </div>`;
}

/* ---------- janela de navegador no computador ---------- */
export function navegador({ url, marca, h = 215, titulo, texto, botao, menu = ['Início', 'Serviços', 'Sobre', 'Contato'] }) {
  return `<div class="mk sw-nav">
                <p class="sw-nav__barra"><i></i><span>${esc(url)}</span></p>
                <p class="sw-nav__menu"><b><i style="--h:${h}"></i>${esc(marca)}</b>${menu.map((m) => `<span>${esc(m)}</span>`).join('')}<em style="--h:${h}">${esc(botao)}</em></p>
                <div class="sw-nav__hero" style="--h:${h}"><div><p>${esc(titulo)}</p><span>${esc(texto)}</span><b>${esc(botao)}</b></div><i class="sw-nav__foto"></i></div>
              </div>`;
}

/* ---------- produto de loja ---------- */
export function produto({ nome, preco, parcela, h = 20, frete }) {
  return `<div class="mk sw-prod">
                <p class="sw-site__url"><i></i>sualoja.com.br</p>
                <div class="sw-prod__foto" style="--h:${h}"><i></i><span>1/4</span></div>
                <div class="sw-prod__info">
                  <p class="sw-prod__nome">${esc(nome)}</p>
                  <p class="sw-prod__aval"><span class="mk-estrelas" style="--n:4.8"></span><small>(128)</small></p>
                  <p class="sw-prod__preco"><b>${esc(preco)}</b><small>${esc(parcela)}</small></p>
                  <p class="sw-prod__cores"><i style="--h:${h}" class="is-on"></i><i style="--h:220"></i><i style="--h:0;--l:15%"></i></p>
                  <p class="sw-prod__frete">${esc(frete)}</p>
                  <b class="sw-prod__btn">Comprar agora</b>
                  <span class="sw-prod__pix">Pix com 5% de desconto</span>
                </div>
              </div>`;
}

/* ---------- pedido confirmado / checkout ---------- */
export function checkout() {
  return `<div class="mk sw-chk">
                <p class="sw-chk__ok"><i>✓</i><b>Pagamento aprovado</b><small>Pedido 3107 · Pix</small></p>
                <ul class="sw-chk__itens"><li><i style="--h:20"></i><span><b>Tênis Corrida Leve</b><small>Tam. 40 · Laranja</small></span><em>R$ 279,90</em></li><li><i style="--h:220"></i><span><b>Meia esportiva (3 pares)</b><small>Única</small></span><em>R$ 39,90</em></li></ul>
                <p class="sw-chk__linha"><span>Frete · Goioerê</span><b>Grátis</b></p>
                <p class="sw-chk__linha"><span>Desconto Pix</span><b>− R$ 15,99</b></p>
                <p class="sw-chk__total"><span>Total</span><b>R$ 303,81</b></p>
                <p class="sw-chk__passos"><span class="is-on">Pago</span><span>Separando</span><span>Enviado</span><span>Entregue</span></p>
              </div>`;
}

/* ---------- área do aluno / plataforma ---------- */
export function plataforma() {
  return `<div class="mk sw-plat">
                <p class="sw-plat__topo"><b>Olá, Marina</b><small>Continue de onde parou</small></p>
                <div class="sw-plat__video"><i></i><span>Aula 7 · Precificação na prática</span><em style="--p:0.42"></em></div>
                <p class="sw-plat__prog"><span>Seu progresso</span><b>58%</b><i style="--p:0.58"></i></p>
                <ul class="sw-plat__aulas">
                  <li class="is-ok"><i>✓</i>Aula 5 · Custos fixos<small>12 min</small></li>
                  <li class="is-ok"><i>✓</i>Aula 6 · Margem de lucro<small>9 min</small></li>
                  <li class="is-on"><i>▶</i>Aula 7 · Precificação na prática<small>14 min</small></li>
                  <li><i>8</i>Aula 8 · Planilha final<small>11 min</small></li>
                </ul>
              </div>`;
}

export const SOFTWARE = {
  sistemas: {
    titulo: ['Sistemas', 'Web'],
    hora: '09:12',
    canto: ['Feito para a sua rotina', 'No celular e no computador', 'Evolui todo mês', 'Goioerê e região'],
    tela: () => painel({ rotulo: 'Exemplo de sistema de ordens de serviço no celular', titulo: 'Ordens de serviço', sub: 'atualizado agora', abas: ['Hoje', 'Abertas', 'Atrasadas', 'Concluídas'], itens: [
      { t: 'OS 1042 · Hilux 2019', s: 'Revisão 60 mil · Box 2', tag: 'Em andamento', cor: 'azul', v: 'R$ 1.380', ini: 'H', h: 220, novo: true },
      { t: 'OS 1041 · Onix 2021', s: 'Troca de pastilhas', tag: 'Aguardando peça', cor: 'amarelo', v: 'R$ 420', ini: 'O', h: 40 },
      { t: 'OS 1040 · Strada 2022', s: 'Alinhamento e balanceamento', tag: 'Pronto', cor: 'verde', v: 'R$ 180', ini: 'S', h: 150 },
      { t: 'OS 1039 · Gol 2014', s: 'Embreagem', tag: 'Pronto', cor: 'verde', v: 'R$ 960', ini: 'G', h: 150 },
      { t: 'OS 1038 · Ranger 2020', s: 'Diagnóstico eletrônico', tag: 'Entregue', cor: 'cinza', v: 'R$ 250', ini: 'R', h: 220 }
    ], rodape: 'Cliente avisado no WhatsApp quando fica pronto' }),
    colagem: {
      lede: 'A rotina da empresa num sistema só seu. Do balcão ao financeiro, no celular e no computador.',
      pecas: [
        { classe: 'form', legenda: ['01', 'Abrir uma OS', 'em 30 segundos no balcão'], vel: 6, html: formulario({ titulo: 'Nova ordem de serviço', campos: [['Cliente', 'Carlos Mendes'], ['Veículo', 'Hilux 2019 · BCD-4F21'], ['Serviço', 'Revisão 60 mil km'], ['Previsão', 'Hoje, 17h']], botao: 'Abrir OS', ok: 'OS 1042 aberta. Cliente avisado.' }) },
        { classe: 'tela', legenda: ['02', 'Tudo na palma da mão', 'cada OS com status'], vel: -10, html: '' },
        { classe: 'res', legenda: ['03', 'O mês fechado sozinho', 'sem montar planilha'], vel: -3, html: resultados({ titulo: 'Faturamento da oficina', periodo: 'dezembro', kpis: [['Faturado', 'R$ 86,4 mil', '+18%'], ['OS concluídas', '142', ''], ['Ticket médio', 'R$ 608', '+6%']], barras: [14, 18, 16, 21, 17], rotulos: ['S1', 'S2', 'S3', 'S4', 'S5'] }) }
      ]
    }
  },

  sites: {
    titulo: ['Sites', 'Profissionais'],
    hora: '14:05',
    canto: ['Rápido no celular', 'Aparece no Google', 'Leva para o WhatsApp', 'Goioerê e região'],
    tela: () => siteMovel({ rotulo: 'Exemplo de site profissional aberto no celular', url: 'clinicasorriso.com.br', marca: 'Clínica Sorriso', h: 190, selo: 'Goioerê · desde 2009', titulo: 'O sorriso que você adia, resolvido em 3 consultas.', texto: 'Implantes, clareamento e ortodontia com horário marcado pelo WhatsApp.', botao: 'Agendar avaliação', prova: '4,9 no Google · 312 avaliações', cards: [['Implantes', 'a partir de 12x'], ['Clareamento', 'em 1 sessão'], ['Aparelho', 'avaliação grátis']] }),
    colagem: {
      lede: 'Um site que explica, prova e leva para o WhatsApp. Rápido no celular e encontrado no Google.',
      pecas: [
        { classe: 'nav', legenda: ['01', 'No computador', 'a primeira impressão'], vel: 6, html: navegador({ url: 'clinicasorriso.com.br', marca: 'Clínica Sorriso', h: 190, titulo: 'O sorriso que você adia, resolvido em 3 consultas.', texto: 'Implantes, clareamento e ortodontia em Goioerê.', botao: 'Agendar avaliação' }) },
        { classe: 'tela', legenda: ['02', 'No celular', 'onde o cliente está'], vel: -10, html: '' },
        { classe: 'res', legenda: ['03', 'Velocidade e visitas', 'medido todo mês'], vel: -3, html: resultados({ titulo: 'Desempenho do site', periodo: 'últimos 30 dias', kpis: [['Velocidade', '98', 'de 100'], ['Visitas', '3.940', '+51%'], ['Cliques no WhatsApp', '286', '+44%']], barras: [6, 8, 7, 10, 12, 11, 14], rotulos: ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'] }) }
      ]
    }
  },

  'landing-pages': {
    titulo: ['Landing', 'Pages'],
    hora: '19:48',
    canto: ['Uma página, um objetivo', 'Pronta para anúncio', 'Testada em A/B', 'Goioerê e região'],
    tela: () => siteMovel({ rotulo: 'Exemplo de landing page aberta no celular', url: 'oferta.academiaforte.com.br', marca: 'Academia Forte', h: 15, selo: 'Só 40 vagas em janeiro', titulo: 'Primeiro mês por R$ 49.', texto: 'Musculação, funcional e avaliação física. Sem taxa de matrícula.', botao: 'Garantir minha vaga', prova: '1.200 alunos treinando hoje', cards: [['Musculação', 'horário livre'], ['Funcional', '3x por semana'], ['Avaliação', 'grátis']] }),
    colagem: {
      lede: 'Uma página com um único trabalho: transformar a visita do anúncio em conversa.',
      pecas: [
        { classe: 'form', legenda: ['01', 'Formulário curto', 'só o que precisa'], vel: 6, html: formulario({ titulo: 'Garanta sua vaga', campos: [['Nome', 'Lucas Andrade'], ['WhatsApp', '(44) 9 9123-4567'], ['Horário preferido', 'Noite']], botao: 'Garantir minha vaga', ok: 'Vaga reservada! Te chamamos já.' }) },
        { classe: 'tela', legenda: ['02', 'A página do anúncio', 'direto ao ponto'], vel: -10, html: '' },
        { classe: 'res', legenda: ['03', 'Visita que vira conversa', 'teste A/B da chamada'], vel: -3, html: resultados({ titulo: 'Conversão da página', periodo: 'campanha de janeiro', kpis: [['Visitas', '2.184', ''], ['Conversas', '263', ''], ['Conversão', '12%', 'versão B']], barras: [7, 12], rotulos: ['Versão A', 'Versão B'] }) }
      ]
    }
  },

  dashboards: {
    titulo: ['Dashboards', 'Gerenciais'],
    hora: '07:30',
    canto: ['Vendas, caixa e estoque', 'Atualiza sozinho', 'No celular do dono', 'Goioerê e região'],
    tela: () => resultados({ titulo: 'Como está a empresa', periodo: 'hoje, 7:30', kpis: [['Vendas ontem', 'R$ 12,4 mil', '+8%'], ['Caixa', 'R$ 48,9 mil', ''], ['A receber', 'R$ 21,3 mil', '7 dias']], barras: [8, 10, 9, 12, 11, 14, 13], rotulos: ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'] }),
    colagem: {
      lede: 'Vendas, caixa e estoque numa tela só, atualizada sozinha. Sem ninguém montar planilha.',
      pecas: [
        { classe: 'res', legenda: ['01', 'Vendas por vendedor', 'quem está batendo a meta'], vel: 6, html: resultados({ titulo: 'Vendas por vendedor', periodo: 'dezembro · meta R$ 40 mil', kpis: [['Ana', 'R$ 46,2 mil', '115%'], ['Bruno', 'R$ 38,7 mil', '97%'], ['Carla', 'R$ 29,1 mil', '73%']], barras: [46, 39, 29, 22], rotulos: ['Ana', 'Bruno', 'Carla', 'Diego'] }) },
        { classe: 'tela', legenda: ['02', 'No celular do dono', 'às 7h30 da manhã'], vel: -10, html: '' },
        { classe: 'app-larga', legenda: ['03', 'Estoque em alerta', 'antes de faltar'], vel: -3, html: painel({ rotulo: 'Estoque', titulo: 'Estoque', sub: '3 itens abaixo do mínimo', abas: ['Alertas', 'Todos', 'Mais vendidos'], itens: [
          { t: 'Cimento CP II 50 kg', s: 'mínimo 80 · giro alto', tag: '12 un', cor: 'amarelo', v: 'Repor', ini: 'C', h: 40, novo: true },
          { t: 'Areia média m³', s: 'mínimo 20', tag: '6 m³', cor: 'amarelo', v: 'Repor', ini: 'A', h: 40 },
          { t: 'Tijolo 8 furos', s: 'mínimo 3 mil', tag: '9,2 mil', cor: 'verde', v: 'OK', ini: 'T', h: 150 }
        ] }) }
      ]
    }
  },

  plataformas: {
    titulo: ['Plataformas', 'Web'],
    hora: '20:30',
    canto: ['Do rascunho ao ar', 'Login e pagamento', 'Escala com você', 'Goioerê e região'],
    tela: () => plataforma(),
    colagem: {
      lede: 'A sua ideia vira produto digital no ar: login, pagamento, área do cliente e painel de controle.',
      pecas: [
        { classe: 'doc', legenda: ['01', 'Do rascunho', 'o escopo da primeira versão'], vel: 6, html: documento({ titulo: 'Plataforma de cursos · v1', sub: 'entrega em 8 semanas', blocos: [['Aluno', ['Login com e-mail ou Google', 'Aulas em vídeo com progresso', 'Certificado em PDF']], ['Pagamento', ['Pix, cartão e assinatura']], ['Painel do dono', ['Alunos, vendas e aulas mais vistas']]] }) },
        { classe: 'tela', legenda: ['02', 'Ao produto no ar', 'área do aluno no celular'], vel: -10, html: '' },
        { classe: 'cod', legenda: ['03', 'Feito para crescer', 'código e API documentados'], vel: -3, html: codigo({ metodo: 'GET', titulo: '/api/alunos/me', status: '200 OK', linhas: ['{', '  "nome": "Marina Costa",', '  "plano": "anual",', '  "progresso": 0.58,', '  "aula_atual": 7,', '  "certificado": false', '}'] }) }
      ]
    }
  },

  ecommerce: {
    titulo: ['Loja', 'Virtual'],
    hora: '22:17',
    canto: ['Pix, cartão e boleto', 'Frete calculado', 'Aberta 24 horas', 'Goioerê e região'],
    tela: () => produto({ nome: 'Tênis Corrida Leve', preco: 'R$ 279,90', parcela: 'ou 6x de R$ 46,65 sem juros', h: 20, frete: 'Frete grátis para Goioerê · chega amanhã' }),
    colagem: {
      lede: 'A loja aberta 24 horas: o cliente escolhe, paga no Pix e acompanha a entrega sozinho.',
      pecas: [
        { classe: 'chk', legenda: ['01', 'Pagamento aprovado', 'Pix, cartão ou boleto'], vel: 6, html: checkout() },
        { classe: 'tela', legenda: ['02', 'A vitrine no celular', 'às 22h de um domingo'], vel: -10, html: '' },
        { classe: 'res', legenda: ['03', 'As vendas da loja', 'enquanto você dorme'], vel: -3, html: resultados({ titulo: 'Vendas da loja', periodo: 'dezembro', kpis: [['Faturamento', 'R$ 58,3 mil', '+64%'], ['Pedidos', '231', ''], ['Vendas à noite', '38%', 'das 20h às 6h']], barras: [6, 9, 8, 13, 15, 22], rotulos: ['Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'] }) }
      ]
    }
  }
};
