/* =====================================================================
   TELAS DOS SERVIÇOS DE MARKETING
   Mesma ideia das telas de automação: peças de interface em HTML,
   medidas em cqi, que servem no celular do hero e soltas na colagem.
   ===================================================================== */
import { painel } from './telas-automacao.mjs';

const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const IC = {
  coracao: '<path d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 8 3.6 4.5 7 4.5c2 0 3.6 1.1 5 3 1.4-1.9 3-3 5-3 3.4 0 5.6 3.5 4.3 6.8-1.8 4.6-9.3 9.2-9.3 9.2z"/>',
  balao: '<path d="M20.6 16.4A9 9 0 1 0 17 20l3.9 1-0.3-4.6z"/>',
  aviao: '<path d="M21.5 3 10 13.6M21.5 3l-6.8 18-4.7-7.4L2.5 9.6 21.5 3z"/>',
  salvar: '<path d="M19 21l-7-5.5L5 21V3.5h14V21z"/>',
  musica: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
  estrela: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
  pino: '<path d="M12 21s-7-6.3-7-11.5a7 7 0 0 1 14 0C19 14.7 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  rota: '<path d="M4 20 20 4M20 4h-7M20 4v7"/>',
  fone: '<path d="M5 3.5h3.5l1.8 4.6-2.3 1.5a11 11 0 0 0 6.4 6.4l1.5-2.3 4.6 1.8V19a1.5 1.5 0 0 1-1.6 1.5A17 17 0 0 1 3.5 5.1 1.5 1.5 0 0 1 5 3.5z"/>',
  globo: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/>',
  grade: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18M15 3v18M3 9h18M3 15h18"/>',
  play: '<path d="M7 4.5v15l12.5-7.5z"/>'
};
const ic = (n, cls = 'mk-i') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;

/* ---------- arte de fundo (cor + frase grande) ---------- */
const arte = ({ h = 220, frase, selo, tipo = '' }) =>
  `<div class="mk-arte${tipo ? ' mk-arte--' + tipo : ''}" style="--h:${h}">${selo ? `<small>${esc(selo)}</small>` : ''}${frase ? `<p>${esc(frase)}</p>` : ''}${tipo === '3d' ? '<i class="mk-arte__obj"></i><i class="mk-arte__chao"></i>' : ''}</div>`;

/* ---------- reels ---------- */
export function reel({ rotulo, autor = 'suaempresa', legenda, musica = 'Áudio original', h, frase, selo, tipo, curtidas = '12,4 mil', tempo = 0.62 }) {
  return `<div class="mk mk-reel" aria-label="${esc(rotulo)}">
                ${arte({ h, frase, selo, tipo })}
                <p class="mk-reel__topo"><b>Reels</b>${ic('play', 'mk-i mk-i--cam')}</p>
                <p class="mk-reel__lado"><span>${ic('coracao')}<small>${esc(curtidas)}</small></span><span>${ic('balao')}<small>214</small></span><span>${ic('aviao')}<small>1,1 mil</small></span><span>${ic('salvar')}</span></p>
                <div class="mk-reel__base">
                  <p class="mk-reel__autor"><i></i><b>${esc(autor)}</b><em>Seguir</em></p>
                  <p class="mk-reel__leg">${esc(legenda)}</p>
                  <p class="mk-reel__musica">${ic('musica')}${esc(musica)}</p>
                </div>
                <p class="mk-reel__tempo" style="--t:${tempo}"><i></i></p>
              </div>`;
}

