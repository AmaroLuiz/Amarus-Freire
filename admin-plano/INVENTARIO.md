# Inventário do conteúdo editável — Amarus Freire

> Fase 1 do painel de administração (ver `PROMPT-PAINEL-ADMIN.md`).
> Levantamento feito em 18/12/2026, no branch `correcoes-lancamento`, só lendo o site: nenhum arquivo do site foi alterado.
> As linhas citadas (`arquivo:linha`) valem para este estado do código. Elas mudam assim que alguém editar os arquivos.

## Como ler

Este arquivo é o **resumo**. O detalhe campo a campo fica em quatro anexos, cada um com tabelas no formato
**Campo | Texto atual | Origem (arquivo:linha) | Tipo | Limite | Editável | Obs.**:

| Anexo | Cobre |
|---|---|
| [inventario/1-home-e-compartilhados.md](inventario/1-home-e-compartilhados.md) | Menu, rodapé, aviso "em construção", preloader, contatos globais, botões de WhatsApp; a home bloco a bloco; SEO da home |
| [inventario/2-servicos.md](inventario/2-servicos.md) | `/servicos/`, as 3 categorias e os 24 serviços: esquema de `dados-servicos.js`, textos presos no `gerar.mjs` e nos `telas-*.mjs`, CTAs especiais, SEO, mídia, limites e **todos os lugares onde um serviço aparece** |
| [inventario/3-projetos-e-quem-somos.md](inventario/3-projetos-e-quem-somos.md) | `/projetos/` (esquema de `lista-de-projetos.js`, caminho 3D, talão de pedido, janela do projeto) e `/quem-somos/` (equipe, manifesto, valores, mural, mapa de 34 cidades) |
| [inventario/4-comecar-projeto-e-arquivos-do-site.md](inventario/4-comecar-projeto-e-arquivos-do-site.md) | `/comecar-projeto/` (textos e modelo interno do configurador), sitemap, robots, 404, imagens de compartilhamento (OG), servidor local, lista de páginas públicas |

Legenda da coluna **Editável**: **Sim** = vai para o painel · **Sim (lim.)** = vai, com limite rígido · **Global** = edita uma vez e vale para o site todo · **Via lista** = muda pelo item da coleção (serviço/projeto) · **Não** = fica no código.

---

## 1. O que existe hoje

| Página | Arquivo | Como é feita hoje | Conteúdo já em dados? |
|---|---|---|---|
| `/` | `index.html` (1.078 linhas) | HTML escrito à mão + 14 JS | **Não**: tudo no HTML; alguns textos só existem em JS (`js/botoes.js`, `js/aviso.js`) |
| `/servicos/` + 3 categorias + 24 serviços (28 páginas) | gerados por `servicos/gerar.mjs` | Gerador Node | **Parcial**: `servicos/dados-servicos.js` tem os textos principais; títulos do cartaz, cantos, vitrine, atalhos, ledes das demonstrações e CTAs especiais estão presos em mapas por id no `gerar.mjs` e nos `telas-*.mjs` |
| `/projetos/` | `projetos/index.html` + `lista-de-projetos.js` | HTML + lista em JS lida no navegador | **Parcial**: a lista de projetos sim; os textos da página não |
| `/quem-somos/` | `quem-somos/index.html` | HTML escrito à mão | **Não** |
| `/comecar-projeto/` | `comecar-projeto/index.html` + `comecar.js` | HTML + JS que lê `dados-servicos.js` no navegador | **Parcial**: serviços, preços e pacotes vêm dos dados; objetivos, opções, nomes curtos e textos estão no JS/HTML |
| `404.html`, `sitemap.xml` | gerados por `servicos/gerar.mjs` | Gerador | 404 com textos fixos no gerador; sitemap com lista fixa `FORA` |
| `robots.txt` | escrito à mão | — | — |

