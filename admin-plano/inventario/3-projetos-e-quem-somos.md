# Inventário de conteúdo editável — /projetos/ e /quem-somos/

Repositório: `Amarus-Freire` (branch `correcoes-lancamento`). Leitura apenas; nada foi alterado.
Larguras em px citadas para 1440 × 900 (desktop) e 375 px (celular), salvo indicação.
Abreviações: **PJ** = `projetos/index.html`, **PJS** = `projetos/projetos.js`, **CAM** = `projetos/caminho.js`, **LNK** = `projetos/link.js`, **PED** = `projetos/pedido.js`, **LST** = `projetos/lista-de-projetos.js`, **QS** = `quem-somos/index.html`, **QSJ** = `quem-somos/quem-somos.js`, **QSC** = `quem-somos/quem-somos.css`.

Nav e rodapé (só limites; outro agente compara):
- PJ: skip link 118; preloader 116; **nav 121–163**; **rodapé 400–491** (crédito das fotos de Goioerê 485–488 é específico desta página).
- QS: skip link 197; preloader 195; **nav 200–242**; **rodapé 921–1012** (crédito foto + IBGE 1006–1009 é específico desta página).

---

## Projetos — esquema da lista

Arquivo: `projetos/lista-de-projetos.js` (191 linhas). Define `window.PROJETOS = [ {...}, ... ]` (LST 76–191), carregado de forma síncrona em PJ 561 antes de tudo. Comentário de instruções ao dono em LST 1–74. 4 projetos hoje (LST 77–104, 105–132, 133–161, 162–190).

Consumidores: `projetos.js` (normaliza em `readProjects`, PJS 64–97), `link.js` (lê `window.PROJETOS` cru, LNK 9–23, **sem** normalização), `caminho.js` (recebe a lista normalizada, CAM 92+). `webgl.js` não lê a lista (usa as `<img>` dos cards).

### Campos do projeto

| Campo | Tipo | Obrig.? (como o código consome) | Exemplo atual | Comprimento atual (min–máx) | Limite sugerido | Onde aparece |
|---|---|---|---|---|---|---|
| `cliente` | string | **Obrigatório** — sem ele o item é descartado (PJS 68). | "Amarus Freire Arquitetura" | 9–25 | **≤ 28** (ver obs.) | Card (botão h3, PJS 351), índice (PJS 433), vitrine (não montada), janela do projeto `case__title` (PJS 635), "próximo projeto" (PJS 692), seletor do topo `v2-op__nome` (LNK 185) + versão curta sem "Amarus Freire " (LNK 186), mockup WhatsApp nome/título (LNK 97, 100), mensagem do WhatsApp (LNK 107–108, PJS 632), caminho: botão de capítulo (CAM 248, `nowrap`+`ellipsis` em 148 px → **já corta** acima de ~15 caracteres), HUD (CAM 803), placa do capítulo desenhada em canvas (CAM 474: 168 px, **máx. 2 linhas, o resto some sem aviso**), JSON-LD ItemList (PJS 1232), GA (PJS 701, CAM 638). |
| `titulo` | string | Opcional (vira `''`). | "Site de arquitetura e interiores com portfólio de casas" | 49–56 | **≤ 70** | Card `proj__title` (max-width 46ch, PJS 359), `case__next-sub` (36ch, PJS 693), fallback da descrição (PJS 636), mockup WhatsApp `data-zap-desc` (LNK 101, tela do celular ~300 px), placa do capítulo em canvas (CAM 475–478, **máx. 2 linhas**, ~110 car. antes de cortar), ItemList `name` (PJS 1232). |
| `categoria` | string | Opcional (padrão "Outros", PJS 75). Deve ser **escrita sempre igual**: gera filtros. | "Sites" (todos) | 5 | **≤ 20** | Botões de filtro (PJS 285–302), links "Veja por serviço" (PJS 304–315, substitui PJ 209–215), card `proj__cat` (PJS 357), lista "Projeto" da janela (PJS 659), parâmetro `?servico=` (PJS 53, 523), mensagem do WhatsApp em minúsculas (PJS 562, 632), índice se `servicos` vazio (PJS 435), ItemList `genre`. Sugestão CMS: **select** com valores fixos. |
| `ano` | number | Opcional (`Number()` ou `''`). | 2026 | 4 | 4 dígitos | Meta do card "Goioerê, 2026" (PJS 113–115), agrupamento e ordem do índice (PJS 405–417), lista da janela (PJS 659), seletor do topo "13 telas · 2026" (LNK 187), placa do capítulo (CAM 481), ItemList `dateCreated`. |
| `cidade` | string | Opcional. | "Goioerê" | 7 | **≤ 24** | Meta do card, índice `row__city`, janela "Goioerê, PR" (**", PR" fixo no código**, PJS 659 e 1239), placa do capítulo (CAM 481), frase final do caminho "feitos em Goioerê" quando todas as cidades são iguais (CAM 258–262). |
| `capa` | string (caminho) | **Obrigatório** (PJS 68). Relativo a `/projetos/` (ex. `img/capa-x.webp`). `link.js` sempre prefixa `/projetos/` (LNK 10) → **não aceita URL absoluta**. | "img/capa-af-arquitetura.webp" | 23–28 | — | Card (srcset 1600w), índice (capa flutuante, 1600w), janela (fallback da tela, PJS 668), "próximo projeto" (PJS 694), voo da imagem, caminho (fallback quando não há telas, CAM 104), ItemList `image`. 1600 × 1000 (16:10), WebP, < 200 KB (LST 12–17). |
| `capaPequena` | string (caminho) | Opcional. | "img/capa-af-arquitetura-800.webp" | 27–32 | — | srcset 800w dos cards/índice, miniatura do índice no celular (PJS 430), mockup do WhatsApp (avatar, prévia e "site aberto", LNK 18, 98–99, 224). 800 × 500. |
| `descricaoDaImagem` | string | Opcional (padrão "Capa do projeto X", PJS 80). | "Página inicial do site Amarus Freire Arquitetura: uma casa…" | 103–141 | **≤ 150** (alt; sem risco de layout) | Só o `alt` do card (PJS 340). |
| `descricao` | string | Opcional (cai para `titulo`). | "Site para um escritório de arquitetura e design de interiores em Goioerê: projetos…" (223) | 181–223 | **≤ 230 (ideal ≤ 200)** | Janela do projeto `[data-case-desc]` (PJS 636), coluna de 26vw (~375 px, 16–18 px) dentro de um painel de altura fixa 100svh com `overflow:hidden` (projetos.css 1373–1415); junto vem a frase "O site está no ar em … Fale com a gente pelo WhatsApp." (~125 car.). Em 1366 × 768 sobra ~8–9 linhas para os dois parágrafos → acima de ~230 o botão "Abrir o site" é empurrado para fora. ItemList `description`. |
| `servicos` | string[] | Opcional (`[]`). | ["Site institucional", "Portfólio de projetos", "Textos", "SEO local"] | 4 itens; cada 4–25; unidos com "  ·  " 69–82 | **≤ 4 itens, cada ≤ 25; total unido ≤ 70** | Lista "Serviços" da janela (PJS 658), índice `row__tags` (só os 3 primeiros, PJS 435), placa do capítulo em canvas: **só a 1ª linha** de 50 px em 1808 px (CAM 484–488) → com 82 car. o último serviço provavelmente já é cortado. |
| `link` | string (URL absoluta) | Opcional em `projetos.js` (sem link: botão vira "Quero um projeto assim" → WhatsApp, PJS 662–663). **Na prática obrigatório** por causa de `link.js`: sem link o balão recebe `href="undefined"` e a URL digitada fica vazia (LNK 96, 104, 127). | "https://amaroluiz.github.io/AFArquitetura/" | 34–42 | URL válida | Janela "O site está no ar em <host/caminho>" (PJS 639–655), botão "Abrir o site" (PJS 662), mockup WhatsApp (host, URL digitada, balão, LNK 96–104), histórico de links (LNK 83), ItemList `url`. |
| `telas` | objeto[] | Opcional. Itens sem `imagem` são ignorados (PJS 85). | 13–14 por projeto | 13–14 (total 54) | ver "Telas" abaixo | Janela do projeto (faixa horizontal), caminho 3D, contagem "13 telas · 2026" (LNK 187), texto "Você acabou de percorrer 54 telas…" (CAM 262). |
| `telas[].imagem` | string (caminho) | Obrigatório no item. | "img/af-arquitetura/01.webp" | 21–34 | — | 1920 × 1200 WebP (desktop) ou ~860 × 1864 (celular). |
| `telas[].imagemPequena` | string (caminho) | Opcional (40 de 54 têm; nenhuma tela de celular tem). | "img/af-arquitetura/01-960.webp" | 25–30 | — | srcset 960w da janela (PJS 676–679); **textura do caminho 3D** (`imagemPequena || imagem`, CAM 105). |
| `telas[].legenda` | string | Opcional. | "Abertura", "Agendamento de reunião" | 6–25 | **≤ 30** | `alt` "<legenda> do site <cliente>" (PJS 681), HUD do caminho (CAM 806, 15 px, max-width 50vw), evento GA (CAM 638). |
| `telas[].formato` | "celular" \| ausente | Opcional. Só o valor exato `"celular"` conta (PJS 90). | "celular" (14 de 54) | — | select | Decide o layout: painel de altura total 860:1864 (PJS 670–675; projetos.css 1459–1462) e, no caminho, a placa em pé com cantos arredondados (CAM 105, 133, 383, 394). |
| `exemplo` | boolean | Opcional (`=== true`). Nenhum projeto usa hoje. | — | — | checkbox | Marca "exemplo" no card (PJS 331) e a nota "Projeto de exemplo: cliente e imagens ilustrativos." na janela (PJ 518, PJS 657). |

