# Inventário de conteúdo editável — HOME (`/`) e elementos COMPARTILHADOS

Repositório: `Amarus-Freire` (branch `correcoes-lancamento`). Levantamento só de leitura, feito em 18/12/2026.
Linhas conferidas nos arquivos reais. "Comp." = comprimento atual em caracteres (texto visível, espaços normalizados).

Convenções da coluna **Editável**: **Sim** = vai para o painel; **Sim (lim.)** = pode ir, mas com limite rígido; **Global** = editar uma vez em "Configurações do site" e o build espalha; **Não** = fica fora do painel.

Arquivos que a home carrega (index.html:62-64, 119-121, 186, 1063-1076):
`css/bundle.css?v=2`, `css/holograma.css`, `css/hero-videos.css`, `/css/cursor-notebook.css?v=5`, `/css/botoes.css`, `/css/solucoes.css?v=11` + `<style>` inline (portal 90-112, `.gcard` 122-132);
`js/portal-a.js`, `js/hero.js`, `js/holograma.js`, `js/hero-videos.js`, `js/hero-home.js`, `js/pain.js`, `js/solucoes.js?v=11`, `js/footer.js`, GSAP + ScrollTrigger (CDN), `js/faq.js`, `js/cta.js`, `/js/cursor-notebook.js?v=7`, `/js/botoes.js`, `/js/aviso.js`; three.js 0.170 por CDN (modulepreload index.html:53, importado por holograma.js:47).

**NÃO são carregados pela home** (nem por nenhuma página fora de `teste-*`/`entradas/`/`hero-mesa/`): `js/testimonials.js`, `js/offer.js`, `js/results.js`, `js/hero-mesa.js`. `js/preloader.js` NÃO roda na home (a home usa o Portal no A); ele roda em quem-somos, projetos e serviços. Nenhum desses injeta texto na home.

---

## 1. Elementos compartilhados

### 1.1 Comparação nav / rodapé entre páginas

| Bloco | index.html | quem-somos/index.html | projetos/index.html | servicos/gerar.mjs | comecar-projeto/index.html |
|---|---|---|---|---|---|
| Nav (`header.nav#nav`) | 188-230 | 200-242 | 121-163 | `nav()` 368-406 | **não tem**: usa `header.topo` próprio (54-69) |
| Rodapé (`footer.site-footer`) | 974-1061 | 921-1012 | 400-491 | `rodape()` 408-462 | **não tem rodapé** |

**Veredito NAV: quase idênticas** (todos os textos, URLs e mensagens de WhatsApp são iguais; muda só o que depende da página). Diferenças exatas (diff normalizado de espaços):
- Logo: home `href="#hero"` e `src="imagens/..."` (relativo); demais `href="/"` e `src="/imagens/..."`.
- Menu "Início": home `#hero`; demais `/`. Menu "Caso real": home `#depoimentos`; demais `/#depoimentos`.
- `aria-current="page"`: quem-somos no atalho e no item "Quem somos"; projetos no atalho "Projetos" e no "Nossos projetos"; gerar.mjs em "Serviços" (atalho e menu, em todas as páginas de serviço). Home: nenhum.
- projetos: "Nossos projetos" aponta para `#trabalhos` (âncora local) em vez de `/projetos/`.
- gerar.mjs: sem o comentário "atalhos sempre à vista"; mensagem do WhatsApp gerada por `wa('Olá! Quero agendar uma conversa com a Amarus Freire.')` (gerar.mjs:43, 395) — o resultado codificado é idêntico ao estático.
- Menu "Contato" é `#contato` em todas. Na home e em quem-somos/projetos existe `id="contato"`; nas páginas geradas de serviços (e 404) **não existe** `id="contato"` (o rodapé é `id="rodape"`) → link quebrado lá.

**Veredito RODAPÉ: quase idênticos.** Textos, ícones, URLs e mensagens iguais. Diferenças:
- `id`: home `contato`; quem-somos, projetos, 404 e gerar.mjs `rodape`.
- "SALVE!": home/quem-somos/projetos usam `<h2>`; 404 e gerar.mjs usam `<p role="presentation">`.
- `aria-current` no link da página atual (quem-somos, projetos; gerar.mjs via `servicosAtual`).
- quem-somos (1007-1010) e projetos (486-489) têm um parágrafo extra de **créditos de fotos** (Wikimedia/IBGE), específico da página.
- gerar.mjs usa `${wa(MSG_RODAPE)}` (gerar.mjs:99, 421, 452) = mesma mensagem da home.
- Ano do copyright: atualizado por JS (home `js/footer.js:27-30`; quem-somos `quem-somos.js:386`; projetos `projetos.js:49`; serviços `servicos/servicos.js:495`).

**Conclusão:** nav e rodapé podem virar **um único dado compartilhado** (`_data/site.yml`/`navegacao.yml`), com o build/partial resolvendo por página: (a) prefixo de links (âncora local na home vs `/#...`), (b) `aria-current`, (c) id do rodapé (padronizar em um só), (d) créditos opcionais por página. O comecar-projeto tem cabeçalho próprio (fora do compartilhado).

### 1.2 Navegação (nav) — conteúdo (linhas da home)

| Campo | Texto atual | Origem | Tipo | Limite | Editável | Obs. |
|---|---|---|---|---|---|---|
| Logo marca | `imagens/logoBranca.webp` 125×111, alt "Amarus Freire" | index.html:192 | imagem | — | Não (marca) | Mesma em todas as páginas; alt = nome da empresa |
| Logo nome | `imagens/nomeLogo.webp` 443×33, alt "" | index.html:193 | imagem | — | Não (marca) | Usada também como molde do portal (SVG) |
| aria-label do logo | Amarus Freire — início | index.html:190 | aria | — | Não | |
| Atalho 1 | Serviços → `/servicos/` | index.html:198 | link | 10 | Sim (lim.) | `white-space: nowrap`, barra `width: min(480px,100%)` (bundle.css:454, 468-482). 3 atalhos somam ~280px disponíveis: ≤10 car. cada, ≤26 no total |
| Atalho 2 | Projetos → `/projetos/` | index.html:199 | link | 10 | Sim (lim.) | idem |
| Atalho 3 | Quem somos → `/quem-somos/` | index.html:200 | link | 10 | Sim (lim.) | Escondido abaixo de 460px (bundle.css:503) |
| Botão menu | aria-label "Abrir menu" | index.html:202 | aria | — | Não | hero.js só alterna classes (não troca o rótulo) |
| Menu item 1 | Início → `#hero` | index.html:211 | link | 20 | Sim | fonte clamp(16-19px), painel 480px (bundle.css:186, 454) |
| Menu item 2 | Quem somos → `/quem-somos/` | index.html:212 | link | 20 | Sim | duplica atalho 3 |
| Menu item 3 | Serviços → `/servicos/` | index.html:214 | link | 20 | Sim | duplica atalho 1 |
| Menu item 4 | Caso real → `#depoimentos` | index.html:216 | link | 20 | Sim | mesmo rótulo do kicker da seção depoimentos (775) |
| Menu item 5 | Contato → `#contato` | index.html:217 | link | 20 | Sim | ver link quebrado nas páginas de serviço |
| Menu destaque | Nossos projetos → `/projetos/` | index.html:220 | link | 24 | Sim (lim.) | mono 12px, caixa alta, letter-spacing .12em (bundle.css:207-220) |
| Ação 1 | Agendar conversa → WhatsApp | index.html:223-224 | CTA WA | 20 | Sim (lim.) | 2 botões lado a lado, mono 11px caixa alta (bundle.css:234-256); já quebra em 2 linhas. `data-wa data-origem="menu"`. Msg: "Olá! Quero agendar uma conversa com a Amarus Freire." (52 car.) |
| Ação 2 | Começar projeto → `/comecar-projeto/?origem=menu` | index.html:225 | CTA | 20 | Sim (lim.) | `?origem=menu` é rastreamento: não editável |

