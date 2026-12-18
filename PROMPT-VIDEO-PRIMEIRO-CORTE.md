# Prompt — vídeo de 15 s do "O Primeiro Corte"

Modelo recomendado: **Sonnet 5.5, esforço médio** (o molde já existe desde o AF 900). Se a gravação do 3D der trabalho, troque para Opus 5.5.

Antes de colar: deixe o site rodando em http://localhost:3000 (é um projeto Next.js em modo de desenvolvimento).

Cole o texto abaixo numa sessão nova do Claude Code aberta nesta pasta.

---

Quero o vídeo de 15 segundos do site **O Primeiro Corte** (一の太刀), que está rodando em http://localhost:3000, para o portfólio da Amarus Freire. Siga à risca o `PADRAO-VIDEOS.md` na raiz do projeto, e use o molde Remotion que já existe em `ferramentas/video/` (leia o `LEIAME.md` dele e copie `projetos/af900.ts`). O slug do projeto é **`primeiro-corte`**.

## Contexto
- O site é uma experiência de rolagem quase toda em 3D (WebGL), em fundo preto e vermelho, contada em capítulos: **Abertura → I. A Forja → II. Os Estágios → III. O Corte → IV. A Lâmina → Encerramento**, com o botão "Dar o primeiro corte".
- Quase não tem texto na página: quem conta a história é a rolagem. O vídeo precisa vender isso: **3D cinematográfico guiado pela rolagem**.
- O Primeiro Corte é um **modelo de portfólio, não um cliente real**, como o AF 900. Foi criado para mostrar o que o estúdio sabe fazer.
- Por isso, o vídeo não pode dar a entender que é um trabalho para cliente. Nada de "cliente", depoimento ou "caso real". No fechamento, use algo como **"O Primeiro Corte · experiência 3D"** e, se couber, a palavra **"modelo"**, no mesmo espírito do selo "exemplo" da /projetos. Me mostre o texto do fechamento antes de renderizar.

## 1. Roteiro (me mostre antes de gravar)
Abra o site no navegador embutido e percorra tudo devagar: as cenas mudam com a rolagem, então pare em vários pontos de cada capítulo. Proponha o roteiro nos 4 blocos do padrão e salve em `videos/primeiro-corte/roteiro.md`. Ponto de partida:
- **Gancho (0–2 s):** a abertura, com a linha de luz no preto se abrindo no primeiro corte. Comece já em movimento.
- **Momentos fortes (2–10 s):** a forja (lâmina em brasa e fumaça vermelha), o samurai de armadura sob o torii no céu vermelho, o golpe do capítulo III e a katana inteira de lado, do cabo vermelho à ponta (capítulo IV).
- **Prova de uso (10–13 s):** o índice lateral (I–IV) acompanhando a rolagem, ou um clique num capítulo do menu levando à cena. Clique aparece como o ponto azul da marca, nunca cursor.
- **Fechamento (13–15 s):** o texto combinado sobre o fundo da marca e a volta suave para o 1º quadro (que é preto, então o loop casa fácil).

## 2. Gravação
- Use a mesma captura do AF 900 (tempo da página desacelerado + screencast do Chrome, remontado a 60 fps), descrita no `LEIAME.md`. Computador 1920 × 1080; celular 430 × 932 com escala 2×, gravado no viewport de celular.
- Espere o 3D sair do estado "Carregando" antes de cada trecho. Esconda a barra de rolagem e o indicador de desenvolvimento do Next.js (o "N" no canto inferior esquerdo) — ele não pode aparecer no vídeo.
- Grave trecho por trecho. Scripts e gravações brutas ficam no scratchpad; em `videos/primeiro-corte/` só vão os arquivos finais.

## 3. Montagem
- Crie `ferramentas/video/projetos/primeiro-corte.ts` e registre em `projetos/index.ts`. Não mude `src/Video.tsx` para encaixar este site; se algo do molde não servir, me diga antes.
- Zoom lento de até 5%, cortes no ritmo, no máximo 2 palavras na tela, fonte e cores da Amarus Freire. Sem filtros: o vermelho e o preto do site aparecem como são.

## 4. Entrega
- `videos/primeiro-corte/`: `pc.webm`, `pc.mp4`, `pc-poster.webp`, `celular.webm`, `celular.mp4`, `celular-poster.webp`, gerados com `node renderizar.mjs primeiro-corte --gravacoes <pasta>`.
- Passe pela checklist da parte 6 do padrão e me mostre item por item (atenção especial: o "N" do Next.js e telas pretas vazias de carregamento).
- Me envie os dois vídeos para eu assistir.
- Não coloque o vídeo em nenhuma página e não faça commit.
