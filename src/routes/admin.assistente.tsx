import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { listAssistantConversations } from "@/lib/assistant.functions";

export const Route = createFileRoute("/admin/assistente")({
  head: () => ({
    meta: [{ title: "Admin · Concierge" }, { name: "robots", content: "noindex, nofollow" }],
  }),
  component: AdminAssistente,
});

const PW_KEY = "admin_seo_pw";
type Data = Awaited<ReturnType<typeof listAssistantConversations>>;

function AdminAssistente() {
  const load = useServerFn(listAssistantConversations);
  const [pw, setPw] = useState("");
  const [data, setData] = useState<Data | null>(null);
  const [err, setErr] = useState<string | null>(null);

  async function fetchData(password: string) {
    setErr(null);
    try {
      const r = await load({ data: { password } });
      sessionStorage.setItem(PW_KEY, password);
      setData(r);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Erro");
    }
  }

  useEffect(() => {
    const saved = sessionStorage.getItem(PW_KEY);
    if (saved) void fetchData(saved);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!data)
    return (
      <main className="mx-auto max-w-sm px-6 py-24">
        <h1 className="mb-4 text-2xl font-semibold">Concierge · Admin</h1>
        <form onSubmit={(e) => { e.preventDefault(); void fetchData(pw); }} className="flex flex-col gap-3">
          <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Senha" aria-label="Senha" className="rounded-md border border-border bg-background px-3 py-2" />
          <button className="rounded-md bg-brand px-3 py-2 text-brand-foreground">Entrar</button>
          {err && <p className="text-sm text-red-400">{err}</p>}
        </form>
      </main>
    );

  return (
    <main className="mx-auto max-w-5xl px-6 py-16">
      <h1 className="mb-8 text-3xl font-semibold">Concierge do site</h1>
      <section className="mb-12">
        <h2 className="mb-4 text-xl font-medium">Pedidos de orçamento ({data.leads.length})</h2>
        <div className="flex flex-col gap-3">
          {data.leads.map((l, i) => (
            <div key={i} className="rounded-lg border border-border p-4">
              <p className="font-medium">{l.nome} · {l.whatsapp}{l.empresa ? ` · ${l.empresa}` : ""}</p>
              <p className="text-xs text-muted-foreground">{new Date(l.created_at).toLocaleString("pt-BR")}</p>
              <p className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground">{l.mensagem}</p>
            </div>
          ))}
          {data.leads.length === 0 && <p className="text-muted-foreground">Nenhum pedido ainda.</p>}
        </div>
      </section>
      <section>
        <h2 className="mb-4 text-xl font-medium">Conversas ({data.conversations.length})</h2>
        <div className="flex flex-col gap-3">
          {data.conversations.map((c) => (
            <details key={c.id} className="rounded-lg border border-border p-4">
              <summary className="cursor-pointer">
                {new Date(c.updated_at).toLocaleString("pt-BR")} · {c.landing_path ?? "/"} · {c.message_count} mensagens
                {c.lead_submitted ? " · ✅ pediu orçamento" : ""}
              </summary>
              <div className="mt-3 flex flex-col gap-2 text-sm">
                {c.messages.map((m, i) => (
                  <p key={i} className={m.role === "user" ? "font-medium" : "text-muted-foreground"}>
                    <span className="uppercase text-xs">{m.role === "user" ? "Visitante" : "Concierge"}:</span> {m.content}
                  </p>
                ))}
              </div>
            </details>
          ))}
        </div>
      </section>
    </main>
  );
}
