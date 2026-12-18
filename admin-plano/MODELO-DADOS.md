# Modelo de dados do painel — proposta (fase 1)

> Proposta para aprovar **antes** da fase 2. Nada disto está ligado ao site ainda.
> Base: o inventário em [INVENTARIO.md](INVENTARIO.md). Exemplos reais em [conteudo-exemplo/](conteudo-exemplo/).
> Rascunho do painel (Sveltia CMS, compatível com Decap): [config.rascunho.yml](config.rascunho.yml).

## 1. Ideia geral

1. **Todo conteúdo editável vira JSON** dentro de `conteudo/`. O HTML e os `.js` deixam de ter texto "de verdade": passam a ser modelos (templates) preenchidos pelo build.
2. **Um script de build** (evolução do `servicos/gerar.mjs`) lê `conteudo/`, valida tudo e escreve as páginas, o `sitemap.xml`, as metatags e os arquivos de dados que o navegador lê.
3. **O painel (`/admin/`) só edita os JSON.** Publicar = um commit no `main` → GitHub Actions roda o build → envia para a Hostinger.
4. **Visual e animações não mudam.** O build gera exatamente o HTML de hoje; a fase 2 só termina quando a comparação de prints (desktop e celular) der igual.

### Por que JSON e não Markdown
O site é feito de muitos textos curtos presos a lugares exatos do layout (títulos em 2 linhas, cartões, rótulos). Isso é dado, não artigo. JSON funciona igual no Sveltia e no Decap, o build lê sem biblioteca extra e dá para validar campo a campo. Onde precisa de formatação, usa-se **Markdown mínimo dentro do texto** (ver 3.4).

---

## 2. Estrutura de pastas

```
conteudo/
├── site.json                 ← contatos, redes, organização (JSON-LD), aviso "em construção", técnico
├── navegacao.json            ← menu, atalhos e rodapé (um só para o site todo)
├── paginas/
│   ├── home.json
│   ├── servicos.json         ← índice /servicos/ (cartaz, vitrine, pacotes, planos, versus, final…)
│   ├── projetos.json         ← textos da página /projetos/ (não a lista)
│   ├── quem-somos.json
│   ├── comecar-projeto.json  ← textos + objetivos + opções do configurador
│   ├── nao-disponivel.json   ← NOVA: página de serviço inativo
│   └── 404.json
├── categorias/               ← coleção fixa: software.json, marketing.json, automacao.json
├── servicos/                 ← coleção: um arquivo por serviço (<id>.json), 24 hoje
├── servicos-extras.json      ← pacotes, planos, compromissos, depoimentos de serviço
└── projetos/                 ← coleção: um arquivo por projeto (<slug>.json), 4 hoje

midia/
└── originais/                ← tudo que for enviado pelo painel (imagem/vídeo bruto)
    ├── servicos/ projetos/ paginas/ equipe/ og/
```

As mídias que **já existem** continuam onde estão (`projetos/img/`, `quem-somos/img/`, `imagens/`, `hero-mesa/video/`…): os campos de imagem apontam para elas e nada é movido na migração. Só os envios novos caem em `midia/originais/`.

### Arquivos gerados pelo build (não se edita à mão)
| Saída | De onde vem |
|---|---|
| `index.html`, `quem-somos/index.html`, `projetos/index.html`, `comecar-projeto/index.html` | `paginas/*.json` + `site.json` + `navegacao.json` + coleções |
| `servicos/**/index.html` (índice, 3 categorias, serviços **ativos**) | `paginas/servicos.json`, `categorias/`, `servicos/`, `servicos-extras.json` |
| `servicos/<cat>/<id>/index.html` de serviço **inativo** | `paginas/nao-disponivel.json` (noindex) |
| `404.html`, `sitemap.xml`, `robots.txt` | `paginas/404.json`; lista de páginas ativas |
| `servicos/dados-servicos.js` | **mantido por compatibilidade**: o build escreve este arquivo a partir dos JSON (só serviços ativos), porque o `comecar.js` o lê no navegador |
| `projetos/lista-de-projetos.js` | **mantido por compatibilidade**: o build escreve a lista (só ativos, já ordenada) que `projetos.js`, `link.js` e `caminho.js` leem |
| variantes de imagem (`-400`, `-720`, `-800`, `-960`, `.avif`, `.webp`) e vídeos comprimidos | `midia/originais/` (fase 4) |

