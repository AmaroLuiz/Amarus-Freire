# Inventário: /comecar-projeto/ e arquivos do site

Repositório: `C:\Users\roger\OneDrive\Documentos\amarusFreire\Amarus-Freire`, branch `correcoes-lancamento`. Só leitura. As linhas citadas são do estado atual do disco.

Legenda: **HTML** = texto fixo em `comecar-projeto/index.html`; **JS** = texto gerado por `comecar-projeto/comecar.js`; **DADOS** = vem de `servicos/dados-servicos.js` (compartilhado com /servicos/ e outras páginas). "Limite" é o que o CSS aguenta sem quebrar o layout, com a justificativa (arquivo `comecar.css` quando não indicado).

---

## Começar projeto — textos

### 1. Topo, navegação e estrutura

| Campo | Texto atual | Origem | Tipo | Limite | Editável | Obs. |
|---|---|---|---|---|---|---|
| Link de acessibilidade | Pular para as perguntas | index.html:53 | link | ≤ 30 car. (pílula absoluta, `.pular` l.73) | Sim | Só aparece no foco do teclado |
| aria-label do logo | Amarus Freire, voltar ao início | index.html:56 | aria | — | Sim | Leitor de tela |
| alt do nome | Amarus Freire | index.html:58 | alt | — | Não (marca) | |
| aria-label do trilho | Etapas | index.html:61 | aria | — | Sim | |
| Trilho, etapa 1 | Objetivo | index.html:62 | botão | ≤ 10 car. (4 pílulas de 40 px no centro do grid `1fr auto 1fr`, l.82/95; abaixo de 1180 px o texto some e só fica o número, l.418) | Sim | O número `1` no `<span>` é estrutura |
| Trilho, etapa 2 | Serviços | index.html:63 | botão | ≤ 10 car. | Sim | |
| Trilho, etapa 3 | Hoje | index.html:64 | botão | ≤ 10 car. | Sim | |
| Trilho, etapa 4 | Empresa | index.html:65 | botão | ≤ 10 car. | Sim | A quantidade de etapas é mecânica (`data-ir`, `data-passo`) — Não editável |
| Sair | Voltar ao site | index.html:68 | link | ≤ 18 car. (`justify-self:end`; some abaixo de 560 px, l.481) | Sim | |
| Botão voltar | Voltar | index.html:158 | botão | ≤ 12 car. (abaixo de 560 px vira só seta, `font-size:0`, l.485) | Sim | Botão "Traço que acende" (`bt-traco`) |
| Botão seguir | Continuar | index.html:162 | botão | ≤ 22 car. (abaixo de 560 px `white-space:nowrap`, l.487; precisa caber ao lado do voltar em 375 px) | Sim | **JS troca**: comecar.js:376 põe "Levar para o WhatsApp" no último passo e "Continuar" nos outros (texto duplicado no JS) |
| Texto sem JS | Para montar o projeto, ative o JavaScript. Ou fale direto com a gente: | index.html:231 | parágrafo | ≤ 120 car. (caixa fixa no rodapé, l.413) | Sim | `<noscript>` |
| Link sem JS | Abrir o WhatsApp | index.html:232 | link | ≤ 25 car. | Sim | href com número e mensagem fixos (ver modelo) |

### 2. Passo 1 — Objetivo

| Campo | Texto atual | Origem | Tipo | Limite | Editável | Obs. |
|---|---|---|---|---|---|---|
| Título (h1) | Monte o seu **projeto.** | index.html:78 | h1 | ≤ 40 car. no total (clamp 42–64 px, `line-height:1`, coluna ≤ 680 px, l.113/134 → ~18 car./linha; 2–3 linhas) | Sim | Dois campos: texto + palavra em `.realce` (azul). É o único h1 |
| Texto | Primeiro, o que você quer resolver? Cada escolha vira uma peça do seu projeto, já com o valor a partir de. | index.html:79 | parágrafo | ≤ 130 car. (`max-width:44ch`, 19 px, l.137 → 3 linhas) | Sim | 106 car. |
| aria-label do grupo | O que você quer resolver | index.html:81 | aria | — | Sim | |
| Objetivos (7 cartões) | ver tabela 7 | comecar.js:37-45 | botões gerados | ver tabela 7 | Sim (texto) / Não (`id`, `sug`) | **JS** |
| Tags de frente no cartão | Software / Marketing / Automação | comecar.js:117-121 (lê `categorias[].nome`) | pílula | ≤ 14 car. | Sim, no DADOS | **DADOS** (dados-servicos.js:65/91/115) |
| Sugestão (texto) | Para isso, costuma entrar: **Site, Google Business, Identidade visual**. | comecar.js:293 | parágrafo | frase fixa ≤ 35 car. (`max-width:40ch`, l.172) | Sim (frase) | **JS**; a lista vem de `CURTO` |
| Botão da sugestão | Colocar na mesa | index.html:85 e comecar.js:296 | botão | ≤ 20 car. (48 px, `flex:none`, l.175) | Sim | **Duplicado** (HTML e JS) |
| Botão da sugestão (feito) | Já está na mesa | comecar.js:296 | botão | ≤ 20 car. | Sim | **JS** |

### 3. Passo 2 — Serviços

