"use client";

// CaterPro Assistant — AI-powered chatbot that recommends real packages
// from the platform (Gemini via the backend /api/ai/assistant endpoint).

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageCircle, X, Send, Sparkles, Bot, User, RefreshCw } from "lucide-react";
import { post } from "@/lib/api";
import { cn } from "@/lib/utils";

const SUGGESTIONS = [
  "Suggest a package for 80 guests under ৳40,000",
  "What's included in the wedding packages?",
  "How does booking and payment work?",
  "Best package for a corporate lunch?",
];

function renderRich(text) {
  // Minimal formatting: **bold** and newlines
  return String(text || "").split("\n").map((line, i) => (
    <span key={i} className="block">
      {line.split(/(\*\*[^*]+\*\*)/g).map((part, j) =>
        part.startsWith("**") && part.endsWith("**") ? (
          <strong key={j}>{part.slice(2, -2)}</strong>
        ) : (
          <span key={j}>{part}</span>
        )
      )}
      {line === "" && <br />}
    </span>
  ));
}

function MessageBubble({ message }) {
  const isUser = message.role === "user";
  return (
    <div className={cn("flex gap-2.5 animate-fade-up", isUser && "flex-row-reverse")}>
      <span
        className={cn(
          "h-8 w-8 shrink-0 rounded-full flex items-center justify-center",
          isUser ? "bg-brand-100 text-brand-700" : "bg-ink text-gold-400"
        )}
      >
        {isUser ? <User size={15} /> : <Sparkles size={15} />}
      </span>
      <div
        className={cn(
          "max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed",
          isUser
            ? "bg-brand-600 text-white rounded-tr-md"
            : "bg-cream-dark text-ink rounded-tl-md",
          message.error && "bg-red-50 text-red-700 ring-1 ring-red-200"
        )}
      >
        {renderRich(message.content)}
      </div>
    </div>
  );
}

function TypingIndicator() {
  return (
    <div className="flex gap-2.5 items-center animate-fade-up">
      <span className="h-8 w-8 shrink-0 rounded-full bg-ink text-gold-400 flex items-center justify-center">
        <Sparkles size={15} />
      </span>
      <div className="bg-cream-dark rounded-2xl rounded-tl-md px-4 py-3 flex items-center gap-1.5">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="h-1.5 w-1.5 rounded-full bg-brand-500 animate-bounce"
            style={{ animationDelay: `${i * 0.15}s` }}
          />
        ))}
      </div>
    </div>
  );
}

export default function AssistantWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Hi! I'm the **CaterPro Assistant** 👋\nTell me about your event — type, guest count, budget — and I'll suggest the best catering packages from our platform.",
    },
  ]);
  const scrollRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, loading, open]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  async function send(text) {
    const content = (text ?? input).trim();
    if (!content || loading) return;
    setInput("");
    const nextMessages = [...messages, { role: "user", content }];
    setMessages(nextMessages);
    setLoading(true);
    try {
      const history = nextMessages.slice(1, -1).map((m) => ({ role: m.role, content: m.content }));
      const res = await post("/ai/assistant", { message: content, history }, { auth: false });
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: res.reply || "I couldn't process that — please try again." },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          error: true,
          content: `Sorry, I couldn't reach my brain right now (${err.message}). Please try again in a moment.`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      {/* Floating toggle */}
      <motion.button
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Close catering assistant" : "Open catering assistant"}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.95 }}
        className="fixed bottom-5 right-5 z-50 h-14 w-14 rounded-full bg-brand-600 text-white shadow-lg shadow-brand-600/40 flex items-center justify-center hover:bg-brand-700 transition-colors"
      >
        {open ? <X size={22} /> : <MessageCircle size={22} />}
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-24 right-5 z-50 w-[calc(100vw-2.5rem)] sm:w-[400px] h-[560px] max-h-[75vh] bg-white rounded-2xl border border-line shadow-card-hover flex flex-col overflow-hidden"
            role="dialog"
            aria-label="CaterPro Assistant chat"
          >
            {/* Header */}
            <div className="bg-ink text-cream px-4 py-3.5 flex items-center gap-3 shrink-0">
              <span className="h-9 w-9 rounded-full bg-brand-500 flex items-center justify-center">
                <Sparkles size={17} />
              </span>
              <div className="min-w-0">
                <p className="font-display text-sm font-semibold">CaterPro Assistant</p>
                <p className="text-[11px] text-cream/60 flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-herb-400" />
                  Recommends real packages · online
                </p>
              </div>
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-4 bg-cream/50">
              {messages.map((m, i) => (
                <MessageBubble key={i} message={m} />
              ))}
              {loading && <TypingIndicator />}
            </div>

            {/* Suggestions */}
            {!loading && messages.length <= 1 && (
              <div className="px-4 pb-2 flex flex-wrap gap-1.5 shrink-0">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => send(s)}
                    className="text-[11px] px-2.5 py-1.5 rounded-full border border-brand-200 bg-brand-50 text-brand-700 hover:bg-brand-100 transition-colors text-left"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}

            {/* Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                send();
              }}
              className="border-t border-line p-3 flex items-end gap-2 shrink-0 bg-white"
            >
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    send();
                  }
                }}
                rows={1}
                placeholder="Describe your event, guests and budget…"
                aria-label="Message the CaterPro Assistant"
                className="flex-1 resize-none rounded-xl border border-line px-3.5 py-2.5 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-500/15 max-h-28"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                aria-label="Send message"
                className="h-10 w-10 shrink-0 rounded-xl bg-brand-600 text-white flex items-center justify-center hover:bg-brand-700 disabled:opacity-40 disabled:pointer-events-none transition-colors"
              >
                {loading ? <RefreshCw size={16} className="animate-spin" /> : <Send size={16} />}
              </button>
            </form>
            <p className="text-[10px] text-muted text-center pb-2 bg-white shrink-0">
              AI suggestions are based on live CaterPro packages · Bot
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
