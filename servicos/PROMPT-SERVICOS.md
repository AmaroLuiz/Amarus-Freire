# Prompt: página de Serviços da Amarus Freire

> Cole tudo abaixo da linha numa nova janela de contexto, aberta na pasta do projeto.

---

Você vai criar a seção **Serviços** do site da Amarus Freire, um site estático em HTML, CSS e JavaScript puro (sem framework e sem build) na pasta deste repositório. Ela é composta por uma página-índice, três páginas de categoria e uma página para cada serviço. O objetivo único é **exibir cada serviço tão bem que o visitante peça orçamento**.

Antes de escrever código, leia o projeto para seguir as convenções existentes:
- `index.html` (home): nav, menu, rodapé, link do WhatsApp, as listas de serviços da oferta (`#offer`), o processo em 4 etapas (`#processo`) e o FAQ.
- `css/bundle.css` (tokens em `:root`), `quem-somos/quem-somos.css` e `projetos/projetos.css`: como as páginas internas definem a própria identidade.
- `projetos/lista-de-projetos.js`: projetos de portfólio que podem ilustrar serviços.
- `quem-somos/index.html` e `projetos/index.html`: estrutura de uma página interna (head, SEO, preloader, nav, rodapé, cursor).

Se tiver as skills disponíveis, use `taste-skill:design-taste-frontend` ou `impeccable:impeccable` para a direção visual e `gsap-skills:gsap-scrolltrigger` para o scroll.

## 1. Contexto do negócio

- **Quem somos:** agência nova de software, marketing e automação em **Goioerê (PR)**, atendendo a região. Tudo em português do Brasil.
- **Proposta central:** *levamos a tecnologia de grandes empresas para o pequeno e médio negócio.*
- **Cliente ideal:** pequeno e médio empresário que quer elevar o nível da sua empresa.
- **Dores do cliente:** não tem tecnologia para evoluir e só encontra serviços de baixa qualidade e preço alto.
- **Maior objeção hoje:** falta de confiança, porque a agência é nova, tem poucos clientes e ainda não é conhecida.
- **Tom de voz:** ousado e criativo. Frases curtas, afirmativas, com atitude, sem jargão vazio e sem clichês de agência ("soluções inovadoras", "alavancar", "transformação digital").
- **Ação principal (CTA):** **Pedir orçamento**, via WhatsApp `https://wa.me/5544920011084`, com mensagem pré-preenchida citando o serviço ou pacote (`?text=` com encodeURIComponent).

## 2. Arquitetura de páginas

```
/servicos/                         → índice: as 3 frentes + destaques + pacotes + planos recorrentes
/servicos/software/                → categoria com todos os serviços de software
/servicos/marketing/               → categoria com todos os serviços de marketing
/servicos/automacao/               → categoria com todos os serviços de automação
/servicos/<categoria>/<servico>/   → página individual de cada serviço
```

- Fluxo: índice → clique em "Software" → página da categoria com os serviços detalhados → clique num serviço → página individual com todas as informações.
- **Todo o conteúdo vem de um único arquivo de dados**, `servicos/dados-servicos.js` (categorias, serviços, pacotes, planos e preços). As páginas são renderizadas a partir dele, mas cada página precisa ter seu próprio `index.html` com título, meta description, H1 e conteúdo principal já no HTML para SEO. Gere esses HTMLs a partir dos dados, por exemplo com um script Node em `servicos/gerar.mjs` que sobrescreve os arquivos. Evite conteúdo que só existe depois de rodar JS.
- Essa estrutura de dados precisa servir no futuro a um **montador de pacotes**, em que o cliente escolhe serviços e vê o total. Não construa o montador agora, mas modele os dados para isso: cada serviço tem `id`, `preco` (inicial, `recorrente: true/false`, `periodo`), `combinaCom` e `categoria`.
- Atualize os links: nav e menu da home, rodapé de todas as páginas, os cards da oferta da home (`#software`, `#marketing`, `#automacao` devem apontar para as categorias) e `sitemap.xml`.

## 3. Catálogo de serviços

Mantenha **todos os serviços atuais** da home e adicione os novos. **E-commerce continua existindo, mas sem destaque**: vai para o fim da lista de Software, sem selo, fora dos pacotes e fora do índice.

### Software
1. **Sites** — ⭐ prioridade, recorrente (manutenção e hospedagem mensal)
2. **Sites 3D imersivos e interativos** — 🆕 vitrine máxima
3. **Construção de produtos 3D** — 🆕 modelagem e visualização 3D de produtos para exibição na web, com giro, zoom e configurador de cores e materiais
4. **Sistemas web personalizados** — ⭐ prioridade, recorrente (assinatura)
5. Landing Pages
6. Sites Institucionais (pode virar subtipo de "Sites")
7. Dashboards
8. Plataformas Web
9. E-commerce (sem destaque)