### Telas: convenção e quem decide

- Convenção de nomes (só convenção, o código não lê o nome do arquivo): `projetos/img/<pasta-do-projeto>/NN.webp` (1920 × 1200), `NN-960.webp` (960 × 600, vai em `imagemPequena`) e `NN-celular.webp` (captura em pé, sem versão pequena). Pastas atuais: `af-arquitetura/` (13), `af-marcenaria/` (13), `japa-arte/` (14), `af-estetica/` (14).
- **Quem decide se é celular é o campo `formato: "celular"`**, não o sufixo do arquivo. A ordem é a ordem do array (o NN é só para o dono se achar).
- Todos os 101 arquivos referenciados existem (verificado por script). Arquivos em `projetos/img/` não citados pela lista: as fotos `goioere-*` e `og-projetos.jpg` (usadas direto no HTML) e **`goioere-bairros.webp`, que não é usado em lugar nenhum** (órfão).
- **Limite de telas: nenhum no código.** `link.js`, a janela do projeto e o caminho aceitam qualquer quantidade. Efeitos de quantidade:
  - Caminho 3D: a altura de rolagem é fixa (`.caminho { height: 975vh }`, 750vh no celular — caminho.css 20, 156), então menos telas = cada tela fica mais tempo na tela; mais telas = passa mais rápido. **Todas** as telas viram textura e são baixadas (4 por vez, CAM 420–447) — hoje 54 imagens 960 px.
  - Janela do projeto: imagens a partir da 5ª com `loading=lazy` (PJS 674).
  - Plano do dono (3–5 telas por site, depois só capas): funciona sem mudar código, **com ressalvas**: (1) com `telas: []` a janela mostra a capa como tela única com legenda "Capa" (PJS 668) e o caminho usa a capa (CAM 103–104), ok; (2) `link.js` mostraria "0 telas · 2026" (LNK 187); (3) o texto fixo **"Quatro sites em 2026, 54 telas no total"** (PJ 232) e o "4 sites no ar" de /quem-somos/ (QS 648–649) ficam desatualizados. Recomendação para o CMS: impor no esquema `telas` com min 0 / max 5 (ou o número que o dono quiser) e gerar PJ 232 a partir da lista no build.

### Capa e WebGL

- `webgl.js` não lê a lista: pega a `<img>` de cada card já carregada (`currentSrc` → `capa` ou `capaPequena`, conforme o srcset), cria uma textura e desenha por cima com recorte tipo `object-fit: cover` (webgl.js 27–31, 169–228). Proporções do card variam (16/10, 4/3, 16/9 — projetos.css 1000–1002), por isso a capa precisa ter o assunto no centro (LST 15–16).
- **Na prática o `webgl.js` quase nunca roda**: `setupCaminho` (PJS 1042–1083) marca `html.caminho` antes de `setupLoop`, e `startWebGL` só roda se `html.caminho` não estiver presente (PJS 1032); as condições de "não dá caminho" (saveData, deviceMemory < 2, sem WebGL) também barram `canUseWebGL`. Hoje é código de reserva quase morto. O `[data-frame]` que ele espera nem existe no HTML.
- O caminho 3D (`caminho.js`) usa **as telas** (versão 960) como texturas; a capa só entra como fallback. Os textos dentro da cena (placas "Capítulo 01", cliente, título, meta, serviços) são **desenhados em canvas** (CAM 460–503) — editáveis só pelos campos da lista, com cortes silenciosos descritos acima.
- Com o caminho ativo (qualquer aparelho com WebGL e sem "reduzir movimento", **inclusive celular**), ficam escondidos: os cards, os filtros, a contagem, os links "Veja por serviço" e o cabeçalho "Projetos" + foto aérea (caminho.css 8–16). Os cards são a camada de reserva.

### Ordem, ativo/inativo, página própria

- **Ordem**: a ordem do array é a ordem de cards, seletor do topo, capítulos do caminho, "próximo projeto" e posições do ItemList. O índice "ano a ano" reordena por ano desc e, no empate, pela ordem do array (PJS 405).
- **Ativo/inativo**: não existe. Para tirar um projeto do ar hoje é preciso apagar o bloco (ou deixar sem `cliente`/`capa`, que o descarta com aviso no console — PJS 68–70; mas `link.js` não filtra e quebraria). Sugestão CMS: campo `publicado` e o build filtra antes de gerar o JS/HTML.
- **Página própria**: **não**. Cada projeto abre num `<dialog id="projeto">` (PJ 495–557) montado por JS na mesma página; não há URL, hash nem entrada no `sitemap.xml` por projeto (sitemap só tem `/projetos/`, linha 14). Sem `<dialog>`, o clique abre o `link` externo (PJS 753–756).
- Sem JavaScript, nenhum projeto aparece (só o `<noscript>` PJ 326–330).

### Onde os projetos aparecem fora de /projetos/ (cópias manuais, não ligadas à lista)

| Local | Linhas | O que está copiado |
|---|---|---|
| `index.html` (home), seção "Nós resolvemos isso" v4, bloco de software | 433–451 (quadros do "filme": telas `af-arquitetura/01, 05, 02-celular`, `japa-arte/01, 07, 05-celular`, `af-estetica/01, 04, 12-celular` com alts próprios), 465–481 (abas: nomes curtos "Arquitetura", "Japa Arte", "Estética", frases de apoio e `data-wa-msg`), 490–526 (fotos `-960`) | Imagens das telas, nomes encurtados, descrições curtas e mensagens de WhatsApp. **Marcenaria não aparece na home.** |
| `servicos/index.html` | 984 (capa `capa-af-arquitetura` na vitrine), 1227–1240 (lista "no ar": 4 capas `-800`, nome do cliente e descrição curta, ex. "Site de móveis planejados") | Capas, nomes e descrições próprias. |
| `servicos/dados-servicos.js` | 214 (`demo: { tipo: 'projetos' }` — nenhum JS lê isso hoje), 421 (alt da foto "catálogo" do Japa Arte) | Referência e alt. |
| `quem-somos/index.html` | 526 (alt "Site da AF Arquitetura aberto no celular"), 636 (alt AF Marcenaria), 648–649 (**"4" + "sites no ar, feitos aqui. Ver os projetos"**), 658 (alt Japa Arte) | Imagens próprias em `quem-somos/img/servicos/` (recortes 720×900), alts e a contagem fixa "4". |
| `sitemap.xml` | 14 | Só a URL `/projetos/`. |

Não há outras referências fora de `teste-*`/`entradas/`.

---

## Projetos — página

### 0. Preloader e skip
| Campo | Texto atual | Origem | Tipo | Limite | Editável | Obs. |
|---|---|---|---|---|---|---|
| Skip link | "Pular para os projetos" | PJ 118 | link `#trabalhos` | ≤ 40 | Sim (baixa prioridade) | — |
| Preloader | (montado por `/js/preloader.js`) | PJ 116 | estrutura | — | NÃO | Compartilhado; fora do escopo. |

