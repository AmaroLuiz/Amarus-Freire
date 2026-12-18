# Roteiro — vídeo de 15 s do O Primeiro Corte (一の太刀)

Site: O Primeiro Corte (gravado do projeto local, `http://localhost:3000`).
Natureza: **modelo de portfólio**, como o AF 900. O vídeo não fala em cliente, caso real nem depoimento.
O que o vídeo vende: 3D cinematográfico guiado pela rolagem. Quase não há texto no site; quem conta a história é a rolagem.

Base: 450 quadros a 30 fps (gravado a 60 fps no tempo da página e reduzido na montagem).

## Os 4 blocos (computador, 1920 × 1080)

| Tempo | Bloco | Trecho do site | O que acontece na tela | Câmera (montagem) |
|---|---|---|---|---|
| 0,0 – 2,0 s | **Gancho** | Abertura (carregamento → golpe) | A linha de luz no preto, o brilho correndo por ela; a tela se abre, a katana cai e crava no centro e a tinta vermelha explode. Começa já com o brilho andando (nada parado). | zoom 100 → 104 % |
| 2,0 – 4,0 s | Momento forte 1 | I. A Forja (têmpera) | A lâmina em brasa desce para a água e a fumaça vermelha sobe, com a rolagem andando. | zoom 103 → 100 % |
| 4,0 – 6,0 s | Momento forte 2 | II. Os Estágios (4º estágio) | O samurai de armadura caminha sob o torii, céu vermelho e névoa; a rolagem leva a câmera pelo cenário. | zoom 100 → 104 % |
| 6,0 – 8,0 s | Momento forte 3 | III. O Corte | O samurai ergue a katana e o golpe risca a tela num traço vermelho; a imagem se parte na diagonal. | zoom 104 → 100 % |
| 8,0 – 10,0 s | Momento forte 4 | IV. A Lâmina (abertura do capítulo) | A katana inteira de lado, do cabo vermelho à ponta, deslizando devagar com a rolagem antes de a câmera mergulhar no cabo. | zoom 100 → 103 % |
| 10,0 – 13,0 s | **Prova de uso** | Índice lateral (一 · I · II · III · IV · 終) | No fim da abertura, o ponto azul da marca vai até o "II" do índice e clica; a página corre sozinha pela Forja até "II. Os Estágios", e o índice acompanha (a barra enche e a marca passa de 一 para I e II). | zoom 105 → 101 %, puxado para o lado do índice |
| 13,0 – 15,0 s | **Fechamento** | — | 13,0–13,3 s: a cena se dissolve no fundo da Amarus Freire (#03060B). 13,3–14,7 s: texto (abaixo). 14,7–15,0 s: dissolve de 0,3 s de volta ao 1º quadro (a linha de luz no preto). | parado |

Transições: corte seco no meio do movimento de rolagem. Sem wipe, giro ou brilho.

## Versão de celular (430 × 932 @2×, montada em 1080 × 1920)

Mesmos tempos e o mesmo gancho, forja, torii e golpe. Duas trocas, porque o site muda no celular:

- **Momento forte 4:** a katana deitada não cabe inteira na tela estreita (aparece só a lâmina). No lugar, a katana inteira do Encerramento: ela entra na diagonal, do cabo vermelho à ponta, sobre o preto.
- **Prova de uso:** o índice lateral não existe no celular (fica escondido abaixo de 768 px). No lugar, o ponto da marca faz o papel do dedo: arrasta para cima na Forja e, com isso, o lingote em brasa se dobra e o contador de dobras sobe. Mostra que é a rolagem do visitante que conduz a cena.

## Texto do fechamento (aprovado)

Regra do padrão: no máximo 2 palavras por vez. Fonte Space Grotesk, branco #F5F7FA sobre #03060B, fio azul #155EE7.

1. 13,3 – 14,0 s: **Primeiro Corte**
2. 14,0 – 14,7 s: **Imersão 3D**

(Propostas anteriores: "Primeiro Corte → Modelo 3D", "Primeiro Corte → Experiência 3D", "O Primeiro Corte → Modelo 3D". Escolhido: "Imersão 3D".)

## Gravação

- Mesma captura do AF 900: o tempo da página (relógio, `requestAnimationFrame`, timers e animações CSS) desacelerado e gravado pelo screencast do Chrome; os quadros são remontados a 60 fps no tempo da página.
- Antes de cada trecho: esperar o 3D sair do "Carregando" (exceto o gancho, que grava justamente a linha do carregamento se abrindo), esconder a barra de rolagem, o cursor-lâmina do site e o indicador "N" do Next.js.
- Clique e toque aparecem como o ponto azul da marca (#155EE7), nunca cursor.
- Gravado trecho por trecho. Scripts e brutos ficam fora do projeto; aqui só os arquivos finais.

## Loop

O último quadro casa com o primeiro: o dissolve final termina exatamente no 1º quadro (a linha de luz no preto). O pôster é esse 1º quadro.
