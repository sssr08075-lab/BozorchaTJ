"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type ChatComposerProps = {
  chatId: string;
  storeId: string;
  productId: string;
  isSeller: boolean;
};

export function ChatComposer({ chatId, storeId, productId, isSeller }: ChatComposerProps) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = message.trim();
    if (!trimmed || trimmed.length > 500) return;

    setLoading(true);
    setError("");

    try {
      const supabase = createClient();
      const result = isSeller
        ? await supabase.rpc("reply_bozorcha_message", {
            p_chat_id: chatId,
            p_message: trimmed,
          })
        : await supabase.rpc("send_bozorcha_message", {
            p_store_id: storeId,
            p_product_id: productId,
            p_message: trimmed,
          });

      if (result.error) {
        setError("Паём фиристода нашуд. Пайвастшавӣ ва иҷозати аккаунтро санҷед.");
        return;
      }

      const payload = result.data && typeof result.data === "object" && !Array.isArray(result.data)
        ? result.data as Record<string, unknown>
        : {};

      if (payload.blocked === true) {
        setError("Шумо ба ҳадди 15 паёми аввал расидед. Акнун интизори ҷавоби фурӯшанда бошед.");
        return;
      }

      setMessage("");
      const nextChatId = typeof payload.chat_id === "string" ? payload.chat_id : chatId;
      if (nextChatId) router.push(`/chat/${nextChatId}`);
      else router.refresh();
    } catch {
      setError("Ҳоло паём фиристода намешавад. Баъдтар кӯшиш кунед.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="chat-composer" onSubmit={sendMessage}>
      <label htmlFor="chat-message">Паёми шумо</label>
      <textarea
        id="chat-message"
        maxLength={500}
        onChange={(event) => setMessage(event.target.value)}
        placeholder="Саволи худро нависед..."
        required
        rows={3}
        value={message}
      />
      <div className="chat-composer__bottom">
        <small>{message.length}/500</small>
        <button className="button button--green" disabled={loading || !message.trim()} type="submit">
          {loading ? "Фиристода мешавад..." : "Фиристодан →"}
        </button>
      </div>
      {error ? <p className="auth-error" role="alert">{error}</p> : null}
    </form>
  );
}