| Campo | Texto atual | Origem | Tipo | Limite | Editável | Obs. |
|---|---|---|---|---|---|---|
| Título | O que entra no **projeto?** | index.html:91 | h2 | ≤ 40 car. | Sim | texto + `.realce` |
| Texto | Toque para colocar ou tirar. Pode escolher de mais de uma frente: elas trabalham juntas. | index.html:92 | parágrafo | ≤ 130 car. | Sim | 88 car. |
| Nome da frente | Software / Marketing / Automação | comecar.js:134 (`c.nome`) | legend | ≤ 20 car. (22 px, l.186) | Sim, no DADOS | **DADOS**; usado em todo o site |
| Frase da frente | Sites e sistemas com cara de empresa grande. (e as outras 2) | comecar.js:134 (`c.frase`) | parágrafo | ≤ 70 car. (15 px, recuo 26 px, l.188) | Sim, no DADOS | **DADOS** dados-servicos.js:67/93/117; também usada em /servicos/ |
| Ficha do serviço | Nome curto + preço (ex.: "Site R$ 2.400") | comecar.js:135-139 | chip | nome ≤ 24 car. (pílula `min-height:48px`, quebra em várias linhas sem estourar, l.195) | Sim (nome curto) / Não (preço calculado) | **JS**; nome de `CURTO` (comecar.js:23-31) ou `s.nome` como reserva; preço de `s.preco` |
| Selo | sugerido | comecar.js:136 | selo | ≤ 10 car. (12 px, l.207) | Sim | **JS** |
| Dica (title) | `s.resumo` (ex.: "Site rápido, bonito e achado no Google. Com manutenção mensal.") | comecar.js:138 | tooltip | ≤ 80 car. | Sim, no DADOS | **DADOS** |

### 4. Passo 3 — Hoje

| Campo | Texto atual | Origem | Tipo | Limite | Editável | Obs. |
|---|---|---|---|---|---|---|
| Título | O que a empresa já tem **hoje?** | index.html:98 | h2 | ≤ 40 car. | Sim | |
| Texto | Assim a gente sabe se começa do zero ou aproveita o que existe. | index.html:99 | parágrafo | ≤ 130 car. | Sim | |
| Legenda | Já existe | index.html:102 | legend | ≤ 45 car. (22 px, l.215) | Sim | |
| Opções "Já existe" (9) | Instagram, Facebook, Site, Google Business, Logo e identidade, Anúncios rodando, Planilhas, Algum sistema, Nada ainda | comecar.js:46 | chips | ≤ 25 car. cada (pílula que quebra) | Sim, **exceto "Nada ainda"** | **JS**; "Nada ainda" está fixo na regra de exclusão em comecar.js:419-420 — mudar o rótulo quebra a lógica. O texto vai literal para a mensagem |
| Rótulo | O que mais trava hoje? *opcional* | index.html:107 | label | ≤ 40 car. (16 px) | Sim | "opcional" é um `<em>` separado |
| Placeholder | Ex.: os pedidos chegam pelo WhatsApp e se perdem no meio do dia. | index.html:108 | placeholder | ≤ 90 car. (textarea 3 linhas) | Sim | `maxlength=400` (mecânica) |
| Rótulo | Referências que você gosta *opcional* | index.html:112 | label | ≤ 40 car. | Sim | |
| Placeholder | Um site, perfil ou marca que você admira | index.html:113 | placeholder | ≤ 45 car. (input de 1 linha, coluna inteira) | Sim | `maxlength=200` |

### 5. Passo 4 — Empresa

| Campo | Texto atual | Origem | Tipo | Limite | Editável | Obs. |
|---|---|---|---|---|---|---|
| Título | Sobre você e a **empresa.** | index.html:119 | h2 | ≤ 40 car. | Sim | |
| Texto | Nada é enviado agora. Tudo vai na mensagem que você mesmo manda no WhatsApp. | index.html:120 | parágrafo | ≤ 130 car. | Sim | Promessa de privacidade (ver PRODUCT.md) |
| Rótulo | Seu nome | index.html:124 | label | ≤ 25 car. (grid 2 colunas, l.217) | Sim | Campo obrigatório (mecânica) |
| Erro | Diga seu nome para a gente te chamar certo. | index.html:126 | erro | ≤ 60 car. (15 px, coluna de ~280 px → 2 linhas) | Sim | Única validação da página (comecar.js:483-491) |
| Rótulo | Empresa | index.html:129 | label | ≤ 25 car. | Sim | Pode vir preenchido por `?empresa=` |
| Rótulo | Ramo | index.html:133 | label | ≤ 25 car. | Sim | |
| Placeholder | Ex.: clínica, loja de roupas, oficina | index.html:134 | placeholder | ≤ 32 car. (input de meia coluna) | Sim | |
| Rótulo | Cidade | index.html:137 | label | ≤ 25 car. | Sim | |
| Placeholder | Goioerê | index.html:138 | placeholder | ≤ 32 car. | Sim | Cidade fixa como exemplo |
| Legenda | Para quando? | index.html:143 | legend | ≤ 45 car. | Sim | |
| Opções de prazo (4) | Pra ontem, Em até 1 mês, Em 1 a 3 meses, Sem pressa | comecar.js:47 | chips (rádio) | ≤ 25 car. | Sim | **JS**; o texto vai literal para a mensagem e para a ficha |
| Legenda | Quanto pensa investir para começar? | index.html:148 | legend | ≤ 45 car. | Sim | |
| Opções de investimento (4) | Até R$ 3 mil, R$ 3 a 10 mil, Acima de R$ 10 mil, Quero entender primeiro | comecar.js:48 | chips (rádio) | ≤ 25 car. | Sim | **JS**; vão literais para a mensagem |

### 6. A mesa (painel do projeto)