### 1.3 Rodapé (`footer.site-footer#contato`, home)

| Campo | Texto atual | Origem | Tipo | Limite | Editável | Obs. |
|---|---|---|---|---|---|---|
| Título decorativo | SALVE! | index.html:980 | título display | 6 | Não | Playfair 16vw até 220px, gradiente em `background-clip:text` (bundle.css:2369-2380); "!" em span. Mais letras estouram a largura |
| Instagram (rótulo) | @amarus_freire | index.html:991 | rede | 20 | Global | URL `https://instagram.com/amarus_freire` (984); duplicado em JSON-LD `sameAs` (83) |
| WhatsApp (rótulo) | (44) 92001-1084 | index.html:1004 | contato | 20 | Global | link WA 995, `data-wa data-origem="rodape-social"`, msg "Olá! Vim pelo site da Amarus Freire e quero conversar sobre um projeto." (71 car.) |
| TikTok (rótulo) | amarus_freire | index.html:1018 | rede | 20 | Global | URL `https://tiktok.com/@amarus_freire` (1008) ≠ JSON-LD `https://www.tiktok.com/@amarus_freire` (84) |
| Facebook (rótulo) | amarus_freire | index.html:1029 | rede | 20 | Global | URL `https://www.facebook.com/profile.php?id=61594200395837` (1022). Rótulo não corresponde à URL (não há @amarus_freire no link) |
| Frase 1 | Vamos construir o próximo passo do seu negócio? | index.html:1036 | texto | 65 (comp. 47) | Sim | clamp(18-26px) (bundle.css:2432-2440); folga. `data-reveal` (footer.js) |
| Frase 2 | Chama no WhatsApp ou manda um e-mail. | index.html:1037 | texto | 50 (comp. 37) | Sim | folga |
| E-mail | contato@amarusfreire.com.br | index.html:1042 | contato | 32 | Global | `white-space: nowrap` (bundle.css:2475-2483) → e-mail longo estoura no celular. Duplicado: JSON-LD `email` (73), gerar.mjs:523 |
| Links do rodapé | Serviços / Projetos / Quem somos / Começar projeto (`/comecar-projeto/?origem=rodape`) | index.html:1048-1051 | links | 16 cada | Sim | 14px (bundle.css:2507). `?origem=rodape` não editável |
| Botão | Falar com a gente → WhatsApp | index.html:1053-1054 | CTA WA | 20 | Sim (lim.) | 13px caixa alta (bundle.css:2523). `data-origem="rodape"`, mesma msg do item social |
| Copyright | © 2026 Amarus Freire · Goioerê, PR. Todos os direitos reservados. | index.html:1057-1058 | texto | 80 | Sim (sem o ano) | Ano **gerado por JS** (`js/footer.js:29`). Editar só o sufixo |

### 1.4 Entrada da home — Portal no A (`#portal-a`, só na home)

| Campo | Texto atual | Origem | Tipo | Limite | Editável | Obs. |
|---|---|---|---|---|---|---|
| Letras "AMARUS FREIRE" | vetores SVG (12 `<g class="pa__letra">`) | index.html:157-172 | SVG animado | — | Não | Desenhadas em path a partir de nomeLogo.webp; animadas letra a letra por `js/portal-a.js` (comentário 8-9, 56). O 1º "A" é a janela do portal |
| Logo AF | paths SVG | index.html:148-153 | SVG | — | Não | |
| Botão pular | Pular | index.html:177 | botão | 10 | Não (microcopy) | aria-label "Pular a introdução". Esc também pula (portal-a.js:269) |
| Trava de 3 s | script inline | index.html:179-185 | JS | — | Não | Remove o portal se o JS não rodar |

### 1.5 Preloader "Persiana" (NÃO usado na home; compartilhado por quem-somos, projetos e serviços)

`<div id="preloader" aria-hidden="true">` vazio no HTML; todo o texto é **gerado por JS** em `js/preloader.js:57-80`.

| Campo | Texto atual | Origem | Limite | Editável | Obs. |
|---|---|---|---|---|---|
| Faixas (6 + meio) | "Marketing/Software/Automação", "Amarus Freire/Goioerê", "Sites/Sistemas/Marcas"… e "Amarus **Freire**" no meio | js/preloader.js:57-72 | ~14 por palavra | Não | Faixas correndo em laço (texto triplicado/duplicado para emenda); aria-hidden |
| Topo | Estúdio digital · Goioerê · PR | js/preloader.js:76 | — | Não | |
| Selo | contador 000→100 + "carregando" | js/preloader.js:77, 94, 130 | — | Não | |
| Base | Amarus Freire · Marketing · Software · Automação | js/preloader.js:78 | — | Não | Poderia virar constante de site, mas é decorativo |

### 1.6 Aviso "site em construção" (`js/aviso.js`, todas as páginas)

| Campo | Texto atual | Origem | Tipo | Limite | Editável | Obs. |
|---|---|---|---|---|---|---|
| Título (negrito) | Site em construção. | js/aviso.js:18 | texto JS | 30 | Global | **gerado por JS** (innerHTML) |
| Texto | Algumas páginas ainda estão sendo finalizadas, e os valores dos serviços ainda não são definitivos: podem… (129 car.) | js/aviso.js:19 | texto JS | ~170 total (comp. 149 com o título) | Global | Caixa fixa embaixo, `max-width: calc(100% - 32px)`, 14px (aviso.js:9-16); acima de ~170 ocupa meia tela no celular |
| Botão | Entendi | js/aviso.js:22 | botão JS | 12 | Global | |
| Chave | `af-aviso-dev-2` | js/aviso.js:3 | localStorage | — | Não (mas build deveria trocar ao mudar o texto) | Quem já clicou "Entendi" não vê aviso novo se a chave não mudar |
| Liga/desliga | presença do `<script src="/js/aviso.js">` | index.html:1076; gerar.mjs:489; 404, comecar-projeto, quem-somos, projetos | — | Global (booleano) | Hoje desligar exige apagar o script em todas as páginas + gerar.mjs |

### 1.7 Contatos globais e botões de WhatsApp

Número **5544920011084** aparece fixo em: index.html:74 (JSON-LD `+5544920011084`), 223, 283, 484, 599, 714, 957, 995, 1053; `js/solucoes.js:130`; `js/botoes.js:6`; `servicos/dados-servicos.js:56` (`whatsapp`, usado por gerar.mjs:43); gerar.mjs:522 (`telephone` no JSON-LD de serviços). Rótulo visível "(44) 92001-1084" em index.html:1004 e gerar.mjs:425.
E-mail `contato@amarusfreire.com.br`: index.html:73, 1042; gerar.mjs:523, 448.
Redes: index.html:83-85 (JSON-LD) e 984/1008/1022 (rodapé).

Links `data-wa` da home e `data-origem` (rastreamento GA4, evento `click_whatsapp` em `js/solucoes.js:626-632`, só na home, com `pagina: '/'`):

