# Prompt — Painel de administração do site Amarus Freire

> Pronto para colar numa sessão nova.

---

## Contexto

O site da Amarus Freire é **estático** (HTML/CSS/JS puros, sem framework, sem banco),
no repositório GitHub `AmaroLuiz/Amarus-Freire`, hospedado na **Hostinger**.
Páginas principais: `/` (home), `/servicos/` (+ `marketing/`, `software/`,
`automacao/`, gerados por `servicos/gerar.mjs` a partir de
`servicos/dados-servicos.js`), `/projetos/` (lista em
`projetos/lista-de-projetos.js`), `/quem-somos/`, `/comecar-projeto/`.
Pastas `teste-*` e `entradas/` são laboratório e **não** entram no painel.

Hoje, mudar um texto, foto ou vídeo exige editar código. Quero editar tudo isso
sozinho por um painel. **Só uma pessoa edita (eu)**, com acesso total.

## Objetivo

Painel em `/admin/` com login, para editar o conteúdo sem tocar em código:

1. **Textos** — títulos, parágrafos, botões/CTAs, FAQ, depoimentos, rodapé,
   contatos (WhatsApp, e-mail, redes).
2. **Serviços** — criar, editar, reordenar e **ativar/desativar**. Serviço inativo
   **some** do menu, da home, do índice de Serviços, do configurador
   `/comecar-projeto/` e do sitemap (os dados ficam guardados). O endereço antigo
   do serviço mostra uma página simples "Este serviço não está mais disponível",
   com link para `/servicos/` e `noindex`.
3. **Projetos** — criar, editar, ordenar, ativar/desativar, capa e telas.
4. **Fotos e vídeos** — trocar, enviar e remover, com texto alternativo
   obrigatório; imagens convertidas automaticamente para WebP/AVIF em tamanhos
   responsivos.
5. **SEO por página** — título e descrição que aparecem no Google, editáveis em
   cada página, com contador de caracteres (título ~60, descrição ~155) e uma
   prévia de como fica no resultado de busca. Também imagem de
   compartilhamento (Open Graph) por página.

## Arquitetura definida

- **CMS baseado em Git: Sveltia CMS** (compatível com a configuração do Decap
  CMS, mais rápido e com melhor gestão de mídia; se algo essencial não
  funcionar, cair para Decap CMS com a mesma config). Fica em `/admin/`.
- **Login com conta GitHub** (aproveita a autenticação de dois fatores de lá).
  Como a Hostinger não oferece o proxy OAuth do GitHub, publicar o autenticador
  como **Cloudflare Worker gratuito** (`sveltia-cms-auth`) e criar o OAuth App no
  GitHub. Só a minha conta, com acesso de escrita ao repositório, consegue
  publicar. Nenhum segredo no front-end nem no repositório.
- **Conteúdo em dados**: tirar os textos e mídias do HTML e dos `.js` para
  `conteudo/*.json` (ou `.md`). Um **script de build** (evolução do
  `servicos/gerar.mjs`) monta todas as páginas, o `sitemap.xml` e as metatags
  a partir desses dados.
- **Publicação direto no ar**: cada "Publicar" no painel vira um commit no
  `main` → **GitHub Actions** roda o build e envia o resultado para a Hostinger
  (FTP/SFTP ou SSH com rsync, credenciais em GitHub Secrets). Sem rascunho nem
  aprovação. Desfazer = reverter o commit (explicar como no `ADMIN.md`).
- **Vídeos**: todos ficam **no próprio site** — sem YouTube/Vimeo. São sempre
  **sem som e com até 30 s**. Ao publicar, o GitHub Actions comprime
  automaticamente (MP4 H.264 + WebM, áudio removido, ~720p/1080p, meta de até
  ~5 MB) e gera o poster (primeiro quadro em WebP). O painel avisa com mensagem
  clara se o vídeo passar de 30 s ou do tamanho máximo de envio.

## Requisitos

- Não mudar o visual nem as animações atuais (preloader, cursor, WebGL de
  Projetos, hero da mesa). O painel só alimenta conteúdo.
- Antes de migrar, fazer o **inventário** de tudo que é editável por página.
  Depois de migrar, comparar o site gerado com o atual (screenshots desktop e
  mobile de cada página) — tem que ficar idêntico.
- Campos com validação: limite de caracteres onde o layout quebra, alt
  obrigatório, link de WhatsApp válido.
- Painel em português sempre que possível, utilizável no celular.
- Documentar em `ADMIN.md`: como entrar, como editar cada coisa, como
  desativar um serviço, como trocar mídia, como desfazer uma publicação.

## Entregas por fase

1. Inventário do conteúdo editável + modelo de dados (me mostrar antes de seguir).
2. Build a partir dos dados + migração de **Serviços** (com ativo/inativo e
   página de "não disponível") — validar que nada mudou visualmente.
3. Projetos, textos gerais, depoimentos, FAQ, contatos, SEO por página.
4. Mídia (upload, otimização, regras de vídeo).
5. Painel `/admin/`, login GitHub (Worker + OAuth App), GitHub Actions →
   Hostinger, e `ADMIN.md`.

Em cada fase: rodar o site local, comparar com a versão anterior e me mostrar
prints antes de commitar. Trabalhar num branch próprio, sem push sem eu pedir.
Os passos que dependem de mim (criar OAuth App no GitHub, conta Cloudflare,
dados de FTP/SSH da Hostinger) devem vir como lista passo a passo — eu mesmo
coloco senhas e chaves.
