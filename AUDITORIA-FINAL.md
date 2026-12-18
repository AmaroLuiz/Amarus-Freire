# Auditoria final do site Amarus Freire

Data: 16/12/2026. Só levantamento: **nenhum arquivo do site foi corrigido ou apagado**. Os únicos itens novos no projeto são este relatório e a pasta `auditoria-prints/`.

## Correções já feitas

**16/12/2026, bloco "Navegação e WhatsApp" (L1 a L13).** O L14 continua aberto: falta a sua confirmação.

- **Menu único em todas as páginas.** Projetos, Quem somos e as 28 de serviço agora têm o mesmo menu da home: Início, Quem somos, Serviços, Caso real, Contato, mais "Nossos projetos", "Agendar conversa" e "Começar projeto".
  - Saíram os itens quebrados "Resultados" e "Processo".
  - Nas páginas de serviço saíram os atalhos Software, Marketing e Automação, e o "Pedir orçamento" deu lugar a "Começar projeto". As categorias continuam na barra do topo, em "Serviços", e nas próprias páginas.
- **Todo link de WhatsApp das 32 páginas tem texto pronto.**
  - Agendar conversa: "Olá! Quero agendar uma conversa com a Amarus Freire."
  - Rodapé: "Olá! Vim pelo site da Amarus Freire e quero conversar sobre um projeto."
  - CTA final da home: "Olá! Vim pelo site da Amarus Freire e quero tirar meu projeto do papel."
  - Projetos: "Olá! Vi os projetos no site da Amarus Freire e quero conversar sobre o meu." Os links que o JS preenche ganharam esse texto como reserva.
- **`target="_blank" rel="noopener"`** nos links externos de Projetos e do Começar projeto.
- **GA4.**
  - A home agora mede todo clique em WhatsApp, com `data-wa` e `data-origem`: hero, menu, cta-final, rodape e rodape-social.
  - Projetos passou a usar `click_whatsapp`, como o resto do site.
- **Configurador.**
  - Se o navegador barrar a janela nova, o painel final diz "Falta só abrir o WhatsApp." em vez de "Sua mensagem está pronta no WhatsApp."
  - A `origem` da URL só aceita letras minúsculas, números e hífen. Qualquer outro valor vira "comecar-projeto".
- **Gerador.** O `servicos/gerar.mjs` recebeu o mesmo menu e os mesmos links de rodapé. Rodado numa cópia, ele gera essas partes iguais às páginas. O P2 continua valendo para e-mail, @, frases e links do rodapé.

**16/12/2026, bloco "Commit e gerador" (P1 a P3).** Os commits estão no branch `correcoes-lancamento`, ainda **não** em `main`.

- **P2.** O `servicos/gerar.mjs` recebeu as correções feitas à mão nas páginas:
  - e-mail `contato@` no rodapé e no JSON-LD;
  - "amarus_freire" e "Chama no WhatsApp ou manda um e-mail." no rodapé;
  - link "Começar projeto" no rodapé e "Goioerê, PR" no ©;
  - `?v=5`/`?v=7` do cursor;
  - "Manda mensagem." no índice de Serviços;
  - `aria-current` no rodapé do índice.
- **P3.** As 28 páginas foram regeradas. Antes e depois só mudam as versões de cache, menos em Sites, que ganhou os botões novos.
- **P1.** Três commits:
  - `34068af`: páginas de teste novas;
  - `be4512f`: home, Projetos, Quem somos, Começar projeto, CSS/JS compartilhados, incluindo `solucoes.*`, `link.*` e `pedido.*`;
  - `d61a727`: gerador e páginas de serviço.
- **Ficaram fora do commit:**
  - este relatório e `auditoria-prints/`, porque se o deploy publicar o repositório inteiro, eles ficariam no ar (veja T1);
  - `.claude/launch.json`, que é só configuração local.

**16/12/2026, bloco "Publicação e SEO".** Commit `fc585fa` no branch `correcoes-lancamento`.

- **✅ S1, S2, S3.** Cada página compartilha um print do próprio topo (hero), em 1200×630: home, Começar projeto, Projetos, Quem somos, Serviços, as 3 categorias e os 24 serviços (commit `50353a0`, que substituiu as imagens de texto do `fc585fa`).
  - Para refazer depois de mudar um topo: `node ferramentas/og/capturar.mjs` (todas) ou `node ferramentas/og/capturar.mjs /projetos/` (só uma). Precisa do Chrome e do ffmpeg.
  - Quem somos é fotografada antes de trocar de capítulo sozinha. Em Projetos o print é recortado no bloco do título, porque na tela o "Goioerê" começa abaixo da dobra.
- **✅ S4.** O `servicos/gerar.mjs` agora escreve o `sitemap.xml` com 32 endereços: as 5 páginas principais e as 28 de Serviços. Todas respondem 200.
- **✅ S5.** Nova `404.html` com menu, rodapé, atalhos, "Começar projeto" e WhatsApp com texto pronto. Fica fora do Google (noindex) e também é gerada pelo `gerar.mjs`.
  - O servidor local de teste não mostra a 404 sozinho, mas GitHub Pages, Netlify e Vercel mostram.