### Marketing
1. **Vídeos motion** — 🆕 ⭐ prioridade
2. **Vídeos motion 3D** — 🆕
3. Gestão de Redes Sociais
4. Criação de Conteúdo
5. Identidade Visual
6. Estratégia Digital
7. Tráfego Pago
8. Google Business Profile
9. Criativos para Anúncios

### Automação
1. Automação de WhatsApp
2. Automação de Leads
3. Integrações entre Sistemas
4. Fluxos com n8n
5. Automação de Processos Internos
6. Notificações Automáticas
7. Integração com APIs

**Prioridades de venda, nesta ordem de destaque visual:** Sistemas (assinatura) e Sites (manutenção mensal), por serem receita recorrente, seguidos de Vídeos motion. Depois vêm os novos serviços 3D, que são a vitrine de capacidade técnica. Os ⭐ aparecem primeiro, maiores e com mais espaço em todas as páginas.

Escreva textos reais e específicos para cada serviço, sem lorem ipsum.

## 4. Conteúdo de cada página

### Índice `/servicos/`
1. **Hero** — manifesto curto e ousado sobre tecnologia de grande empresa para quem é pequeno e médio. Tipografia enorme.
2. **As 3 frentes** — Software, Marketing e Automação como três blocos ou linhas gigantes clicáveis que levam às categorias, cada um com uma frase de efeito, a contagem de serviços e prévias dos principais em hover.
3. **Destaques** — Sistemas por assinatura, Sites com manutenção mensal, Vídeos motion e a dupla 3D (sites imersivos e produtos 3D).
4. **Pacotes prontos** — 3 a 4 combinações, por exemplo "Presença" (site + Google Business + identidade), "Crescimento" (site + tráfego + criativos + motion), "Operação" (sistema + automações) e "Impacto 3D" (site 3D + produto 3D + motion 3D). Cada um tem preço "a partir de", o que inclui e um CTA com mensagem própria. Deixe um teaser discreto: "Em breve: monte seu próprio pacote".
5. **Planos recorrentes** — dois cards claros: *Manutenção de site* (hospedagem, atualizações, backups, suporte, pequenas alterações) e *Assinatura de sistema* (uso, evolução, suporte, hospedagem). Explique o valor de pagar por mês em vez de comprar e abandonar.
6. **Confiança** (ver seção 6).
7. **CTA final** — Pedir orçamento.

### Página de categoria (ex.: `/servicos/software/`)
- Hero da categoria com uma promessa forte.
- **Lista de serviços** em linhas grandes no estilo editorial da referência: número, nome, frase curta e preço "a partir de". O hover ou o scroll revela uma mídia (vídeo, render ou mockup). Cada linha leva à página individual e os ⭐ ficam no topo com mais peso.
- Bloco "Como fazemos" com as **4 etapas** da home (Diagnóstico, Estratégia, Desenvolvimento e Otimização) aplicadas à categoria.
- Pacotes que incluem serviços dessa categoria, depois CTA.

### Página individual (ex.: `/servicos/software/sites-3d/`)
1. Hero com nome do serviço, promessa em uma linha e mídia de destaque.
2. **Para quem é** e **que problema resolve**, em linguagem de dono de empresa.
3. **O que está incluso**: entregáveis concretos em lista.
4. **Como funciona**: as 4 etapas aplicadas ao serviço.
5. **Demonstração**: o maior bloco da página, para *mostrar* o serviço (detalhes na seção 5).
6. **Investimento**: preço "a partir de" e, se recorrente, valor mensal, com a observação de que o valor final depende do escopo. Não mostre prazos, porque dependem do projeto.
7. **Combina com**: 2 ou 3 serviços relacionados (semente do montador de pacotes).
8. **Perguntas rápidas**: 3 a 4 perguntas específicas do serviço, sem repetir o FAQ geral da home.
9. CTA "Pedir orçamento deste serviço", com a mensagem de WhatsApp citando o serviço.
10. Navegação para o serviço anterior e o próximo da categoria.

## 5. Demonstração dos serviços

A agência tem poucos clientes, então **a própria página é a prova**. Cada serviço precisa ser mostrado na prática, não descrito:
- **Sites 3D imersivos:** a página do serviço é uma experiência 3D, com uma cena em Three.js (o projeto já usa three@0.170 via CDN) reagindo ao scroll e ao mouse.
- **Produtos 3D:** um visualizador interativo de um produto de exemplo, com giro, zoom e troca de cor ou material. Use um modelo `.glb` leve de licença livre ou gerado por primitivas.
- **Vídeos motion e motion 3D:** players com loops em vídeo. Crie placeholders elegantes (`<video>` com poster) apontando para caminhos em `servicos/midia/` e liste no fim os arquivos que precisam ser produzidos.
- **Sistemas e dashboards:** mockups de interface animados em HTML/CSS (telas que montam ao scroll e números que contam).
- **Automação:** diagramas de fluxo animados (gatilho → ações → resultado), como uma conversa de WhatsApp sendo respondida sozinha.
- **Sites, landing pages e marketing:** mockups em dispositivos e, onde fizer sentido, projetos reais de `projetos/lista-de-projetos.js`.

