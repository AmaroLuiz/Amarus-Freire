# Entrada "Portal no A" + Hero "Mesa com holograma"

Plano completo, do começo até o site publicado.
Status: **Referências aprovadas (2026-12-10).** Os vídeos **não** serão gerados no Kling ou no Veo (são pagos). **Toda a cena e os vídeos serão feitos no Blender**, de graça, usando as duas imagens como referência. **Mesa e parede montadas (etapas 3 e 4) e luz e acabamento aplicados (etapa 5), tudo em 2026-12-10, em `blender/mesa.blend`. Prévias da etapa 5: `blender/teste-etapa5-cima.png` e `teste-etapa5-frente.png`. Imagens de teste (etapa 6) feitas em 2026-12-11. Câmeras e animação das 3 tomadas + verticais (etapa 7) feitas em 2026-12-11: como renderizar está em `blender/TOMADAS.md`, e os quadros-chave em `blender/etapa7-*.png`. Próximo passo: Etapa 8 (render dos vídeos; antes, decidir amostras e resolução, porque em 1080p com 160 amostras cada quadro leva ~30 min).**

> Substitui o `PROMPT-VIDEO.md` antigo desta pasta. Ele fica guardado só como histórico.

---

## 0. O que já está decidido

| Item | Decisão |
|---|---|
| Ponta de cima da logo | **Software** |
| Ponta da esquerda | **Marketing** |
| Ponta da direita | **Automação** |
| Ordem do holograma | Software → Marketing → Automação |
| Portal | Entra no **A da palavra "Amarus"** |
| Horário da cena | **Noite** |
| Entrada nova | Substitui a Persiana. A Persiana fica guardada como 2ª opção (`/entradas/7-persiana/`) |
| Mesa | Natural: nem arrumada demais, nem bagunçada. Nada com cara de imagem genérica de IA |
| Cores da marca | Azul `#155EE7`, quase preto `#03060B`, branco `#F5F7FA` |
| Referências visuais | `referencia/ref-1-mesa-cima.webp` e `referencia/ref-2-mesa-frente.webp` (aprovadas) |
| **Vídeos** | **Blender 5.2** (já instalado). Sem Kling, sem Veo, sem custo |
| Materiais 3D | Só gratuitos: modelados por mim ou da **Poly Haven** (licença livre, CC0). Nada de gerador pago |

---

## 1. As referências aprovadas (a "bíblia" da cena)

A cena 3D no Blender copia estas duas imagens: posição dos objetos, cores, luz e clima.

### Referência 1: mesa vista de cima (`ref-1-mesa-cima.webp`)

| Onde (na imagem) | O que tem |
|---|---|
| Centro | Folha de papel creme, levemente torta, canto de cima à direita dobrado. Logo AF desenhada à mão (parte esquerda azul, resto preto, hachura de caneta), grade fina a lápis |
| No papel, em cima | Seta reta para cima → **SOFTWARE** (sublinhado) |
| No papel, embaixo à esquerda | Seta curva → **MARKETING** |
| No papel, embaixo à direita | Seta curva → **AUTOMAÇÃO** |
| Sobre o papel, à esquerda | Lapiseira preta na diagonal |
| Canto de cima à esquerda | Luminária preta fosca apontada para o papel (única luz quente) |
| Esquerda | Xícara branca com café pela metade, marca de copo na madeira |
| Embaixo à esquerda | Caderno preto com elástico, cortado pela borda |
| Em cima, no centro | Dois post-its amarelos: "Site / Campanha / Clientes" e "Foco!" (ponta descolando) |
| Em cima à direita | Notebook prata aberto, tela com brilho azul frio |
| Direita | Celular preto com a tela apagada, na diagonal |
| Mesa | Nogueira escura com veios, riscos leves, ~40% de madeira vazia |
| Luz | Foco quente da luminária no papel, caindo para escuro nas bordas; azul frio do notebook à direita |

### Referência 2: mesma mesa vista de frente (`ref-2-mesa-frente.webp`)

| Onde | O que tem |
|---|---|
| Primeiro plano | O papel com a logo (desfocado), lapiseira, caderno à esquerda, celular à direita |
| Esquerda | Luminária acesa, xícara, planta alta na quina |
| Direita | Notebook com site azul na tela |
| Parede | Grafite escura com textura de reboco |
| Parede, esquerda/centro | 3 quadros pretos com layouts de sites |
| Parede, meio | Prateleira de nogueira: livros, objeto de latão, câmera analógica, planta pendente |
| Parede, direita | **Neon azul da logo AF** |
| Direita | Janela com persiana, cidade pequena à noite com postes acesos |