- **✅ S7, S8.**
  - `grid.webp` caiu de 444 KB para 149 KB (1000px de largura, suficiente para o tamanho em que a home o mostra em telas 2x).
  - `hero_banner_blue.png` não é mais a imagem de compartilhamento e só aparece em CSS morto (veja P4).
- **✅ S9.** A `goioere-centro-2400` só é baixada em telas grandes, pelo `srcset`. Está ok.

**Ainda aberto:** S6 (CNAME) e T1 (documentos internos no ar) dependem de onde o site vai ser hospedado.

**16/12/2026, bloco "Design e animações".** Commit `827cf99` no branch `correcoes-lancamento`.

- **✅ V1.** A placa do Capítulo 01 fica invisível enquanto o título "Todo site começa num rabisco." está na tela e aparece quando ele sai. [Print depois](auditoria-prints/05b-projetos-caminho-abertura-corrigida-desktop.jpg)
- **✅ A1.** A persiana inteira roda só na primeira página da visita. Nas seguintes ela só conta e some, em menos de 1 s. O mínimo da primeira vez caiu de 2 s para 1,7 s, o tempo da própria entrada.
  - Medir o tempo no painel do navegador não deu número confiável, porque ele rodava a 6 quadros por segundo.
- **✅ V3, A2.** Nos campos de digitar volta o cursor de texto e o notebook some. Com "reduzir movimento" no sistema, o cursor customizado nem liga.
- **✅ A3.** O bloco de movimento reduzido dos botões agora vale também para o próprio botão e zera os atrasos.
- **✅ A4.** O aviso do GSAP sumiu: a animação só roda se `.cartaz__fundo` existir.

Conferidos e deixados como estão (☑️):
- **V2.** O título "cortado" era o palco do caminho ainda entrando na tela durante a rolagem. Com o V1 corrigido, não sobra nada estranho.
- **V5.** No mobile, o `h1` fica a 28px do menu. Está ok.
- **A5.** Os `<video>` não têm `src` no HTML e, sem JS, aparece uma `<img>` com o quadro final. O poster não faz falta.

**Ainda abertos neste bloco:**
- **V4** (100vw do caminho): são ~8px do fundo 3D fora da tela, sem efeito visível, e mexer arrisca o enquadramento. Fica para depois.
- **V6** (título da página Tráfego pago): é texto. Preciso que você escolha a frase.
- **V7, V8** (carrossel com um depoimento e fonte Roboto): esperam a sua decisão.

Testado no navegador (bloco "Navegação e WhatsApp"):
- menu, ações e links em 8 páginas;
- texto e evento do CTA final da home, com o interruptor desligado e ligado;
- evento do rodapé na home e em Projetos;
- painel do configurador simulando janela bloqueada e uma `origem` com lixo;
- menu aberto numa página de serviço;
- console sem erros em Projetos e Quem somos.

## Como foi feito

- Foram 32 páginas reais. Cada uma foi aberta no navegador em 1440px e em 375px. Em todas foram lidos console e rede, medida a rolagem lateral, procuradas imagens quebradas e fontes que não carregaram, e testados os elementos que ficam invisíveis ao rolar.
- No código: grep de links, WhatsApp, `target`/`rel`, TODOs, órfãos, metas e títulos. Também comparei o menu e o rodapé de todas as páginas.
- O configurador `/comecar-projeto/` foi percorrido nos 7 objetivos até a mensagem final do WhatsApp. A mensagem não foi enviada.
- O gerador de `/servicos/` (`node servicos/gerar.mjs`) foi rodado numa **cópia fora do projeto** e o resultado foi comparado com as páginas atuais.

## Resumo

| Categoria | 🔴 | 🟡 | ⚪ | Total |
|---|---|---|---|---|
| 1. Links e navegação | 0 | 9 | 5 | 14 |
| 2. Design | 0 | 3 | 5 | 8 |
| 3. Animações | 0 | 3 | 4 | 7 |
| 4. Conteúdo provisório | 14 | 4 | 2 | 20 |
| 5. Pendências no código | 2 | 2 | 5 | 9 |
| 6. Páginas de teste e arquivos soltos | 0 | 1 | 2 | 3 |
| 7. Publicação e SEO | 0 | 4 | 5 | 9 |
| **Total** | **16** | **26** | **28** | **70** |

🔴 bloqueia lançamento · 🟡 importante · ⚪ detalhe

**Os 4 assuntos que mais pesam:**
1. **Conteúdo provisório no ar.** Há preços fictícios, 12 "TODO" amarelos visíveis, fotos "em breve" na Quem somos, 9 "vídeos" que são slideshows e um portfólio que ainda precisa ser confirmado como real.
2. **Arquivos sem commit.** A home e a página Projetos carregam CSS e JS que nunca foram commitados (`solucoes.*`, `link.*`, `pedido.*`). Se o deploy sair do git, essas páginas sobem quebradas.
3. **O gerador de Serviços está atrasado em relação às páginas.** Corrigir preços e TODOs exige regerar, e regerar hoje desfaz correções: o e-mail volta a ser `amarusfreire@gmail.com`, o rodapé volta a mostrar "Entre em contato…" e o perfil volta a aparecer como "amarus_Freire".
4. **Problemas de navegação.** Projetos e Quem somos têm âncoras quebradas no menu. Há 3 menus diferentes no site. Vários links de WhatsApp vão sem texto pronto.

