# Inventário de conteúdo editável: seção Serviços

Escopo: `/servicos/` (índice), `/servicos/{software,marketing,automacao}/` e as 24 páginas de serviço, mais `404.html` e `sitemap.xml`. Todas saem de `servicos/gerar.mjs` (1.695 linhas). Os dados vêm de `servicos/dados-servicos.js` (1.163 linhas). Também entram `telas-automacao.mjs`, `telas-marketing.mjs`, `telas-software.mjs`, `ctas.mjs` e `ctas-servicos.mjs`.

Levantamento feito só com leitura. As contagens vieram de `node -e` / `require()` sobre o arquivo de dados. O gerador foi rodado uma vez numa **cópia** dentro do scratchpad, nunca no repositório. As 28 páginas e a `404.html` saíram **idênticas** às do repositório (ignorando o `?v=`), e o `sitemap.xml` só mudou no fim de linha (CRLF). Então o gerador está em dia com as páginas publicadas, e regerar não desfaz correções.

Abreviações: `g:` = `servicos/gerar.mjs`, `d:` = `servicos/dados-servicos.js`, `ta:`/`tm:`/`ts:` = `telas-automacao/marketing/software.mjs`. "Comp." = comprimento em caracteres (code points). Faixa = mínimo–máximo entre todos os registros atuais.

---

## A) Esquema dos dados atuais (`dados-servicos.js`)

O arquivo é um UMD: `(function (raiz) { var SERVICOS = {...}; raiz.SERVICOS = SERVICOS; module.exports = SERVICOS })` (d:52, d:1160-1161). Ele é lido de dois jeitos:
- pelo gerador, em Node (`require`, g:28-29);
- **pelo navegador**, em `comecar-projeto/index.html:236` (`<script src="/servicos/dados-servicos.js">`), que o `comecar-projeto/comecar.js` usa como `window.SERVICOS`. Também é carregado por `teste-cta-projetos/` (fora do escopo).

Isso importa para o CMS: se os dados virarem JSON/YAML, o build precisa continuar emitindo um `dados-servicos.js` igual (ou um JSON que o `comecar.js` leia).

### A.1 Chaves de topo

| Chave | Tipo | Valor atual / quantidade | Uso no gerador | Obs. |
|---|---|---|---|---|
| `whatsapp` | string (só dígitos) | `'5544920011084'` | `wa()` g:43, todos os links `wa.me` | Também usado por `comecar.js:266`. O telefone **formatado** "(44) 92001-1084" está fixo no código (g:424, g:787), e o `telephone` do JSON-LD também (g:522). |
| `site` | string URL | `'https://amarusfreire.com.br'` | `SITE` g:31 → canonical, og:url, og:image, JSON-LD, sitemap | Sem barra no fim. |
| `categorias` | array<Categoria> | 3 | ver A.2 | |
| `servicos` | array<Servico> | 24 | ver A.3 | A ordem no arquivo desempata o `peso` (g:87-91). |
| `pacotes` | array<Pacote> | 4 | ver A.4 | |
| `planos` | array<Plano> | 2 | ver A.5 | Só no índice. |
| `compromissos` | array<Compromisso> | 6 | ver A.6 | Só no índice. |
| `depoimentos` | array<Depoimento> | 2 (os 2 são TODO) | ver A.7 | Só no índice. |

Não existem `ofertas`, `site.nome`, `email` nem `endereco` nos dados. Tudo isso está fixo no gerador (seção B).

### A.2 Categoria (3 registros: d:62-137)

| Campo | Tipo | Obrig.? | Exemplo real | Comp. atual | Onde é usado (g:) |
|---|---|---|---|---|---|
| `id` | enum string `software`/`marketing`/`automacao` | sim | `'software'` | 8–9 | `urlCategoria` 84; chave de `CARTAZ_CATEGORIA` 1278-1282 (**sem fallback: id novo quebra** em 1312); `CTA_ESPECIAL['cat:'+id]` 803-806, 1338, 1341; `tipoFinal` 69-72; `telaObra(i, tipo)` 608-611, 1336; classe `pg--<id>` 1343; sitemap 1682; nome do OG `og-<id>.jpg` 270-271 |
| `nome` | string | sim | `'Software'` | 8–9 | `frente__nome` 1065; `cartaz__fundo` (palavra gigante de fundo) 1312/996; H2 oculto 1322; "Como fazemos *nome*." 1336 (em minúsculas); "Pacotes com *nome*." 1337; `placa__cat` 970; migalhas 1287/1476; `category` do Service LD 553; OfferCatalog 1044; vizinho "Voltar" 1594; `msgCategoria` 97; letra desenhada do cartaz de serviço sem `TITULO_SERVICO` 884 (hoje só `trafego-pago`) |
| `numero` | string de 2 dígitos | sim | `'01'` | 2 | `frente__num` 1064 |
| `frase` | string | sim | `'Sites e sistemas com cara de empresa grande.'` | 44–54 | `frente__frase` 1066; `comecar.js:133` |
| `titulo` | array<string> (3 linhas) | — | `['Software sob medida','para quem cansou','de improviso.']` | 3 linhas, 8–19 cada | **NÃO USADO** (sobra do layout antigo) |
| `intro` | string | — | `'Site que vende, sistema que organiza…'` (128) | 128–154 | **NÃO USADO** |
| `etapas` | objeto com 4 chaves fixas `diagnostico`,`estrategia`,`desenvolvimento`,`otimizacao` → string | sim (as 4) | `diagnostico: 'Entendemos como sua empresa vende…'` | 80–104 | `blocoEtapas` 1336 → `pilha__texto` 650 (ou `etapa__texto` 671 se não houver `etapasDetalhe`) |
| `etapasDetalhe` | objeto `{<etapa>: {tag: string, itens: string[]}}` | opcional (g:640 usa `{itens: []}` se faltar a etapa; g:667 troca pela lista simples se faltar tudo) | `diagnostico: { tag: 'Onde tudo começa a fazer sentido', itens: [4] }` | tag 17–37; itens 4 por etapa, 16–34 cada | `listaEtapasEmpilhada` 637-657 (tag 648, itens 649) |
| `seo.title` | string | sim | `'Software sob medida em Goioerê, PR \| Sites, sistemas e 3D \| Amarus Freire'` | 73–84 | `<title>`, og/twitter 280/313/320; `CollectionPage.name` 1297 |
| `seo.description` | string | sim | `'Sites, sistemas web por assinatura, sites 3D…'` | 158–190 | meta description, og/twitter 281/314/321; `CollectionPage.description` 1298 |

### A.3 Serviço (24 registros: d:142-1062)