| data-origem | Onde | Mensagem pré-preenchida (decodificada) |
|---|---|---|
| menu | index.html:223 | Olá! Quero agendar uma conversa com a Amarus Freire. |
| hero | index.html:283 | Olá! Vim pelo site e quero um orçamento. |
| solucoes-software | index.html:484 | Olá! Vi o projeto Arquitetura no site da Amarus Freire e quero um site assim para a minha empresa. (troca por JS ao mudar de aba) |
| solucoes-marketing | index.html:599 | Olá! Vi o exemplo "Instagram da Lute" no site da Amarus Freire e quero esse tipo de marketing para a minha empresa. (idem) |
| solucoes-automacao | index.html:714 | Olá! Vi o exemplo "Atendimento no WhatsApp" no site da Amarus Freire e quero uma automação assim na minha empresa. (idem) |
| cta-final | index.html:957 | Olá! Vim pelo site da Amarus Freire e quero tirar meu projeto do papel. (troca por JS com o interruptor: botoes.js:7) |
| rodape-social | index.html:995 | Olá! Vim pelo site da Amarus Freire e quero conversar sobre um projeto. |
| rodape | index.html:1053 | idem |

`data-origem` e `?origem=` = **não editáveis** (rastreamento). Mensagens = editáveis, mas o build deve codificar (`encodeURIComponent`) e montar o `href`.

### 1.8 Cursor notebook (`js/cursor-notebook.js`, todas as páginas)
Camada SVG `aria-hidden` com o glifo "</>" (cursor-notebook.js:16-31). Decorativo → **Não editável**.

---

## 2. Home `/` — por bloco, na ordem da página

### 2.1 `section#hero.hs.holo-trilha` — hero da mesa (index.html:238-287)

Mídia usada pela home (de `hero-mesa/video/`, todos 1920×1080):

| Arquivo | Papel | Onde | Duração |
|---|---|---|---|
| `1-cima.webp` | imagem parada inicial (LCP) | preload index.html:51; `<img data-hs="cima">` 244-245 | — |
| `3-frente-fim.webp` | estado final parado (reduzir movimento / falha) | `<img data-hs="parado">` 241-242 | — |
| `2-inclinacao.webm` (AV1) + `.mp4` (H.264), poster `2-inclinacao.webp` | V2, toca 1 vez na 1ª rolagem | `<video data-hs="v2">` 246; fontes e poster **postos por JS** (hero-videos.js:50-58, 124-135) | 3,47 s (q180–q283 @30fps) |
| `3-frente.webm` + `.mp4`, poster `3-frente.webp` | V3, em loop com o holograma | `<video data-hs="v3">` 247; idem | 5,97 s (q284–q462) |

NÃO usados pela home: `1-cima.webm/.mp4` (hero-videos.js:16 "deixa de ser baixado"), `preparar-videos.ps1`, `teste.html`, e **nada de `imagens/hero-mesa/`** (só referenciado por `js/hero-mesa.js:13`, que nenhuma página carrega).

| Campo | Texto atual | Origem | Tipo | Limite | Editável | Obs. |
|---|---|---|---|---|---|---|
| aria-label seção | Abertura | index.html:238 | aria | — | Não | |
| Frase de abertura | Toda **grande ideia** começa numa mesa. | index.html:252 | texto + destaque | 45 (comp. 35) | Sim (lim.) | Caixa `max-width: min(11.6em,…)`, 28-46px (hero-videos.css:72-81): já ocupa 3 linhas sobre a madeira; mais que ~45 cobre o papel/desenho. "grande ideia" em `span.hs__destaque` (traço azul, hero-videos.css:95-100) → precisa de marcação (ex.: `**…**`) |
| Dica de rolagem | Role para ver | index.html:253 | microcopy | 16 | Não | aria-hidden, caixa alta 11px |
| Tema 01 nome | Software | index.html:260 | rótulo holograma | 12 | Sim (lim.) | No fim da trilha vira pílula 13px numa linha com as outras duas sob a logo (holograma.css:258-291; 12px no celular, 333): uma palavra curta |
| Tema 01 frase | Sites e sistemas sob medida para o seu negócio. | index.html:261 | texto | 55 (comp. 47) | Sim (lim.) | `max-width: 25ch`, 15px (holograma.css:197-201); caixa `max-width: min(290px,…)` (129) posicionada pelo 3D perto da logo; >55 = 3+ linhas |
| Tema 02 nome | Marketing | index.html:265 | rótulo | 12 | Sim (lim.) | idem |
| Tema 02 frase | Presença e conteúdo que trazem cliente de verdade. | index.html:266 | texto | 55 (comp. 50) | Sim (lim.) | idem |
| Tema 03 nome | Automação | index.html:270 | rótulo | 12 | Sim (lim.) | idem |
| Tema 03 frase | WhatsApp e processos rodando sozinhos, 24 horas. | index.html:271 | texto | 55 (comp. 48) | Sim (lim.) | idem |
| Temas: números | 01 / 02 / 03 | index.html:259/264/269 | decorativo | — | Não | derivar da ordem |
| Temas: `data-tema` e `href` | software→#software, marketing→#marketing, automacao→#automacao | index.html:258/263/268 | estrutura | — | Não | Presos a `ORDEM` em holograma.js:66 e aos ids das frentes (419, 534, 649) |
| aria-label nav | O que fazemos | index.html:257 | aria | — | Não | |
| Dica do holograma | Role para explorar | index.html:274 | microcopy | 20 | Não | `white-space: nowrap` (holograma.css:219-233), aria-hidden |
| Título (H1) | Sua empresa merece tecnologia de grande empresa. | index.html:281 | H1 | 60 (comp. 48) | Sim (lim.) | `max-width: 17em`, clamp(25px, min(3.3vw,5.4svh), 52px) (hero-videos.css:196-205); o bloco tem de terminar acima da ponta da logo (comentário 165-170). >60 = 3 linhas e encosta no holograma. Único H1 da página |
| Subtítulo | Sites, marketing e automação feitos sob medida. | index.html:282 | texto | 70 (comp. 47) | Sim | 14-18px (207-212); folga |
| Botão | Pedir orçamento → WhatsApp | index.html:283-284 | CTA WA | 24 | Sim (lim.) | pílula 15px (213-230). `data-wa data-origem="hero"`; msg "Olá! Vim pelo site e quero um orçamento." (39). aria-label "Pedir orçamento pelo WhatsApp (abre em nova aba)" repete o rótulo → build deve derivar |
| Imagens/vídeos | ver tabela acima | — | mídia | — | Não (por ora) | Troca exige novo render com os mesmos quadros (hero-videos.js:54 `primeiroQuadro`) e reajuste dos enquadramentos do holograma (holograma.js:38-42, 91). `alt=""`/aria-hidden (decorativos) |
| Holograma 3D | canvas WebGL + SVG de linhas | holograma.js:397-430 | WebGL | — | Não | three.js; logo AF |

### 2.2 `section#pain.pain` — "Reconhece isso?" (index.html:290-408)