**O que passou sem problema:**
- Desktop e mobile, nas 32 páginas: nenhum erro de JS (só um aviso do GSAP), nenhum 404, nenhuma imagem quebrada e nenhuma rolagem lateral (`scrollWidth` 375 em todas no mobile).
- Fontes (Space Grotesk, Inter, JetBrains Mono, Playfair, Anton, Pinyon) carregam.
- O número de WhatsApp é idêntico nas 237 ocorrências.
- `#contato` existe em todas as páginas.
- O ano do © é atualizado por JS.
- `lang="pt-BR"`, canonical, favicon e um único `h1` em todas as páginas, sem salto de nível de título.
- Títulos e descrições únicos.
- `robots.txt` existe.
- O foco visível existe (outline de 2,4px).
- `js/home.js` foi apagado e nenhuma página o chama mais.
- O configurador monta a mensagem completa nos 7 objetivos, e o campo nome trava o envio com o aviso de erro visível.

---

## 1. Links e navegação

| # | Gravidade | Página | Arquivo:linha | Problema | Correção sugerida |
|---|---|---|---|---|---|
| ✅ L1 | 🟡 | Projetos, Quem somos | `projetos/index.html:149-150`, `quem-somos/index.html:228-229` | Os itens "Resultados" (`/#results`) e "Processo" (`/#processo`) apontam para seções que não existem mais na home. O clique só leva ao topo da home. | Usar o mesmo menu da home (Início, Quem somos, Serviços, Caso real, Contato) ou remover os dois itens. |
| ✅ L2 | 🟡 | 28 páginas de serviço | `servicos/gerar.mjs` (template do cabeçalho) | O menu não tem o botão "Começar projeto", que o PRODUCT.md pede em todo o site. Tem "Pedir orçamento", que vai direto ao WhatsApp. | Incluir "Começar projeto" (`/comecar-projeto/?origem=menu`) no template e regerar (veja P2 antes). |
| ✅ L3 | 🟡 | Todas | `index.html`, `projetos/index.html`, `quem-somos/index.html`, `servicos/gerar.mjs` | Há 3 menus diferentes. Home: Início/Quem somos/Serviços/Caso real/Contato. Projetos e Quem somos: mais Resultados/Processo quebrados. Serviços: Início/Serviços/Software/Marketing/Automação/Quem somos. | Escolher um menu único e aplicar nos três lugares. |
| ✅ L4 | 🟡 | Home, Projetos, Quem somos | `index.html:223`, `projetos/index.html:157`, `quem-somos/index.html:236` | "Agendar conversa" abre o WhatsApp sem texto pronto, e o PRODUCT.md exige texto em todo link. | Adicionar `?text=` (ex.: "Olá! Quero agendar uma conversa com a Amarus Freire."). |
| ✅ L5 | 🟡 | Home | `index.html:957` | O botão final "Falar no WhatsApp agora" vai **sem texto** no estado padrão (interruptor "modo grande empresa" desligado). O balão mostra "Oi! Quero tirar meu projeto do papel.", mas essa frase não vai na mensagem. | Pôr no `href` original o `?text=` com a frase do balão. O `js/botoes.js` já restaura o href original ao desligar. |
| ✅ L6 | 🟡 | 31 páginas com rodapé | `index.html:995, 1053`, `quem-somos/index.html:943, 1001`, rodapé de `projetos/index.html`, rodapé em `servicos/gerar.mjs` | O botão "Falar com a gente" e o ícone de WhatsApp do rodapé vão sem texto pronto. | Texto padrão, ex.: "Olá! Vim pelo site da Amarus Freire." |
| ✅ L7 | 🟡 | Projetos | `projetos/index.html:329, 422, 480, 504` | Mais 4 links de WhatsApp sem texto pronto. | Mesmo tratamento do L6, com texto que cite a página Projetos. |
| ✅ L8 | 🟡 | Projetos | `projetos/index.html:329-330` | Links externos (wa.me e Instagram) sem `target="_blank" rel="noopener"`, diferente do resto do site. | Adicionar os atributos. |
| ✅ L9 | 🟡 | Home | `js/solucoes.js:630` (único rastreio na home) | Só os botões da seção "Nós resolvemos isso" mandam evento ao GA4. Menu, CTA final e rodapé da home não são medidos. | Um script comum que rastreie todo `a[href*="wa.me"]` com `data-origem`. |
| ✅ L10 | ⚪ | Projetos | `projetos/projetos.js:948` | O evento se chama `clique_whatsapp`. No resto do site é `click_whatsapp`, então o GA4 conta os dois separados. | Padronizar em `click_whatsapp`. |
| ✅ L11 | ⚪ | Começar projeto | `comecar-projeto/index.html:228` | Link de WhatsApp sem `target="_blank"`, ao contrário do resto do site. | Adicionar `target`/`rel`. |
| ✅ L12 | ⚪ | Começar projeto | `comecar-projeto/comecar.js:481-515` | O `window.open` só roda depois de uma animação assíncrona. O Safari e o iOS podem barrar a janela como pop-up. O link reserva `[data-reserva]` existe, então o visitante não fica preso, mas precisa clicar de novo. | Abrir o WhatsApp no próprio clique ou mostrar direto o link reserva. |
| ✅ L13 | ⚪ | Começar projeto | `comecar-projeto/comecar.js` (evento GA) | O parâmetro `origem` vem da URL sem filtro, então qualquer valor digitado vira dado no GA. | Aceitar só uma lista de origens conhecidas. |
| L14 | ⚪ | Começar projeto | `comecar-projeto/index.html` | A página não tem rodapé e o menu só tem "Voltar ao site". Parece proposital (funil). | Confirmar. |