### 1. Abertura "Feito em / Goioerê" (`section.hero`, PJ 168–218)
| Campo | Texto atual | Origem | Tipo | Limite | Editável | Obs. |
|---|---|---|---|---|---|---|
| H1 metade A | "Feito em" | PJ 171 | título | **≤ 10** | Sim (com cuidado) | `white-space: nowrap` + `overflow:hidden` (projetos.css 545–550), 9vw/140 px; no desktop fica preso no canto sup. esq.; no celular 14vw → acima de ~11 car. é cortado. Entra deslizando (projetos.css 1678–1683). |
| H1 metade B | "Goioerê" | PJ 172 | título | **≤ 10** | Sim (com cuidado) | Idem; canto inf. dir.; a altura da foto ao lado é calculada a partir de `--fs-xl` (projetos.css 703–708). |
| Lede | "Projetos de sites, marcas, sistemas e automação que a Amarus Freire criou para empresas de Goioe…" (108) | PJ 179 | parágrafo | **≤ 130** | Sim | max-width 34ch, coluna 5–8 no desktop. |
| CTA principal | "Começar meu projeto" → WhatsApp "Olá! Vi o portfólio da Amarus Freire e quero conversar sobre um projeto para a minha empresa." | PJ 181–182 | CTA | rótulo ≤ 24 | Sim | `data-wa data-wa-main data-origem="abertura"`. **O href é reescrito por JS** quando há filtro (PJS 566–571, mensagem em PJS 21 e 562–563). Mesma mensagem em PJ 394 e PJS 21. |
| Link secundário | "Ver os projetos" → `#trabalhos` | PJ 183 | link | ≤ 24 | Sim | — |
| Atalhos "Nesta página" | "Projetos" / "Índice" / "Contato" → `#trabalhos`, `#indice`, `#contato` | PJ 188–192 | links | ≤ 14 cada | Sim (rótulos) | Só desktop. Âncoras estruturais. |
| Foto | `/projetos/img/goioere-centro.webp` (900×1600) + srcset 540/900 (avif/webp) e versão paisagem 720/1200 abaixo de 1024 px | PJ 194–203 | imagem | — | Sim (troca de arquivo com mesmas variantes) | alt (140): "Vista aérea do centro de Goioerê: a praça arborizada em primeiro plano, um prédio branco e os te…". `fetchpriority=high`. |
| Promessa (painel azul) | "Layout, código e campanha saem da mesma mesa, aqui em Goioerê. Nada é terceirizado." (83) | PJ 208 | parágrafo | **≤ 110** | Sim | max-width 30ch. |
| "Veja por serviço:" + 5 links | "Sites", "Identidade visual", "Sistemas", "Automação", "Marketing" → `#trabalhos` | PJ 209–215 | links | — | **NÃO** (HTML) | **Gerado por JS**: PJS 304–315 apaga e recria com as categorias reais da lista (hoje só "Sites"). O HTML só vale sem JS. Some com o caminho ativo. |

### 2. "O link" — seletor + celular com WhatsApp (`section.v2`, PJ 223–299)
| Campo | Texto atual | Origem | Tipo | Limite | Editável | Obs. |
|---|---|---|---|---|---|---|
| H2 | "Sites que dá orgulho mandar o **link**." (35) | PJ 225 | título | **≤ 40** | Sim | A palavra "link" está num `<span data-v2-palavra>` que pisca a cada envio (LNK 147) — manter o span. 4.9vw, max-width 20ch. |
| Lede | "Escolha um projeto e veja o link chegando no celular de quem recebe." (68) | PJ 226 | parágrafo | ≤ 90 | Sim | max-width 38ch. |
| Botões de projeto | cliente + "13 telas · 2026" | **gerado por JS** LNK 180–200 | rádios | cliente ≤ 28 | via lista | max-width 560 px; no celular vira pílula com o nome sem "Amarus Freire " (LNK 186, regex fixa). |
| Soma | "Quatro sites em 2026, 54 telas no total, todos feitos aqui em Goioerê." (70) | PJ 232 | parágrafo | ≤ 90 | Sim, **mas deveria ser gerado** | **Número fixo que duplica a lista** (4 projetos, 54 telas). Fica errado ao mudar a lista. |
| Mockup: hora | "9:41" | PJ 245, 275; LNK 84 | decorativo | — | NÃO | Decoração. |
| Mockup: nome/estado | "Amarus Freire Arquitetura" / "online" | PJ 257 | texto inicial | — | NÃO (no HTML) | **Gerado por JS** (LNK 97, 132, 150). O HTML repete o 1º projeto como valor inicial (sem JS). `nowrap`+ellipsis (link.css 165). |
| Mockup: "Hoje" | "Hoje" | PJ 263 | decorativo | — | NÃO | — |
| Mockup: prévia | capa `-800`, cliente, titulo, host | PJ 265–272 | texto/imagem iniciais | titulo ≤ 70 | via lista | **Gerado por JS** (LNK 95–104). HTML com cópia do 1º projeto (Arquitetura). |
| Mockup: mensagem | "Nosso site novo ficou pronto, dá uma olhada: " + URL | PJ 274 | texto | ≤ 60 | Sim (frase) | A URL `<u data-zap-url>` é gerada (LNK 103). Tela ~300 px, 3.9cqw. |
| Mockup: campo | "Mensagem" | PJ 282; LNK 148 | decorativo | — | NÃO | Repetido no JS. |
| Teclado | letras, "123", "espaço", ".com" | LNK 64–73 | decorativo | — | NÃO | Animação. |
| Estado "digitando…" | "digitando…" | LNK 132 | decorativo | — | NÃO | — |
| Legenda | "Toque na prévia para abrir o site" + " · deslize o celular para trocar de projeto" (só toque) | PJ 296 | legenda | ≤ 80 | Sim | max-width 34ch; o trecho `.v2__dica` só aparece com `hover:none` (link.css 83–84). |
| CTA WhatsApp | rótulo "Quero um site assim"; balão "Oi! Quero um site assim."; msg "Olá! Vi os projetos no site da Amarus Freire e quero conversar sobre o meu." | PJ 297 | CTA | rótulo ≤ 24; balão ≤ 45 | Sim (rótulo) | `data-wa data-origem="projetos-link"`. **href e balão reescritos por JS** a cada projeto: "Olá! Vi o site da {cliente} no portfólio… quero um site assim para a minha empresa." / "Oi! Quero um site como o da {cliente}." (LNK 106–108). Balão: max-width min(300px,80vw) (botoes.css 36–37). |

### 3. Projetos — cabeçalho, cards e caminho (`section.work`, PJ 302–331)
| Campo | Texto atual | Origem | Tipo | Limite | Editável | Obs. |
|---|---|---|---|---|---|---|
| H2 | "Projetos" | PJ 305 | título | ≤ 20 | Sim | Escondido (só leitor de tela) com o caminho ativo. |
| Filtros | "Todos" + categorias + contagem | **gerado por JS** PJS 285–302 | botões | — | via lista | "Todos" fixo em PJS 288. |
| Contagem | "Mostrando todos os 4 projetos." / "Mostrando N de M projetos: X." | **gerado por JS** PJS 515–518, 557 | texto vivo | — | NÃO (fórmula) | Frases no JS. |
| Foto aérea | `/projetos/img/goioere-aerea.webp` 1024×768 | PJ 312–313 | imagem | — | Sim | alt (85): "Vista aérea antiga de Goioerê, com quarteirões de casas, ruas largas e prédios baixos". |
| Legenda da foto | "Goioerê vista do alto. Foto de arquivo, domínio público." (56) | PJ 314 | legenda | ≤ 80 | Sim | Crédito detalhado no rodapé PJ 485–488 (duplicação parcial). |
| Caminho 3D | (montado por CAM) | PJ 320 | estrutura | — | NÃO | Ver tabela "Caminho" abaixo. |
| Cards | meta "cidade, ano" + "exemplo", capa, cliente, categoria, titulo | **gerado por JS** PJS 320–372 | via lista | — | via lista | Layout em 3 posições alternadas (pos-a/b/c). |
| Frase solta | "Nenhum destes projetos saiu de um modelo pronto. Todos começaram com uma conversa." (82) | **gerado por JS** PJS 365 | frase | ≤ 100 | Sim (está no JS) | Só aparece com ≥ 3 cards visíveis (PJS 385–391); largura 4 colunas. Hoje é texto fixo dentro do JS → mover para dado. |
| Noscript | "Para ver os projetos, ative o JavaScript do navegador. Se preferir, fale com a gente pelo WhatsApp (44) 92001-1084 ou veja nosso trabalho no Instagram @amarus_freire." | PJ 326–330 | texto + 2 links | ≤ 200 | Sim | Contato duplicado (telefone, Instagram). Mensagem do WhatsApp igual à PJ 297/503. |
| Rótulo de cursor | "Ver projeto" | PJS 226, 327; CAM 739 | rótulo | ≤ 12 | Sim (baixa) | `data-cursor` (cursor-notebook). |