| Campo | Texto atual | Origem | Tipo | Limite | Editável | Obs. |
|---|---|---|---|---|---|---|
| aria-label | Os problemas que resolvemos | index.html:290 | aria | — | Não | |
| Eyebrow | Reconhece isso? | index.html:293 | rótulo | 24 (comp. 15) | Sim | 13px, caixa alta, .16em (bundle.css:565-590) |
| Nós 01/02/03 | 01, 02, 03 | index.html:304/333/363 | decorativo | — | Não | aria-hidden; derivar da ordem |
| Dor 1 título (H2) | Sua equipe perde horas com trabalho manual. | index.html:307 | H2 | 60 (comp. 43) | Sim (lim.) | clamp(28-46px) em coluna `max-width: 460px` (bundle.css:621, 655-663) ≈ 18 car./linha → >60 = 4 linhas |
| Dor 1 texto | Tarefas repetitivas consomem tempo, aumentam os erros e tiram sua equipe do que realmente precisa de… (109) | index.html:308-311 | parágrafo | 220 | Sim | 15px/1.7 em 460px (664-670) |
| Dor 1 cartão: cabeçalho | Tarefas da semana / tag "repetidas" | index.html:317-318 | ilustração | 22 / 18 | Sim (opcional) | tag `nowrap` (bundle.css:703-711); cartão aria-hidden |
| Dor 1 cartão: tarefas | Copiar pedidos para a planilha (30) · Responder as mesmas dúvidas no WhatsApp (39) · Montar e enviar orçamentos à mão (32) · Conferir o estoque item por item (32) | index.html:321-324 | lista (4) | 40 cada | Sim (opcional) | 14px com caixa de 20px (724-730); >40 quebra linha e desalinha o check animado. `style="--d"` (atraso) não editável → manter 4 itens |
| Dor 1 cartão: rodapé | ↻ Amanhã, tudo de novo. | index.html:326 | ilustração | 40 | Sim (opcional) | "↻" é ícone animado (`.pain-loop`), não editável |
| Dor 2 título (H2) | Seu cliente te procura no Google e acha o concorrente. | index.html:336 | H2 | 60 (comp. 54) | Sim (lim.) | idem dor 1 |
| Dor 2 texto | Quem está pronto para comprar pesquisa antes de chamar alguém. Sem um site e um perfil no Google bem… (189) | index.html:337-340 | parágrafo | 220 | Sim | |
| Dor 2 cartão: cabeçalho | Busca no Google / tag "exemplo ilustrativo" | index.html:346-347 | ilustração | 22 / 20 | Sim (opcional) | tag nowrap |
| Dor 2 cartão: busca | marcenaria em goioerê | index.html:349 | ilustração | 30 | Sim (opcional) | barra 14px (bundle.css:2785-2790) |
| Dor 2 cartão: resultados | Concorrente A ★★★★★ 4,9 · 87 avaliações [Site] · B 4,7 · 42 [Site] · C ★★★★☆ 4,5 · 19 [Rota] · "Sua empresa — não aparece" | index.html:351-354 | ilustração | nome 20, linha 30 | Não (recomendado) | Mock de SERP; estrelas e chips são desenho (bundle.css:2796-2812) |
| Dor 2 cartão: rodapé | Ele queria comprar de você. Comprou de quem apareceu. | index.html:356 | ilustração | 60 | Sim (opcional) | |
| Dor 3 título (H2) | Seu Instagram existe, mas não dá vontade de comprar. | index.html:366 | H2 | 60 (comp. 52) | Sim (lim.) | |
| Dor 3 texto | Post solto, sem padrão e sem frequência passa a impressão de empresa parada. O cliente olha o perfil,… (155) | index.html:367-370 | parágrafo | 220 | Sim | |
| Dor 3 cartão: cabeçalho | Perfil da empresa / tag "sem padrão" | index.html:376-377 | ilustração | 22 / 18 | Sim (opcional) | |
| Dor 3 cartão: nome | Sua empresa | index.html:382 | ilustração | 20 | Não (recomendado) | |
| Dor 3 cartão: grade | PROMO!!!, BOM DIA, OFERTA, ?, 10% (+ cores inline) | index.html:389-397 | decorativo | — | Não | 9 quadradinhos de 3 colunas com cor/atraso inline; texto faz parte do desenho |
| Dor 3 cartão: rodapé | Está lá. Mas não passa confiança. | index.html:399 | ilustração | 50 | Sim (opcional) | |

JS: `js/pain.js` só revela (`is-in`) e desenha a linha (`--p`); não injeta texto. Estrutura em 3 linhas alternadas (`pain__row--flip`) → número de dores fixo em 3 (ou o build alterna a classe).

### 2.3 `section#solutions.v4.textura` — "Nós resolvemos isso." (index.html:413-764)

Comportamento: `js/solucoes.js` (palco: abas → "filme" de 3 quadros → 3 fotos). Cada frente (`article.v4-p`) tem a MESMA estrutura; abaixo, campos comuns + tabela de valores por frente.

**Intro**

| Campo | Texto atual | Origem | Tipo | Limite | Editável | Obs. |
|---|---|---|---|---|---|---|
| Título (H2) | Nós resolvemos isso. | index.html:415 | H2 display | 25 (comp. 20) | Sim (lim.) | clamp(56px, 10.4vw, 180px), entrelinha .86 (solucoes.css:134-141); já são 2 linhas grandes |
| Texto | Três frentes, uma equipe só: o site traz o cliente, o Instagram passa confiança e o WhatsApp responde na hora. | index.html:416 | parágrafo | 140 (comp. 110) | Sim | `max-width: 28ch`, 20-28px (142-147) → ~4 linhas hoje |

**Campos de cada frente** (limites valem para as três)

