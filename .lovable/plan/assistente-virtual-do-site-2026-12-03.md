# Assistente virtual do site

## O que o visitante vê
- Botão flutuante no canto inferior direito ("Fale com o concierge"), em todas as páginas, sem cobrir o botão de WhatsApp.
- Janela de conversa única: o assistente responde sobre serviços, preços, prazos, processo e regiões atendidas, usando só as informações reais do site.
- Sugestões rápidas para começar: "Quanto custa um vídeo institucional?", "Qual o prazo de entrega?", "Vocês filmam eventos?".
- Quando o visitante quiser orçamento, o assistente pede nome, WhatsApp, empresa (opcional) e o que precisa, mostra o aceite LGPD e registra o pedido. Em seguida oferece o botão "Continuar no WhatsApp" com a mensagem já preenchida.
- A conversa continua ao recarregar a página no mesmo aparelho.
- Fotografia: o assistente indica o alefotografo.com.br.

## O que você vê
- Nova área no painel administrativo (mesma senha do painel de SEO) listando as conversas e os pedidos de orçamento vindos do assistente.
- Os pedidos também entram na mesma lista dos formulários de contato atuais.

## Postura de concierge
- O assistente se apresenta como concierge da produtora: recebe o visitante pelo nome assim que ele o informa, agradece a visita e pergunta sobre a empresa e o objetivo do vídeo antes de falar de preço.
- Tom caloroso, elegante e sem pressa; nada de linguagem de robô ou de vendedor insistente.
- Antecipa necessidades: sugere o formato ideal, explica o próximo passo e oferece cuidar do orçamento pela pessoa.
- Ao encaminhar o pedido, confirma o que entendeu, avisa que o Alexandre retorna pessoalmente e se despede com cordialidade.
- Botão e janela com acabamento premium (preto profundo e dourado, tipografia do site) e mensagem de boas-vindas: "Seja bem-vindo. Sou o concierge da Vídeos Corporativos. Como posso cuidar do seu projeto hoje?"

## Regras do assistente
- Nunca inventa preço, prazo, cliente ou avaliação; quando não sabe, encaminha para orçamento.
- Preços citados vêm da tabela da página de preços (R$ 3 mil a R$ 30 mil+).
- Respostas curtas, em português, com chamada para orçamento no final quando fizer sentido.
- Evento de conversão `generate_lead` no Google Analytics quando o pedido for enviado.

## Detalhes técnicos
- Modelo: padrão do AI Gateway (`openai/gpt-6-astra`, Responses) via `@lovable.dev/ai-gateway`, com streaming em rota de servidor `src/routes/api/assistant.ts`.
- Base de conhecimento: `src/content/assistant-knowledge.ts` montado a partir de serviços, tabela de `/precos`, FAQ, avaliações (4,9 · 145) e prazos já publicados.
- Ferramenta `solicitar_orcamento` chamada pelo modelo; o servidor valida (zod) e grava em `contact_submissions` reaproveitando a lógica de `contact.functions.ts`.
- Tabelas novas: `assistant_conversations` (id, visitor_token, landing_path, created_at) e `assistant_messages` (conversation_id, role, content, created_at). Acesso só pelo servidor (service_role); sem leitura pública. O navegador guarda apenas o id da conversa e um token aleatório.
- Limite simples de mensagens por conversa para evitar abuso de créditos.
- UI com AI Elements (MessageResponse, PromptInput), seguindo DESIGN_SYSTEM.md; ícone próprio de câmera, sem ícone genérico.
- Admin: `src/routes/admin.assistente.tsx` com server functions protegidas por `ADMIN_PASSWORD`.
