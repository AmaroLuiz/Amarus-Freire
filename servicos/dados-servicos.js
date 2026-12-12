// =====================================================================
// PREÇOS FICTÍCIOS — revisar antes de publicar
// Todos os valores em reais (R$). Procure por "preco:" para achar cada um.
// =====================================================================
/* =====================================================================
   DADOS DOS SERVIÇOS — Amarus Freire
   ---------------------------------------------------------------------
   Este é o único lugar onde ficam os textos, os preços, os pacotes e os
   planos da seção /servicos/. As páginas são geradas a partir dele:

       node servicos/gerar.mjs

   O comando reescreve todos os index.html de /servicos/. Depois de
   editar este arquivo, rode o comando de novo.

   COMO É CADA SERVIÇO
     id            nome curto sem acento; vira o endereço da página
                   (/servicos/<categoria>/<id>/). Não troque depois de
                   publicado, porque quebra links.
     categoria     'software' | 'marketing' | 'automacao'
     nome          nome que aparece grande
     selos         'prioridade' (⭐) e/ou 'novo' (🆕). Pode ficar [].
     peso          ordem de destaque: 3 = prioridade máxima, 2 = vitrine,
                   1 = normal, 0 = sem destaque (fim da lista, fora do
                   índice e dos pacotes)
     resumo        frase curta da linha da lista
     promessa      a promessa em uma linha, no topo da página
     paraQuem      para quem é (linguagem de dono de empresa)
     problema      o problema que resolve
     inclui        entregáveis concretos
     formatos      (opcional) variações do serviço com preço próprio
     etapas        as 4 etapas da casa aplicadas a este serviço
     demo          que demonstração a página mostra (ver gerar.mjs)
     preco         inicial      valor "a partir de"
                   recorrente   true quando o valor é cobrado por período
                   periodo      'mes' | null
                   unidade      (opcional) "por vídeo", "por produto"...
                   implantacao  (opcional) valor único de entrada de um
                                serviço recorrente
                   mensalidade  (opcional) valor mensal opcional de um
                                serviço de pagamento único
     foto          (opcional) foto real em /quem-somos/img/servicos/<base>-400|<largura>.webp
     foto          (opcional) foto real: /quem-somos/img/servicos/<base>-400 e -<largura> (.webp e .avif)
     combinaCom    ids de 2 ou 3 serviços que andam junto (semente do
                   futuro montador de pacotes)
     perguntas     3 ou 4 perguntas rápidas deste serviço
     seo           title e description da página

   Textos marcados "TODO: confirmar" precisam da revisão do dono.
   ===================================================================== */