| Campo | Origem (padrão) | Tipo | Limite | Editável | Obs. |
|---|---|---|---|---|---|
| Nome gigante (H3) | `<h3 class="v4-tit"><span data-texto="X">X</span>` | H3 display | 10, uma palavra | Sim (lim.) | `white-space: nowrap`, `--tam: clamp(84px,17.6vw,320px)` (solucoes.css:121-123, 154-165); o texto é **duplicado** em `data-texto` (pintado por `::after content: attr(data-texto)`, 173-179). No celular o JS mede e ajusta (`ajustaTitulos`, solucoes.js:327-343); no desktop >10 car. estoura. Build deve gerar o texto e o `data-texto` do mesmo campo |
| `id` da frente | `software` / `marketing` / `automacao` | estrutura | — | Não | âncora dos links do holograma |
| Texto do topo | `.v4-topo p` | parágrafo | 170 | Sim | `max-width: 44ch`, 18-22px (200-206) |
| Link secundário | `a.bt-traco.v4-link` "Ver serviços de …" | link | 30 | Sim (lim.) | coluna 9/-1 (207); SVG do traço é estrutura |
| Selo do cartaz (inicial) | `.v4-cartaz__tipo[data-selo]` | rótulo | 18 | Não (derivado) | **gerado por JS** a partir do `data-tipo` do filme ativo (solucoes.js:127); o valor estático = `data-tipo` do 1º filme (duplicado) |
| Tempo | "0:00 / 0:15" `[data-tempo]` | contador | — | Não | **gerado por JS** (solucoes.js:205) a partir de `data-dur` |
| Botões Pausar / Tela cheia | "Pausar", "Tela cheia" + aria-labels | microcopy | — | Não | trocados por JS: "Tocar/Pausar" (solucoes.js:164-167), "Fechar/Tela cheia" (349-351) |
| Dica | Escolha o que assistir | microcopy | 24 | Não | aria-hidden, repetida 3× (464, 579, 694) |
| aria-label das abas | "Demonstrações de software/marketing/automação" | aria | — | Não (derivar do nome) | 463, 578, 693 |
| **Por opção (3 por frente)**: nome | `.v4-op__nome` | rótulo | 24 | Sim (lim.) | 18-25px em coluna `minmax(0,1fr)` de ~4/12 da grade (286-310); >24 = 2 linhas e desalinha a lista |
| Por opção: descrição | `.v4-op__sobre` | texto | 50 | Sim (lim.) | No celular `-webkit-line-clamp: 2` a 14px (solucoes.css:534-541): >~50 é cortado com reticências |
| Por opção: miniatura | `.v4-op__mini img` (`-960.webp`), alt "" | imagem | — | Sim (derivada) | Mesmo arquivo da 1ª foto; `--pos/--prop/--de/--ate` = recorte (não editável ou campo avançado) |
| Por opção: msg WhatsApp | `data-wa-msg` | msg WA | 120 | Sim (lim.) | Mostrada no balão `max-width: min(300px, 80vw)` (botoes.css:32-37); **montada por JS** no href e no balão (solucoes.js:128-134) |
| Por opção: nome no botão | `data-wa-nome` | rótulo | 24 | Sim (derivado) | vira "(Nome)" em "Quero algo assim (…)" (solucoes.js:133). Hoje = `v4-op__nome` (duplicado) |
| Por opção: filme | `div.filme[data-filme data-dur="15" data-src="" data-tipo="…"]` | vídeo | `data-tipo` 18 | Sim | `data-src` vazio = sem vídeo real ainda (os 3 quadros fazem papel de vídeo). Campo "vídeo (mp4)" + "duração (s)" + "selo" |
| Por opção: 3 quadros | `figure.quadro img` (src + alt) | imagem | alt 120 | Sim | alt descritivo (único texto acessível do filme) |
| Por opção: 3 fotos | `button.v4-foto[data-t]` + legenda `.v4-foto__pe > span` + tempo `.v4-foto__t` + aria-label | imagem + legenda | legenda 20 | Sim (lim.) | Legenda divide a linha com o tempo (flex space-between, 16-22px, 375-385); no celular a foto tem 60% da largura (560-565). `data-t` (0/5/10) ↔ "0:00/0:05/0:10" ↔ aria-label "X: ir para 0:05 do vídeo" = **triplicado**; build deve derivar. `--rot/--giro/--d` decorativos. Ao ampliar, o JS troca `-960.webp` pelo arquivo sem sufixo (`altaRes`, solucoes.js:413) → **as duas versões precisam existir** |
| Botão "Quero algo assim" | `a.v4-whats[data-wa data-origem data-wa-alvo]` | CTA WA | "Quero algo assim" 18 | Sim (rótulo fixo) | href/balão/rótulo iniciais = 1ª opção (duplicado); durante o envio o JS escreve "Enviando…" e "Abrindo o WhatsApp" (solucoes.js:593, 613) |

**Valores por frente**

*Software* (`article#software`, index.html:419-532)

| Campo | Texto atual | Linha |
|---|---|---|
| Nome | Software (data-texto igual) | 420 |
| Texto | Sites, landing pages e sistemas feitos para o jeito que a sua empresa funciona. Rápidos no celular e… (140) | 424 |
| Link | Ver serviços de software → `/servicos/software/` | 425 |
| Filme 1 (data-tipo "Projeto de site") | `/projetos/img/af-arquitetura/01.webp` "Abertura do site de arquitetura: casa moderna ao entardecer"; `05.webp` "Página do projeto Casa Basalto no site de arquitetura"; `02-celular.webp` "Site de arquitetura aberto no celular" | 433-437 |
| Filme 2 ("Site de artista") | `/projetos/img/japa-arte/01.webp` "Abertura do site Japa Arte: faíscas de solda sobre metal"; `07.webp` "Página da obra Relógio Elefante no site Japa Arte"; `05-celular.webp` "Obras do Japa Arte vistas no celular" | 439-443 |
| Filme 3 ("Projeto de site") | `/projetos/img/af-estetica/01.webp` "Abertura do site de estética: retrato com o título A sua melhor versão"; `04.webp` "Lista de procedimentos no site de estética"; `12-celular.webp` "Agendamento de avaliação no celular" | 445-449 |
| Opção 1 | Arquitetura — "Portfólio de casas e reunião marcada pelo WhatsApp" (50); msg 98 car. | 465-470 |
| Opção 2 | Japa Arte — "Esculturas em metal e encomendas pelo WhatsApp" (46); msg 96 | 471-476 |
| Opção 3 | Estética — "Procedimentos e avaliação agendada pelo WhatsApp" (48); msg 95 | 477-482 |
| Fotos op. 1 | Abertura 0:00 / Casa Basalto 0:05 / No celular 0:10 (`-960.webp` / `02-celular.webp`) | 488-501 |
| Fotos op. 2 | Abertura / Relógio Elefante / Obras no celular | 502-515 |
| Fotos op. 3 | Abertura / Procedimentos / Agendamento | 516-529 |
| Botão WA | `data-origem="solucoes-software"`, rótulo "(Arquitetura)" | 484 |

*Marketing* (`article#marketing.v4-p--espelho`, index.html:534-647)

| Campo | Texto atual | Linha |
|---|---|---|
| Nome | Marketing | 535 |
| Texto | Instagram, conteúdo e Google para a sua empresa ser encontrada e passar confiança. O mesmo método do… (169) — o mais longo; é a referência do limite 170 | 539 |
| Link | Ver serviços de marketing → `/servicos/marketing/` | 540 |
| Filme 1 ("Cliente") | 3× `/imagens/instagram.webp` com `--pos` 0%/62%/100%: "Perfil da Lute Segurança e Automação no Instagram", "Grade de posts padronizada da Lute", "Posts recentes da Lute no Instagram" | 548-552 |
| Filme 2 ("Nossa equipe") | `/imagens/tiktok.webp` "Perfil do Luiz no TikTok"; 2× `/imagens/grid.webp` "Grade de vídeos curtos do canal do Luiz", "Mais vídeos do canal do Luiz" | 554-558 |
| Filme 3 ("Nossa equipe") | `/quem-somos/img/servicos/sistemas-720.webp` "Painel do TikTok: 707,8 mil visualizações de publicações"; 2× `/imagens/dashboard.webp` "Painel do TikTok do Luiz no período", "Dados de público do canal do Luiz" | 560-564 |
| Opção 1 | Instagram da Lute — "Padrão visual e conteúdo todo mês"; msg 115 | 580-585 |
| Opção 2 | Canal do Luiz — "Vídeos curtos com roteiro, toda semana"; msg 111 | 586-591 |
| Opção 3 | Os números — "700 mil+ visualizações no período"; msg 108 | 592-597 |
| Fotos | O perfil / A grade / Os posts · O perfil / Vídeos curtos / Mais vídeos · **707,8 mil** / O painel / O público | 603-644 |
| Botão WA | `data-origem="solucoes-marketing"`, "(Instagram da Lute)" | 599 |

Números/estatísticas desta frente: "700 mil visualizações" (539), "700 mil+" (594), "707,8 mil" (561 alt, 632 aria, 634 legenda) → **mesmo dado em 3 formas**; decidir uma fonte.
Obs.: imagens de marketing/automação NÃO têm versão `-960` (ex.: `/imagens/instagram.webp`), então `altaRes` devolve o mesmo arquivo (ok).

*Automação* (`article#automacao`, index.html:649-762)

