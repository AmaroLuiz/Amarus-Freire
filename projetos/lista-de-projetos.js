/* =====================================================================
   LISTA DE PROJETOS — é só este arquivo que você precisa editar
   =====================================================================

   Tudo o que aparece na página /projetos (os cards grandes, o índice,
   os filtros, os números do topo e a janela de detalhes) é montado a
   partir da lista abaixo. Não precisa mexer em nenhum outro arquivo.

   ---------------------------------------------------------------------
   COMO ADICIONAR OU TROCAR UM PROJETO
   ---------------------------------------------------------------------
   1. Prepare a imagem de capa:
        - formato WebP (dá para converter grátis em squoosh.app);
        - tamanho 1600 x 1000 pixels (formato deitado, 16:10);
        - deixe o mais importante no MEIO da imagem: nas telas menores
          as bordas podem ser cortadas um pouco;
        - de preferência com menos de 200 KB.
      (Opcional) uma versão menor, 800 x 500 pixels, deixa a página
      mais rápida no celular. Se não tiver, apague a linha capaPequena.

   2. Coloque a(s) imagem(ns) na pasta  projetos/img/
      Use nomes sem acento e sem espaço, por exemplo:
        capa-loja-do-joao.webp   e   capa-loja-do-joao-800.webp

   3. Aqui embaixo, copie um bloco inteiro, do  {  até o  },  e troque
      os textos entre aspas. Cada campo:

        cliente           Nome do cliente, aparece grande no card.
        titulo            Uma frase curta sobre o que foi feito.
        categoria         O tipo de serviço. Os botões de filtro são
                          criados sozinhos a partir daqui; escreva
                          sempre do mesmo jeito (ex.: "Sites").
        ano               Ano de entrega, só o número (sem aspas).
        cidade            Cidade do cliente.
        capa              Caminho da imagem grande (passo 2).
        capaPequena       Caminho da imagem menor (opcional).
        descricaoDaImagem O que aparece na imagem, para quem usa leitor
                          de tela. Ex.: "Página inicial do site da
                          Loja do João aberta no celular".
        descricao         2 ou 3 frases sobre o projeto. Aparece quando
                          a pessoa clica no card.
        servicos          O que foi entregue, entre aspas e separado por
                          vírgula. Pode deixar  []  se não quiser listar.
        link              Endereço do site ou do caso completo, se
                          houver. Se não houver, deixe  ""  (vazio).
        telas             (opcional) As partes do site, na ordem em que
                          aparecem. Na página do projeto elas viram uma
                          faixa que anda para o lado. Cada item tem:
                            imagem         captura de uma tela inteira
                                           do site no computador,
                                           1920 x 1200 pixels, em WebP;
                            imagemPequena  (opcional) a mesma tela com
                                           960 x 600, para o celular;
                            legenda        o nome daquela parte, ex.:
                                           "Contato" (lido por leitores
                                           de tela);
                            formato        (opcional) escreva "celular"
                                           quando a imagem for uma
                                           captura do site no celular,
                                           em pé (ex.: 860 x 1864). Ela
                                           ocupa a altura toda da tela.
                            caminho        (opcional) escreva  caminho: true
                                           nas 3 a 5 telas que devem
                                           aparecer no caminho 3D da
                                           página de projetos. Se
                                           nenhuma for marcada, entram
                                           as 5 primeiras. A página do
                                           projeto mostra todas.
                          Dica: guarde as telas numa pasta com o nome do
                          projeto, ex.: projetos/img/loja-do-joao/01.webp
        exemplo           (opcional) true marca um projeto ilustrativo:
                          aparece a palavra "exemplo" ao lado dele.

   4. Ordem: o primeiro da lista é o primeiro da página. Coloque o mais
      novo no topo. O índice "ano a ano" se organiza sozinho pelo ano.

   5. Cuidado com a pontuação: cada bloco termina com  },  e cada linha
      dentro dele termina com vírgula. Textos sempre entre aspas retas.
      Se a página ficar sem projetos depois de editar, quase sempre é
      uma vírgula ou aspa faltando.
   ===================================================================== */