#### Caminho 3D (texto gerado por `caminho.js`)
| Campo | Texto atual | Origem | Tipo | Limite | Editável | Obs. |
|---|---|---|---|---|---|---|
| Aviso p/ leitor de tela | "Percurso visual pelas telas dos sites. Para abrir cada projeto pelo teclado, use o índice de projetos." | CAM 187–190 | sr-only | — | Sim (no JS) | — |
| Título de abertura | "Todo site começa num rabisco." | CAM 211 | título | ≤ 40 | Sim (no JS) | `--fs-lg`; aparece sobre a cena. |
| Dica | "Role para percorrer" | CAM 212 | dica | ≤ 25 | Sim (no JS) | — |
| Pular | "Ir para o final" | CAM 225 | botão | ≤ 20 | Sim (no JS) | — |
| Capítulos | "NN" + cliente; aria "Ir para {cliente}" | CAM 245–254 | botões | — | via lista | 148 px, nome `nowrap`+ellipsis (caminho.css 105–114): "Amarus Freire Arquitetura" já é cortado. |
| HUD | cliente; "Capítulo 01" ou "NN/54" + legenda | CAM 802–807 | texto vivo | — | via lista | — |
| Placa no papel (canvas) | "Capítulo 01", cliente, titulo, "Goioerê · 2026 · 13 telas", serviços | CAM 460–503 | **canvas WebGL** | ver esquema | NÃO direto | Texto desenhado; cortes silenciosos (2 linhas cliente, 2 linhas titulo, 1 linha serviços). |
| Revelação final | "Este foi o nosso rabisco." / "Você acabou de percorrer {54} telas de {4} sites {feitos em Goioerê}." | CAM 258–262 | texto | título ≤ 35 | título Sim (no JS); conta NÃO | Números calculados. |
| Fecho | "O próximo pode ser o seu." | CAM 264 | título | ≤ 35 | Sim (no JS) | `--fs-lg`. |
| CTA final | "Começar projeto" → `/comecar-projeto/?origem=caminho` | CAM 266–267 | CTA | ≤ 20 | Sim (no JS) | O parâmetro `whatsapp` passado por PJS 1074 **não é usado** no caminho. |
| Link | "Ver todos ano a ano" → `#indice` | CAM 268 | link | ≤ 25 | Sim (no JS) | — |

### 4. Índice ano a ano (`section.index`, PJ 334–344)
| Campo | Texto atual | Origem | Tipo | Limite | Editável | Obs. |
|---|---|---|---|---|---|---|
| H2 | "Todos os projetos, " + span "ano a ano" | PJ 336 | título | ≤ 20 por parte | Sim | Duas linhas (span em bloco), clamp(44–104 px). |
| Contagem | "04 projetos" | **gerado por JS** PJS 404 | número | — | NÃO | `nowrap`. |
| Cabeçalho de ano | "2026" / "4 projetos" ("Sem ano") | **gerado por JS** PJS 413–417 | texto | — | NÃO | — |
| Linhas | NN, miniatura, cliente, 3 serviços, cidade | **gerado por JS** PJS 420–442 | via lista | cliente ≤ 28 | via lista | `row__name` clamp(28–54 px). |
| Capa flutuante | capa 420 px que segue o mouse | PJS 444–457, 464–494 | imagem | — | via lista | Só com mouse. |

### 5. Fechamento — talão de pedido (`section.pedido`, PJ 350–396; PED)
| Campo | Texto atual | Origem | Tipo | Limite | Editável | Obs. |
|---|---|---|---|---|---|---|
| H2 (2 partes) | "Pode fazer" / "o seu pedido." | PJ 351 | título | **≤ 14 por parte** | Sim | Cada `<span>` é uma linha que entra separada (pedido.css 414–421); clamp(54–120 px) numa coluna ao lado do talão de 540 px. |
| Lede | "Do jeito que você explicaria no balcão: o nome da empresa e o que ela precisa. O resto a gente…" (148) | PJ 352 | parágrafo | **≤ 170** | Sim | max-width 31ch. |
| Talão: marca | "Amarus Freire" + "Software · Marketing · Automação" | PJ 361 | texto | ≤ 35 | Sim | 14–16 px no topo da folha. |
| Talão: via | "1ª via · cliente" | PJ 362 | decorativo | ≤ 20 | Sim (baixa) | — |
| Talão: título | "Pedido" | PJ 364 | decorativo | ≤ 10 | Sim (baixa) | `aria-hidden`, 46 px. |
| Campo empresa | rótulo "Empresa"; placeholder "o nome da sua empresa" | PJ 367–368 | form | rótulo ≤ 15; placeholder ≤ 30 | Sim | `maxlength=80` (PJ 368, PED 33). |
| Legenda | "O que ela precisa" | PJ 372 | form | ≤ 25 | Sim | — |
| 7 itens | "Um site para a empresa" (sites), "Uma loja para vender on-line" (ecommerce), "Um sistema para organizar a rotina" (sistemas), "Alguém cuidando do Instagram" (gestao-redes), "Anúncios que tragam cliente" (trafego-pago), "O WhatsApp respondendo sozinho" (automacao-whatsapp), "Ainda não sei, quero ajuda" (vazio) | PJ 373–379 | checkbox | rótulo **≤ 40** (1 linha desktop; no celular ~26 por linha) | Rótulo Sim; `value` NÃO | `value` precisa casar com os IDs de `comecar-projeto/comecar.js` (ex. linhas 26–28). |
| Pé do talão | "Atendimento / direto com quem faz", "Pagamento / por etapa", "Código e conteúdo / ficam com você" | PJ 383–385 | 3 pares dt/dd | ≤ 18 cada | Sim | Grade de 3 colunas (pedido.css 337–343). Promessas comerciais (revisar com o dono). |
| Carimbo | "Anotado" + "Amarus Freire" | PJ 388 | decorativo | ≤ 10 | Sim (baixa) | `aria-hidden`; aparece no 1º item marcado. |
| Botão | small "Seu pedido" + "Montar o meu projeto" → `/comecar-projeto/?origem=projetos-cta` | PJ 393 | CTA | ≤ 24 | Rótulo Sim | **href e small reescritos por JS** (PED 23–42): "?servico=…&empresa=…&origem=projetos-cta"; small "1 item anotado"/"N itens anotados" (PED 38–40). |
| Alternativa | "Prefere conversar antes?" + "Chamar no WhatsApp" (msg "Olá! Vi o portfólio da Amarus Freire e quero conversar sobre um projeto…") | PJ 394 | CTA | ≤ 40 | Sim | `data-wa data-wa-main data-origem="fechamento"`; href reescrito com o filtro (PJS 566–568). |

### 6. Janela do projeto (`dialog#projeto`, PJ 495–557; montada por PJS 580–939)
| Campo | Texto atual | Origem | Tipo | Limite | Editável | Obs. |
|---|---|---|---|---|---|---|
| Logo/voltar | "Amarus Freire" (aria "Amarus Freire, voltar aos projetos") | PJ 497 | botão | ≤ 16 | Sim (baixa) | Maiúsculas, clamp(22–44 px). |
| Pílula voltar | "Voltar" | PJ 501 | botão | ≤ 12 | Sim | `nowrap`. |
| Pílula conversar | "Vamos conversar" → WhatsApp "Olá! Vi os projetos no site da Amarus Freire e quero conversar sobre o meu." | PJ 503–505 | CTA | ≤ 18 | Rótulo Sim | `nowrap`; `data-origem="projeto-topo"`; **href reescrito** com "Olá! Vi o projeto {cliente} ({categoria}) no portfólio da Amarus Freire e quero um projeto assim para a minha empresa." (PJS 632–633, 664). |
| aria da faixa | "Projeto; use as setas para passar as telas" | PJ 511 | a11y | — | Sim (baixa) | — |
| Título / descrição | cliente / descricao | PJS 635–636 | via lista | ver esquema | via lista | — |
| Frase do link | "O site está no ar em {host/caminho}. Quer algo assim para a sua empresa? Fale com a gente pelo WhatsApp." | **gerado por JS** PJS 639–655 | texto + 2 links | — | Sim (frases no JS) | `data-origem="projeto-texto"`. |
| Nota de exemplo | "Projeto de exemplo: cliente e imagens ilustrativos." | PJ 518 | aviso | ≤ 60 | Sim | Só com `exemplo: true`. |
| Rótulos | "Serviços" / "Projeto" | PJ 522, 526 | rótulos | ≤ 14 | Sim | — |
| Listas | servicos / categoria, "cidade, PR", ano | PJS 658–659 | via lista | — | via lista | ", PR" fixo. |
| Botão grande | "Abrir o site" (ou "Quero um projeto assim" sem link) | PJ 532; PJS 662–663 | CTA | ≤ 24 | Sim | `nowrap`. |
| Telas | `<figure>` por tela; alt "{legenda} do site {cliente}" | PJS 669–685 | via lista | — | via lista | Card 16:10 a 63.5vh, celular altura total. |
| Próximo | "Próximo projeto" / cliente / titulo / "Ver projeto" | PJ 540, 544; PJS 692–694 | texto | — | rótulos Sim | Título clamp(48–112 px), sub max 36ch. |