## 2. Design

| # | Gravidade | Página | Arquivo:linha | Problema | Correção sugerida |
|---|---|---|---|---|---|
| ✅ V1 | 🟡 | Projetos (desktop 1440×900) | `projetos/caminho.css`, `projetos/caminho.js` | Na abertura do caminho, o título "Todo site começa num rabisco." fica **por cima do cartão do Capítulo 01**. O nome do projeto e a descrição ficam ilegíveis. [Print 05](auditoria-prints/05-projetos-caminho-titulo-sobreposto-desktop.jpg) | Reservar espaço para o título ou só mostrar o cartão depois que o título sair. |
| ☑️ V2 | 🟡 | Projetos (desktop) | `projetos/caminho.css`, `projetos/caminho.js` | Perto de scrollY ≈ 2985, o mesmo título fica cortado na borda de baixo da tela. | Ajustar a posição e a altura do bloco fixo. |
| ✅ V3 | 🟡 | Todas (desktop com mouse) | `css/cursor-notebook.css` | `cursor: none !important` vale para tudo, inclusive campos de texto. No configurador, o cursor de texto (I) some. | Devolver o cursor nativo em `input`, `textarea`, `select` e `[contenteditable]`. |
| V4 | ⚪ | Projetos (1440) | `projetos/projetos.css` | O `main` mede 100vw (vai de -8 a 1432px). O `overflow: clip` do body corta cerca de 8px à direita. | Trocar `100vw` por `100%`. |
| ☑️ V5 | ⚪ | Home (mobile) | `css/bundle.css` (hero) | No fim do hero, o `h1` fica a ~10px do menu fixo e parece apertado. | Dar mais respiro no topo. |
| V6 | ⚪ | Tráfego pago | `servicos/dados-servicos.js` (entrada trafego-pago) | O `h1` é "Marketing / Tráfego pago". As páginas irmãs usam uma frase de abertura como título. | Escrever a frase própria. |
| V7 | ⚪ | Home | `index.html:779-792` | A seção "Caso real" é um carrossel com um card só. | Esconder os controles até haver 2 ou mais depoimentos. |
| V8 | ⚪ | Home | `index.html:779-792` | O card do depoimento usa Roboto, que o site não carrega. Em quem não tem a fonte instalada, ele aparece em Arial. Pode ser de propósito, para imitar avaliação do Google. | Confirmar ou carregar a Roboto. |

## 3. Animações

| # | Gravidade | Página | Arquivo:linha | Problema | Correção sugerida |
|---|---|---|---|---|---|
| ✅ A1 | 🟡 | Projetos, Quem somos e páginas de serviço (26 páginas) | `js/preloader.js:119` | A tela de carregamento dura no mínimo ~3,5s (`MINIMO = 2000` mais a saída) a cada página interna, inclusive quando o visitante volta a uma página já vista. Aos 3s ainda mostra "100 CARREGANDO". [Print 06](auditoria-prints/06-servicos-preloader-3s-desktop.jpg) | Pular em visitas repetidas na sessão (`sessionStorage`) e reduzir o mínimo. |
| ✅ A2 | 🟡 | Todas | `css/cursor-notebook.css`, `js/cursor-notebook.js` | O cursor animado não tem nenhuma checagem de `prefers-reduced-motion` (5 animações no CSS e 3 no JS). | Desligar rastro e animações com reduced-motion. |
| ✅ A3 | 🟡 | Todas | `css/botoes.css` | São 30 animações e só 1 bloco de reduced-motion. | Cobrir as demais. |
| ✅ A4 | ⚪ | 26 páginas de serviço (todas menos sites-3d e produtos-3d) | `servicos/servicos.js:463` | O console mostra o aviso do GSAP "target .cartaz__fundo not found": o script anima um elemento que o template não gera mais. | Remover a animação ou checar se o elemento existe. |
| ☑️ A5 | ⚪ | Home | `index.html:246-247` | Os `<video>` do hero não têm `poster`. O JS mostra os .webp antes, mas sem JS o espaço fica vazio. | `poster` com o .webp correspondente. |
| A6 | ⚪ | Projetos | `projetos/index.html` (`#work-title`) | O `h2` "Projetos" fica com opacity 0 sob o caminho. Parece proposital, porque continua sendo lido por leitor de tela. | Confirmar. |
| A7 | ⚪ | Home | `hero-mesa/video/*.mp4` | Os .mp4 (1,2 MB e 1,3 MB) são a reserva para navegador sem AV1, como o Safari antigo. No Chromium só baixou o webm. **Não foi testado no Safari.** | Testar num iPhone antes do lançamento. |

## 4. Conteúdo provisório

