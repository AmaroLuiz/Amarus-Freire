# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Donos e gestores de pequenas e médias empresas de Goioerê (PR) e região que chegam ao site pelo Instagram, pelo Google ou por indicação. Muitos navegam pelo celular, sem vocabulário técnico, querendo saber "o que vocês fazem, quanto custa e como eu começo".

## Product Purpose
Site da Amarus Freire, agência digital local. Apresenta três frentes (Software, Marketing, Automação), mostra projetos e leva o visitante a uma conversa no WhatsApp (+55 44 92001-1084), que é o único canal de venda. Sucesso = conversa iniciada no WhatsApp com contexto suficiente para a equipe responder com uma proposta.

## Positioning
Agência da própria cidade que desenha e programa sem intermediário: o cliente fala no WhatsApp com quem faz, pode ter reunião presencial, paga por etapa e fica dono do código e do conteúdo. Tecnologia "de empresa grande" (3D, sistemas por assinatura, automação com n8n) para empresa pequena.

## Operating Context
Todo CTA do site termina em `wa.me/5544920011084` com mensagem pronta (`?text=`). Cliques em `[data-wa]` são medidos no Google Analytics (evento `click_whatsapp`, parâmetro `origem`). Páginas estáticas HTML/CSS/JS, sem build obrigatório; /servicos/ é gerado por `node servicos/gerar.mjs` a partir de `servicos/dados-servicos.js`.

## Capabilities and Constraints
- Serviços, preços "a partir de", pacotes e "combina com" vivem só em `servicos/dados-servicos.js`; tudo que mostra preço deve ler dali.
- Os preços estão marcados como fictícios até o dono revisar: qualquer estimativa deve se apresentar como "a partir de" e dizer que o valor final sai na conversa.
- O configurador /comecar-projeto/ (pedido em 2026-12-14) mostra estimativa ao vivo, faz o questionário completo (o que precisa, o que já existe, empresa, prazo, faixa de investimento, referências) e envia tudo como mensagem pronta no WhatsApp. Os botões "Começar projeto" do menu levam para ele.
- Nada é enviado a servidor: os dados só viajam dentro da mensagem do WhatsApp que o próprio cliente envia.

## Brand Commitments
Nome Amarus Freire; logo branco (`imagens/logoBranca.webp`, `imagens/nomeLogo.webp`). Voz direta, de dono para dono, em português do Brasil, sem jargão e sem promessa de viral. Vocabulário de botões aprovado em /teste-botoes/ (8 botões: Traço que acende, Compilar, Camadas 3D, Conversa no WhatsApp, Fluxo de automação, Gráfico que sobe, Modo grande empresa, Tíquete de vitrine) — CTAs novos usam só esses.

## Evidence on Hand
Projetos reais em /projetos/ (lista-de-projetos.js), fotos reais em /quem-somos/img/. Depoimentos ainda não existem (marcados TODO): não inventar depoimentos, clientes ou números.

## Product Principles
1. Todo caminho termina numa conversa no WhatsApp, com a mensagem já escrita.
2. Mostrar o valor de forma honesta ("a partir de"), nunca esconder nem prometer preço fechado.
3. Falar a língua do dono de empresa, não a da agência.
4. Tecnologia de empresa grande, atendimento de vizinho.