---

## Projetos — SEO

| Campo | Texto atual | Origem | Tipo | Limite | Editável | Obs. |
|---|---|---|---|---|---|---|
| `<title>` | "Projetos \| Amarus Freire — Sites, Marketing e Sistemas em Goioerê, PR" (69) | PJ 8 | meta | ≤ 65 | Sim | Já passa um pouco de 60. |
| description | "Projetos de sites, identidade visual, sistemas, automação e marketing digital feitos pela Amarus…" (153) | PJ 9–10 | meta | ≤ 160 | Sim | Promete identidade visual, sistemas, marketing, mas a lista só tem "Sites". |
| robots | "index, follow" | PJ 11 | meta | — | NÃO | — |
| canonical | `https://amarusfreire.com.br/projetos/` | PJ 12 | URL | — | NÃO (derivado) | Igual a og:url (32) e JSON-LD (78–79, 97). |
| og:type / site_name / locale | website / Amarus Freire / pt_BR | PJ 26–28 | meta | — | NÃO (global) | — |
| og:title | "Projetos da Amarus Freire — feitos em Goioerê, PR" (49) | PJ 29 | meta | ≤ 60 | Sim | Diferente do `<title>`; igual ao twitter:title (39). |
| og:description | "Sites, marcas, sistemas, automação e marketing para empresas de Goioerê e região. Veja os projetos." (99) | PJ 30–31 | meta | ≤ 160 | Sim | twitter:description (40–41) é a mesma frase sem "Veja os projetos." (81). |
| og:url | `https://amarusfreire.com.br/projetos/` | PJ 32 | URL | — | NÃO | — |
| og:image (+ w/h) | `…/projetos/img/og-projetos.jpg` 1200×630 | PJ 33–35 | imagem | 1200×630 | Sim (arquivo) | Repetida em twitter:image (42). Commit recente: OG = print da abertura da página. |
| twitter:card | summary_large_image | PJ 38 | meta | — | NÃO | — |
| twitter:title / description / image | ver acima | PJ 39–42 | meta | ≤ 70 / ≤ 160 | Sim | Duplicam OG. |
| JSON-LD CollectionPage | `@id` "#pagina", url, name "Projetos da Amarus Freire", description "Projetos de sites, identidade visual, sistemas, automação e marketing digital para empresas de Goioerê e região." (112), inLanguage, isPartOf WebSite | PJ 72–92 | JSON-LD | desc ≤ 160 | name/description Sim | `about` ProfessionalService com telephone "+5544920011084", email, endereço (PJ 84–91) — **dados de contato duplicados** do resto do site (deveriam vir de um dado global). |
| JSON-LD BreadcrumbList | "Início" → `/`, "Projetos" → `/projetos/` | PJ 93–99 | JSON-LD | — | NÃO (derivado) | — |
| JSON-LD ItemList | name "Projetos da Amarus Freire" + um CreativeWork por projeto (name "cliente — titulo", genre, image, creator, dateCreated, description, locationCreated "cidade, PR", url) | **gerado por JS** PJS 1223–1248 | JSON-LD | — | via lista | Injetado só com JS; no build estático pode ser gerado direto da lista. |
| GA4 | `G-6SG0ZPD6FY` | PJ 15–22 | config | — | NÃO | Eventos: `click_whatsapp` (PJS 948), `ver_projeto` (PJS 701), `caminho_*` (CAM 73–82). |

---

## Quem somos — página

### 1. Abertura: carrossel de 3 fotos (`section.hero`, QS 253–320)
| Campo | Texto atual | Origem | Tipo | Limite | Editável | Obs. |
|---|---|---|---|---|---|---|
| H1 (kicker) | "Quem somos · Amarus Freire, Goioerê (PR)" (40) | QS 254 | título | ≤ 50 | Sim | 16 px, fixo no topo esquerdo. |
| Intervalo | `data-intervalo="6"` (segundos) | QS 253 | número | 3–15 | Sim | Lido em QSJ 255. |
| Slide 1 — foto | `/quem-somos/img/goioere-centro-{1200,1800,2400}.{avif,webp}` + retrato `-{540,720,900}` (< 768 px) | QS 260–271 | imagem | 2400×1600 (3:2) + retrato | Sim (arquivos com mesmas variantes) | alt (118): "Centro de Goioerê visto do alto: a praça arborizada, o prédio branco, os telhados da cidade e as…". Mesma foto de origem que `/projetos/` (crédito no rodapé). |
| Slide 1 — nº | "01" | QS 274 | decorativo | — | NÃO | — |
| Slide 1 — título (2 linhas) | "Onde tudo" / "começou." | QS 275 | título | **≤ 14 por linha** | Sim | Cada linha num `.line > [data-line]` que sobe por máscara (QSJ 275; QSC 183–189); fonte min(7.6vw, 13svh) em 8/12 colunas; hero de altura fixa 100svh. |
| Slide 1 — lede | "Em Goioerê, em 2023, com um computador e uma ideia: empresa do interior merece tecnologia de ci…" (107) | QS 276 | parágrafo | **≤ 125** | Sim | max-width 32ch em 4 colunas. "2023" duplica QS 10, 132, 688. ⟦provisório⟧ (QS 257). |
| Slide 2 — foto | `/quem-somos/img/hero/equipamento.jpg` 2400×1600 | QS 283–284 | imagem | 3:2 | Sim | alt: "O equipamento da Amarus Freire: computadores, telas e a bancada de trabalho". Sem srcset/avif (só JPG). ⟦provisório⟧ (QS 280). |
| Slide 2 — título | "Equipamento e" / "conhecimento." | QS 288 | título | ≤ 14 por linha | Sim | Idem slide 1. |
| Slide 2 — lede | "As mesmas ferramentas das grandes agências, e anos estudando código, design e automação para usa…" (117) | QS 289 | parágrafo | ≤ 125 | Sim | — |
| Slide 3 — foto | `/quem-somos/img/hero/porque.jpg` 2400×1600 | QS 296–297 | imagem | 3:2 | Sim | alt: "A equipe da Amarus Freire trabalhando no projeto de um cliente". ⟦provisório⟧ (QS 293). |
| Slide 3 — título | "Por que" / "a gente faz." | QS 301 | título | ≤ 14 por linha | Sim | — |
| Slide 3 — lede | "Porque a gente é daqui. Cada empresa da região que vende mais é a cidade inteira crescendo junto." (97) | QS 302 | parágrafo | ≤ 125 | Sim | — |
| Barrinhas (3) | "Onde tudo começou", "Equipamento e conhecimento", "Por que a gente faz" | QS 309–311 | botões | **≤ 30** | Sim | Grade de 3 colunas, 14 px, divide espaço com pausa e CTA. Duplicam os títulos dos slides (deveriam derivar). |
| Pausa (aria) | "Pausar a troca das fotos" / "Continuar a troca das fotos" | QS 313; QSJ 267 | a11y | — | Sim (baixa) | — |
| CTA | "Chamar no WhatsApp" → msg "Olá! Vi a página Quem somos da Amarus Freire e quero conversar sobre um projeto para a minha empresa." | QS 316–318 | CTA | ≤ 24 | Rótulo Sim | `data-wa data-msg-link data-origem="abertura"`. **href reescrito por JS** com a mensagem montada (QSJ 145–148). Mensagem padrão duplicada em QSJ 16, QS 901 e QS 908. |

