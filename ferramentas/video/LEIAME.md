# Vídeos de projeto (Remotion)

Monta os vídeos de 15 s dos sites do portfólio, seguindo `PADRAO-VIDEOS.md` (raiz do site).
Fica fora das páginas: o build do site ignora `ferramentas/`, e `node_modules/` e `out/` estão no `.gitignore`.

## Como está organizado

| Arquivo | O que é |
|---|---|
| `projetos/<slug>.ts` | O roteiro de cada projeto: trechos (arquivo, segundo inicial, duração, zoom, foco, recorte no celular) e o texto do fechamento. |
| `projetos/index.ts` | A lista dos projetos com vídeo. |
| `src/Video.tsx` | A montagem, igual para todos: cortes secos, zoom lento, fundo da marca, texto (máx. 2 palavras por vez) e volta ao 1º quadro. |
| `src/tipos.ts` | O formato da configuração e as cores da marca. |
| `renderizar.mjs` | Renderiza e gera `pc`/`celular` em `.webm` e `.mp4` dentro do peso, mais os pôsteres `.webp`. |

## Projeto novo

1. Escreva o roteiro em `videos/<slug>/roteiro.md` (4 blocos do padrão).
2. Grave os trechos (Playwright, 60 fps): computador 1920 × 1080 em `d/<trecho>.mp4`, celular 430 × 932 @2× em `m/<trecho>.mp4`, numa pasta fora do projeto.
3. Copie `projetos/af900.ts` para `projetos/<slug>.ts`, ajuste trechos e texto, e adicione em `projetos/index.ts`.
4. Confira no estúdio: `npx remotion studio --public-dir=<pasta das gravações>`
5. Gere os arquivos: `node renderizar.mjs <slug> --gravacoes <pasta das gravações>`
6. Passe pela checklist da parte 6 do padrão.

## Gravação

O 3D pesado não grava liso em tempo real. A captura usada no AF 900 desacelera o tempo da página
(relógio, `requestAnimationFrame`, timers e animações CSS) 24 vezes, grava pelo screencast do Chrome
e remonta os quadros a 60 fps no tempo da página. Assim o vídeo fica liso mesmo quando a máquina
renderiza devagar. Cliques aparecem como um ponto azul da marca (#155EE7), nunca como cursor.