| Campo | Texto atual | Linha |
|---|---|---|
| Nome | Automação (9 car., o mais largo; usado como referência no JS) | 650 |
| Texto | O WhatsApp responde sozinho, o pedido cai na planilha e o aviso chega na hora certa. Sua equipe para… (157) | 654 |
| Link | Ver serviços de automação → `/servicos/automacao/` | 655 |
| Filme 1 ("Nosso WhatsApp") | 3× `/imagens/chatWhatsapp.webp`: "Atendimento automático respondendo no WhatsApp", "…oferecendo um menu de opções", "Agendamento confirmado pelo atendimento automático" | 663-667 |
| Filme 2 ("Por dentro") | `/imagens/fluxon8n.webp` "Início do fluxo no n8n: a mensagem do WhatsApp"; `/quem-somos/img/servicos/automacao-720.webp` "Fluxo de automação com condição"; `fluxon8n.webp` "Fim do fluxo no n8n: banco de dados e resposta" | 669-673 |
| Filme 3 ("Exemplo") | `/quem-somos/img/servicos/formularios-720.webp` "Formulário de orçamento de uma oficina"; 2× `/imagens/formulario.webp` "Perguntas do orçamento no celular", "Orçamento pronto para enviar no WhatsApp" | 675-679 |
| Opção 1 | Atendimento no WhatsApp (23 — no limite) — "Responde na hora, a qualquer hora"; msg 114 | 695-700 |
| Opção 2 | Fluxo no n8n — "Mensagem, condição, registro e resposta"; msg 103 | 701-706 |
| Opção 3 | Orçamento da oficina — "Perguntas certas, pedido pronto no WhatsApp" (43); msg 111 | 707-712 |
| Fotos | Responde na hora / Menu de opções / Tudo agendado · Chega a mensagem / Decide o caminho / Registra e responde (19) · O formulário / As perguntas / Vai pro WhatsApp | 718-759 |
| Botão WA | `data-origem="solucoes-automacao"`, "(Atendimento no WhatsApp)" | 714 |

Diálogos gerados por JS (não editáveis): `dialog.v4-modal` (index.html:763, aria-label "Vídeo em tela cheia") e `dialog.v4-amplia` criado em solucoes.js:386-404 ("Foto ampliada", "Fechar a foto", "Foto anterior", "Próxima foto"; info "No vídeo em 0:05 · 2 de 3" em 428; "Ampliar a foto X" em 542).

### 2.4 `section#depoimentos.testimonials` — Caso real (index.html:772-796)

| Campo | Texto atual | Origem | Tipo | Limite | Editável | Obs. |
|---|---|---|---|---|---|---|
| Kicker | Caso real | index.html:775 | rótulo | 24 | Sim | 12px caixa alta (bundle.css:1866); mesmo rótulo do item do menu |
| Título (H2) | Quem trabalhou com a gente, conta. | index.html:776 | H2 | 60 (comp. 34) | Sim | clamp(28-46px), cabeçalho `max-width: 640px` (1861-1884); folga |
| Depoimento: avatar | W | index.html:782 | letra | 1 | Não (derivar da inicial do nome) | aria-hidden |
| Depoimento: nome | Wagner | index.html:784 | texto | 30 | Sim | `.gcard__name` 15px (estilo inline 128) |
| Depoimento: cargo/empresa | Fundador · Lute Sistemas & Segurança | index.html:785 | texto | 50 (comp. 36) | Sim | 13px; a empresa aparece como "Lute Segurança e Automação" nos alts da seção marketing (549) → nomes divergentes |
| Depoimento: nota | ★★★★★ / aria "5 de 5 estrelas" | index.html:788-790 | nota | 1-5 | Sim (número) | build gera estrelas e aria-label |
| Depoimento: texto | A Amarus Freire entendeu exatamente o que eu precisava, trouxe padrão e profissionalismo para minhas… (156) | index.html:791 | texto | 300 | Sim | cartão `max-width: 520px`, 14px, sem clamp (inline 123, 131); folga |

Estilo `.gcard` vive em `<style>` inline (index.html:122-132), não em css/. `js/testimonials.js` não é carregado: o trilho é `flex-wrap: nowrap` com `overflow: hidden` no desktop (bundle.css:1887-1901, 1995-2005) → **um 2º depoimento ficaria cortado/escondido** sem JS de carrossel. Hoje a lista suporta, na prática, 1 item.

### 2.5 `section#faq.faq` — Perguntas frequentes (index.html:798-945)

| Campo | Texto atual | Origem | Tipo | Limite | Editável | Obs. |
|---|---|---|---|---|---|---|
| Kicker | Perguntas frequentes | index.html:801 | rótulo | 24 | Sim | 12px caixa alta (bundle.css:2065) |
| Título (H2) | Ainda com dúvidas? A gente responde. | index.html:802 | H2 | 50 (comp. 36) | Sim | `max-width: 560px`, clamp(28-44px) (2060-2082) |
| P1 | Quanto custa? | index.html:810 | pergunta | 60 | Sim | 17-21px, linha com ícone (2093-2110) |
| R1 | Depende do serviço, e cada página de serviço mostra o valor de entrada. Alguns exemplos: perfil no Goo… (322) | index.html:819 | resposta (rich) | 400 | Sim | `max-width: 62ch`, 15px (2151-2158); acordeão por grid 0fr→1fr, sem altura fixa. Contém link "Ver todos os serviços" → `/servicos/`. **Preços R$ 490 / R$ 1.500 / R$ 1.900 duplicados** de `servicos/dados-servicos.js:748, 330/674, 825` |
| P2 | Quanto tempo leva? | index.html:827 | pergunta | 60 | Sim | |
| R2 | Depende do que você precisa: um perfil no Google ou uma landing page ficam prontos bem antes de um si… (214) | index.html:836 | resposta | 400 | Sim | |
| P3 | Para que tipo de empresa vocês trabalham? | index.html:844 | pergunta | 60 (comp. 41) | Sim | |
| R3 | Nosso foco é pequena e média empresa: comércio, prestador de serviço, clínica, oficina, restaurante.… (206) | index.html:853 | resposta | 400 | Sim | |
| P4 | Vocês atendem fora de Goioerê? | index.html:861 | pergunta | 60 | Sim | |
| R4 | Sim. Estamos em Goioerê desde 2023 e atendemos as cidades num raio de 70 km. Se você está mais longe,… (187) | index.html:870 | resposta | 400 | Sim | "desde 2023" e "70 km" duplicados em quem-somos (10, 688, 701) |
| P5 | Quem vai me atender? | index.html:878 | pergunta | 60 | Sim | |
| R5 | A mesma equipe que faz o trabalho. Quem fala com você no WhatsApp é quem faz o seu site, o seu conteú… (163) | index.html:887 | resposta (rich) | 400 | Sim | link "Conheça a equipe" → `/quem-somos/` |
| P6 | Preciso entender de tecnologia? | index.html:895 | pergunta | 60 | Sim | |
| R6 | Não. Explicamos tudo em linguagem simples e você acompanha o andamento por um link, vendo o projeto t… (129) | index.html:904 | resposta | 400 | Sim | |
| P7 | Vocês continuam comigo depois da entrega? | index.html:912 | pergunta | 60 | Sim | |
| R7 | Sim. Pequenos ajustes fazem parte da entrega, e acompanhamos os resultados depois que tudo vai ao ar.… (166) | index.html:921 | resposta | 400 | Sim | |
| P8 | Como funciona o pagamento? | index.html:929 | pergunta | 60 | Sim | |
| R8 | Normalmente dividimos em parcelas ligadas às etapas do projeto: parte no início, parte na entrega. Os… (160) | index.html:938 | resposta | 400 | Sim | |