Manter os dois `.js` de compatibilidade é o que garante que Projetos e o configurador continuem **idênticos** sem reescrever o JS deles.

---

## 3. Blocos que se repetem

### 3.1 SEO (toda página, toda categoria, todo serviço)
```json
"seo": {
  "title": "Vídeo motion design para Reels e anúncios | Goioerê, PR | Amarus Freire",
  "description": "Vídeos em motion design com roteiro, marca e trilha…",
  "compartilhamento": { "titulo": "", "descricao": "" },
  "imagem": "/servicos/midia/og-motion.jpg",
  "imagemAlt": "",
  "noindex": false
}
```
- **title**: contador no painel; ideal ≤ 60, bloqueia acima de 70. Vai em `<title>`, `og:title`, `twitter:title` e no `name` do JSON-LD da página.
- **description**: ideal 120–155, bloqueia acima de 165. Vai em meta, OG, Twitter e JSON-LD.
- **compartilhamento**: opcional. Vazio = repete title/description. Existe porque hoje home, Projetos, Quem somos e Começar projeto usam frases diferentes no WhatsApp/Facebook e o resultado tem de continuar idêntico.
- **imagem**: 1200 × 630. Vazio = a captura automática da página (a mesma de hoje).
- **imagemAlt**: novo (`og:image:alt`, hoje nenhuma página tem).
- **noindex**: esconde do Google e tira do sitemap.
- Prévia do Google: o Sveltia não tem prévia de busca pronta; na fase 5 entra um **preview customizado** do painel que desenha o resultado (título azul, URL, descrição cortada em 155).

### 3.2 Imagem
```json
"capa": { "arquivo": "/projetos/img/capa-af-arquitetura.webp", "alt": "Página inicial do site…" }
```
`alt` **obrigatório** (10 a 160 caracteres; o painel não deixa publicar sem). Imagem decorativa não tem campo (fica no código). O build gera as variantes que cada lugar precisa (tabela no INVENTARIO §4).

### 3.3 Vídeo
```json
{ "arquivo": "/midia/originais/servicos/motion-reel-01.mp4", "poster": "", "descricao": "Vídeo de 15 s…", "formato": "vertical" }
```
Regras (checadas no GitHub Actions, que falha com mensagem clara): até **30 s**, **sem som** (áudio removido sempre), saída MP4 H.264 + WebM, ~720p no celular / 1080p no máximo, meta ≤ 5 MB, poster = primeiro quadro em WebP quando vazio. O painel limita tipo (`mp4/mov/webm`) e tamanho do envio (50 MB).

### 3.4 Texto com formatação mínima
Só três marcas, convertidas pelo build:
- `**palavra**` → o destaque de cada lugar (`span.hs__destaque`, `.realce`, `<mark>`…). Ex.: `"Monte o seu **projeto.**"`
- `[texto](/caminho/)` → link (respostas do FAQ).
- Quebra de linha onde o layout tem 2 linhas → **lista de linhas** (`["Pode fazer", "o seu pedido."]`), nunca `\n`.

### 3.5 Botão de WhatsApp
```json
{ "rotulo": "Pedir orçamento", "mensagem": "Olá! Vim pelo site e quero um orçamento.", "balao": "Oi! Quero tirar meu projeto do papel." }
```
O número vem sempre de `site.json`. O build codifica a mensagem (`wa.me/<número>?text=…`) e escreve `data-wa`/`data-origem` como hoje (rastreamento fica no template, não no painel).

### 3.6 Valores que vêm de outro lugar (marcadores)
Para não duplicar dado, textos podem citar:
- `{{preco:google-business}}` → "R$ 490" (lido do serviço; some com aviso se o serviço estiver inativo).
- `{{site:fundacao}}`, `{{site:raioKm}}`, `{{site:whatsappVisivel}}`.
- `{{projetos:total}}`, `{{projetos:telas}}`, `{{projetos:anoMaisRecente}}`, `{{regiao:cidades}}`.
- Em modelos de mensagem: `{nome}`, `{cliente}` (preenchidos pelo build ou pelo JS, como hoje).

---

## 4. Arquivos e coleções

