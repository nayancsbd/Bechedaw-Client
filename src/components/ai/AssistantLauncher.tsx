"use client";

import {
  AlertTriangle,
  MapPin,
  RotateCcw,
  Send,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ConditionBadge } from "@/components/shared/ConditionBadge";
import { PriceTag } from "@/components/shared/PriceTag";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api, ApiClientError } from "@/lib/api";
import { cn } from "@/lib/utils";

interface SafeListingCard {
  id: string;
  title: string;
  price: number;
  condition: string;
  location: string;
  category: string;
  image: string;
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  listings?: SafeListingCard[];
  isError?: boolean;
  retryPrompt?: string;
}

interface AiChatResponse {
  reply: string;
  listings: SafeListingCard[];
}

const SUGGESTED_PROMPTS = [
  "Used iPhone under 30,000 BDT in Dhaka",
  "How do I sell?",
  "How do payments work?",
];

const MAX_HISTORY_MESSAGES = 10;
const MAX_MESSAGE_LENGTH = 1000;

function makeId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function getFriendlyErrorMessage(err: unknown): string {
  if (err instanceof ApiClientError) {
    if (err.status === 429) {
      return "Too many messages right now. Please wait a moment and try again.";
    }
    if (err.status === 502) {
      return "Bechedaw Assistant is temporarily unavailable. Please try again shortly.";
    }
    return err.message;
  }
  return "Could not reach Bechedaw Assistant. Please check your connection and try again.";
}