| Campo | Texto atual | Origem | Tipo | Limite | Editável | Obs. |
|---|---|---|---|---|---|---|
| aria-label | Seu projeto | index.html:169 | aria | — | Sim | |
| Resumo da gaveta (celular) | Seu projeto está vazio | index.html:172 e comecar.js:345 | texto | ≤ 30 car. (alça de 72 px, `min-width:0`, l.443/456) | Sim | **Duplicado**; o JS escreve "N peças · **a partir de R$ X**" (comecar.js:343-344) |
| Rótulo da mesa | Seu projeto | index.html:177 e comecar.js:312 | rótulo | ≤ 20 car. (20 px) | Sim | **Duplicado**; JS acrescenta `<small>` "N peça(s)" / "ainda vazio" |
| Contador | peça / peças / ainda vazio | comecar.js:312, 344, 582 | texto | ≤ 12 car. | Sim | **JS**; plural repetido em 3 lugares |
| Placeholder da pilha | A primeira peça entra aqui. | index.html:181 | texto | ≤ 35 car. (caixa tracejada da altura de uma peça, 88% da largura, l.288/293) | Sim | Os dois `<i>` vazios antes são desenho (Não) |
| Peça: nome | Nome curto (`CURTO`) | comecar.js:180 | texto | **≤ 24 car.** (no computador a peça tem altura fixa `--h` 56–88 px, l.298/225, e o preço é `flex:none`; cabem 2 linhas de 19–26 px; 3 linhas transbordam) | Sim (nome curto) | **JS**; maior atual: "Notificações automáticas" (24) |
| Peça: preço linha 1 | "R$ 590/mês" ou "a partir de R$ 2.400" | comecar.js:165/168 | preço | — | Não (calculado) | "a partir de" fixo no JS |
| Peça: preço linha 2 | "+ R$ 2.900 de entrada" / "+ R$ 149/mês" + " · " + unidade | comecar.js:166/169/171 | preço | unidade ≤ 20 car. (coluna de preço `flex:none`, l.307; empurra o nome) | Sim (unidade) | **JS**; some no modo fino (`.is-fina`, l.284) |
| Unidades curtas | gestão, sem a verba / por vídeo / por vídeo / por produto / 6 peças | comecar.js:32-35 | texto | ≤ 20 car. | Sim | **Duplica** `preco.unidade` do DADOS com outra redação (ex.: DADOS diz "de gestão, sem a verba dos anúncios") |
| aria do botão tirar | Tirar {nome} do projeto | comecar.js:182 | aria | — | Sim | **JS** |
| Aviso de pacote | Essas peças formam o **pacote {nome}**: R$ X + R$ Y/mês, R$ Z a menos na entrada. | comecar.js:322-323 | parágrafo | frase fixa ≤ 60 car. (15 px, largura da mesa) | Sim (frase) / Não (valores) | **JS**; nome e preço do pacote vêm do DADOS (`pacotes`) |
| Rótulo do total | A partir de | index.html:190 | rótulo | ≤ 20 car. | Sim | |
| Total vazio | R$ — | index.html:191 e comecar.js:105 | valor | — | Não | **Duplicado** |
| Total | "R$ 4.490" + "+ R$ 149/mês" | comecar.js:302-306 | valor | — | Não (calculado) | 44–68 px, l.344 |
| Botão principal | Levar para o WhatsApp | index.html:197 e comecar.js:354 | botão | **≤ 22 car.** (no computador `.base__linha` não quebra e o botão é `flex:none`, l.337/340; 62 px de altura, 19 px) | Sim | **Duplicado**; o JS troca por "Escolha a primeira peça" (23 car.) quando vazio. `data-wa`, `data-origem="comecar-projeto"` |
| Balão do botão | Oi! Montei meu projeto aqui no site. | index.html:195 | balão hover | ≤ 60 car. (`max-width:min(300px,80vw)`, css/botoes.css:37) | Sim | **Duplicado** em index.html:221; só aparece no hover (`bt-whats`) |
| Ficha (rótulos) | Objetivo / Empresa / Prazo / Investimento | comecar.js:329-332 | pílulas | ≤ 14 car. | Sim | **JS** |
| Nota | Valor de referência. A proposta fechada sai na conversa, por etapa. | index.html:201 | nota | ≤ 100 car. (14 px) | Sim | Compromisso "a partir de" do PRODUCT.md |

### 7. Objetivos (comecar.js:37-45) — **JS**

| id (Não editável) | nome (strong) | texto (small) | sug (ids de serviço) |
|---|---|---|---|
| encontrado | Ser encontrado e levado a sério | Site, Google e uma marca que passa confiança | sites, google-business, identidade-visual (= pacote Presença) |
| vender | Fazer o anúncio virar venda | Anúncios mirados e uma página que converte | trafego-pago, criativos, landing-pages |
| marca | Redes com padrão e constância | Conteúdo, vídeo e perfil cuidados todo mês | gestao-redes, criacao-conteudo, motion |
| organizar | Sair da planilha e do caderno | Um sistema do jeito da sua rotina | sistemas, dashboards, processos-internos |
| automatizar | Parar de repetir tarefa | WhatsApp, leads e avisos no automático | automacao-whatsapp, automacao-leads, fluxos-n8n |
| impacto | Lançar com impacto 3D | Site, produto e vídeo em 3D | sites-3d, produtos-3d, motion-3d (= pacote Impacto 3D) |
| ajuda | Ainda não sei, quero ajuda | A gente monta junto com você na conversa | (vazio) |

Limites: `nome` ≤ 40 car. (20 px, `padding-right:30px` para o círculo de rádio, 2 colunas de ~286 px no computador → ~21 car./linha; 2 linhas), `texto` ≤ 60 car. (15 px; ~28 car./linha), l.140-148. O cartão tem `min-height:128px` mas cresce. O `nome` vai literal para a mensagem ("*Objetivo:*") e para a ficha da mesa.

### 8. Nomes curtos (`CURTO`, comecar.js:23-31) — **JS**, todos editáveis (≤ 24 car.)

sistemas → Sistema por assinatura · sites → Site · sites-3d → Site 3D · produtos-3d → Produto em 3D · landing-pages → Landing page · dashboards → Dashboard · plataformas → Plataforma web · ecommerce → Loja virtual · motion → Vídeo motion · motion-3d → Vídeo motion 3D · gestao-redes → Gestão de redes · criacao-conteudo → Criação de conteúdo · identidade-visual → Identidade visual · estrategia-digital → Estratégia digital · trafego-pago → Tráfego pago · google-business → Google Business · criativos → Criativos · automacao-whatsapp → WhatsApp automático · automacao-leads → Automação de leads · integracoes → Integração de sistemas · fluxos-n8n → Fluxos com n8n · processos-internos → Processos internos · notificacoes → Notificações automáticas · integracao-apis → Integração com APIs