### 4.1 `site.json` (singleton) — exemplo: [conteudo-exemplo/site.json](conteudo-exemplo/site.json)
`nome`, `url`, `whatsapp` (só dígitos, validado `^55\d{10,11}$`), `whatsappVisivel`, `mensagemPadrao`, `email`, `cidade`, `uf`, `fundacao`, `raioKm`, `redes[]` (rede, rótulo, url, ativo), `organizacao` (descrição, `sabeSobre[]`) → **um único bloco Organization/ProfessionalService** com `@id` para todas as páginas, `aviso` (ativo, título, texto, botão, versão → a chave do `localStorage` passa a ser `af-aviso-<versão>`), `tecnico` (GA4, verificação — escondido no painel).

### 4.2 `navegacao.json` (singleton) — exemplo: [conteudo-exemplo/navegacao.json](conteudo-exemplo/navegacao.json)
`atalhos[]` (3, ≤ 10 car.), `menu[]` (rótulo ≤ 20, destino), `menuDestaque`, `menuAcoes` (WhatsApp + Começar projeto), `rodape` (frases, links, botão, copyright **sem o ano** — o ano continua por JS). O build resolve por página: âncora local na home, `aria-current`, `id` do rodapé (padronizado como `contato`, o que também conserta o link quebrado), créditos de foto opcionais por página.

### 4.3 Páginas (`paginas/*.json`, singletons)
Cada uma tem `seo` + um objeto por bloco da página, na ordem do inventário. Listas com quantidade presa ao layout são travadas (`min = max`).
- **home.json** — exemplo completo de estrutura em [conteudo-exemplo/paginas/home.json](conteudo-exemplo/paginas/home.json): `hero` (frase com destaque, 3 temas, título, subtítulo, botão), `dores` (3 × título/texto/cartão), `solucoes` (3 frentes × 3 opções, cada opção com filme, quadros e fotos), `depoimentos` (1), `faq` (lista), `ctaFinal` (inclusive as mensagens do "modo grande empresa", hoje só no `js/botoes.js`).
- **comecar-projeto.json** — [exemplo](conteudo-exemplo/paginas/comecar-projeto.json): trilho, 4 passos, `objetivos[]` (id fixo + nome + texto + `sugere[]` = relação com serviços), opções de "já existe" / prazos / investimento (com `opcaoNenhuma` separado, porque "Nada ainda" tem regra própria), mesa, mensagem, envio.
- **servicos.json** (índice): cartaz (script, palavra grande, fundo, atalhos = lista de serviços com rótulo, canto), títulos e ledes das seções, `vitrine[]` (4 destaques: serviço, nome, palavra, link, mídia, cores), `versus`, `projetosNoAr` (referência à coleção de projetos), final. Os textos hoje fixos em `gerar.mjs:1020-1261` vão para cá.
- **projetos.json**: abertura (H1 em 2 metades, lede, promessa, CTAs, foto), "o link", textos do caminho 3D (hoje dentro do `caminho.js`), índice, talão (título 2 linhas, lede, itens = rótulo + serviço relacionado, pé, botão), rótulos da janela do projeto, créditos de foto.
- **quem-somos.json**: slides (3), equipe (`pessoas[]`: id fixo, foto, nome, função, frase, faz) → também alimenta `founder`/`employee` do JSON-LD, manifesto, valores (6 fixos), mural (9 cartões + blocos de palavra), região (`cidades[]` só leitura — presas ao mapa), fechamento.
- **nao-disponivel.json** — [exemplo](conteudo-exemplo/paginas/nao-disponivel.json): título, texto, botões; SEO com `noindex`.
- **404.json**: título, texto, links, botão WhatsApp.

### 4.4 Coleção `categorias` (3 arquivos, sem criar/apagar) — [exemplo](conteudo-exemplo/categorias/software.json)
`id` (só leitura), `ordem`, `nome`, `numero`, `frase`, `cartaz` {script, grande} (**hoje preso em `gerar.mjs:1278`**), `etapas` (4 textos), `etapasDetalhe` (4 × tag + 4 itens), `cta.especial`, `seo`.
Saem os campos mortos `titulo` e `intro` (não aparecem em lugar nenhum hoje — confirmar).

