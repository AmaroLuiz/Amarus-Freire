# Prompt — telas que faltam do AF900 (página do projeto)

Cole o texto abaixo numa sessão nova do Claude Code aberta nesta pasta. Modelo sugerido: Sonnet 5.5, esforço médio.

---

O projeto **AF 900** (https://af900.amarusfreire.com.br) já está em `projetos/lista-de-projetos.js` com 5 telas, salvas em `projetos/img/af900/` (01 a 05) e com a capa pronta. Essas 5 servem para o caminho 3D da /projetos. Falta a **página individual do projeto**, que mostra a faixa completa de telas. Os outros projetos têm de 13 a 14 telas lá. Veja o bloco da "Amarus Freire Estética" e a pasta `projetos/img/af-estetica/` como referência.

## 1. Levantar o que falta
- Abra o site no navegador embutido e liste todas as seções na ordem em que aparecem, cada uma com um nome curto em português.
- Compare com as 5 telas que já existem (Abertura, Abertura no celular, O talhão, Por dentro peça por peça, Reserva da demonstração) e marque quais seções ainda não têm print.
- Monte a lista final com **13 a 14 telas** na ordem do site, no mesmo ritmo dos outros projetos: a cada 3 ou 4 telas de computador, uma de celular. Termine com a chamada final e o rodapé.
- **Me mostre essa lista antes de capturar.**

## 2. Capturar e renumerar
- Numere todas as telas de novo, na ordem do site (01, 02, 03…). Reaproveite os 5 prints que já existem, renomeando os arquivos para o novo número, e não tire esses prints de novo.
- Use o mesmo padrão:
  - computador: viewport 1920 × 1200, salvo como `NN.webp`, mais uma versão `NN-960.webp` (960 × 600);
  - celular: viewport 430 × 932 com escala 2×, salvo como `NN-celular.webp` (860 × 1864).
- Cada print mostra só uma tela visível, enquadrada pelo topo da seção. Antes de capturar, espere as animações e as imagens carregarem, feche banners e esconda o cursor.
- Use WebP com qualidade ~80 e arquivos de até ~250 KB. Se precisar de um script (Playwright/sharp), deixe-o no scratchpad e não instale nada no projeto.
- Abra cada arquivo para conferir e **me mostre os prints novos antes de mexer na lista.**

## 3. Separar caminho e página
Hoje `projetos/caminho.js` usa todas as `telas` de cada projeto. O combinado é que cada site tenha no máximo 3 a 5 telas no caminho e que a página do projeto mostre todas.
- Acrescente na lista um campo opcional `caminho: true` em cada tela que deve aparecer no caminho. No AF900, marque as 5 telas originais.
- No `caminho.js`, quando um projeto tiver telas marcadas, use só essas. Quando não tiver nenhuma, use as 5 primeiras.
- Documente o campo novo no comentário do topo de `lista-de-projetos.js`, no mesmo tom simples que já está lá.
- Atualize o bloco do AF900 com a lista completa de `telas`.

## 4. Conferir
Abra a /projetos no preview e confira três coisas:
- o caminho mostra só as telas marcadas do AF900;
- a página do AF900 mostra a faixa completa, na ordem do site;
- não aparece nenhum erro no console.

Não faça commit.