(function (raiz) {

  var SERVICOS = {

    whatsapp: '5544920011084',
    site: 'https://amarusfreire.com.br',

    /* ---------------------------------------------------------------
       CATEGORIAS
       --------------------------------------------------------------- */
    categorias: [
      {
        id: 'software',
        nome: 'Software',
        numero: '01',
        frase: 'Sites e sistemas com cara de empresa grande.',
        titulo: ['Software sob medida', 'para quem cansou', 'de improviso.'],
        intro: 'Site que vende, sistema que organiza, 3D que faz o cliente parar o dedo. Feito do zero para a sua empresa, com código que é seu.',
        etapas: {
          diagnostico: 'Entendemos como sua empresa vende e trabalha hoje: o que já existe, onde trava, o que o cliente procura.',
          estrategia: 'Desenhamos telas, páginas e tecnologia antes de programar. Você aprova o plano e o valor por etapa.',
          desenvolvimento: 'Construímos em ciclos curtos, com link de teste para você mexer em cada entrega.',
          otimizacao: 'No ar, acompanhamos velocidade, erros e uso real, e seguimos evoluindo no plano mensal.'
        },
        // Detalhe das etapas para a versão empilhada (cartões que se encaixam
        // na rolagem, como na página inicial). Opcional por categoria.
        etapasDetalhe: {
          diagnostico: { tag: 'Onde tudo começa a fazer sentido', itens: ['Conversa com quem usa no dia a dia', 'Levantamento do que já existe', 'Onde o processo trava', 'O que o seu cliente procura'] },
          estrategia: { tag: 'O plano antes do código', itens: ['Telas e páginas desenhadas', 'Escolha da tecnologia', 'Escopo dividido em entregas', 'Valor fechado por etapa'] },
          desenvolvimento: { tag: 'Onde a ideia ganha forma', itens: ['Entregas em ciclos curtos', 'Link de teste a cada ciclo', 'Ajustes com você junto', 'Testes no computador e no celular'] },
          otimizacao: { tag: 'No ar, e melhorando', itens: ['Velocidade e erros monitorados', 'Backup e segurança em dia', 'Melhorias no plano mensal', 'Suporte pelo WhatsApp'] }
        },
        seo: {
          title: 'Software sob medida em Goioerê, PR | Sites, sistemas e 3D | Amarus Freire',
          description: 'Sites, sistemas web por assinatura, sites 3D imersivos, produtos 3D, landing pages, dashboards e plataformas para pequenas e médias empresas de Goioerê e região. Preços a partir de R$ 1.500.'
        }
      },
      {
        id: 'marketing',
        nome: 'Marketing',
        numero: '02',
        frase: 'Marca que se reconhece de longe e anúncio que se paga.',
        titulo: ['Marketing que', 'aparece, explica', 'e vende.'],
        intro: 'Vídeo em movimento, redes com padrão, anúncio bem mirado e uma marca que parece maior do que a empresa é hoje. Sem post genérico e sem promessa de viral.',
        etapas: {
          diagnostico: 'Olhamos sua marca, suas redes e seus concorrentes da região: onde você aparece e onde some.',
          estrategia: 'Definimos mensagem, público, canais e calendário. Você aprova antes de qualquer peça sair.',
          desenvolvimento: 'Produzimos vídeos, posts, criativos e campanhas, sempre com uma rodada de ajuste combinada.',
          otimizacao: 'Medimos alcance, mensagens e custo por contato todo mês e trocamos o que não funciona.'
        },
        etapasDetalhe: {
          diagnostico: { tag: 'Onde a sua marca aparece, e onde some', itens: ['Suas redes, uma por uma', 'Concorrentes da região', 'Quem é o seu cliente', 'O que já funcionou'] },
          estrategia: { tag: 'A mensagem antes da peça', itens: ['Mensagem e tom de voz', 'Canais e público', 'Calendário do mês', 'Você aprova antes de sair'] },
          desenvolvimento: { tag: 'Onde a marca ganha cara', itens: ['Vídeos, posts e criativos', 'Padrão visual em tudo', 'Uma rodada de ajuste combinada', 'Publicação no dia certo'] },
          otimizacao: { tag: 'Todo mês, medindo', itens: ['Alcance e mensagens', 'Custo por contato', 'Relatório mensal', 'Troca do que não funciona'] }
        },
        seo: {
          title: 'Marketing digital em Goioerê, PR | Vídeo motion, redes e tráfego | Amarus Freire',
          description: 'Vídeos motion e motion 3D, gestão de redes sociais, criação de conteúdo, identidade visual, tráfego pago, Google Business Profile e criativos para empresas de Goioerê e região.'
        }
      },
      {
        id: 'automacao',
        nome: 'Automação',
        numero: '03',
        frase: 'O trabalho repetido passa a se fazer sozinho.',
        titulo: ['Sua equipe para', 'de copiar e colar.', 'O sistema faz.'],
        intro: 'WhatsApp que responde na hora, lead que chega organizado, sistemas que conversam entre si. Automação com n8n e APIs, montada para a rotina da sua empresa.',
        etapas: {
          diagnostico: 'Mapeamos a tarefa repetida: quem faz, quantas vezes, em quais sistemas e onde costuma dar erro.',
          estrategia: 'Desenhamos o fluxo, do gatilho ao resultado, e mostramos o diagrama antes de construir.',
          desenvolvimento: 'Montamos e testamos com dados reais da sua operação, em paralelo com o jeito atual.',
          otimizacao: 'Monitoramos as execuções, avisamos quando algo falha e ajustamos o fluxo conforme a rotina muda.'
        },
        etapasDetalhe: {
          diagnostico: { tag: 'A tarefa que se repete todo dia', itens: ['Quem faz e quantas vezes', 'Em quais sistemas', 'Onde costuma dar erro', 'Quanto tempo isso toma'] },
          estrategia: { tag: 'O fluxo antes da automação', itens: ['Do gatilho ao resultado', 'Diagrama para você aprovar', 'Quais sistemas conversam', 'O que fica com a equipe'] },
          desenvolvimento: { tag: 'Rodando ao lado do jeito atual', itens: ['Montado com dados reais', 'Testado em paralelo', 'Ajustes com a equipe junto', 'Troca quando estiver redondo'] },
          otimizacao: { tag: 'Rodando sozinho, e vigiado', itens: ['Execuções monitoradas', 'Aviso quando algo falha', 'Ajuste quando a rotina muda', 'Suporte pelo WhatsApp'] }
        },
        seo: {
          title: 'Automação para empresas em Goioerê, PR | WhatsApp, n8n e integrações | Amarus Freire',
          description: 'Automação de WhatsApp, leads, processos internos, notificações, integrações entre sistemas e APIs com n8n para pequenas e médias empresas de Goioerê e região.'
        }
      }
    ],

    /* ---------------------------------------------------------------
       SERVIÇOS (a ordem aqui é a ordem das páginas de categoria)
       --------------------------------------------------------------- */
    servicos: [

      /* ======================= SOFTWARE ======================= */
      {
        id: 'sistemas',
        categoria: 'software',
        nome: 'Sistemas web por assinatura',
        selos: ['prioridade'],
        peso: 3,
        resumo: 'O sistema da sua empresa, do seu jeito, por um valor mensal.',
        promessa: 'Um sistema feito para a sua rotina, que evolui todo mês junto com a empresa.',
        paraQuem: 'Para a empresa que roda na planilha, no caderno e no grupo de WhatsApp: pedidos, agenda, estoque, ordens de serviço, cadastro de clientes. Quando cresce, ninguém mais sabe onde está a informação certa.',
        problema: 'Sistema pronto obriga você a trabalhar do jeito dele e cobra por módulo que você nunca usa. Sistema sob medida comprado de uma vez costuma ficar parado no primeiro ano. Na assinatura, você paga por mês, usa desde o início e o sistema continua sendo melhorado.',
        inclui: [
          'Levantamento da rotina e desenho das telas antes de programar',
          'Sistema web que abre no computador e no celular, com login por usuário',
          'Cadastros, relatórios e permissões do jeito que a empresa trabalha',
          'Hospedagem, backup diário e certificado de segurança inclusos',
          'Horas mensais de evolução para novas telas e ajustes',
          'Suporte direto pelo WhatsApp com quem programa',
          'Exportação dos seus dados a qualquer momento'
        ],
        etapas: {
          diagnostico: 'Acompanhamos um dia da sua operação e listamos cada planilha, papel e retrabalho.',
          estrategia: 'Desenhamos as telas principais e definimos o que entra na primeira versão.',
          desenvolvimento: 'Entregamos a primeira versão usável rápido e ligamos sua equipe nela.',
          otimizacao: 'Todo mês, novas telas e ajustes entram com as horas da assinatura.'
        },
        demo: { tipo: 'sistema', variante: 'ordens' },
        preco: { inicial: 590, recorrente: true, periodo: 'mes', implantacao: 2900 },
        combinaCom: ['dashboards', 'automacao-whatsapp', 'processos-internos'],
        perguntas: [
          { p: 'O que acontece se eu cancelar a assinatura?', r: 'Você recebe seus dados exportados em planilha e o sistema fica disponível por 30 dias para a transição. TODO: confirmar regra de cancelamento.' },
          { p: 'Por que assinatura em vez de comprar de uma vez?', r: 'Porque um sistema parado envelhece. Na assinatura, hospedagem, segurança, suporte e melhorias estão no mesmo valor, e o custo de entrada fica muito menor.' },
          { p: 'Quantos usuários posso ter?', r: 'O plano inicial cobre até 5 usuários. Equipes maiores entram com um ajuste no valor mensal, combinado na proposta.' },
          { p: 'Dá para começar pequeno?', r: 'Dá, e é o recomendado. Começamos pelo processo que mais dói e o sistema cresce módulo a módulo.' }
        ],
        seo: {
          title: 'Sistema web por assinatura em Goioerê, PR | Amarus Freire',
          description: 'Sistema sob medida para pedidos, agenda, estoque e ordens de serviço, pago por mês, com hospedagem, suporte e evolução contínua. A partir de R$ 590 por mês.'
        }
      },
      {
        id: 'sites',
        categoria: 'software',
        foto: { base: 'sites', largura: 720, alt: 'Site da AF Arquitetura aberto no celular' },
        nome: 'Sites',
        selos: ['prioridade'],
        peso: 3,
        resumo: 'Site rápido, bonito e achado no Google. Com manutenção mensal.',
        promessa: 'O site que faz o cliente confiar antes de mandar a primeira mensagem.',
        paraQuem: 'Para a empresa que hoje depende só do Instagram, tem um site antigo que ninguém atualiza ou nem tem site. E para quem perde cliente para o concorrente que parece mais profissional, mesmo sem ser.',
        problema: 'O cliente pesquisa antes de chamar. Se encontra um site lento, desatualizado ou nada, ele vai para o próximo. Um site bem feito trabalha 24 horas: explica, convence e leva a pessoa direto para o seu WhatsApp.',
        formatos: [
          { nome: 'Site institucional', texto: 'Até 6 páginas: empresa, serviços, portfólio, contato.', preco: 2400 },
          { nome: 'Site com blog e SEO local', texto: 'Institucional mais blog e páginas por cidade atendida.', preco: 3600 }
        ],
        inclui: [
          'Design exclusivo, sem modelo pronto',
          'Textos escritos com você, pensados para quem procura no Google',
          'Versão para celular feita junto, não adaptada depois',
          'SEO local para Goioerê e as cidades que você atende',
          'Botões e formulários que levam ao seu WhatsApp',
          'Google Analytics e Search Console configurados',
          'Domínio e e-mail profissional orientados na configuração'
        ],
        etapas: {
          diagnostico: 'Conversamos sobre seus clientes, seus concorrentes e o que o site precisa fazer.',
          estrategia: 'Montamos o mapa de páginas e os textos principais para você aprovar.',
          desenvolvimento: 'Desenhamos e programamos, com link de teste para você navegar antes de ir ao ar.',
          otimizacao: 'Com a manutenção mensal, cuidamos de hospedagem, segurança, backups e pequenas mudanças.'
        },
        demo: { tipo: 'projetos' },
        preco: { inicial: 2400, recorrente: false, periodo: null, mensalidade: { valor: 149, rotulo: 'manutenção e hospedagem' } },
        combinaCom: ['google-business', 'identidade-visual', 'trafego-pago'],
        perguntas: [
          { p: 'A manutenção mensal é obrigatória?', r: 'Não. Mas sem ela você mesmo cuida de hospedagem, atualizações e backups. Com ela, o site fica no ar, seguro e com pequenas alterações incluídas.' },
          { p: 'Eu consigo mudar textos e fotos sozinho?', r: 'Pode pedir pelo WhatsApp dentro da manutenção. Se preferir editar sozinho, combinamos um painel simples na proposta.' },
          { p: 'O site fica no meu nome?', r: 'Fica. Domínio, conteúdo e código são da sua empresa. TODO: confirmar.' },
          { p: 'Vocês fazem o site aparecer no Google?', r: 'Entregamos o site preparado para o Google, com SEO local e Search Console. Primeira posição ninguém pode prometer com honestidade; aparecer para quem procura na sua cidade, sim.' }
        ],
        seo: {
          title: 'Criação de sites em Goioerê, PR, com manutenção mensal | Amarus Freire',
          description: 'Sites institucionais rápidos, com design exclusivo, SEO local e WhatsApp, para empresas de Goioerê e região. A partir de R$ 2.400, com manutenção e hospedagem a partir de R$ 149 por mês.'
        }
      },
      {
        id: 'sites-3d',
        categoria: 'software',
        nome: 'Sites 3D imersivos',
        selos: ['novo'],
        peso: 2,
        resumo: 'Um site que o cliente não navega: ele atravessa.',
        promessa: 'Uma experiência em 3D que faz a sua marca parecer do tamanho que ela quer ser.',
        paraQuem: 'Para a empresa que quer ser lembrada: lançamento de produto, empreendimento imobiliário, marca premium, evento. Para quem precisa causar impacto na primeira tela e virar assunto.',
        problema: 'Site comum se parece com todos os outros e é esquecido em segundos. Um site 3D prende a atenção, mostra o produto por todos os ângulos e passa a mensagem de que a sua empresa está um passo à frente.',
        inclui: [
          'Conceito visual e roteiro da experiência',
          'Cena 3D em tempo real que reage à rolagem e ao mouse',
          'Modelos 3D próprios ou otimizados para a web',
          'Versão leve para celular, sem travar',
          'Carregamento progressivo: o texto aparece antes do 3D',
          'Textos, SEO e chamadas para o WhatsApp',
          'Teste em computadores e celulares mais simples'
        ],
        etapas: {
          diagnostico: 'Entendemos o que precisa impressionar: o produto, o espaço ou a própria marca.',
          estrategia: 'Desenhamos o roteiro da rolagem, cena a cena, e você aprova o storyboard.',
          desenvolvimento: 'Modelamos, montamos a cena em Three.js e ajustamos o desempenho aparelho por aparelho.',
          otimizacao: 'Medimos o carregamento real e o tempo na página, e refinamos o que pesa.'
        },
        demo: { tipo: 'cena-3d' },
        preco: { inicial: 6900, recorrente: false, periodo: null, mensalidade: { valor: 199, rotulo: 'manutenção e hospedagem' } },
        combinaCom: ['produtos-3d', 'motion-3d', 'trafego-pago'],
        perguntas: [
          { p: 'Site 3D fica pesado?', r: 'Fica, se for mal feito. Carregamos o 3D só quando ele vai aparecer, usamos modelos otimizados e entregamos uma versão leve para celular.' },
          { p: 'Funciona no celular?', r: 'Funciona. No celular a cena é simplificada, ou vira uma imagem animada nos aparelhos mais fracos, para ninguém ficar esperando.' },
          { p: 'O Google entende um site 3D?', r: 'Entende, porque o texto da página continua sendo texto. O 3D é a camada visual por cima.' },
          { p: 'Preciso ter os modelos 3D prontos?', r: 'Não. Podemos modelar a partir de fotos e medidas, ou otimizar arquivos que você já tenha.' }
        ],
        seo: {
          title: 'Site 3D imersivo e interativo em Goioerê, PR | Amarus Freire',
          description: 'Sites com cenas 3D em tempo real que reagem à rolagem e ao mouse, para lançamentos, marcas premium e empreendimentos. Versão leve para celular. A partir de R$ 6.900.'
        }
      },
      {
        id: 'produtos-3d',
        categoria: 'software',
        nome: 'Produtos em 3D',
        selos: ['novo'],
        peso: 2,
        resumo: 'Seu produto girando na tela, com zoom e troca de cor.',
        promessa: 'O cliente gira, aproxima e escolhe a cor do seu produto antes de comprar.',
        paraQuem: 'Para quem fabrica ou vende produto físico: móveis, embalagens, máquinas, peças, roupas, bebidas. E para quem tem tantas variações de cor e acabamento que a foto não dá conta.',
        problema: 'Foto mostra um ângulo e uma cor. O cliente fica com dúvida e a dúvida vira mensagem, demora ou desistência. Em 3D, ele vê o produto de todos os lados, com o acabamento que quer, no site ou no catálogo.',
        inclui: [
          'Modelagem 3D do produto a partir de fotos, medidas ou projeto',
          'Materiais realistas: madeira, metal, tecido, vidro, fosco',
          'Visualizador com giro, zoom e troca de cor ou material',
          'Arquivo leve, otimizado para carregar rápido na web',
          'Instalação no seu site, loja ou catálogo',
          'Imagens renderizadas em alta para redes e anúncios'
        ],
        etapas: {
          diagnostico: 'Recebemos o produto, as fotos ou o projeto e listamos as variações que importam.',
          estrategia: 'Definimos nível de detalhe, materiais e as opções que o cliente vai poder trocar.',
          desenvolvimento: 'Modelamos, texturizamos e montamos o visualizador, com aprovação a cada passo.',
          otimizacao: 'Medimos o peso e o carregamento e ajustamos para rodar liso no celular.'
        },
        demo: { tipo: 'produto-3d' },
        preco: { inicial: 2900, recorrente: false, periodo: null, unidade: 'por produto' },
        combinaCom: ['sites-3d', 'ecommerce', 'motion-3d'],
        perguntas: [
          { p: 'Preciso mandar o produto para vocês?', r: 'Nem sempre. Com boas fotos de vários ângulos e as medidas, conseguimos modelar. Para peças complexas, combinamos uma visita, já que estamos em Goioerê.' },
          { p: 'Posso usar o modelo em outros lugares?', r: 'Pode. O arquivo é seu e serve para site, catálogo, apresentação e imagens para anúncio.' },
          { p: 'Quantas cores e materiais posso mostrar?', r: 'Quantos o produto tiver. O preço inicial cobre até 4 variações; acima disso entra na proposta.' }
        ],
        seo: {
          title: 'Modelagem e visualizador 3D de produtos para web | Amarus Freire',
          description: 'Modelagem 3D de produtos com visualizador interativo: giro, zoom e troca de cor e material, para sites, lojas e catálogos. Goioerê, PR. A partir de R$ 2.900 por produto.'
        }
      },
      {
        id: 'landing-pages',
        categoria: 'software',
        foto: { base: 'formularios', largura: 720, alt: 'Formulário de orçamento no celular, com nome, telefone e veículo, que manda o pedido para o WhatsApp' },
        nome: 'Landing pages',
        selos: [],
        peso: 1,
        resumo: 'Uma página, uma oferta, um botão. Feita para converter.',
        promessa: 'Uma página com um único trabalho: transformar visita em conversa.',
        paraQuem: 'Para quem vai anunciar uma oferta, lançar um produto, abrir inscrições ou captar contatos para um serviço específico.',
        problema: 'Mandar o anúncio para a página inicial do site ou para o perfil do Instagram dispersa o cliente. A landing page tem um assunto só e um caminho só até o WhatsApp ou o formulário.',
        inclui: [
          'Estrutura de página de venda: promessa, prova, oferta, objeções, chamada',
          'Textos persuasivos escritos para a oferta',
          'Design exclusivo e rápido no celular',
          'Formulário ou botão de WhatsApp com mensagem pronta',
          'Pixel do Meta e Google Analytics instalados',
          'Uma variação de título para teste A/B'
        ],
        etapas: {
          diagnostico: 'Entendemos a oferta, o público e de onde vem o tráfego.',
          estrategia: 'Escrevemos a página inteira em texto antes de desenhar.',
          desenvolvimento: 'Desenhamos, programamos e testamos o caminho até a conversão.',
          otimizacao: 'Com o anúncio rodando, comparamos versões e ajustamos o que trava.'
        },
        demo: { tipo: 'landing' },
        preco: { inicial: 1500, recorrente: false, periodo: null, mensalidade: { valor: 89, rotulo: 'hospedagem e ajustes' } },
        combinaCom: ['trafego-pago', 'criativos', 'automacao-leads'],
        perguntas: [
          { p: 'Qual a diferença entre landing page e site?', r: 'O site apresenta a empresa inteira. A landing page vende uma coisa só e tira todas as distrações do caminho.' },
          { p: 'Posso usar a mesma página para várias campanhas?', r: 'Pode, trocando título e oferta. Para ofertas muito diferentes, vale uma página para cada.' },
          { p: 'Vocês escrevem os textos?', r: 'Escrevemos. Você revisa e aprova antes de desenhar.' }
        ],
        seo: {
          title: 'Landing page para anúncios em Goioerê, PR | Amarus Freire',
          description: 'Landing pages com texto persuasivo, design rápido no celular e WhatsApp com mensagem pronta, feitas para converter tráfego pago. A partir de R$ 1.500.'
        }
      },
      {
        id: 'dashboards',
        categoria: 'software',
        foto: { base: 'sistemas', largura: 720, alt: 'Painel de métricas com visualizações, curtidas, comentários e compartilhamentos do período' },
        nome: 'Dashboards',
        selos: [],
        peso: 1,
        resumo: 'Os números da empresa numa tela só, atualizados sozinhos.',
        promessa: 'Abra uma tela e saiba como a empresa está, sem montar planilha.',
        paraQuem: 'Para o dono que decide no feeling porque os números estão espalhados entre sistema, planilha, banco e redes, e juntar tudo leva um dia inteiro.',
        problema: 'Relatório que precisa ser montado à mão chega atrasado ou não chega. O dashboard puxa os dados das fontes, atualiza sozinho e mostra o que importa: venda, margem, estoque, metas.',
        inclui: [
          'Definição dos indicadores que realmente importam para o negócio',
          'Conexão com sistema, planilhas, banco de dados ou APIs',
          'Painel web com gráficos, filtros e comparação por período',
          'Acesso por login no computador e no celular',
          'Atualização automática dos dados',
          'Alertas quando um número sai do esperado'
        ],
        etapas: {
          diagnostico: 'Listamos as perguntas que você faz toda semana e onde estão as respostas.',
          estrategia: 'Escolhemos os indicadores e desenhamos o painel em papel antes de conectar.',
          desenvolvimento: 'Conectamos as fontes, montamos os gráficos e validamos os números com você.',
          otimizacao: 'Ajustamos indicadores e alertas conforme o painel vira rotina.'
        },
        demo: { tipo: 'sistema', variante: 'dashboard' },
        preco: { inicial: 2900, recorrente: false, periodo: null, mensalidade: { valor: 190, rotulo: 'hospedagem e atualizações' } },
        combinaCom: ['sistemas', 'integracoes', 'notificacoes'],
        perguntas: [
          { p: 'Funciona com o sistema que eu já uso?', r: 'Na maioria dos casos, sim: por API, exportação automática ou banco de dados. Confirmamos no diagnóstico.' },
          { p: 'Por que não usar o Power BI?', r: 'Dá para usar, e fazemos se fizer sentido. Um painel próprio sai mais simples para a equipe e não cobra licença por usuário.' },
          { p: 'Os dados ficam seguros?', r: 'Ficam em servidor com acesso por login e permissão por usuário. Cada pessoa vê só o que precisa.' }
        ],
        seo: {
          title: 'Dashboard de indicadores para empresas | Goioerê, PR | Amarus Freire',
          description: 'Painéis web com vendas, estoque, margem e metas atualizados automaticamente a partir do seu sistema e planilhas. A partir de R$ 2.900.'
        }
      },
      {
        id: 'plataformas',
        categoria: 'software',
        nome: 'Plataformas web',
        selos: [],
        peso: 1,
        resumo: 'O seu produto digital: área de cliente, portal, marketplace.',
        promessa: 'Do rascunho ao produto digital no ar, com quem programa sentado com você.',
        paraQuem: 'Para quem quer lançar um produto digital: área do cliente, portal de parceiros, sistema para vender como assinatura, marketplace regional, plataforma de cursos.',
        problema: 'Uma plataforma tem muita peça: cadastro, pagamento, permissões, painel, e-mails. Sem método, o projeto atrasa e estoura o orçamento. Começamos pelo mínimo que já gera valor e crescemos a partir do uso real.',
        inclui: [
          'Oficina de produto para definir a primeira versão',
          'Protótipo navegável antes do código',
          'Cadastro, login, perfis e permissões',
          'Pagamentos e assinaturas, quando houver',
          'Painel administrativo para sua equipe',
          'Infraestrutura preparada para crescer',
          'Documentação técnica entregue com o código'
        ],
        etapas: {
          diagnostico: 'Validamos a ideia: quem usa, o que paga e o que precisa existir no primeiro dia.',
          estrategia: 'Prototipamos as telas e fatiamos o produto em entregas que já funcionam sozinhas.',
          desenvolvimento: 'Construímos em ciclos de duas semanas, com demonstração ao fim de cada um.',
          otimizacao: 'Com usuários reais, priorizamos o que eles usam e cortamos o que ninguém toca.'
        },
        demo: { tipo: 'sistema', variante: 'plataforma' },
        preco: { inicial: 12900, recorrente: false, periodo: null, mensalidade: { valor: 490, rotulo: 'infraestrutura e evolução' } },
        combinaCom: ['sistemas', 'integracao-apis', 'sites'],
        perguntas: [
          { p: 'Vocês assinam contrato de confidencialidade?', r: 'Assinamos. A ideia é sua e fica protegida desde a primeira conversa.' },
          { p: 'O código fica comigo?', r: 'Fica. Repositório, documentação e acessos são entregues para você. TODO: confirmar.' },
          { p: 'Dá para lançar por partes?', r: 'É o que recomendamos: uma primeira versão enxuta no ar, e o resto guiado pelo uso.' }
        ],
        seo: {
          title: 'Desenvolvimento de plataforma web e SaaS | Goioerê, PR | Amarus Freire',
          description: 'Plataformas web, portais, áreas de cliente e produtos por assinatura, do protótipo ao lançamento, com código entregue para você. A partir de R$ 12.900.'
        }
      },
      {
        id: 'ecommerce',
        categoria: 'software',
        foto: { base: 'catalogo', largura: 720, alt: 'Catálogo de obras do site Japa Arte no celular, com a escultura de uma garça feita de vergalhão' },
        nome: 'E-commerce',
        selos: [],
        peso: 0,
        resumo: 'Loja virtual com catálogo, carrinho, frete e pagamento.',
        promessa: 'Sua loja aberta 24 horas, com pagamento e frete resolvidos.',
        paraQuem: 'Para lojas físicas que querem vender para fora da cidade e para marcas que vendem só por direct e precisam de um carrinho de verdade.',
        problema: 'Vender pelo WhatsApp tem limite: cada pedido é uma conversa, cada pagamento é um comprovante. A loja virtual organiza catálogo, estoque, pagamento e frete, e o pedido chega pronto.',
        inclui: [
          'Loja com catálogo, busca, carrinho e checkout',
          'Pix, cartão e boleto',
          'Cálculo de frete e retirada na loja',
          'Cadastro dos primeiros produtos',
          'Painel para gerenciar pedidos e estoque',
          'Treinamento da equipe'
        ],
        etapas: {
          diagnostico: 'Entendemos catálogo, estoque, frete e formas de pagamento.',
          estrategia: 'Escolhemos a plataforma certa para o tamanho da operação.',
          desenvolvimento: 'Montamos a loja, cadastramos produtos e testamos compras de ponta a ponta.',
          otimizacao: 'Acompanhamos carrinhos abandonados e conversão, e ajustamos.'
        },
        demo: { tipo: 'loja' },
        preco: { inicial: 5900, recorrente: false, periodo: null, mensalidade: { valor: 249, rotulo: 'manutenção' } },
        combinaCom: ['produtos-3d', 'trafego-pago', 'automacao-whatsapp'],
        perguntas: [
          { p: 'Qual plataforma vocês usam?', r: 'Depende do tamanho do catálogo e do orçamento. Pode ser uma plataforma pronta configurada ou uma loja sob medida.' },
          { p: 'Integra com meu sistema de estoque?', r: 'Na maioria dos casos, sim. Verificamos no diagnóstico.' },
          { p: 'Quem cadastra os produtos?', r: 'Cadastramos os primeiros e treinamos sua equipe para o resto.' }
        ],
        seo: {
          title: 'Loja virtual e e-commerce em Goioerê, PR | Amarus Freire',
          description: 'Lojas virtuais com catálogo, Pix, cartão, frete e painel de pedidos para empresas de Goioerê e região. A partir de R$ 5.900.'
        }
      },

      /* ======================= MARKETING ======================= */
      {
        id: 'motion',
        categoria: 'marketing',
        nome: 'Vídeos motion',
        selos: ['prioridade', 'novo'],
        peso: 3,
        resumo: 'Texto, marca e ideia em movimento. Para parar o dedo no feed.',
        promessa: 'Em 15 segundos, a sua ideia em movimento, clara e com cara de marca grande.',
        paraQuem: 'Para quem precisa explicar um serviço, lançar um produto ou chamar atenção no feed sem gravar com câmera, sem aparecer e sem estúdio.',
        problema: 'Post parado some no feed. Vídeo gravado no celular, sem roteiro, não passa confiança. Motion design junta texto, ícones, marca e ritmo para contar a mensagem em poucos segundos, do jeito que as grandes marcas fazem.',
        inclui: [
          'Roteiro com gancho nos primeiros 2 segundos',
          'Direção de arte com as cores e fontes da sua marca',
          'Animação de texto, ícones, telas e logo',
          'Trilha sonora licenciada e efeitos sonoros',
          'Versões para Reels, Stories, feed e YouTube',
          'Legenda queimada no vídeo, para quem assiste sem som',
          'Duas rodadas de ajuste'
        ],
        etapas: {
          diagnostico: 'Entendemos a mensagem, onde o vídeo vai rodar e quem precisa assistir até o fim.',
          estrategia: 'Escrevemos o roteiro e mostramos quadros-chave do estilo antes de animar.',
          desenvolvimento: 'Animamos, sonorizamos e exportamos em todos os formatos.',
          otimizacao: 'Olhamos retenção e alcance e usamos isso no próximo vídeo.'
        },
        demo: { tipo: 'video', arquivos: ['motion-reel-01', 'motion-reel-02', 'motion-explicativo'] },
        preco: { inicial: 900, recorrente: false, periodo: null, unidade: 'por vídeo de até 30 s' },
        combinaCom: ['trafego-pago', 'gestao-redes', 'motion-3d'],
        perguntas: [
          { p: 'Preciso aparecer no vídeo?', r: 'Não. Motion é feito de texto, formas, telas e marca. Se quiser, misturamos com gravações suas.' },
          { p: 'Tem pacote mensal?', r: 'Tem. A partir de 4 vídeos por mês o valor por vídeo cai. Montamos na proposta.' },
          { p: 'Posso usar o vídeo em anúncio?', r: 'Pode. A trilha é licenciada para uso comercial e entregamos as versões nos formatos de anúncio.' }
        ],
        seo: {
          title: 'Vídeo motion design para Reels e anúncios | Goioerê, PR | Amarus Freire',
          description: 'Vídeos em motion design com roteiro, marca e trilha, para Reels, Stories, anúncios e YouTube. Empresas de Goioerê e região. A partir de R$ 900 por vídeo.'
        }
      },
      {
        id: 'motion-3d',
        categoria: 'marketing',
        nome: 'Vídeos motion 3D',
        selos: ['novo'],
        peso: 2,
        resumo: 'Produto e marca em 3D, com luz e câmera de comercial.',
        promessa: 'O comercial com cara de multinacional, feito para a sua marca.',
        paraQuem: 'Para lançamento de produto, vídeo institucional, abertura de evento ou tela de loja. Para a marca que quer aparecer no nível das grandes.',
        problema: 'Filmar um comercial de produto exige estúdio, luz e equipe. Em 3D, o produto aparece perfeito, em qualquer cenário, girando, explodindo em peças ou mudando de cor, sem sair da tela.',
        inclui: [
          'Roteiro e storyboard das cenas',
          'Modelagem 3D do produto ou do logo',
          'Cenário, luz e materiais realistas',
          'Animação de câmera e de produto',
          'Trilha, efeitos e finalização',
          'Versões vertical e horizontal',
          'Imagens em alta extraídas das cenas'
        ],
        etapas: {
          diagnostico: 'Definimos o que o vídeo precisa provar e onde ele vai passar.',
          estrategia: 'Aprovamos storyboard e estilo de luz e material antes de renderizar.',
          desenvolvimento: 'Modelamos, animamos e renderizamos, com prévias a cada fase.',
          otimizacao: 'Cortamos versões curtas para anúncio a partir do material final.'
        },
        demo: { tipo: 'video', arquivos: ['motion3d-produto', 'motion3d-logo'] },
        preco: { inicial: 2400, recorrente: false, periodo: null, unidade: 'por vídeo de até 20 s' },
        combinaCom: ['produtos-3d', 'sites-3d', 'trafego-pago'],
        perguntas: [
          { p: 'Preciso ter o modelo 3D do produto?', r: 'Não. Modelamos a partir de fotos e medidas. Se você já tiver o arquivo, o valor cai.' },
          { p: 'Dá para reaproveitar o modelo depois?', r: 'Dá. O mesmo modelo serve para novos vídeos, para o site em 3D e para imagens de catálogo.' },
          { p: 'O logo da empresa pode virar 3D?', r: 'Pode, e é um dos pedidos mais comuns: vinheta de abertura para vídeos e telas.' }
        ],
        seo: {
          title: 'Vídeo 3D de produto e logo animado | Goioerê, PR | Amarus Freire',
          description: 'Vídeos em motion 3D com modelagem, luz e câmera de comercial para lançamentos, produtos e marcas. A partir de R$ 2.400 por vídeo.'
        }
      },
      {
        id: 'gestao-redes',
        categoria: 'marketing',
        foto: { base: 'instagram', largura: 720, alt: 'Perfil no Instagram da LUTE Segurança e Automação, de Goioerê, com as postagens fixadas' },
        nome: 'Gestão de redes sociais',
        selos: [],
        peso: 1,
        resumo: 'Perfil com padrão, frequência e resposta. Todo mês.',
        promessa: 'Seu perfil com padrão de marca grande, todo mês, sem você parar o dia para postar.',
        paraQuem: 'Para o dono que posta quando sobra tempo, sem padrão visual, e sente que o perfil não mostra o tamanho real da empresa.',
        problema: 'Perfil abandonado parece empresa fechada. Perfil sem padrão parece amador. A gestão mensal coloca planejamento, constância e identidade no lugar do improviso.',
        inclui: [
          'Planejamento mensal com calendário aprovado por você',
          'Posts, carrosséis e stories com a identidade da marca',
          'Legendas e hashtags escritas para o seu público',
          'Agendamento e publicação',
          'Resposta a comentários em horário comercial',
          'Relatório mensal com o que funcionou'
        ],
        etapas: {
          diagnostico: 'Analisamos seu perfil, seus concorrentes e o que o seu cliente consome.',
          estrategia: 'Definimos linha editorial, frequência e o padrão visual.',
          desenvolvimento: 'Produzimos e publicamos o mês inteiro, com aprovação antecipada.',
          otimizacao: 'Todo mês, o relatório decide o que repetir e o que cortar.'
        },
        demo: { tipo: 'feed' },
        preco: { inicial: 1200, recorrente: true, periodo: 'mes' },
        combinaCom: ['criacao-conteudo', 'motion', 'trafego-pago'],
        perguntas: [
          { p: 'Quantos posts por mês?', r: 'O plano inicial tem 12 publicações no feed e stories semanais. Dá para aumentar.' },
          { p: 'Vocês respondem as mensagens do direct?', r: 'Respondemos comentários. O direct pode entrar no plano ou ser automatizado com a automação de WhatsApp e Instagram.' },
          { p: 'Tem fidelidade?', r: 'O plano é mensal, com aviso de 30 dias para cancelar. TODO: confirmar.' }
        ],
        seo: {
          title: 'Gestão de redes sociais em Goioerê, PR | Amarus Freire',
          description: 'Planejamento, criação, publicação e relatório mensal das redes sociais da sua empresa, com padrão de marca. A partir de R$ 1.200 por mês.'
        }
      },
      {
        id: 'criacao-conteudo',
        categoria: 'marketing',
        foto: { base: 'tiktok', largura: 720, alt: 'Perfil no TikTok com seguidores, curtidas e a lista de vídeos' },
        nome: 'Criação de conteúdo',
        selos: [],
        peso: 1,
        resumo: 'Roteiros, carrosséis e vídeos que ensinam e vendem.',
        promessa: 'Conteúdo que faz o cliente entender por que você cobra o que cobra.',
        paraQuem: 'Para a empresa que já posta, mas não sabe o que dizer, e para quem quer virar referência no seu ramo na região.',
        problema: 'Post de "bom dia" e data comemorativa não vende nada. Conteúdo bom responde as dúvidas que o cliente tem antes de comprar e mostra, sem gritar, que você entende do assunto.',
        inclui: [
          'Pauta mensal com base nas perguntas reais dos seus clientes',
          'Roteiros de Reels para você gravar, com orientação',
          'Carrosséis educativos com design',
          'Edição dos vídeos gravados',
          'Textos para blog ou site, quando fizer sentido',
          'Banco de ideias para os próximos meses'
        ],
        etapas: {
          diagnostico: 'Coletamos com você e com a equipe as perguntas que os clientes mais fazem.',
          estrategia: 'Viramos isso em pautas e formatos, com um calendário.',
          desenvolvimento: 'Escrevemos, desenhamos e editamos; você só grava o que for preciso.',
          otimizacao: 'Vemos o que gerou mensagem e salvamento, e puxamos mais por aí.'
        },
        demo: { tipo: 'pauta' },
        preco: { inicial: 890, recorrente: true, periodo: 'mes' },
        combinaCom: ['gestao-redes', 'motion', 'estrategia-digital'],
        perguntas: [
          { p: 'Eu preciso gravar?', r: 'Para Reels com rosto, sim, e a gente entrega o roteiro e orienta. Carrosséis e vídeos motion não exigem gravação.' },
          { p: 'Qual a diferença para a gestão de redes?', r: 'A criação produz o conteúdo. A gestão também planeja, publica, responde e mede. Dá para contratar junto.' },
          { p: 'Vocês vão até a empresa gravar?', r: 'Em Goioerê e região, sim, com captação combinada à parte.' }
        ],
        seo: {
          title: 'Criação de conteúdo para Instagram e Reels | Goioerê, PR | Amarus Freire',
          description: 'Pautas, roteiros de Reels, carrosséis e edição de vídeo que ensinam e vendem, para empresas de Goioerê e região. A partir de R$ 890 por mês.'
        }
      },
      {
        id: 'identidade-visual',
        categoria: 'marketing',
        nome: 'Identidade visual',
        selos: [],
        peso: 1,
        resumo: 'Logo, cores, fontes e regras. Uma marca que se reconhece.',
        promessa: 'Uma marca que parece grande antes mesmo de a empresa ser.',
        paraQuem: 'Para quem está abrindo a empresa, para quem tem um logo feito às pressas e para quem cresceu e a marca ficou para trás.',
        problema: 'Logo amador faz o cliente achar que o serviço também é. Uma identidade bem resolvida dá unidade a tudo: fachada, uniforme, rede social, site, cartão. E deixa de depender do gosto de cada fornecedor.',
        inclui: [
          'Pesquisa de mercado e de concorrentes da região',
          'Logo principal, versões e símbolo',
          'Paleta de cores e fontes',
          'Padrões gráficos e ícones de apoio',
          'Manual da marca em PDF',
          'Modelos para redes sociais, cartão e papelaria',
          'Arquivos em todos os formatos'
        ],
        etapas: {
          diagnostico: 'Entrevistamos você sobre a empresa, os clientes e onde quer chegar.',
          estrategia: 'Definimos o posicionamento e o conceito antes de desenhar.',
          desenvolvimento: 'Apresentamos caminhos, refinamos o escolhido e aplicamos nas peças.',
          otimizacao: 'Acompanhamos as primeiras aplicações para a marca não se perder no uso.'
        },
        demo: { tipo: 'marca' },
        preco: { inicial: 2200, recorrente: false, periodo: null },
        combinaCom: ['sites', 'gestao-redes', 'criativos'],
        perguntas: [
          { p: 'Quantas opções de logo vocês apresentam?', r: 'Dois caminhos bem pensados, não dez rascunhos. O escolhido passa por até duas rodadas de ajuste.' },
          { p: 'Dá para só modernizar o logo atual?', r: 'Dá. Às vezes a marca precisa de um ajuste, não de troca. Avaliamos no diagnóstico.' },
          { p: 'Os arquivos ficam comigo?', r: 'Ficam, em vetor e em todos os formatos, com os direitos de uso da sua empresa.' }
        ],
        seo: {
          title: 'Identidade visual e criação de logo em Goioerê, PR | Amarus Freire',
          description: 'Logo, paleta, fontes, padrões gráficos e manual da marca para empresas de Goioerê e região. A partir de R$ 2.200.'
        }
      },
      {
        id: 'estrategia-digital',
        categoria: 'marketing',
        nome: 'Estratégia digital',
        selos: [],
        peso: 1,
        resumo: 'O plano antes do post: quem, onde, o quê e quanto.',
        promessa: 'Um plano de marketing que cabe no seu caixa e diz o que fazer na segunda-feira.',
        paraQuem: 'Para quem já tentou de tudo um pouco, investiu em post, anúncio e site, e ainda não sabe o que de fato traz cliente.',
        problema: 'Sem estratégia, cada ação puxa para um lado e o dinheiro some. Com um plano, cada canal tem um papel, uma meta e um orçamento, e você sabe o que cortar.',
        inclui: [
          'Diagnóstico da presença digital atual',
          'Definição de público e posicionamento',
          'Funil: como o cliente descobre, decide e compra',
          'Plano de canais com orçamento sugerido',
          'Metas e indicadores de cada canal',
          'Cronograma de 90 dias',
          'Reunião de apresentação, presencial ou online'
        ],
        etapas: {
          diagnostico: 'Levantamos números, canais, concorrentes e o caminho atual do cliente.',
          estrategia: 'Montamos o funil, os canais e o orçamento de cada um.',
          desenvolvimento: 'Entregamos o plano com cronograma e as primeiras peças, se contratadas.',
          otimizacao: 'Revisamos o plano a cada 90 dias com os números reais.'
        },
        demo: { tipo: 'funil' },
        preco: { inicial: 1500, recorrente: false, periodo: null },
        combinaCom: ['trafego-pago', 'gestao-redes', 'sites'],
        perguntas: [
          { p: 'Vocês executam o plano ou só entregam?', r: 'Os dois. Você pode executar com a sua equipe ou contratar a execução com a gente.' },
          { p: 'Serve para empresa pequena?', r: 'Serve principalmente para ela, que não pode desperdiçar orçamento.' },
          { p: 'Quanto tempo vale o plano?', r: 'Ele é feito para 90 dias, com revisão ao fim de cada ciclo.' }
        ],
        seo: {
          title: 'Estratégia de marketing digital para empresas | Goioerê, PR | Amarus Freire',
          description: 'Plano de marketing digital com público, funil, canais, orçamento e metas para 90 dias. Empresas de Goioerê e região. A partir de R$ 1.500.'
        }
      },
      {
        id: 'trafego-pago',
        categoria: 'marketing',
        nome: 'Tráfego pago',
        selos: [],
        peso: 1,
        resumo: 'Anúncios no Meta e no Google, mirados em quem compra.',
        promessa: 'Anúncio que chega em quem pode comprar, perto de você, e não em qualquer um.',
        paraQuem: 'Para quem já impulsionou post e não viu retorno, e para quem precisa de mais contatos agora e não pode esperar o crescimento orgânico.',
        problema: 'Impulsionar post é pagar para alcançar quem não vai comprar. Uma campanha bem montada tem objetivo, público, criativo e página certos, e mede o custo de cada contato.',
        inclui: [
          'Configuração de conta, pixel e conversões',
          'Campanhas no Meta Ads e no Google Ads',
          'Segmentação por cidade, raio e interesse',
          'Testes de público e de criativo',
          'Acompanhamento semanal e ajustes',
          'Relatório mensal com custo por contato'
        ],
        etapas: {
          diagnostico: 'Entendemos margem, ticket e quanto você pode pagar por cliente.',
          estrategia: 'Definimos campanhas, públicos, verba e criativos necessários.',
          desenvolvimento: 'Subimos as campanhas com rastreamento completo.',
          otimizacao: 'Toda semana, cortamos o que gasta sem retorno e reforçamos o que funciona.'
        },
        demo: { tipo: 'campanha' },
        preco: { inicial: 790, recorrente: true, periodo: 'mes', unidade: 'de gestão, sem a verba dos anúncios' },
        combinaCom: ['criativos', 'landing-pages', 'motion'],
        perguntas: [
          { p: 'A verba dos anúncios está inclusa?', r: 'Não. A verba vai direto para o Meta e o Google, no seu cartão. O valor é da gestão.' },
          { p: 'Quanto preciso investir em anúncio?', r: 'Para cidades como Goioerê, dá para começar com R$ 20 a R$ 30 por dia. Indicamos o valor no diagnóstico.' },
          { p: 'Vocês garantem resultado?', r: 'Garantimos método, acompanhamento e transparência nos números. Quem garante venda antes de começar está chutando.' }
        ],
        seo: {
          title: 'Gestão de tráfego pago Meta Ads e Google Ads | Goioerê, PR | Amarus Freire',
          description: 'Campanhas no Meta Ads e no Google Ads com segmentação local, testes e relatório de custo por contato. Gestão a partir de R$ 790 por mês.'
        }
      },
      {
        id: 'google-business',
        categoria: 'marketing',
        nome: 'Google Business Profile',
        selos: [],
        peso: 1,
        resumo: 'Apareça no mapa quando procuram o que você vende.',
        promessa: 'Quando alguém da cidade procura o que você faz, você aparece no mapa.',
        paraQuem: 'Para qualquer negócio com endereço ou área de atendimento: loja, clínica, oficina, restaurante, escritório, prestador de serviço.',
        problema: 'Muita gente procura "perto de mim" antes de sair de casa. Perfil incompleto, sem foto e sem avaliação perde a vez para o concorrente do lado. É o canal mais barato da internet para negócio local.',
        inclui: [
          'Criação ou recuperação do perfil',
          'Verificação e categorias corretas',
          'Fotos, horários, serviços e produtos cadastrados',
          'Descrição escrita para as buscas da sua cidade',
          'Estratégia para pedir avaliações aos clientes',
          'Modelos de resposta para avaliações'
        ],
        etapas: {
          diagnostico: 'Vemos como você aparece hoje e como aparecem os concorrentes.',
          estrategia: 'Escolhemos categorias, palavras e fotos que mais pesam.',
          desenvolvimento: 'Montamos e otimizamos o perfil completo.',
          otimizacao: 'No plano mensal, publicamos novidades e respondemos avaliações.'
        },
        demo: { tipo: 'mapa' },
        preco: { inicial: 490, recorrente: false, periodo: null, mensalidade: { valor: 149, rotulo: 'gestão do perfil' } },
        combinaCom: ['sites', 'identidade-visual', 'trafego-pago'],
        perguntas: [
          { p: 'Já tenho perfil, mas não consigo acessar. Resolve?', r: 'Resolve na maioria dos casos. Fazemos a recuperação junto com você.' },
          { p: 'Vocês compram avaliações?', r: 'Não, e isso pode derrubar o perfil. Montamos um jeito simples de pedir avaliação aos clientes reais.' },
          { p: 'O perfil é pago?', r: 'O Google não cobra pelo perfil. O valor é do nosso trabalho de montar e cuidar.' }
        ],
        seo: {
          title: 'Google Business Profile (Google Meu Negócio) em Goioerê, PR | Amarus Freire',
          description: 'Criação, verificação e otimização do perfil da sua empresa no Google Maps e na busca local. A partir de R$ 490.'
        }
      },
      {
        id: 'criativos',
        categoria: 'marketing',
        nome: 'Criativos para anúncios',
        selos: [],
        peso: 1,
        resumo: 'Peças feitas para parar o dedo e levar ao clique.',
        promessa: 'A peça que faz a pessoa parar de rolar e chamar você.',
        paraQuem: 'Para quem já anuncia ou tem gestor de tráfego, mas usa sempre a mesma arte, e para quem vai começar a anunciar.',
        problema: 'Em anúncio, o criativo é o que mais pesa no custo. Arte bonita não basta: precisa de gancho, oferta clara e formato certo para cada posição. E precisa de variações para testar.',
        inclui: [
          'Pacote de 6 peças com variações de gancho',
          'Formatos para feed, stories e Reels',
          'Textos do anúncio junto com a arte',
          'Versões em imagem e em vídeo curto',
          'Organização para teste A/B',
          'Ajuste a partir dos resultados das campanhas'
        ],
        etapas: {
          diagnostico: 'Entendemos a oferta, o público e o que já foi testado.',
          estrategia: 'Escrevemos ganchos e ângulos diferentes para testar.',
          desenvolvimento: 'Produzimos as peças em todos os formatos.',
          otimizacao: 'Com os números, fazemos novas versões do que venceu.'
        },
        demo: { tipo: 'criativos' },
        preco: { inicial: 390, recorrente: false, periodo: null, unidade: 'pacote com 6 peças' },
        combinaCom: ['trafego-pago', 'motion', 'landing-pages'],
        perguntas: [
          { p: 'Vocês fazem para o meu gestor de tráfego?', r: 'Fazemos. Entregamos já organizado para ele subir e testar.' },
          { p: 'Tem vídeo no pacote?', r: 'O pacote tem peças estáticas e vídeos curtos animados. Vídeos motion completos são o serviço de vídeo motion.' },
          { p: 'Quantas vezes posso pedir ajuste?', r: 'Uma rodada de ajuste por pacote. A melhor revisão, porém, é o resultado da campanha.' }
        ],
        seo: {
          title: 'Criativos para anúncios Meta e Google | Goioerê, PR | Amarus Freire',
          description: 'Artes e vídeos curtos para anúncios, com ganchos diferentes e formatos para feed, stories e Reels, prontos para teste. A partir de R$ 390 o pacote.'
        }
      },

      /* ======================= AUTOMAÇÃO ======================= */
      {
        id: 'automacao-whatsapp',
        categoria: 'automacao',
        foto: { base: 'whatsapp', largura: 480, alt: 'Conversa no WhatsApp com o assistente automático, que responde na hora sobre entregas no sábado' },
        nome: 'Automação de WhatsApp',
        selos: [],
        peso: 1,
        resumo: 'Responde na hora, agenda, qualifica e chama um humano.',
        promessa: 'Seu WhatsApp responde em segundos, às 23h de um domingo.',
        paraQuem: 'Para quem recebe muita mensagem com a mesma pergunta, perde cliente porque demorou a responder ou tem uma pessoa só para cuidar do atendimento.',
        problema: 'Quem demora a responder perde a venda para quem responde primeiro. A automação atende na hora, responde as dúvidas comuns, coleta os dados e passa para uma pessoa só quando precisa.',
        inclui: [
          'Mapa das conversas mais comuns',
          'Menu e respostas automáticas com o tom da sua marca',
          'Agendamento, orçamento ou pedido direto na conversa',
          'Passagem para atendente humano com o histórico',
          'Integração com planilha, agenda ou sistema',
          'Relatório de atendimentos'
        ],
        etapas: {
          diagnostico: 'Lemos conversas reais e separamos as perguntas que se repetem.',
          estrategia: 'Desenhamos o fluxo da conversa e você aprova as respostas.',
          desenvolvimento: 'Montamos, testamos com números de teste e ligamos no seu WhatsApp.',
          otimizacao: 'Lemos as conversas onde o robô travou e melhoramos o fluxo.'
        },
        demo: { tipo: 'fluxo', variante: 'whatsapp' },
        preco: { inicial: 1900, recorrente: false, periodo: null, mensalidade: { valor: 190, rotulo: 'servidor e manutenção' } },
        combinaCom: ['automacao-leads', 'sistemas', 'notificacoes'],
        perguntas: [
          { p: 'Meu número pode ser bloqueado?', r: 'Usamos a API oficial do WhatsApp sempre que possível, que é o caminho seguro. Explicamos as opções no diagnóstico.' },
          { p: 'O cliente vai perceber que é robô?', r: 'Deixamos claro quando é automático, com linguagem natural, e passamos para uma pessoa sempre que a conversa pede.' },
          { p: 'Funciona com Instagram também?', r: 'Funciona. O mesmo fluxo pode atender o direct do Instagram.' }
        ],
        seo: {
          title: 'Automação de WhatsApp para empresas em Goioerê, PR | Amarus Freire',
          description: 'Atendimento automático no WhatsApp com respostas, agendamento, orçamento e passagem para humano. A partir de R$ 1.900.'
        }
      },
      {
        id: 'automacao-leads',
        categoria: 'automacao',
        foto: { base: 'formularios', largura: 720, alt: 'Formulário no celular que captura nome, telefone e veículo e manda o pedido para o WhatsApp' },
        nome: 'Automação de leads',
        selos: [],
        peso: 1,
        resumo: 'Cada contato capturado, qualificado e no lugar certo.',
        promessa: 'Nenhum contato esquecido: cada lead chega qualificado e com dono.',
        paraQuem: 'Para quem anuncia, recebe contatos de vários lugares e perde parte deles no caminho entre o formulário e a primeira ligação.',
        problema: 'Lead que espera esfria. Lead anotado em papel some. A automação captura de todos os canais, faz as perguntas de qualificação, distribui para o vendedor certo e lembra de quem não foi atendido.',
        inclui: [
          'Captura de formulários, anúncios, site e WhatsApp',
          'Perguntas de qualificação automáticas',
          'Envio para CRM, planilha ou sistema',
          'Distribuição entre vendedores',
          'Mensagem de boas-vindas imediata',
          'Lembretes de follow-up para quem não respondeu'
        ],
        etapas: {
          diagnostico: 'Mapeamos de onde vêm os contatos e onde eles se perdem.',
          estrategia: 'Definimos critérios de qualificação e o caminho de cada lead.',
          desenvolvimento: 'Conectamos os canais e testamos com leads de teste.',
          otimizacao: 'Medimos tempo de resposta e conversão por origem e ajustamos.'
        },
        demo: { tipo: 'fluxo', variante: 'leads' },
        preco: { inicial: 1500, recorrente: false, periodo: null, mensalidade: { valor: 150, rotulo: 'servidor e manutenção' } },
        combinaCom: ['trafego-pago', 'landing-pages', 'automacao-whatsapp'],
        perguntas: [
          { p: 'Preciso ter um CRM?', r: 'Não. Pode começar numa planilha organizada e migrar depois. Indicamos o que faz sentido.' },
          { p: 'Funciona com leads do Facebook e do Instagram?', r: 'Funciona, incluindo os formulários de anúncio do Meta.' },
          { p: 'O vendedor é avisado na hora?', r: 'É, pelo WhatsApp ou e-mail, com os dados do lead.' }
        ],
        seo: {
          title: 'Automação de leads e follow-up | Goioerê, PR | Amarus Freire',
          description: 'Captura, qualificação e distribuição automática de leads de anúncios, site e WhatsApp, com follow-up. A partir de R$ 1.500.'
        }
      },
      {
        id: 'integracoes',
        categoria: 'automacao',
        foto: { base: 'automacao', largura: 720, alt: 'Fluxo no n8n ligando WhatsApp, uma condição e o banco de dados' },
        nome: 'Integrações entre sistemas',
        selos: [],
        peso: 1,
        resumo: 'Seus sistemas trocando dados sozinhos. Fim do retrabalho.',
        promessa: 'O que entra num sistema aparece no outro. Sem ninguém digitar de novo.',
        paraQuem: 'Para a empresa que usa um sistema para vender, outro para emitir nota, uma planilha para estoque e alguém passando dado de um para o outro.',
        problema: 'Digitar a mesma informação duas vezes custa horas e gera erro. A integração liga os sistemas e mantém tudo igual em todos os lugares.',
        inclui: [
          'Levantamento dos sistemas e dos dados trocados',
          'Conexão por API, planilha, banco ou arquivo',
          'Sincronização automática nos horários certos',
          'Tratamento de erros com aviso',
          'Histórico de cada sincronização',
          'Documentação da integração'
        ],
        etapas: {
          diagnostico: 'Listamos sistemas, dados repetidos e quem digita o quê.',
          estrategia: 'Definimos qual sistema manda em cada dado e com que frequência.',
          desenvolvimento: 'Conectamos e rodamos em paralelo ao processo manual até bater.',
          otimizacao: 'Monitoramos as execuções e ajustamos quando um sistema muda.'
        },
        demo: { tipo: 'fluxo', variante: 'integracoes' },
        preco: { inicial: 1800, recorrente: false, periodo: null, mensalidade: { valor: 120, rotulo: 'monitoramento' } },
        combinaCom: ['integracao-apis', 'fluxos-n8n', 'dashboards'],
        perguntas: [
          { p: 'E se o meu sistema não tiver API?', r: 'Ainda dá, em muitos casos, por exportação de arquivo ou banco de dados. Avaliamos no diagnóstico.' },
          { p: 'Se uma integração falhar, eu fico sabendo?', r: 'Fica. Toda falha gera um aviso para nós e, se quiser, para você.' },
          { p: 'Quanto tempo de trabalho isso economiza?', r: 'Depende do volume. No diagnóstico, estimamos as horas economizadas com os números da sua empresa.' }
        ],
        seo: {
          title: 'Integração entre sistemas para empresas | Goioerê, PR | Amarus Freire',
          description: 'Integração entre ERP, loja, planilhas, notas e CRM, com sincronização automática e aviso de erros. A partir de R$ 1.800.'
        }
      },
      {
        id: 'fluxos-n8n',
        categoria: 'automacao',
        foto: { base: 'automacao', largura: 720, alt: 'Fluxo de automação no n8n: a mensagem chega pelo WhatsApp, passa por uma condição, vai para o banco de dados e é respondida' },
        nome: 'Fluxos com n8n',
        selos: [],
        peso: 1,
        resumo: 'Automação visual e aberta, rodando no seu servidor.',
        promessa: 'Automação robusta, visual e sem mensalidade por tarefa executada.',
        paraQuem: 'Para quem já usa Zapier ou Make e viu a conta crescer, e para quem precisa de automações com regras do próprio negócio.',
        problema: 'Ferramentas de automação cobram por execução, e a conta dispara quando a empresa cresce. O n8n é aberto, roda num servidor seu e permite fluxos complexos sem custo por tarefa.',
        inclui: [
          'Instalação do n8n em servidor próprio',
          'Fluxos desenhados para a sua operação',
          'Conexões com WhatsApp, e-mail, planilhas, CRMs e APIs',
          'Tratamento de erros e reexecução',
          'Backup dos fluxos',
          'Treinamento para sua equipe acompanhar'
        ],
        etapas: {
          diagnostico: 'Listamos as tarefas repetidas e as ferramentas envolvidas.',
          estrategia: 'Desenhamos cada fluxo como diagrama e priorizamos pelo tempo economizado.',
          desenvolvimento: 'Construímos no n8n e testamos com dados reais.',
          otimizacao: 'Monitoramos execuções e evoluímos os fluxos.'
        },
        demo: { tipo: 'fluxo', variante: 'n8n' },
        preco: { inicial: 1200, recorrente: false, periodo: null, mensalidade: { valor: 150, rotulo: 'servidor e manutenção' } },
        combinaCom: ['integracoes', 'processos-internos', 'notificacoes'],
        perguntas: [
          { p: 'Vocês migram meus fluxos do Zapier ou Make?', r: 'Migramos, e normalmente aproveitamos para simplificar.' },
          { p: 'Preciso ter um servidor?', r: 'Não. Contratamos e configuramos, e ele fica no nome da sua empresa. TODO: confirmar.' },
          { p: 'Minha equipe consegue mexer?', r: 'Consegue ajustar coisas simples depois do treinamento. O resto fica com a gente.' }
        ],
        seo: {
          title: 'Automação com n8n em servidor próprio | Goioerê, PR | Amarus Freire',
          description: 'Fluxos de automação com n8n conectando WhatsApp, e-mail, planilhas, CRMs e APIs, sem custo por execução. A partir de R$ 1.200.'
        }
      },
      {
        id: 'processos-internos',
        categoria: 'automacao',
        nome: 'Automação de processos internos',
        selos: [],
        peso: 1,
        resumo: 'Aprovação, relatório, cobrança e cadastro no automático.',
        promessa: 'A rotina chata da empresa passa a acontecer sozinha.',
        paraQuem: 'Para a empresa cuja equipe passa horas montando relatório, cobrando cliente, copiando cadastro e pedindo aprovação por mensagem.',
        problema: 'Tarefa manual repetida custa salário, atrasa a operação e gera erro. Automatizada, ela roda no horário certo, do mesmo jeito, e sua equipe faz o que só uma pessoa pode fazer.',
        inclui: [
          'Mapeamento das tarefas repetidas da equipe',
          'Cálculo das horas que cada automação economiza',
          'Relatórios gerados e enviados automaticamente',
          'Cobranças e lembretes automáticos',
          'Fluxos de aprovação com registro',
          'Geração de documentos a partir de modelos'
        ],
        etapas: {
          diagnostico: 'Conversamos com a equipe e cronometramos as tarefas repetidas.',
          estrategia: 'Priorizamos pelo tempo economizado e pelo risco de erro.',
          desenvolvimento: 'Automatizamos uma tarefa por vez, com a equipe testando.',
          otimizacao: 'Medimos o tempo devolvido e seguimos para a próxima tarefa.'
        },
        demo: { tipo: 'fluxo', variante: 'processos' },
        preco: { inicial: 2400, recorrente: false, periodo: null, mensalidade: { valor: 190, rotulo: 'servidor e manutenção' } },
        combinaCom: ['sistemas', 'fluxos-n8n', 'notificacoes'],
        perguntas: [
          { p: 'Vai substituir alguém da equipe?', r: 'A ideia é tirar da equipe o trabalho repetido, para ela atender, vender e resolver.' },
          { p: 'Por onde começar?', r: 'Pela tarefa que toma mais tempo e mais irrita. O diagnóstico mostra qual é.' },
          { p: 'Funciona com os programas que já usamos?', r: 'Quase sempre. Planilhas, e-mail, sistemas de gestão e bancos de dados entram no fluxo.' }
        ],
        seo: {
          title: 'Automação de processos internos | Goioerê, PR | Amarus Freire',
          description: 'Relatórios, cobranças, aprovações e documentos automáticos para a equipe parar de repetir tarefa. A partir de R$ 2.400.'
        }
      },
      {
        id: 'notificacoes',
        categoria: 'automacao',
        nome: 'Notificações automáticas',
        selos: [],
        peso: 1,
        resumo: 'O aviso certo, para a pessoa certa, na hora certa.',
        promessa: 'Ninguém mais esquece: o aviso chega sozinho, na hora certa.',
        paraQuem: 'Para clínicas, oficinas, escolas, prestadores e lojas que dependem de lembrete, confirmação e aviso para o cliente e para a equipe.',
        problema: 'Cliente que falta à consulta, boleto que vence sem aviso, pedido parado que ninguém viu. Avisos automáticos por WhatsApp, e-mail ou SMS resolvem antes de virar prejuízo.',
        inclui: [
          'Lembretes de agendamento e confirmação de presença',
          'Avisos de vencimento e cobrança',
          'Status de pedido e entrega para o cliente',
          'Alertas internos para a equipe',
          'Envio por WhatsApp, e-mail ou SMS',
          'Registro de tudo que foi enviado'
        ],
        etapas: {
          diagnostico: 'Listamos os avisos que hoje dependem da memória de alguém.',
          estrategia: 'Definimos gatilho, texto, canal e horário de cada aviso.',
          desenvolvimento: 'Montamos e testamos os envios com dados de teste.',
          otimizacao: 'Acompanhamos taxas de confirmação e ajustamos textos e horários.'
        },
        demo: { tipo: 'fluxo', variante: 'notificacoes' },
        preco: { inicial: 900, recorrente: false, periodo: null, mensalidade: { valor: 90, rotulo: 'envio e manutenção' } },
        combinaCom: ['automacao-whatsapp', 'sistemas', 'processos-internos'],
        perguntas: [
          { p: 'Tem custo por mensagem?', r: 'E-mail é praticamente gratuito. WhatsApp oficial e SMS têm custo por mensagem, que passamos antes.' },
          { p: 'O cliente pode confirmar pela mensagem?', r: 'Pode. A resposta dele volta para a sua agenda ou sistema.' },
          { p: 'Dá para mandar só no horário comercial?', r: 'Dá. Cada aviso tem horário e dias definidos.' }
        ],
        seo: {
          title: 'Notificações automáticas por WhatsApp e e-mail | Goioerê, PR | Amarus Freire',
          description: 'Lembretes, confirmações, avisos de cobrança e status de pedido automáticos por WhatsApp, e-mail ou SMS. A partir de R$ 900.'
        }
      },
      {
        id: 'integracao-apis',
        categoria: 'automacao',
        nome: 'Integração com APIs',
        selos: [],
        peso: 1,
        resumo: 'Conexão direta com bancos, marketplaces, fretes e serviços.',
        promessa: 'Seu sistema conversando direto com bancos, marketplaces e serviços externos.',
        paraQuem: 'Para quem precisa ligar o próprio sistema ou site a serviços de fora: pagamento, nota fiscal, frete, marketplace, consulta de CNPJ, inteligência artificial.',
        problema: 'Cada serviço externo tem sua API, suas regras e seus erros. Uma integração mal feita quebra em silêncio. Fazemos a conexão com tratamento de erro, registro e aviso.',
        inclui: [
          'Estudo da documentação do serviço',
          'Desenvolvimento da conexão segura',
          'Tratamento de erros, limites e reenvio',
          'Registro de cada chamada',
          'Testes em ambiente de homologação',
          'Documentação para o seu time'
        ],
        etapas: {
          diagnostico: 'Entendemos o que precisa ir e voltar entre os sistemas.',
          estrategia: 'Estudamos a API e definimos o desenho da conexão.',
          desenvolvimento: 'Desenvolvemos e testamos em homologação antes de produção.',
          otimizacao: 'Monitoramos e atualizamos quando a API do serviço muda.'
        },
        demo: { tipo: 'fluxo', variante: 'apis' },
        preco: { inicial: 1800, recorrente: false, periodo: null, mensalidade: { valor: 120, rotulo: 'monitoramento' } },
        combinaCom: ['integracoes', 'plataformas', 'sistemas'],
        perguntas: [
          { p: 'Vocês integram com inteligência artificial?', r: 'Integramos, por exemplo para classificar mensagens, resumir pedidos ou responder dúvidas a partir dos seus documentos.' },
          { p: 'E se a API mudar?', r: 'No monitoramento mensal, acompanhamos as mudanças e atualizamos a integração.' },
          { p: 'As chaves de acesso ficam seguras?', r: 'Ficam em cofre no servidor, nunca no navegador nem em planilha.' }
        ],
        seo: {
          title: 'Integração com APIs: pagamento, nota, frete e IA | Goioerê, PR | Amarus Freire',
          description: 'Conexão do seu sistema ou site com APIs de pagamento, nota fiscal, frete, marketplaces e IA, com tratamento de erros. A partir de R$ 1.800.'
        }
      }
    ],

    /* ---------------------------------------------------------------
       PACOTES PRONTOS (preço do pacote menor que a soma das partes)
       --------------------------------------------------------------- */
    pacotes: [
      {
        id: 'presenca',
        nome: 'Presença',
        frase: 'Para ser encontrado e levado a sério.',
        servicos: ['sites', 'google-business', 'identidade-visual'],
        preco: { inicial: 4490, mensal: 149 },
        mensagem: 'Olá! Vi o pacote Presença (site, Google Business e identidade visual) no site da Amarus Freire e quero um orçamento.'
      },
      {
        id: 'crescimento',
        nome: 'Crescimento',
        frase: 'Para transformar anúncio em conversa no WhatsApp.',
        servicos: ['sites', 'trafego-pago', 'criativos', 'motion'],
        preco: { inicial: 3490, mensal: 890 },
        mensagem: 'Olá! Vi o pacote Crescimento (site, tráfego pago, criativos e vídeo motion) no site da Amarus Freire e quero um orçamento.'
      },
      {
        id: 'operacao',
        nome: 'Operação',
        frase: 'Para a empresa parar de depender de planilha e memória.',
        servicos: ['sistemas', 'automacao-whatsapp', 'fluxos-n8n'],
        preco: { inicial: 4900, mensal: 790 },
        mensagem: 'Olá! Vi o pacote Operação (sistema por assinatura e automações) no site da Amarus Freire e quero um orçamento.'
      },
      {
        id: 'impacto-3d',
        nome: 'Impacto 3D',
        frase: 'Para lançar como as marcas grandes lançam.',
        servicos: ['sites-3d', 'produtos-3d', 'motion-3d'],
        preco: { inicial: 10900, mensal: 199 },
        mensagem: 'Olá! Vi o pacote Impacto 3D (site 3D, produto 3D e vídeo motion 3D) no site da Amarus Freire e quero um orçamento.'
      }
    ],

    /* ---------------------------------------------------------------
       PLANOS RECORRENTES
       --------------------------------------------------------------- */
    planos: [
      {
        id: 'manutencao-site',
        nome: 'Manutenção de site',
        frase: 'Seu site no ar, seguro e atualizado, sem você pensar nisso.',
        inclui: [
          'Hospedagem rápida e certificado de segurança',
          'Atualizações e correções de segurança',
          'Backup semanal com restauração',
          'Suporte pelo WhatsApp em horário comercial',
          'Até 2 horas por mês de pequenas alterações (TODO: confirmar)',
          'Relatório mensal de visitas'
        ],
        preco: { inicial: 149, recorrente: true, periodo: 'mes' },
        servico: 'sites',
        mensagem: 'Olá! Quero saber mais sobre o plano de Manutenção de site da Amarus Freire.'
      },
      {
        id: 'assinatura-sistema',
        nome: 'Assinatura de sistema',
        frase: 'Um sistema que você usa desde o primeiro mês e que não para de melhorar.',
        inclui: [
          'Uso do sistema para até 5 usuários',
          'Hospedagem, backup diário e segurança',
          'Horas mensais de evolução: telas e ajustes novos',
          'Suporte direto com quem programa',
          'Atualizações sem custo extra',
          'Seus dados exportáveis a qualquer momento'
        ],
        preco: { inicial: 590, recorrente: true, periodo: 'mes', implantacao: 2900 },
        servico: 'sistemas',
        mensagem: 'Olá! Quero saber mais sobre a Assinatura de sistema da Amarus Freire.'
      }
    ],

    /* ---------------------------------------------------------------
       COMPROMISSOS (TODO: confirmar cada um antes de publicar)
       --------------------------------------------------------------- */
    compromissos: [
      { titulo: 'Você aprova cada etapa', texto: 'O projeto anda por etapas. Nada segue sem o seu ok, e você vê tudo em link de teste antes de ir ao ar.', todo: true },
      { titulo: 'Paga por etapa', texto: 'O pagamento é dividido em parcelas ligadas às entregas: parte no início, parte na entrega.', todo: false },
      { titulo: 'O que é seu, é seu', texto: 'Código, conteúdo, domínio e arquivos ficam no nome da sua empresa.', todo: true },
      { titulo: 'Suporte depois da entrega', texto: '30 dias de suporte incluídos após a entrega de qualquer projeto. Depois, planos mensais.', todo: true },
      { titulo: 'Fala com quem faz', texto: 'No WhatsApp, você conversa com quem desenha e programa o seu projeto. Sem intermediário.', todo: false },
      { titulo: 'Aqui em Goioerê', texto: 'Reunião presencial na sua empresa, em Goioerê e região, sempre que fizer sentido.', todo: false }
    ],

    /* Depoimentos reais (2 de marketing). Enquanto vazio, a página mostra
       o espaço marcado como TODO. */
    depoimentos: [
      { texto: 'TODO: inserir depoimento real', nome: '', cargo: '', servico: 'gestao-redes' },
      { texto: 'TODO: inserir depoimento real', nome: '', cargo: '', servico: 'motion' }
    ]
  };

  raiz.SERVICOS = SERVICOS;
  if (typeof module !== 'undefined' && module.exports) module.exports = SERVICOS;

})(typeof window !== 'undefined' ? window : globalThis);
