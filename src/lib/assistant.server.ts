import { supabaseAdmin } from "@/integrations/supabase/client.server";

export async function getOwnedConversation(id: string, token: string) {
  const { data, error } = await supabaseAdmin
    .from("assistant_conversations")
    .select("id, visitor_token, message_count, lead_submitted")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data || data.visitor_token !== token) return null;
  return data;
}

export async function loadMessages(conversationId: string, limit = 40) {
  const { data, error } = await supabaseAdmin
    .from("assistant_messages")
    .select("role, content, created_at")
    .eq("conversation_id", conversationId)
    .order("created_at", { ascending: true })
    .limit(limit);
  if (error) throw new Error(error.message);
  return (data ?? []).map((m) => ({
    role: m.role === "assistant" ? ("assistant" as const) : ("user" as const),
    content: m.content,
  }));
}
