import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

const Body = z.object({
  conversationId: z.string().uuid().nullable().optional(),
  visitorToken: z.string().min(16).max(100),
  message: z.string().trim().min(1).max(1500),
  landingPath: z.string().max(512).nullable().optional(),
});

export const Route = createFileRoute("/api/public/assistant")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const parsed = Body.safeParse(await request.json().catch(() => null));
        if (!parsed.success) return Response.json({ error: "Mensagem inválida." }, { status: 400 });
        const body = parsed.data;
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { getOwnedConversation, loadMessages } = await import("@/lib/assistant.server");
        const { ASSISTANT_INSTRUCTIONS, ASSISTANT_MAX_MESSAGES } = await import(
          "@/content/assistant-knowledge"
        );
        const { streamResponse, GatewayError } = await import("@lovable.dev/ai-gateway");

        let convId = body.conversationId ?? null;
        let count = 0;
        if (convId) {
          const conv = await getOwnedConversation(convId, body.visitorToken);
          if (!conv) convId = null;
          else count = conv.message_count;
        }
        if (!convId) {
          const { data, error } = await supabaseAdmin
            .from("assistant_conversations")
            .insert({ visitor_token: body.visitorToken, landing_path: body.landingPath ?? null })
            .select("id")
            .single();
          if (error || !data) return Response.json({ error: "Falha ao iniciar conversa." }, { status: 500 });
          convId = data.id;
        }
        if (count >= ASSISTANT_MAX_MESSAGES) {
          return Response.json(
            { error: "limit", conversationId: convId },
            { status: 429 },
          );
        }
        const { error: insErr } = await supabaseAdmin
          .from("assistant_messages")
          .insert({ conversation_id: convId, role: "user", content: body.message });
        if (insErr) return Response.json({ error: "Falha ao salvar mensagem." }, { status: 500 });
        await supabaseAdmin
          .from("assistant_conversations")
          .update({ message_count: count + 1, updated_at: new Date().toISOString() })
          .eq("id", convId);

        const history = await loadMessages(convId, 30);
        const conversationId = convId;
        const encoder = new TextEncoder();
        const stream = new ReadableStream<Uint8Array>({
          async start(controller) {
            let full = "";
            try {
              const events = await streamResponse({
                model: "openai/gpt-6-astra",
                instructions: ASSISTANT_INSTRUCTIONS,
                input: history.map((m) => ({ role: m.role, content: m.content })),
              });
              for await (const ev of events) {
                if (ev.type === "response.output_text.delta") {
                  full += ev.delta;
                  controller.enqueue(encoder.encode(ev.delta));
                }
              }
              if (full.trim()) {
                const { error } = await supabaseAdmin
                  .from("assistant_messages")
                  .insert({ conversation_id: conversationId, role: "assistant", content: full });
                if (error) console.error("[assistant] save reply:", error.message);
              }
            } catch (err) {
              console.error("[assistant] gateway:", err instanceof GatewayError ? err.code : err);
              controller.enqueue(
                encoder.encode(
                  "\n\nPeço desculpas, tive uma instabilidade agora. Se preferir, fale diretamente com o Alexandre pelo WhatsApp (11) 91355-0533.",
                ),
              );
            } finally {
              controller.close();
            }
          },
        });
        return new Response(stream, {
          headers: {
            "Content-Type": "text/plain; charset=utf-8",
            "Cache-Control": "no-store",
            "X-Conversation-Id": conversationId,
          },
        });
      },
    },
  },
});
