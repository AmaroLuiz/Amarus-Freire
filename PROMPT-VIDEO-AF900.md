# Prompt — vídeo de 15 s do AF900

Modelo recomendado: **Opus 5.5, esforço alto**. Este é o primeiro vídeo e vira o molde dos próximos. Depois que o molde estiver pronto, os próximos vídeos podem ser feitos com o Sonnet 5.5 em esforço médio.

Cole o texto abaixo numa sessão nova do Claude Code aberta nesta pasta.

---

Quero o vídeo de 15 segundos do site **AF 900** (https://af900.amarusfreire.com.br) para a página inicial do portfólio da Amarus Freire. Siga à risca o arquivo `PADRAO-VIDEOS.md` na raiz do projeto: tamanhos, roteiro, gravação, montagem, pasta e checklist estão lá.

## Contexto importante
- O AF900 é um **modelo de portfólio, não um cliente real**. A "Amarus Freire Agronomia", a colheitadeira AF 900 e os números do site são fictícios, criados para mostrar o que o estúdio sabe fazer.
- Por isso, o vídeo não pode dar a entender que é um trabalho para um cliente. Nada de "cliente", depoimento ou "caso real". No fechamento, use algo como **"AF 900 · site de lançamento"** e, se couber, a palavra **"modelo"**, no mesmo espírito do selo "exemplo" da /projetos. Me mostre o texto do fechamento antes de renderizar.
- O que o vídeo precisa vender é a **capacidade do estúdio**: rolagem que conta uma história, máquina em 3D e interação.

## 1. Roteiro (me mostre antes de gravar)
Abra o site no navegador embutido e percorra tudo. Use os prints em `projetos/img/af900/` como mapa das seções. Proponha o roteiro nos 4 blocos do padrão e salve em `videos/af900/roteiro.md`. Uma sugestão de ponto de partida:
- **Gancho (0–2 s):** a abertura com a colheitadeira de faróis acesos e o título "AF 900".
- **Momentos fortes (2–10 s):** o talhão visto de cima com o mapa de vigor, a colheita andando com a rolagem, a máquina desmontando peça por peça e a troca de cor nos acabamentos.
- **Prova de uso (10–13 s):** os números da safra subindo, ou o formulário de reserva sendo preenchido com dados de exemplo.
- **Fechamento (13–15 s):** o texto combinado e a volta suave para o primeiro quadro.

## 2. Gravação
- Faça a gravação com Playwright, com rolagem programada e suave, em 60 fps. Grave a versão de computador em 1920 × 1080 e a de celular em 430 × 932 com escala 2×.
- O site usa 3D (WebGL), então espere a cena carregar de verdade antes de gravar. Se a captura travar ou perder quadros, grave trecho por trecho em vez de tudo de uma vez.
- Para o som do site, deixe-o mudo. Escolha "Completo" no controle de movimento do rodapé, para as animações aparecerem.
- Deixe os scripts e as gravações brutas no scratchpad. Na pasta `videos/af900/` vão só os arquivos finais.

## 3. Montagem
- Monte no Remotion seguindo a parte 4 do padrão: zoom lento de até 5%, transições pelo movimento, no máximo 2 palavras na tela, loop sem pulo, e a fonte e as cores da Amarus Freire no texto.
- Monte o projeto Remotion de um jeito reaproveitável para os próximos sites: o roteiro (trechos, tempos e texto do fechamento) fica num arquivo de configuração por projeto. Coloque o projeto numa pasta própria (`ferramentas/video/`), fora das páginas do site, e me diga antes se precisar instalar dependências.

## 4. Entrega
- Arquivos em `videos/af900/`: `pc.webm`, `pc.mp4`, `pc-poster.webp`, `celular.webm`, `celular.mp4` e `celular-poster.webp`.
- Passe pela checklist da parte 6 do padrão e me mostre o resultado item por item.
- Me envie os dois vídeos para eu assistir.
- **Ainda não coloque o vídeo na página inicial** (o lugar ainda não foi decidido) e não faça commit.
