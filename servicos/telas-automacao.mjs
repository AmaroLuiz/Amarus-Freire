/* =====================================================================
   TELAS DOS SERVIÇOS DE AUTOMAÇÃO
   Peças de interface desenhadas em HTML (medidas em cqi, então a mesma
   peça serve no celular do hero e solta na colagem). Cada serviço monta
   o seu hero e a sua colagem a partir delas.
   ===================================================================== */

const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const WA_ICONES = {
  video: '<rect x="2.5" y="6" width="13" height="12" rx="3"/><path d="M15.5 10.5 21.5 7v10l-6-3.5"/>',
  fone: '<path d="M5 3.5h3.5l1.8 4.6-2.3 1.5a11 11 0 0 0 6.4 6.4l1.5-2.3 4.6 1.8V19a1.5 1.5 0 0 1-1.6 1.5A17 17 0 0 1 3.5 5.1 1.5 1.5 0 0 1 5 3.5z"/>',
  clipe: '<path d="M20 11.5 12.2 19.3a5 5 0 0 1-7.1-7.1l8-8a3.4 3.4 0 0 1 4.8 4.8l-8 8a1.7 1.7 0 0 1-2.4-2.4l7.3-7.3"/>',
  camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>',
  emoji: '<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5a4.5 4.5 0 0 0 7 0M9 9.5h.01M15 9.5h.01"/>',
  busca: '<circle cx="10.5" cy="10.5" r="7"/><path d="M15.8 15.8 21 21"/>',
  filtro: '<path d="M4 6h16M7 12h10M10 18h4"/>'
};
const icone = (nome, cls = 'wa-i') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${WA_ICONES[nome]}</svg>`;

/* ---------- conversa no WhatsApp ---------- */
const WA_PADRAO = {
  rotulo: 'Exemplo de conversa com o assistente automático no WhatsApp',
  contato: 'Sua Empresa', status: 'online',
  aviso: 'Esta empresa usa um assistente automático. Toque para saber mais.',
  msgs: [
    { de: 'eu', t: 'Oi, vocês entregam no sábado?', h: '23:04' },
    { de: 'ela', t: 'Oi! Aqui é o assistente da Sua Empresa. Entregamos sim, sábado das 8h às 12h.', h: '23:04' },
    { de: 'ela', t: 'Quer agendar agora?', h: '23:04', botoes: ['Agendar entrega', 'Ver preços', 'Falar com atendente'] },
    { de: 'eu', t: 'Agendar entrega', h: '23:05' }
  ],
  digitando: true
};

export function waConversa(d = WA_PADRAO) {
  const msg = (m) => {
    const hora = `<time>${m.h}${m.de === 'eu' ? ' <i class="wa__lido">✓✓</i>' : ''}</time>`;
    if (m.botoes) return `<div class="wa__msg wa__msg--ela wa__msg--botoes"><p>${esc(m.t)}${hora}</p>${m.botoes.map((b) => `<span>${esc(b)}</span>`).join('')}</div>`;
    return `<p class="wa__msg wa__msg--${m.de}">${m.forte ? `<b class="wa__forte">${esc(m.forte)}</b>` : ''}${esc(m.t).replace(/\n/g, '<br>')}${hora}</p>`;
  };
  return `<div class="wa" aria-label="${esc(d.rotulo)}">
                <p class="wa__topo"><b class="wa__voltar" aria-hidden="true">‹</b><i class="wa__foto${d.foto ? ' wa__foto--' + d.foto : ''}"></i><span><b>${esc(d.contato)}</b><small>${esc(d.status)}</small></span>${icone('video')}${icone('fone')}</p>
                <div class="wa__corpo">
                  <p class="wa__dia">Hoje</p>
                  ${d.aviso ? `<p class="wa__aviso">${esc(d.aviso)}</p>` : ''}
                  ${d.msgs.map(msg).join('\n                  ')}
                  ${d.digitando ? '<p class="wa__msg wa__msg--ela wa__msg--digitando" aria-label="digitando"><i></i><i></i><i></i></p>' : ''}
                </div>
                <p class="wa__campo"><span>${icone('emoji')}Mensagem${icone('clipe')}${icone('camera')}</span><b>${icone('mic')}</b></p>
              </div>`;
}

/* ---------- painel de app (lista com status) ---------- */
export function painel({ rotulo, titulo, sub, abas, itens, rodape }) {
  return `<div class="app" aria-label="${esc(rotulo)}">
                <p class="app__topo"><span><b>${esc(titulo)}</b><small>${esc(sub)}</small></span>${icone('busca', 'app-i')}${icone('filtro', 'app-i')}</p>
                ${abas ? `<p class="app__abas">${abas.map((a, i) => `<span${i === 0 ? ' class="is-on"' : ''}>${esc(a)}</span>`).join('')}</p>` : ''}
                <ul class="app__lista">
                  ${itens.map((it) => `<li${it.novo ? ' class="is-novo"' : ''}><i style="--h:${it.h ?? 220}">${esc(it.ini || it.t[0])}</i><span><b>${esc(it.t)}</b><small>${esc(it.s)}</small></span><em><u class="tag tag--${it.cor || 'azul'}">${esc(it.tag)}</u>${it.v ? `<strong>${esc(it.v)}</strong>` : ''}</em></li>`).join('\n                  ')}
                </ul>
                ${rodape ? `<p class="app__rodape"><i></i>${esc(rodape)}</p>` : ''}
              </div>`;
}

/* ---------- tela de bloqueio com avisos ---------- */
export function avisos({ hora, data, itens }) {
  return `<div class="bloq">
                <p class="bloq__hora"><b>${esc(hora)}</b><small>${esc(data)}</small></p>
                <div class="bloq__pilha">
                  ${itens.map((n, i) => `<p class="bloq__item${i ? ' bloq__item--atras' : ''}" style="--k:${i}"><i class="bloq__app bloq__app--${n.app}"></i><span><b>${esc(n.de)} <small>${esc(n.quando)}</small></b>${esc(n.t)}</span></p>`).join('\n                  ')}
                </div>
              </div>`;
}

/* ---------- planilha ---------- */
export function planilha({ arquivo, cols, linhas, nova }) {
  return `<div class="plan">
                <p class="plan__topo"><i></i><b>${esc(arquivo)}</b><small>salvo agora</small></p>
                <table class="plan__tab">
                  <thead><tr><th></th>${cols.map((c, i) => `<th>${String.fromCharCode(65 + i)}</th>`).join('')}</tr></thead>
                  <tbody>
                    <tr class="plan__cab"><td>1</td>${cols.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>
                    ${linhas.map((l, i) => `<tr${i === nova ? ' class="is-nova"' : ''}><td>${i + 2}</td>${l.map((v) => `<td>${esc(v)}</td>`).join('')}</tr>`).join('\n                    ')}
                  </tbody>
                </table>
              </div>`;
}

/* ---------- e-mail ---------- */
export function email({ de, para, assunto, linhas, anexo }) {
  return `<div class="mail">
                <p class="mail__assunto">${esc(assunto)}</p>
                <p class="mail__de"><i></i><span><b>${esc(de)}</b><small>para ${esc(para)}</small></span><time>agora</time></p>
                <div class="mail__corpo">${linhas.map((l) => `<p>${esc(l)}</p>`).join('')}</div>
                ${anexo ? `<p class="mail__anexo"><i></i><span><b>${esc(anexo)}</b><small>PDF · gerado automaticamente</small></span></p>` : ''}
              </div>`;
}

/* ---------- código (resposta de API, log) ---------- */
export function codigo({ titulo, metodo, linhas, status }) {
  const cor = (l) => esc(l)
    .replace(/(&quot;[^&]*?&quot;)(\s*:)/g, '<span class="k">$1</span>$2')
    .replace(/:\s(&quot;[^&]*?&quot;)/g, ': <span class="s">$1</span>')
    .replace(/:\s(\d[\d.]*|true|false)/g, ': <span class="n">$1</span>');
  return `<div class="cod">
                <p class="cod__topo"><span class="cod__metodo">${esc(metodo)}</span><b>${esc(titulo)}</b><em class="cod__status">${esc(status)}</em></p>
                <pre class="cod__corpo">${linhas.map(cor).join('\n')}</pre>
              </div>`;
}

/* ---------- formulário enviado ---------- */
export function formulario({ titulo, campos, botao, ok }) {
  return `<div class="form">
                <p class="form__titulo">${esc(titulo)}</p>
                ${campos.map(([r, v]) => `<p class="form__campo"><small>${esc(r)}</small><span>${esc(v)}</span></p>`).join('')}
                <p class="form__btn">${esc(botao)}</p>
                ${ok ? `<p class="form__ok"><i>✓</i>${esc(ok)}</p>` : ''}
              </div>`;
}

/* ---------- fluxo de nós (canvas do n8n e parecidos) ---------- */
function fluxo({ titulo, nos }) {
  return `<div class="nos">
                <p class="nos__topo"><b>${esc(titulo)}</b><span class="nos__ativo">Ativo</span></p>
                <div class="nos__canvas">
                  ${nos.map((n, i) => `<p class="no-n no-n--${n.tipo}" style="--x:${n.x}; --y:${n.y}"><i></i><b>${esc(n.t)}</b><small>${esc(n.s)}</small></p>`).join('\n                  ')}
                  <svg class="nos__fios" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${nos.slice(1).map((n, i) => { const a = nos[i]; return `<path d="M${a.x + 9} ${a.y} C ${a.x + 16} ${a.y}, ${n.x - 16} ${n.y}, ${n.x - 9} ${n.y}"/>`; }).join('')}</svg>
                </div>
                <p class="nos__rodape"><span>Última execução: há 12 s</span><b>✓ 1.284 execuções este mês</b></p>
              </div>`;
}

/* =====================================================================
   OS SEIS SERVIÇOS
   ===================================================================== */
export const AUTOMACAO = {
  'automacao-leads': {
    titulo: ['Automação de', 'Leads'],
    hora: '10:12',
    canto: ['Formulário, Instagram e site', 'Qualifica sozinho', 'Cria no CRM', 'Avisa o vendedor'],
    tela: () => waConversa({
      rotulo: 'Exemplo de aviso automático de novo lead chegando para o vendedor no WhatsApp',
      contato: 'Robô de vendas', status: 'conta comercial', foto: 'robo',
      msgs: [
        { de: 'ela', forte: 'Novo lead quente', t: '\nJuliana Martins quer orçamento de site.\nOrigem: Instagram · Goioerê\nVerba: até R$ 3.000', h: '10:11' },
        { de: 'ela', t: 'Já está no CRM com você como responsável.', h: '10:11', botoes: ['Chamar no WhatsApp', 'Abrir no CRM', 'Passar para outro'] },
        { de: 'eu', t: 'Chamar no WhatsApp', h: '10:12' }
      ]
    }),
    colagem: {
      lede: 'O contato preenche, o robô qualifica, registra e chama o vendedor certo. Em segundos.',
      pecas: [
        { classe: 'form', legenda: ['01', 'Formulário do site', 'o lead chega aqui'], vel: 6, html: formulario({ titulo: 'Peça seu orçamento', campos: [['Nome', 'Juliana Martins'], ['WhatsApp', '(44) 9 9912-3456'], ['O que precisa?', 'Site para a minha loja'], ['Quanto quer investir?', 'Até R$ 3.000']], botao: 'Enviar', ok: 'Recebido. Já vamos te chamar.' }) },
        { classe: 'conversa', legenda: ['02', 'Aviso para o vendedor', 'com tudo o que ele precisa'], vel: -10, html: '' },
        { classe: 'app-larga', legenda: ['03', 'CRM organizado', 'cada lead com dono e etapa'], vel: -3, html: painel({ rotulo: 'CRM', titulo: 'Funil de vendas', sub: '24 leads este mês', abas: ['Novos', 'Em conversa', 'Proposta', 'Fechados'], itens: [
          { t: 'Juliana Martins', s: 'Site · Instagram · há 1 min', tag: 'Quente', cor: 'verde', v: 'R$ 3.000', h: 330, novo: true },
          { t: 'Agro Bom Preço', s: 'Sistema · Google · há 2 h', tag: 'Proposta', cor: 'azul', v: 'R$ 7.900', h: 140 },
          { t: 'Clínica Sorriso', s: 'Tráfego · Indicação · ontem', tag: 'Em conversa', cor: 'amarelo', v: 'R$ 790/mês', h: 20 }
        ] }) }
      ]
    }
  },

  integracoes: {
    titulo: ['Integrações entre', 'Sistemas'],
    hora: '14:30',
    canto: ['Venda, estoque e nota', 'Sem digitar de novo', 'Planilha sempre em dia', 'Goioerê e região'],
    tela: () => painel({ rotulo: 'Exemplo de pedidos sincronizados entre loja, estoque e nota fiscal', titulo: 'Pedidos', sub: 'sincronizado há 4 s', abas: ['Hoje', 'Semana', 'Mês'], itens: [
      { t: 'Pedido 2481', s: 'Loja online · 3 itens', tag: 'Nota emitida', cor: 'verde', v: 'R$ 389,90', h: 220, novo: true, ini: '#' },
      { t: 'Pedido 2480', s: 'Balcão · 1 item', tag: 'Estoque baixado', cor: 'azul', v: 'R$ 59,00', h: 220, ini: '#' },
      { t: 'Pedido 2479', s: 'Marketplace · 2 itens', tag: 'Nota emitida', cor: 'verde', v: 'R$ 214,50', h: 220, ini: '#' },
      { t: 'Pedido 2478', s: 'Loja online · 5 itens', tag: 'Separando', cor: 'amarelo', v: 'R$ 1.120,00', h: 220, ini: '#' },
      { t: 'Pedido 2477', s: 'WhatsApp · 1 item', tag: 'Entregue', cor: 'cinza', v: 'R$ 89,90', h: 220, ini: '#' }
    ], rodape: 'Loja, estoque, nota e planilha conectados' }),
    colagem: {
      lede: 'A venda entra uma vez. O estoque baixa, a nota sai e a planilha se atualiza sozinha.',
      pecas: [
        { classe: 'cod', legenda: ['01', 'A venda chega', 'da loja, do balcão ou do marketplace'], vel: 6, html: codigo({ metodo: 'POST', titulo: '/pedidos', status: '201 Criado', linhas: ['{', '  "pedido": 2481,', '  "canal": "loja online",', '  "itens": 3,', '  "total": 389.90,', '  "estoque": "baixado",', '  "nota_fiscal": "emitida"', '}'] }) },
        { classe: 'tela', legenda: ['02', 'Painel de pedidos', 'tudo no mesmo lugar'], vel: -10, html: '' },
        { classe: 'plan', legenda: ['03', 'Planilha em dia', 'sem ninguém digitar'], vel: -3, html: planilha({ arquivo: 'Vendas dezembro.xlsx', cols: ['Pedido', 'Canal', 'Total', 'Nota'], linhas: [['2481', 'Loja online', 'R$ 389,90', 'Emitida'], ['2480', 'Balcão', 'R$ 59,00', 'Emitida'], ['2479', 'Marketplace', 'R$ 214,50', 'Emitida']], nova: 0 }) }
      ]
    }
  },

  'fluxos-n8n': {
    titulo: ['Fluxos com', 'n8n'],
    hora: '03:00',
    canto: ['Visual e auditável', 'Roda no seu servidor', 'Sem cobrança por tarefa', 'Goioerê e região'],
    tela: () => painel({ rotulo: 'Exemplo de execuções de fluxos automáticos durante a madrugada', titulo: 'Execuções', sub: 'enquanto você dormia', abas: ['Todas', 'Sucesso', 'Erro'], itens: [
      { t: 'Relatório diário', s: 'gatilho: todo dia, 03:00', tag: 'Sucesso', cor: 'verde', v: '1,2 s', h: 150, ini: '▶' },
      { t: 'Backup de pedidos', s: 'gatilho: todo dia, 02:30', tag: 'Sucesso', cor: 'verde', v: '4,8 s', h: 150, ini: '▶' },
      { t: 'Novo lead → CRM', s: 'gatilho: formulário', tag: 'Sucesso', cor: 'verde', v: '0,6 s', h: 150, ini: '▶' },
      { t: 'Cobrança atrasada', s: 'gatilho: todo dia, 01:00', tag: 'Repetiu e passou', cor: 'amarelo', v: '2,1 s', h: 40, ini: '▶' },
      { t: 'Sincronizar estoque', s: 'gatilho: a cada 15 min', tag: 'Sucesso', cor: 'verde', v: '0,9 s', h: 150, ini: '▶' }
    ], rodape: '1.284 execuções este mês, R$ 0 por tarefa' }),
    colagem: {
      lede: 'Cada fluxo é um desenho que dá para ler. Roda no seu servidor e não cobra por tarefa.',
      pecas: [
        { classe: 'nos', legenda: ['01', 'O fluxo desenhado', 'cada passo à vista'], vel: 6, html: fluxo({ titulo: 'Novo pedido → nota → aviso', nos: [{ x: 14, y: 30, t: 'Gatilho', s: 'novo pedido', tipo: 'gatilho' }, { x: 40, y: 62, t: 'Se', s: 'pago?', tipo: 'se' }, { x: 64, y: 30, t: 'Emitir nota', s: 'API da prefeitura', tipo: 'acao' }, { x: 86, y: 62, t: 'WhatsApp', s: 'avisa o cliente', tipo: 'fim' }] }) },
        { classe: 'tela', legenda: ['02', 'Execuções da madrugada', 'tudo registrado'], vel: -10, html: '' },
        { classe: 'cod', legenda: ['03', 'Log de cada passo', 'para auditar quando quiser'], vel: -3, html: codigo({ metodo: 'LOG', titulo: 'execução #1284', status: 'sucesso · 1,2 s', linhas: ['{', '  "gatilho": "novo pedido",', '  "pago": true,', '  "nota": "emitida",', '  "whatsapp": "enviado",', '  "custo_por_tarefa": 0', '}'] }) }
      ]
    }
  },

  'processos-internos': {
    titulo: ['Automação de', 'Processos'],
    hora: '07:00',
    canto: ['Relatório às 7h', 'Planilha que se preenche', 'Tarefa que se cobra', 'Goioerê e região'],
    tela: () => waConversa({
      rotulo: 'Exemplo de relatório diário chegando sozinho para o gestor no WhatsApp',
      contato: 'Relatórios da empresa', status: 'conta comercial', foto: 'robo',
      msgs: [
        { de: 'ela', forte: 'Bom dia! Resumo de ontem', t: '\nVendas: R$ 12.480 (+8%)\nPedidos: 37\nTicket médio: R$ 337\nAtrasos: 2 entregas', h: '07:00' },
        { de: 'ela', t: 'O relatório completo está na planilha e no seu e-mail.', h: '07:00', botoes: ['Abrir planilha', 'Ver atrasos'] },
        { de: 'eu', t: 'Ver atrasos', h: '07:02' }
      ]
    }),
    colagem: {
      lede: 'O que alguém fazia todo dia na mão agora acontece sozinho, no horário certo.',
      pecas: [
        { classe: 'plan', legenda: ['01', 'A planilha se preenche', 'junta os números da semana'], vel: 6, html: planilha({ arquivo: 'Fechamento semanal.xlsx', cols: ['Dia', 'Vendas', 'Pedidos'], linhas: [['Seg', 'R$ 9.870', '29'], ['Ter', 'R$ 11.240', '33'], ['Qua', 'R$ 12.480', '37'], ['Qui', 'R$ 10.910', '31'], ['Total', 'R$ 44.500', '130']], nova: 2 }) },
        { classe: 'conversa', legenda: ['02', 'Resumo no WhatsApp', 'todo dia às 7h'], vel: -10, html: '' },
        { classe: 'mail', legenda: ['03', 'Relatório por e-mail', 'com o PDF já anexado'], vel: -3, html: email({ de: 'Relatórios automáticos', para: 'gestor@suaempresa.com.br', assunto: 'Fechamento da semana: R$ 44.500 em vendas', linhas: ['Bom dia! Segue o fechamento da semana.', 'Vendas 6% acima da semana passada. Duas entregas atrasadas, já avisadas ao cliente.'], anexo: 'fechamento-semana-50.pdf' }) }
      ]
    }
  },

  notificacoes: {
    titulo: ['Notificações', 'Automáticas'],
    hora: '08:00',
    canto: ['Lembrete de horário', 'Cobrança no dia certo', 'Aviso de entrega', 'Goioerê e região'],
    tela: () => avisos({ hora: '8:00', data: 'segunda-feira, 15 de dezembro', itens: [
      { app: 'wa', de: 'Sua Empresa', quando: 'agora', t: 'Lembrete: seu horário é hoje às 14h. Responda 1 para confirmar ou 2 para remarcar.' },
      { app: 'wa', de: 'Sua Empresa', quando: '7:30', t: 'Seu pedido 2481 saiu para entrega. Chega até as 11h.' },
      { app: 'mail', de: 'Financeiro', quando: 'ontem', t: 'Sua fatura vence amanhã. O boleto está em anexo.' }
    ] }),
    colagem: {
      lede: 'O aviso certo, para a pessoa certa, na hora certa. Sem ninguém precisar lembrar.',
      pecas: [
        { classe: 'conversa', legenda: ['01', 'Lembrete com resposta', 'o cliente confirma com um número'], vel: 6, html: waConversa({
          rotulo: 'Lembrete automático de horário no WhatsApp', contato: 'Sua Empresa', status: 'conta comercial',
          msgs: [
            { de: 'ela', forte: 'Lembrete', t: '\nOlá, Marina! Seu horário é hoje às 14h.', h: '08:00', botoes: ['1 · Confirmar', '2 · Remarcar'] },
            { de: 'eu', t: '1', h: '08:03' },
            { de: 'ela', t: 'Confirmado! Até mais tarde.', h: '08:03' }
          ]
        }) },
        { classe: 'tela', legenda: ['02', 'Na tela de bloqueio', 'impossível não ver'], vel: -10, html: '' },
        { classe: 'mail', legenda: ['03', 'Cobrança no dia certo', 'com o boleto anexado'], vel: -3, html: email({ de: 'Financeiro · Sua Empresa', para: 'cliente@email.com', assunto: 'Sua fatura vence amanhã', linhas: ['Olá, Marina! Passando para lembrar que a fatura de dezembro vence amanhã, dia 16.', 'O boleto está em anexo. Se já pagou, pode ignorar esta mensagem.'], anexo: 'boleto-dezembro.pdf' }) }
      ]
    }
  },

  'integracao-apis': {
    titulo: ['Integração com', 'APIs'],
    hora: '16:45',
    canto: ['Bancos e Pix', 'Marketplaces', 'Correios e frete', 'Goioerê e região'],
    tela: () => painel({ rotulo: 'Exemplo de pagamentos e pedidos chegando de serviços externos', titulo: 'Recebimentos', sub: 'atualizado em tempo real', abas: ['Hoje', 'Pix', 'Cartão', 'Marketplace'], itens: [
      { t: 'Pix recebido', s: 'Marina Costa · pedido 2481', tag: 'Baixado', cor: 'verde', v: '+ R$ 389,90', h: 160, novo: true, ini: 'P' },
      { t: 'Venda no marketplace', s: 'pedido ML-55821', tag: 'Importado', cor: 'azul', v: '+ R$ 214,50', h: 50, ini: 'M' },
      { t: 'Frete calculado', s: 'Correios · Goioerê → Maringá', tag: 'Etiqueta pronta', cor: 'azul', v: 'R$ 24,80', h: 45, ini: 'C' },
      { t: 'Cartão aprovado', s: 'Carlos Auto Peças', tag: 'Baixado', cor: 'verde', v: '+ R$ 1.120,00', h: 220, ini: 'C' }
    ], rodape: 'Banco, marketplace e Correios conectados' }),
    colagem: {
      lede: 'Seu sistema conversa direto com o banco, o marketplace e os Correios. Sem copiar e colar.',
      pecas: [
        { classe: 'cod', legenda: ['01', 'O banco avisa', 'o Pix cai e o sistema já sabe'], vel: 6, html: codigo({ metodo: 'WEBHOOK', titulo: '/pix/recebido', status: '200 OK', linhas: ['{', '  "tipo": "pix",', '  "valor": 389.90,', '  "pagador": "Marina Costa",', '  "pedido": 2481,', '  "baixa_automatica": true', '}'] }) },
        { classe: 'tela', legenda: ['02', 'Recebimentos em tempo real', 'tudo baixado sozinho'], vel: -10, html: '' },
        { classe: 'bloq', legenda: ['03', 'Aviso na hora', 'para quem precisa saber'], vel: -3, html: avisos({ hora: '16:45', data: 'segunda-feira, 15 de dezembro', itens: [{ app: 'banco', de: 'Banco', quando: 'agora', t: 'Pix de R$ 389,90 recebido de Marina Costa. Pedido 2481 baixado.' }, { app: 'loja', de: 'Marketplace', quando: '16:30', t: 'Nova venda: pedido ML-55821 importado.' }] }) }
      ]
    }
  }
};