window.PROJETOS = [
  {
    cliente: "Amarus Freire Agronomia",
    titulo: "Site de lançamento de colheitadeira com máquina em 3D",
    categoria: "Sites",
    ano: 2026,
    capa: "img/capa-af900.webp",
    capaPequena: "img/capa-af900-800.webp",
    descricaoDaImagem: "Página inicial do site da AF 900: uma colheitadeira de faróis acesos ao amanhecer no meio da lavoura e o título Apresentamos a AF 900.",
    descricao: "Site de lançamento de uma colheitadeira para a safra 2027, contado pela rolagem: o mapa de vigor da lavoura, a colheita em andamento, a máquina aberta peça por peça em 3D, a escolha da cor e a reserva da demonstração.",
    servicos: ["Site de lançamento", "Máquina em 3D", "Textos", "Reserva de demonstração"],
    link: "https://af900.amarusfreire.com.br/",
    telas: [
      { imagem: "img/af900/01.webp", imagemPequena: "img/af900/01-960.webp", legenda: "Abertura", caminho: true },
      { imagem: "img/af900/02-celular.webp", legenda: "Abertura no celular", formato: "celular", caminho: true },
      { imagem: "img/af900/03.webp", imagemPequena: "img/af900/03-960.webp", legenda: "O talhão", caminho: true },
      { imagem: "img/af900/04.webp", imagemPequena: "img/af900/04-960.webp", legenda: "Plataforma" },
      { imagem: "img/af900/05-celular.webp", legenda: "Colheita no celular", formato: "celular" },
      { imagem: "img/af900/06.webp", imagemPequena: "img/af900/06-960.webp", legenda: "Colheita" },
      { imagem: "img/af900/07.webp", imagemPequena: "img/af900/07-960.webp", legenda: "Por dentro, peça por peça", caminho: true },
      { imagem: "img/af900/08.webp", imagemPequena: "img/af900/08-960.webp", legenda: "Tecnologia" },
      { imagem: "img/af900/09-celular.webp", legenda: "Peças no celular", formato: "celular" },
      { imagem: "img/af900/10.webp", imagemPequena: "img/af900/10-960.webp", legenda: "Descarga" },
      { imagem: "img/af900/11.webp", imagemPequena: "img/af900/11-960.webp", legenda: "Em números" },
      { imagem: "img/af900/12-celular.webp", legenda: "Acabamentos no celular", formato: "celular" },
      { imagem: "img/af900/13.webp", imagemPequena: "img/af900/13-960.webp", legenda: "Reserva da demonstração", caminho: true },
      { imagem: "img/af900/14.webp", imagemPequena: "img/af900/14-960.webp", legenda: "Rodapé" }
    ]
  },
  {
    cliente: "Amarus Freire Arquitetura",
    titulo: "Site de arquitetura e interiores com portfólio de casas",
    categoria: "Sites",
    ano: 2026,
    cidade: "Goioerê",
    capa: "img/capa-af-arquitetura.webp",
    capaPequena: "img/capa-af-arquitetura-800.webp",
    descricaoDaImagem: "Página inicial do site Amarus Freire Arquitetura: uma casa moderna iluminada ao entardecer e o título Mais que um projeto. Um sonho com nome.",
    descricao: "Site para um escritório de arquitetura e design de interiores em Goioerê: projetos selecionados com nome, cidade e ano, os serviços, o processo do primeiro café à entrega das chaves e o agendamento de reunião pelo WhatsApp.",
    servicos: ["Site institucional", "Portfólio de projetos", "Textos", "SEO local"],
    link: "https://amaroluiz.github.io/AFArquitetura/",
    telas: [
      { imagem: "img/af-arquitetura/01.webp", imagemPequena: "img/af-arquitetura/01-960.webp", legenda: "Abertura" },
      { imagem: "img/af-arquitetura/02-celular.webp", legenda: "Abertura no celular", formato: "celular" },
      { imagem: "img/af-arquitetura/03.webp", imagemPequena: "img/af-arquitetura/03-960.webp", legenda: "Manifesto" },
      { imagem: "img/af-arquitetura/04.webp", imagemPequena: "img/af-arquitetura/04-960.webp", legenda: "Projetos selecionados" },
      { imagem: "img/af-arquitetura/05.webp", imagemPequena: "img/af-arquitetura/05-960.webp", legenda: "Casa Basalto" },
      { imagem: "img/af-arquitetura/06-celular.webp", legenda: "Projetos no celular", formato: "celular" },
      { imagem: "img/af-arquitetura/07.webp", imagemPequena: "img/af-arquitetura/07-960.webp", legenda: "Design de interiores" },
      { imagem: "img/af-arquitetura/08.webp", imagemPequena: "img/af-arquitetura/08-960.webp", legenda: "Processo" },
      { imagem: "img/af-arquitetura/09.webp", imagemPequena: "img/af-arquitetura/09-960.webp", legenda: "Em números" },
      { imagem: "img/af-arquitetura/10-celular.webp", legenda: "Equipe no celular", formato: "celular" },
      { imagem: "img/af-arquitetura/11.webp", imagemPequena: "img/af-arquitetura/11-960.webp", legenda: "Quem assina" },
      { imagem: "img/af-arquitetura/12.webp", imagemPequena: "img/af-arquitetura/12-960.webp", legenda: "Agendamento de reunião" },
      { imagem: "img/af-arquitetura/13.webp", imagemPequena: "img/af-arquitetura/13-960.webp", legenda: "Rodapé" }
    ]
  },
  {
    cliente: "Amarus Freire Marcenaria",
    titulo: "Site de móveis planejados com pedido de orçamento",
    categoria: "Sites",
    ano: 2026,
    cidade: "Goioerê",
    capa: "img/capa-af-marcenaria.webp",
    capaPequena: "img/capa-af-marcenaria-800.webp",
    descricaoDaImagem: "Página inicial do site Amarus Freire Marcenaria: uma cozinha planejada em madeira escura e o título Planejado com você. Feito para você.",
    descricao: "Site para uma marcenaria de móveis planejados em MDF e madeira maciça: ambientes com material e acabamento de cada peça, o processo do esboço à instalação e o pedido de orçamento direto no WhatsApp.",
    servicos: ["Site institucional", "Galeria de ambientes", "Textos", "Integração com WhatsApp"],
    link: "https://amaroluiz.github.io/AFMarcenaria/",
    telas: [
      { imagem: "img/af-marcenaria/01.webp", imagemPequena: "img/af-marcenaria/01-960.webp", legenda: "Abertura" },
      { imagem: "img/af-marcenaria/02-celular.webp", legenda: "Abertura no celular", formato: "celular" },
      { imagem: "img/af-marcenaria/03.webp", imagemPequena: "img/af-marcenaria/03-960.webp", legenda: "Manifesto" },
      { imagem: "img/af-marcenaria/04.webp", imagemPequena: "img/af-marcenaria/04-960.webp", legenda: "Cada casa pede um desenho" },
      { imagem: "img/af-marcenaria/05.webp", imagemPequena: "img/af-marcenaria/05-960.webp", legenda: "Ambientes" },
      { imagem: "img/af-marcenaria/06-celular.webp", legenda: "Ambientes no celular", formato: "celular" },
      { imagem: "img/af-marcenaria/07.webp", imagemPequena: "img/af-marcenaria/07-960.webp", legenda: "Materiais" },
      { imagem: "img/af-marcenaria/08.webp", imagemPequena: "img/af-marcenaria/08-960.webp", legenda: "Processo" },
      { imagem: "img/af-marcenaria/09.webp", imagemPequena: "img/af-marcenaria/09-960.webp", legenda: "Em números" },
      { imagem: "img/af-marcenaria/10-celular.webp", legenda: "Equipe no celular", formato: "celular" },
      { imagem: "img/af-marcenaria/11.webp", imagemPequena: "img/af-marcenaria/11-960.webp", legenda: "Quem faz" },
      { imagem: "img/af-marcenaria/12.webp", imagemPequena: "img/af-marcenaria/12-960.webp", legenda: "Pedido de orçamento" },
      { imagem: "img/af-marcenaria/13.webp", imagemPequena: "img/af-marcenaria/13-960.webp", legenda: "Rodapé" }
    ]
  },
  {
    cliente: "Japa Arte",
    titulo: "Site do artista que transforma metal e sucata em arte",
    categoria: "Sites",
    ano: 2026,
    cidade: "Goioerê",
    capa: "img/capa-japa-arte.webp",
    capaPequena: "img/capa-japa-arte-800.webp",
    descricaoDaImagem: "Página inicial do site Japa Arte: faíscas de solda sobre metal e o título Onde sobra metal, nasce arte.",
    descricao: "Site para um artista de Goioerê que faz esculturas e peças de decoração em metal e sucata: a história que começou no quintal da mãe, as obras, o processo e as encomendas e parcerias pelo WhatsApp.",
    servicos: ["Site", "História e portfólio", "Textos", "Encomendas pelo WhatsApp"],
    link: "https://amaroluiz.github.io/james/",
    telas: [
      { imagem: "img/japa-arte/01.webp", imagemPequena: "img/japa-arte/01-960.webp", legenda: "Abertura" },
      { imagem: "img/japa-arte/02-celular.webp", legenda: "Abertura no celular", formato: "celular" },
      { imagem: "img/japa-arte/03.webp", imagemPequena: "img/japa-arte/03-960.webp", legenda: "Do quintal para o mundo" },
      { imagem: "img/japa-arte/04.webp", imagemPequena: "img/japa-arte/04-960.webp", legenda: "O reconhecimento" },
      { imagem: "img/japa-arte/05-celular.webp", legenda: "Obras no celular", formato: "celular" },
      { imagem: "img/japa-arte/06.webp", imagemPequena: "img/japa-arte/06-960.webp", legenda: "Obras em destaque" },
      { imagem: "img/japa-arte/07.webp", imagemPequena: "img/japa-arte/07-960.webp", legenda: "Relógio Elefante" },
      { imagem: "img/japa-arte/08.webp", imagemPequena: "img/japa-arte/08-960.webp", legenda: "Todas as obras" },
      { imagem: "img/japa-arte/09-celular.webp", legenda: "Processo no celular", formato: "celular" },
      { imagem: "img/japa-arte/10.webp", imagemPequena: "img/japa-arte/10-960.webp", legenda: "Do descarte à arte" },
      { imagem: "img/japa-arte/11.webp", imagemPequena: "img/japa-arte/11-960.webp", legenda: "Acabamento" },
      { imagem: "img/japa-arte/12.webp", imagemPequena: "img/japa-arte/12-960.webp", legenda: "Encomendas" },
      { imagem: "img/japa-arte/13-celular.webp", legenda: "Contato no celular", formato: "celular" },
      { imagem: "img/japa-arte/14.webp", imagemPequena: "img/japa-arte/14-960.webp", legenda: "Parcerias" }
    ]
  },
  {
    cliente: "Amarus Freire Estética",
    titulo: "Site de clínica de estética com agendamento de avaliação",
    categoria: "Sites",
    ano: 2026,
    cidade: "Goioerê",
    capa: "img/capa-af-estetica.webp",
    capaPequena: "img/capa-af-estetica-800.webp",
    descricaoDaImagem: "Página inicial do site Amarus Freire Estética: retrato de uma mulher de olhos fechados e o título A sua melhor versão, com naturalidade.",
    descricao: "Site para uma clínica de estética facial e corporal: procedimentos, a jornada da avaliação ao acompanhamento, segurança, quem cuida, dúvidas frequentes e o agendamento de avaliação.",
    servicos: ["Site institucional", "Textos", "SEO local", "Agendamento pelo WhatsApp"],
    link: "https://amaroluiz.github.io/Estetica/",
    telas: [
      { imagem: "img/af-estetica/01.webp", imagemPequena: "img/af-estetica/01-960.webp", legenda: "Abertura" },
      { imagem: "img/af-estetica/02-celular.webp", legenda: "Abertura no celular", formato: "celular" },
      { imagem: "img/af-estetica/03.webp", imagemPequena: "img/af-estetica/03-960.webp", legenda: "Manifesto" },
      { imagem: "img/af-estetica/04.webp", imagemPequena: "img/af-estetica/04-960.webp", legenda: "Procedimentos" },
      { imagem: "img/af-estetica/05-celular.webp", legenda: "Procedimentos no celular", formato: "celular" },
      { imagem: "img/af-estetica/06.webp", imagemPequena: "img/af-estetica/06-960.webp", legenda: "A jornada na clínica" },
      { imagem: "img/af-estetica/07.webp", imagemPequena: "img/af-estetica/07-960.webp", legenda: "Etapas da jornada" },
      { imagem: "img/af-estetica/08.webp", imagemPequena: "img/af-estetica/08-960.webp", legenda: "Segurança" },
      { imagem: "img/af-estetica/09-celular.webp", legenda: "Jornada no celular", formato: "celular" },
      { imagem: "img/af-estetica/10.webp", imagemPequena: "img/af-estetica/10-960.webp", legenda: "Em números" },
      { imagem: "img/af-estetica/11.webp", imagemPequena: "img/af-estetica/11-960.webp", legenda: "Quem cuida" },
      { imagem: "img/af-estetica/12-celular.webp", legenda: "Agendamento no celular", formato: "celular" },
      { imagem: "img/af-estetica/13.webp", imagemPequena: "img/af-estetica/13-960.webp", legenda: "Vamos começar" },
      { imagem: "img/af-estetica/14.webp", imagemPequena: "img/af-estetica/14-960.webp", legenda: "Rodapé" }
    ]
  }
];