| # | Gravidade | Página | Arquivo:linha | Problema | Correção sugerida |
|---|---|---|---|---|---|
| C1 | 🔴 | 28 páginas de serviço, home, configurador | `servicos/dados-servicos.js:1-2` | Os preços estão marcados como **"PREÇOS FICTÍCIOS — revisar antes de publicar"**. Eles aparecem nos cards, nas meta descriptions ("A partir de R$ …"), no FAQ da home (`index.html:819`) e na mensagem do configurador. | O dono revisa a tabela e as páginas são regeradas (depois de P2). |
| C2 | 🔴 | Serviços | `servicos/index.html:1164` | TODO amarelo visível no plano: "sem fidelidade longa". [Print 02](auditoria-prints/02-servicos-todo-plano-mobile.jpg) | Confirmar o texto e tirar a marcação (a origem é `dados-servicos.js`). |
| C3 | 🔴 | Serviços | `servicos/index.html:1165` (origem `dados-servicos.js:1115`) | TODO visível: "Até 2 horas por mês de pequenas alterações". | Confirmar com o dono. |
| C4 | 🔴 | Serviços | `servicos/index.html:1193, 1203, 1208` (origem `dados-servicos.js:1141-1149`) | 3 compromissos com TODO visível. | Confirmar cada um. |
| C5 | 🔴 | Serviços | `servicos/index.html:1247, 1251` (origem `dados-servicos.js:1155-1156`) | "TODO: inserir depoimento real" e o card "Espaço reservado para o depoimento real…". [Print 01](auditoria-prints/01-servicos-todo-depoimentos-mobile.jpg) | Pôr depoimentos reais ou esconder a seção. |
| C6 | 🔴 | Fluxos n8n | `servicos/automacao/fluxos-n8n/index.html:605` (origem `dados-servicos.js:943`) | TODO no FAQ: servidor no nome do cliente. | Confirmar. |
| C7 | 🔴 | Gestão de redes | `servicos/marketing/gestao-redes/index.html:597` (origem `dados-servicos.js:565`) | TODO no FAQ: fidelidade e aviso de 30 dias. | Confirmar. |
| C8 | 🔴 | Plataformas | `servicos/software/plataformas/index.html:598` (origem `dados-servicos.js:410`) | TODO no FAQ: o código fica com o cliente. | Confirmar. |
| C9 | 🔴 | Sistemas | `servicos/software/sistemas/index.html:603` (origem `dados-servicos.js:174`) | "TODO: confirmar regra de cancelamento." | Confirmar. |
| C10 | 🔴 | Sites | `servicos/software/sites/index.html:612` (origem `dados-servicos.js:220`) | TODO no FAQ: domínio, conteúdo e código no nome do cliente. | Confirmar. |
| C11 | 🔴 | Quem somos | `quem-somos/index.html` ~343-384; `quem-somos/img/equipe/luiz.jpg`, `roger.jpg`, `henrique.jpg` | As fotos da equipe são imagens provisórias ("Foto do … em breve"). [Print 04](auditoria-prints/04-quem-somos-foto-equipe-placeholder-mobile.jpg) | Fotos reais em 4:5 (1200×1500). |
| C12 | 🔴 | Quem somos | `quem-somos/img/hero/equipamento.jpg`, `porque.jpg` (slides 02 e 03 do hero; tamanho esperado comentado nas linhas 253 e 326) | O fundo do hero mostra o texto "Foto … em breve" atrás do menu. [Print 03](auditoria-prints/03-quem-somos-abertura-placeholder-mobile.jpg) | Fotos reais em 3:2 (2400×1600). |
| C13 | 🔴 | Home | `index.html:433, 439, 445, 548, 554, 560, 663, 669, 675` | Os 9 "vídeos" da seção "Nós resolvemos isso" são slideshows de imagens com cronômetro 0:15, botão Pausar e tela cheia. O `data-src` está vazio, e o próprio código diz "vídeo real: ponha data-src". Quem visita acha que é vídeo. | Vídeos reais ou trocar a cara de player por galeria. |
| C14 | 🔴 | Projetos e prévias na home | `projetos/lista-de-projetos.js:78-173`, `projetos/index.html:233` | 3 dos 4 projetos se chamam "Amarus Freire Arquitetura / Marcenaria / Estética", estão hospedados em `amaroluiz.github.io` e nenhum tem a flag `exemplo`. A página diz "Quatro sites em 2026, 54 telas…". Se forem demonstrações, aparecer como cliente fere a regra "não inventar clientes". | O dono confirma se são clientes reais. Se forem demos, marcar como "projeto conceito". |
| C15 | 🟡 | Dashboards, E-commerce, home | `servicos/dados-servicos.js:345, 421`, `index.html:561` | O serviço Dashboards é ilustrado com um print do **Analytics do TikTok** (arquivo `sistemas-720.webp`, alt "Painel de métricas…"). O E-commerce usa o catálogo do Japa Arte. O nome do arquivo engana. | Prints de dashboard e e-commerce feitos pela agência, e arquivo renomeado. |
| C16 | 🟡 | Home | `index.html:779-792` | Depoimento do Wagner (Lute Sistemas). | Confirmar a autorização e o texto. |
| C17 | 🟡 | Home, Quem somos | `index.html:594, 870`; `quem-somos/index.html:10, 689` | Números a confirmar: "desde 2023" e "700 mil+ visualizações". O print mostra 707,8 mil, de 8/set/2025 a 7/set/2026. | O dono confirma os números e o período. |
| C18 | 🟡 | Todas | rodapé e JSON-LD | Não verifiquei se a caixa `contato@amarusfreire.com.br` existe e recebe mensagens. | Mandar um e-mail de teste. |
| C19 | ⚪ | Começar projeto | `comecar-projeto/comecar.js:246` | A mensagem diz "*Estimativa do site:*" mesmo quando o pedido é só de marketing ou automação. | Trocar por "Estimativa do pedido:". |
| C20 | ⚪ | Home (37), Projetos (4), Quem somos (3), Serviços (1 a 3 por página) | várias `<img alt="">` | Muitas imagens são decorativas, mas as prévias de projetos e as telas da seção de soluções na home mostram conteúdo e estão com `alt=""`. | Revisar e dar alt às que informam algo. |