### Vantagens de fazer no Blender
1. **As palavras do papel ficam sempre certas**: o desenho vira uma textura feita a partir da sua logo real, sem erro de letra.
2. **Os quadros da parede mostram os seus 4 sites reais** (AFArquitetura, AFMarcenaria, Japa Arte, Estética), em vez de sites inventados.
3. **O neon é a logo AF exata**, feita a partir do arquivo original.
4. **Mesma mesa em todos os ângulos**: é uma cena 3D só, então não existe o risco de "a mesa mudar no meio do vídeo".
5. **Versão de celular sem gerar nada novo**: é só outra câmera, na vertical.
6. **Dá para escurecer a parede só atrás do holograma** direto na cena.

### Ponto de atenção
Uma cena 3D tende a ficar um pouco "limpa demais" comparada a uma foto. Para chegar perto da referência uso: renderização realista (Cycles), texturas reais de madeira, papel e reboco, pequenas imperfeições (riscos, marca de copo, poeira), desfoque de lente e granulado de filme. Antes de gerar o vídeo eu te mostro **imagens paradas de teste** para você aprovar.

---

## 2. O roteiro completo (o que o visitante vê)

### Parte A: a entrada (uns 4 segundos)

| Tempo | O que acontece |
|---|---|
| 0,0 s | Tela quase preta (`#03060B`) |
| 0,3 s | A logo AF aparece no **centro**, com um fade suave e crescendo um pouquinho |
| 1,3 s | A logo desliza para a **esquerda** e o traço **`|`** cresce de cima para baixo ao lado dela |
| 1,9 s | **"Amarus Freire"** entra vindo da **direita**, letra por letra |
| 2,6 s | Pausa curta. O conjunto `Logo | Amarus Freire` fica centralizado |
| 3,0 s | **Portal:** o vão de dentro do **A de "Amarus"** se abre como uma janela. Lá dentro já se vê a mesa de cima. A câmera "mergulha" no A até a mesa ocupar a tela toda |
| 4,0 s | Fim da entrada: o visitante está no hero |

- Feita em **código**: letras nítidas, carrega na hora.
- Quem volta ao site vê uma versão curta (uns 1,2 s). Tem botão **"pular"**.
- Quem configurou o aparelho para "reduzir movimento" vê só um fade simples.

### Parte B: o hero (a mesa)

| Tempo | O que acontece | Mídia usada |
|---|---|---|
| 4,0 s | Mesa vista de cima, câmera respirando bem devagar | **Vídeo 1** (Blender, loop) |
| 4,8 s | O desenho da logo no papel **acende** em azul e as 3 setas se "desenham" em luz | **Vídeo 2** (Blender): o brilho já sai renderizado, encaixado no desenho |
| 5,3 s | A câmera **inclina** de cima até a altura dos olhos (uns 3 s). A parede aparece | **Vídeo 2** (continuação) |
| 8,3 s | A logo **sobe do papel como holograma**, em pé, girando devagar | **Vídeo 3** (Blender, loop) + holograma em código |
| 9 s | Foco em **Software** (ponta de cima): nome + frase curta | código |
| 11,5 s | Foco em **Marketing** (ponta esquerda) | código |
| 14 s | Foco em **Automação** (ponta direita) | código |
| 16,5 s | Aparecem o **título** ("Sua empresa merece tecnologia de grande empresa.") e o botão **"Pedir orçamento" (WhatsApp)**. O holograma continua girando | código |

Os 3 vídeos saem da mesma cena do Blender: o último quadro de um é o primeiro do outro, então tudo emenda sem pulo.

- Cada tema do holograma é **clicável** e leva para a parte do site sobre aquele serviço.
- Frases provisórias (você aprova depois):
  - **Software:** "Sites e sistemas sob medida para o seu negócio."
  - **Marketing:** "Presença e conteúdo que trazem cliente de verdade."
  - **Automação:** "WhatsApp e processos rodando sozinhos, 24 horas."

---

## 3. Como cada parte é feita

| Parte | Ferramenta | Por quê |
|---|---|---|
| Entrada (logo, `|`, nome, portal) | Código | Nitidez total, carrega rápido |
| Cena da mesa + parede | **Blender 5.2** | Grátis, mesma mesa em todos os ângulos, controle total |
| Vídeos 1, 2 e 3 (+ verticais) | **Blender**, renderizado no seu computador | Sem custo |
| Holograma + textos | Código (Three.js), por cima do Vídeo 3 | Logo perfeita, textos editáveis e clicáveis |
| Título e botão | Código | SEO (Google) e conversão |

**Como eu controlo o Blender:** pela conexão "MCP do Blender" que já está configurada aqui (eu monto a cena e vejo o resultado). A renderização final dos vídeos pode rodar em segundo plano, pela linha de comando, sem você precisar mexer no Blender.