São **32 páginas públicas indexáveis** (todas no sitemap) + a 404. Nenhuma página real ficou de fora. `teste-*`, `entradas/`, `hero-mesa/` e `projetos/teste-caminho/` são laboratório (noindex + bloqueados no robots) e ficam fora do painel.

O gerador de Serviços está em dia: rodado numa cópia, produziu as 28 páginas e a 404 idênticas às publicadas. Regerar não desfaz nenhuma correção.

---

## 2. Elementos compartilhados (um dado só para o site todo)

| Elemento | Onde está hoje | Situação | Vai para |
|---|---|---|---|
| **Menu** (3 atalhos, 5 itens, "Nossos projetos", "Agendar conversa", "Começar projeto") | 5 cópias à mão: `index.html:188-230`, `quem-somos/index.html:200-242`, `projetos/index.html:121-163`, `404.html`, `gerar.mjs:368-406` | Quase idênticas. Mudam só: âncora local na home (`#hero`) × `/`; `aria-current`; "Nossos projetos" vira `#trabalhos` em Projetos | `conteudo/navegacao.json` |
| **Rodapé** ("SALVE!", redes, frases, e-mail, links, botão, copyright) | 5 cópias: `index.html:974-1061`, `quem-somos:921-1012`, `projetos:400-491`, `404.html`, `gerar.mjs:408-462` | Quase idênticos. Mudam só: `id="contato"` (home) × `id="rodape"`; `<h2>` × `<p>` no SALVE!; créditos de foto em Quem somos e Projetos | `conteudo/navegacao.json` + `creditos` por página |
| **Cabeçalho do Começar projeto** | `comecar-projeto/index.html:54-69` | Próprio (trilho de etapas); sem rodapé | `conteudo/paginas/comecar-projeto.json` |
| **WhatsApp** | número `5544920011084` em 13+ lugares e 3 formatos (`wa.me`, `+55…` no JSON-LD, "(44) 92001-1084") — HTML, `js/solucoes.js:130`, `js/botoes.js:6`, `dados-servicos.js:56`, `gerar.mjs:424/522/787`, `projetos.js:20`, `link.js:107`, `quem-somos.js:15` | Duplicado | `conteudo/site.json` (`whatsapp` + `whatsappVisivel`) |
| **E-mail, redes, endereço, fundação, raio** | rodapé + JSON-LD de 4 páginas + gerador; TikTok com e sem `www`; "2023", "70 km", "33/34 cidades" repetidos no texto | Duplicado e às vezes divergente | `conteudo/site.json` |
| **Organização (JSON-LD)** | home `index.html:66-88` (sem `@id`/`logo`), `quem-somos:122-184` (completo), `gerar.mjs:511-526` (`@id`, 16 cidades) | 3 versões diferentes | um bloco único gerado de `site.json` |
| **Aviso "Site em construção"** | `js/aviso.js:18-22` (texto só no JS) + `<script>` em todas as páginas | Ligar/desligar exige editar 6 arquivos | `site.json › aviso` (ativo, texto, versão) |
| **Preloader "Persiana"** | `js/preloader.js:57-80` (Quem somos, Projetos, Serviços) | Decorativo | **Não editável** |
| **Portal no A** (entrada da home) | `index.html:89-186` + `js/portal-a.js` | Letras em SVG desenhadas à mão | **Não editável** |
| **Cursor "</>"** | `js/cursor-notebook.js` | Decorativo | **Não editável** |
| **Mensagens de WhatsApp por botão** | `data-wa` + `data-origem` em ~40 botões; várias mensagens repetidas 3–4× (ex.: "Olá! Vi o portfólio…" em `projetos/index.html:181`, `:394`, `projetos.js:21`) | Rastreamento GA4 (`click_whatsapp`) depende de `data-origem` | Mensagem e rótulo editáveis; `data-origem` e `?origem=` **ficam no código** |
| **Analytics e verificação do Google** | GA4 `G-6SG0ZPD6FY` em todas; verificação duplicada em `index.html:12` e `:46` | Config técnica | `site.json › tecnico` (escondido no painel) |

