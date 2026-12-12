# Tomadas do hero da mesa: como renderizar (etapa 7 → etapa 8)

Arquivo: `hero-mesa/blender/mesa.blend`. Tudo a **30 fps**, Cycles, 160 amostras (com OIDN e o compositor `AF_acabamento_camera`).

Tudo fica numa cena só, a **`Mesa`**, com uma linha do tempo única. Cada tomada é uma câmera e uma faixa de quadros dessa linha do tempo. O script `tomada.py` (nesta pasta) prepara a `Mesa` para uma tomada (câmera, quadros, resolução, pasta de saída e motion blur) e o Blender renderiza na sequência. O .blend não é alterado.

| Vídeo | Quadros | Duração |
|---|---|---|
| 1. Cima (loop) | 1 a 180 | 6 s |
| 2. Inclinação | 180 a 284 | 3,5 s (105 quadros) |
| 3. Frente (loop) | 284 a 463 | 6 s |

## As 6 tomadas

| Tomada | Câmera | Quadros | Resolução | Saída (relativa ao .blend) |
|---|---|---|---|---|
| `V1_Cima` | `Cam_V1_Cima` | 1–180 | 1920×1080 | `render/1-cima/q_0001.png …` |
| `V2_Inclinacao` | `Cam_V2_Inclinacao` | 180–284 | 1920×1080 | `render/2-inclinacao/` |
| `V3_Frente` | `Cam_V3_Frente` | 284–463 | 1920×1080 | `render/3-frente/` |
| `V1_Cima_Vertical` | `Cam_V1_Cima_Vertical` | 1–180 | 1080×1920 | `render/1-cima-vertical/` |
| `V2_Inclinacao_Vertical` | `Cam_V2_Inclinacao_Vertical` | 180–284 | 1080×1920 | `render/2-inclinacao-vertical/` |
| `V3_Frente_Vertical` | `Cam_V3_Frente_Vertical` | 284–463 | 1080×1920 | `render/3-frente-vertical/` |

A tabela também está no texto `af_tomadas.py` do .blend (`TOMADAS`), que o `tomada.py` lê. A saída é uma sequência PNG (RGB, 8 bits), e cada arquivo leva o número do quadro na linha do tempo: o Vídeo 2 vai de `q_0180.png` a `q_0284.png`. "Sobrescrever" fica desligado e "marcador" (*placeholder*) ligado, então dá para parar e retomar o render, e até rodar duas instâncias na mesma tomada. Motion blur ligado (obturador 0,5).

## Linha de comando (etapa 8)

Na pasta `hero-mesa/blender`. A tomada vai **depois** do `--`; o `-a` ou `-f` vai **depois** do `--python`:

```powershell
& "C:\Program Files\Blender Foundation\Blender 5.2\blender.exe" -b mesa.blend --python tomada.py -a -- V1_Cima
```

- Um quadro só: `--python tomada.py -f 373 -- V3_Frente`.
- Prévia rápida (50%, 16 amostras), com outra saída: `--python tomada.py -o "$PWD\teste-q###" -f 284,373,463 -- V3_Frente --previa`. Foi assim que saíram as imagens `etapa7-*.png`.
- As amostras, a cor e a exposição são as da `Mesa` (160 amostras, AgX, exposição −1,15). Para mudar na etapa 8, mude na `Mesa` e salve, ou passe outro valor no `preparar()`.

## Emendas e loops

- O último quadro de um vídeo é o primeiro do seguinte: q180 (V1 → V2) e q284 (V2 → V3). Nas emendas, câmera, lente, foco e abertura são idênticos (conferido numericamente).
- Os loops têm o primeiro quadro igual ao último (q1 = q180, q284 = q463). Todas as animações contínuas têm período de **179 quadros**: vapor, luminária respirando, folhas e o granulado do compositor (semente = (quadro − 1) mod 179). A semente do Cycles é fixa (sem `use_animated_seed`).
- Conferido nas prévias (diferença por pixel, de 0 a 255): q1 × q180 do V1, no máximo 1; q284 × q463 do V3, no máximo 2; emenda V1→V2 (q180), 0,004% dos pixels acima de 3; emenda V2→V3 (q284), 0,08% dos pixels acima de 3 (até 20, só no alto do quadro). Essas sobras são ruído de amostragem com 16 amostras, porque a câmera do V2 tem chave de animação. Não aparecem no corte.
- **Para o loop no site (etapa 9):** como o primeiro e o último quadro são iguais, ao fazer o vídeo em loop **descarte o último quadro** (V1: use 1–179; V3: use 284–462). Assim o loop não "segura" um quadro repetido. O quadro final continua servindo de ponte para o vídeo seguinte.

## O que se mexe em cada tomada

**Vídeo 1 (cima):** a câmera desce 2,8 cm e volta (cosseno, ponto mais perto no q90). Vapor do café: volume `Vapor_cafe` (material `Vapor`, ruído que sobe com fusão cíclica, nó `Vapor_fase` de 0 a 1 em 179 quadros, densidade no nó `Vapor_densidade` = 8). A luminária "respira" ±3,5% (`Luz_luminaria` 30 W e a emissão do material `Lampada`), com dois senos (modificadores *Generator* nas curvas).