Aparecem em: fichas do passo 2, peças da mesa, texto da sugestão (comecar.js:293, que usa `CURTO[id]` **sem** reserva: um id sem nome curto sai como "undefined"), aria "Tirar…" e mensagem do WhatsApp.

### 9. Envio e painel final

| Campo | Texto atual | Origem | Tipo | Limite | Editável | Obs. |
|---|---|---|---|---|---|---|
| Texto da animação | Abrindo o WhatsApp com o seu projeto… | index.html:213 | texto | ≤ 40 car. (22 px centrado, l.394) | Sim | Camada de animação |
| Balão da animação | Olá! Montei meu projeto no site da Amarus Freire. N peças, a partir de R$ X. | comecar.js:582 | balão | frase fixa ≤ 60 car. (balão de **300 px fixos**, l.382; a altura é medida, mas texto longo atrasa a leitura da animação de 1,5 s) | Sim (frase) | **JS**; primeira frase **duplicada** com a mensagem (comecar.js:234) |
| Hora do balão | agora | comecar.js:583 | texto | ≤ 8 car. (11 px) | Sim | **JS**; imitação do WhatsApp |
| Título do painel | Sua mensagem está pronta no WhatsApp. | index.html:218 | h2 | ≤ 50 car. (34 px, caixa de 520 px, l.404/408) | Sim | O JS guarda o texto original (comecar.js:524-527) |
| Título alternativo | Falta só abrir o WhatsApp. | comecar.js:529 | h2 | ≤ 50 car. | Sim | **JS**; quando o navegador barra a janela |
| Texto do painel | Falta um toque: no WhatsApp, é só apertar enviar. Se ele não abriu sozinho, use o botão abaixo. | index.html:219 | parágrafo | ≤ 140 car. | Sim | 95 car. |
| Texto alternativo | O navegador segurou a janela nova. Use o botão abaixo: a sua mensagem já vai pronta. | comecar.js:531 | parágrafo | ≤ 140 car. | Sim | **JS** |
| Botão reserva | Abrir o WhatsApp | index.html:223 | botão | ≤ 24 car. | Sim | `data-wa`, `data-origem="comecar-projeto-reserva"` |
| Link editar | Mexer no projeto | index.html:225 | botão | ≤ 25 car. | Sim | |

### 10. Mensagem do WhatsApp (comecar.js:233-263) — **JS**

Linhas fixas editáveis (o que está entre chaves é preenchido pelo JS):

| Linha | Texto | Linha do arquivo |
|---|---|---|
| Abertura | Olá! Montei meu projeto no site da Amarus Freire. | 234 |
| Objetivo | \*Objetivo:\* {objetivo.nome} | 236 |
| Cabeçalho da lista | \*O que eu quero:\* | 238 |
| Item | • {nome curto} ({R$ X/mês + R$ Y de entrada} ou {a partir de R$ X + R$ Y/mês}) | 241-243 |
| Pacote | Forma o pacote {pacote.nome}: {R$ X + R$ Y/mês} | 245 |
| Total | \*Estimativa do site:\* a partir de {total} | 246 |
| Já tem | \*Hoje a empresa tem:\* {lista} | 249 |
| Trava | \*O que mais trava:\* {texto} | 250 |
| Referências | \*Referências:\* {texto} | 251 |
| Empresa | \*Empresa:\* {empresa} ({ramo}), {cidade} | 256 |
| Prazo | \*Prazo:\* {prazo} | 257 |
| Investimento | \*Investimento para começar:\* {faixa} | 258 |
| Fecho com nome | Meu nome é {nome}. | 262 |
| Fecho sem nome | Pode me ajudar a montar? | 262 (inalcançável na prática: o envio exige nome, l.483) |

Sem limite visual (vai na URL do `wa.me`), mas a URL inteira deve ficar abaixo de ~2.000 car. codificados; com 24 serviços marcados e os campos livres no máximo (400 + 200) ela passa disso. Os asteriscos são negrito do WhatsApp (estrutura).

---

## Começar projeto — modelo interno do configurador

### De onde vêm os dados
- `index.html:236` carrega `/servicos/dados-servicos.js` (que define `window.SERVICOS`) antes de `comecar.js` (l.237). Sem `window.SERVICOS` o configurador não monta nada (comecar.js:11-12).
- **Do DADOS** (`servicos/dados-servicos.js`), o configurador lê:
  - `whatsapp` (l.56: `'5544920011084'`) → link do envio (comecar.js:266).
  - `categorias[]` (l.62-139): `id` (também classe CSS `frente--{id}` / `chip--{id}` / `peca--{id}`), `nome`, `frase`. A ordem do array é a ordem das frentes no passo 2.
  - `servicos[]` (l.142-1063): `id`, `categoria`, `nome` (só como reserva de `CURTO`), `resumo` (tooltip), `peso` (ordenação das fichas, comecar.js:132), `preco` (`inicial`, `recorrente`, `implantacao`, `mensalidade.valor`). **Não** lê `preco.unidade`, `preco.periodo`, `mensalidade.rotulo`, `selos`, `combinaCom`, `formatos`, `perguntas`, `seo`.
  - `pacotes[]` (l.1067-1100): `nome`, `servicos` (ids), `preco.inicial`, `preco.mensal`. Não lê `id`, `frase`, `mensagem`.
  - Não lê `planos`, `compromissos`, `depoimentos`, `site`.
- **Fixo no comecar.js** (não está no DADOS):
  - `CURTO` (l.23-31): nome curto por id de serviço (24 entradas).
  - `UNIDADE` (l.32-35): unidade curta para 5 ids (trafego-pago, motion, motion-3d, produtos-3d, criativos) — duplica `preco.unidade` com outro texto.
  - `OBJETIVOS` (l.37-45): `{ id, nome, texto, sug: [ids de serviço] }`.
  - `HOJE` (l.46), `PRAZOS` (l.47), `INVEST` (l.48): listas de strings; o próprio texto é o valor salvo e enviado.
  - `W`/`X` (l.50-51): larguras e recuos das peças (desenho, Não editável).
  - Chave do sessionStorage `af-comecar-projeto` (l.17).
