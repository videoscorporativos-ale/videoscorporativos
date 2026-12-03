# Corrigir falhas de SEO, GEO, UX e UI

## 1. Diagnóstico atualizado (primeiro passo)
- Rodar a revisão de SEO e ler as falhas atuais.
- Ler os dados do Google Search Console (posições, páginas fracas).
- Abrir a home, /precos, /cases, /blog e uma página de serviço no celular e no computador e anotar problemas visuais.

## 2. SEO
- Corrigir toda falha que a revisão apontar (títulos, descrições, links, imagens sem texto alternativo).
- Ajustar títulos e descrições das páginas com muitas impressões e poucos cliques.
- Reforçar links internos do blog para as páginas de serviço.

## 3. GEO (IAs)
- Alinhar números em todo o site: nota 4,9 com 145 avaliações, mesma faixa de preços do /precos e cidade São Paulo.
- Atualizar o llms.txt com páginas novas (clientes, avaliações).

## 4. UX
- Deixar a home mais enxuta no celular, com menos blocos repetidos.
- Botões de orçamento claros e iguais em todas as páginas.
- Conferir carregamento das capas e vídeos no celular.

## 5. UI (DESIGN_SYSTEM.md)
- Padronizar espaçamentos, tipografia e cores pelo design system.
- Animações com a mesma suavidade em todos os botões e cards.
- Corrigir cards desalinhados ou com texto cortado.

## 6. Verificação
- Nova revisão de SEO sem falhas.
- Teste no navegador, no celular e no computador, das páginas alteradas.

## Detalhes técnicos
- Ferramentas: revisão de SEO, Search Console, Playwright em 1280px e 390px.
- Arquivos prováveis: src/routes/*.tsx (head), src/content/posts.ts, public/llms.txt, src/components/site/*, src/styles.css.
