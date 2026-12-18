# Prompt — prints do site AF900 para /projetos

Cole o texto abaixo numa sessão nova do Claude Code aberta nesta pasta.

---

Preciso dos prints do site **https://af900.amarusfreire.com.br** para colocar na página /projetos deste repositório. Siga o mesmo padrão dos projetos que já estão em `projetos/lista-de-projetos.js` (veja o bloco da "Amarus Freire Estética" e a pasta `projetos/img/af-estetica/` como referência de nomes e tamanhos).

## 1. Conhecer o site
- Abra o site no navegador embutido e percorra a página inteira (e as subpáginas, se houver).
- Liste as seções na ordem em que aparecem, com um nome curto em português para cada uma (ex.: "Abertura", "Serviços", "Processo", "Contato", "Rodapé").
- Antes de capturar, espere as animações de entrada terminarem e as imagens carregarem. Feche banners de cookies ou avisos que cubram o conteúdo. Esconda o cursor/hover.

## 2. Escolher as telas
- **No máximo 5 telas** (combinado: 3 a 5 por site, para o caminho 3D não ficar longo).
- Sugestão: Abertura (computador) · Abertura no celular · 1 ou 2 seções que mais mostram o que o site faz · a chamada final/contato.
- Me mostre a lista escolhida antes de gerar os arquivos finais.

## 3. Capturar
Salve tudo em `projetos/img/af900/`, numeradas na ordem do site:

| Tipo | Viewport | Arquivo final | Versão pequena |
|---|---|---|---|
| Tela no computador | 1920 × 1200 | `NN.webp` | `NN-960.webp` (960 × 600) |
| Tela no celular | 430 × 932 com escala 2× | `NN-celular.webp` (860 × 1864) | — |
| Capa | a abertura no computador | `projetos/img/capa-af900.webp` (1600 × 1000) | `capa-af900-800.webp` (800 × 500) |

- Cada print é **uma tela visível**, não a página inteira rolada. Enquadre a seção pelo topo dela.
- Formato WebP, qualidade ~80. Capa abaixo de 200 KB; telas abaixo de ~250 KB.
- Na capa, o mais importante fica no meio (as bordas podem ser cortadas em telas pequenas).
- Pode usar Playwright/Node num script no scratchpad para tirar e converter (sharp), sem instalar nada no projeto.

## 4. Conferir
- Abra cada arquivo e confira: sem barra de cookies, sem elemento cortado no meio, sem animação pela metade, sem tela em branco.
- Me mostre os prints antes de mexer na lista.

## 5. Preparar o bloco (só depois que eu aprovar os prints)
Monte o bloco para `projetos/lista-de-projetos.js`, no topo da lista (é o mais novo), com `cliente`, `titulo`, `categoria: "Sites"`, `ano: 2026`, `cidade`, `capa`, `capaPequena`, `descricaoDaImagem`, `descricao` (2–3 frases tiradas do que o site realmente mostra), `servicos`, `link: "https://af900.amarusfreire.com.br/"` e `telas`. Não invente cidade nem dados do cliente: se não estiver no site, me pergunte. Não faça commit.