> C2 a C10 somam os 12 TODOs visíveis: 7 em `/servicos/` e 1 em cada uma das 5 páginas.

## 5. Pendências no código

| # | Gravidade | Página | Arquivo:linha | Problema | Correção sugerida |
|---|---|---|---|---|---|
| ✅ P1 | 🔴 | Home, Projetos | `git status` | Arquivos que as páginas **carregam** nunca foram commitados: `css/solucoes.css` e `js/solucoes.js` (home, `index.html:121, 1068`) e `projetos/link.css`, `link.js`, `pedido.css`, `pedido.js` (`projetos/index.html:54-55, 566-567`). Há ainda mais de 40 arquivos modificados sem commit. Se o deploy vem do repositório, as duas páginas sobem sem estilo e sem script nessas seções. | Commitar tudo antes de publicar. |
| ✅ P2 | 🔴 | 28 páginas de serviço | `servicos/gerar.mjs:334, 431, 438, 442, 517` | O gerador está atrasado: as páginas foram corrigidas à mão depois de geradas. Rodar `node servicos/gerar.mjs`, que é necessário para C1 a C10, **desfaz correções**: o e-mail volta a ser `amarusfreire@gmail.com` no rodapé e no JSON-LD, o rodapé volta a "amarus_Freire" e "Entre em contato...", e o `?v=5` do cursor some. No rodapé também voltam o link "Perguntas" (`/#faq`) no lugar de "Começar projeto" e a frase antiga do ©. Testado numa cópia. | Passar essas correções para o `gerar.mjs` antes de regerar. |
| ✅ P3 | 🟡 | Sites | `servicos/software/sites/index.html:62-66, 438-439, 667` | Esta página não foi regerada junto com as outras. Tem botões antigos (sem `bt-whats`/`bt-traco`), `ctas.js?v=mxnnzcwg` e CSS `?v=mxl53a8j`. As outras usam `?v=mxnru9ku`. | Regerar depois de corrigir o P2. |
| P4 | 🟡 | Home | `css/bundle.css` | O bundle não bate com os arquivos-fonte: `pain.css` difere em 30 linhas e `hero.css` em 6. Editar a fonte não muda o site. O bundle também carrega CSS morto (offer, process, results, testimonials, `.hero`). | Definir qual é a fonte de verdade, remontar e tirar o CSS morto. |
| P5 | ⚪ | Home | `index.html:58-61` | Comentário em inglês sobre o bundle, diferente do resto do código. | Traduzir ou remover. |
| P6 | ⚪ | Home | `index.html:89` | Comentário aponta para `/entradas/7-persiana/`, que é laboratório. | Remover se a pasta for apagada. |
| P7 | ⚪ | Várias | `index.html`, `projetos/index.html`, `js/hero-home.js`, `js/solucoes.js`, `css/botoes.css`, `css/solucoes.css`, `projetos/link.css`, `servicos/ctas*.css`/`ctas-servicos.js`, `servicos/gerar.mjs:46, 790-801` | Comentários citam pastas `/teste-*/`. São só comentários, sem dependência, mas ficam no código-fonte publicado. | Opcional: limpar depois de apagar os laboratórios. |
| P8 | ⚪ | Projetos | `projetos/projetos.js:69, 1063, 1151, 1275` | `console.warn` e `console.error` de tratamento de erro. Não há `console.log` solto no código real. | Pode manter. |
| P9 | ⚪ | — | `.claude/launch.json` | Modificado e sem commit. Não afeta o site. | Decidir se entra no commit. |

## 6. Páginas de teste e arquivos soltos

| # | Gravidade | Página | Arquivo:linha | Problema | Correção sugerida |
|---|---|---|---|---|---|
| T1 | 🟡 | — | `PRODUCT.md`, `servicos/PROMPT-SERVICOS.md`, `hero-mesa/*.md`, `teste-cta-servicos/prompt-tr2.md` | Se o deploy publicar a pasta inteira (como o GitHub Pages faz), esses documentos internos ficam acessíveis por URL. O PRODUCT.md fala, por exemplo, em preços fictícios. O `robots.txt` libera tudo (`Allow: /`). | Tirar do deploy ou mover para fora da pasta publicada. |
| T2 | ⚪ | — | 13 pastas de laboratório (tabela abaixo) | Também ficam no ar se o deploy publicar tudo. Todas as páginas têm `noindex`, menos `entradas/_hero.html`, que é um fragmento. | Ver "Pode apagar". |
| T3 | ⚪ | — | `hero-mesa/blender/` (587 MB no disco) | O render já é ignorado pelo git, mas texturas de até 10 MB estão versionadas: `hero-mesa/` e `servicos/_capturas/` somam ~150 MB no repositório, e o `.git` tem 161 MB. | Tirar do repositório se não for mais usado. |