---

## 4. As 3 tomadas do Blender

| Vídeo | Câmera | Duração | O que se mexe |
|---|---|---|---|
| **1. Cima (loop)** | Exatamente de cima, como na Ref. 1 | 6 s | Quase nada: vapor do café, a luz da luminária "respira", a câmera se aproxima um tiquinho e volta. Começa e termina no mesmo quadro |
| **2. Inclinação** | Começa de cima, termina na altura dos olhos, como na Ref. 2 | 3,5 s | O desenho do papel acende em azul (0,5 s) e a câmera inclina com aceleração e freada suaves. O papel fica sempre no centro |
| **3. Frente (loop)** | Altura dos olhos, como na Ref. 2 | 6 s | Neon aceso e firme, folhas da planta mexendo de leve, um farol de carro passando lá longe na janela. Começa e termina no mesmo quadro |

- **Computador:** 1920×1080, 30 quadros por segundo.
- **Celular:** as mesmas 3 tomadas com uma câmera vertical (1080×1920), reenquadradas.
- **Sem som.**
- **Como ficou (etapa 7):** uma linha do tempo só na cena `Mesa`: Vídeo 1 nos quadros 1–180, Vídeo 2 em 180–284 e Vídeo 3 em 284–463. Cada tomada (e cada vertical) tem a sua câmera e é renderizada com `blender -b mesa.blend --python tomada.py -a -- V1_Cima`. Os detalhes estão em `blender/TOMADAS.md`. As 3 setas se "desenham" em luz junto com a logo. O carro passa na janela por volta do segundo 3 do Vídeo 3.

---

## 5. Passo a passo

| # | Etapa | Quem | Modelo | Esforço | Status |
|---|---|---|---|---|---|
| 1 | Imagens de referência (GPT Image) | Você | — | — | ✅ Feito |
| 2 | Preparar o Blender: abrir o Blender 5.2 e ligar a conexão MCP (eu te guio clique a clique) | Você + eu | Sonnet 5.5 | Baixo | ⏳ **Próximo** |
| 3 | Montar a mesa: madeira, papel com a logo e as setas, luminária, xícara, caderno, post-its, notebook, celular, lapiseira | Eu | **Opus 5.5** | **Alto** | ✅ Feito (2026-12-10) |
| 4 | Montar a parede: reboco, prateleira, quadros com os seus 4 sites, neon AF, janela com a cidade à noite | Eu | **Opus 5.5** | **Alto** | ✅ Feito (2026-12-10) |
| 5 | Luz e acabamento realista (luminária quente, brilho azul, imperfeições, granulado) | Eu | **Opus 5.5** | **Muito alto (xhigh)** | ✅ Feito (2026-12-10) |
| 6 | Imagens paradas de teste (cima e frente) para você comparar com as referências | Eu → **você aprova** | Opus 5.5 | Médio | ✅ Feito (2026-12-11, aprovado) |
| 7 | Câmeras e animação das 3 tomadas (+ câmera vertical do celular) | Eu | **Opus 5.5** | **Alto** | ✅ Feito (2026-12-11). Ver `blender/TOMADAS.md` |
| 8 | Renderizar os vídeos (pode levar horas; roda sozinho) | Eu inicio, o computador trabalha | Sonnet 5.5 | Baixo | 🔄 Em andamento (2026-12-11): horizontais em 1280×720 e 32 amostras, ~15 h. Ver `blender/TOMADAS.md` |
| 9 | Preparar os vídeos para o site (compressão, emenda do loop, imagem de capa) | Eu | Sonnet 5.5 | Médio | ✅ Feito (2026-12-12): horizontais em `video/` (MP4 + WebM + capas), teste em `video/teste.html`. Verticais ficam para a 2ª rodada |
| 10 | Construir a entrada (logo, `|`, nome, portal no A) | Eu | **Opus 5.5** | **Alto** | ⏳ |
| 11 | Construir a sequência do hero (os 3 vídeos emendados) | Eu | **Opus 5.5** | **Alto** | ✅ Feito (2026-12-12): `js/hero-videos.js` + `css/hero-videos.css`, teste em `/hero-mesa/teste-hero/` (entrada + vídeos + holograma). Celular ainda com os horizontais (ponto de troca: `vertical` no JS) |
| 12 | Construir o holograma 3D com os 3 focos | Eu | **Opus 5.5** | **Muito alto (xhigh)** | ⏳ |
| 13 | Título, frases dos temas, botão do WhatsApp, links. **Título (h1) aos 16,5 s: "Sua empresa merece tecnologia de grande empresa."** (subtítulo sugerido: "Sites, marketing e automação feitos sob medida."), logo acima do botão "Pedir orçamento" | Eu | Sonnet 5.5 | Médio | ✅ Feito (2026-12-12) na página de teste `/hero-mesa/teste-hero/`: título, subtítulo e botão no topo do estado final |
| 14 | Versão de celular | Eu | Opus 5.5 | Alto | ⏳ |
| 15 | Velocidade e Google (peso, Lighthouse) | Eu | Sonnet 5.5 | Alto | ⏳ |
| 16 | Revisão final com prints, em computador e celular | Eu → **você aprova** | Opus 5.5 | Médio | ⏳ |
| 17 | Trocar a Persiana pela entrada nova (Persiana guardada) e publicar | Eu, após o seu "ok" | Sonnet 5.5 | Baixo | ⏳ |