---

## 3. Resumo por página

Os números abaixo contam o que vai para o painel (detalhe e linhas nos anexos).

### Home `/` — anexo 1, seção 2
| Bloco | Editável no painel | Limites que importam | Fica no código |
|---|---|---|---|
| Hero da mesa (`index.html:238-287`) | frase de abertura (com destaque), 3 temas (nome + frase), H1, subtítulo, botão + mensagem | frase ≤ 45 (destaque marcado com `**…**`); tema nome ≤ 12 / frase ≤ 55; H1 ≤ 60; botão ≤ 24 | vídeos do Blender (`hero-mesa/video/1-cima.webp`, `2-inclinacao.*` 3,47 s, `3-frente.*` 5,97 s, `3-frente-fim.webp`) com quadros contados no JS; holograma three.js; "Role para ver/explorar"; **quantidade fixa de 3 temas** |
| Dores "Reconhece isso?" (`:290-408`) | eyebrow, 3 × (título, texto, cartão ilustrativo: cabeçalho, tag, linhas, rodapé) | título ≤ 60; texto ≤ 220; linhas do cartão 1 ≤ 40 (exatamente 4) | SERP falsa, grade "PROMO!!!", ícone ↻; **3 dores fixas** |
| "Nós resolvemos isso." (`:413-764`) | título, texto, 3 frentes × (nome gigante, texto, link, 3 opções × (nome, descrição, mensagem WA, selo, vídeo opcional, 3 quadros com alt, 3 fotos com legenda e segundo)) | nome gigante ≤ 10, **uma palavra**; texto ≤ 170; opção nome ≤ 24 / descrição ≤ 50; legenda ≤ 20; mensagem ≤ 120 | contador, Pausar/Tela cheia, ampliador; **3 × 3 × 3 fixo**; `data-texto`, `data-t`, aria-labels são derivados pelo build |
| Depoimentos (`:772-796`) | kicker, título, depoimento (nome, cargo, nota, texto) | texto ≤ 300 | **só cabe 1 depoimento hoje** (trilho sem carrossel) |
| FAQ (`:798-945`) | kicker, título, 8 perguntas e respostas (com links) | pergunta ≤ 60; resposta ≤ 400 | ids/aria (gerados) |
| CTA final (`:947-970`) | kicker, título, subtítulo, rótulo do interruptor, botão, mensagens e balões **desligado e ligado**, nota | título ≤ 60; subtítulo ≤ 180; interruptor ≤ 22 | animação do interruptor |
| SEO (`:4-133`) | title, description, título/descrição de compartilhamento, imagem OG | ver seção 5 | canonical, robots, GA |