### 2. Equipe (`section.team`, QS 328–399)
| Campo | Texto atual | Origem | Tipo | Limite | Editável | Obs. |
|---|---|---|---|---|---|---|
| H2 (2 linhas) | "Quem fala com você" / "é quem faz." | QS 331–332 | título | ≤ 20 por linha | Sim | `.line` animado; `--fs-head`. |
| Lede (rich) | "Somos uma ==equipe pequena== de propósito. Sem intermediários, sem repasse: ==estratégia==, ==design== e ==código== sob o mesmo teto." (117) | QS 335 | parágrafo com 4 `<mark>` (classes hl--paper/night/sky) | ≤ 140 | Sim (rich text restrito) | max-width 44ch. ⟦provisório⟧ (QS 334). |
| **Pessoa (×3)** — Luiz | — | QS 340–357 | bloco | — | Sim | `id`, `data-person="luiz"`, `data-nome="Luiz"`, `data-para="o Luiz"` (usados nas mensagens, QSJ 28–42). Classes `person--right f-paper` decidem lado/cor (alternância manual). |
| — foto | `/quem-somos/img/equipe/luiz.jpg` 1200×1500 (4:5), alt "Foto de Luiz Amaro" | QS 342–343 | imagem | 4:5 | Sim | Revelada por cortina + parallax (QSJ 465–469). Sem srcset. |
| — nome | "Luiz Amaro" | QS 346 | título | **≤ 20, até 3 palavras** | Sim | Tamanho escolhido por JS medindo em canvas (QSJ 46–84): enorme (16.5vw) se couber numa linha, senão cartaz em 2 linhas, senão título. Entra deslizando (QSJ 471–474). Duplica JSON-LD `founder` (QS 136). |
| — função | "Fundador e desenvolvedor" | QS 347 | texto | ≤ 35 | Sim | Duplica JSON-LD `jobTitle` (QS 136). |
| — frase | "“Transformo processos manuais em sistemas que trabalham sozinhos.”" (66) | QS 349 | citação | ≤ 80 | Sim | max-width 24ch. |
| — faz | "Cuida de sites, sistemas, automação, WhatsApp, formulários e catálogo." (70) | QS 352 | texto | ≤ 90 | Sim | max-width 34ch. |
| — link | "Falar com o Luiz" → WhatsApp "Oi, Luiz! Vi a página da Amarus Freire e quero conversar sobre um projeto…" | QS 353–354 | CTA | — | NÃO (no HTML) | **Gerado por JS** a partir de `data-nome`/`data-para` (QSJ 32–36). `data-origem="equipe-luiz"`. |
| Roger | "Roger Freiria" / "Marketing e estratégia" / "“Faço a empresa certa ser encontrada pelo cliente certo.”" (57) / "Cuida de Instagram, TikTok e identidade visual." (47) / foto `equipe/roger.jpg`, alt "Foto de Roger Freiria" / link gerado | QS 360–377 | bloco | idem | Sim | `person--left f-sky`; `data-origem="equipe-roger"`. Duplica JSON-LD `employee` (QS 139). ⟦provisório⟧ (QS 359). |
| Henrique | "Henrique Safra" / "Atendimento e projetos" / "“Cuido para o seu projeto sair do papel no prazo combinado.”" (60) / "Cuida do primeiro contato, do orçamento e do acompanhamento de cada projeto." (76) / foto `equipe/henrique.jpg` / link gerado | QS 380–397 | bloco | idem | Sim | `person--right f-surface`, barra `f-blue`; `data-origem="equipe-henrique"`. Duplica JSON-LD (QS 140). ⟦provisório⟧ (QS 379). |

### 3. Manifesto — avião puxando a faixa (`section.manifesto`, QS 405–482)
| Campo | Texto atual | Origem | Tipo | Limite | Editável | Obs. |
|---|---|---|---|---|---|---|
| H2 (oculto) | "Manifesto" | QS 406 | sr-only | — | Sim (baixa) | — |
| Céu, nuvens, avião, corda | SVGs com posições inline | QS 407–475 | decorativo | — | NÃO | Animação GSAP (QSJ 514–553). |
| Frase da faixa | "Empresa do interior não precisa de site do interior." (52; `&nbsp;` antes de "interior") | QS 476 | frase | **≤ 60** | Sim (com cuidado) | **Quebrada em um `<span>` por letra** (QSJ 491–504), `white-space: nowrap` numa linha só (QSC 1015–1024), cada letra ondula por rAF. A altura da seção cresce com a largura da frase até um teto de 2,6 telas (QSJ 507–511); acima de ~60 car. o voo acelera e o custo por quadro sobe. Sem movimento, quebra em linhas normais. ⟦provisório⟧ (QS 442). |
| Complemento | "A gente existe para colocar quem é daqui no mesmo nível das grandes, com tecnologia que trabalh…" (115) | QS 479 | parágrafo | ≤ 135 | Sim | max-width 34ch. |

### 4. Valores (`section.values`, QS 485–500)
| Campo | Texto atual | Origem | Tipo | Limite | Editável | Obs. |
|---|---|---|---|---|---|---|
| H2 (2 linhas) | "O que a gente" / "não negocia." | QS 487–488 | título | ≤ 18 por linha | Sim | — |
| 6 peças: palavra + frase | 1 "Proximidade" / "Você fala direto com quem faz." · 2 "Agilidade" / "Equipe enxuta decide e entrega rápido." · 3 "Clareza" / "Preço, prazo e escopo sem “tecniquês”." · 4 "Raiz" / "Somos de Goioerê e crescemos com a região." · 5 "Resultado" / "Bonito é o mínimo. O site tem que trazer cliente." · 6 "Continuidade" / "Não sumimos depois da entrega." | QS 493–498 | lista fixa de 6 | **palavra: peça 1 e 6 ≤ 12; peças 2 e 5 ≤ 9; peças 3 e 4 ≤ 7** (palavra única, sem quebra possível; `--fs-word` 5.3vw em span 5/4/3 de 12 colunas, QSC 1088–1094). Frase ≤ 60 (max-width 22ch). | Textos Sim; **quantidade NÃO** | A quantidade (6) e a cor de cada peça estão presas ao CSS (`nth-child` 1–6, QSC 1088–1110) e ao array `origem` de 6 posições do GSAP (QSJ 565–572). "Clareza" está no limite da peça 3. ⟦provisório⟧ (QS 490). |

### 5. Serviços — parede de telas (`section.services`, QS 506–673)
| Campo | Texto atual | Origem | Tipo | Limite | Editável | Obs. |
|---|---|---|---|---|---|---|
| H2 (2 linhas) | "Um serviço" / "puxa o outro." | QS 509–510 | título | ≤ 14 por linha | Sim | Coluna 1–7. |
| Lede | "Toque no que a sua empresa precisa. A mensagem do fim da página se monta sozinha, para quem faz." (96) | QS 512 | parágrafo | ≤ 120 | Sim | max-width 36ch. |
| Bloco de palavra 1 | "+" / "O site traz o cliente, o vídeo segura a atenção, a automação responde e o sistema organiza." (91) | QS 516–519 | texto | sinal ≤ 3; frase **≤ 90** | Sim | Bloco 4:5 com `overflow:hidden`; no celular (2 colunas, 14 px, 22ch) o texto chega ao limite. |
| Bloco de serviço (×9) | nome + "com o {pessoa}" + foto 720×900 (4:5) + `data-servico` (frase para a mensagem) + `data-quem` | QS 521–666 | cartão | nome **≤ 30** | nome, foto, alt, `data-servico` Sim; `data-quem` = id de pessoa | Itens: Sites + Manutenção mensal (QS 521–534, `sites-*`, alt "Site da AF Arquitetura aberto no celular"); Sistemas web por assinatura (536–549, `sistemas-*`); Integrações entre sistemas (551–564, `automacao-*`); Automação de WhatsApp (566–579, `whatsapp-400/480`, 480×600); Gestão de redes sociais (586–599, `instagram-*`, alt com "LUTE Segurança e Automação"); Vídeos motion (601–614, `tiktok-*`); Automação de leads (616–629, `formularios-*`); Identidade visual (631–644, `identidade-*`, alt AF Marcenaria); Loja virtual (653–666, `catalogo-*`, alt Japa Arte). Fotos em `/quem-somos/img/servicos/` com 400/720 avif+webp, também usadas em `/servicos/` (`sites-720`, `whatsapp-480`, `catalogo-720`…). O texto "com o Luiz" é **gerado por JS** (QSJ 38–42). `data-servico` entra literal na mensagem ("Quero conversar sobre {frase}") → manter gramática "um site com…", "automação de…". |
| Bloco de palavra 2 | "24h" / "O atendimento automático responde de madrugada, no sábado e no feriado." (71) | QS 581–584 | texto | sinal ≤ 4; frase ≤ 90 | Sim | — |
| Bloco-link | "4" + "sites no ar, feitos aqui. Ver os projetos" → `/projetos/` | QS 646–651 | link | sinal ≤ 3; frase ≤ 50 | Sim, **mas deveria vir da lista de projetos** | **Número fixo** que duplica `window.PROJETOS.length`. |
| Status | "Nenhum serviço na mensagem ainda." + link "Ver a mensagem" → `#contato` | QS 669–672 | texto vivo | — | Frases no JS | **Gerado por JS** (QSJ 165–170): "Nenhum serviço ainda; a sua cidade já está na mensagem.", "1 serviço na sua mensagem", "N serviços…, para o Luiz." |

