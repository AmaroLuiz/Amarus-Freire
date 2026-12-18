# Dúvidas e riscos — para decidir antes da fase 2

> Cada dúvida traz a **recomendação** em negrito. Responda só onde discordar; o resto segue como recomendado.
> As referências `arquivo:linha` estão detalhadas nos anexos de [INVENTARIO.md](INVENTARIO.md).

## Dúvidas (decisões suas)

### Serviços
**D1. O E-commerce (`peso: 0`) deve estar no ar?** O comentário dos dados diz "fora do índice e dos pacotes", mas hoje ele tem página, aparece na categoria, no sitemap, no configurador e no talão de Projetos. `peso: 0` nunca escondeu nada.
→ **Manter no ar como está e usar o novo `ativo` se quiser tirar.** (No exemplo ele aparece inativo só para ilustrar.)

**D2. Serviço inativo que faz parte de um pacote:** some o pacote inteiro, ou o pacote continua sem aquele item?
→ **Some o pacote inteiro.** O preço do pacote é digitado à mão para um conjunto; sem um item, o preço e a "economia" ficam errados. O painel avisa quais pacotes vão sumir.

**D3. Objetivo do Começar projeto que fica sem nenhum serviço sugerido** (ex.: os 3 serviços 3D inativos):
→ **O objetivo continua aparecendo**, sem sugestão (o visitante escolhe as peças à mão). Hoje, se um id sugerido sumir, a página inteira quebra (`comecar.js:117`); o build passa a impedir isso.

**D4. Nome curto do serviço:** hoje há dois mapas que não batem (`gerar.mjs:937` "Sites", "Avisos"… e `comecar.js:23` "Site", "Notificações automáticas"…). 
→ **Dois campos no serviço**: `rotuloAtalho` (pílulas do cartaz, ≤ 16) e `nomeCurto` (configurador e mensagem, ≤ 24). Mantém tudo idêntico. Se preferir um só, alguns rótulos mudam de texto.

**D5. Mural de serviços de Quem somos** (9 cartões com foto e frase): ligar à coleção de Serviços (some quando o serviço fica inativo) ou deixar como texto livre da página?
→ **Texto livre da página, com um campo opcional "serviço ligado"**: se o serviço ligado estiver inativo, o cartão some. Os nomes de lá são diferentes dos nomes dos serviços ("Sites + Manutenção mensal").

**D6. Títulos e descrições de SEO acima do limite.** 24 títulos passam de 60 caracteres (18 serviços, 3 categorias, índice de Serviços, home e Projetos) e 11 descrições passam de 155 (4 serviços, 3 categorias, índice de Serviços, home, Quem somos e Começar projeto). O painel avisa acima de 60 / 155 e bloqueia acima de 70 / 165: **11 títulos e 8 descrições não poderão ser salvos pelo painel até serem encurtados**.
→ **Reescrever todos na fase 3** (eu proponho os textos, você aprova). Junto, decidir se o " | Amarus Freire" passa a ser colocado sozinho pelo build (economiza 16 caracteres em cada título).

**D7. Projetos: 3 a 5 telas por site.** Hoje são 13–14 telas por projeto (54 no total), e o código não tem limite. O painel vai travar em 5.
→ **Você escolhe quais 5 ficam em cada projeto antes da migração** (fase 3). Os arquivos das outras telas ficam guardados, só saem da lista. Os textos "54 telas", "Quatro sites" e "4 sites no ar" passam a ser calculados.

**D8. Onde o build escreve as páginas.**
- (A) **Pasta `_site/`** separada, só no GitHub Actions; o repositório guarda só os modelos e o `conteudo/`. O servidor local passa a servir `_site/` depois de rodar o build.
- (B) No lugar, como o `gerar.mjs` faz hoje; o Actions roda o build e faz um commit de volta com as páginas geradas.
→ **(A)**. Sem commits automáticos e sem páginas desatualizadas no repositório. Custo: para ver o site local é preciso rodar `node ferramentas/build/construir.mjs` antes (um comando).