- **Fixo no HTML**: títulos, textos dos passos, rótulos dos campos e o link `wa.me` de reserva (index.html:194, 220, 232) com o número e a mensagem "Olá! Quero começar um projeto com a Amarus Freire." codificados na URL. O JS sobrescreve o `href` de 194 e 220 em `atualizar()` (comecar.js:348-350); o de 232 (noscript) fica.

### Estado (`E`, comecar.js:59)
`{ passo, objetivo, itens: [ids], hoje: [strings], prazo, investimento, campos: { trava, referencias, nome, empresa, ramo, cidade } }`, salvo em `sessionStorage['af-comecar-projeto']` a cada mudança. Na volta, `itens` é filtrado pelos ids que ainda existem (l.64); `objetivo`, `hoje`, `prazo` e `investimento` **não** são validados (ver Riscos).

### Parâmetros de URL (comecar.js:68-76)
- `?servico=id1,id2` → acrescenta as peças (ids desconhecidos são ignorados, l.71).
- `?empresa=` → preenche Empresa (até 80 car.) se estiver vazio.
- `?origem=` (regex `^[a-z0-9-]{1,40}$`) → valor do parâmetro `origem` do evento `click_whatsapp` no envio (l.494). Padrão `comecar-projeto`. O botão reserva sempre mede `comecar-projeto-reserva` (l.441). Os atributos `data-origem` do HTML **não** são lidos pelo comecar.js (o `[data-wa]` só serve ao cursor, js/cursor-notebook.js:62).

### Preço e pacotes (comecar.js:81-108)
- Por serviço: se `recorrente`, mensal = `inicial` e entrada = `implantacao`; senão entrada = `inicial` e mensal = `mensalidade.valor`.
- Pacotes: ordena do maior para o menor número de serviços e "consome" os ids do pacote quando todos estão na mesa; o preço do pacote substitui a soma das partes. A economia mostrada é só da entrada (l.321).
- Formatação: `R$ ` + `toLocaleString('pt-BR')`; total vazio "R$ —".

### Comparação de ids: `CURTO`/`OBJETIVOS`/`UNIDADE` × `dados-servicos.js`
- DADOS tem 24 serviços: sistemas, sites, sites-3d, produtos-3d, landing-pages, dashboards, plataformas, ecommerce (software); motion, motion-3d, gestao-redes, criacao-conteudo, identidade-visual, estrategia-digital, trafego-pago, google-business, criativos (marketing); automacao-whatsapp, automacao-leads, integracoes, fluxos-n8n, processos-internos, notificacoes, integracao-apis (automação).
- `CURTO` tem as mesmas 24 chaves. **Nenhum id sobrando ou faltando.**
- Todos os ids de `OBJETIVOS[].sug` (18 no total) e de `UNIDADE` (5) existem no DADOS.
- Ids de `pacotes[].servicos` existem todos.
- `projetos/index.html:373-378` (talão) usa sites, ecommerce, sistemas, gestao-redes, trafego-pago, automacao-whatsapp + um item sem valor (l.379, "Ainda não sei, quero ajuda") — todos existem.
- `ecommerce` tem `peso: 0` ("fora do índice e dos pacotes", dados-servicos.js:22-24), mas o configurador mostra **todos** os serviços, sem filtrar por `peso` — ele só aparece por último na frente Software.

---

## Começar projeto — impacto de desativar um serviço

Hoje **não existe campo `ativo`** no DADOS. "Desativar" hoje só é possível apagando o objeto do array `servicos`. O que acontece com o configurador em cada caso:

| Onde o id aparece | Se o serviço for APAGADO do DADOS | Se ganhar um `ativo: false` (sem mudar o JS) |
|---|---|---|
| Fichas do passo 2 (comecar.js:128-139) | Some sozinho | **Continua aparecendo** (o JS não filtra) |
| `CURTO` / `UNIDADE` (comecar.js:23-35) | Entrada fica órfã, sem efeito | Sem efeito |
| `OBJETIVOS[].sug` (comecar.js:38-43) | **Quebra a página inteira**: comecar.js:117 faz `porId[id].categoria` em `undefined` ao montar os objetivos, o script para e nada é montado. Também o botão "Colocar na mesa" (l.401-402) colocaria o id na mesa e `novaPeca` (l.176-178) quebraria | Continua sugerindo e colocando na mesa |
| Pacotes (`D.pacotes`, comecar.js:90-97) | O pacote nunca se forma (precisa de todos os ids); sem erro. Mas em /servicos/ o gerar.mjs continua listando o pacote (fora deste escopo) | Pacote continua se formando |
| `?servico=` na URL (comecar.js:70-72) | Ignorado, sem erro | Peça entra na mesa |
| sessionStorage de quem já visitou (comecar.js:64) | Filtrado, sem erro | Peça continua |
| Talão de /projetos/ (projetos/index.html:373-378 + projetos/pedido.js:23-36) | Checkbox continua lá e manda `?servico=id` que é ignorado em silêncio (o visitante marcou e a peça não aparece) | Peça entra na mesa |
| Mensagem (comecar.js:239-244) | — | Serviço desativado iria na mensagem com preço |

O que teria de mudar para um flag `ativo` funcionar (lista para o build/CMS):
1. Filtrar `D.servicos` por `ativo !== false` antes de montar `porId` (comecar.js:53-54); isso resolve fichas, URL, sessionStorage e pacotes.
2. Filtrar `o.sug` pelos ids existentes em `porId` (comecar.js:117, 293, 401) — ou gerar `OBJETIVOS` no build já filtrado. Sem isso, apagar qualquer um dos 18 ids sugeridos derruba o configurador.
3. Esconder objetivos cujo `sug` ficou vazio (exceto "ajuda") ou aceitar sugestão parcial.
4. Pacotes com algum serviço inativo: remover do DADOS ou filtrar no build (afeta /servicos/ também).
5. Talão de /projetos/ (lista fixa no HTML): tirar o checkbox do serviço inativo.
6. Mover `CURTO` e `UNIDADE` para o DADOS (ex.: `nomeCurto`, `unidadeCurta`) para o CMS editar num lugar só.