### 6. Goioerê e região — mapa (`section.region`, QS 681–826)
| Campo | Texto atual | Origem | Tipo | Limite | Editável | Obs. |
|---|---|---|---|---|---|---|
| H2 (2 linhas) | "Goioerê" / "e mais 33." | QS 684–685 | título | ≤ 12 por linha | Sim, **número derivado** | "33" fixo; duplica QS 694, 701, 788 e o total da lista. |
| Lede | "Onde a gente mora e trabalha desde 2023, e todas as cidades num raio de 70 km. Toque na sua e e…" (116) | QS 688 | parágrafo | ≤ 130 | Sim | "2023" e "70 km" duplicados (QS 10, 132, 276; 701, 782). ⟦provisório⟧ (QS 687). |
| Contador | "01 / 34" | QS 694 | número | — | NÃO | "01" gerado (QSJ 353); **"/ 34" fixo no HTML**. |
| Cidade da vez / nota | "Goioerê" / "a nossa casa" | QS 695–696 | texto vivo | — | NÃO | **Gerado por JS** (QSJ 335–356): "a N km de Goioerê, em linha reta". |
| Mapa SVG | 70 `<path>` de municípios (malha IBGE), 34 com `data-map-city` + `<title>`; `<title>` geral "Mapa de Goioerê e das 33 cidades num raio de 70 km, no oeste do Paraná" | QS 700–776 (paths 703–772) | SVG | — | **NÃO** | Geometria. O nome em `data-map-city` precisa ser idêntico ao `data-city` da lista. |
| Legenda | "a cidade da vez" / "a gente atende" / "70 km de Goioerê" | QS 780–782 | legenda | ≤ 20 | Sim | `aria-hidden`. |
| Título da lista | "As 34 cidades, da mais perto para a mais longe. Toque na sua:" | QS 788 | texto | ≤ 70 | Sim, número derivado | "34" fixo. |
| Lista de cidades (34) | botão com `data-city`, `data-step`, `data-km`, nome e nota "16 km" | QS 790–823 | lista de dados | nome ≤ 22 | **NÃO livremente** | Ordem por distância, `data-step` sequencial, nome = `data-map-city` (QS 703–772) = JSON-LD `areaServed` (QS 143–176). Editar exige mexer no mapa. Nota "sua cidade, já na mensagem" gerada (QSJ 201). |

### 7. Fechamento — conversa no tablet (`section.cta`, QS 831–917)
| Campo | Texto atual | Origem | Tipo | Limite | Editável | Obs. |
|---|---|---|---|---|---|---|
| H2 (2 linhas) | "Vamos fazer" / "do jeito certo?" | QS 835–836 | título | ≤ 16 por linha | Sim | Coluna 1–5 (estreita); já quebra em 3 linhas no desktop. ⟦provisório⟧ (QS 833). |
| Lede | "A mensagem ao lado se monta com o que você tocou na página: os serviços, a sua cidade e quem faz…" (110) | QS 838 | parágrafo | ≤ 130 | Sim | max-width 34ch. |
| Limpar | "Limpar escolhas" | QS 839 | botão | ≤ 20 | Sim | Oculto até haver escolha. |
| Tablet: barra | hora (gerada), "87%" | QS 849–853 | decorativo | — | NÃO | Hora gerada (QSJ 109–116). |
| Lista de conversas falsa | "Conversas", "Pesquisar"; "Amarus Freire / Oi! Aqui é da Amarus Freire…"; "Fornecedor / Pedido sai amanhã cedo. / ontem"; "Contador / Recebi as notas, obrigado. / seg."; "Equipe da loja / Vitrine montada ✔ / sáb." | QS 859–882 | decorativo | — | NÃO (decorativo) | `aria-hidden`; só desktop (> 900 px). |
| Cabeçalho do chat | "Amarus Freire" (vira "Luiz, da Amarus Freire") / "Goioerê, PR · (44) 92001-1084" | QS 889–890 | texto | — | nome NÃO; status Sim | Nome **gerado por JS** (QSJ 160). Telefone duplicado (contato global). |
| "Hoje" | "Hoje" | QS 898 | decorativo | — | NÃO | — |
| Balão recebido | "Oi! Aqui é da Amarus Freire. Conta pra gente o que a sua empresa precisa." (73) | QS 899 | texto | ≤ 90 | Sim | Repete o resumo da lista falsa (QS 865). |
| Balão enviado | mensagem padrão (101) | QS 901 | texto vivo | — | NÃO (no HTML) | **Gerado por JS** (QSJ 124–142, 151–158). Frases-modelo no JS: "Oi, {nomes}! Vi a página da Amarus Freire.", " Sou de {cidade}.", " Quero conversar sobre {serviços} para a minha empresa." |
| Botão enviar | "Enviar no WhatsApp" (vira "Mandar para o Luiz no WhatsApp") → WhatsApp com a mensagem | QS 907–912 | CTA | ≤ 34 | Rótulo padrão Sim | `data-wa data-msg-link data-msg-button data-origem="fechamento"`; texto e href gerados (QSJ 148, 161). |

### Imagens de `quem-somos/img/`
- Usadas na página: `goioere-centro-{1200,1800,2400}.{avif,webp}`, `goioere-centro-retrato-{540,720,900}.{avif,webp}`, `hero/equipamento.jpg`, `hero/porque.jpg`, `equipe/{luiz,roger,henrique}.jpg`, `servicos/*-{400,720|480}.{avif,webp}` (9 serviços), `og-quem-somos.jpg`.
- **Órfãs** (nenhuma referência fora de `teste-*`/`entradas/`): `goioere-comercio{,-400}.*`, `goioere-jardim-lindoia.*`, `goioere-panorama-{1024,2048}.*`, `equipe/amaro.jpg`, `equipe/mascote.jpg`, `equipe/pessoa-2.jpg`.
- Fontes locais em `quem-somos/fontes/` (preload QS 65–66) — não é conteúdo.

---

## Quem somos — SEO

| Campo | Texto atual | Origem | Tipo | Limite | Editável | Obs. |
|---|---|---|---|---|---|---|
| `<title>` | "Quem somos \| Amarus Freire, agência digital em Goioerê, PR" (58) | QS 8 | meta | ≤ 65 | Sim | Igual a og:title (47), twitter:title (57) e JSON-LD AboutPage `name` (107) — 4 cópias. |
| description | "Conheça a Amarus Freire, agência digital de Goioerê, PR, desde 2023: quem faz os sites, sistemas…" (181) | QS 9–10 | meta | **≤ 160** | Sim | **Passa de 160** (será cortada no Google). |
| robots | "index, follow" | QS 11 | meta | — | NÃO | — |
| canonical | `https://amarusfreire.com.br/quem-somos/` | QS 12 | URL | — | NÃO | = og:url (50), JSON-LD url (106), breadcrumb (118). |
| og:type / site_name / locale | website / Amarus Freire / pt_BR | QS 44–46 | meta | — | NÃO (global) | — |
| og:description | "Uma equipe pequena de Goioerê: quem fala com você no WhatsApp é quem faz o seu site, sistema o…" (106) | QS 48–49 | meta | ≤ 160 | Sim | twitter:description (58–59) é variação curta (87): "…é quem faz o seu projeto." |
| og:image (+ w/h) | `…/quem-somos/img/og-quem-somos.jpg` 1200×630 | QS 51–53 | imagem | 1200×630 | Sim (arquivo) | = twitter:image (60), JSON-LD `primaryImageOfPage` (113) e `Organization.image` (129). |
| twitter:card | summary_large_image | QS 56 | meta | — | NÃO | — |
| JSON-LD AboutPage | `@id` "#pagina", url, name, description "Quem é a Amarus Freire, agência digital de Goioerê, PR: a equipe, o manifesto, os valores, os s…" (126), inLanguage, isPartOf, about/mainEntity → `#organizacao`, primaryImageOfPage, breadcrumb "Início" / "Quem somos" | QS 103–121 | JSON-LD | desc ≤ 160 | name/description Sim | — |
| JSON-LD Organization + ProfessionalService | `@id` "https://amarusfreire.com.br/#organizacao", name, description (155) "Agência digital de Goioerê, PR: sites, sistemas web, automações (n8n e WhatsApp) e marketing di…", url, logo `/imagens/logo.svg`, image, email `contato@amarusfreire.com.br`, telephone `+5544920011084`, foundingDate "2023", foundingLocation "Goioerê, PR", address | QS 122–134 | JSON-LD | desc ≤ 200 | Sim (dados globais) | O mesmo `@id #organizacao` provavelmente é declarado na home: **dados da empresa duplicados entre páginas** → no CMS, um arquivo global. |
| — founder / employee | Luiz Amaro "Fundador e desenvolvedor"; Roger Freiria "Marketing e estratégia"; Henrique Safra "Atendimento e projetos" | QS 135–141 | JSON-LD | — | **Derivar da equipe** | Duplica QS 346–347, 366–367, 386–387. |
| — areaServed | 34 `City` (Goioerê … Iporã) | QS 142–177 | JSON-LD | — | **Derivar da lista de cidades** | Duplica QS 790–823 e o mapa. |
| — knowsAbout | 8 itens ("Sites institucionais", "SEO local", "Sistemas web", "Dashboards", "Automação com n8n", "Atendimento automático no WhatsApp", "Marketing digital", "Identidade visual") | QS 178 | JSON-LD | — | Sim | — |
| — sameAs | instagram.com/amarus_freire, www.tiktok.com/@amarus_freire, facebook.com/profile.php?id=61594200395837 | QS 179–183 | JSON-LD | — | Sim (global) | Rodapé usa `tiktok.com` sem www (QS 955) — mesma rede, URL diferente. |
| GA4 | `G-6SG0ZPD6FY` (carregamento adiado) | QS 18–40 | config | — | NÃO | Evento `click_whatsapp` com origem/serviços/cidade (QSJ 404–415). |

