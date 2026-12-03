import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { useLocation } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { X } from "lucide-react";
import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import { Message, MessageContent, MessageResponse } from "@/components/ai-elements/message";
import {
  PromptInput,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
  type PromptInputMessage,
} from "@/components/ai-elements/prompt-input";
import { Shimmer } from "@/components/ai-elements/shimmer";
import { getAssistantHistory, submitAssistantLead } from "@/lib/assistant.functions";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { trackEvent } from "@/lib/analytics";
import { ORCAMENTO_MARK } from "@/content/assistant-knowledge";

type Msg = { id: string; role: "user" | "assistant"; content: string };
const STORE = "vc_concierge_v1";
const WELCOME =
  "Seja bem-vindo. Sou o concierge da Vídeos Corporativos. Como posso cuidar do seu projeto hoje?";
const SUGGESTIONS = [
  "Quanto custa um vídeo institucional?",
  "Qual o prazo de entrega?",
  "Vocês filmam eventos?",
];
const EASE = "duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]";

function uid() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function readStore(): { conversationId: string | null; token: string } {
  try {
    const raw = localStorage.getItem(STORE);
    if (raw) {
      const p = JSON.parse(raw) as { conversationId: string | null; token: string };
      if (p.token) return p;
    }
  } catch {
    /* ignore */
  }
  const fresh = { conversationId: null, token: crypto.randomUUID() + crypto.randomUUID() };
  localStorage.setItem(STORE, JSON.stringify(fresh));
  return fresh;
}