## 6. Confiança sem clientes

Não invente depoimentos, logos de clientes, números de resultados ou cases. Construa a confiança com:
- **Mostrar em vez de prometer:** as demonstrações da seção 5 e os projetos de portfólio.
- **Transparência:** preços "a partir de" visíveis, as 4 etapas claras e pagamento em parcelas ligado às etapas (já dito no FAQ da home).
- **Proximidade:** agência local de Goioerê, atendimento direto com quem faz o trabalho e reunião presencial possível.
- **Compromissos concretos**, com textos marcados `TODO: confirmar` para o dono revisar: entregas por etapa com aprovação, código e conteúdo do cliente e suporte após a entrega.
- **Os 2 depoimentos de marketing** que existem: crie o espaço e marque `TODO: inserir depoimento real`.
- Link para `/quem-somos/` com rosto da equipe.

## 7. Preços fictícios

Os preços **ainda são fictícios**. Centralize todos em `dados-servicos.js` com um comentário bem visível no topo (`// PREÇOS FICTÍCIOS — revisar antes de publicar`) e use valores plausíveis para o pequeno e médio negócio do interior do Paraná. Liste todos no relatório final para o dono revisar.

## 8. Direção visual: identidade própria

- **Referência de tom:** https://mandelo.agency/diensten — clean, elegante, muito espaço em branco, tipografia gigante, lista de serviços em linhas, interações discretas e precisas. Abra a página e estude, mas **não copie**: nada de layout, textos ou elementos idênticos.
- A página tem **identidade própria** dentro da marca: use as cores (`#03060B`, `#155EE7`, `#6E9CF5`, `#F5F7FA`, `#AAB2C0`) e as fontes (Space Grotesk, Inter e JetBrains Mono) do site, com uma composição nova, sem reaproveitar a mesa, o holograma ou o caminho de projetos. Considere alternar seções escuras e claras para ganhar elegância.
- Ousado e criativo no texto e na tipografia; elegante e contido nos efeitos. O luxo vem do espaço, do ritmo e da precisão.
- **Experiência guiada por scroll:** reveals de texto, linhas que expandem, mídias que entram com máscara, seções fixas com `ScrollTrigger` e transição suave entre categoria e serviço. Respeite `prefers-reduced-motion`.
- Mobile impecável: o hover vira toque ou reveal por scroll, sem 3D pesado no celular (use poster estático ou uma versão leve).

## 9. Requisitos técnicos

- Sem framework: GSAP e Three.js via CDN como no resto do site. CSS e JS por página em `servicos/` (`servicos.css`, `servicos.js`) mais o arquivo de dados.
- Reaproveite o preloader, a nav, o menu, o cursor e o rodapé, mantendo-os consistentes com as outras páginas.
- **SEO:** title e description únicos por página, canonical, Open Graph, JSON-LD (`Service` em cada serviço com `areaServed` Goioerê e região, `OfferCatalog` no índice) e breadcrumbs visuais e em JSON-LD.
- **Performance:** imagens em WebP com lazy-load, vídeos com `preload="none"` e poster, Three.js carregado só nas páginas que usam e só quando a seção entra na tela. Meta de LCP abaixo de 2,5 s.
- **Acessibilidade:** HTML semântico, foco visível, contraste AA, alt nas mídias e navegação por teclado nas listas.

## 10. Ordem de trabalho e entrega

1. Leia o projeto e proponha a direção visual, o mapa de seções e a estrutura do `dados-servicos.js`. **Mostre um wireframe ou resumo e espere aprovação.**
2. Construa o arquivo de dados com todo o catálogo e os textos.
3. Construa o índice e mostre um screenshot no navegador (desktop e mobile).
4. Construa a categoria Software e um serviço modelo (**Sites 3D imersivos**) e espere aprovação do padrão.
5. Replique para todas as categorias e todos os serviços.
6. Atualize os links do site e o `sitemap.xml`, depois verifique tudo no navegador (console sem erros, links funcionando, mobile).
7. Entregue um relatório com: a lista de preços fictícios, a lista de mídias a produzir com caminho e especificação, e os `TODO: confirmar` pendentes.

Não faça commit sem que eu peça.