### 4.5 Coleção `servicos` (um arquivo por serviço) — exemplos: [sites](conteudo-exemplo/servicos/sites.json), [motion](conteudo-exemplo/servicos/motion.json) (com vídeos), [automacao-whatsapp](conteudo-exemplo/servicos/automacao-whatsapp.json), [ecommerce](conteudo-exemplo/servicos/ecommerce.json) (mostrado como **inativo** só para ilustrar)

| Campo | Novo? | Observação |
|---|---|---|
| `ativo` | **novo** | ver §5 |
| `id` | — | é a URL. Editável só na criação; depois, só leitura |
| `categoria` | — | relação com `categorias` |
| `ordem` | **novo** | substitui a "posição no arquivo". Ordem final = `peso` (maior primeiro), depois `ordem` → igual a hoje |
| `peso` | — | destaque 0–3 (rótulos claros no painel). **Não** é ativo/inativo |
| `selos` | — | prioridade / novo |
| `nome`, `resumo`, `promessa`, `paraQuem`, `problema`, `inclui[]`, `formatos[]`, `etapas` | — | limites no config |
| `nomeCurto` | **novo** | junta os dois mapas `CURTO` (`gerar.mjs:937` e `comecar.js:23`) — ver dúvida D4, eles hoje divergem ("Sites" × "Site") |
| `rotuloAtalho` | **novo** | o rótulo curto das pílulas do cartaz/índice (hoje o `CURTO` do gerador) |
| `cartaz` {script, grande, canto[4], hora} | **novo** | **H1 da página**; hoje em `TITULO_SERVICO`/`CANTO_SERVICO`/`HORA_SERVICO` e nos `telas-*.mjs` |
| `foto` {arquivo, alt} | muda | hoje `{base, largura, alt}`; o build deriva `-400`/`-720` e AVIF/WebP |
| `demo` {modelo, tipo, variante, lede, videos[]} | muda | `modelo` = chave do mockup no código (só leitura). `lede` sai do `telas-*.mjs`. `videos[]` só para tipo `video` |
| `preco` | + `unidadeCurta` | `periodo` sai (não é usado). Regra "a partir de" fica no template |
| `combinaCom[]` | — | relação com outros serviços (2–3) |
| `perguntas[]` {pergunta, resposta} | renomeia `p`/`r` | nomes legíveis no painel |
| `cta.especial` | **novo** | qual CTA final a página usa (`padrao` ou uma das 15 chaves); hoje `CTA_ESPECIAL` em `gerar.mjs:803` |
| `seo` | + imagem/alt/noindex | |

### 4.6 `servicos-extras.json` (singleton) — [exemplo](conteudo-exemplo/servicos-extras.json)
`pacotes[]` (+ `ativo`, + `capa` opcional no lugar do mapa `CAPA_PACOTE`), `planos[]` (+ `ativo`, + `selo` no lugar da regra por posição), `compromissos[]` (o `todo` sai; ver dúvida D9), `depoimentos[]` (+ `ativo`, começam desligados porque ainda são TODO).

### 4.7 Coleção `projetos` (um arquivo por projeto) — exemplos: [af-arquitetura](conteudo-exemplo/projetos/af-arquitetura.json), [af-marcenaria](conteudo-exemplo/projetos/af-marcenaria.json)
`ativo` (**novo**), `slug` (**novo**, = pasta das imagens), `ordem` (**novo**), `exemplo`, `cliente`, `titulo`, `categoria` (lista fixa, para não criar filtro duplicado por grafia), `ano`, `cidade`, `capa` {arquivo, alt}, `descricao`, `servicos[]`, `link` (obrigatório enquanto `link.js` não tratar a falta), `telas[]` (**3 a 5**, cada uma com imagem, legenda e formato computador/celular). `capaPequena` e `imagemPequena` deixam de ser campos: o build gera `-800`/`-960`.
Nos exemplos, as telas foram cortadas para 5 só para mostrar o limite; **a migração não corta nada** sem você escolher quais ficam (ver dúvida D7).

---

## 5. Serviço inativo — o que o build faz

Quando `ativo: false`:

