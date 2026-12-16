/* =================================================================
   /comecar-projeto/: o configurador
   Lê serviços, preços e pacotes de /servicos/dados-servicos.js (o único
   lugar onde ficam). Cada escolha vira uma peça na mesa; no envio, a
   pilha encolhe, vira a mensagem e abre o WhatsApp com tudo escrito.
   Nada é enviado a servidor: os dados só vão na mensagem do cliente.
   ================================================================= */
(function () {
  'use strict';

  var D = window.SERVICOS;
  if (!D) return;

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var MOVE = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  var CHAVE = 'af-comecar-projeto';

  var brl = function (n) { return 'R$ ' + Number(n).toLocaleString('pt-BR', { maximumFractionDigits: 0 }); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  /* nomes curtos para as fichas e as peças */
  var CURTO = {
    'sistemas': 'Sistema por assinatura', 'sites': 'Site', 'sites-3d': 'Site 3D', 'produtos-3d': 'Produto em 3D',
    'landing-pages': 'Landing page', 'dashboards': 'Dashboard', 'plataformas': 'Plataforma web', 'ecommerce': 'Loja virtual',
    'motion': 'Vídeo motion', 'motion-3d': 'Vídeo motion 3D', 'gestao-redes': 'Gestão de redes', 'criacao-conteudo': 'Criação de conteúdo',
    'identidade-visual': 'Identidade visual', 'estrategia-digital': 'Estratégia digital', 'trafego-pago': 'Tráfego pago',
    'google-business': 'Google Business', 'criativos': 'Criativos', 'automacao-whatsapp': 'WhatsApp automático',
    'automacao-leads': 'Automação de leads', 'integracoes': 'Integração de sistemas', 'fluxos-n8n': 'Fluxos com n8n',
    'processos-internos': 'Processos internos', 'notificacoes': 'Notificações automáticas', 'integracao-apis': 'Integração com APIs'
  };
  var UNIDADE = {
    'trafego-pago': 'gestão, sem a verba', 'motion': 'por vídeo', 'motion-3d': 'por vídeo',
    'produtos-3d': 'por produto', 'criativos': '6 peças'
  };

  var OBJETIVOS = [
    { id: 'encontrado', nome: 'Ser encontrado e levado a sério', texto: 'Site, Google e uma marca que passa confiança', sug: ['sites', 'google-business', 'identidade-visual'] },
    { id: 'vender', nome: 'Fazer o anúncio virar venda', texto: 'Anúncios mirados e uma página que converte', sug: ['trafego-pago', 'criativos', 'landing-pages'] },
    { id: 'marca', nome: 'Redes com padrão e constância', texto: 'Conteúdo, vídeo e perfil cuidados todo mês', sug: ['gestao-redes', 'criacao-conteudo', 'motion'] },
    { id: 'organizar', nome: 'Sair da planilha e do caderno', texto: 'Um sistema do jeito da sua rotina', sug: ['sistemas', 'dashboards', 'processos-internos'] },
    { id: 'automatizar', nome: 'Parar de repetir tarefa', texto: 'WhatsApp, leads e avisos no automático', sug: ['automacao-whatsapp', 'automacao-leads', 'fluxos-n8n'] },
    { id: 'impacto', nome: 'Lançar com impacto 3D', texto: 'Site, produto e vídeo em 3D', sug: ['sites-3d', 'produtos-3d', 'motion-3d'] },
    { id: 'ajuda', nome: 'Ainda não sei, quero ajuda', texto: 'A gente monta junto com você na conversa', sug: [] }
  ];
  var HOJE = ['Instagram', 'Facebook', 'Site', 'Google Business', 'Logo e identidade', 'Anúncios rodando', 'Planilhas', 'Algum sistema', 'Nada ainda'];
  var PRAZOS = ['Pra ontem', 'Em até 1 mês', 'Em 1 a 3 meses', 'Sem pressa'];
  var INVEST = ['Até R$ 3 mil', 'R$ 3 a 10 mil', 'Acima de R$ 10 mil', 'Quero entender primeiro'];

  var W = [88, 76, 84, 70, 92, 74, 82, 68, 86, 72];
  var X = [0, 7, 3, 12, 1, 9, 5, 14, 2, 10];

  var porId = {};
  D.servicos.forEach(function (s) { porId[s.id] = s; });
  var objPorId = {};
  OBJETIVOS.forEach(function (o) { objPorId[o.id] = o; });

  /* ---------------- estado ---------------- */
  var E = { passo: 0, objetivo: null, itens: [], hoje: [], prazo: null, investimento: null, campos: {} };
  try {
    var salvo = JSON.parse(sessionStorage.getItem(CHAVE) || 'null');
    if (salvo && Array.isArray(salvo.itens)) {
      E = Object.assign(E, salvo);
      E.itens = E.itens.filter(function (id) { return porId[id]; });
    }
  } catch (e) { /* sem sessionStorage: começa vazio */ }

  /* /comecar-projeto/?servico=sites já chega com a peça na mesa */
  var q = new URLSearchParams(location.search);
  (q.get('servico') || '').split(',').forEach(function (id) {
    if (porId[id] && E.itens.indexOf(id) < 0) E.itens.push(id);
  });
  /* o talão de /projetos/ pode mandar o nome da empresa já escrito */
  var empresaUrl = (q.get('empresa') || '').trim().slice(0, 80);
  if (empresaUrl && !E.campos.empresa) E.campos.empresa = empresaUrl;
  var ORIGEM = /^[a-z0-9-]{1,40}$/.test(q.get('origem') || '') ? q.get('origem') : 'comecar-projeto';

  function salvar() { try { sessionStorage.setItem(CHAVE, JSON.stringify(E)); } catch (e) { } }

  /* ---------------- preços ---------------- */
  function precoDe(s) {
    var p = s.preco, once = 0, mes = 0;
    if (p.recorrente) { mes = p.inicial; once = p.implantacao || 0; }
    else { once = p.inicial; mes = p.mensalidade ? p.mensalidade.valor : 0; }
    return { once: once, mes: mes };
  }

  function calcular() {
    var resto = E.itens.slice(), pacotes = [];
    D.pacotes.slice().sort(function (a, b) { return b.servicos.length - a.servicos.length; }).forEach(function (pk) {
      var cabe = pk.servicos.every(function (id) { return resto.indexOf(id) >= 0; });
      if (!cabe) return;
      var antes = { once: 0, mes: 0 };
      pk.servicos.forEach(function (id) { var v = precoDe(porId[id]); antes.once += v.once; antes.mes += v.mes; });
      pacotes.push({ pk: pk, antes: antes });
      resto = resto.filter(function (id) { return pk.servicos.indexOf(id) < 0; });
    });
    var t = { once: 0, mes: 0 };
    resto.forEach(function (id) { var v = precoDe(porId[id]); t.once += v.once; t.mes += v.mes; });
    pacotes.forEach(function (x) { t.once += x.pk.preco.inicial; t.mes += x.pk.preco.mensal; });
    return { total: t, pacotes: pacotes };
  }

  function totalTexto(t) {
    if (!t.once && !t.mes) return 'R$ —';
    if (!t.once) return brl(t.mes) + '/mês';
    return brl(t.once) + (t.mes ? ' + ' + brl(t.mes) + '/mês' : '');
  }

  /* ---------------- montar as perguntas ---------------- */
  function chip(rotulo, attrs, classe) {
    return '<button type="button" class="chip' + (classe ? ' ' + classe : '') + '" ' + attrs + '>' + rotulo + '</button>';
  }

  $('[data-objetivos]').innerHTML = OBJETIVOS.map(function (o) {
    var frentes = [];
    o.sug.forEach(function (id) { var c = porId[id].categoria; if (frentes.indexOf(c) < 0) frentes.push(c); });
    var tags = frentes.map(function (c) {
      var nome = D.categorias.filter(function (k) { return k.id === c; })[0].nome;
      return '<span class="chip--' + c + '">' + esc(nome) + '</span>';
    }).join('');
    return '<button type="button" class="objetivo" role="radio" aria-checked="false" data-objetivo="' + o.id + '"><strong>' + esc(o.nome) + '</strong><small>' + esc(o.texto) + '</small>' +
      (tags ? '<span class="objetivo__frentes">' + tags + '</span>' : '') + '</button>';
  }).join('');

  function montarFrentes() {
    var sug = E.objetivo ? objPorId[E.objetivo].sug : [];
    $('[data-frentes]').innerHTML = D.categorias.map(function (c) {
      var lista = D.servicos.filter(function (s) { return s.categoria === c.id; });
      lista.sort(function (a, b) {
        var sa = sug.indexOf(a.id) >= 0 ? 1 : 0, sb = sug.indexOf(b.id) >= 0 ? 1 : 0;
        return (sb - sa) || (b.peso - a.peso);
      });
      return '<fieldset class="frente frente--' + c.id + '"><legend class="frente__nome"><i aria-hidden="true"></i><b>' + esc(c.nome) + '</b></legend><p class="frente__frase">' + esc(c.frase) + '</p><div class="fichas">' +
        lista.map(function (s) {
          var marca = sug.indexOf(s.id) >= 0 ? ' <span class="chip__sug">sugerido</span>' : '';
          var p = s.preco, pr = p.recorrente ? brl(p.inicial) + '/mês' : brl(p.inicial);
          return chip(esc(CURTO[s.id] || s.nome) + ' <span class="chip__preco">' + pr + '</span>' + marca, 'aria-pressed="false" data-servico="' + s.id + '" title="' + esc(s.resumo) + '"', 'chip--' + c.id);
        }).join('') + '</div></fieldset>';
    }).join('');
  }

  $('[data-hoje]').innerHTML = HOJE.map(function (h) { return chip(esc(h), 'aria-pressed="false" data-hoje-op="' + esc(h) + '"'); }).join('');
  $('[data-prazo]').innerHTML = PRAZOS.map(function (h) { return chip(esc(h), 'role="radio" aria-checked="false" data-prazo-op="' + esc(h) + '"'); }).join('');
  $('[data-investimento]').innerHTML = INVEST.map(function (h) { return chip(esc(h), 'role="radio" aria-checked="false" data-invest-op="' + esc(h) + '"'); }).join('');

  $$('[data-campo]').forEach(function (el) {
    var k = el.getAttribute('data-campo');
    if (E.campos[k]) el.value = E.campos[k];
    el.addEventListener('input', function () {
      E.campos[k] = el.value;
      if (k === 'nome' && el.value.trim()) erroNome(false);
      salvar(); atualizar();
    });
  });

  /* ---------------- a mesa ---------------- */
  var pilha = $('[data-pilha]');
  var vazio = $('[data-vazio]');
  var IC_X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="square"/></svg>';

  function precoHtml(s) {
    var p = s.preco, l1, l2 = '';
    if (p.recorrente) {
      l1 = brl(p.inicial) + '/mês';
      if (p.implantacao) l2 = '+ ' + brl(p.implantacao) + ' de entrada';
    } else {
      l1 = 'a partir de ' + brl(p.inicial);
      if (p.mensalidade) l2 = '+ ' + brl(p.mensalidade.valor) + '/mês';
    }
    if (UNIDADE[s.id]) l2 = l2 ? l2 + ' · ' + UNIDADE[s.id] : UNIDADE[s.id];
    return '<b>' + l1 + '</b>' + (l2 ? '<span>' + l2 + '</span>' : '');
  }

  function novaPeca(id) {
    var s = porId[id];
    var el = document.createElement('div');
    el.className = 'peca peca--' + s.categoria;
    el.setAttribute('data-peca', id);
    el.innerHTML = '<span class="peca__nome">' + esc(CURTO[id] || s.nome) + '</span>' +
      '<span class="peca__dir"><span class="peca__preco">' + precoHtml(s) + '</span>' +
      '<button type="button" class="peca__tirar" data-tirar="' + id + '" aria-label="Tirar ' + esc(CURTO[id] || s.nome) + ' do projeto">' + IC_X + '</button></span>';
    return el;
  }

  function desenharMesa(animar) {
    var existentes = {};
    $$('[data-peca]', pilha).forEach(function (el) {
      var id = el.getAttribute('data-peca');
      if (E.itens.indexOf(id) < 0) {
        if (animar && MOVE && !el.classList.contains('is-saindo')) {
          el.classList.add('is-saindo');
          el.addEventListener('animationend', function () { el.remove(); }, { once: true });
        } else if (!el.classList.contains('is-saindo')) el.remove();
      } else existentes[id] = el;
    });
    E.itens.forEach(function (id, i) {
      var el = existentes[id];
      if (!el) {
        el = novaPeca(id);
        if (animar && MOVE) {
          el.classList.add('is-nova');
          el.style.animationDelay = (animar.atraso ? animar.atraso * animar.ordem.indexOf(id) : 0) + 'ms';
          el.addEventListener('animationend', function () { el.classList.remove('is-nova'); el.style.animationDelay = ''; }, { once: true });
        }
      }
      el.style.setProperty('--w', W[i % W.length] + '%');
      el.style.setProperty('--x', X[i % X.length] + '%');
      pilha.appendChild(el);
    });
    vazio.hidden = E.itens.length > 0;
    pilha.setAttribute('data-n', E.itens.length);
    ajustarAltura();
    if (animar && E.itens.length) pilha.scrollTop = -pilha.scrollHeight;
  }

  /* as peças afinam para a pilha caber inteira na mesa */
  function ajustarAltura() {
    var n = Math.max(1, E.itens.length);
    var livre = pilha.clientHeight - 12;
    if (innerWidth <= 900 || livre < 60) {
      pilha.style.removeProperty('--h'); pilha.style.removeProperty('--gap'); pilha.classList.remove('is-fina'); return;
    }
    var gap = n > 5 ? 6 : 10;
    var h = Math.max(56, Math.min(88, Math.floor((livre - gap * (n - 1)) / n)));
    pilha.style.setProperty('--h', h + 'px');
    pilha.style.setProperty('--gap', gap + 'px');
    pilha.classList.toggle('is-fina', h < 62);
  }
  addEventListener('resize', ajustarAltura);

  /* ---------------- mensagem ---------------- */
  function mensagem(c) {
    var L = ['Olá! Montei meu projeto no site da Amarus Freire.'];
    var o = E.objetivo ? objPorId[E.objetivo] : null;
    if (o) L.push('', '*Objetivo:* ' + o.nome);
    if (E.itens.length) {
      L.push('', '*O que eu quero:*');
      E.itens.forEach(function (id) {
        var s = porId[id], p = s.preco, v;
        if (p.recorrente) v = brl(p.inicial) + '/mês' + (p.implantacao ? ' + ' + brl(p.implantacao) + ' de entrada' : '');
        else v = 'a partir de ' + brl(p.inicial) + (p.mensalidade ? ' + ' + brl(p.mensalidade.valor) + '/mês' : '');
        L.push('• ' + (CURTO[id] || s.nome) + ' (' + v + ')');
      });
      c.pacotes.forEach(function (x) { L.push('Forma o pacote ' + x.pk.nome + ': ' + totalTexto({ once: x.pk.preco.inicial, mes: x.pk.preco.mensal })); });
      L.push('*Estimativa do site:* a partir de ' + totalTexto(c.total));
    }
    var hoje = [];
    if (E.hoje.length) hoje.push('*Hoje a empresa tem:* ' + E.hoje.join(', '));
    if ((E.campos.trava || '').trim()) hoje.push('*O que mais trava:* ' + E.campos.trava.trim());
    if ((E.campos.referencias || '').trim()) hoje.push('*Referências:* ' + E.campos.referencias.trim());
    if (hoje.length) L.push('');
    L = L.concat(hoje);
    var emp = [];
    var empresa = (E.campos.empresa || '').trim(), ramo = (E.campos.ramo || '').trim(), cidade = (E.campos.cidade || '').trim();
    if (empresa || ramo || cidade) emp.push('*Empresa:* ' + [empresa, ramo && (empresa ? '(' + ramo + ')' : ramo)].filter(Boolean).join(' ') + (cidade ? ', ' + cidade : ''));
    if (E.prazo) emp.push('*Prazo:* ' + E.prazo);
    if (E.investimento) emp.push('*Investimento para começar:* ' + E.investimento);
    if (emp.length) L.push('');
    L = L.concat(emp);
    var nome = (E.campos.nome || '').trim();
    L.push('', nome ? 'Meu nome é ' + nome + '.' : 'Pode me ajudar a montar?');
    return L.join('\n');
  }

  function linkWa(c) { return 'https://wa.me/' + D.whatsapp + '?text=' + encodeURIComponent(mensagem(c)); }

  /* ---------------- atualizar tudo ---------------- */
  var ultimoTotal = '';
  var ultimoN = E.itens.length;
  function atualizar(animar) {
    var c = calcular();
    var n = E.itens.length;

    $$('[data-objetivo]').forEach(function (b) { b.setAttribute('aria-checked', String(b.getAttribute('data-objetivo') === E.objetivo)); });
    $$('[data-servico]').forEach(function (b) { b.setAttribute('aria-pressed', String(E.itens.indexOf(b.getAttribute('data-servico')) >= 0)); });
    $$('[data-hoje-op]').forEach(function (b) { b.setAttribute('aria-pressed', String(E.hoje.indexOf(b.getAttribute('data-hoje-op')) >= 0)); });
    $$('[data-prazo-op]').forEach(function (b) { b.setAttribute('aria-checked', String(b.getAttribute('data-prazo-op') === E.prazo)); });
    $$('[data-invest-op]').forEach(function (b) { b.setAttribute('aria-checked', String(b.getAttribute('data-invest-op') === E.investimento)); });

    /* um só ponto de Tab por grupo de escolha única (as setas andam dentro) */
    $$('[role="radiogroup"]').forEach(function (g) {
      var ops = $$('[role="radio"]', g);
      var marcado = ops.filter(function (b) { return b.getAttribute('aria-checked') === 'true'; })[0] || ops[0];
      ops.forEach(function (b) { b.setAttribute('tabindex', b === marcado ? '0' : '-1'); });
    });

    /* sugestão do objetivo */
    var caixa = $('[data-sugestao]'), o = E.objetivo ? objPorId[E.objetivo] : null;
    if (o && o.sug.length) {
      var falta = o.sug.filter(function (id) { return E.itens.indexOf(id) < 0; });
      caixa.hidden = false;
      $('[data-sugestao-texto]').innerHTML = 'Para isso, costuma entrar: <b>' + o.sug.map(function (id) { return esc(CURTO[id]); }).join(', ') + '</b>.';
      var bt = $('[data-sugestao-bt]');
      bt.disabled = !falta.length;
      bt.textContent = falta.length ? 'Colocar na mesa' : 'Já está na mesa';
    } else caixa.hidden = true;

    desenharMesa(animar);

    /* total */
    var txt = totalTexto(c.total);
    var partes = txt.split(' + ');
    var valor = $('[data-total]'), mes = $('[data-total-mes]');
    if (!c.total.once && c.total.mes) { valor.textContent = partes[0]; mes.textContent = ''; }
    else { valor.textContent = partes[0]; mes.textContent = partes[1] ? '+ ' + partes[1] : ''; }
    if (txt !== ultimoTotal && ultimoTotal && MOVE) {
      var tot = $('.total'); tot.classList.remove('is-bate'); void tot.offsetWidth; tot.classList.add('is-bate');
    }
    ultimoTotal = txt;

    $('[data-contagem]').innerHTML = 'Seu projeto' + (n ? '<small>' + n + (n > 1 ? ' peças' : ' peça') + '</small>' : '<small>ainda vazio</small>');

    /* pacote formado */
    var pac = $('[data-pacote]');
    $$('[data-peca]', pilha).forEach(function (el) { el.classList.remove('peca--pacote'); });
    if (c.pacotes.length) {
      pac.hidden = false;
      pac.innerHTML = c.pacotes.map(function (x) {
        x.pk.servicos.forEach(function (id) { var el = $('[data-peca="' + id + '"]', pilha); if (el) el.classList.add('peca--pacote'); });
        var economia = x.antes.once - x.pk.preco.inicial;
        return 'Essas peças formam o <b>pacote ' + esc(x.pk.nome) + '</b>: ' + totalTexto({ once: x.pk.preco.inicial, mes: x.pk.preco.mensal }) +
          (economia > 0 ? ', ' + brl(economia) + ' a menos na entrada.' : '.');
      }).join('<br>');
    } else pac.hidden = true;

    /* ficha */
    var ficha = [];
    if (o) ficha.push(['Objetivo', o.nome]);
    if ((E.campos.empresa || '').trim()) ficha.push(['Empresa', E.campos.empresa.trim()]);
    if (E.prazo) ficha.push(['Prazo', E.prazo]);
    if (E.investimento) ficha.push(['Investimento', E.investimento]);
    $('[data-ficha]').innerHTML = ficha.map(function (f) { return '<li>' + f[0] + ': <b>' + esc(f[1]) + '</b></li>'; }).join('');

    /* gaveta do celular */
    var cresceu = n > ultimoN;
    ultimoN = n;
    $('[data-mini]').innerHTML = E.itens.slice(-5).map(function (id, i, arr) {
      var cat = porId[id].categoria;
      var cl = (cat === 'marketing' ? 'm' : cat === 'automacao' ? 'a' : '') + (cresceu && animar && MOVE && i === arr.length - 1 ? ' is-nova' : '');
      return '<i class="' + cl + '"></i>';
    }).join('');
    $('[data-resumo-curto]').innerHTML = n
      ? n + (n > 1 ? ' peças' : ' peça') + ' · <b>a partir de ' + esc(txt) + '</b>'
      : 'Seu projeto está vazio';

    /* links */
    var href = linkWa(c);
    $('[data-enviar]').href = href;
    $('[data-reserva]').href = href;
    var vazioEnvio = !n && !E.objetivo;
    $('[data-enviar]').classList.toggle('is-vazio', vazioEnvio);
    $('[data-enviar]').setAttribute('aria-disabled', String(vazioEnvio));
    $('[data-enviar-rotulo]').textContent = vazioEnvio ? 'Escolha a primeira peça' : 'Levar para o WhatsApp';
  }

  /* ---------------- etapas ---------------- */
  var passos = $$('[data-passo]');
  var colunaPassos = $('.passos');
  function ir(n, foco) {
    n = Math.max(0, Math.min(passos.length - 1, n));
    var mudou = n !== E.passo;
    E.passo = n;
    passos.forEach(function (p, i) {
      p.hidden = i !== n;
      p.classList.toggle('is-atual', i === n);
      if (i === n && mudou && MOVE) { p.classList.remove('is-entrando'); void p.offsetWidth; p.classList.add('is-entrando'); }
    });
    $$('.trilho__passo').forEach(function (li, i) {
      li.classList.toggle('is-atual', i === n);
      li.classList.toggle('is-feito', i < n);
      var b = li.querySelector('button');
      if (i === n) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    });
    $('[data-voltar]').hidden = n === 0;
    $('[data-seguir-rotulo]').textContent = n === passos.length - 1 ? 'Levar para o WhatsApp' : 'Continuar';
    $('[data-seguir]').classList.toggle('is-enviar', n === passos.length - 1);
    if (n === 1) montarFrentes();
    salvar(); atualizar();
    if (mudou) {
      colunaPassos.scrollTop = 0;
      if (innerWidth <= 900) scrollTo({ top: 0, behavior: MOVE ? 'smooth' : 'auto' });
      if (foco !== false) {
        var t = passos[n].querySelector('.passo__titulo');
        t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true });
      }
    }
  }

  /* ---------------- cliques ---------------- */
  document.addEventListener('click', function (e) {
    var t = e.target.closest('button, a');
    if (!t) return;

    if (t.hasAttribute('data-objetivo')) {
      var id = t.getAttribute('data-objetivo');
      E.objetivo = E.objetivo === id ? null : id;
      salvar(); atualizar(); return;
    }
    if (t.hasAttribute('data-sugestao-bt')) {
      var falta = objPorId[E.objetivo].sug.filter(function (s) { return E.itens.indexOf(s) < 0; });
      E.itens = E.itens.concat(falta);
      salvar(); atualizar({ atraso: 140, ordem: falta }); return;
    }
    if (t.hasAttribute('data-servico')) {
      var s = t.getAttribute('data-servico'), k = E.itens.indexOf(s);
      if (k >= 0) E.itens.splice(k, 1); else E.itens.push(s);
      salvar(); atualizar({ atraso: 0, ordem: [s] }); return;
    }
    if (t.hasAttribute('data-tirar')) {
      var r = t.getAttribute('data-tirar');
      E.itens = E.itens.filter(function (x) { return x !== r; });
      salvar(); atualizar({ atraso: 0, ordem: [] }); return;
    }
    if (t.hasAttribute('data-hoje-op')) {
      var h = t.getAttribute('data-hoje-op'), j = E.hoje.indexOf(h);
      if (j >= 0) E.hoje.splice(j, 1);
      else {
        if (h === 'Nada ainda') E.hoje = [];
        else E.hoje = E.hoje.filter(function (x) { return x !== 'Nada ainda'; });
        E.hoje.push(h);
      }
      salvar(); atualizar(); return;
    }
    if (t.hasAttribute('data-prazo-op')) { var p = t.getAttribute('data-prazo-op'); E.prazo = E.prazo === p ? null : p; salvar(); atualizar(); return; }
    if (t.hasAttribute('data-invest-op')) { var v = t.getAttribute('data-invest-op'); E.investimento = E.investimento === v ? null : v; salvar(); atualizar(); return; }

    if (t.closest('[data-ir]')) { ir(+t.closest('[data-ir]').getAttribute('data-ir')); return; }
    if (t.hasAttribute('data-voltar')) { ir(E.passo - 1); return; }
    if (t.hasAttribute('data-seguir')) {
      if (E.passo === passos.length - 1) enviar();
      else ir(E.passo + 1);
      return;
    }
    if (t.hasAttribute('data-alca')) { gaveta(!mesa.classList.contains('is-aberta')); return; }
    if (t.hasAttribute('data-enviar')) {
      e.preventDefault();
      if (t.getAttribute('aria-disabled') === 'true') { gaveta(false); ir(E.objetivo ? 1 : 0); return; }
      enviar(); return;
    }
    if (t.hasAttribute('data-reserva')) { medir('comecar-projeto-reserva'); return; }
    if (t.hasAttribute('data-editar')) { fecharPronto(); return; }
  });

  /* setas do teclado nos grupos de escolha única */
  document.addEventListener('keydown', function (e) {
    var b = e.target.closest && e.target.closest('[role="radio"]');
    if (!b) return;
    var k = e.key, d = (k === 'ArrowDown' || k === 'ArrowRight') ? 1 : (k === 'ArrowUp' || k === 'ArrowLeft') ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    var grupo = $$('[role="radio"]', b.parentNode);
    var prox = grupo[(grupo.indexOf(b) + d + grupo.length) % grupo.length];
    prox.focus(); prox.click();
  });

  /* gaveta (celular) */
  var mesa = $('[data-mesa]');
  function gaveta(abrir) {
    mesa.classList.toggle('is-aberta', abrir);
    $('[data-alca]').setAttribute('aria-expanded', String(abrir));
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if (!$('[data-pronto]').hidden) fecharPronto(); else gaveta(false); }
  });

  function erroNome(sim) {
    $('[data-erro="nome"]').hidden = !sim;
    $('[data-campo="nome"]').closest('.campo').classList.toggle('is-erro', sim);
    $('[data-campo="nome"]').setAttribute('aria-invalid', String(sim));
  }

  function medir(origem) {
    if (typeof window.gtag === 'function') {
      window.gtag('event', 'click_whatsapp', { pagina: location.pathname, origem: origem, pecas: E.itens.length, objetivo: E.objetivo || 'nenhum' });
    }
  }

  /* ---------------- envio: a pilha encolhe e voa ---------------- */
  var enviando = false;
  function enviar() {
    if (enviando) return;
    if (!(E.campos.nome || '').trim()) {
      gaveta(false);
      ir(passos.length - 1, false);
      erroNome(true);
      var campo = $('[data-campo="nome"]');
      campo.focus();
      if (innerWidth <= 900) campo.scrollIntoView({ block: 'center', behavior: MOVE ? 'smooth' : 'auto' });
      return;
    }
    var c = calcular();
    var href = linkWa(c);
    medir(ORIGEM);
    enviando = true;
    var precisaAbrir = innerWidth <= 900 && !mesa.classList.contains('is-aberta') && E.itens.length && MOVE;
    if (precisaAbrir) gaveta(true);
    new Promise(function (ok) { setTimeout(ok, precisaAbrir ? 420 : 0); }).then(function () {
      if (precisaAbrir) pilha.scrollTop = 0;
      return animarEnvio(c);
    }).then(function () {
      avisoPronto(abrir(href));
      setTimeout(function () {
        $('[data-voo]').classList.remove('is-ativo');
        $('[data-voo-bloco]').innerHTML = '';
        $('[data-pronto]').hidden = false;
        $('[data-reserva]').focus({ preventScroll: true });
        enviando = false;
      }, 700);
    });
  }

  /* devolve false quando o navegador barra a janela nova (Safari e Firefox
     costumam barrar, porque ela abre depois da animação e não no clique) */
  function abrir(href) {
    var toque = matchMedia('(hover: none) and (pointer: coarse)').matches;
    if (toque) { location.href = href; return true; }
    var w = window.open(href, '_blank');
    if (w) { try { w.opener = null; } catch (e) { } }
    return !!w;
  }

  /* o painel final avisa quando a janela não abriu sozinha */
  var TXT_PRONTO = {
    titulo: $('#pronto-titulo').textContent,
    texto: $('[data-pronto-texto]').textContent
  };
  function avisoPronto(abriu) {
    $('#pronto-titulo').textContent = abriu ? TXT_PRONTO.titulo : 'Falta só abrir o WhatsApp.';
    $('[data-pronto-texto]').textContent = abriu ? TXT_PRONTO.texto
      : 'O navegador segurou a janela nova. Use o botão abaixo: a sua mensagem já vai pronta.';
  }

  function fecharPronto() { $('[data-pronto]').hidden = true; }

  function animarEnvio(c) {
    var voo = $('[data-voo]'), bloco = $('[data-voo-bloco]'), alvo = $('[data-voo-alvo]'), texto = $('[data-voo-texto]');
    voo.classList.add('is-ativo');
    if (!MOVE || !voo.animate) return new Promise(function (ok) { setTimeout(ok, 150); });

    var aberta = innerWidth > 900 || mesa.classList.contains('is-aberta');
    var origem = aberta ? $$('[data-peca]', pilha).filter(function (el) { return !el.classList.contains('is-saindo'); }) : [];
    var ref = aberta ? (origem.length ? null : $('.base').getBoundingClientRect()) : $('[data-alca]').getBoundingClientRect();

    /* cópias das peças no lugar exato onde estão */
    var copias = origem.map(function (el) {
      var r = el.getBoundingClientRect();
      var cp = el.cloneNode(true);
      cp.classList.remove('is-nova', 'is-saindo');
      cp.style.cssText = 'position:absolute;left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;height:' + r.height + 'px;min-height:0;margin:0;';
      bloco.appendChild(cp);
      return { el: cp, r: r };
    });
    origem.forEach(function (el) { el.style.visibility = 'hidden'; });

    /* ponto de encontro: o meio da pilha */
    var cx, cy;
    if (copias.length) {
      var top = Math.min.apply(null, copias.map(function (x) { return x.r.top; }));
      var bot = Math.max.apply(null, copias.map(function (x) { return x.r.bottom; }));
      var lef = Math.min.apply(null, copias.map(function (x) { return x.r.left; }));
      var rig = Math.max.apply(null, copias.map(function (x) { return x.r.right; }));
      cx = (lef + rig) / 2; cy = (top + bot) / 2;
    } else { cx = ref.left + ref.width / 2; cy = ref.top + ref.height / 2; }

    var EO = 'cubic-bezier(0.22, 1, 0.36, 1)', EIO = 'cubic-bezier(0.76, 0, 0.24, 1)';

    /* 1 · as peças se juntam num bloco só */
    copias.forEach(function (x, i) {
      var dx = cx - (x.r.left + x.r.width / 2), dy = cy - (x.r.top + x.r.height / 2) + (i - (copias.length - 1) / 2) * 6;
      x.el.animate([
        { transform: 'none', opacity: 1 },
        { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + Math.min(1, 300 / x.r.width) + ', 0.16)', opacity: 1, offset: 0.8 },
        { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + Math.min(1, 300 / x.r.width) + ', 0.16)', opacity: 0 }
      ], { duration: 560, delay: i * 30, easing: EIO, fill: 'forwards' });
    });

    /* 2 · o bloco vira a mensagem do WhatsApp */
    var n = E.itens.length;
    var balao = document.createElement('div');
    balao.className = 'voo__balao';
    balao.innerHTML = '<span>Olá! Montei meu projeto no site da Amarus Freire.' + (n ? ' ' + n + (n > 1 ? ' peças' : ' peça') + ', a partir de ' + esc(totalTexto(c.total)) + '.' : '') + '</span>' +
      '<small>agora <svg viewBox="0 0 18 11" aria-hidden="true"><path d="M1 6l3.2 3.2L11 2M7 9.2 8 10l7-8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></small>';
    bloco.appendChild(balao);
    var bw = 300, bh = balao.offsetHeight;
    var bx = cx - bw / 2, by = cy - bh / 2;
    balao.style.left = bx + 'px'; balao.style.top = by + 'px';

    var ar = alvo.getBoundingClientRect();
    var ax = ar.left + ar.width / 2, ay = ar.top + ar.height / 2;
    var dx = ax - (bx + bw / 2), dy = ay - (by + bh / 2);

    var fBalao = balao.animate([
      { transform: 'scale(0.5, 0.2)', opacity: 0, borderRadius: '14px' },
      { transform: 'scale(1)', opacity: 1, offset: 0.24 },
      { transform: 'scale(1)', opacity: 1, offset: 0.6 },
      /* 3 · encolhe e vai para o WhatsApp */
      { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(0.12)', opacity: 0.2 }
    ], { duration: 1500, delay: copias.length ? 420 : 80, easing: EO, fill: 'forwards' });

    alvo.animate([
      { opacity: 0, transform: 'scale(0.4)' },
      { opacity: 1, transform: 'scale(1)' }
    ], { duration: 500, delay: 900, easing: EO, fill: 'forwards' });
    alvo.animate([
      { transform: 'scale(1)' }, { transform: 'scale(1.14)' }, { transform: 'scale(1)' }
    ], { duration: 420, delay: (copias.length ? 420 : 80) + 1460, easing: EO, composite: 'add' });
    texto.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 400, delay: 1300, easing: EO, fill: 'forwards' });

    return fBalao.finished.then(function () {
      return new Promise(function (ok) { setTimeout(ok, 380); });
    }).then(function () {
      origem.forEach(function (el) { el.style.visibility = ''; });
      alvo.getAnimations().forEach(function (a) { a.cancel(); });
      texto.getAnimations().forEach(function (a) { a.cancel(); });
    });
  }

  /* ---------------- início ---------------- */
  ir(E.passo || 0, false);
  atualizar();
})();
