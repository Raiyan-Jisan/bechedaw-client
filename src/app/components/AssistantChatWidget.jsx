"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FiMessageCircle, FiSend, FiX } from "react-icons/fi";
import { apiRequest } from "@/lib/api";
import { formatBDT } from "@/lib/format";

const MAX_MESSAGE_LENGTH = 1000;

export default function AssistantChatWidget() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: "model", text: "Hi! I’m the Bechedaw Assistant. Tell me what you’re looking for, and I’ll check current marketplace listings." },
  ]);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [retryMessage, setRetryMessage] = useState("");
  const conversationRef = useRef(null);

  useEffect(() => {
    conversationRef.current?.scrollTo({ top: conversationRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, error, loading]);

  if (
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/checkout") ||
    pathname.startsWith("/payment")
  ) return null;

  const sendMessage = async (value, retry = false) => {
    const text = value.trim();
    if (!text || loading) return;
    const conversation = retry ? messages.slice(0, -1) : messages;
    setError("");
    setRetryMessage(text);
    if (!retry) setMessages((current) => [...current, { role: "user", text }]);
    setDraft("");
    setLoading(true);
    try {
      const data = await apiRequest("/api/assistant/chat", {
        method: "POST",
        auth: false,
        body: {
          message: text,
          history: conversation
            .filter((message) => message.role === "user" || message.role === "model")
            .slice(-6)
            .map(({ role, text: historyText }) => ({ role, text: historyText })),
        },
      });
      setMessages((current) => [...current, {
        role: "model",
        text: data.message,
        listings: data.listings || [],
        degraded: data.degraded === true,
      }]);
    } catch (requestError) {
      setError(requestError?.message || "The assistant could not connect. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-4 z-50 sm:bottom-6 sm:right-6">
      {open && (
        <section className="mb-3 flex h-[min(75vh,560px)] w-[min(92vw,390px)] flex-col overflow-hidden rounded-3xl border border-base-300 bg-base-100 shadow-2xl" aria-label="Bechedaw Assistant">
          <header className="flex items-center justify-between bg-primary px-4 py-3 text-primary-content">
            <div><p className="font-heading font-semibold">Bechedaw Assistant</p><p className="text-xs text-white/70">Marketplace help and live listing search</p></div>
            <button type="button" className="btn btn-ghost btn-square btn-sm text-white" aria-label="Close assistant" onClick={() => setOpen(false)}><FiX /></button>
          </header>
          <div ref={conversationRef} className="flex-1 space-y-3 overflow-y-auto p-4" aria-live="polite">
            {messages.map((message, index) => (
              <article key={`${message.role}-${index}`} className={`max-w-[92%] rounded-2xl px-3.5 py-3 text-sm leading-6 ${message.role === "user" ? "ml-auto bg-primary text-primary-content" : "bg-base-200 text-base-content"}`}>
                <p className="whitespace-pre-wrap">{message.text}</p>
                {message.listings?.length > 0 && (
                  <div className="mt-3 space-y-2">
                    {message.listings.map((listing) => (
                      <Link key={listing.id} href={`/listings/${encodeURIComponent(listing.id)}`} onClick={() => setOpen(false)} className="flex gap-3 rounded-xl border border-base-300 bg-base-100 p-2 text-base-content hover:border-primary/40">
                        {listing.image && <img src={listing.image} alt="" className="h-14 w-14 rounded-lg object-cover" />}
                        <span className="min-w-0"><span className="block truncate text-xs font-semibold">{listing.title}</span><span className="block text-xs font-bold text-primary">{formatBDT(listing.priceBdt)}</span><span className="block truncate text-[11px] text-base-content/55">{listing.location}</span></span>
                      </Link>
                    ))}
                  </div>
                )}
              </article>
            ))}
            {loading && <div className="flex items-center gap-2 text-xs text-base-content/60"><span className="loading loading-dots loading-sm text-primary" />Searching current listings…</div>}
            {error && <div className="rounded-xl border border-error/30 bg-error/5 p-3 text-xs text-error" role="alert"><p>{error}</p><button type="button" className="mt-2 font-semibold underline" onClick={() => sendMessage(retryMessage, true)} disabled={loading}>Try again</button></div>}
          </div>
          <form onSubmit={(event) => { event.preventDefault(); sendMessage(draft); }} className="flex items-end gap-2 border-t border-base-300 p-3">
            <label htmlFor="assistant-message" className="sr-only">Message the Bechedaw Assistant</label>
            <textarea id="assistant-message" rows={1} maxLength={MAX_MESSAGE_LENGTH} value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Ask about an item…" className="textarea textarea-bordered min-h-11 flex-1 resize-none text-sm" disabled={loading} />
            <button type="submit" className="btn btn-primary btn-square" aria-label="Send message" disabled={loading || !draft.trim()}><FiSend aria-hidden="true" /></button>
          </form>
        </section>
      )}
      <button type="button" onClick={() => setOpen((current) => !current)} className="btn btn-primary btn-circle h-14 w-14 shadow-lg" aria-expanded={open} aria-label={open ? "Close Bechedaw Assistant" : "Open Bechedaw Assistant"}>
        {open ? <FiX className="h-6 w-6" /> : <FiMessageCircle className="h-6 w-6" />}
      </button>
    </div>
  );
}
