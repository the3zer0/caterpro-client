"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { LoaderCircle, MessageCircle, Send, Sparkles } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { PriceTag } from "@/components/ui-kit/price-tag";
import { ApiError, apiFetch } from "@/lib/api";
import {
  aiChatResponseSchema,
  type RecommendedChatPackage,
} from "@/lib/ai-chat-types";
import { cn } from "@/lib/utils";

type ChatMessage = Readonly<{
  role: "user" | "assistant";
  content: string;
  packages?: readonly RecommendedChatPackage[];
}>;

const suggestedPrompts = [
  "Birthday for 80 guests, 40,000 BDT",
  "What is the payment process?",
  "Show me vegetarian-friendly packages",
];

function packageCardKey(item: RecommendedChatPackage) {
  return item.id;
}

function RecommendedPackageCard({
  item,
  onNavigate,
}: Readonly<{
  item: RecommendedChatPackage;
  onNavigate: () => void;
}>) {
  return (
    <article className="rounded-control border border-border bg-background p-3">
      <p className="text-xs font-semibold tracking-wide text-accent uppercase">
        {item.category}
      </p>
      <h3 className="mt-1 font-display text-base font-semibold">{item.name}</h3>
      <p className="mt-1 text-sm">
        <PriceTag amount={item.pricePerPerson} perPerson />
      </p>
      {item.estimatedTotal !== undefined ? (
        <p className="mt-1 text-xs text-muted-foreground">
          Estimated for your guests: <PriceTag amount={item.estimatedTotal} />
        </p>
      ) : null}
      <p className="mt-1 text-xs text-muted-foreground">
        Minimum {item.minGuests} guests
      </p>
      {item.menuSummary.length ? (
        <p className="mt-2 line-clamp-2 text-xs text-muted-foreground">
          {item.menuSummary.join(" · ")}
        </p>
      ) : null}
      <Link
        className={cn(buttonVariants({ variant: "outline", size: "sm" }), "mt-3")}
        href={`/packages/${encodeURIComponent(item.id)}`}
        onClick={onNavigate}
      >
        View Details
      </Link>
    </article>
  );
}

function getErrorMessage(error: unknown) {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error) return error.message;
  return "Your message could not be sent. Please try again.";
}