**D9. "TODO: confirmar" visível no site.** Há TODOs nos dados (8, mais 3 compromissos marcados) e no código (`gerar.mjs:1125, 1225, 1242`), e alguns aparecem pintados de amarelo nas páginas.
→ **O build bloqueia a publicação enquanto existir "TODO" em texto público**, com a lista do que falta. No painel, um campo "a confirmar" por item substitui o TODO no texto. Precisa de você para fechar os textos de cancelamento, fidelidade, horas de manutenção e os depoimentos.

**D10. Página antiga de serviço que deixou de existir** (id trocado ou apagado no código): hoje ela fica no ar para sempre.
→ **O build apaga a pasta** e o endereço passa a cair na página "não disponível" só se o serviço ainda existir como inativo; senão, 404.

**D11. CTAs finais especiais (15 animações).** Os arquivos dizem "não editar à mão", mas o script que os monta a partir de `/teste-cta-*` não está no repositório.
→ **No painel: só escolher qual CTA cada página usa** (`padrão` ou um dos 15). Os textos deles continuam no código por enquanto. Se você tiver o script `montar_ctas`, dá para abrir título, texto e botão também.

**D12. Categorias fixas.** Criar uma 4ª categoria exige cores, cartaz, botão final e mockups no código.
→ **O painel não cria nem apaga categoria**; só edita as 3.

### Páginas
**D13. Depoimentos da home: hoje cabe só 1** (o trilho não tem carrossel).
→ **Lista travada em 1 por enquanto.** Um carrossel é trabalho de design, fora deste projeto.

**D14. Hero da mesa (vídeos do Blender) e Portal no A ficam fora do painel?** Trocar exige novo render com os mesmos quadros e ajuste de código.
→ **Sim, ficam fora.** Os textos do hero (frase, temas, título, botão) ficam editáveis.

**D15. Mapa de Quem somos (34 cidades).** As cidades estão presas ao desenho do IBGE.
→ **Lista só de leitura no painel.** O título e a lede ficam editáveis, e "33/34 cidades" e "70 km" passam a vir dos dados.

**D16. Conteúdo marcado ⟦provisório⟧** (11 trechos de Quem somos, fotos `hero/equipamento.jpg` e `hero/porque.jpg`, "Fundado em 2023") e a **mesma estatística em 3 formas** ("700 mil", "700 mil+", "707,8 mil") e o **cliente com 3 nomes** ("Lute Sistemas & Segurança", "Lute Segurança e Automação", "LUTE…").
→ **Migrar como está** (idêntico) e você corrige pelo painel depois. Para a estatística e o nome do cliente, diga qual forma vale e eu unifico na migração.

**D17. Começar projeto:** o placeholder da cidade é "Goioerê" e Projetos põe ", PR" fixo depois da cidade do cliente.
→ **Manter**; os dois viram campos (placeholder editável; `uf` no projeto, padrão PR).

**D18. Imagens de compartilhamento (OG).** Hoje são prints da abertura de cada página feitos à mão (Chrome + ffmpeg, ~6 min para todas). Se um título do topo mudar, a imagem fica velha.
→ **Um job separado no GitHub Actions, rodado por você com um botão** ("Atualizar imagens de compartilhamento"), não a cada publicação. Atenção: rodar hoje grava o aviso "Site em construção" em todas as imagens; o job vai esconder o aviso no print.

**D19. Vídeos de motion de Serviços** (`motion-reel-01`, `-02`, `motion-explicativo`) não existem ainda; a vitrine mostra um desenho no lugar.
→ **Campos de vídeo vazios na migração**; quando você enviar pelo painel, passam a aparecer (com as regras de 30 s / sem som).

---

## Riscos técnicos (o que pode dar errado e como evitar)