| Campo | Tipo | Obrig.? | Exemplo real | Comp. atual | Onde é usado (g:) |
|---|---|---|---|---|---|
| `id` | string slug (sem acento) | sim | `'sistemas'` | 5–18 | URL `urlServico` 83; pasta `escrever` 1621; `data-id` 917/1329; `view-transition-name: sv-<id>` 890/920/1514; chaves dos mapas fixos `CTA_ESPECIAL`, `CTA_NOVO`, `CANTO_SERVICO`, `TITULO_SERVICO`, `HORA_SERVICO`, `TELA_SERVICO`, `COLAGEM`, `CURTO`, `SERVICOS_3D`, `AUTOMACAO`/`MARKETING`/`SOFTWARE`; OG `og-<id>.jpg` 270-271; sitemap 1683; referências em `pacotes.servicos`, `combinaCom`, `planos.servico`, `depoimentos.servico`; `comecar.js` (ver F) |
| `categoria` | enum (id de categoria) | sim | `'software'` | — | `daCategoria` 87-91; `urlServico` 83; `cat()` 553/1471; `tipoFinal` 1589; `placa__cat` 970; classe 1602 |
| `nome` | string | sim | `'Sistemas web por assinatura'` | **5–31** | linha da lista 920; stories do celular 971; H1 do hero padrão 1514 (`t-mega--longo` se >18); palavra grande do cartaz quando não há `TITULO_SERVICO` 884 (só `trafego-pago`); `msgServico` 96; balão 907/1520; Service LD `name`/`serviceType` 549-550; OfferCatalog 1051; ItemList 1303; migalhas 1476; pacotes 688/738; "Combina com" 1569; vizinhos 1593/1595; legenda do visor 1331; prévia da frente 1070; depoimentos 1241-1242; capa de texto 254; texto do CTA final 1589; fallback do `CURTO` 945 |
| `selos` | array<enum `'prioridade'`\|`'novo'`> | sim (pode ser `[]`) | `['prioridade']` | 0–2 itens | `linha__selos` 916; `sv-hero__selos` 1502/1513 (só no hero padrão). Rótulos fixos: "Mais pedido" / "Novo" |
| `peso` | número 0–3 | sim | `3` | valores 3,2,1,0 | ordem 90; `linha--p<peso>` 917; celular do índice só mostra `peso>0` 1021-1022; prévia da frente `peso>0` 1061; ordem do cartaz da categoria 1313-1315; `comecar.js:132` |
| `resumo` | string | sim | `'O sistema da sua empresa, do seu jeito, por um valor mensal.'` | 48–62 | `linha__resumo` 921; `title` do chip em `comecar.js:138` |
| `promessa` | string | sim | `'Um sistema feito para a sua rotina, que evolui todo mês…'` | 52–82 | `cartaz__promessa` 904; `sv-hero__promessa` 1515; vitrine do índice 1079/1081/1083 (só `sistemas`, `sites`, `motion`) |
| `paraQuem` | string | sim | `'Para a empresa que roda na planilha…'` | 111–201 | 1532 |
| `problema` | string | sim | `'Sistema pronto obriga você…'` | 133–259 | 1534 |
| `inclui` | array<string> | sim | `['Levantamento da rotina…', …]` | 6–7 itens; item 17–72 | 1542 (numerado 01…) |
| `formatos` | array<{nome: string, texto: string, preco: número}> | opcional (1/24: `sites`) | `{ nome: 'Site institucional', texto: 'Até 6 páginas…', preco: 2400 }` | 2 itens; nome 18–25; texto 53–54; preco 2400–3600 | 1544-1547 |
| `etapas` | objeto com as 4 chaves fixas → string | sim | `diagnostico: 'Acompanhamos um dia da sua operação…'` | 40–88 | `blocoEtapas` 1550 → lista simples 667-673 |
| `demo.tipo` | enum: `sistema`,`projetos`,`cena-3d`,`produto-3d`,`landing`,`loja`,`video`,`feed`,`pauta`,`marca`,`funil`,`campanha`,`mapa`,`criativos`,`fluxo` | sim | `'sistema'` | — | `capaDesenho` 157-256 (desenho em HTML quando não há foto); classe `capa--<tipo>` 260; `cena-3d` liga o three.js, o canvas e o módulo 1462/1478/1600/1603 |
| `demo.variante` | string | opcional | `'ordens'` | `sistema`: ordens/dashboard/plataforma (só `plataforma` tem desenho próprio, g:161); `fluxo`: whatsapp/leads/integracoes/n8n/processos/notificacoes/apis (`FLUXOS` 147-155) | 161, 243 |
| `preco.inicial` | número (R$) | sim | `590` | 390–12.900 | `precoTexto` 102-110 e tudo que mostra preço (903, 922, 972, 1070, 1079-1086, 1557); `ofertaLD` 533-536; OfferCatalog 1049; `somaSeparados` 119-127 |
| `preco.recorrente` | bool | sim (falsy = único) | `true` | 4 `true` (sistemas, gestao-redes, criacao-conteudo, trafego-pago) | `/mês` 104; `unitCode MON` 538; `somaSeparados` 123 |
| `preco.periodo` | `'mes'` \| `null` | — | `'mes'` | — | **NÃO USADO** (a regra é só `recorrente`) |
| `preco.unidade` | string | opcional (5) | `'por vídeo de até 30 s'` | 5 serviços | linha de apoio 106; vitrine 3D 1086 |
| `preco.implantacao` | número | opcional (1: sistemas, 2900) | `2900` | — | 107; `somaSeparados` 123 |
| `preco.mensalidade` | `{valor: número, rotulo: string}` | opcional (14) | `{ valor: 149, rotulo: 'manutenção e hospedagem' }` | valor 89–490 | 108; `somaSeparados` 124 |
| `foto` | `{base: string, largura: número, alt: string}` | opcional (10/24) | `{ base: 'sites', largura: 720, alt: 'Site da AF Arquitetura aberto no celular' }` | alt 39–126 | `foto()` 137-145 → `/quem-somos/img/servicos/<base>-400` e `-<largura>` (.avif e .webp), altura = largura × 1,25 |
| `combinaCom` | array<id de serviço> | sim | `['dashboards','automacao-whatsapp','processos-internos']` | 3 em todos | 1569 (`svc(id)` sem checagem: um id inválido quebra o build) |
| `perguntas` | array<{p: string, r: string}> | sim | `{ p: 'Quantos usuários posso ter?', r: 'O plano inicial cobre até 5 usuários…' }` | 3–4 por serviço; p 15–50; r 44–177 | FAQ 1578-1581 (`todo()` pinta "TODO: confirmar…" de amarelo, 1503); FAQPage LD 1496 (tira o TODO) |
| `seo.title` | string | sim | `'Sistema web por assinatura em Goioerê, PR \| Amarus Freire'` | 54–78 | 280/313/320; WebPage LD 1487 |
| `seo.description` | string | sim | `'Sistema sob medida para pedidos…'` | 111–186 | 281/314/321; WebPage LD 1488; Service LD `description` 551 |

**Serviços por categoria** (ordem de exibição = peso desc., empate pela ordem no arquivo):
- **software (8)**: sistemas (p3, prioridade), sites (p3, prioridade), sites-3d (p2, novo), produtos-3d (p2, novo), landing-pages (p1), dashboards (p1), plataformas (p1), ecommerce (**p0**)
- **marketing (9)**: motion (p3, prioridade+novo), motion-3d (p2, novo), gestao-redes, criacao-conteudo, identidade-visual, estrategia-digital, trafego-pago, google-business, criativos (todos p1)
- **automacao (7)**: automacao-whatsapp, automacao-leads, integracoes, fluxos-n8n, processos-internos, notificacoes, integracao-apis (todos p1)

Total: 24 serviços. Páginas: 1 + 3 + 24 = 28. Sitemap: 32 URLs.

Início de cada registro no arquivo: sistemas d:146 · sites 185 · sites-3d 229 · produtos-3d 268 · landing-pages 305 · dashboards 343 · plataformas 381 · ecommerce 419 · motion 459 · motion-3d 497 · gestao-redes 535 · criacao-conteudo 573 · identidade-visual 611 · estrategia-digital 649 · trafego-pago 687 · google-business 724 · criativos 761 · automacao-whatsapp 800 · automacao-leads 838 · integracoes 876 · fluxos-n8n 914 · processos-internos 952 · notificacoes 989 · integracao-apis 1026.

`peso: 0` (hoje só `ecommerce`) **não esconde o serviço**. A página continua gerada, aparece na lista da categoria, conta no "08 serviços", entra no OfferCatalog/ItemList do JSON-LD, no sitemap, no cartaz da categoria e no `comecar.js`. Ele só sai do celular de stories do índice e da prévia da frente.

### A.4 Pacote (4 registros: d:1067-1100)

| Campo | Tipo | Obrig.? | Exemplo | Comp. | Uso (g:) |
|---|---|---|---|---|---|
| `id` | slug | sim | `'presenca'` | 8–11 | âncora `#pacote-<id>` 730; `data-origem` 746; mapa fixo `CAPA_PACOTE` 708 (escolhe a capa: presenca→sites, crescimento→trafego-pago, operacao→sistemas, impacto-3d→sites-3d; senão o 1º serviço) |
| `nome` | string | sim | `'Presença'` | 8–11 | `oferta__nome` 735; botão "Quero o *nome*" 746 |
| `frase` | string | sim | `'Para ser encontrado e levado a sério.'` | 37–55 | 736 |
| `servicos` | array<id de serviço> | sim | `['sites','google-business','identidade-visual']` | 3–4 | links 738; `somaSeparados` 701; filtro por categoria 1288; `comecar.js:90-96` |
| `preco.inicial` | número | sim | `4490` | 3.490–10.900 | 742; economia 703; selo "Menor entrada" 706 |
| `preco.mensal` | número | sim | `149` | 149–890 | 743; economia 703 |
| `mensagem` | string (WhatsApp) | sim | `'Olá! Vi o pacote Presença (site, Google Business e identidade visual)…'` | 110–122 | `wa()` 746 |

Relação com os serviços: o preço do pacote é **fixo**, digitado à mão. Só o "separados" é derivado de `somaSeparados(p.servicos)` (g:119-127):
- serviço recorrente: `inicial` soma no mensal e `implantacao` no único;
- serviço de pagamento único: `inicial` soma no único e `mensalidade.valor` no mensal.

A economia do 1º ano e o % são derivados (g:700-705). Os selos "Menor entrada" e "Maior economia" também (706-707, 726-727). Valores de hoje: presenca 28%, crescimento 5%, operacao 16%, impacto-3d 9%. No `impacto-3d` o mensal do pacote é igual à soma (199 = 199) e mesmo assim aparece riscado: "+ R$ 199/mês ~~R$ 199/mês~~".

Na página de categoria entram os pacotes que têm **algum** serviço dela (1288). O índice mostra os 4 (1113).

### A.5 Plano (2 registros: d:1105-1138; só no índice)

| Campo | Tipo | Obrig.? | Exemplo | Comp. | Uso (g:) |
|---|---|---|---|---|---|
| `id` | slug | sim | `'manutencao-site'` | 15–18 | `data-origem plano-<id>` 1127 |
| `nome` | string | sim | `'Manutenção de site'` | 18–21 | 1122; etiqueta do tíquete 1127 |
| `frase` | string | sim | `'Seu site no ar, seguro e atualizado…'` | 59–72 | 1123 |
| `inclui` | array<string> | sim | 6 itens | item 27–60 | 1126 (troca "(TODO: confirmar)" por marcador amarelo) |
| `preco` | `{inicial, recorrente, periodo, implantacao?}` | sim | `{ inicial: 149, recorrente: true, periodo: 'mes' }` | 149 / 590 | 1118-1125 (sempre mostra "/mês"; "≈ R$ x por dia" = inicial/30) |
| `servico` | id de serviço | — | `'sites'` | — | **NÃO USADO** pelo gerador |
| `mensagem` | string | sim | `'Olá! Quero saber mais sobre o plano…'` | 69–75 | 1127 |

O selo vem da **posição** (g:1119-1121): o último plano ganha "Mais completo" e os outros "Para o seu site".

### A.6 Compromisso (6: d:1143-1150) e A.7 Depoimento (2: d:1154-1157)

| Campo | Tipo | Obrig.? | Exemplo | Comp. | Uso (g:) |
|---|---|---|---|---|---|
| `compromissos[].titulo` | string | sim | `'Você aprova cada etapa'` | 14–25 | 1224 |
| `compromissos[].texto` | string | sim | `'O projeto anda por etapas…'` | 66–102 | 1225 |
| `compromissos[].todo` | bool | sim | `true` | 3 `true` | 1225 (põe "TODO: confirmar" visível) |
| `depoimentos[].texto` | string | sim | `'TODO: inserir depoimento real'` | 29 | 1241 (só aparece se `nome` estiver preenchido) |
| `depoimentos[].nome` | string | sim | `''` | 0 | 1241-1242 (vazio = texto fixo "Espaço reservado…" + TODO) |
| `depoimentos[].cargo` | string | sim | `''` | 0 | 1242 |
| `depoimentos[].servico` | id de serviço | sim | `'gestao-redes'` | — | 1241-1242 (`svc(id).nome`, quebra se o id não existir) |