export function Concierge() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [status, setStatus] = useState<"ready" | "submitted" | "streaming" | "error">("ready");
  const [leadDone, setLeadDone] = useState(false);
  const store = useRef<{ conversationId: string | null; token: string } | null>(null);
  const loaded = useRef(false);
  const fetchHistory = useServerFn(getAssistantHistory);

  useEffect(() => {
    if (!open || loaded.current) return;
    loaded.current = true;
    store.current = readStore();
    const s = store.current;
    if (!s.conversationId) return;
    fetchHistory({ data: { conversationId: s.conversationId, visitorToken: s.token } })
      .then((r) => {
        setMsgs(r.messages.map((m) => ({ id: uid(), ...m })));
        setLeadDone(r.leadSubmitted);
      })
      .catch(() => {});
  }, [open, fetchHistory]);

  const send = useCallback(
    async (text: string) => {
      const t = text.trim();
      if (!t || status === "submitted" || status === "streaming") return;
      const s = store.current ?? (store.current = readStore());
      const assistantId = uid();
      setMsgs((m) => [...m, { id: uid(), role: "user", content: t }]);
      setStatus("submitted");
      if (msgs.length === 0) trackEvent("concierge_start", { page: pathname });
      try {
        const res = await fetch("/api/public/assistant", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            conversationId: s.conversationId,
            visitorToken: s.token,
            message: t,
            landingPath: pathname,
          }),
        });
        const cid = res.headers.get("X-Conversation-Id");
        if (cid && cid !== s.conversationId) {
          s.conversationId = cid;
          localStorage.setItem(STORE, JSON.stringify(s));
        }
        if (!res.ok || !res.body) {
          const limit = res.status === 429;
          setMsgs((m) => [
            ...m,
            {
              id: assistantId,
              role: "assistant",
              content: limit
                ? "Foi um prazer conversar. Para seguirmos com todo o cuidado, deixe seus dados abaixo e o Alexandre continua pessoalmente.\n" + ORCAMENTO_MARK
                : "Peço desculpas, não consegui responder agora. Pode tentar de novo em instantes?",
            },
          ]);
          setStatus("ready");
          return;
        }
        const reader = res.body.getReader();
        const dec = new TextDecoder();
        let acc = "";
        setStatus("streaming");
        setMsgs((m) => [...m, { id: assistantId, role: "assistant", content: "" }]);
        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          acc += dec.decode(value, { stream: true });
          const snapshot = acc;
          setMsgs((m) => m.map((x) => (x.id === assistantId ? { ...x, content: snapshot } : x)));
        }
        setStatus("ready");
      } catch {
        setStatus("error");
        setMsgs((m) => [
          ...m,
          { id: assistantId, role: "assistant", content: "Perdi a conexão por um instante. Pode enviar de novo?" },
        ]);
      }
    },
    [status, msgs.length, pathname],
  );

  if (pathname.startsWith("/admin")) return null;

  const onSubmit = (m: PromptInputMessage) => {
    void send(m.text);
  };
  const lastAssistant = [...msgs].reverse().find((m) => m.role === "assistant");

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Fale com o concierge"
          className={`fixed bottom-24 right-6 z-40 flex items-center gap-3 rounded-full border border-brand/40 bg-[#0E0E10] py-2 pl-2 pr-5 text-sm text-white shadow-2xl shadow-black/40 transition-all ${EASE} hover:border-brand hover:-translate-y-0.5`}
        >
          <span className="flex size-10 items-center justify-center rounded-full bg-brand">
            <img src="/favicon.png" alt="" className="size-6" width={24} height={24} />
          </span>
          <span className="hidden font-medium tracking-wide sm:inline">Fale com o concierge</span>
        </button>
      )}
      {open && (
        <div
          role="dialog"
          aria-label="Concierge da Vídeos Corporativos"
          className="fixed inset-x-3 bottom-3 top-16 z-50 flex flex-col overflow-hidden rounded-2xl border border-brand/30 bg-[#0E0E10] text-white shadow-2xl shadow-black/60 sm:inset-x-auto sm:right-6 sm:top-auto sm:bottom-6 sm:h-[620px] sm:w-[400px]"
        >
          <header className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 border-b border-white/10 px-5 py-4">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand">
              <img src="/favicon.png" alt="" className="size-6" width={24} height={24} />
            </span>
            <div className="min-w-0">
              <p className="truncate font-medium">Concierge</p>
              <p className="truncate text-xs text-white/55">Vídeos Corporativos · São Paulo</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Fechar concierge"
              className={`rounded-full p-2 text-white/60 transition-colors ${EASE} hover:bg-white/10 hover:text-white`}
            >
              <X className="size-5" />
            </button>
          </header>

          <Conversation className="flex-1">
            <ConversationContent className="gap-5 px-5 py-5">
              <Message from="assistant">
                <MessageContent className="text-white/90">
                  <MessageResponse>{WELCOME}</MessageResponse>
                </MessageContent>
              </Message>
              {msgs.length === 0 && (
                <div className="flex flex-col gap-2">
                  {SUGGESTIONS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => void send(s)}
                      className={`rounded-full border border-white/15 px-4 py-2 text-left text-sm text-white/80 transition-colors ${EASE} hover:border-brand hover:text-white`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}
              {msgs.map((m) => {
                const hasMark = m.role === "assistant" && m.content.includes(ORCAMENTO_MARK);
                const text = m.content.replace(ORCAMENTO_MARK, "").trim();
                return (
                  <Message key={m.id} from={m.role}>
                    <MessageContent
                      className={
                        m.role === "user"
                          ? "group-[.is-user]:bg-brand group-[.is-user]:text-brand-foreground"
                          : "text-white/90"
                      }
                    >
                      {m.role === "assistant" ? (
                        <MessageResponse>{text}</MessageResponse>
                      ) : (
                        <p className="whitespace-pre-wrap">{text}</p>
                      )}
                    </MessageContent>
                    {hasMark && m === lastAssistant && !leadDone && status === "ready" && (
                      <LeadCard
                        conversationId={store.current?.conversationId ?? null}
                        token={store.current?.token ?? ""}
                        pathname={pathname}
                        onDone={(nome) => {
                          setLeadDone(true);
                          setMsgs((x) => [
                            ...x,
                            {
                              id: uid(),
                              role: "assistant",
                              content: `Obrigado, ${nome}. Seu pedido está em boas mãos: o Alexandre retorna pessoalmente em até 24 horas úteis. Se quiser adiantar, a conversa continua no WhatsApp quando preferir.`,
                            },
                          ]);
                        }}
                      />
                    )}
                  </Message>
                );
              })}
              {status === "submitted" && (
                <Message from="assistant">
                  <MessageContent>
                    <Shimmer className="text-sm">Preparando uma resposta com cuidado…</Shimmer>
                  </MessageContent>
                </Message>
              )}
              {leadDone && (
                <a
                  href={buildWhatsAppUrl({
                    location: "concierge",
                    message: "Olá, Alexandre! Acabei de falar com o concierge do site e gostaria de seguir com o orçamento.",
                  })}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent("contact", { method: "whatsapp", location: "concierge" })}
                  className={`self-start rounded-full bg-brand px-5 py-2.5 text-sm font-medium text-brand-foreground transition-transform ${EASE} hover:-translate-y-0.5`}
                >
                  Continuar no WhatsApp
                </a>
              )}
            </ConversationContent>
            <ConversationScrollButton />
          </Conversation>

          <div className="border-t border-white/10 p-3">
            <PromptInput onSubmit={onSubmit} className="rounded-xl border-white/15 bg-white/5">
              <PromptInputTextarea
                placeholder="Conte sobre o seu projeto…"
                className="text-white placeholder:text-white/40"
                autoFocus
              />
              <PromptInputFooter className="justify-end">
                <PromptInputSubmit
                  status={status === "error" ? "ready" : status}
                  disabled={status === "submitted" || status === "streaming"}
                  className="bg-brand text-brand-foreground hover:bg-brand/90"
                />
              </PromptInputFooter>
            </PromptInput>
          </div>
        </div>
      )}
    </>
  );
}

