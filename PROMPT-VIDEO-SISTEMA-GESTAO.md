# Prompt — vídeo de 15 s do sistema de gestão

Modelo recomendado: **Opus 5.5, esforço alto**. É o primeiro vídeo de um sistema (não de um site de rolagem), então o roteiro e a gravação mudam um pouco em relação ao molde.

Antes de colar:
- Rode o sistema no computador onde ele está (hoje em http://padaria.localhost:3100/ — o "padaria" é só o endereço local de teste, não o foco do sistema).
- Esse computador precisa ter esta pasta do portfólio (com `PADRAO-VIDEOS.md` e `ferramentas/video/`). Se não tiver, copie as duas coisas para lá, ou grave lá e traga as gravações brutas para cá.

Cole o texto abaixo numa sessão nova do Claude Code aberta nesta pasta.

---

Quero o vídeo de 15 segundos do **sistema de gestão da Amarus Freire**, que está rodando em http://padaria.localhost:3100/, para o portfólio. Siga à risca o `PADRAO-VIDEOS.md` e use o molde Remotion de `ferramentas/video/` (leia o `LEIAME.md` e copie `projetos/af900.ts`). O slug do projeto é **`sistema-gestao`**.

## Contexto
- É um **sistema de gestão para qualquer tipo de empresa** (comércio, serviços, indústria pequena…). O endereço local tem "padaria" só porque é o ambiente de teste: **o vídeo não pode dar a entender que é um sistema de padaria** nem de nenhum ramo específico.
- É um **produto de verdade, pronto, mas ainda sem clientes**. Vai para produção em breve. Por isso o vídeo não pode inventar uso real: nada de "usado por X empresas", depoimento, logo de cliente ou números que pareçam reais. Também não é um "modelo" como o AF 900: é um produto.
- No fechamento, use algo como **"Sistema de gestão"** ou o nome do sistema, se houver. Me mostre o texto do fechamento antes de renderizar.
- O que o vídeo precisa vender: **serve para qualquer empresa, funciona e é fácil de usar** — telas limpas e fluxo rápido do dia a dia.

## Dados e acesso
- Use só **dados de exemplo neutros**, que sirvam para qualquer ramo: uma empresa fictícia de nome genérico, produtos/serviços variados, clientes e valores fictícios. Se os dados de teste atuais forem de padaria (pães, bolos etc.), troque por dados genéricos num banco de teste, nunca no de produção. Me diga antes o que vai criar.
- Para entrar, use a conta de teste do seed ou do arquivo de exemplo de configuração do projeto. Não escreva senhas no chat nem no roteiro.
- Nada de e-mail, telefone, CPF/CNPJ ou endereço real na tela, e nada que mostre "padaria" (nome da empresa, barra de endereço, títulos).

## 1. Roteiro (me mostre antes de gravar)
Entre no sistema pelo navegador embutido e percorra todas as telas. Liste os módulos que encontrou e proponha o roteiro nos 4 blocos do padrão em `videos/sistema-gestao/roteiro.md`. Ponto de partida (ajuste ao que o sistema tem):
- **Gancho (0–2 s):** o painel principal já em movimento (indicadores e gráficos animando, ou a transição do login para o painel). Nunca tela parada.
- **Momentos fortes (2–10 s):** 3 ou 4 módulos que mostrem a amplitude do sistema — por exemplo: vendas/pedidos, estoque, financeiro (contas a pagar e receber), cadastro de clientes, relatórios.
- **Prova de uso (10–13 s):** uma ação completa de perto: um pedido sendo registrado e o total atualizando, ou uma conta sendo baixada e o saldo mudando. Clique aparece como o ponto azul da marca, nunca cursor.
- **Fechamento (13–15 s):** o texto combinado e a volta suave para o 1º quadro.

## 2. Gravação
- Playwright com ações programadas (cliques, digitação e rolagem), nunca feitas à mão. Computador 1920 × 1080; celular 430 × 932 com escala 2×, gravado no viewport de celular. Se o sistema não tiver versão de celular decente, me avise antes em vez de gravar algo quebrado.
- Digitação em ritmo humano, mas rápido. Esconda barra de rolagem, avisos, indicadores de desenvolvimento e qualquer aviso de ambiente.
- Scripts e gravações brutas ficam no scratchpad; em `videos/sistema-gestao/` só os arquivos finais.

## 3. Montagem
- Crie `ferramentas/video/projetos/sistema-gestao.ts` e registre em `projetos/index.ts`. Não mude `src/Video.tsx` para encaixar este projeto; se algo do molde não servir para um sistema (ex.: zoom num detalhe de formulário), me diga antes.
- Zoom lento de até 5% (pode puxar o zoom para o ponto da ação), cortes no ritmo, no máximo 2 palavras na tela, fonte e cores da Amarus Freire. Sem filtros.

## 4. Entrega
- `videos/sistema-gestao/`: `pc.webm`, `pc.mp4`, `pc-poster.webp`, `celular.webm`, `celular.mp4`, `celular-poster.webp`, gerados com `node renderizar.mjs sistema-gestao --gravacoes <pasta>`.
- Checklist da parte 6 do padrão, item por item — com atenção a dados reais na tela e a qualquer menção a "padaria".
- Me envie os dois vídeos para eu assistir.
- Não coloque o vídeo em nenhuma página e não faça commit.