**Inventário do laboratório:**

| Pasta | Tamanho | O que ainda depende dela |
|---|---|---|
| `teste-botoes/` | 64 KB | Nada. Os botões aprovados já estão em `css/botoes.css` e `js/botoes.js`. |
| `teste-cta/` | 20 KB | Nada. A opção C já está no `gerar.mjs`. |
| `teste-cta-categorias/` | 72 KB | **Fonte do `servicos/ctas.mjs`**, gerado pela ferramenta `montar_ctas`. O site publicado não precisa dela, mas sem ela não dá para remontar esses CTAs. |
| `teste-cta-servicos/` | 188 KB | **Fonte do `servicos/ctas-servicos.mjs`** (`montar_ctas_servicos`). Mesmo caso. |
| `teste-cta-projetos/` | 36 KB | Nada. O talão já está em `projetos/pedido.*`. |
| `teste-cursor/` | 28 KB | Nada. |
| `teste-detalhes/` | 136 KB | Nada. |
| `teste-projetos-topo/` | 68 KB | Nada no código. Pela memória do projeto, a decisão do topo de Projetos ainda está aberta. |
| `teste-solucoes/` | 240 KB | Nada. A v4 já está na home. |
| `entradas/` | 297 KB | Nada. O `js/portal-a.js` é independente. Só um comentário em `index.html:89`. |
| `hero-mesa/` (menos `video/`) | ~588 MB | Nada. |
| `hero-mesa/video/` | 4,3 MB | **USADA PELA HOME** (`index.html:51, 242, 245`; `js/hero-videos.js:50`; `js/portal-a.js:234`). |
| `projetos/teste-caminho/` | 24 KB | Nada. |
| `servicos/_capturas/` | 5,7 MB | Nada. São prints de referência. |

## 7. Publicação e SEO

| # | Gravidade | Página | Arquivo:linha | Problema | Correção sugerida |
|---|---|---|---|---|---|
| ✅ S1 | 🟡 | 28 páginas de serviço | `servicos/gerar.mjs:268` | A `og:image` de todas é `og-quem-somos.jpg`, a imagem da página Quem somos. | Uma imagem própria para Serviços, ou uma por categoria. |
| ✅ S2 | 🟡 | Home, Começar projeto | `index.html:36`, `comecar-projeto/index.html:21` | A `og:image` é `imagens/hero_banner_blue.png`: um fundo abstrato de partículas, sem marca e sem texto, com 548 KB. No WhatsApp e no Instagram o link aparece sem identidade. | Arte 1200×630 com marca e frase, em JPG abaixo de 200 KB. |
| ✅ S3 | 🟡 | — | `sitemap.xml` | Só tem 4 URLs. Faltam `/servicos/` e as 28 subpáginas. | Gerar o sitemap completo (o `gerar.mjs` pode escrever a parte de serviços). |
| ✅ S4 | 🟡 | — | (não existe) `404.html` | O site não tem página 404 própria. | Criar uma com menu e CTA. |
| ✅ S5 | ⚪ | Projetos | `projetos/index.html:33` (`og-projetos.jpg`) | A imagem mostra o design antigo da página. | Refazer o print. |
| S6 | ⚪ | — | raiz | Canonical, sitemap e robots apontam para `amarusfreire.com.br`, mas não há `CNAME` no repositório. | Confirmar onde o site vai ser publicado. Se for GitHub Pages com domínio próprio, falta o CNAME. |
| ✅ S7 | ⚪ | Home | `imagens/hero_banner_blue.png` (548 KB) | Acima de 500 KB. É usada no CSS e como og. | Comprimir ou converter para webp (e JPG para a og). |
| ✅ S8 | ⚪ | Home | `imagens/grid.webp` (444 KB) | Perto do limite. | Comprimir. |
| ✅ S9 | ⚪ | Quem somos | `quem-somos/img/goioere-centro-2400.webp` (408 KB) | Perto do limite. | Conferir se o 2400 só carrega em telas grandes. |

---

## Precisa de material real do cliente

1. **Tabela de preços revisada.** Hoje é fictícia (C1).
2. **Respostas para os 12 TODOs** (C2 a C10):
   - fidelidade e aviso de 30 dias;
   - horas de manutenção por mês;
   - os 3 compromissos;
   - regra de cancelamento;
   - posse de código, domínio e conteúdo;
   - servidor no nome do cliente.
3. **2 depoimentos reais** (texto, nome, cargo e autorização), para gestão de redes e motion (C5).
4. **Fotos da equipe:** Luiz, Roger e Henrique, em 4:5, 1200×1500 (C11).
5. **Fotos `equipamento.jpg` e `porque.jpg`** em 3:2, 2400×1600 (C12).
6. **9 vídeos** da seção "Nós resolvemos isso": 3 por categoria (C13).
7. **Confirmação do portfólio:** os projetos "Amarus Freire Arquitetura, Marcenaria e Estética" são clientes reais ou demonstrações? (C14)
8. **Print real de um dashboard e de um e-commerce** feitos pela agência (C15).
9. **Autorização do depoimento do Wagner** (Lute Sistemas) (C16).
10. **Confirmação de "desde 2023" e "700 mil+ visualizações"** (C17).
11. **Confirmação de que `contato@amarusfreire.com.br` funciona** (C18).
12. **Imagens de compartilhamento:** og da home e og de Serviços (S1, S2, S5).
13. **Onde o site vai ser publicado** e se o domínio está apontado (S6).