### Links de outras páginas para /comecar-projeto/ (fora de `teste-*`, `entradas/`, `servicos/_capturas/`, `hero-mesa/`)
- Com **`?servico=`**: só `projetos/pedido.js:36` (monta `?servico=a,b&empresa=…&origem=projetos-cta` a partir do talão; HTML inicial em projetos/index.html:393 só com `?origem=projetos-cta`).
- Só com `?origem=` (nenhum pré-seleciona serviço):
  - `origem=menu`: botão "Começar projeto" do menu — index.html:225, projetos/index.html:158, quem-somos/index.html:237, 404.html:221 e todas as 28 páginas de /servicos/ (gerado por servicos/gerar.mjs:401).
  - `origem=rodape`: rodapé — index.html:1051, projetos/index.html:477, quem-somos/index.html:998, 404.html:302, /servicos/ (gerar.mjs:455).
  - `origem=404`: 404.html:249 (gerar.mjs:1652).
  - `origem=caminho`: projetos/caminho.js:267.
  - `origem=projetos-cta`: projetos/index.html:393 e projetos/pedido.js:35.
- As páginas de serviço **não** mandam `?servico={id}` para o configurador (o CTA delas vai direto para o WhatsApp). Oportunidade, não risco.

---

## Começar projeto — SEO

| Campo | Valor atual | Linha | Tamanho | Obs. |
|---|---|---|---|---|
| `<html lang>` | pt-BR | index.html:2 | | |
| `<title>` | Começar projeto \| Monte o seu projeto \| Amarus Freire | 8 | 53 car. | Repete "projeto" |
| meta description | Monte o projeto da sua empresa em um minuto: escolha sites, sistemas, marketing ou automação, veja o… | 9-10 | **168 car.** | Acima de ~155–160: o Google corta |
| robots | index, follow | 11 | | |
| canonical | https://amarusfreire.com.br/comecar-projeto/ | 12 | | |
| favicon | /favicon.svg | 13 | | |
| og:type / site_name / locale | website / Amarus Freire / pt_BR | 15-17 | | |
| og:title | Monte o seu projeto \| Amarus Freire | 18 | 35 car. | Diferente do title |
| og:description | Escolha o que a sua empresa precisa, veja o valor a partir de e leve tudo pronto para o WhatsApp. | 19 | 97 car. | |
| og:url | https://amarusfreire.com.br/comecar-projeto/ | 20 | | |
| og:image | https://amarusfreire.com.br/imagens/og-comecar.jpg (1200×630) | 21-23 | 121 KB | Print feito por ferramentas/og/capturar.mjs |
| twitter:card | summary_large_image | 24 | | **Sem** `twitter:title`/`twitter:description` (as páginas do gerar.mjs têm, gerar.mjs:320-321); o X cai no og:* |
| twitter:image | mesma og-comecar.jpg | 25 | | |
| og:image:alt | — | — | | Ausente (em todo o site) |
| JSON-LD | **nenhum** | — | | As páginas de /servicos/ e a 404 têm `ORG_LD`; esta não |
| theme-color | #03060B | 7 | | |
| Google Analytics | G-6SG0ZPD6FY | 28-38 | | Mesmo id em todo o site |
| Sitemap | sim, prioridade 0.7 | sitemap.xml:24 / gerar.mjs:1678 | | |

---

## Arquivos do site (sitemap, robots, 404, OG, servidor local)

### `sitemap.xml` (163 linhas, 32 URLs) — **gerado**
- Escrito no fim de `servicos/gerar.mjs` (l.1669-1695) toda vez que se roda `node servicos/gerar.mjs`. Não editar à mão.
- Fontes: lista fixa `FORA` (gerar.mjs:1673-1679): `/` 1.0, `/servicos/` 0.9, `/projetos/` 0.8, `/quem-somos/` 0.8, `/comecar-projeto/` 0.7 — "página nova no site, acrescente aqui". Depois, para cada `D.categorias` a página da categoria (0.7) e cada serviço via `daCategoria()` (0.6), ordenados por `peso` desc. e ordem do array (gerar.mjs:87-90). `daCategoria` **não** filtra `peso: 0` → `ecommerce` está no sitemap.
- Base: `SITE = D.site` (gerar.mjs:31) = `https://amarusfreire.com.br` (dados-servicos.js:57).
- Campos: `<loc>`, `<changefreq>monthly`, `<priority>`. **Sem `<lastmod>`**.
- Se um serviço sair do DADOS, sai do sitemap no próximo build; a pasta antiga `servicos/{cat}/{id}/index.html` **não** é apagada pelo gerar.mjs (só escreve, gerar.mjs:1610-1614) e continua publicada.

### `robots.txt` (9 linhas) — **escrito à mão** (nenhum script o gera)
`Allow: /`; `Disallow:` `/teste-`, `/entradas/`, `/hero-mesa/`, `/ferramentas/`, `/projetos/teste-caminho/`; `Sitemap: https://amarusfreire.com.br/sitemap.xml`. Não bloqueia `/servicos/_capturas/` nem `/admin-plano/` (pasta presente no disco, não rastreada pelo git).

