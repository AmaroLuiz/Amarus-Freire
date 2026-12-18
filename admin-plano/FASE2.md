# Fase 2 — Build a partir dos dados + Serviços (branch `painel-admin`, sem commit)

## Como usar
```
node ferramentas/build/construir.mjs               # monta o site em _site/ (≈2 s; 1ª vez copia ~30 MB)
node ferramentas/build/construir.mjs --pendencias  # lista os textos públicos com "TODO"
node ferramentas/build/construir.mjs --estrito     # falha se houver "TODO" (o GitHub Actions usará este)
```
Desligar um serviço: em `conteudo/servicos/<id>.json`, `"ativo": false` e rodar o build.

## O que mudou
| Arquivo | O quê |
|---|---|
| `conteudo/` (novo) | `site.json`, `categorias/*.json` (3), `servicos/*.json` (24), `servicos-extras.json` (pacotes, planos, compromissos, depoimentos), `paginas/nao-disponivel.json` |
| `ferramentas/build/carregar.mjs` (novo) | lê `conteudo/`, valida (id, categoria, referências, alt da foto), aplica `ativo`/`ordem`, tira pacotes com serviço inativo (D2), filtra "Combina com" e depoimentos, lista os TODO (D9) |
| `ferramentas/build/construir.mjs` (novo) | copia o site para `_site/` (sem ferramentas, `conteudo/`, rascunhos, `.md`, fontes do Blender), apaga o que sobrou (D10), roda o gerador, tira do talão de Projetos o serviço inativo |
| `servicos/gerar.mjs` | lê do carregador e escreve em `_site/`; os mapas fixos viraram campos: `rotuloAtalho`, `cartaz` (letra desenhada, palavra grande, canto, hora), `demo.lede`, `demo.modelo`, `cta.especial`, `cartaz` da categoria; vitrine/atalhos do índice pulam serviço inativo; gera a página "não disponível", o `dados-servicos.js` e o sitemap só com ativos |
| `servicos/telas-*.mjs` | saíram os textos (agora no conteúdo); ficou só o desenho |
| `comecar-projeto/comecar.js` | nomes curtos e unidade vêm dos dados (`nomeCurto`, `preco.unidadeCurta`, D4); sugestão de objetivo ignora serviço inativo, o objetivo continua (D3) |
| `servicos/dados-servicos.js` | agora é **gerado** (cópia do que o build escreve em `_site/`); a versão antiga comentada fica no histórico do git |
| `ferramentas/comparar/prints.mjs`, `diferenca.mjs` (novos) | prints de página inteira (desktop 1440 / celular 390) e comparação com ffmpeg |
| `.gitignore` | `_site/` |

## Validação
- **HTML idêntico**: as 28 páginas de Serviços, o `404.html` e o `sitemap.xml` gerados em `_site/` são byte a byte iguais aos publicados (só muda o `?v=` de cache, que já mudava a cada geração). Todos os outros arquivos copiados para `_site/` são idênticos aos originais.
- **Prints** (`admin-plano/fase2-prints/`): `antes/` (repositório) × `depois/` (`_site/`); 10 de 28 dão pixel a pixel iguais. Os outros têm diferença invisível (PSNR > 60 dB) ou de altura, que é ruído de animação: o mesmo site atual fotografado duas vezes dá 9 de 28 iguais, e as mesmas variações (Sites no celular 9684 ↔ 9937 px; Software 9376 ↔ 9381 px; o 3D muda a cada abertura). Veja `comparacao.html` e `ruido.html`.
- **Teste de desativação** (Google Business, depois reativado): a página antiga mostra "Este serviço não está mais disponível" com `noindex` e sem canonical; sumiu da lista de Marketing (9 → 8), do celular e dos atalhos, do sitemap (32 → 31), do configurador, do "Combina com" de Sites; o pacote Presença saiu do índice e das categorias. No Começar projeto, o objetivo "Ser encontrado" sugere "Site, Identidade visual". Reativado, as 30 páginas voltaram a ser idênticas. Talão de Projetos testado com o E-commerce: o item some e volta.

## Pendências e avisos
- **`.claude/launch.json` e `.claude/servidor-estatico.mjs` não foram alterados**: o modo automático bloqueou a edição. Proposta: o servidor aceitar uma pasta (`node .claude/servidor-estatico.mjs 4179 _site`) e uma configuração `af-site` na porta 4179. Até lá, os prints usam o servidor próprio do `prints.mjs`.
- **Não mesclar no `main` antes da fase 5**: o site publicável agora é `_site/`. As páginas de Serviços que estão no repositório ficam como estão (iguais às geradas) até o GitHub Actions publicar `_site/`; depois disso elas saem do repositório.
- `_site/` fica dentro da pasta do OneDrive, que vai sincronizá-la (~30 MB).
- Fase 3: textos do índice de Serviços (vitrine, pacotes, planos, "Manda mensagem"), da home (FAQ com preços), Projetos e Quem somos ainda estão no código. Por isso os links das páginas escritas à mão só apontam para categorias, e o talão é ajustado pelo build.
- 11 textos públicos com "TODO" (`--pendencias`); com `--estrito` o build falha.
- Na pasta há mudanças de **outra sessão** (`projetos/caminho.js`, `projetos/lista-de-projetos.js`, `projetos/projetos.js`, `projetos/img/af900/…`): não entram no commit desta fase.
