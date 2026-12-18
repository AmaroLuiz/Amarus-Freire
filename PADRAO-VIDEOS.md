# Padrão dos vídeos de projeto

Vale para todo vídeo curto de site do portfólio (página inicial e /projetos). Siga este arquivo para que todos os vídeos fiquem com a mesma linguagem.

## 1. Arquivos

| Item | Computador | Celular |
|---|---|---|
| Tamanho | 1920 × 1080 (16:9) | 1080 × 1920 (9:16) |
| Duração | 15 s | 15 s |
| Quadros | 30 fps | 30 fps |
| Formatos | `.webm` (VP9) e `.mp4` (H.264) | `.webm` e `.mp4` |
| Peso | até 4 MB por arquivo | até 3 MB por arquivo |
| Áudio | nenhum (remover a trilha) | nenhum |
| Pôster | `.webp` com o 1º quadro, até 150 KB | `.webp`, até 120 KB |

**Pasta e nomes:** `videos/<projeto>/`, sem acento e sem espaço.

```
videos/af900/pc.webm
videos/af900/pc.mp4
videos/af900/pc-poster.webp
videos/af900/celular.webm
videos/af900/celular.mp4
videos/af900/celular-poster.webp
```

## 2. Roteiro de 15 segundos

| Tempo | Bloco | O que mostra |
|---|---|---|
| 0 – 2 s | Gancho | A abertura do site já em movimento. Nunca uma tela parada. |
| 2 – 10 s | Momentos fortes | 3 ou 4 trechos de 2 a 2,5 s cada: o que só aquele site tem (3D, mapa, galeria, efeito de rolagem). |
| 10 – 13 s | Prova de uso | Um detalhe de perto: um número subindo, um botão sendo usado, um formulário. Mostra que o site funciona. |
| 13 – 15 s | Fechamento | Nome do cliente + tipo de projeto. Depois volta suave para o primeiro quadro. |

Antes de gravar, anote o roteiro de cada vídeo em `videos/<projeto>/roteiro.md`, com os 4 blocos e os trechos escolhidos.

## 3. Gravação
- Grave o **site de verdade rolando**, não uma sequência de prints.
- A rolagem é **programada** (Playwright, 60 fps, rolagem suave), nunca feita à mão.
- Espere as imagens, o 3D e as animações de entrada carregarem antes de começar.
- Feche os avisos de cookies, banners e popups. Esconda a barra de rolagem.
- Grave sem moldura de navegador e sem cursor. Se um clique precisar aparecer, use um ponto discreto na cor da marca.
- Grave a versão de celular num viewport de celular de verdade (430 × 932, escala 2×), e não recortando a versão de computador.

## 4. Montagem (Remotion)
- **Câmera:** cada trecho tem um zoom lento de até 5% (para dentro ou para fora), com easing suave.
- **Transições:** pelo próprio movimento da rolagem, ou com um corte no ritmo. Não use efeitos prontos (wipe, giro, brilho).
- **Texto por cima:** no máximo 2 palavras por vez, só no fechamento. Use a fonte e as cores da Amarus Freire, nunca as do cliente.
- **Loop:** o último quadro precisa casar com o primeiro (mesma cena ou um fade curto de 0,3 s). O loop não pode dar "pulo".
- **Entrada e saída:** todos os vídeos começam e terminam no mesmo tom de fundo do site da Amarus Freire, para a vitrine parecer uma série.
- **Cor e nitidez:** sem filtros. As cores do site do cliente aparecem como são.

## 5. Uso no site
```html
<video muted loop playsinline preload="none" aria-hidden="true"
       poster="/videos/af900/pc-poster.webp">
  <source src="/videos/af900/pc.webm" type="video/webm">
  <source src="/videos/af900/pc.mp4"  type="video/mp4">
</video>
```
- Carregue e dê play só quando o vídeo aparecer na tela (IntersectionObserver), e pause quando ele sair.
- Abaixo de 768 px de largura, use os arquivos `celular`.
- Com `prefers-reduced-motion: reduce`, mostre só o pôster, sem play.
- O vídeo é decorativo (`aria-hidden`). O nome do projeto também precisa estar escrito em texto perto dele.

## 6. Conferência antes de publicar
- [ ] Dura 15 s, sem áudio e dentro do peso.
- [ ] O loop não dá pulo (assista 3 voltas seguidas).
- [ ] Sem cursor, aviso de cookies, barra de rolagem ou tela em branco.
- [ ] Nenhum dado real de terceiros aparece (formulários vazios ou com dados de exemplo).
- [ ] A versão de celular foi gravada no celular, não recortada.
- [ ] O pôster é o 1º quadro, para não dar troca brusca quando o vídeo começa.
- [ ] Testado na página: dá play ao aparecer, pausa ao sair, e com movimento reduzido mostra só o pôster.