Estrutura não editável: ids `faq-question-N`/`faq-answer-N`, `aria-controls`, ícone SVG, `data-faq-item` (js/faq.js:7-20). Lista de tamanho livre (o build numera). Não há JSON-LD `FAQPage` na home (oportunidade, não obrigação).

### 2.6 `section#cta.cta` — chamada final (index.html:947-970)

| Campo | Texto atual | Origem | Tipo | Limite | Editável | Obs. |
|---|---|---|---|---|---|---|
| Kicker | Diagnóstico grátis | index.html:949 | rótulo | 24 | Sim | 12px caixa alta (bundle.css:2211) |
| Título (H2) | Vamos fazer o cliente achar você primeiro? | index.html:950 | H2 | 60 (comp. 42) | Sim | clamp(32-64px) em `max-width: 780px` (2186, 2220-2228) |
| Subtítulo | Mande uma mensagem e a gente olha o seu Google, o seu Instagram e o seu site, e responde com o que mu… (142) | index.html:951 | parágrafo | 180 | Sim | `max-width: 46ch` (2230-2236) |
| Interruptor: rótulo | Modo grande empresa | index.html:955 | rótulo | 22 | Sim (lim.) | `.bt-switch__txt` 16px (botoes.css:162) |
| Interruptor: estado | desligado / ligado | index.html:955; **JS** botoes.js:21 | microcopy | — | Não | trocado por JS |
| Botão | Falar no WhatsApp agora | index.html:960 | CTA WA | 28 | Sim (lim.) | pílula com ícone, clamp(16-19px) (2239-2253). `data-wa data-origem="cta-final" data-modo-link` |
| Msg WA (desligado) | Olá! Vim pelo site da Amarus Freire e quero tirar meu projeto do papel. (71) | index.html:957 | msg WA | 120 | Sim | o JS guarda o href original (botoes.js:15) |
| Balão (desligado) | Oi! Quero tirar meu projeto do papel. (37) | index.html:959 | balão | 60 | Sim | balão `max-width: min(300px,80vw)` (botoes.css:37); o JS lê o texto original (botoes.js:16). Mesmo texto é o padrão `balao` de gerar.mjs:52 |
| Msg WA (ligado) | Olá! Liguei o modo grande empresa no site da Amarus Freire e quero tecnologia de grande empresa no me… (111) | **JS** botoes.js:7 | msg WA | 120 | Sim | **só existe no JS** → build precisa injetar como `data-*` |
| Balão (ligado) | Oi! Quero o modo grande empresa ligado aqui. (44) | **JS** botoes.js:8 | balão | 60 | Sim | idem |
| Nota | Conversa grátis no WhatsApp → proposta com preço e prazo → você acompanha tudo por um link (90) | index.html:968 | texto | 110 | Sim | mono 12px, .06em (2286-2292); setas "→" fazem parte do texto |

`data-reveal style="--i:N"` (entrada escalonada, js/cta.js) não editável.

### 2.7 Rodapé
Ver 1.3 (compartilhado).

---

## 3. SEO da home (`<head>`, index.html:4-133)

| Campo | Valor atual | Linha | Comp. | Limite sugerido | Editável | Obs. |
|---|---|---|---|---|---|---|
| `<title>` | Amarus Freire \| Marketing Digital e Sistemas Web em Goioerê, PR | 8 | 63 | 60-65 | Sim | igual ao `og:title` |
| meta description | Sistemas web, marketing digital e automações sob medida para pequenas e médias empresas em Goioerê e… | 9-10 | **172** | 155-160 | Sim | já passa do que o Google mostra |
| robots | index, follow | 11 | — | — | Não | |
| google-site-verification | iimR9e2N0FrpIn55ejlgdqJ0-tsZf3bvxD4OYOAsFbM | 12 **e 46** | — | — | Não (config) | **duplicada** |
| canonical | https://amarusfreire.com.br/ | 13 | — | — | Não (derivado da URL) | |
| GA4 | G-6SG0ZPD6FY | 16, 22 | — | — | Global (config) | também em comecar-projeto (carregado no `load`) |
| theme-color | #03060B | 7 | — | — | Não | |
| favicon | favicon.svg | 24 | — | — | Não | |
| og:type / og:site_name / og:locale | website / Amarus Freire / pt_BR | 29-31 | — | — | Global | |
| og:title | Amarus Freire \| Marketing Digital e Sistemas Web em Goioerê, PR | 32 | 63 | 60-90 | Sim (padrão = title) | duplicado do title |
| og:description | Sistemas web, marketing digital e automações sob medida para pequenas e médias empresas em Goioerê e… | 33-34 | 145 | 200 | Sim | 3ª variação do mesmo texto |
| og:url | https://amarusfreire.com.br/ | 35 | — | — | Não (derivado) | |
| og:image | https://amarusfreire.com.br/imagens/og-home.jpg (1200×630) | 36-38 | — | — | Sim (imagem) | print da abertura da página (commit 50353a0); largura/altura fixas no HTML |
| twitter:card | summary_large_image | 41 | — | — | Não | |
| twitter:title | Amarus Freire — Marketing Digital e Sistemas Web em Goioerê, PR | 42 | 63 | 70 | Sim (padrão = title) | usa "—" em vez de "\|" (difere do title/og) |
| twitter:description | Sistemas web, marketing digital e automações sob medida para pequenas e médias empresas em Goioerê e região. | 43-44 | 110 | 200 | Sim | 4ª variação |
| twitter:image | = og:image | 45 | — | — | Não (derivado) | |
| Preload LCP | hero-mesa/video/1-cima.webp | 51 | — | — | Não | ligado à imagem do hero |

**JSON-LD** (index.html:66-88), um objeto:
- `@context`: https://schema.org
- `@type`: ProfessionalService
- `name`: Amarus Freire
- `description`: "Sistemas web, marketing digital e automações sob medida para pequenas e médias empresas." (88 car. — 5ª variação; difere da meta description)
- `url`: https://amarusfreire.com.br/
- `email`: contato@amarusfreire.com.br (= rodapé)
- `telephone`: +5544920011084 (= WhatsApp)
- `areaServed`: "BR" (diverge do FAQ "raio de 70 km" e de gerar.mjs:511-514, que lista 16 cidades + "Noroeste do Paraná")
- `address`: PostalAddress — addressLocality Goioerê, addressRegion PR, addressCountry BR
- `sameAs`: instagram.com/amarus_freire, www.tiktok.com/@amarus_freire, facebook.com/profile.php?id=61594200395837

Diferenças com o JSON-LD das páginas de serviço (gerar.mjs:516-526, `ORG_LD`): lá `@type: ['Organization','ProfessionalService']`, tem `@id` (`https://amarusfreire.com.br/#organizacao`) e `logo` (`/imagens/logo.svg`), sem `sameAs` nem `description`. A home não tem `@id` → as páginas de serviço referenciam uma organização que a home não declara. Recomendo um único bloco "organização" gerado de `site.yml`.

---

## 4. Não editável (fica fora do painel)

