import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { getOwnedConversation, loadMessages } from "./assistant.server";

const Owner = z.object({
  conversationId: z.string().uuid(),
  visitorToken: z.string().min(16).max(100),
});

export const getAssistantHistory = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => Owner.parse(d))
  .handler(async ({ data }) => {
    const conv = await getOwnedConversation(data.conversationId, data.visitorToken);
    if (!conv) return { messages: [], leadSubmitted: false, found: false };
    return {
      messages: await loadMessages(conv.id),
      leadSubmitted: conv.lead_submitted,
      found: true,
    };
  });

const LeadSchema = Owner.extend({
  nome: z.string().trim().min(1).max(120),
  whatsapp: z.string().trim().min(8).max(40),
  empresa: z.string().trim().max(160).optional().nullable(),
  lgpd_consent: z.literal(true),
  landing_path: z.string().max(512).optional().nullable(),
});

export const submitAssistantLead = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => LeadSchema.parse(d))
  .handler(async ({ data }) => {
    const conv = await getOwnedConversation(data.conversationId, data.visitorToken);
    if (!conv) throw new Error("Conversa não encontrada.");
    const history = await loadMessages(conv.id);
    const resumo = history
      .filter((m) => m.role === "user")
      .map((m) => `• ${m.content}`)
      .join("\n")
      .slice(0, 1900);
    const { error } = await supabaseAdmin.from("contact_submissions").insert({
      nome: data.nome,
      whatsapp: data.whatsapp,
      empresa: data.empresa || null,
      mensagem: `Pedido via Concierge do site:\n${resumo || "(sem detalhes)"}`,
      lgpd_consent: true,
      consent_at: new Date().toISOString(),
      landing_path: data.landing_path || null,
      source: "concierge",
    });
    if (error) {
      console.error("[submitAssistantLead]", error.message);
      throw new Error("Não foi possível registrar o pedido. Tente novamente.");
    }
    await supabaseAdmin
      .from("assistant_conversations")
      .update({ lead_submitted: true, updated_at: new Date().toISOString() })
      .eq("id", conv.id);
    await supabaseAdmin.from("assistant_messages").insert({
      conversation_id: conv.id,
      role: "assistant",
      content: `Pedido de orçamento registrado para ${data.nome}.`,
    });
    return { ok: true, resumo };
  });

function assertAdmin(password: string) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) throw new Error("ADMIN_PASSWORD não configurado no servidor.");
  if (password !== expected) throw new Error("Senha incorreta.");
}

export const listAssistantConversations = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ password: z.string().min(1).max(200) }).parse(d))
  .handler(async ({ data }) => {
    assertAdmin(data.password);
    const { data: convs, error } = await supabaseAdmin
      .from("assistant_conversations")
      .select("id, landing_path, lead_submitted, message_count, created_at, updated_at")
      .order("updated_at", { ascending: false })
      .limit(100);
    if (error) throw new Error(error.message);
    const ids = (convs ?? []).map((c) => c.id);
    const { data: msgs } = ids.length
      ? await supabaseAdmin
          .from("assistant_messages")
          .select("conversation_id, role, content, created_at")
          .in("conversation_id", ids)
          .order("created_at", { ascending: true })
      : { data: [] };
    const { data: leads } = await supabaseAdmin
      .from("contact_submissions")
      .select("nome, whatsapp, empresa, mensagem, created_at")
      .eq("source", "concierge")
      .order("created_at", { ascending: false })
      .limit(100);
    return {
      conversations: (convs ?? []).map((c) => ({
        ...c,
        messages: (msgs ?? []).filter((m) => m.conversation_id === c.id),
      })),
      leads: leads ?? [],
    };
  });