## Pode apagar

Nada foi apagado. Antes de cada item, conferi por grep (HTML, CSS, JS e .mjs das 32 páginas reais) e no navegador (lista dos recursos realmente baixados nas 32 páginas) que nenhuma página real usa o arquivo.

**Pode apagar sem efeito no site publicado:**
- Pastas `teste-botoes/`, `teste-cta/`, `teste-cta-projetos/`, `teste-cursor/`, `teste-detalhes/`, `teste-solucoes/`, `projetos/teste-caminho/`, `entradas/`. Depois, limpar os comentários que citam essas pastas (P6, P7).
- `hero-mesa/` **exceto `hero-mesa/video/`**: `blender/`, `referencia/`, `img/` (`poster-provisorio.webp`, 484 KB), `teste-hero/`, `teste-holograma/`, `index.html` e os `.md`.
- Dentro de `hero-mesa/video/`: só `preparar-videos.ps1` e `teste.html`. **Os `.webm`, `.webp` e `.mp4` ficam**, porque o mp4 é a reserva para o Safari.
- `servicos/_capturas/` (5,7 MB de prints de referência).
- Imagens órfãs:
  - `imagens/primeiraEscopo.webp`, `primeiraMobile.webp`, `primeiraPc.webp`, `segundaMobile.webp`, `segundaPc.webp`, `amarus.webp`, `antes.webp`, `freire.webp`;
  - `imagens/hero-mesa/*` (5 arquivos);
  - `projetos/img/goioere-bairros.webp`;
  - `quem-somos/img/equipe/amaro.jpg`, `mascote.jpg`, `pessoa-2.jpg`;
  - `quem-somos/img/goioere-comercio*`, `goioere-jardim-lindoia*`, `goioere-panorama*`.
- CSS e JS órfãos: `css/hero-mesa.css`, `js/hero-mesa.js`, `js/offer.js`, `js/results.js`, `js/testimonials.js`.

**Pode apagar, mas com cuidado:**
- `teste-cta-categorias/` e `teste-cta-servicos/`: o site não precisa delas, mas são a **fonte** de `servicos/ctas.mjs` e `ctas-servicos.mjs`. Sem elas, só dá para mudar esses CTAs editando o .mjs à mão.
- `teste-projetos-topo/`: a decisão do topo de Projetos ainda parece aberta.
- CSS-fonte que a home não carrega direto (`css/cta.css`, `faq.css`, `home.css`, `offer.css`, `pain.css`, `process.css`, `results.css`, `testimonials.css`, `hero.css`): o conteúdo deles vive no `bundle.css`. **Resolver o P4 antes**, porque `pain.css` e `hero.css` têm diferenças que podem ser o trabalho mais recente.

**Não apagar:**
- `hero-mesa/video/` (home);
- `projetos/webgl.js` (carregado pelo `projetos.js` sob demanda);
- `servicos/gerar.mjs`, `dados-servicos.js`, `telas-*.mjs`, `ctas*.mjs`.

## O que não foi verificado

- Contraste de cor com medição WCAG em todas as páginas. A leitura visual não mostrou texto ilegível, fora V1 e C12.
- `prefers-reduced-motion` no navegador: não deu para emular nesta ferramenta. A lista A2 e A3 vem da leitura do código.
- Safari e iPhone (pop-up do configurador e vídeo mp4).
- CLS medido com números. Não houve salto visível nos testes de rolagem.
- Se o e-mail de contato e o GA4 recebem de fato. Nenhuma mensagem foi enviada.

## Prints

| Arquivo | O que mostra |
|---|---|
| [01-servicos-todo-depoimentos-mobile.jpg](auditoria-prints/01-servicos-todo-depoimentos-mobile.jpg) | TODO dos depoimentos em `/servicos/` (C5) |
| [02-servicos-todo-plano-mobile.jpg](auditoria-prints/02-servicos-todo-plano-mobile.jpg) | TODO no plano em `/servicos/` (C2, C3) |
| [03-quem-somos-abertura-placeholder-mobile.jpg](auditoria-prints/03-quem-somos-abertura-placeholder-mobile.jpg) | "Foto … em breve" atrás do menu na Quem somos (C12) |
| [04-quem-somos-foto-equipe-placeholder-mobile.jpg](auditoria-prints/04-quem-somos-foto-equipe-placeholder-mobile.jpg) | Foto provisória do Roger (C11) |
| [05-projetos-caminho-titulo-sobreposto-desktop.jpg](auditoria-prints/05-projetos-caminho-titulo-sobreposto-desktop.jpg) | Título sobre o cartão do Capítulo 01 em Projetos (V1) |
| [06-servicos-preloader-3s-desktop.jpg](auditoria-prints/06-servicos-preloader-3s-desktop.jpg) | Preloader ainda na tela aos 3s (A1) |