function LeadCard({
  conversationId,
  token,
  pathname,
  onDone,
}: {
  conversationId: string | null;
  token: string;
  pathname: string;
  onDone: (nome: string) => void;
}) {
  const submit = useServerFn(submitAssistantLead);
  const [nome, setNome] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [empresa, setEmpresa] = useState("");
  const [lgpd, setLgpd] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function handle(e: FormEvent) {
    e.preventDefault();
    if (!conversationId) return;
    if (!lgpd) return setErr("Para continuar, aceite a Política de Privacidade.");
    setBusy(true);
    setErr(null);
    try {
      await submit({
        data: {
          conversationId,
          visitorToken: token,
          nome,
          whatsapp,
          empresa: empresa || null,
          lgpd_consent: true,
          landing_path: pathname,
        },
      });
      trackEvent("generate_lead", { channel: "concierge", location: "concierge" });
      onDone(nome.split(" ")[0] || nome);
    } catch {
      setErr("Não consegui registrar agora. Pode tentar novamente?");
    } finally {
      setBusy(false);
    }
  }

  const field =
    "w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-white/40 outline-hidden focus:border-brand";
  return (
    <form onSubmit={handle} className="mt-1 flex w-full flex-col gap-2 rounded-xl border border-brand/30 bg-white/[0.03] p-4">
      <p className="text-xs uppercase tracking-[0.18em] text-brand">Pedido de orçamento</p>
      <input required maxLength={120} value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Seu nome" aria-label="Seu nome" className={field} />
      <input required minLength={8} maxLength={40} inputMode="tel" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} placeholder="WhatsApp com DDD" aria-label="WhatsApp com DDD" className={field} />
      <input maxLength={160} value={empresa} onChange={(e) => setEmpresa(e.target.value)} placeholder="Empresa (opcional)" aria-label="Empresa" className={field} />
      <label className="flex items-start gap-2 text-xs text-white/65">
        <input type="checkbox" checked={lgpd} onChange={(e) => setLgpd(e.target.checked)} className="mt-0.5 accent-[var(--brand)]" />
        <span>
          Concordo com a{" "}
          <a href="/politica-de-privacidade" target="_blank" rel="noopener" className="underline">
            Política de Privacidade
          </a>{" "}
          e autorizo o contato (LGPD).
        </span>
      </label>
      {err && <p className="text-xs text-red-300">{err}</p>}
      <button
        type="submit"
        disabled={busy}
        className={`mt-1 rounded-full bg-brand px-4 py-2 text-sm font-medium text-brand-foreground transition-opacity ${EASE} disabled:opacity-60`}
      >
        {busy ? "Enviando…" : "Enviar pedido ao Alexandre"}
      </button>
    </form>
  );
}