### Serviços — anexo 2
| Onde | Editável no painel | Limites que importam | Fica no código |
|---|---|---|---|
| Cada serviço (24, `dados-servicos.js:142-1062`) | ativo, ordem, destaque (`peso`), selos, nome, nome curto, resumo, promessa, para quem, problema, inclui, formatos, 4 etapas, foto + alt, vídeos da demonstração, preço, combina com, perguntas, SEO **+ campos que hoje estão presos no gerador**: título do cartaz (H1 em 2 partes), canto (4 linhas), hora do celular, lede da demonstração, CTA especial | nome ≤ 32; cartaz script ≤ 24 / grande ≤ 13 **uma palavra**; canto 4 × 28; promessa ≤ 90; resumo ≤ 70; para quem ≤ 280; problema ≤ 280; inclui 4–8 × 90; etapa ≤ 110; pergunta ≤ 80 / resposta ≤ 320 | id (é a URL), tipo de demonstração e todos os mockups animados (`telas-*.mjs`, `capaDesenho`), cena 3D |
| Cada categoria (3) | nome, número, frase, cartaz (script + palavra grande), 4 etapas + detalhe (tag + 4 itens), CTA especial, SEO | nome ≤ 12; frase ≤ 70; cartaz ≤ 40 / ≤ 12; etapa ≤ 120; tag ≤ 42; itens 4 × 38 | id; cores; mockups das etapas (`telaObra`/`telaPerfil`/`telaFluxo`) |
| Índice `/servicos/` (`gerar.mjs:1020-1261`) | cartaz, atalhos (lista de serviços), canto, títulos e ledes de cada seção, vitrine "Onde a gente joga mais forte" (4 destaques), versus, "Projetos no ar", final "Manda mensagem." | ver anexo 2, B.2 | celular de stories, chat animado |
| Pacotes (4), planos (2), compromissos (6), depoimentos de serviço (2, ainda TODO) | todos os textos e preços; serviços de cada pacote | pacote nome ≤ 14; frase ≤ 70; mensagem ≤ 300 | economia e "separados" (calculados) |
| CTAs especiais (15, `ctas.mjs`/`ctas-servicos.mjs`) | **escolher** qual a página usa; talvez título/texto/botão | — | HTML e animação de cada CTA (script de montagem não está no repositório) |
| Textos comuns do gerador | mensagens-modelo de WhatsApp (`Olá! Vi a página de {nome}…`), "Pedir orçamento", "a partir de", nota de pagamento por etapas, ficha de contato do CTA final | — | botões animados ("build ok · 100%", "você/bot/cliente") |

### Projetos `/projetos/` — anexo 3
| Onde | Editável no painel | Limites que importam | Fica no código |
|---|---|---|---|
| Cada projeto (4, `lista-de-projetos.js`) | ativo, ordem, exemplo, cliente, título, categoria, ano, cidade, capa + alt, descrição, serviços entregues, link, **3 a 5 telas** (imagem, legenda, formato) | cliente ≤ 28 (botão do caminho já corta acima de ~15); título ≤ 70; descrição ≤ 230; serviços ≤ 4 × 25 e ≤ 70 somados (a placa 3D mostra 1 linha); legenda ≤ 30 | caminho 3D (Three.js, placas em canvas), WebGL das capas, mockup do celular, teclado |
| Página | abertura "Feito em / Goioerê" + foto, lede, promessa, CTAs; "Sites que dá orgulho mandar o link."; textos do caminho 3D (hoje dentro do `caminho.js`); índice "ano a ano"; talão de pedido (título, lede, 7 itens, pé, botão); janela do projeto (rótulos) | H1 ≤ 10 por metade (`nowrap`); talão título ≤ 14 por linha; item do talão ≤ 40 | contagens ("04 projetos", "Mostrando…") e números "Quatro sites em 2026, 54 telas" → **passam a ser calculados** |

### Quem somos `/quem-somos/` — anexo 3
| Bloco | Editável no painel | Limites que importam | Fica no código |
|---|---|---|---|
| Abertura (3 slides) | kicker, intervalo, 3 × (foto + alt, título 2 linhas, lede) | título ≤ 14 por linha; lede ≤ 125 | máscara de entrada |
| Equipe (3 pessoas) | título, lede (com destaques), por pessoa: foto + alt, nome, função, frase, o que faz | nome ≤ 20 (até 3 palavras); função ≤ 35; frase ≤ 80 | cor/lado alternados; "Falar com o X" gerado |
| Manifesto | frase da faixa, complemento | frase ≤ 60 (vira um span por letra numa linha) | avião, nuvens, corda |
| Valores | 6 × (palavra, frase) | palavra **≤ 7 nas peças 3 e 4**, ≤ 9 nas 2 e 5, ≤ 12 nas 1 e 6; frase ≤ 60 | **quantidade fixa de 6** e cores |
| Mural de serviços | título, lede, 9 cartões (nome, pessoa, foto, frase para a mensagem), 2 blocos de palavra, bloco "4 sites no ar" | nome ≤ 30; frase do bloco ≤ 90 | o "4" **passa a ser calculado** da lista de projetos |
| Região (mapa) | título, lede, legendas | — | **34 cidades presas ao mapa SVG do IBGE e ao JSON-LD**; "33", "34", "70 km" fixos |
| Fechamento (tablet) | título, lede, "Limpar escolhas", balão recebido, rótulo do botão | título ≤ 16 por linha | lista de conversas falsa, "87%", hora |
| 11 trechos marcados ⟦provisório⟧ pelo próprio dono | — | — | — |