| # | Risco | Onde | Como evitar |
|---|---|---|---|
| R1 | **Build quebra por id inexistente**: 8 lugares fazem `svc(id).x` sem checar | `gerar.mjs` 688/738, 701, 1004, 1077, 1241, 1288, 1355, 1569; `comecar.js:117` | Fase 2: carregador valida todas as referências antes de gerar e ignora inativos; testes com 1 serviço inativo de cada categoria |
| R2 | **Textos que só existem em JS** não aparecem no HTML; editar o JSON não teria efeito | `js/botoes.js:6-8`, `js/aviso.js:18-22`, `js/solucoes.js:130`, `projetos.js:21/562/632`, `link.js:107-108`, `caminho.js:187-268`, `quem-somos.js:15-42/133-170`, `comecar.js:23-48/233-263/329-376/582` | O build injeta esses textos como `data-*` ou como um objeto `window.TEXTOS` gerado; o JS lê de lá. Mexe no JS só para trocar a origem do texto, sem mudar comportamento |
| R3 | **Conteúdo duplicado** diverge (número em 13+ lugares, menu/rodapé em 5 cópias, descrição da home em 5 versões, preços no FAQ) | ver INVENTARIO §2 e §7 | Uma fonte por dado (`site.json`, `navegacao.json`, marcadores `{{preco:…}}`) |
| R4 | **Layout quebra com texto longo**: nomes gigantes `nowrap`, letras animadas uma a uma, palavras das peças de valores (≤ 7), placas do caminho 3D que cortam sem aviso, cartões de altura fixa | anexos 1–3, colunas "Limite" | Limites rígidos no painel; na fase 2/3 testar cada campo no limite máximo em 375 px e 1440 px |
| R5 | **Diferença visual depois da migração** (espaços, entidades HTML, `&nbsp;`, ordem de atributos, `?v=` de cache) | todas | Comparação automática de prints desktop/celular por página; o HTML gerado é comparado também como texto (diff normalizado) |
| R6 | **`css/bundle.css` remendado à mão** (bloco "motion" sem origem, regras coladas no fim) | `css/bundle.css:2701-2815` | Não regerar o bundle nesta obra; o build copia o arquivo como está |
| R7 | **Mídia compartilhada**: fotos em `quem-somos/img/servicos/` usadas por 3 páginas; telas de projetos usadas pela home | — | O painel nunca apaga arquivo "sem uso"; remover mídia é manual e listado |
| R8 | **URL do WhatsApp longa** no configurador (muitos serviços + campos livres cheios passam de ~2.000 caracteres) | `comecar.js:233-266` | Validar no build só os textos fixos; o comportamento em execução fica como está (fora do escopo) |
| R9 | **Sessões antigas do configurador**: trocar o texto de uma opção (prazo, investimento, "já existe") invalida o que quem já visitou deixou salvo | `comecar.js:60-66` | A opção passa a ter id fixo e rótulo editável; a migração gera os ids a partir dos textos atuais |
| R10 | **Rastreamento do GA4** depende de `data-origem` e `?origem=` | ~40 botões | Ficam no template, fora do painel; checar no relatório do GA depois da fase 3 |
| R11 | **Cenas com data** nos mockups envelhecem ("15 de dezembro", "Pauta de janeiro", "Vendas dezembro.xlsx") | `telas-*.mjs`, `ctas*.mjs` | Fora do painel; registrar como melhoria futura |
| R12 | **`admin-plano/` sem bloqueio**: a pasta não está no git nem no robots; se for enviada à Hostinger, fica pública | raiz | Na fase 5, o deploy envia só a saída do build (`_site/`), nunca `admin-plano/`, `conteudo/` cru ou `ferramentas/` |
| R13 | **Limites do Sveltia** (verificados na documentação em 18/12/2026): converte imagem só para WebP e em um tamanho; não valida duração de vídeo; tradução do painel para português não confirmada | — | AVIF, tamanhos e vídeo ficam no build (Actions); se não houver português, o painel fica em inglês com rótulos dos campos em português |
| R14 | **`link` vazio quebra o seletor de Projetos** (`link.js` gera `href="undefined"`) e "0 telas" aparece se não houver telas | `link.js:96-127, 187` | `link` obrigatório no painel; ajuste pequeno no `link.js` na fase 3 |