---

## B) Textos fixos no código que aparecem na página

Critério para "Editável":
- **Sim**: texto de marketing, CTA, lede ou rótulo que o dono vai querer trocar.
- **Talvez**: parâmetro de layout, ou texto acoplado a um desenho.
- **Não**: mockup/demonstração animada com estrutura própria (classes, números que batem com barras e gráficos, posições `--x/--y`, horários que contam uma história com o CSS). Transformar isso em formulário de CMS custaria muito e quebraria fácil. O recomendado é deixar no código e, no máximo, expor um JSON "avançado".

### B.1 Comuns a todas as páginas (gerar.mjs)

| Campo | Texto atual | Origem | Tipo | Limite | Editável | Obs. |
|---|---|---|---|---|---|---|
| Balão padrão do botão WhatsApp | Oi! Quero tirar meu projeto do papel. | g:52 | string | 45 | Sim (global) | Aparece no balão animado do botão 14 |
| Rótulo padrão do botão final | Pedir orçamento | g:73 | string | 24 | Sim (global) | |
| Status do botão "build" | pronto para compilar / build ok · 100% | g:78 | string | 24 cada | Não | Parte da animação |
| Mapa do botão "fluxo" | você / bot / cliente | g:76 | string | 8 cada | Não | Desenho |
| Mensagem WA de serviço | Olá! Vi a página de ${nome} no site da Amarus Freire e quero pedir um orçamento. | g:96 | modelo | 200 | Sim (modelo global com {nome}) | Hoje dá 78–104 |
| Mensagem WA de categoria | Olá! Vi os serviços de ${nome} no site da Amarus Freire e quero pedir um orçamento. | g:97 | modelo | 200 | Sim | |
| Mensagem WA geral (índice) | Olá! Vi a página de serviços da Amarus Freire e quero pedir um orçamento para a minha empresa. | g:98 | string | 200 | Sim | |
| Mensagem WA do rodapé | Olá! Vim pelo site da Amarus Freire e quero conversar sobre um projeto. | g:99 | string | 200 | Sim (global do site) | |
| Preço: "a partir de" | a partir de | g:114, 691, 903, 922, 972, 1124, 1557 | string | 14 | Talvez | Repetido em 7 lugares |
| Preço: apoio implantação | + R$ x de implantação | g:107 | modelo | — | Não | Derivado |
| Preço: apoio mensalidade | + R$ x/mês de ${rotulo}, opcional | g:108 | modelo | — | Não | O texto editável é o `rotulo` (dado) |
| Menu: links | Serviços · Projetos · Quem somos / Início · Quem somos · Serviços · Caso real · Contato · Nossos projetos | g:378-398 | strings | — | Não (menu global) | Igual ao das outras páginas; o ideal é vir de um `site.yml` comum |
| Menu: WA "Agendar conversa" | Olá! Quero agendar uma conversa com a Amarus Freire. / Agendar conversa | g:400 | string | 200 / 20 | Sim (global) | |
| Menu: "Começar projeto" | Começar projeto | g:401 | string | 20 | Sim (global) | |
| Rodapé: SALVE! | SALVE! | g:413 | string | 8 | Não | Peça gráfica |
| Rodapé: redes | @amarus_freire · (44) 92001-1084 · amarus_freire · amarus_freire + URLs | g:416-436 | strings | — | Sim (global) | Telefone e URLs fixos |
| Rodapé: chamada | Vamos construir o próximo passo do seu negócio? / Chama no WhatsApp ou manda um e-mail. | g:442-443 | string | 60 / 50 | Sim (global) | |
| Rodapé: e-mail | contato@amarusfreire.com.br | g:447 | string | — | Sim (global) | Repete no ORG_LD g:523 |
| Rodapé: nav e botão | Serviços · Projetos · Quem somos · Começar projeto · Falar com a gente | g:452-457 | strings | 20 | Não (global) | |
| Copyright | © 2026 Amarus Freire · Goioerê, PR. Todos os direitos reservados. | g:459 | string | 80 | Talvez | O ano é trocado por JS (servicos.js:496) |
| Pular para o conteúdo | Pular para o conteúdo | g:478 | string | — | Não | Acessibilidade |
| Nota das etapas | Pagamento em parcelas ligadas às etapas: parte no início, parte na entrega. | g:674 | string | 90 | Sim (global) | Aparece em categorias e serviços |
| Ficha do CTA final | WhatsApp (44) 92001-1084 · Resposta: em poucas horas, em horário comercial · Onde: Goioerê, PR, e região | g:786-790 | strings | 40 cada | Sim (global) | |
| CTA "forja" | Pedir orçamento → / Resposta em poucas horas, em horário comercial | g:834, 838 | string | 24 / 60 | Sim (global) | |
| Teaser do montador | Em breve: monte seu próprio pacote, serviço por serviço, e veja o total na hora. | g:716 (e 773, código morto) | string | 100 | Sim | Só no índice (`teaser: true`) |
| Dica do carrossel | Role para ver os N → | g:715 | modelo | — | Não | Derivado |
| Selos de pacote | Menor entrada / Maior economia | g:726-727 | string | 16 | Talvez | Calculados |
| Economia | **R$ x** a menos no primeiro ano (n%) | g:745 | modelo | — | Não | Derivado |
| "separados" | separados | g:741 | string | — | Não | |
| Selos de serviço | Mais pedido / Novo | g:916, 1502 | string | 14 | Talvez | Rótulos de `selos` |
| ORG_LD / AREA | 16 cidades + "Noroeste do Paraná", telefone, e-mail, endereço Goioerê/PR | g:511-526 | dados | — | Sim (global, em `site.yml`) | JSON-LD |
| Descrição da oferta no LD | Preço inicial. O valor final depende do escopo do projeto. | g:539 | string | 120 | Talvez | |
| Aviso | `<script src="/js/aviso.js">` | g:489 | — | — | Flag | "Site em construção". Um booleano no painel seria útil |

### B.2 Índice `/servicos/` (`paginaIndice`, g:1020-1261)