export function AssistantLauncher() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);

  const endRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: "smooth" });
      inputRef.current?.focus();
    }
  }, [open, messages, isSending]);

  const sendMessage = async (
    rawText: string,
    options?: { replaceErrorId?: string },
  ) => {
    const trimmed = rawText.trim().slice(0, MAX_MESSAGE_LENGTH);
    if (!trimmed || isSending) return;

    setIsSending(true);
    setInput("");

    let baseHistory: ChatMessage[] = [];
    if (options?.replaceErrorId) {
      baseHistory = messages.filter(
        (m) => m.id !== options.replaceErrorId && !m.isError,
      );
      setMessages(baseHistory);
    } else {
      const userMessage: ChatMessage = {
        id: makeId(),
        role: "user",
        content: trimmed,
      };
      baseHistory = [...messages.filter((m) => !m.isError), userMessage];
      setMessages(baseHistory);
    }

    const payloadMessages = baseHistory
      .slice(-MAX_HISTORY_MESSAGES)
      .map((m) => ({
        role: m.role,
        content: m.content.slice(0, MAX_MESSAGE_LENGTH),
      }));

    try {
      const data = await api.post<AiChatResponse>("/api/ai/chat", {
        messages: payloadMessages,
      });

      const assistantMessage: ChatMessage = {
        id: makeId(),
        role: "assistant",
        content:
          data?.reply ||
          "I couldn't generate a response right now. Please try rephrasing your question.",
        listings: Array.isArray(data?.listings) ? data.listings : [],
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err) {
      const errorMessage: ChatMessage = {
        id: makeId(),
        role: "assistant",
        content: getFriendlyErrorMessage(err),
        isError: true,
        retryPrompt: trimmed,
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsSending(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const handleClearChat = () => {
    if (isSending) return;
    setMessages([]);
    setInput("");
  };

  const handleListingClick = () => {
    if (typeof window !== "undefined" && window.innerWidth < 640) {
      setOpen(false);
    }
  };

  return (
    <>
      <AnimatePresence>
        {!open ? (
          <motion.div
            key="launcher"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.18 }}
            className="fixed bottom-5 right-5 z-40"
          >
            <Button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Open Bechedaw Assistant"
              className="h-12 gap-2 rounded-full bg-[#0F766E] px-4 text-sm font-semibold text-white shadow-lg transition-transform duration-200 hover:-translate-y-0.5 hover:bg-[#115E59]"
            >
              <Sparkles className="h-4 w-4 text-[#F59E0B]" aria-hidden="true" />
              <span className="hidden sm:inline">Bechedaw Assistant</span>
            </Button>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <AnimatePresence>
        {open ? (
          <motion.section
            key="chat-panel"
            role="dialog"
            aria-label="Bechedaw Assistant chat"
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.97 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex h-dvh w-screen flex-col overflow-hidden bg-white shadow-2xl sm:inset-auto sm:bottom-5 sm:right-5 sm:h-[580px] sm:max-h-[calc(100dvh-2.5rem)] sm:w-[400px] sm:rounded-2xl sm:border sm:border-[#E5E7EB]"
          >
            <header className="flex shrink-0 items-center justify-between gap-3 border-b border-[#E5E7EB] bg-[#0F766E] px-4 py-3 text-white">
              <div className="flex min-w-0 items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15">
                  <Sparkles
                    className="h-4 w-4 text-[#F59E0B]"
                    aria-hidden="true"
                  />
                </div>
                <div className="min-w-0">
                  <h2 className="truncate text-sm font-bold">
                    Bechedaw Assistant
                  </h2>
                  <p className="truncate text-[11px] text-[#CCFBF1]">
                    Live listings & marketplace help
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                {messages.length > 0 ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    disabled={isSending}
                    onClick={handleClearChat}
                    aria-label="Clear conversation"
                    title="Clear conversation"
                    className="h-8 w-8 rounded-lg text-white/85 hover:bg-white/15 hover:text-white"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </Button>
                ) : null}
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => setOpen(false)}
                  aria-label="Close Bechedaw Assistant"
                  className="h-8 w-8 rounded-lg text-white/90 hover:bg-white/15 hover:text-white"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </header>

            <div className="flex-1 space-y-4 overflow-y-auto bg-[#FAFAF7] p-4">
              {messages.length === 0 ? (
                <div className="flex h-full flex-col justify-center space-y-5 py-6">
                  <div className="text-center">
                    <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#CCFBF1] text-[#0F766E]">
                      <Sparkles className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <h3 className="text-base font-bold text-[#1F2937]">
                      How can I help today?
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#6B7280]">
                      Ask me to find real approved listings or explain buying,
                      selling, Stripe payments, and reviews.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
                      Try asking
                    </p>
                    <div className="flex flex-col gap-2">
                      {SUGGESTED_PROMPTS.map((prompt) => (
                        <button
                          key={prompt}
                          type="button"
                          onClick={() => void sendMessage(prompt)}
                          className="rounded-xl border border-[#E5E7EB] bg-white px-3.5 py-2.5 text-left text-xs font-medium text-[#1F2937] shadow-sm transition-colors hover:border-[#0F766E]/40 hover:bg-[#CCFBF1]/30"
                        >
                          {prompt}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={cn(
                      "flex flex-col gap-2",
                      msg.role === "user" ? "items-end" : "items-start",
                    )}
                  >
                    <div
                      className={cn(
                        "max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed sm:text-[13px]",
                        msg.role === "user"
                          ? "rounded-br-sm bg-[#0F766E] text-white"
                          : msg.isError
                            ? "rounded-bl-sm border border-[#DC2626]/25 bg-[#FEF2F2] text-[#991B1B]"
                            : "rounded-bl-sm border border-[#E5E7EB] bg-white text-[#1F2937] shadow-sm",
                      )}
                    >
                      {msg.isError ? (
                        <div className="space-y-2">
                          <p className="flex items-start gap-2">
                            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#DC2626]" />
                            <span>{msg.content}</span>
                          </p>
                          {msg.retryPrompt ? (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              disabled={isSending}
                              onClick={() =>
                                void sendMessage(msg.retryPrompt!, {
                                  replaceErrorId: msg.id,
                                })
                              }
                              className="h-7 rounded-lg border-[#DC2626]/30 bg-white px-2.5 text-[11px] font-semibold text-[#DC2626] hover:bg-[#FEE2E2]/50"
                            >
                              <RotateCcw className="h-3 w-3" />
                              Retry
                            </Button>
                          ) : null}
                        </div>
                      ) : (
                        <p className="whitespace-pre-line">{msg.content}</p>
                      )}
                    </div>

                    {msg.listings && msg.listings.length > 0 ? (
                      <div className="w-full max-w-[94%] space-y-2">
                        {msg.listings.map((item) => (
                          <Link
                            key={item.id}
                            href={`/listings/${item.id}`}
                            onClick={handleListingClick}
                            className="flex items-center gap-3 rounded-xl border border-[#E5E7EB] bg-white p-2.5 shadow-sm transition-colors hover:border-[#0F766E]/40 hover:bg-[#CCFBF1]/15"
                          >
                            <div className="relative h-14 w-16 shrink-0 overflow-hidden rounded-lg border border-[#E5E7EB] bg-[#F3F4F2]">
                              <Image
                                src={item.image || "/file.svg"}
                                alt={item.title}
                                fill
                                sizes="64px"
                                className="object-cover"
                              />
                            </div>
                            <div className="min-w-0 flex-1 space-y-1">
                              <p className="line-clamp-1 text-xs font-bold text-[#1F2937]">
                                {item.title}
                              </p>
                              <div className="flex flex-wrap items-center gap-1.5">
                                <PriceTag amount={item.price} size="sm" />
                                <ConditionBadge condition={item.condition} />
                              </div>
                              <p className="inline-flex items-center gap-1 text-[11px] text-[#6B7280]">
                                <MapPin className="h-3 w-3" aria-hidden="true" />
                                {item.location}
                              </p>
                            </div>
                          </Link>
                        ))}
                      </div>
                    ) : null}
                  </div>
                ))
              )}

              {isSending ? (
                <div className="flex items-start">
                  <div className="inline-flex items-center gap-1.5 rounded-2xl rounded-bl-sm border border-[#E5E7EB] bg-white px-4 py-3 shadow-sm">
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#0F766E] [animation-delay:-0.2s]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#0F766E] [animation-delay:-0.1s]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#0F766E]" />
                    <span className="sr-only">Assistant is typing</span>
                  </div>
                </div>
              ) : null}

              <div ref={endRef} />
            </div>

            <form
              onSubmit={handleFormSubmit}
              className="shrink-0 border-t border-[#E5E7EB] bg-white p-3"
            >
              <div className="flex items-center gap-2">
                <Input
                  ref={inputRef}
                  type="text"
                  value={input}
                  maxLength={MAX_MESSAGE_LENGTH}
                  disabled={isSending}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask about listings or how Bechedaw works..."
                  className="h-10 flex-1 rounded-lg border-[#E5E7EB] bg-[#FAFAF7] text-xs text-[#1F2937] sm:text-sm"
                />
                <Button
                  type="submit"
                  size="icon"
                  disabled={isSending || input.trim().length === 0}
                  aria-label="Send message"
                  className="h-10 w-10 shrink-0 rounded-lg bg-[#0F766E] text-white hover:bg-[#115E59]"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
              <p className="mt-1.5 text-center text-[10px] text-[#6B7280]">
                Recommends only live approved listings · Keeps last 10 messages
              </p>
            </form>
          </motion.section>
        ) : null}
      </AnimatePresence>
    </>
  );
}