### Começar projeto `/comecar-projeto/` — anexo 4
| Onde | Editável no painel | Limites que importam | Fica no código |
|---|---|---|---|
| 4 passos | rótulos do trilho, título (com destaque) e texto de cada passo, rótulos e placeholders dos campos, erro do nome | trilho ≤ 10; título ≤ 40; texto ≤ 130 | mecânica dos passos, validação |
| Objetivos (7, `comecar.js:37-45`) | nome, texto, serviços sugeridos | nome ≤ 40; texto ≤ 60 | `id` |
| Opções (Já existe, Prazos, Investimento) | rótulos | ≤ 25 | "Nada ainda" é usado na regra de exclusão → vira campo próprio |
| Mesa e envio | rótulos, botão (≤ 22), balão, nota, textos do painel final | botão ≤ 22 (não quebra linha) | preços (calculados) |
| Mensagem do WhatsApp (`comecar.js:233-263`) | abertura e fecho | URL inteira < ~2.000 car. | rótulos em negrito e montagem |
| Nomes curtos e unidades curtas (`comecar.js:23-35`) | **vão para cada serviço** (`nomeCurto`, `preco.unidadeCurta`) | nome curto ≤ 24; unidade ≤ 20 | — |

---

## 4. Mídia

| Grupo | Onde mora | Variações exigidas | Alt hoje | Obs. |
|---|---|---|---|---|
| Hero da home | `hero-mesa/video/` | webm (AV1) + mp4 + poster webp, quadros contados | `alt=""` (decorativo) | **Não editável** (novo render + ajuste de código) |
| Soluções da home | `/projetos/img/*`, `/imagens/*.webp`, `/quem-somos/img/servicos/*` | `-960.webp` **e** o original sem sufixo (o ampliador troca) | nos quadros, sim; nas fotos, `alt=""` | Reutiliza mídia de outras páginas |
| Fotos de serviço | `/quem-somos/img/servicos/<base>-400` e `-720` (.avif e .webp), 4:5 | 2 larguras × 2 formatos | sim (`foto.alt`) | **Compartilhadas** por Serviços, Quem somos e home |
| Projetos | `projetos/img/capa-*.webp` (1600×1000) + `-800`; telas `NN.webp` (1920×1200) + `NN-960`; `NN-celular.webp` | 2 larguras | capa sim; telas derivam da legenda | 101 arquivos hoje; 1 órfão (`goioere-bairros.webp`) |
| Quem somos | `quem-somos/img/` (Goioerê em 3+3 larguras avif/webp; equipe e hero só JPG) | — | sim | 7 arquivos órfãos |
| Vídeos de serviço | previstos em `/servicos/midia/motion-reel-01.mp4` etc. | mp4 + poster | `aria-label` | **Os arquivos não existem ainda** (a vitrine mostra o desenho) |
| OG (compartilhamento) | `imagens/og-*.jpg`, `projetos/img/og-projetos.jpg`, `quem-somos/img/og-quem-somos.jpg`, `servicos/midia/og-*.jpg` (32 no total) | 1200×630 | **nenhuma página tem `og:image:alt`** | Prints feitos por `ferramentas/og/capturar.mjs` (Chrome + ffmpeg, ~6 min); a frase do hero está fixa no script |

---

## 5. SEO por página — situação atual

