import { beforeEach, expect, mock, test } from "bun:test";

type Row = { conversation_id: string; role: string; content: string; created_at: string };
let rows: Row[] = [];
let queryError: { message: string } | null = null;

mock.module("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: {
    from: () => ({
      select: () => ({
        eq: (_column: string, id: string) => ({
          order: (_column: string, options: { ascending: boolean }) => ({
            limit: async (limit: number) => ({
              data: rows
                .filter((row) => row.conversation_id === id)
                .sort((a, b) => options.ascending
                  ? a.created_at.localeCompare(b.created_at)
                  : b.created_at.localeCompare(a.created_at))
                .slice(0, limit),
              error: queryError,
            }),
          }),
        }),
      }),
    }),
  },
}));

const { loadMessages } = await import("../src/lib/assistant.server");

beforeEach(() => {
  queryError = null;
  rows = Array.from({ length: 81 }, (_, i) => ({
    conversation_id: "long-chat",
    role: i % 2 === 0 ? "user" : "assistant",
    content: `message-${i}`,
    created_at: new Date(Date.UTC(2026, 11, 5, 0, 0, i)).toISOString(),
  }));
  rows.push({ conversation_id: "other-chat", role: "user", content: "private", created_at: "2027-01-01" });
});

test("model context keeps the latest question after more than 15 turns, in chronological order", async () => {
  const messages = await loadMessages("long-chat", 30);
  expect(messages).toEqual(rows.slice(51, 81).map(({ role, content }) => ({ role, content })));
  expect(messages.at(-1)).toEqual({ role: "user", content: "message-80" });
});

test("restored history keeps the latest 40 messages, including a lead confirmation", async () => {
  rows.push({ conversation_id: "long-chat", role: "assistant", content: "Pedido registrado.", created_at: "2026-12-05T00:02:00Z" });
  const messages = await loadMessages("long-chat");
  expect(messages).toHaveLength(40);
  expect(messages[0]?.content).toBe("message-42");
  expect(messages.at(-1)?.content).toBe("Pedido registrado.");
});

test("short and empty histories remain chronological and scoped to the conversation", async () => {
  rows = rows.slice(0, 3);
  expect(await loadMessages("long-chat")).toEqual(rows.map(({ role, content }) => ({ role, content })));
  expect(await loadMessages("missing-chat")).toEqual([]);
});

test("database failures are not silently treated as an empty history", async () => {
  queryError = { message: "read failed" };
  await expect(loadMessages("long-chat")).rejects.toThrow("read failed");
});