| Campo | Texto atual | Origem | Tipo | Limite | Editável | Obs. |
|---|---|---|---|---|---|---|
| Cartaz: letra desenhada | Tudo o que sua empresa precisa para | g:1171 | string | 40 | Sim | Animada letra a letra (`letras()`), Pinyon Script |
| Cartaz: palavra grande | avançar. | g:1171 | string | 12 | Sim | Anton, `font-size: min(200vw/nº de letras, 44vh)` |
| Cartaz: fundo | Amarus | g:1171 | string | 10 | Talvez | Script gigante, `nowrap` |
| Cartaz: atalhos (voos) | sites, sistemas, motion, [automacao-whatsapp → "Automação"], trafego-pago, [sites-3d → "3D"] | g:1172 | lista de ids + rótulo | 6 itens; rótulo 16 | Sim (lista de ids) | **`svc(id)` sem checagem: um id inativo quebra o build** |
| Cartaz: canto | Sites / Sistemas / Vídeo / Automação | g:1173 | 4 strings | 28 cada | Sim | Mono 13px em caixa alta |
| Cartaz: botão | Pedir orçamento no WhatsApp | g:1007 | string | 30 | Sim | |
| Cartaz: seta | Ver tudo o que fazemos (→ #frentes) | g:1174 | string | 28 | Sim | |
| Parâmetros mortos | `rotulo: 'Serviços'`, `apartir: 'R$ 149/mês'` | g:1171-1173 | — | — | — | Não usados por `blocoCartaz` |
| Celular stories | Patrocinado / amarusfreire / Pedir este no WhatsApp / Enviar mensagem / Serviço anterior / Próximo serviço | g:979-985 | strings | — | Não | Mockup |
| Frentes: título | Três frentes. / Uma equipe só. | g:1181 | 2 linhas | 18 cada | Sim | `t-xl` |
| Frentes: lede | O site traz o cliente, o vídeo segura a atenção, a automação responde e o sistema organiza. Tudo feito… (141) | g:1182 | string | 160 | Sim | 38ch |
| Frentes: contador | NN serviços | g:1067 | modelo | — | Não | |
| Vitrine: título | Onde a gente joga mais forte | g:1092 | string | 32 | Sim | 12ch |
| Vitrine 01 | nome "Sistemas por assinatura", palavra "Organiza.", link "Ver como funciona", cores #155EE7/#D9E6FF/#03060B | g:1079-1080 | objeto | nome 26, palavra 12, link 28 | Sim (lista "destaques": serviço, nome, palavra, link, cores, mídia) | `frase` e `preco` vêm de `sistemas` |
| Vitrine 02 | "Sites com manutenção mensal", "Convence.", "Ver sites que já fizemos", imagem `/projetos/img/capa-af-arquitetura.webp` + alt | g:1081-1082 | objeto | idem | Sim | Mídia fixa de Projetos |
| Vitrine 03 | "Vídeos motion", "Prende.", "Ver os vídeos", vídeo `motion-reel-01` + alt "Exemplo de vídeo motion: texto e marca em movimento" | g:1083-1084 | objeto | idem | Sim | O vídeo não existe em `midia/`, cai no desenho |
| Vitrine 04 | "A dupla 3D", "Impressiona.", frase "Sites que o cliente atravessa e produtos que ele gira na mão. O que as marcas grandes fazem, no tamanho da sua." (107), rótulos "Sites 3D imersivos" / "Produtos em 3D" | g:1085-1087 | objeto | frase 120 | Sim | Frase fixa, não vem dos dados |
| Ofertas: título | Pacotes prontos / para começar. | g:1113 | 2 linhas | 18 | Sim | |
| Ofertas: lede | Serviços que já funcionam juntos, por menos do que comprados separados. O preço riscado é a soma de cada um. (106) | g:1113 | string | 130 | Sim | 36ch |
| Planos: título | Por mês. / E nunca parado. | g:1195 | 2 linhas | 18 | Sim | |
| Versus | Comprar e largar: Paga tudo de uma vez / O site envelhece / A hospedagem vence / Ninguém atende quando quebra · vs · Pagar por mês: Entrada menor / Tudo funcionando / Segurança em dia / Alguém melhorando o que já é seu | g:1198-1204 | 2 títulos + 2×4 itens | título 20; item 40 | Sim | |
| Plano: selos | Mais completo / Para o seu site | g:1121 | string | 18 | Sim (campo `selo` no plano) | Hoje vem da posição |
| Plano: botão | Quero este plano | g:1127 | string | 20 | Sim | |
| Plano: dia | ≈ R$ x por dia · + R$ x de implantação, uma vez / · sem fidelidade longa **TODO: confirmar** | g:1125 | modelo | — | Sim (frase de condição por plano) | **TODO fixo no código** |
| Confiança: título | Somos novos. / Por isso mostramos tudo. | g:1217 | 2 linhas | 26 | Sim | |
| Confiança: lede | Sem depoimento inventado e sem número de resultado que não dá para provar. Os preços estão aqui… (148) | g:1218 | string | 160 | Sim | |
| Projetos no ar: título | Projetos no ar, para você abrir agora | g:1230 | string | 45 | Sim | |
| Projetos no ar: lista | 4 itens [arquivo, nome, texto, alt]: capa-af-arquitetura "Amarus Freire Arquitetura" "Site de arquitetura e interiores"; capa-af-marcenaria; capa-japa-arte; capa-af-estetica | g:1131-1136 | lista | nome 30, texto 36, alt 140 | Sim (ou referência à coleção de Projetos) | Todos linkam `/projetos/` |
| Depoimento vazio | Espaço reservado para o depoimento real de um cliente de ${nome}. + TODO: inserir depoimento real | g:1241-1242 | modelo | — | Não | Deve sumir quando não houver depoimento |
| Final: título | Manda / mensagem. | g:1144-1145 | 2 strings (também em `data-texto`) | 10 cada | Sim | `conversa__titulo` clamp(64px, 10.4vw, 200px) |
| Final: lede | Quem responde é quem faz o trabalho. Em poucas horas, em horário comercial, você recebe o caminho e o preço por etapa. (115) | g:1147 | string | 130 | Sim | 34ch |
| Final: botão | Começar a conversa | g:1148 | string | 24 | Sim | |
| Final: chat (mockup) | Amarus Freire / Goioerê, PR · responde em poucas horas / 3 mensagens + horários 09:41/09:43 / Mensagem | g:1154-1161 | strings | msg 110 | Talvez | Animado (`--k`). Poderia ser 3 campos de texto |

### B.3 Categorias (`paginaCategoria`, g:1284-1345)

| Campo | Texto atual | Origem | Tipo | Limite | Editável | Obs. |
|---|---|---|---|---|---|---|
| Cartaz script/grande por categoria | software: "Sua empresa merece ir além do" / "possível" · marketing: "Sua marca merece ser" / "lembrada." · automacao: "Menos esforço, mais" / "resultado" | g:1278-1282 | 2 strings × 3 | script 40; grande 12 | **Sim**: passar para a categoria (`cartaz.script`, `cartaz.grande`) | Mapa sem fallback |
| Seta | Ver os N serviços | g:1317 | modelo | — | Não | |
| H2 oculto | Todos os serviços de ${nome} | g:1322 | modelo | — | Não | |
| Etapas: título | Como fazemos / ${nome em minúsculas}. | g:1336 | modelo | — | Talvez | |
| Etapas: lede | As mesmas quatro etapas para qualquer projeto. Você aprova cada uma antes da próxima começar. (93) | g:1336 | string | 110 | Sim (global) | |
| Nomes das etapas | Diagnóstico / Estratégia / Desenvolvimento / Otimização | g:563-568 | 4 strings | 16 | Talvez (global) | As chaves das etapas são fixas |
| Telas das etapas (`telaObra`/`telaPerfil`/`telaFluxo`) | rascunho.pdf, wireframe · v2, oficina.suaempresa.app, "Planilha de OS no Excel", "Cadê o carro do João?", "Ciclo 3 de 5 / 68%", "Post sem padrão", "Esqueci de cobrar"… | g:571-631 | mockup | — | **Não** | Desenho que se monta por etapa |
| Pacotes: título/lede | Pacotes com / ${nome}. · Quando um serviço puxa o outro, sai mais barato contratar junto. O preço riscado é a soma de cada um. (109) | g:1337 | modelo + string | 130 | Sim (global) | |
| CTA final padrão | Qual desses / é o seu? · Se não souber qual escolher, tudo bem. Conta o problema e a gente indica o caminho mais curto e mais barato para resolver. (138) | g:1338 | 2 linhas + string | 14 / 150 | Sim | Hoje **as 3 categorias** usam o CTA especial (cat:marketing m1, cat:software s2, cat:automacao a2) |

### B.4 Página de serviço (`paginaServico`, g:1470-1605)

| Campo | Texto atual | Origem | Tipo | Limite | Editável | Obs. |
|---|---|---|---|---|---|---|
| Hero: botão | Pedir orçamento no WhatsApp (cartaz) / Pedir orçamento (padrão) | g:907, 1520 | string | 30 | Sim (global) | |
| Hero: balão | Oi! Quero um orçamento de ${nome}. | g:907, 1520 | modelo | 60 | Sim (modelo) | Hoje 32–58 |
| Hero: seta | Ver a demonstração | g:908, 1521 | string | 24 | Sim (global) | |
| Atalhos (voos) | Como funciona / Demonstração / Quanto custa / Perguntas | g:880 | 4 strings | 16 | Talvez (global) | Âncoras fixas |
| Para quem é / O que resolve | Para quem é · O que resolve | g:1531, 1533 | strings | 20 | Talvez (global) | |
| Incluso | O que / está incluso. | g:1540 | 2 linhas | — | Talvez | |
| Formatos | Formatos | g:1545 | string | — | Não | |
| Etapas | Como funciona. · Quatro etapas, cada uma com entrega e aprovação. Sem caixa-preta. (63) | g:1550 | string | 90 | Sim (global) | |
| Demonstração (padrão) | Veja funcionando. | g:1374 | string | — | Não | Hoje só `produtos-3d` usa (`demoPendente`) |
| Demonstração (colagem) | Veja / funcionando. | g:1447 | 2 linhas | — | Não | |
| Investimento | Investimento · O valor final depende do escopo. Você recebe a proposta fechada, dividida por etapa, antes de qualquer pagamento. (116) · Pedir orçamento deste serviço | g:1555, 1560, 1561 | strings | 20 / 140 / 32 | Sim (global) | |
| Combina com | Combina com. | g:1567 | string | — | Não | |
| FAQ | Perguntas / rápidas. | g:1576 | 2 linhas | — | Não | |
| CTA final (`ctaServico`, opção C) | Vamos fazer / o seu? · A mensagem já vai pronta. Você conta o contexto e recebe a proposta. (67) | g:1588 | 2 linhas + string | 14 / 100 | Sim (global) | Usado pelos 22 serviços de `CTA_NOVO` **sem** CTA especial |
| CTA final (`ctaFinal`) | Vamos fazer / o seu? · A mensagem já vai pronta, citando ${nome}. Você conta o contexto e recebe a proposta por etapa. | g:1589 | modelo | — | Sim (global) | Hoje só `produtos-3d` |
| Vizinhos | Anterior / ← Voltar / Próximo / "Voltar para ${categoria}" | g:1593-1595 | strings | — | Não | Gerado |
| Hero 3D (sites-3d) | Isto é um / site 3D. + 3 passos ("A cena obedece à rolagem. Role devagar: as 576 peças…", "E responde ao mouse…", "Sem travar…") + medidor "forma: terreno/anel/cidade" | g:1350-1367; nomes das formas em servicos.js:423 | strings | passo 160 | Talvez | Ligado à cena three.js (`cena-3d.js`). "576 peças" tem de bater com o código |
| Cartaz do serviço: canto | `CANTO_SERVICO` (4 linhas por serviço). Ex.: trafego-pago "Meta Ads / Google Ads / Relatório mensal / Goioerê e região"; automacao-whatsapp "Responde 24 h / Menu automático / Passa para o atendente / Goioerê e região"; os outros 20 vêm de `ta/tm/ts`.canto | g:870-873; ta:141,168,189,210,233,259; tm:163,178,193,208,223,238,259,274; ts:82,103,118,133,152,167 | 4 strings | 28 cada | **Sim**: mover para o serviço (`cartaz.canto[]`) | Mono 13px em caixa alta, alinhado à direita, some no celular |
| Cartaz do serviço: título | `TITULO_SERVICO` [script, grande]. Ex.: ['Automação de','WhatsApp'], ['Sistemas','Web'], ['Sites','Profissionais'], ['Criativos para','Anúncios']… | g:876; ta/tm/ts `.titulo` | 2 strings | script 22; grande 13 | **Sim**: mover para o serviço (`cartaz.script`, `cartaz.grande`) | É o **H1**. Sem ele, cai em [categoria, nome] (hoje só tráfego pago: "Marketing / Tráfego pago", apontado como V6 na auditoria) |
| Cartaz do serviço: hora do celular | `HORA_SERVICO`: '23:04' (whatsapp), '10:12', '14:30', '03:00', '07:00', '08:00', '16:45', '19:20', '20:45', '12:30', '08:15', '10:00', '08:00', '11:40', '21:10', '09:12', '14:05', '19:48', '07:30', '20:30', '22:17'; padrão '9:41' | g:878, 895; ta/tm/ts `.hora` | HH:MM | 5 | Não | Combina com a história do mockup |

### B.5 Telas e demonstrações (mockups): ficam no código

Para cada serviço, `ta/tm/ts` definem `{titulo, hora, canto, tela(), colagem: {lede, pecas[3]: {classe, legenda:[nº, título, sub], vel, html}}}`. O `gerar.mjs` define à mão `trafego-pago` (g:847-869 tela do Instagram, g:1405-1428 colagem) e `automacao-whatsapp` (`waConversa` padrão ta:23-34, colagem g:1382-1404). Ligação em g:1432-1439.

| Campo | Exemplo atual | Origem | Tipo | Limite | Editável | Obs. |
|---|---|---|---|---|---|---|
| `colagem.lede` (22 serviços) | "O cliente pergunta, o assistente responde, agenda e lembra. Você só entra quando precisa." (88) | g:1383, 1406; ta:152,177,198,221,240,267; tm:166,181,196,211,226,247,262,277; ts:91,106,121,136,155,170 | string | 100 (30ch) | **Sim** (mover para o serviço: `demo.lede`) | Texto puro, sem dependência visual |
| `colagem.pecas[].legenda` (66 legendas) | ['01','Lista de conversas','cada cliente etiquetado sozinho'] | mesmos blocos | [nº, título, sub] | título 26; sub 36 | Talvez | `peca__legenda` com `nowrap`; descreve o mockup ao lado |
| Mockups de WhatsApp | contato "Sua Empresa", "Oi, vocês entregam no sábado?", botões "Agendar entrega / Ver preços / Falar com atendente"; leads: "Novo lead quente / Juliana Martins quer orçamento de site…"; processos: "Bom dia! Resumo de ontem / Vendas: R$ 12.480 (+8%)…"; notificações: "Olá, Marina! Seu horário é hoje às 14h." | ta:23-34, 142-150, 211-219, 242-249 | estrutura | — | **Não** | Mensagens com horário, ✓✓, botões e "digitando" animados |
| Painéis de app / CRM / pedidos / execuções / recebimentos / estoque / ordens de serviço | itens {t, s, tag, cor, v, h, ini, novo} | ta:156-160, 169-175, 190-196, 260-265; tm:239-245; ts:83-89, 140-144 | estrutura | — | Não | Cores de tag e `--h` (matiz) por item |
| Planilha, e-mail, código/log, formulário, fluxo n8n (nós com x/y) | "Vendas dezembro.xlsx", "Fechamento da semana: R$ 44.500 em vendas", `POST /pedidos 201 Criado`, "Peça seu orçamento" | ta:154, 179-181, 200-202, 223-225, 251, 269-271; ts:93, 123, 159 | estrutura | — | Não | |
| Marketing: reel, perfil, carrossel, calendário, prancha de marca, cartão, mapa, avaliações, edição, documento, resultados (KPIs + barras) | "Seu pedido pronto em 20 minutos.", "Bela Forma / estúdio de pilates", "Ana Paula Ribeiro · Fisioterapeuta · CREFITO 8", "Obrigado, Rafael! Volte sempre.", destaques "Preços/Clientes/Bastidor/Onde fica", tiles `TILES` | tm:31-152 (funções, com textos fixos em 52, 80-82, 90, 98, 104-106, 115-117, 124), tm:157-284 (dados) | estrutura | — | Não | Números alimentam barras (`--v`) |
| Software: site no celular, navegador, produto, checkout, plataforma | "clinicasorriso.com.br", "O sorriso que você adia, resolvido em 3 consultas.", "Tênis Corrida Leve R$ 279,90", "Pagamento aprovado · Pedido 3107", "Aula 7 · Precificação na prática" | ts:10-76 (funções com textos fixos 45-46, 54-59, 66-73), ts:78-178 | estrutura | — | Não | |
| Desenhos das capas (`capaDesenho`) | "Área do cliente / Olá, Mariana", ordens "#1042 Troca de embreagem…", "Gancho. Ideia. Marca.", "Sua marca / Space Grotesk · 700", funil "Descobre/Considera/Chama/Compra", anúncio "Orçamento em 1 minuto pelo WhatsApp." + "Goioerê e 30 km", mapa "Aberto · fecha às 18h", criativos, `FLUXOS` (7 × 4 etapas) | g:147-256 | estrutura | — | Não | Aparecem nas capas sem `foto` |
| Colagem de tráfego pago / WhatsApp | feed/story/google ("orçamento perto de mim", "Orçamento em 1 minuto · Atendimento em Goioerê"), lista de conversas (Marina Costa, Carlos Auto Peças…), avisos de bloqueio | g:1385-1427 | estrutura | — | Não | |
| Cenas que citam data | "segunda-feira, 15 de dezembro" (g:1398, ta:234, ta:271), "Relatório de dezembro" (tm:200), "Vendas dezembro.xlsx" (ta:181), "boleto-dezembro.pdf" (ta:251), "Pauta de janeiro"/"Janeiro" (tm:198, 213), "segunda-feira, 14 de dezembro" (CTA a2) | vários | — | — | Não | **Envelhecem**: ver G |

### B.6 CTAs finais especiais (`ctas.mjs`, `ctas-servicos.mjs`)

Os dois arquivos são **gerados** por um "montar_ctas"/"montar_ctas_servicos" a partir de `/teste-cta-categorias/` e `/teste-cta-servicos/` (cabeçalho ctas.mjs:1 e ctas-servicos.mjs:1: "não editar à mão"). O script de montagem **não está no repositório** (procurei por `montar_ctas`). Cada CTA é uma string HTML inteira de 1–4 KB numa linha só (ctas.mjs:4-11, ctas-servicos.mjs:4-10). Os marcadores `__WA__` e `__ORIGEM__` são trocados no g:823. O mapa página → CTA fica em g:803-810.

| CTA | Página | Origem | H2 / texto / botão atuais | Editável | Obs. |
|---|---|---|---|---|---|
| m1 | cat:marketing | ctas.mjs:4 | "Agora é a vez da sua marca aparecer." / "Você parou de rolar. É isso que a gente faz pelo seu cliente." / "Pedir orçamento" / legenda "Conta o que sua empresa precisa. A gente indica o caminho mais curto, seja vídeo, anúncio ou redes." | Talvez: título, texto e botão | Feed de posts animado (rótulos PROMO, Reels…) |
| m2 | trafego-pago | ctas.mjs:5 | "Bora fazer seu anúncio dar retorno?" / "Anúncio no Instagram, no Facebook e no Google, com verba sob controle…" / "Pedir orçamento" | Talvez | Gráfico "hoje / campanha no ar / mais mensagens" |
| m3 | estrategia-digital | ctas.mjs:6 | "Sua marca merece ser LEMBRADA." / "Se não souber por onde começar, conta o problema…" | Talvez | Muro de palavras |
| s1 | sites | ctas.mjs:7 | "Seu cartão de visita cresceu." / "Um cartão cabe no bolso de uma pessoa…" / "Quero o meu site" | Talvez | Cartão ↔ site; "(44) 9 0000-0000 Rua das Flores, 123 · Goioerê" |
| s2 | cat:software | ctas.mjs:8 | "Seu negócio, no endereço certo." / "Site, sistema ou loja: rápido, bonito e seu…" / "Colocar o meu no ar" | Talvez | URL digitada por JS: `www.suaempresa.com.br` (ctas.js:38) |
| a1 | automacao-whatsapp | ctas.mjs:9 | "Deixa o robô fazer a parte chata." / "Montar o meu fluxo" | Talvez | Nós gatilho/bot/planilha |
| a2 | cat:automacao | ctas.mjs:10 | "São 3h12. Seu atendimento está acordado?" / "Responder, agendar, cobrar e avisar…" / "Quero dormir tranquilo" | Talvez | Tela de bloqueio "03:12 · segunda-feira, 14 de dezembro" |
| a3 | processos-internos | ctas.mjs:11 | "Quanto do seu dia é copiar e colar?" / "Automatizar o meu dia" + 6 pares "Hoje, à mão" × "Com automação" | Talvez | |
| as2 | sistemas | ctas-servicos.mjs:4 | "Tudo incluso. Sem letra miúda." / "Uma mensalidade só…" / "Ver quanto fica" | Talvez | Recibo "AMARUS FREIRE · mensalidade · o seu sistema" |
| tr2 | sites-3d | ctas-servicos.mjs:5 | "Um site que dá vontade de entrar." / "Profundidade, movimento e caminho…" / "Abrir a porta do meu site" | Talvez | |
| mv2 | motion | ctas-servicos.mjs:6 | "Isso aqui podia ser o seu anúncio." / "Texto que se mexe prende o olho…" / "Quero o meu assim" | Talvez | O H2 é só para leitor de tela; o visível é o vídeo de texto |
| mt2 | motion-3d | ctas-servicos.mjs:7 | "Todos os ângulos. Em um vídeo só." / "A câmera dá a volta no seu produto…" / "Girar o meu produto" | Talvez | |
| rd1 | gestao-redes | ctas-servicos.mjs:8 | "Nunca mais "hoje não deu pra postar"." / "A gente planeja o mês, cria e publica…" / "Encher o meu mês" | Talvez | Calendário animado |
| ld4 | automacao-leads | ctas-servicos.mjs:9 | "Nenhum interessado fica pelo caminho." / "Veio do site, do anúncio…" / "Montar meu caminho de vendas" | Talvez | 16 nomes de leads no JS (ctas-servicos.js:108) |
| ig5 | integracoes | ctas-servicos.mjs:10 | "Pare de brincar de telefone sem fio." / "Quando cada setor digita de novo…" / "Conectar meus setores" | Talvez | Textos animados no JS: "Maria comprou 2 caixas azuis", "Chegou tudo errado.", "Todo mundo sabe. Na hora." (ctas-servicos.js:188-193, 243-337) |

Recomendação: no painel, só **escolher qual CTA especial** a página usa (select com as 15 chaves ou "padrão") e, se quiser, sobrescrever **título, texto e rótulo do botão**. O HTML e a animação ficam no código. Para dar título/texto editáveis, os templates precisam de marcadores (`__TITULO__`, `__TEXTO__`, `__BOTAO__`) e o script de montagem precisa ser recuperado.

---

## C) SEO

| Tipo de página | `<title>` / og:title / twitter:title | description | canonical | og:image | JSON-LD | H1 |
|---|---|---|---|---|---|---|
| Índice `/servicos/` | **fixo** g:1251: "Serviços \| Sites, sistemas, vídeo e automação em Goioerê, PR \| Amarus Freire" (76) | **fixo** g:1252 (186) | `/servicos/` | `og-servicos.jpg` | `CollectionPage` (name fixo "Serviços \| Amarus Freire" g:1032, breadcrumb Início › Serviços) + `OfferCatalog` com 3 sub-catálogos e **todas** as 24 ofertas (preço `inicial`) g:1038-1054 + `ORG_LD` | Cartaz: "Tudo o que sua empresa precisa para" + "avançar." (letra por letra) |
| Categoria | `c.seo.title` (73–84) | `c.seo.description` (158–190) | `/servicos/<cat>/` | `og-<cat>.jpg` | `CollectionPage` (name = seo.title, description) + `BreadcrumbList` (3 níveis) + `ItemList` dos serviços + `ORG_LD` g:1290-1308 | Cartaz: `CARTAZ_CATEGORIA` (fixo no código) |
| Serviço | `s.seo.title` (54–78) | `s.seo.description` (111–186) | `/servicos/<cat>/<id>/` | `og-<id>.jpg` | `WebPage` (name/description = seo) + `BreadcrumbList` (4 níveis) + `Service` (name=nome, serviceType=nome, description=seo.description, category=categoria.nome, provider, areaServed = 16 cidades, `Offer` com `UnitPriceSpecification` e `unitCode MON` se recorrente) + `FAQPage` (perguntas, sem os TODO) + `ORG_LD` g:1480-1500 | Cartaz: `TITULO_SERVICO` [script, grande] (22 serviços), ou `s.nome` em `t-mega` (sites-3d, produtos-3d) |
| 404 | fixo "Página não encontrada \| Amarus Freire" (37) | fixo (94) | **removido** (g:1663) | `og-servicos.jpg` (fallback) | só `ORG_LD` | "Essa página não existe por aqui." |

Montagem comum (`head()`, g:266-366): `robots index, follow` (404 troca para `noindex, follow`, g:1662); `og:type website`, `og:site_name`, `og:locale pt_BR`; og:image 1200×630 **sem `og:image:alt`**; `twitter:card summary_large_image`. A imagem é escolhida assim (g:270-272): a primeira que existir em `servicos/midia/` entre `og-<último pedaço da URL>.jpg`, `og-<categoria>.jpg` e `og-servicos.jpg`, senão `/quem-somos/img/og-quem-somos.jpg`. As 28 existem hoje (prints do topo feitos por `ferramentas/og/capturar.mjs`).

**O SEO é separado do H1.** O title e a description são campos próprios (`seo.*`) e **não** derivam do `nome` nem do H1. O sufixo "| Amarus Freire" está **digitado dentro de cada title** (e quase todos repetem "Goioerê, PR"). No CMS vale separar `seo.title` (sem sufixo) e fazer o build acrescentar " | Amarus Freire".

**Tamanhos**
- Title de serviço: 54–78. **18 de 24 passam de 60**: sites 70, produtos-3d 64, dashboards 68, plataformas 70, motion 71, motion-3d 64, criacao-conteudo 72, identidade-visual 66, estrategia-digital 75, trafego-pago 74, google-business 75, criativos 67, automacao-whatsapp 66, integracoes 69, fluxos-n8n 67, processos-internos 61, notificacoes 76, integracao-apis 78. Dentro de 60: sistemas 57, sites-3d 60, landing-pages 57, ecommerce 56, gestao-redes 54, automacao-leads 60.
- Title de categoria: 73 / 80 / 84 (**as 3 passam**). Índice 76 (passa). 404: 37.
- Description de serviço: 111–186. **Passam de 155**: sistemas 156, sites 186, sites-3d 165, produtos-3d 169. Abaixo de 120 (curtas): identidade-visual 113, google-business 111, automacao-whatsapp 118, processos-internos 119.
- Description de categoria: 190 / 176 / 158 (**as 3 passam**). Índice 186 (passa). 404: 94.

Sitemap (g:1673-1695): `FORA` fixo com 5 URLs (/, /servicos/ 0.9, /projetos/ e /quem-somos/ 0.8, /comecar-projeto/ 0.7), categorias 0.7 e serviços 0.6, todos `changefreq monthly`, **sem `lastmod`**. É o sitemap do **site inteiro** escrito pelo gerador de Serviços: página nova fora de /servicos/ tem de entrar à mão no `FORA`.

---

## D) Mídia

| Origem | Campo / código | Arquivo(s) | Alt | Obs. |
|---|---|---|---|---|
| Foto do serviço | `servico.foto {base, largura, alt}` (10/24) | `/quem-somos/img/servicos/<base>-400.(avif\|webp)` e `-<largura>.(avif\|webp)` (g:137-145). Bases: sites, formularios (2×), sistemas, catalogo, instagram, tiktok, whatsapp (480), automacao (2×) | **Sim**, `foto.alt` (39–126) | Pasta da **Quem somos**, compartilhada com `quem-somos/index.html:524-662` e com a home (`index.html:561, 593, 633, 671, 676, 708, 738, 748`). Altura fixa = largura × 1,25 (tem de ser 4:5). Usada em linha, visor, celular, prévia, oferta, hero padrão |
| Capa desenhada | `capaDesenho(s)` por `demo.tipo` | HTML/CSS | `aria-hidden` | Entra quando não há foto |
| Vitrine 02 | fixo g:1082 | `/projetos/img/capa-af-arquitetura.webp` e `-800.webp` | Sim, fixo | |
| Projetos no ar | fixo g:1131-1136 | `/projetos/img/capa-{af-arquitetura,af-marcenaria,japa-arte,af-estetica}-800.webp` | Sim, fixo (4) | |
| Vídeo | `videoPlayer('motion-reel-01', alt, 'vertical', s)` g:1084, 1265-1272 | `/servicos/midia/motion-reel-01.mp4` + `.webp` (cartaz) | Sim (`aria-label`) | **O arquivo não existe**: cai no desenho e deixa um comentário "vídeo a produzir". Lazy (`data-src`) |
| OG | automático (g:270-272) | `servicos/midia/og-*.jpg` (28: 24 serviços + 3 categorias + servicos) | — (falta `og:image:alt`) | Gerados por `ferramentas/og/capturar.mjs`, que varre as **pastas** de `/servicos/` |
| Imagens de CSS | `servicos/img/forja.webp`, `martelo.webp` | servicos.css:1312, 1337 | decorativas | CTA "forja" (`ctaServico`) |
| Logo / favicon | fixo | `/imagens/logoBranca.webp`, `/imagens/nomeLogo.webp` (g:374-375), `/favicon.svg` (g:308, 979, 1154), `/imagens/logo.svg` (LD g:521) | Sim | Global |
| Fontes | `servicos/fontes/anton-latin.woff2`, `pinyon-script-latin.woff2` (servicos.css:1858-1859, indice.css:664-665); `/quem-somos/fontes/space-grotesk-latin.woff2`, `inter-latin.woff2` (preload g:326-327); JetBrains Mono do Google Fonts (g:331) | — | — | Anton e Pinyon desenham os cartazes. Subconjunto latin: acentos PT ok, mas emoji e símbolos fora do latin caem para a fonte do sistema |
| Libs externas | GSAP 3.12.5 + ScrollTrigger (jsdelivr), three 0.170.0 só em `cena-3d` | g:339, 467-468 | — | — |

Nenhum campo de mídia nos dados tem crédito, legenda ou dimensão real. O `largura` é só 720/480 e a proporção é presumida.

---

## E) Limites de layout e riscos por campo

Mecânicas que fazem um texto "estourar":
- `letras()` (g:1015-1018) põe cada letra num `<span class="let" style="--n:i">`. As palavras ficam em `.pal { white-space: nowrap }` (indice.css:859) e a entrada atrasa `450ms + n×85ms` (indice.css:805). Uma palavra grande de 13 letras leva ~1,5 s para terminar de entrar.
- `.cartaz__grande` tem `font-size: min(200vw / --c, 44vh)` (indice.css:854) e, na página de serviço, `min(205vw / --c, 40vh)` (indice.css:995), onde `--c` = nº de caracteres. O texto encolhe com o comprimento, então uma palavra longa fica pequena. Com várias palavras pode quebrar a linha entre elas.
- `.vit__palavra`: `min(186vw / --c, 34vh)` + `nowrap` (indice.css:888-902).
- `.cartaz__fundo`: script de 220–680px em `nowrap`, girado (indice.css:690-695).
- `.voo a`: pílula com posição absoluta e `nowrap` 17px (indice.css:755-771). No celular só 4 aparecem.
- `.pilha__cartao`: **altura fixa** `100svh − topo − …`, `min-height 560px`, `overflow: hidden` (servicos.css:1864-1880). Tag, 4 itens, texto e a tela dividem esse espaço.
- `.linha__preco`, `.formatos dd`, `.frente__conta`: `nowrap`. `.peca__legenda`: `nowrap` com `flex-wrap`.
- Larguras em `ch`: promessa 30ch (servicos.css:1582), sv-quem 40ch (1616), cartaz__lado 28ch (indice.css:1001), colagem lede 30ch (2078), faq 56ch (1706), final 36ch/30ch (1255/1263), pilha texto 30–40ch (1538/1916), ledes de seção 38ch (1041).
- Mockups em `cqi` com `nowrap` e `ellipsis` (`.app__lista`, `.tag`, `.st`, `.plan__tab td`, `.mk-cal__post`): textos longos são cortados com "…".

| Campo | Atual | Risco | Limite sugerido (máx. / recomendado) |
|---|---|---|---|
| `servico.nome` | 5–31 | H1 `t-mega` (>18 vira `--longo`); linha 26–42px; celular stories 8.6cqi; vizinhos | 32 / 24 |
| Cartaz do serviço: script (`TITULO_SERVICO[0]`) | 4–17 (ex.: "Integrações entre") | Pinyon Script grande, letra por letra | 24 / 18 |
| Cartaz do serviço: grande (`TITULO_SERVICO[1]`) | 2–13 ("Profissionais") | Encolhe com o tamanho; 2 palavras podem quebrar | 13 / 10, **uma palavra** |
| Cartaz de categoria/índice: script | 19–35 | Quebra em 2 linhas no celular | 40 / 32 |
| Cartaz de categoria/índice: grande | 8–9 | idem | 12 / 9 |
| Canto (4 linhas) | até 28 ("Formulário, Instagram e site") | Mono em caixa alta, alinhado à direita, sobre o cartaz | 4 linhas × 28 / 22 |
| Voos (rótulos) | `CURTO` 3–13 | Pílula absoluta, `nowrap`; colide com o celular | 16 / 12; máx. 6 itens |
| `CURTO` (nome curto) | 3–13 | Também usado nas fichas do `comecar.js` (outro mapa) | 16 / 13 |
| `promessa` | 52–82 | Hero padrão 30ch; cartaz 28ch à direita, sobre o fundo | 90 / 80 |
| `resumo` | 48–62 | Coluna da linha | 70 / 62 |
| `paraQuem` / `problema` | 111–201 / 133–259 | 40ch, fonte md | 280 / 220 |
| `inclui[]` | 6–7 itens, 17–72 | Lista numerada | 8 itens × 90 / 75 |
| `formatos[].nome/texto/preco` | 18–25 / 53–54 | `dd nowrap` | 30 / 70 |
| `servico.etapas.*` | 40–88 | Lista de 4 colunas (30ch) | 110 / 90 |
| `categoria.etapas.*` | 80–104 | Cartão de altura fixa (`pilha__texto` 30–40ch) | 120 / 105 |
| `etapasDetalhe.tag` | 17–37 | Cartão de altura fixa | 42 / 36 |
| `etapasDetalhe.itens[]` | 4 × 16–34 | Cartão de altura fixa, 17–21px | **4 itens** × 38 / 32 |
| `perguntas[].p` / `.r` | 15–50 / 44–177 | `summary` / 56ch | 80 / 320; 3–6 perguntas |
| `seo.title` | 54–84 | Google corta ~60 | 60 (sem o sufixo, se o build acrescentar: 45) |
| `seo.description` | 111–190 | Google corta ~155 | 155 / 120–155 |
| `colagem.lede` | ~60–100 | 30ch | 110 / 95 |
| Legenda de peça (título/sub) | 10–26 / 14–36 | `nowrap` com wrap entre partes | 28 / 40 |
| `categoria.frase` | 44–54 | `frente__frase`, 3 colunas, 17px | 70 / 60 |
| `categoria.nome` | 8–9 | `cartaz__fundo` gigante `nowrap`; "Como fazemos *nome*." em `t-xl` | 12 / 10 |
| `pacote.nome` | 8–11 | `oferta__nome` 40–60px; "Quero o *nome*" no tíquete | 14 / 12 |
| `pacote.frase` | 37–55 | | 70 / 60 |
| `pacote.servicos` | 3–4 | Pílulas com wrap | 2–5 |
| `pacote.mensagem`, `plano.mensagem`, mensagens WA | 69–122 | URL do wa.me | 300 / 160 |
| `plano.nome` / `frase` / `inclui[]` | 18–21 / 59–72 / 27–60 | Cartões lado a lado | 24 / 80 / 6 × 60 |
| `compromisso.titulo` / `texto` | 14–25 / 66–102 | 36ch | 30 / 120 |
| Vitrine `palavra` | 7–12 | `nowrap`, 186vw/c | 12 / 10, uma palavra |
| Vitrine `nome` | 10–27 | Pinyon, centrado | 28 |
| `foto.alt` | 39–126 | — | 160 / 125 |
| Títulos de seção em `linhas()` (`t-xl`, 42–116px) | 2 linhas de 8–24 | Cada item = 1 linha que sobe animada | 2–3 linhas × 22 |
| CTA final `t-mega` 64–250px (`final__titulo`) | "Vamos fazer" / "o seu?" | Muito grande | 2 linhas × 14 |

---

## F) Inativar um serviço: todos os lugares onde ele aparece

Hoje **não existe campo de ativo/inativo**. Se um serviço sair do array `servicos`, o build **quebra** em vários pontos que chamam `svc(id).algo` sem checagem. A página antiga também **continua no ar**, porque `escrever()` (g:1610-1615) não apaga as pastas que sobram.

Busca feita por id e slug no repositório inteiro, sem `teste-*`, `entradas/`, `_capturas/`, `projetos/teste-*`, `hero-mesa/teste-*` e os `index.html` gerados.

### F.1 Dentro do gerador / dados

| Lugar | Arquivo:linha | Gerado dos dados ou fixo? | Efeito de tirar o serviço | O que o build novo deve fazer |
|---|---|---|---|---|
| Página própria `/servicos/<cat>/<id>/index.html` | g:1621 (`escrever`) | Gerado | Some da geração, **mas o arquivo antigo fica** no disco e no ar | Apagar a pasta (ou gerar redirect/`noindex`) |
| Lista da categoria (linha + visor) | g:1325, 1329, 1331 | Gerado (`daCategoria`) | Sai | Filtrar `ativo` |
| Contador "NN serviços" e "Ver os N serviços" | g:1067, 1317 | Gerado | Ajusta | Filtrar |
| Cartaz da categoria: celular stories, voos (6 primeiros), canto (4 primeiros por peso) | g:1313-1315 | Gerado | Ajusta | Filtrar |
| Prévia da frente no índice (top 3 com peso>0) | g:1061, 1070 | Gerado | Ajusta | Filtrar |
| Celular stories do índice (todos com peso>0) | g:1021-1022, 1002 | Gerado | Ajusta | Filtrar |
| **Voos do índice** `['sites','sistemas','motion',automacao-whatsapp,'trafego-pago',sites-3d]` | g:1172 → 1004 | **Fixo** (lista de ids) | **Quebra** (`svc(id)` undefined → `urlServico`) | Ignorar inativos ou mover para dados |
| **Vitrine "Onde a gente joga mais forte"** (`sistemas`, `sites`, `motion`, `sites-3d`, `produtos-3d`) | g:1077-1088 | **Fixo** | **Quebra** (`sis.promessa`…) | Virar lista nos dados com checagem |
| Pacotes/ofertas: links "o que inclui" | g:738 (e 688, código morto) | Gerado de `pacote.servicos` | **Quebra** (`svc(id).nome`) | Esconder o pacote inteiro ou o item; avisar no painel |
| `somaSeparados` (preço riscado e economia) | g:119-127, 701 | Gerado | **Quebra** (`svc(id).preco`) | Idem: o preço "separados" mudaria |
| Filtro de pacotes por categoria | g:1288 | Gerado | **Quebra** (`svc(id).categoria`) | Idem |
| `CAPA_PACOTE` (capa do cartão do pacote) | g:708-729 (presenca→sites, crescimento→trafego-pago, operacao→sistemas, impacto-3d→sites-3d) | **Fixo** | **Quebra** se o id mapeado sumir | Mover para `pacote.capa` com fallback |
| "Combina com" de **outros** serviços | g:1569 + `combinaCom` nos dados (quem aponta para cada id: ver A; ex.: `trafego-pago` é citado por 11 serviços, `sistemas` por 6) | Gerado | **Quebra** (`svc(id)`) | Filtrar inativos e avisar quando sobrarem menos de 2 |
| Vizinhos anterior/próximo | g:1473-1475, 1593-1595 | Gerado (lista da categoria) | Ajusta | Filtrar |
| Depoimentos (`depoimentos[].servico`) | g:1241-1242; d:1155-1156 (`gestao-redes`, `motion`) | Gerado | **Quebra** | Esconder o depoimento ou manter o rótulo |
| Planos (`planos[].servico`) | d:1119 (`sites`), d:1135 (`sistemas`) | Não é usado pelo gerador | Nada | Validar só por consistência |
| JSON-LD do índice: OfferCatalog | g:1042-1053 | Gerado (todas, inclusive peso 0) | Ajusta | Filtrar |
| JSON-LD da categoria: ItemList | g:1301-1304 | Gerado | Ajusta | Filtrar |
| JSON-LD do serviço: Service, Offer, FAQPage, Breadcrumb | g:1480-1500 | Gerado | Some com a página | — |
| Sitemap | g:1683 | Gerado | Sai | Filtrar |
| Menu e rodapé | g:368-462 | Fixo, **sem serviços individuais** | Nada | — |
| `CTA_ESPECIAL` (sistemas, sites, sites-3d, motion, motion-3d, gestao-redes, trafego-pago, estrategia-digital, automacao-whatsapp, automacao-leads, integracoes, processos-internos + 3 categorias) | g:803-810 | Fixo, por id | Fica dormente (sem erro) | Mover para `servico.cta` |
| `CTA_NOVO`, `TITULO_SERVICO`, `HORA_SERVICO`, `CANTO_SERVICO`, `TELA_SERVICO`, `COLAGEM` | g:799, 870-879, 1381-1439 | Fixo, por id | Dormente | Idem |
| `AUTOMACAO` / `MARKETING` / `SOFTWARE` | ta:137-275, tm:159-285, ts:78-178 | Fixo, por id | Dormente | Idem (ou chave `demo.modelo`) |
| `CURTO` (nomes curtos) | g:937-944 | Fixo, por id | Dormente | Mover para `servico.nomeCurto` |
| `SERVICOS_3D` (botão "camadas") | g:68 | Fixo | Dormente | `servico.botaoFinal` ou regra por `demo` |
| `demoCena3d` usa `svc('sites-3d')` | g:1355 | Fixo | **Quebra** se `sites-3d` sair e outro serviço tiver `demo.tipo: 'cena-3d'` | Usar `s` |
| `FLUXOS` (etapas da capa por variante) | g:147-155 | Fixo, por variante | — | — |
| OG `og-<id>.jpg` | `servicos/midia/` + g:270-271; `ferramentas/og/capturar.mjs` (varre as pastas) | Arquivo | Fica órfão; se a pasta antiga continuar, o `capturar` refaz o print | Apagar/ignorar |
| Foto `foto.base` | `/quem-somos/img/servicos/` | Arquivo compartilhado | **Não apagar**: usada também na Quem somos e na home | — |

### F.2 Fora de `/servicos/`

| Lugar | Arquivo:linha | Gerado dos dados ou fixo? | Efeito / risco |
|---|---|---|---|
| Configurador: lista de chips por categoria | `comecar-projeto/comecar.js:128-139` (lê `D.servicos` inteiro) | **Dos dados** (em tempo de execução) | O serviço inativo **continua aparecendo** se ficar no array só com uma flag. O `comecar.js` precisa filtrar, ou o build tem de emitir um `dados-servicos.js` só com os ativos |
| Configurador: `CURTO` e `UNIDADE` | `comecar.js:23-35` | **Fixo** | Dormente. É um segundo mapa de nomes curtos, diferente do `CURTO` do gerador |
| Configurador: `OBJETIVOS[].sug` (encontrado: sites, google-business, identidade-visual · vender: trafego-pago, criativos, landing-pages · marca: gestao-redes, criacao-conteudo, motion · organizar: sistemas, dashboards, processos-internos · automatizar: automacao-whatsapp, automacao-leads, fluxos-n8n · impacto: sites-3d, produtos-3d, motion-3d) | `comecar.js:37-45`, usado em 117 e 293 | **Fixo** | **Quebra a página** (`porId[id].categoria` em 117) se o id não existir nos dados |
| Configurador: pacotes | `comecar.js:90-96` | Dos dados | Pacote com serviço ausente simplesmente não encaixa (sem erro) |
| Configurador: `?servico=` e sessão | `comecar.js:64, 70-72` | Dos dados | Ids desconhecidos são ignorados (seguro) |
| Configurador: título/descrição | `comecar-projeto/index.html:10, 19` | Fixo | Cita "sites, sistemas, marketing ou automação" em termos genéricos |
| Talão de Projetos (checkboxes → `/comecar-projeto/?servico=`) | `projetos/index.html:373-378` (sites, ecommerce, sistemas, gestao-redes, trafego-pago, automacao-whatsapp, com rótulos próprios: "Um site para a empresa", "Uma loja para vender on-line"…) | **Fixo** no HTML | Continua oferecendo o serviço; o `comecar.js` descarta o id em silêncio |
| Home: links "Ver serviços de…" | `index.html:425` (software), `540` (marketing), `655` (automacao) | Fixo | Só categorias |
| Home: FAQ com preços | `index.html:819`: "perfil no Google a partir de R$ 490, landing page a partir de R$ 1.500 e atendimento automático no WhatsApp a partir de R$ 1.900" | **Fixo** | Cita google-business, landing-pages e automacao-whatsapp **com preço**: desatualiza quando o preço muda ou o serviço sai |
| Home: fotos de serviço | `index.html:561, 593, 633, 671, 676, 708, 738, 748` (`/quem-somos/img/servicos/sistemas|automacao|formularios-720.webp`) | Fixo | Mídia compartilhada |
| Quem somos: mural de serviços | `quem-somos/index.html:530` "Sites + Manutenção mensal", `545` "Sistemas web por assinatura", `560` "Integrações entre sistemas", `575` "Automação de WhatsApp", `595` "Gestão de redes sociais", `610` "Vídeos motion", `625` "Automação de leads", `640` "Identidade visual", `662` "Loja virtual" (+ fotos 524-657, `data-servico` em texto livre) | **Fixo** | Não linka para as páginas de serviço, mas promete o serviço |
| Quem somos: `knowsAbout` (JSON-LD) | `quem-somos/index.html:178` | Fixo | Termos genéricos (Dashboards, Identidade visual, n8n…) |
| Projetos: `lista-de-projetos.js` (`servicos: [...]`) | `projetos/lista-de-projetos.js:87, 115, 143, 172` | Fixo, texto livre | Não usa ids |
| Menu e rodapé de todas as páginas | home, quem-somos, projetos, comecar-projeto, 404 | Fixo | Só "/servicos/" |
| `sitemap.xml` / `404.html` na raiz | escritos pelo gerador (g:1666, 1694) | Gerado | Ok depois de regerar |
| `teste-cta-projetos/` (fora do escopo) | carrega `dados-servicos.js` | — | Pode quebrar junto |

---

## G) Riscos e dúvidas

1. **Build frágil a ids**: há pelo menos 7 pontos com `svc(id).x` sem checagem (g:688/738, 701, 1004, 1077, 1241, 1288, 1355, 1569) e 1 no `comecar.js:117`. Antes de pôr no painel um "excluir/inativar" ou um "id" editável, o build novo precisa validar as referências (pacotes, combinaCom, depoimentos, listas fixas) e falhar com mensagem clara ou filtrar.
2. **Páginas órfãs**: o gerador nunca apaga pastas. Inativar ou renomear um `id` deixa a página antiga no ar, fora do sitemap. O dono não deveria editar o `id` (é a URL; d:17-19 já avisa). No CMS ele deve ser `slug` imutável depois de criado.
3. **Conteúdo editorial preso no código**: os títulos do cartaz (H1 de 22 páginas), os cantos, a hora, as ledes das colagens, a vitrine, os voos do índice, os "Projetos no ar" e os textos de cartaz das categorias estão em mapas por id em `gerar.mjs` e `telas-*.mjs`. Para o painel valer, eles precisam migrar para os dados. O HTML dos mockups pode ficar no código, preso a uma chave `demo.modelo`.
4. **Campos mortos** que confundem no painel: `categoria.titulo`, `categoria.intro`, `preco.periodo`, `plano.servico`, os parâmetros `rotulo`/`apartir` de `blocoCartaz`, e as funções `blocoPacotes`/`blocoPacote` (g:679-696, 761-776). Decidir se somem ou se passam a ser usados.
5. **`peso: 0` não é inativo** (ver A.3). Hoje o `ecommerce` está com peso 0 mas continua público. Falta confirmar se a intenção era escondê-lo.
6. **CTAs especiais** vêm de um script de montagem que **não está no repo**. Mexer em `ctas*.mjs` à mão contraria o aviso "não editar à mão". Precisamos saber onde está o `montar_ctas` ou aceitar que `/teste-cta-*` deixa de ser a fonte.
7. **TODOs visíveis no código** (não só nos dados): g:1125 ("sem fidelidade longa TODO: confirmar"), g:1225 e g:1242. Nos dados há 8: d:174, 220, 410, 565, 943, 1115, 1155, 1156, mais os 3 `todo: true` dos compromissos. O painel precisa de um jeito de marcar "a confirmar" sem publicar o TODO, ou de bloquear a publicação enquanto houver TODO.
8. **Preços fictícios** (d:1-4 e auditoria C1) e **preços duplicados fora dos dados**: `index.html:819` (FAQ da home) e o `comecar.js` (que lê os dados, ok). O FAQ da home deveria ler os dados ou deixar de citar valores.
9. **Dados globais duplicados**: telefone em 4 formatos (d:56, g:424, g:522, g:787), e-mail (g:447, g:523), cidades (`AREA` g:511-514), menu e rodapé (iguais aos das outras páginas, à mão). Valem um `site.yml` único para o site todo, e não só para Serviços.
10. **SEO**: 18/24 titles de serviço, os 3 de categoria e o do índice passam de 60. 4 descriptions de serviço, as 3 de categoria e a do índice passam de 155. O sufixo "| Amarus Freire" vai digitado. Falta `og:image:alt` e falta `lastmod` no sitemap. O `name` do CollectionPage do índice é diferente do title.
11. **Cenas datadas** nos mockups ("15 de dezembro", "dezembro", "Janeiro", "14 de dezembro" no CTA a2). Elas envelhecem e o dono não consegue trocar pelo painel.
12. **Vídeo inexistente**: `motion-reel-01.mp4` não está em `servicos/midia/`. A vitrine 03 mostra o desenho no lugar.
13. **Mídia compartilhada**: as fotos de serviço moram em `/quem-somos/img/servicos/` e são usadas por 3 páginas. Se o CMS tiver uma pasta de mídia por coleção, isso precisa ser previsto (e nada pode apagar arquivo "não usado" em Serviços). A proporção 4:5 é presumida (g:140).
14. **Oddity no pacote Impacto 3D**: mensal igual ao separado, mas aparece riscado (g:743). Vale condicionar o `<s>` a `sep.mensal > p.preco.mensal`.
15. **Dúvidas para o dono**:
    - (a) o painel deve deixar escolher o CTA especial de cada página?
    - (b) o `trafego-pago` deve ganhar `TITULO_SERVICO` próprio (auditoria V6)?
    - (c) os selos "Mais completo"/"Para o seu site" dos planos devem virar campo?
    - (d) depoimento sem nome deve sumir em vez de mostrar o espaço reservado?
    - (e) o sitemap do site inteiro deve continuar sendo escrito pelo gerador de Serviços?