### `404.html` (319 linhas) — **gerado** por `pagina404()` (gerar.mjs:1630-1667)
- Mesmo cabeçalho/rodapé/estilos das páginas de serviço. Textos: "Erro 404" (l.1642), h1 "Essa página não existe por aqui." (1643), lede "O link pode estar errado ou a página mudou de endereço. Daqui você chega no que procura:" (1644), links Início/Serviços/Projetos/Quem somos (1646-1649), botão "Começar projeto" `?origem=404` (1652), botão WhatsApp "Falar no WhatsApp" com a mensagem "Olá! Cheguei numa página que não existe no site da Amarus Freire e quero conversar." (1653).
- Head: title "Página não encontrada | Amarus Freire", description "Essa página não existe. Veja os serviços, os projetos ou fale com a Amarus Freire no WhatsApp." (1658); `robots` trocado para `noindex, follow` (1662); canonical removido (1663); JSON-LD só `ORG_LD`.
- og:image: como o canonical passado é `/404.html`, o `head()` (gerar.mjs:269-272) não acha `og-404.html.jpg` e cai em `servicos/midia/og-servicos.jpg`.
- Não está no sitemap (correto). Quem serve a 404 é o host (não há `_redirects`/`netlify.toml`/`vercel.json`/`CNAME` no repo).

### Imagens Open Graph — `ferramentas/og/capturar.mjs`
- **Como funciona**: sobe um servidor HTTP temporário (porta livre, l.86-98) na raiz do repo; abre Chrome ou Edge headless (caminhos fixos, l.29-35) com perfil novo e janela 1440×756; para cada página abre uma aba nova (sessionStorage limpo → a tela de carregamento roda inteira), espera o `load` + 9 s (`ESPERA`, l.39) ou o ajuste da página, tira um PNG via Chrome DevTools Protocol e reduz para 1200×630 JPG com **ffmpeg** (`-q:v 3`, l.174).
- **Ajustes por página** (l.49-53): `/` espera 12 s e **troca o texto do hero só no print** para "Seu negócio merece tecnologias de grandes empresas." (texto hard-coded no script — se o hero da home mudar no CMS, a OG continua com esta frase); `/quem-somos/` espera 4,5 s; `/projetos/` recorta `.hero__pin`.
- **Páginas e saídas** (l.67-75): `/` → `imagens/og-home.jpg`; `/comecar-projeto/` → `imagens/og-comecar.jpg`; `/projetos/` → `projetos/img/og-projetos.jpg`; `/quem-somos/` → `quem-somos/img/og-quem-somos.jpg`; `/servicos/` e toda subpasta com `index.html` (ignora `_*` e `midia`) → `servicos/midia/og-{último pedaço}.jpg`.
- **Uso**: `node ferramentas/og/capturar.mjs` (todas, ~32 páginas × ~10 s ≈ 6 min) ou `node ferramentas/og/capturar.mjs / /projetos/` (só essas).
- **No build?** As imagens são prints do topo de cada página: se um texto do hero (ou do passo 1 do configurador) mudar, a OG fica desatualizada até rodar o script. Mas ele precisa de Chrome + ffmpeg + ~6 min, e o gerar.mjs **lê** a existência do arquivo para decidir a og:image (gerar.mjs:271), então a ordem seria gerar.mjs → capturar.mjs → gerar.mjs de novo (só se surgir página nova). Recomendação: não rodar em todo build; rodar sob demanda (ou num job separado) só para as páginas cujo hero mudou.
- **Atenção**: o aviso "Site em construção" (js/aviso.js, adicionado em 2026-12-17, commit 2e1f957) aparece em perfil novo (sem `localStorage['af-aviso-dev-2']`). As OGs atuais são de 2026-12-16 (commit 50353a0), sem o aviso; **se o script rodar agora, todas as imagens saem com o aviso no rodapé**.

### Lista das OG existentes (git) e quem usa

| Arquivo | Página que usa |
|---|---|
| imagens/og-home.jpg | / (index.html) |
| imagens/og-comecar.jpg | /comecar-projeto/ |
| projetos/img/og-projetos.jpg | /projetos/ |
| quem-somos/img/og-quem-somos.jpg | /quem-somos/ (e reserva do gerar.mjs se faltar og-servicos.jpg) |
| servicos/midia/og-servicos.jpg | /servicos/ e **404.html** |
| servicos/midia/og-software.jpg, og-marketing.jpg, og-automacao.jpg | páginas das 3 categorias (e reserva dos serviços da categoria sem OG própria) |
| servicos/midia/og-{id}.jpg (24 arquivos: sistemas, sites, sites-3d, produtos-3d, landing-pages, dashboards, plataformas, ecommerce, motion, motion-3d, gestao-redes, criacao-conteudo, identidade-visual, estrategia-digital, trafego-pago, google-business, criativos, automacao-whatsapp, automacao-leads, integracoes, fluxos-n8n, processos-internos, notificacoes, integracao-apis) | a página do serviço de mesmo id |

Todas as 32 existem; nenhuma página pública está sem og:image. Nenhuma página tem `og:image:alt`.

### Servidor local
- `.claude/launch.json` (configs do painel de preview): `af-static` = `npx --yes serve . -l 4173`; `af-node` = `node .claude/servidor-estatico.mjs 4175`; `af-node-2` = mesmo na 4177 (esta última é a **modificação não commitada** que aparece no `git status`).
- `.claude/servidor-estatico.mjs` (32 linhas): servidor Node puro em `127.0.0.1`, raiz = pasta do repo; pasta sem barra → 301 para a barra; pasta → `index.html`; tipos MIME fixos; `Cache-Control: no-store`; arquivo inexistente → texto "404" (**não** serve o `404.html`, diferente do host real).
- Não há `package.json`: o site não tem dependências nem build obrigatório; o único "build" é `node servicos/gerar.mjs` (reescreve /servicos/, 404.html e sitemap.xml).

### `.gitignore` (7 linhas)
Ignora `.taste-skill/`, `.impeccable/`, `hero-mesa/blender/render/` e `*.blend[0-9]`. Não ignora `auditoria-prints/`, `AUDITORIA-FINAL.md`, `PROMPT-*.md` (hoje não rastreados).