export function AiChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<readonly ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [retryMessages, setRetryMessages] = useState<
    readonly Pick<ChatMessage, "role" | "content">[] | null
  >(null);
  const endOfMessagesRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion() !== false;

  useEffect(() => {
    endOfMessagesRef.current?.scrollIntoView({ block: "end" });
  }, [messages, pending, error]);

  async function requestReply(
    conversation: readonly Pick<ChatMessage, "role" | "content">[],
  ) {
    setPending(true);
    setError(null);
    try {
      const payload = await apiFetch<unknown>("/api/ai/chat", {
        method: "POST",
        body: JSON.stringify({ messages: conversation }),
      });
      const parsed = aiChatResponseSchema.safeParse(payload);
      if (!parsed.success) {
        throw new Error("The chat service returned an unexpected response.");
      }

      setMessages([
        ...conversation,
        {
          role: "assistant",
          content: parsed.data.reply,
          packages: parsed.data.packages,
        },
      ]);
      setRetryMessages(null);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
      setRetryMessages(conversation);
    } finally {
      setPending(false);
    }
  }

  async function sendMessage(content: string) {
    const text = content.trim();
    if (!text || pending) return;
    const conversation = [
      ...messages.map(({ role, content: messageContent }) => ({
        role,
        content: messageContent,
      })),
      { role: "user" as const, content: text },
    ].slice(-12);

    setMessages(conversation);
    setDraft("");
    await requestReply(conversation);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendMessage(draft);
  }

  function handleInputKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void sendMessage(draft);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button
            aria-label="Ask CaterPro"
            className="fixed right-4 bottom-4 z-40 gap-2 rounded-pill px-5 shadow-lg sm:right-6 sm:bottom-6"
          />
        }
      >
        <MessageCircle aria-hidden="true" className="size-5" />
        <span className="hidden sm:inline">Ask CaterPro</span>
      </DialogTrigger>
      <DialogContent className="flex h-[min(82dvh,44rem)] max-h-[calc(100dvh-2rem)] flex-col gap-0 overflow-hidden p-0 sm:max-w-lg">
        <motion.div
          animate={{ opacity: 1, y: 0 }}
          className="flex min-h-0 flex-1 flex-col"
          initial={reducedMotion ? false : { opacity: 0, y: 8 }}
          transition={reducedMotion ? { duration: 0 } : { duration: 0.2, ease: "easeOut" }}
        >
          <DialogHeader className="shrink-0 border-b border-border bg-card px-5 py-4 pr-14">
            <DialogTitle className="flex items-center gap-2 font-display text-xl">
              <Sparkles aria-hidden="true" className="size-5 text-accent" />
              Ask CaterPro
            </DialogTitle>
            <DialogDescription>
              Get package suggestions and answers about booking and payment.
            </DialogDescription>
          </DialogHeader>

          <div
            aria-label="Chat conversation"
            aria-live="polite"
            className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-5"
            role="log"
          >
            <AnimatePresence initial={false} mode="wait">
              {!messages.length ? (
                <motion.div
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-4"
                  exit={reducedMotion ? undefined : { opacity: 0, y: -6 }}
                  initial={reducedMotion ? false : { opacity: 0, y: 6 }}
                  key="suggestions"
                  transition={reducedMotion ? { duration: 0 } : { duration: 0.18 }}
                >
                  <p className="max-w-[90%] rounded-card border border-border bg-card p-3 text-sm">
                    Hello! Tell me about your event, guest count, and budget, or
                    ask how booking and payment work.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {suggestedPrompts.map((prompt) => (
                      <Button
                        className="h-auto min-h-11 whitespace-normal text-left"
                        disabled={pending}
                        key={prompt}
                        onClick={() => void sendMessage(prompt)}
                        type="button"
                        variant="outline"
                      >
                        {prompt}
                      </Button>
                    ))}
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-4"
                  exit={reducedMotion ? undefined : { opacity: 0, y: -6 }}
                  initial={reducedMotion ? false : { opacity: 0, y: 6 }}
                  key="conversation"
                  transition={reducedMotion ? { duration: 0 } : { duration: 0.18 }}
                >
                  {messages.map((message, index) => (
                    <div
                      className={
                        message.role === "user"
                          ? "ml-auto max-w-[90%] rounded-card bg-primary p-3 text-sm text-primary-foreground"
                          : "max-w-[95%] space-y-3"
                      }
                      key={`${index}-${message.role}`}
                    >
                      {message.role === "assistant" ? (
                        <p className="whitespace-pre-wrap rounded-card border border-border bg-card p-3 text-sm">
                          {message.content}
                        </p>
                      ) : (
                        <p className="whitespace-pre-wrap">{message.content}</p>
                      )}
                      {message.packages?.length ? (
                        <div className="grid gap-3">
                          {message.packages.map((item) => (
                            <RecommendedPackageCard
                              item={item}
                              key={packageCardKey(item)}
                              onNavigate={() => setOpen(false)}
                            />
                          ))}
                        </div>
                      ) : null}
                    </div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
            {pending ? (
              <p
                aria-label="CaterPro assistant is typing"
                className="flex items-center gap-2 text-sm text-muted-foreground"
              >
                <LoaderCircle
                  aria-hidden="true"
                  className="size-4 motion-safe:animate-spin"
                />
                CaterPro is typing…
              </p>
            ) : null}
            {error ? (
              <div className="rounded-control border border-destructive/40 bg-destructive/5 p-3 text-sm">
                <p className="text-destructive">{error}</p>
                {retryMessages ? (
                  <Button
                    className="mt-2"
                    disabled={pending}
                    onClick={() => void requestReply(retryMessages)}
                    size="sm"
                    type="button"
                    variant="outline"
                  >
                    Retry
                  </Button>
                ) : null}
              </div>
            ) : null}
            <div ref={endOfMessagesRef} />
          </div>

        </motion.div>
        <form
          className="shrink-0 border-t border-border bg-card p-3 sm:p-4"
          onSubmit={handleSubmit}
        >
          <label className="sr-only" htmlFor="caterpro-chat-message">
            Your message
          </label>
          <div className="flex items-end gap-2">
            <textarea
              className="min-h-11 max-h-28 min-w-0 flex-1 resize-y rounded-control border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring"
              id="caterpro-chat-message"
              maxLength={1200}
              onChange={(event) => setDraft(event.currentTarget.value)}
              onKeyDown={handleInputKeyDown}
              placeholder="Ask about your event…"
              rows={1}
              value={draft}
            />
            <Button
              aria-label="Send message"
              disabled={!draft.trim() || pending}
              size="icon"
              type="submit"
            >
              <Send aria-hidden="true" className="size-4" />
            </Button>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            Package suggestions are based on current published listings.
          </p>
        </form>
      </DialogContent>
    </Dialog>
  );
}