**Vídeo 2 (inclinação):**
- q180–192: o desenho do papel acende. O nó `Brilho_logo` vai de 0 a 2,2 no material `Papel_logo`, com a emissão #155EE7.
- q182–195: as 3 setas se desenham em luz. O nó `Desenho_setas` vai de −0,05 a 1,15 e revela cada seta do começo para a ponta, com a "cabeça" um pouco mais forte. Os nós têm prefixo `DL_`, e cada seta tem uma caixa no UV do papel.
- q195–284: a câmera gira em arco em volta do papel, de cima até a altura dos olhos (suavização *smootherstep*). O papel fica no centro horizontal o tempo todo e no centro vertical até mais ou menos o q236. Depois ele desce aos poucos até o enquadramento do Vídeo 3. A lente vai de 35 para 28 mm, e o foco passa do papel (f/4) para a parede (`Foco_frente`, f/2).

**Vídeo 3 (frente):** câmera parada, papel aceso (Brilho 2,2) e neon fixo. As folhas da `Planta_alta_folhas` e da `Planta_pendente_folhas` mexem com modificadores *Displace* (`Vento_X/Y/Z`, peso no grupo `Vento_peso`), guiados pelos empties `Vento_planta_A/B/C`, que andam em círculo dentro do ciclo de 179 quadros. A planta mexe também nos Vídeos 1 e 2, mas lá quase não aparece.
Carro: `Carro` (coleção Exterior) passa da direita para a esquerda na janela, entre os quadros 300 e 440 (no centro da janela por volta do q370). Tem 2 faróis (spot 600 W, luz branca amarelada de farol halógeno), lanternas vermelhas e carroceria escura. Fora desse intervalo as luzes ficam em 0 e o carro fica fora do quadro. A rua de perto (y 13–19) fica escondida pelo peitoril da janela, então o carro anda numa rua um pouco mais alta, mais para o fundo (y = 28,5; z = 0,4). O chão ali não aparece.

## Enquadramento das verticais

- `Cam_V1_Cima_Vertical`: (0; 0; 1,60), 39 mm. O papel fica centrado e a altura da imagem cabe dentro da profundidade da mesa (com uma lente mais aberta apareceria o chão atrás da mesa).
- `Cam_V3_Frente_Vertical`: mesma posição da `Cam_V3_Frente`, (0; −0,98; 1,00), 28 mm, mas inclinada a 82° (8° para baixo). O papel fica um pouco abaixo do centro, e o espaço do holograma logo acima dele, no centro da tela.
- `Cam_V2_Inclinacao_Vertical`: faz a mesma inclinação, de uma câmera vertical para a outra.

## Utilitários no .blend

- Texto `af_tomadas.py`: `montar()` refaz as 6 câmeras e as animações delas, e `preparar(nome)` configura a `Mesa` para uma tomada (é o que o `tomada.py` chama). Constantes no topo: `CICLO`, `APROX`, os enquadramentos verticais.
- A cena `Mesa` salva fica com a câmera `Cam_Teste_Cima`, quadros 1–463 e 1920×1080. As câmeras `Cam_Teste_Cima` e `Cam_Teste_Frente` continuam lá, sem animação, para os testes parados. Os marcadores V1, V2 e V3 na linha do tempo marcam o começo de cada vídeo e não trocam de câmera.
- **Duas armadilhas encontradas na etapa 7:**
  1. Não use cenas ligadas (*linked copy*) para as tomadas. Pela linha de comando, `-S <cena ligada>` renderizou com a câmera e as amostras da `Mesa`. Por isso tudo ficou numa cena só.
  2. Num script, `bpy.data.scenes[x].frame_set(n)` numa cena que não é a ativa **não** avalia a animação. Renderize sempre com `-a` ou `-f` na cena ativa.

## Tempo de render (medido na etapa 7, i5-1135G7, só CPU)

- 960×540 com 16 amostras: ~1 min 40 s por quadro. 480×270 com 160 amostras: ~1 min 55 s. 960×540 com 160 amostras: ~8 min 50 s.
- Isso dá uns **30 a 35 min por quadro em 1920×1080 com 160 amostras**. Os 6 vídeos somam 930 quadros (465 horizontais e 465 verticais), ou seja, **centenas de horas**. A etapa 8 precisa decidir antes de começar: menos amostras (com OIDN, 32 a 64 costuma bastar em vídeo), render em 1280×720 com upscale, ou renderizar primeiro só as horizontais.
- Cada quadro gasta uns 20 s só preparando a cena (texturas e o volume do vapor).

## Etapa 8, primeira rodada (em andamento desde 2026-12-11 09:10)

Só as 3 horizontais, em **1280×720 com 32 amostras** e OIDN, pelo script `render-etapa8.ps1` (nesta pasta):

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\render-etapa8.ps1
```

- Saída: `render/1-cima-1280x720/`, `render/2-inclinacao-1280x720/` e `render/3-frente-1280x720/` (`q_####.png`). Log: `render/etapa8.log`.
- Tempo medido por quadro: V1 2 min 05 s, V2 2 min 20 s, V3 1 min 40 s. Total estimado: **~15 h** (V1 ~6,3 h, V2 ~4,1 h, V3 ~5 h).
- Acompanhar: `Get-Content .\render\etapa8.log -Tail 20 -Wait`, ou contar os PNGs de cada pasta.
- Retomar (se o PC desligar ou a janela for fechada): rode o mesmo comando. Os quadros prontos são pulados, e um quadro interrompido no meio é refeito.
- O script impede a suspensão do Windows enquanto roda. Para parar, feche a janela minimizada do PowerShell ou use `Stop-Process -Name blender`.
- `tomada.py` agora aceita `--res LxA` e `--amostras N` depois do `--`. Os testes desta rodada estão em `etapa8-teste-v1-q090.png`, `-v2-q232` e `-v3-q373`.
- Verticais: segunda rodada, com `.\render-etapa8.ps1 -Tomadas V1_Cima_Vertical,V2_Inclinacao_Vertical,V3_Frente_Vertical -Res 720x1280`.