| Lugar | Comportamento |
|---|---|
| Página do serviço | vira a página **"Este serviço não está mais disponível"** (mesmo endereço, `noindex`, link para `/servicos/` e WhatsApp) |
| Lista da categoria, contadores, cartaz, celular de stories, prévia da frente, vizinhos anterior/próximo | some |
| Atalhos e vitrine do índice | o item some (o build não quebra); aviso no log |
| "Combina com" de outros serviços | o item some; aviso se sobrar menos de 2 |
| Pacotes que incluem o serviço | **o pacote inteiro some** (o preço dele não faria sentido) — ver dúvida D2 |
| Depoimentos ligados ao serviço | somem |
| `dados-servicos.js` (configurador) | o serviço não é escrito → some das fichas, de `?servico=`, da sessão salva e dos pacotes |
| Objetivos do Começar projeto | o serviço sai das sugestões; objetivo que ficar sem sugestão continua (vira "a gente monta junto") — ver dúvida D3 |
| Talão de Projetos | o item some |
| FAQ da home (`{{preco:…}}`) | o build **falha com mensagem** pedindo para tirar o preço do texto (melhor que publicar preço de serviço que não existe) |
| JSON-LD (OfferCatalog, ItemList), sitemap | some |
| Mural de Quem somos | **não** muda sozinho (é texto livre com foto própria) — ver dúvida D5 |
| Dados do serviço | ficam guardados no JSON; reativar = ligar a chave |

Apagar um serviço pelo painel fica **desabilitado** (só inativar), porque o id é URL e é referenciado em muitos lugares.

---

## 6. Ordem

- **Serviços**: `peso` decide o destaque, `ordem` desempata dentro da categoria. Números de 10 em 10 para poder encaixar no meio.
- **Projetos**: `ordem` (menor primeiro) vale para cards, seletor, capítulos do caminho e "próximo projeto". O índice "ano a ano" continua reordenando por ano sozinho.
- **Listas dentro de um arquivo** (FAQ, perguntas, inclui, pacotes, menu): arrastar no painel (o Sveltia tem arrastar/subir/descer, inclusive no celular).

---

## 7. Validações

No painel (impede publicar): limites de caracteres por campo (o `maxlength` do Sveltia mostra contador; o Decap ignora, por isso os campos críticos repetem a regra em `pattern`), `alt` obrigatório, WhatsApp só dígitos com 55, e-mail, URLs com `https://`, listas com tamanho fixo, relações só com ids existentes.

No build (falha o deploy com mensagem em português, o site antigo continua no ar):
1. toda referência a serviço (pacotes, combinaCom, objetivos, talão, atalhos, vitrine, depoimentos, `{{preco:…}}`) aponta para um id que existe;
2. arquivo de mídia existe; vídeo ≤ 30 s;
3. nenhum texto publicado contém `TODO` (ver dúvida D9);
4. a URL do WhatsApp montada não passa de ~2.000 caracteres.

---

## 8. Como o build evolui o `gerar.mjs` (fases 2 e 3)

1. **Carregar** (`ferramentas/build/carregar.mjs`): lê `conteudo/`, aplica padrões, resolve relações e marcadores, filtra inativos e devolve **o mesmo objeto `D` que o `gerar.mjs` usa hoje** (mais os campos novos). Assim o `gerar.mjs` muda pouco na fase 2.
2. **Gerar Serviços**: `gerar.mjs` passa a ler os campos novos no lugar dos mapas fixos (`TITULO_SERVICO`, `CANTO_SERVICO`, `CARTAZ_CATEGORIA`, `CTA_ESPECIAL`, `CURTO`, vitrine, voos…) e troca todo `svc(id).x` por uma busca que ignora inativos.
3. **Compatibilidade**: escreve `servicos/dados-servicos.js` e `projetos/lista-de-projetos.js` a partir dos JSON.
4. **Fase 3**: as 4 páginas escritas à mão viram funções de template no mesmo estilo do `gerar.mjs` (strings JavaScript, sem framework novo), com `navegacao.json` como parcial único de menu e rodapé.
5. **Limpeza**: apaga pastas de serviço que não existem mais nos dados (hoje elas ficam no ar para sempre) — ver dúvida D10.
6. **Comparação**: script que tira prints desktop e celular de cada página antes e depois e aponta diferença de pixels (aproveitando o `ferramentas/og/capturar.mjs`).

Rascunho das coleções para o painel: [config.rascunho.yml](config.rascunho.yml). Dúvidas e riscos: [DUVIDAS-E-RISCOS.md](DUVIDAS-E-RISCOS.md).