| Página | Title (car.) | Description (car.) | Problemas |
|---|---|---|---|
| `/` | 63 | **172** | 5 versões da descrição (meta, og, twitter, JSON-LD…); twitter usa "—" e o title usa "\|"; verificação do Google duplicada; JSON-LD sem `@id`/`logo` |
| `/servicos/` | **76** | **186** | fixos no `gerar.mjs:1251-1252` (não estão nos dados) |
| 3 categorias | **73–84** | **158–190** | todas passam |
| 24 serviços | 54–78 (**18 passam de 60**) | 111–186 (**4 passam de 155**) | sufixo " \| Amarus Freire" digitado em cada um |
| `/projetos/` | **69** | 153 | descrição promete categorias que a lista não tem (todos são "Sites") |
| `/quem-somos/` | 58 | **181** | title repetido 4× (og, twitter, JSON-LD) |
| `/comecar-projeto/` | 53 | **168** | sem JSON-LD, sem `twitter:title/description` |
| 404 | 37 | 94 | usa `og-servicos.jpg` como reserva |

Regra comum que o build vai aplicar: `og:title`/`twitter:title` = title (salvo se preenchido "título de compartilhamento"); `og:description`/`twitter:description` = description (salvo se preenchida a de compartilhamento); canonical e `og:url` derivados do endereço; `og:image:alt` novo.

---

## 6. O que NÃO vai para o painel

- **Animações e 3D**: Portal no A, preloader Persiana, vídeos e holograma do hero, caminho 3D e WebGL de Projetos, cena 3D de "Sites 3D", avião do manifesto, cursor "</>", botões animados (build/fluxo/gráfico/camadas/WhatsApp com balão).
- **Mockups e demonstrações** de Serviços (`telas-*.mjs`, `capaDesenho`, colagens, CTAs especiais): o painel só escolhe qual usar e edita as frases soltas (lede, título do cartaz, canto).
- **Estrutura e quantidades presas ao layout**: 3 temas do hero; 3 dores; 3 frentes × 3 opções × 3 quadros × 3 fotos; 4 linhas no cartão de tarefas; 6 valores de Quem somos; 4 etapas por categoria/serviço; 1 depoimento na home; 34 cidades do mapa. O painel trava `min = max` nessas listas.
- **Identificadores**: id de serviço/categoria (é a URL e a chave dos mockups), ids de objetivos do configurador, `value` dos itens do talão de Projetos.
- **Rastreamento**: `data-wa`, `data-origem`, `?origem=`, eventos do GA4.
- **Marca e técnica**: logos, favicon, cores, fontes, GA4, verificação do Google, robots, canonical, preloads, `?v=` de cache.
- **Textos decorativos `aria-hidden`**: "Role para ver", "9:41", "87%", "digitando…", SERP falsa, grade de posts, lista de conversas do tablet, faixas do preloader.

---

## 7. Achados que o painel vai corrigir de graça

Coisas que hoje estão erradas ou frágeis e que somem quando o conteúdo passar a sair de uma fonte só:

1. Link "Contato" do menu aponta para `#contato`, que não existe nas 28 páginas de Serviços nem na 404.
2. Números fixos que já vão ficar errados: "Quatro sites em 2026, 54 telas no total" (`projetos/index.html:232`), "4 sites no ar" (`quem-somos/index.html:648`), "33"/"34" cidades, "700 mil" / "700 mil+" / "707,8 mil" (a mesma estatística em 3 formas).
3. Preços do FAQ da home (`index.html:819`: R$ 490 / 1.500 / 1.900) copiados de `dados-servicos.js` — passam a ser lidos do serviço.
4. Mesmo cliente com 3 nomes: "Lute Sistemas & Segurança", "Lute Segurança e Automação", "LUTE Segurança e Automação".
5. Nomes curtos de serviço em **dois** mapas diferentes (`gerar.mjs:937` e `comecar.js:23`) e unidades curtas em outro (`comecar.js:32`).
6. Cópias manuais de projetos na home, no índice de Serviços e em Quem somos (a Marcenaria não aparece na home).