- **Portal no A** (index.html:89-186 + js/portal-a.js): letras de "AMARUS FREIRE" são vetores SVG desenhados à mão e animados letra a letra; logo em path; geometria (`LW = 582.77`, portal-a.js:56). Trocar o nome exigiria redesenhar.
- **Hero da mesa**: vídeos/imagens renderizados no Blender com quadros contados (`primeiroQuadro: [180, 284]`, `fps: 30`, hero-videos.js:50-58); enquadramento do holograma medido no vídeo (holograma.js:38-42, 91). Trocar mídia = novo render + ajuste de código.
- **Holograma 3D** (js/holograma.js, three.js/WebGL): canvas, linhas SVG, pulsos; `ORDEM` dos temas (66) presa aos `data-tema` e aos ids das frentes.
- **Atributos de comportamento**: `data-hs`, `data-tema`, `data-reveal`, `data-faq-item`, `data-rolagem`, `data-entra`, `data-palco`, `data-inclina`, `data-filme`, `data-fotos`, `data-foto`, `data-opcao`, `data-selo`, `data-tempo`, `data-pausa`, `data-tela-cheia`, `data-modal`, `data-wa-alvo`, `data-wa-balao`, `data-wa-rotulo`, `data-modo-*`, `data-wa`, `data-origem`, `?origem=`; estilos inline `--d`, `--rot`, `--giro`, `--pos`, `--prop`, `--de`, `--ate`, `--i` (recortes e atrasos de animação; no máximo "campo avançado" para `--pos`).
- **Decorativos aria-hidden**: números 01/02/03 (holograma e dores), "Role para ver", "Role para explorar", "Escolha o que assistir", grade de posts "PROMO!!!/BOM DIA/OFERTA/?/10%", SERP falsa com estrelas, "↻", "SALVE!", glifo "</>" do cursor, faixas do preloader.
- **Microcopy gerada por JS**: "Pausar/Tocar", "Tela cheia/Fechar", tempo "0:00 / 0:15", "Enviando…", "Abrindo o WhatsApp", diálogo de foto ampliada, "ligado/desligado", ano do copyright, contador do preloader.
- **Marca**: logoBranca.webp, nomeLogo.webp, favicon.svg, cores/tema.
- **Config técnica**: GA4, verificação do Google, robots, canonical, preloads, versões `?v=`.

Textos de animação que **poderiam** ser editáveis com limite: nomes gigantes das frentes (≤10 car., uma palavra, `data-texto` gerado junto), nomes/frases do holograma (≤12 / ≤55), frase de abertura do hero (≤45, com destaque), títulos das dores (≤60).

---

## 5. Riscos e dúvidas

1. **Textos que só existem em JS** (o build terá de injetar no HTML/atributos):
   - `js/botoes.js:6-8` — número, mensagem e balão do "Modo grande empresa ligado".
   - `js/aviso.js:18-22` — texto do aviso, botão e chave do localStorage.
   - `js/solucoes.js:130` — número do WhatsApp fixo na troca de aba (mensagens vêm de `data-wa-msg`, ok).
   - `js/preloader.js:57-79` — textos da Persiana (outras páginas).
   Sugestão: o build escreve `data-msg-ligado`/`data-balao-ligado` no interruptor, `data-numero` global, e o aviso vira partial HTML (ou `window.SITE = {...}` gerado).
2. **Número do WhatsApp em 13+ lugares** (HTML, 2 JS, dados-servicos.js, JSON-LD com outro formato `+55…`, rótulo "(44) 92001-1084"). Um campo global com três saídas: `wa.me` (só dígitos), `telephone` (+E.164) e rótulo formatado.
3. **Duplicações dentro da seção Soluções**: para a 1ª opção de cada frente a mensagem aparece em 4 lugares (`data-wa-msg`, `href` codificado, texto do balão, rótulo `(Nome)`); `data-wa-nome` = `v4-op__nome`; `data-tipo` do 1º filme = selo estático; `data-t` ↔ "0:0X" ↔ aria-label; `data-texto` = texto do H3. Tudo deve sair de um campo só no template.
4. **Imagens com convenção de nome**: miniaturas/fotos usam `-960.webp` e o ampliador troca para o arquivo sem sufixo (solucoes.js:413). Upload pelo CMS precisa gerar as duas versões (ou desativar a troca).
5. **Depoimentos**: a lista só comporta 1 item hoje (trilho nowrap + overflow hidden, sem testimonials.js). Adicionar um 2º exige CSS/JS de carrossel ou grade.
6. **bundle.css foi remendado à mão**: o trecho "motion.css" (bundle.css:2701-2782) não tem arquivo de origem (`css/motion.css` não existe; as classes `mo-on` não são usadas por nenhum JS atual), e `.pain-busca`/`.pain-serp` e `.faq__answer a` foram colados no fim (2784-2815) em vez de dentro das seções (eles existem em pain.css:382+ e faq.css:132). O comentário (index.html:58-61) manda reconcatenar os arquivos; isso funciona, mas a ordem muda. Qualquer limite de layout deste inventário foi lido do **bundle.css**, que é o que a home carrega.
7. **Nav/rodapé copiados à mão** em index, quem-somos, projetos, 404 e gerar.mjs (5 cópias). Inconsistências já presentes: `id="contato"` vs `id="rodape"`; `<h2>` vs `<p role="presentation">` no SALVE!; menu "Contato" → `#contato` quebrado nas páginas geradas de serviço e no 404; logo da home com `src` relativo.
8. **Preços no FAQ** (R$ 490 / 1.500 / 1.900, index.html:819) duplicados de `servicos/dados-servicos.js`; o aviso diz que valores podem mudar → risco de divergência. Ideal: o FAQ ler os preços da coleção de serviços (`{{ preco "google-business" }}`).
9. **Estatística do canal do Luiz** em 3 formas ("700 mil", "700 mil+", "707,8 mil") e também como imagem (print do painel). Decidir uma fonte.
10. **Nomes divergentes do mesmo cliente**: "Lute Sistemas & Segurança" (depoimento, 785) vs "Lute Segurança e Automação" (alts, 549) e "LUTE Segurança e Automação" (dados-servicos.js:537).
11. **SEO**: 5 variações da descrição (meta 172 car. — acima do recomendado; og 145; twitter 110; JSON-LD 88); twitter:title usa "—" e og/title usam "|"; verificação do Google duplicada (12 e 46); TikTok com e sem `www` (84 vs 1008); rótulo do Facebook "amarus_freire" não bate com a URL `profile.php?id=…`; `areaServed` "BR" na home vs lista de cidades nos serviços; home sem `@id`/`logo` no JSON-LD.
12. **Rich text mínimo necessário**: destaque em "grande ideia" (span), links dentro das respostas do FAQ, "Amarus **Freire**" no preloader. Usar markdown restrito (negrito/link) e converter no build.
13. **Marcação "?origem="/`data-origem`** e o evento GA `click_whatsapp` (solucoes.js:626-632, só na home, `pagina: '/'` fixo) — não expor no painel, mas o build deve preservar ao gerar CTAs.
14. **Ordem/quantidade fixas por design**: 3 temas no holograma (ligados ao 3D), 3 dores (alternância flip), 3 frentes × 3 opções × 3 quadros × 3 fotos (layout de colagem por `nth-child`), 4 tarefas no cartão 1. O CMS deve travar `min=max` nessas listas.
15. **Arquivos JS órfãos** (testimonials.js, offer.js, results.js, hero-mesa.js) e CSS de seções antigas no bundle (hero, offer, process, results, testimonials__card) — não afetam a home, mas confundem quem for montar os templates.