### `PRODUCT.md` (contexto de marca/voz)
Público: donos e gestores de PMEs de Goioerê (PR) e região, muito no celular, sem vocabulário técnico. O único canal de venda é o WhatsApp (+55 44 92001-1084); todo CTA termina em `wa.me/5544920011084?text=` e cliques `[data-wa]` são medidos (`click_whatsapp`, `origem`). Regras que o CMS deve preservar: preços só em `dados-servicos.js` e sempre "a partir de", com o valor final na conversa; preços marcados como fictícios até revisão; nada enviado a servidor; voz direta, "de dono para dono", sem jargão e sem promessa de viral; CTAs novos só com os 8 botões aprovados em /teste-botoes/; não inventar depoimentos, clientes ou números.

---

## Páginas públicas encontradas

`git ls-files` tem 62 arquivos `.html`. Classificação:

| Página | Arquivo | No sitemap | robots | Pública? |
|---|---|---|---|---|
| / | index.html | sim (1.0) | index, follow | Sim |
| /servicos/ | servicos/index.html | sim (0.9) | index, follow | Sim (gerada) |
| /servicos/{software,marketing,automacao}/ | 3 arquivos | sim (0.7) | index, follow | Sim (geradas) |
| /servicos/{cat}/{id}/ | 24 arquivos | sim (0.6) | index, follow | Sim (geradas) |
| /projetos/ | projetos/index.html | sim (0.8) | index, follow | Sim |
| /quem-somos/ | quem-somos/index.html | sim (0.8) | index, follow | Sim |
| /comecar-projeto/ | comecar-projeto/index.html | sim (0.7) | index, follow | Sim |
| /404.html | 404.html | não | noindex, follow | Sim (página de erro) |
| /projetos/teste-caminho/ | projetos/teste-caminho/index.html | não | noindex + Disallow | Laboratório |
| /teste-*/ (13 arquivos: botoes, cta, cta-categorias, cta-projetos, cta-servicos, cursor, detalhes, projetos-topo, solucoes, solucoes/v1–v4) | | não | noindex, nofollow + Disallow `/teste-` | Laboratório |
| /entradas/ (11 arquivos, incl. `_hero.html` sem meta robots) | | não | noindex + Disallow | Laboratório |
| /hero-mesa/ (4 arquivos, incl. `video/teste.html`) | | não | noindex + Disallow | Laboratório |

Conclusão: **32 páginas públicas indexáveis, todas no sitemap, nenhuma esquecida**, mais a 404. Nenhum `.html` não rastreado fora do git. Todas as indexáveis têm canonical e og:image.

---

## Riscos e dúvidas

1. **Apagar um serviço sugerido derruba o configurador**: comecar.js:117 acessa `porId[id].categoria` sem checar. Qualquer um dos 18 ids de `OBJETIVOS[].sug` removido do DADOS → erro na carga, página sem objetivos nem mesa. É o ponto mais frágil para o CMS.
2. **Não há flag `ativo`**: um `ativo: false` hoje não teria efeito nenhum no configurador, no gerar.mjs nem no sitemap. Precisa ser implementado nos três (e no talão de /projetos/).
3. **Dados de serviço duplicados fora do DADOS**: `CURTO` (24 nomes curtos), `UNIDADE` (5 unidades com redação diferente de `preco.unidade`), `OBJETIVOS` e a lista do talão em projetos/index.html:373-379. Serviço novo no CMS sem nome curto aparece com o `nome` longo (ok) mas a sugestão mostra "undefined" (comecar.js:293 não tem reserva).
4. **Categoria nova** não teria cor: as cores por frente são fixas no CSS (comecar.css:42-44, 190-192) e a gaveta do celular só conhece `marketing`/`automacao` (comecar.js:340).
5. **Valores do questionário são o próprio texto**: mudar "Nada ainda" quebra a regra de exclusão (comecar.js:419-420); mudar qualquer opção de HOJE/PRAZOS/INVEST invalida silenciosamente o que estava salvo no sessionStorage de quem já visitou (o valor antigo continua indo na mensagem, porque `hoje`/`prazo`/`investimento` não são validados na carga, comecar.js:60-66). O mesmo vale para `objetivo` se um id de OBJETIVOS mudar: `objPorId[E.objetivo]` vira `undefined` e comecar.js:127/401 quebram.
6. **Número do WhatsApp em 4 lugares**: dados-servicos.js:56 (fonte) e index.html:194, 220, 232 (fixos; os dois primeiros são reescritos pelo JS, o do `<noscript>` não). Também no PRODUCT.md e em outras páginas fixas.
7. **Textos duplicados HTML × JS**: "Levar para o WhatsApp" (index.html:197, comecar.js:354 e 376), "Colocar na mesa" (85/296), "Seu projeto está vazio" (172/345), "Seu projeto" (177/312), "R$ —" (191/105), balão "Oi! Montei meu projeto aqui no site." (195/221), abertura da mensagem (comecar.js:234/582). Num CMS, convém um só campo por texto e o build injetar no JS.
8. **Meta description com 168 car.** (acima do recomendado) e página sem JSON-LD e sem `twitter:title/description`.
9. **OG por print**: (a) rodar o capturar.mjs agora grava o aviso "Site em construção" em todas as imagens; (b) a frase do hero da home está hard-coded no script (capturar.mjs:50); (c) depende de Chrome/Edge em caminhos fixos + ffmpeg, inviável num build de CI simples.
10. **Sitemap e páginas órfãs**: o gerar.mjs não apaga pastas de serviço removidas; elas ficam publicadas, fora do sitemap, com canonical para si mesmas. A lista `FORA` (gerar.mjs:1673-1679) é manual.
11. **`ecommerce` com `peso: 0`** aparece no configurador, no sitemap e no talão, embora o comentário do DADOS diga "fora do índice e dos pacotes". Confirmar a intenção.
12. **URL do WhatsApp longa**: com muitos serviços e os campos livres cheios, o `?text=` pode passar de ~2.000 car.; alguns navegadores/apps cortam.
13. **Placeholder "Goioerê"** (index.html:138): a memória do projeto registra "sem Goioerê" para o CTA de /projetos/; confirmar se aqui também deve sair.
14. Dúvida: `admin-plano/` existe no disco e não está no git nem bloqueado no robots.txt — se for publicado junto, fica acessível.