/* ---------- perfil do Instagram ---------- */
export function perfil({ rotulo, usuario = 'suaempresa', nome = 'Sua Empresa', bio, nums = ['148', '6.240', '312'], tiles }) {
  return `<div class="mk mk-perfil" aria-label="${esc(rotulo)}">
                <p class="mk-perfil__usuario"><b>${esc(usuario)}</b>${ic('grade')}</p>
                <div class="mk-perfil__cab"><i class="mk-perfil__foto"></i><p><b>${nums[0]}</b><small>posts</small></p><p><b>${nums[1]}</b><small>seguidores</small></p><p><b>${nums[2]}</b><small>seguindo</small></p></div>
                <p class="mk-perfil__bio"><b>${esc(nome)}</b>${esc(bio)}</p>
                <p class="mk-perfil__btns"><span>Seguir</span><span>Mensagem</span><span>WhatsApp</span></p>
                <ul class="mk-perfil__destaques">${['Preços', 'Clientes', 'Bastidor', 'Onde fica'].map((d) => `<li><i></i>${d}</li>`).join('')}</ul>
                <ul class="mk-perfil__grade">${tiles.map(([h, t]) => `<li style="--h:${h}">${t ? `<span>${esc(t)}</span>` : ''}</li>`).join('')}</ul>
              </div>`;
}