---

## Não editável (e por quê)

- **Estrutura e animação de /projetos/**: `#preloader`, `dialog#projeto` (estrutura, faixa horizontal, voo da imagem), `.caminho` e todo o `caminho.js` (cena Three.js, traço `TRACO`/`ALT`, papel, poeira, mapa SVG), `webgl.js` (shaders), cursor, Lenis. Mexer nisso não é conteúdo.
- **Textos desenhados em canvas/WebGL** (placas "Capítulo NN" com cliente, título, meta e serviços — CAM 460–503): só mudam pelos campos da lista; cortam sem aviso (2 linhas de cliente, 2 de título, 1 de serviços).
- **Mockup do celular** (PJ 237–295, LNK): hora "9:41", ícones, teclado, "Hoje", "Mensagem", "digitando…", "online", tiques — decoração de animação. Os valores iniciais (nome, capa, título, URL do 1º projeto) são **gerados por JS** e só existem no HTML como reserva sem JS; o build deve preenchê-los a partir do 1º projeto da lista.
- **Textos montados por JS a partir de dados** (editar o dado, não o HTML): filtros, contagens ("Mostrando…", "04 projetos", "N projetos" por ano), links "Veja por serviço", cards, índice, ItemList JSON-LD, botões do seletor "13 telas · 2026", mensagens do WhatsApp por projeto/filtro, link do talão (`/comecar-projeto/?servico=…`), "1 item anotado"; em /quem-somos/: "Falar com o X", "com o X", mensagem e botão finais, status dos serviços, cidade da vez e nota "a N km…", hora.
- **`value` dos itens do talão** (PJ 373–379): IDs consumidos por `/comecar-projeto/` — só o rótulo é editável.
- **Manifesto**: avião, nuvens, céu e corda (QS 407–475); a frase é editável mas vira spans por letra.
- **Valores**: quantidade (6) e cores fixas no CSS e no GSAP.
- **Mapa da região**: 70 paths IBGE, nomes casados com a lista e o JSON-LD, ordem por distância — é dado geográfico, não texto livre.
- **Lista de conversas falsa e "87%"** no tablet: decorativos (`aria-hidden`).
- **Atributos de rastreio** `data-wa`, `data-wa-main`, `data-origem`, `data-msg-link`: estruturais (GA e reescrita de href); o CMS não deve expor, mas deve preservar.

---

## Riscos e dúvidas

1. **Números fixos que duplicam a lista de projetos**: "Quatro sites em 2026, 54 telas no total" (PJ 232) e "4 / sites no ar, feitos aqui" (QS 648–649). Com o plano de 3–5 telas por site ficam errados no primeiro corte. O build deveria gerá-los da lista (contagem de projetos, soma de telas, ano mais recente).
2. **Nenhum limite de telas no código**. O plano do dono (3–5 telas, depois só capas) precisa ser imposto no esquema do CMS (`max`). Com `telas: []` tudo funciona exceto o rótulo "0 telas · 2026" em `link.js` (LNK 187) — ajustar para esconder a contagem quando for 0.
3. **`link` é obrigatório na prática** por causa de `link.js` (sem tratamento de link vazio → `href="undefined"`). Ou o CMS torna `link` obrigatório, ou `link.js` precisa pular projetos sem link.
4. **`capa` precisa ser caminho relativo a `/projetos/`**: `link.js` prefixa `/projetos/` sem checar (LNK 10). Uma URL absoluta ou `/projetos/img/...` (com barra inicial funciona, pois a regex remove a barra — mas `/outra-pasta/x.webp` viraria `/projetos/outra-pasta/x.webp`). Padronizar o widget de imagem do CMS para gravar `img/<arquivo>`.
5. **Cortes silenciosos no caminho 3D**: botões de capítulo cortam nomes > ~15 car. (já corta "Amarus Freire Arquitetura"); a placa no papel mostra só a 1ª linha de serviços (o projeto Marcenaria, com 82 car. unidos, provavelmente já perde o último). Vale avisar no CMS (cliente ≤ 28, serviços unidos ≤ 70).
6. **`descricao` longa empurra o botão "Abrir o site"** para fora do painel fixo da janela em notebooks baixos (1366 × 768). Maior atual: 223. Limite proposto 230 (ideal 200).
7. **", PR" fixo** em `projetos.js` (PJS 659, 1239): um cliente de outro estado sairia errado. Talvez um campo `uf` ou exibir só a cidade.
8. **`categoria` livre** gera filtros a partir da grafia; "Sites" e "sites" seriam dois filtros. No CMS, usar select. A descrição de SEO e os links estáticos "Identidade visual / Sistemas / Automação / Marketing" (PJ 209–215) prometem categorias que a lista não tem (todos são "Sites").
9. **Projetos sem página própria e sem deep link**: o dialog não muda a URL; nenhum projeto é indexável sozinho (só via ItemList injetado por JS). Se o CMS vier a gerar páginas por projeto, é uma mudança de arquitetura, não de conteúdo.
10. **Cópias manuais dos projetos** na home (index.html 433–526), em `/servicos/` (984, 1227–1240), em `dados-servicos.js` (421) e em /quem-somos/ (alts 526, 636, 658): não seguem a lista. Marcenaria não aparece na home. Decidir se o build passa a alimentar esses blocos a partir da lista (ex. campo `destaqueHome`).
11. **Sem campo ativo/inativo**. Sugerido `publicado: boolean` filtrado no build (para não depender de `readProjects`, que `link.js` não usa).
12. **`webgl.js` quase nunca roda** (o caminho tem prioridade e as condições de saída coincidem); e `projetos.js` tem código para `[data-facts]`, `[data-vitrine]`, `[data-frame]`, `[data-msg]` e `makeCursor`, cujos elementos não existem no HTML. Não afeta conteúdo, mas convém não modelar campos para eles.
13. **Textos de interface dentro de JS** (frase "Nenhum destes projetos…", frases do caminho, "O site está no ar em…", modelos de mensagem do WhatsApp em PJS 21/562/632, LNK 107–108, QSJ 16/133–137): para ficarem editáveis precisam sair do JS para um JSON lido no build ou em `data-*`.
14. **Mensagens de WhatsApp repetidas** em vários lugares (ex. "Olá! Vi o portfólio…" em PJ 181, PJ 394, PJS 21; "Olá! Vi os projetos no site…" em PJ 297, 328, 503; "Olá! Vi a página Quem somos…" em QS 317, 901, 908, QSJ 16). O número `5544920011084` está fixo em PJS 20, LNK 107, QSJ 15 e em todos os `href`. Candidatos a dados globais.
15. **Dados da empresa repetidos no JSON-LD** (telefone, e-mail, endereço, redes) em PJ 84–91 e QS 122–184 (e provavelmente na home). `foundingDate` "2023" também aparece no texto (QS 10, 276, 688). "33"/"34" cidades e "70 km" aparecem 4–5 vezes em QS sem ligação com a lista.
16. **Valores com limite por posição**: a palavra da peça 3 ("Clareza") e da peça 4 têm só ~7 caracteres de espaço; trocar a ordem dos valores muda os limites. A quantidade (6) é estrutural.
17. **Description de /quem-somos/ com 181 caracteres** (> 160).
18. **Conteúdo marcado ⟦provisório⟧** pelo dono em QS 257, 280, 293, 334, 339, 359, 379, 442, 490, 687, 833 (slides, lede da equipe, funções e frases, manifesto, valores, ano de fundação, chamada final). As fotos `hero/equipamento.jpg` e `hero/porque.jpg` também parecem provisórias e não têm srcset/avif.
19. **Imagens órfãs**: `projetos/img/goioere-bairros.webp`; `quem-somos/img/goioere-comercio*`, `goioere-jardim-lindoia.*`, `goioere-panorama-*`, `equipe/amaro.jpg`, `equipe/mascote.jpg`, `equipe/pessoa-2.jpg`.
20. **Fotos de /quem-somos/ compartilhadas**: `quem-somos/img/servicos/*` são usadas também em `/servicos/` (index, software, marketing, automação). Trocar uma imagem em /quem-somos/ muda outras páginas — no CMS, tratar como biblioteca de mídia compartilhada.