Como trocar modelo e esforço: no app, use o seletor de modelo e de esforço na caixa de mensagem antes de pedir cada etapa.

Onde ficam os arquivos:
- cena do Blender: `hero-mesa/blender/mesa.blend`
- texturas feitas a partir da logo e dos sites: `hero-mesa/blender/texturas/`
- vídeos: `hero-mesa/video/` (`1-cima.mp4`, `2-inclinacao.mp4`, `3-frente.mp4` e as versões `-vertical`)

---

## 6. Briefing da cena 3D (o "prompt" do Blender)

Instruções que eu sigo ao montar a cena, nas etapas 3 a 7:

```
CENA: estúdio pequeno de web e marketing, tarde da noite. Copiar a composição, as posições
e a luz de referencia/ref-1-mesa-cima.webp (vista de cima) e referencia/ref-2-mesa-frente.webp
(vista de frente). Escala real em metros.

MESA: tampo de nogueira escura, 1,60 x 0,80 m, 3 cm de espessura. Textura PBR de madeira
(Poly Haven) + riscos leves, marca de copo perto da xícara, poeira fina com rugosidade variando.

PAPEL (centro, girado ~4°): A3, papel creme com fibra, canto superior direito levemente
curvado (deformação real, não plana). Textura desenhada a partir de favicon.svg: logo AF com
a parte esquerda azul (#2F55FF) e o resto preto, com hachura de caneta; grade fina a lápis;
setas e palavras SOFTWARE (cima), MARKETING (baixo-esquerda), AUTOMAÇÃO (baixo-direita) em
letra de forma de arquiteto. Segunda camada de emissão azul (#155EE7) só no traço da logo e
das setas, desligada por padrão e acesa no Vídeo 2.

OBJETOS (posições da Ref. 1): luminária articulada preta fosca no canto superior esquerdo
apontada para o papel; xícara branca com café pela metade à esquerda (+ vapor sutil); caderno
preto com elástico no canto inferior esquerdo, cortado pela borda; 2 post-its amarelos em
cima no centro ("Site / Campanha / Clientes" com caixinhas e "Foco!", ponta descolando);
notebook prata aberto no canto superior direito com tela azul e branca (layout de um dos
sites reais, borrado); celular preto com a tela apagada à direita, na diagonal; lapiseira
preta na diagonal sobre a borda esquerda do papel. Nada alinhado perfeitamente; ~40% de
madeira vazia.

PAREDE (1,5 m atrás da mesa, visível só na vista de frente): reboco grafite com textura
de espátula; prateleira de nogueira com livros reais (de pé e deitados), objeto de latão,
câmera analógica e planta pendente; 3 molduras pretas finas com prints dos sites reais
(projetos/img), levemente desalinhadas; neon azul da logo AF exata (tubo, sem letras),
brilho baixo e firme; janela à direita com persiana e cidade pequena do interior à noite
(fundo desfocado com postes quentes); planta alta na quina esquerda. A área da parede logo
acima do papel fica mais calma e escura (é onde o holograma aparece).

LUZ: luz principal = lâmpada quente (~2700 K) da luminária, foco no papel, caindo para escuro
nas bordas. Secundárias: brilho azul frio da tela do notebook, neon azul na parede, luz fria
fraca da janela. Ambiente muito baixo. Nada estourado.

CÂMERA E ACABAMENTO: Cycles, lente 35 mm na vista de cima e 28 mm na de frente,
profundidade de campo leve (na vista de frente o papel desfoca um pouco), granulado de filme
fino, vinheta suave, cor natural (sem teal-and-orange, sem neon exagerado, sem aparência de
plástico ou de CGI).

EVITAR: qualquer objeto clichê de banco de imagem (suculenta no vasinho, óculos sobre o
caderno, fone, teclado RGB), arrumação simétrica, mesa "de catálogo", pessoas, mãos, marcas
de outras empresas.
```