/* ---------- post em carrossel ---------- */
export function carrossel({ rotulo, autor = 'suaempresa', slide, de = 6, h = 220, titulo, itens, legenda }) {
  return `<div class="mk mk-car" aria-label="${esc(rotulo)}">
                <p class="mk-car__autor"><i></i><b>${esc(autor)}</b><em aria-hidden="true">•••</em></p>
                <div class="mk-car__slide" style="--h:${h}"><span class="mk-car__n">${slide}/${de}</span><p>${esc(titulo)}</p>${itens ? `<ul>${itens.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}<b class="mk-car__seta">›</b></div>
                <p class="mk-car__barra">${ic('coracao')}${ic('balao')}${ic('aviao')}<span class="mk-car__pontos">${Array.from({ length: de }, (_, i) => `<i${i === slide - 1 ? ' class="is-on"' : ''}></i>`).join('')}</span>${ic('salvar')}</p>
                <p class="mk-car__leg"><b>${esc(autor)}</b> ${esc(legenda)}</p>
              </div>`;
}

/* ---------- calendário de posts ---------- */
export function calendario({ mes, posts }) {
  const dias = Array.from({ length: 35 }, (_, i) => i - 0);
  return `<div class="mk mk-cal">
                <p class="mk-cal__topo"><b>${esc(mes)}</b><small>${Object.keys(posts).length} posts agendados</small></p>
                <p class="mk-cal__sem">${['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((d) => `<span>${d}</span>`).join('')}</p>
                <ul class="mk-cal__dias">${dias.map((i) => { const d = i + 1; const p = posts[d]; return `<li${d > 31 ? ' class="is-fora"' : ''}><small>${d > 31 ? d - 31 : d}</small>${p && d <= 31 ? `<u class="mk-cal__post mk-cal__post--${p[0]}">${esc(p[1])}</u>` : ''}</li>`; }).join('')}</ul>
              </div>`;
}

/* ---------- prancha de marca ---------- */
export function marca({ nome = 'Bela Forma', cores = ['#0E2A47', '#F2B33D', '#F4EFE6', '#1B1B1B'] }) {
  return `<div class="mk mk-marca">
                <div class="mk-marca__logo"><i></i><b>${esc(nome)}</b><small>estúdio de pilates</small></div>
                <ul class="mk-marca__cores">${cores.map((c) => `<li style="--cor:${c}"><small>${c}</small></li>`).join('')}</ul>
                <div class="mk-marca__tipo"><p><b>Aa</b><small>Títulos · Fraunces</small></p><p><b class="is-txt">Aa</b><small>Texto · Inter</small></p></div>
              </div>`;
}

/* ---------- cartão de visita ---------- */
export function cartao({ nome = 'Bela Forma' }) {
  return `<div class="mk mk-cartao">
                <div class="mk-cartao__frente"><i></i><b>${esc(nome)}</b></div>
                <div class="mk-cartao__verso"><b>Ana Paula Ribeiro</b><small>Fisioterapeuta · CREFITO 8</small><p>(44) 9 9876-5432<br>@belaforma.gyr<br>Goioerê, PR</p></div>
              </div>`;
}

/* ---------- Google Maps ---------- */
export function mapa({ rotulo, nome = 'Sua Empresa', nota = '4,9', avals = '186', cat = 'Loja de materiais de construção', aberto = 'Aberto · Fecha às 18:00' }) {
  return `<div class="mk mk-mapa" aria-label="${esc(rotulo)}">
                <div class="mk-mapa__mapa">
                  <p class="mk-mapa__busca">${ic('pino')}<span>materiais de construção</span></p>
                  <i class="mk-mapa__pin mk-mapa__pin--eu" style="--x:52;--y:46"></i><i class="mk-mapa__pin" style="--x:22;--y:28"></i><i class="mk-mapa__pin" style="--x:78;--y:70"></i><i class="mk-mapa__pin" style="--x:30;--y:74"></i>
                </div>
                <div class="mk-mapa__ficha">
                  <p class="mk-mapa__nome">${esc(nome)}</p>
                  <p class="mk-mapa__nota"><b>${nota}</b><span class="mk-estrelas" style="--n:4.9"></span><small>(${avals})</small></p>
                  <p class="mk-mapa__cat">${esc(cat)} · 1,2 km</p>
                  <p class="mk-mapa__aberto">${esc(aberto)}</p>
                  <p class="mk-mapa__acoes"><span class="is-on">${ic('rota')}Rotas</span><span>${ic('fone')}Ligar</span><span>${ic('globo')}Site</span><span>${ic('salvar')}Salvar</span></p>
                  <ul class="mk-mapa__fotos"><li style="--h:30"></li><li style="--h:200"></li><li style="--h:120"></li></ul>
                </div>
              </div>`;
}

/* ---------- avaliações ---------- */
export function avaliacoes({ itens }) {
  return `<div class="mk mk-aval">
                <p class="mk-aval__topo"><b>4,9</b><span><span class="mk-estrelas" style="--n:4.9"></span><small>186 avaliações</small></span></p>
                ${itens.map(([n, h, t, quando]) => `<div class="mk-aval__item"><p class="mk-aval__quem"><i style="--h:${h}">${esc(n[0])}</i><b>${esc(n)}</b><small>${esc(quando)}</small></p><span class="mk-estrelas" style="--n:5"></span><p>${esc(t)}</p></div>`).join('')}
                <p class="mk-aval__resp"><b>Resposta do proprietário</b>Obrigado, Rafael! Volte sempre.</p>
              </div>`;
}

/* ---------- linha do tempo de edição ---------- */
export function edicao({ titulo, quadros, tipo = '' }) {
  return `<div class="mk mk-ed">
                <p class="mk-ed__topo"><i></i><b>${esc(titulo)}</b><small>00:15 · 1080×1920</small></p>
                <ul class="mk-ed__quadros">${quadros.map(([h, t]) => `<li style="--h:${h}">${arte({ h, frase: t, tipo })}</li>`).join('')}</ul>
                <div class="mk-ed__trilhas">
                  <p><small>V1</small><span style="--a:0;--b:34"></span><span style="--a:35;--b:68"></span><span style="--a:69;--b:100"></span></p>
                  <p><small>T1</small><span class="is-txt" style="--a:6;--b:30"></span><span class="is-txt" style="--a:40;--b:62"></span><span class="is-txt" style="--a:74;--b:96"></span></p>
                  <p><small>A1</small><span class="is-som" style="--a:0;--b:100"></span></p>
                  <i class="mk-ed__agulha" style="--p:46"></i>
                </div>
              </div>`;
}

/* ---------- documento (roteiro, plano) ---------- */
export function documento({ titulo, sub, blocos }) {
  return `<div class="mk mk-doc">
                <p class="mk-doc__tit">${esc(titulo)}</p>
                <p class="mk-doc__sub">${esc(sub)}</p>
                ${blocos.map(([h, linhas]) => `<p class="mk-doc__h">${esc(h)}</p><ul>${linhas.map((l) => `<li>${esc(l)}</li>`).join('')}</ul>`).join('')}
              </div>`;
}

/* ---------- resultados (barras + números) ---------- */
export function resultados({ titulo, periodo, kpis, barras, rotulos }) {
  const max = Math.max(...barras);
  return `<div class="mk mk-res">
                <p class="mk-res__topo"><b>${esc(titulo)}</b><small>${esc(periodo)}</small></p>
                <ul class="mk-res__kpis">${kpis.map(([r, v, d]) => `<li><small>${esc(r)}</small><b>${esc(v)}</b>${d ? `<em>${esc(d)}</em>` : ''}</li>`).join('')}</ul>
                <ul class="mk-res__barras">${barras.map((b, i) => `<li style="--v:${b / max}"><i></i><small>${esc(rotulos[i])}</small></li>`).join('')}</ul>
              </div>`;
}

/* =====================================================================
   OS SERVIÇOS
   ===================================================================== */
const TILES = [[215, 'Orçamento em 1 min'], [30, ''], [200, ''], [350, 'Antes e depois'], [215, ''], [45, '3 dicas'], [190, ''], [215, 'Clientes reais'], [20, '']];

export const MARKETING = {
  motion: {
    titulo: ['Vídeos', 'Motion'],
    hora: '19:20',
    canto: ['15 segundos', 'Roteiro, arte e som', 'Feito para Reels', 'Goioerê e região'],
    tela: () => reel({ rotulo: 'Exemplo de vídeo motion publicado nos Reels', h: 220, selo: 'Novo', frase: 'Seu pedido pronto em 20 minutos.', legenda: 'Do pedido à entrega, em 15 segundos. Peça pelo WhatsApp.', musica: 'Trilha original · Sua Empresa', curtidas: '8.912' }),
    colagem: {
      lede: 'Roteiro, desenho e trilha montados para o vídeo parar o dedo nos primeiros 2 segundos.',
      pecas: [
        { classe: 'doc', legenda: ['01', 'O roteiro', 'cada segundo pensado'], vel: 6, html: documento({ titulo: 'Roteiro · Vídeo de 15 s', sub: 'Formato vertical · Reels e Stories', blocos: [['0 a 2 s · gancho', ['"Fome agora?" em tela cheia']], ['3 a 10 s · produto', ['Pedido montando em 3 cortes', 'Preço aparece no canto']], ['11 a 15 s · chamada', ['"Peça pelo WhatsApp"', 'Logo e endereço']]] }) },
        { classe: 'tela', legenda: ['02', 'No ar, nos Reels', 'feito para o celular'], vel: -10, html: '' },
        { classe: 'ed', legenda: ['03', 'Edição quadro a quadro', 'texto e som no ritmo'], vel: -3, html: edicao({ titulo: 'pedido-pronto_v3', quadros: [[20, 'Fome agora?'], [220, 'Pronto em 20 min'], [140, 'Peça no WhatsApp']] }) }
      ]
    }
  },

  'motion-3d': {
    titulo: ['Vídeos motion', '3D'],
    hora: '20:45',
    canto: ['Produto em 3D', 'Luz de estúdio', 'Comercial para Reels', 'Goioerê e região'],
    tela: () => reel({ rotulo: 'Exemplo de comercial em 3D publicado nos Reels', h: 225, tipo: '3d', selo: 'Lançamento', frase: 'Feito para durar.', legenda: 'O novo modelo chegou. Veja de todos os ângulos.', musica: 'Trilha original · Sua Empresa', curtidas: '21,7 mil' }),
    colagem: {
      lede: 'O seu produto vira modelo 3D, ganha luz de estúdio e gira na tela como comercial de TV.',
      pecas: [
        { classe: 'ed', legenda: ['01', 'Cena montada em 3D', 'câmera, luz e material'], vel: 6, html: edicao({ titulo: 'comercial-3d_cena02', tipo: '3d', quadros: [[225, ''], [260, ''], [200, '']] }) },
        { classe: 'tela', legenda: ['02', 'O comercial nos Reels', 'cara de multinacional'], vel: -10, html: '' },
        { classe: 'res', legenda: ['03', 'O resultado', 'alcance do lançamento'], vel: -3, html: resultados({ titulo: 'Lançamento em 3D', periodo: 'primeiros 7 dias', kpis: [['Visualizações', '48,2 mil', '+312%'], ['Compartilhamentos', '1.106', '+188%'], ['Mensagens', '274', '']], barras: [3, 6, 11, 9, 7, 5, 4], rotulos: ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'] }) }
      ]
    }
  },

  'gestao-redes': {
    titulo: ['Gestão de', 'Redes'],
    hora: '12:30',
    canto: ['Calendário mensal', 'Posts, Reels e Stories', 'Relatório todo mês', 'Goioerê e região'],
    tela: () => perfil({ rotulo: 'Exemplo de perfil no Instagram com padrão de marca', bio: 'Materiais de construção em Goioerê\nEntrega na região toda\nOrçamento pelo WhatsApp ↓', tiles: TILES }),
    colagem: {
      lede: 'O mês inteiro planejado, postado e medido. Você só aprova.',
      pecas: [
        { classe: 'cal', legenda: ['01', 'Calendário do mês', 'tudo aprovado antes'], vel: 6, html: calendario({ mes: 'Janeiro', posts: { 2: ['reel', 'Reels'], 5: ['post', 'Carrossel'], 8: ['story', 'Stories'], 9: ['reel', 'Reels'], 13: ['post', 'Post'], 16: ['reel', 'Reels'], 19: ['story', 'Stories'], 22: ['post', 'Carrossel'], 23: ['reel', 'Reels'], 27: ['post', 'Post'], 30: ['reel', 'Reels'] } }) },
        { classe: 'tela', legenda: ['02', 'O perfil no padrão', 'cara de marca grande'], vel: -10, html: '' },
        { classe: 'res', legenda: ['03', 'Relatório do mês', 'o que funcionou e o próximo passo'], vel: -3, html: resultados({ titulo: 'Relatório de dezembro', periodo: 'Instagram · 30 dias', kpis: [['Alcance', '38,6 mil', '+42%'], ['Novos seguidores', '+612', ''], ['Mensagens', '187', '+29%']], barras: [5, 7, 6, 9, 12, 10, 14], rotulos: ['S1', '', 'S2', '', 'S3', '', 'S4'] }) }
      ]
    }
  },

  'criacao-conteudo': {
    titulo: ['Criação de', 'Conteúdo'],
    hora: '08:15',
    canto: ['Carrosséis que ensinam', 'Roteiros de Reels', 'Linguagem da sua marca', 'Goioerê e região'],
    tela: () => carrossel({ rotulo: 'Exemplo de carrossel educativo no Instagram', slide: 2, h: 215, titulo: '3 sinais de que o seu telhado precisa de revisão', itens: ['Mancha no forro', 'Telha trincada', 'Goteira só quando venta'], legenda: 'Salve para lembrar antes da chuva. E chame se quiser uma visita.' }),
    colagem: {
      lede: 'Conteúdo que ensina e mostra o seu jeito de trabalhar. É isso que justifica o seu preço.',
      pecas: [
        { classe: 'doc', legenda: ['01', 'A pauta do mês', 'assuntos que vendem'], vel: 6, html: documento({ titulo: 'Pauta de janeiro', sub: '12 conteúdos · 3 por semana', blocos: [['Ensinar', ['3 sinais de que o telhado precisa de revisão', 'Telha cerâmica ou de concreto?']], ['Mostrar', ['Bastidor de uma obra em 15 s', 'Antes e depois na Vila Guaíra']], ['Provar', ['Depoimento do seu Antônio']]] }) },
        { classe: 'tela', legenda: ['02', 'Carrossel que ensina', 'e é salvo para depois'], vel: -10, html: '' },
        { classe: 'tela2', legenda: ['03', 'Reels de bastidor', 'o seu jeito de trabalhar'], vel: -3, html: reel({ rotulo: 'Reels de bastidor', h: 30, selo: 'Bastidor', frase: 'Uma obra em 15 segundos.', legenda: 'Do primeiro dia à entrega da chave.', musica: 'Áudio original', curtidas: '3.408', tempo: 0.35 }) }
      ]
    }
  },

  'identidade-visual': {
    titulo: ['Identidade', 'Visual'],
    hora: '10:00',
    canto: ['Logo e símbolo', 'Cores e fontes', 'Manual de uso', 'Goioerê e região'],
    tela: () => perfil({ rotulo: 'Exemplo de perfil no Instagram com a identidade visual aplicada', usuario: 'belaforma.gyr', nome: 'Bela Forma', bio: 'Estúdio de pilates em Goioerê\nAulas em grupo e individuais\nAgende sua aula experimental ↓', nums: ['96', '2.180', '204'], tiles: [[210, 'Bela Forma'], [40, ''], [210, ''], [40, 'Aula grátis'], [210, ''], [40, ''], [210, 'Agenda aberta'], [40, ''], [210, '']] }),
    colagem: {
      lede: 'Logo, cores e letras que conversam entre si. A empresa passa a parecer grande em todo lugar.',
      pecas: [
        { classe: 'marca', legenda: ['01', 'A prancha da marca', 'logo, cores e fontes'], vel: 6, html: marca({}) },
        { classe: 'tela', legenda: ['02', 'Aplicada no Instagram', 'tudo no mesmo padrão'], vel: -10, html: '' },
        { classe: 'cartao', legenda: ['03', 'Cartão de visita', 'e todo o material impresso'], vel: -3, html: cartao({}) }
      ]
    }
  },

  'estrategia-digital': {
    titulo: ['Estratégia', 'Digital'],
    hora: '08:00',
    canto: ['Diagnóstico', 'Plano de 90 dias', 'Metas que cabem no caixa', 'Goioerê e região'],
    tela: () => painel({ rotulo: 'Exemplo de plano semanal de marketing', titulo: 'Esta semana', sub: 'plano de 90 dias · semana 3', abas: ['Segunda', 'Terça', 'Quarta', 'Quinta'], itens: [
      { t: 'Postar carrossel de preços', s: 'Instagram · 9h', tag: 'Feito', cor: 'verde', ini: '1', h: 220 },
      { t: 'Responder avaliações', s: 'Google · 10 min', tag: 'Feito', cor: 'verde', ini: '2', h: 220 },
      { t: 'Subir anúncio de sábado', s: 'Meta Ads · R$ 15/dia', tag: 'Hoje', cor: 'amarelo', ini: '3', h: 40, novo: true },
      { t: 'Ligar para 5 orçamentos', s: 'lista do CRM', tag: 'Hoje', cor: 'amarelo', ini: '4', h: 40 },
      { t: 'Gravar Reels de bastidor', s: 'roteiro pronto', tag: 'Quinta', cor: 'cinza', ini: '5', h: 220 }
    ], rodape: 'Meta do mês: 40 orçamentos · faltam 12' }),
    colagem: {
      lede: 'Primeiro entender onde está o cliente. Depois um plano curto, com tarefa e meta por semana.',
      pecas: [
        { classe: 'doc', legenda: ['01', 'O diagnóstico', 'onde está o cliente'], vel: 6, html: documento({ titulo: 'Diagnóstico · Sua Empresa', sub: 'O que encontramos', blocos: [['Pontos fortes', ['Boas avaliações no Google (4,8)', 'Clientes voltam']], ['O que falta', ['Instagram sem frequência', 'Nenhum anúncio ativo', 'Site não aparece no celular']], ['Prioridade 1', ['Google Business e anúncio local']]] }) },
        { classe: 'tela', legenda: ['02', 'O plano da semana', 'o que fazer na segunda'], vel: -10, html: '' },
        { classe: 'res', legenda: ['03', 'A meta acompanhada', 'mês a mês'], vel: -3, html: resultados({ titulo: 'Orçamentos por mês', periodo: 'meta: 40', kpis: [['Este mês', '28', '+75%'], ['Custo por orçamento', 'R$ 9,40', '−38%'], ['Fechados', '11', '']], barras: [9, 12, 16, 21, 28], rotulos: ['Ago', 'Set', 'Out', 'Nov', 'Dez'] }) }
      ]
    }
  },

  'google-business': {
    titulo: ['Perfil no', 'Google'],
    hora: '11:40',
    canto: ['Aparecer no mapa', 'Fotos e horários', 'Avaliações respondidas', 'Goioerê e região'],
    tela: () => mapa({ rotulo: 'Exemplo de empresa aparecendo no Google Maps' }),
    colagem: {
      lede: 'Quem procura na cidade encontra você primeiro: com foto, horário, avaliação e o botão de rota.',
      pecas: [
        { classe: 'aval', legenda: ['01', 'Avaliações respondidas', 'confiança antes da visita'], vel: 6, html: avaliacoes({ itens: [['Rafael Souza', 200, 'Atendimento rápido e entregaram no mesmo dia. Recomendo!', 'há 2 dias'], ['Cláudia M.', 330, 'Preço justo e o pessoal entende do assunto.', 'há 1 semana']] }) },
        { classe: 'tela', legenda: ['02', 'No topo do mapa', 'perto de quem procura'], vel: -10, html: '' },
        { classe: 'res', legenda: ['03', 'Quem chegou pelo Google', 'ligações, rotas e visitas'], vel: -3, html: resultados({ titulo: 'Desempenho do perfil', periodo: 'últimos 30 dias', kpis: [['Pessoas que viram', '4.812', '+64%'], ['Pedidos de rota', '296', ''], ['Ligações', '138', '+41%']], barras: [4, 6, 5, 8, 9, 12, 11], rotulos: ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'] }) }
      ]
    }
  },

  criativos: {
    titulo: ['Criativos para', 'Anúncios'],
    hora: '21:10',
    canto: ['Feed, Stories e Reels', 'Versões para testar', 'Arte que para o dedo', 'Goioerê e região'],
    tela: () => reel({ rotulo: 'Exemplo de criativo de anúncio nos Stories', autor: 'suaempresa · Patrocinado', h: 350, selo: 'Só até sábado', frase: '20% off na primeira visita.', legenda: 'Toque em Enviar mensagem e garanta o seu horário.', musica: 'Patrocinado', curtidas: '2.391' }),
    colagem: {
      lede: 'Três versões da mesma oferta, testadas lado a lado. A que vende mais fica no ar.',
      pecas: [
        { classe: 'tela2', legenda: ['01', 'Versão A · Feed', 'oferta direta'], vel: 6, html: carrossel({ rotulo: 'Criativo para o feed', autor: 'suaempresa', slide: 1, de: 3, h: 30, titulo: 'Primeira visita com 20% off', legenda: 'Patrocinado · Enviar mensagem' }) },
        { classe: 'tela', legenda: ['02', 'Versão B · Stories', 'tela cheia, vertical'], vel: -10, html: '' },
        { classe: 'res', legenda: ['03', 'O teste A/B', 'a melhor fica no ar'], vel: -3, html: resultados({ titulo: 'Teste de criativos', periodo: '7 dias · R$ 210 investidos', kpis: [['Versão A', 'R$ 6,80', 'por conversa'], ['Versão B', 'R$ 3,90', 'vencedora'], ['Versão C', 'R$ 8,10', '']], barras: [31, 54, 26], rotulos: ['A', 'B', 'C'] }) }
      ]
    }
  }
};
