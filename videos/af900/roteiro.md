# Roteiro — vídeo de 15 s do AF 900

Site: https://af900.amarusfreire.com.br
Natureza: **site-modelo de portfólio** (marca, máquina e números fictícios). O vídeo não fala em cliente, caso real nem depoimento.
O que o vídeo vende: rolagem que conta uma história, máquina em 3D e interação.

Base: 450 quadros a 30 fps (gravado a 60 fps e reduzido na montagem).

## Os 4 blocos

| Tempo | Bloco | Trecho do site | O que acontece na tela | Câmera (montagem) |
|---|---|---|---|---|
| 0,0 – 2,0 s | **Gancho** | 01 · Abertura (`#hero`) | Colheitadeira de faróis acesos no trigo ao amanhecer, título "AF 900." já assentado. Aos 0,8 s a rolagem começa e a câmera 3D sobe em direção ao talhão. | zoom 100 → 104 % |
| 2,0 – 4,0 s | Momento forte 1 | 02 · O talhão (`#talhao`) | A lavoura vista de cima: com a rolagem, o mapa de vigor acende numa varredura verde. Um ponto na cor da marca passa sobre o mapa e aparece a leitura "NDVI 0,7 · vigor bom". No celular, o ponto toca o mapa, mas a leitura não aparece no toque; fica o mapa acendendo. | zoom 103 → 100 % |
| 4,0 – 6,0 s | Momento forte 2 | 04 · Colheita (`#colheita`) | Rolagem contínua: a máquina avança colhendo, o rastro aparece no trigo e o painel "Área colhida / No tanque" sobe de 0 para cima. | zoom 100 → 104 % |
| 6,0 – 8,0 s | Momento forte 3 | 05 · Por dentro → modo livre | "Explorar a máquina em 3D" aberto; o ponto toca em **Desmontar** e as oito peças se afastam (plataforma, molinete, cabine, tanque…). | zoom 104 → 100 % |
| 8,0 – 10,0 s | Momento forte 4 | 09 · Acabamentos (`#acabamentos`) | O ponto toca em Terracota e a máquina troca de Musgo para Terracota numa varredura, girando no trigo. (A troca do site leva ~1,5 s, então cabe uma troca inteira, não três.) | zoom 100 → 103 % |
| 10,0 – 13,0 s | **Prova de uso** | 08 · A promessa (`#numeros`) | De perto: 540 cv e 13.800 L contando do zero, as linhas crescendo e os grãos caindo ao lado. | zoom 105 → 101 %, enquadrado nos dois primeiros números |
| 13,0 – 15,0 s | **Fechamento** | — | 13,0–13,3 s: os números se dissolvem no fundo da Amarus Freire (#03060B). 13,3–14,7 s: texto (abaixo). 14,7–15,0 s: dissolve de 0,3 s de volta ao 1º quadro da abertura. | parado |

Transições entre trechos: corte seco no meio do movimento de rolagem (a direção do movimento continua de um trecho para o outro). Sem wipe, giro ou brilho.

## Texto do fechamento (aprovado: proposta A)

Regra do padrão: no máximo 2 palavras por vez. Fonte Space Grotesk, branco #F5F7FA sobre #03060B, um fio azul #155EE7 de apoio.

**Proposta A (recomendada)** — dois tempos:
1. 13,3 – 14,0 s: **AF 900**
2. 14,0 – 14,7 s: **Site modelo**

Proposta B: **AF 900** → **Lançamento 3D**
Proposta C: **AF 900** → **Site de lançamento** (3 palavras; passa 1 do limite do padrão)

## Versão de celular

- Gravada num celular de verdade: viewport 430 × 932, escala 2× (quadro de 860 × 1864).
- O padrão pede 1080 × 1920 (9:16), que é um pouco mais "largo" que a tela do celular. A montagem amplia o quadro para 1080 de largura e corta ~18 % na altura, com o recorte escolhido por trecho no arquivo de configuração (por ex. no talhão fica o mapa, no "Desmontar" ficam as peças e o botão).
- Mesmos trechos e tempos; no celular o "Desmontar" é um toque, e o ponto da marca aparece no lugar do dedo.

## Gravação (como foi feita)

- URL com `?economico=0` (senão o navegador automatizado abre o site "em imagens") e, no computador, `&modelo=hero` (modelo completo da máquina; o celular usa o modelo do próprio celular).
- O tempo da página foi desacelerado 24× (relógio, `requestAnimationFrame`, timers e animações CSS) e gravado pelo screencast do Chrome; os quadros foram remontados a 60 fps no tempo da página. Resultado: 60 fps sem quadro repetido, mesmo com o 3D pesado.
- A medição de GPU do site foi desligada durante a gravação, para ele não baixar a resolução no meio de um trecho.

## Gravação (resumo do pedido)

- Playwright, rolagem programada e suave, 60 fps; desktop 1920 × 1080, celular 430 × 932 @2×.
- Antes de cada trecho: esperar o 3D carregar, recusar cookies ("Só os essenciais"), som mudo, movimento "Completo", barra de rolagem escondida, sem cursor (só o ponto da marca nos toques).
- Gravado trecho por trecho. Scripts e brutos ficam no scratchpad; aqui só os arquivos finais.

## Loop

Último quadro = primeiro quadro (o dissolve final termina exatamente no 1º quadro da abertura). O pôster é esse 1º quadro.
