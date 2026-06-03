"use client"

import { type FormEvent, useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Bot, MessageCircle, Minus, Phone, Send, X } from "lucide-react"

import { CallbackButton } from "@/components/callback-provider"
import { Button } from "@/components/ui/button"
import {
  PRODUCT_ASSISTANT_GREETING,
  PRODUCT_ASSISTANT_PRODUCTS,
  PRODUCT_ASSISTANT_QUICK_REPLIES,
  type ProductAssistantMessage,
  type ProductAssistantResult,
} from "@/lib/ai-product-assistant-knowledge"
import { trackEvent } from "@/lib/analytics"
import { companyConfig } from "@/lib/config/company"
import { cn } from "@/lib/utils"

type ChatMessage = ProductAssistantMessage & {
  id: string
}

type ProductAssistantApiResponse = {
  message: string
  recommendation: ProductAssistantResult
  quickReplies?: string[]
  fallback?: boolean
}

const ASSISTANT_UNAVAILABLE_MESSAGE =
  "L'assistant est momentanément indisponible. Vous pouvez continuer par WhatsApp ou demander un rappel."

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: "assistant-greeting",
    role: "assistant",
    content: PRODUCT_ASSISTANT_GREETING,
  },
]

export function ProductAssistantWidget() {
  const pathname = usePathname()
  const isAdminRoute = pathname?.startsWith("/admin") ?? false
  const [isOpen, setIsOpen] = useState(false)
  const [input, setInput] = useState("")
  const [messages, setMessages] = useState<ChatMessage[]>(() => [...INITIAL_MESSAGES])
  const [recommendation, setRecommendation] = useState<ProductAssistantResult | null>(null)
  const [quickReplies, setQuickReplies] = useState<readonly string[]>(PRODUCT_ASSISTANT_QUICK_REPLIES)
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle")
  const [error, setError] = useState("")
  const hasAutoOpenedRef = useRef(false)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const messagesEndRef = useRef<HTMLDivElement | null>(null)

  const recommendedProduct = useMemo(
    () =>
      recommendation
        ? PRODUCT_ASSISTANT_PRODUCTS.find((product) => product.key === recommendation.recommendedProduct)
        : null,
    [recommendation]
  )

  useEffect(() => {
    if (isAdminRoute || hasAutoOpenedRef.current) return

    const desktopQuery = window.matchMedia("(min-width: 768px)")
    hasAutoOpenedRef.current = true
    setIsOpen(true)
    trackEvent("product_assistant_open", {
      trigger: desktopQuery.matches ? "auto_desktop" : "auto_mobile",
    })
  }, [isAdminRoute])

  useEffect(() => {
    if (!isOpen || isAdminRoute) return

    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 180)

    return () => window.clearTimeout(focusTimer)
  }, [isOpen, isAdminRoute])

  useEffect(() => {
    if (!isOpen || isAdminRoute) return

    messagesEndRef.current?.scrollIntoView({ block: "end" })
  }, [isOpen, isAdminRoute, messages, recommendation, status])

  async function submitMessage(content: string) {
    const trimmed = content.trim()

    if (!trimmed || status === "loading") return

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: trimmed,
    }
    const nextMessages = [...messages, userMessage]

    setMessages(nextMessages)
    setInput("")
    setStatus("loading")
    setError("")
    trackEvent("product_assistant_message_sent", {
      message_count: nextMessages.filter((message) => message.role === "user").length,
    })

    try {
      const response = await fetch("/api/product-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextMessages.map(({ role, content }) => ({ role, content })),
        }),
      })

      if (!response.ok) {
        throw new Error("product_assistant_unavailable")
      }

      const payload = (await response.json()) as ProductAssistantApiResponse
      const assistantMessage = payload.message || payload.recommendation?.message || ASSISTANT_UNAVAILABLE_MESSAGE

      setMessages((currentMessages) => [
        ...currentMessages,
        {
          id: `assistant-${Date.now()}`,
          role: "assistant",
          content: assistantMessage,
        },
      ])
      setRecommendation(payload.recommendation)
      setQuickReplies(payload.quickReplies?.length ? payload.quickReplies : PRODUCT_ASSISTANT_QUICK_REPLIES)
      setStatus("idle")
    } catch {
      setStatus("error")
      setError(ASSISTANT_UNAVAILABLE_MESSAGE)
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    submitMessage(input)
  }

  function openAssistant(trigger: "launcher" | "teaser") {
    setIsOpen(true)
    trackEvent("product_assistant_open", { trigger })
  }

  function minimizeAssistant(trigger: "minimize" | "close") {
    setIsOpen(false)
    trackEvent("product_assistant_minimize", { trigger })
  }

  function trackRecommendationClick() {
    if (!recommendation) return

    trackEvent("product_assistant_recommendation_click", {
      product: recommendation.recommendedProduct,
      url: recommendation.cta.url,
    })
  }

  function trackWhatsAppClick(source: "recommendation" | "footer") {
    trackEvent("product_assistant_whatsapp_click", {
      source,
      product: recommendation?.recommendedProduct,
    })
  }

  if (isAdminRoute) return null

  const isLoading = status === "loading"
  const visibleQuickReplies = messages.length === 1 && !recommendation

  return (
    <>
      {!isOpen ? (
        <button
          type="button"
          onClick={() => openAssistant("launcher")}
          className="fixed bottom-6 right-6 z-50 hidden w-[min(22rem,calc(100vw-3rem))] grid-cols-[2.75rem_1fr_auto] items-center gap-3 rounded-lg border border-blue-100 bg-white p-3 text-left shadow-[0_18px_46px_rgba(15,37,68,0.18)] outline-none transition duration-200 hover:-translate-y-0.5 hover:border-blue-200 focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2 md:grid"
          aria-label="Ouvrir l'assistant IA Bureau Immatriculation"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-md bg-blue-950 text-white">
            <Bot className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="min-w-0">
            <span className="block text-sm font-bold text-slate-950">Assistant IA</span>
            <span className="block truncate text-xs font-medium text-slate-600">
              Je vous guide vers le bon produit.
            </span>
          </span>
          <span className="rounded-md bg-blue-700 px-3 py-2 text-xs font-bold text-white">Ouvrir</span>
        </button>
      ) : null}

      {!isOpen ? (
        <button
          type="button"
          onClick={() => openAssistant("teaser")}
          className="fixed bottom-[calc(5rem+env(safe-area-inset-bottom))] left-3 right-3 z-50 grid min-h-16 max-w-[calc(100vw-1.5rem)] grid-cols-[2.75rem_1fr_auto] items-center gap-3 rounded-lg border border-blue-100 bg-white p-3 text-left shadow-[0_18px_46px_rgba(15,37,68,0.18)] outline-none transition duration-200 focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2 md:hidden"
          aria-label="Ouvrir l'assistant IA Bureau Immatriculation"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-md bg-blue-950 text-white">
            <Bot className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="min-w-0">
            <span className="block text-sm font-bold text-slate-950">Assistant IA</span>
            <span className="block truncate text-xs font-medium text-slate-600">
              Bonjour, Je suis l'assistant IA...
            </span>
          </span>
          <span className="rounded-md bg-blue-700 px-3 py-2 text-xs font-bold text-white">Ouvrir</span>
        </button>
      ) : null}

      <section
        className={cn(
          "fixed bottom-[calc(5rem+env(safe-area-inset-bottom))] left-3 right-3 z-50 flex max-h-[68dvh] max-w-[calc(100vw-1.5rem)] flex-col overflow-hidden rounded-lg border border-slate-200 bg-white shadow-[0_24px_70px_rgba(15,37,68,0.22)]",
          "md:bottom-6 md:left-auto md:right-6 md:h-[42rem] md:max-h-[calc(100dvh-3rem)] md:w-[26rem] md:max-w-none",
          !isOpen && "hidden"
        )}
        aria-label="Assistant IA Bureau Immatriculation"
      >
        <header className="flex items-center justify-between gap-3 bg-blue-950 p-4 text-white">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-white/10">
              <Bot className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold">Assistant IA</p>
              <p className="truncate text-xs text-blue-100">Bureau Immatriculation</p>
            </div>
          </div>
          <div className="flex shrink-0 gap-2">
            <button
              type="button"
              onClick={() => minimizeAssistant("minimize")}
              className="inline-flex h-11 w-11 items-center justify-center rounded-md text-blue-50 outline-none transition hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-white"
              aria-label="Réduire l'assistant"
            >
              <Minus className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => minimizeAssistant("close")}
              className="inline-flex h-11 w-11 items-center justify-center rounded-md text-blue-50 outline-none transition hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-white"
              aria-label="Fermer l'assistant"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </header>

        <div
          className="min-h-0 flex-1 space-y-3 overflow-y-auto bg-slate-50 p-4"
          role="log"
          aria-live="polite"
          aria-busy={isLoading}
        >
          {messages.map((message) => (
            <div
              key={message.id}
              className={cn(
                "max-w-[88%] rounded-lg border px-3 py-2 text-sm leading-6",
                message.role === "user"
                  ? "ml-auto border-blue-700 bg-blue-700 text-white"
                  : "border-slate-200 bg-white text-slate-800"
              )}
            >
              {message.content}
            </div>
          ))}

          {visibleQuickReplies ? (
            <div className="flex flex-wrap gap-2" aria-label="Suggestions de questions">
              {quickReplies.map((reply) => (
                <button
                  key={reply}
                  type="button"
                  onClick={() => submitMessage(reply)}
                  disabled={isLoading}
                  className="min-h-11 rounded-full border border-blue-100 bg-white px-3 text-xs font-bold text-blue-900 outline-none transition hover:bg-blue-50 focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2 disabled:opacity-50"
                >
                  {reply}
                </button>
              ))}
            </div>
          ) : null}

          {isLoading ? (
            <div className="max-w-[88%] rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-600">
              Recherche de la démarche adaptée...
            </div>
          ) : null}

          {recommendation ? (
            <article className="rounded-lg border border-blue-100 bg-white p-4 shadow-sm">
              <p className="text-xs font-bold uppercase text-blue-700">Produit conseillé</p>
              <h3 className="mt-1 text-base font-black text-slate-950">
                {recommendedProduct?.label || "Produit conseillé"}
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                {recommendedProduct?.summary || recommendation.reason}
              </p>
              {recommendation.warnings.length ? (
                <ul className="mt-2 space-y-1 text-xs leading-5 text-slate-500">
                  {recommendation.warnings.map((warning) => (
                    <li key={warning}>{warning}</li>
                  ))}
                </ul>
              ) : null}
              <div className="mt-3 grid grid-cols-1 gap-2">
                <Link
                  href={recommendation.cta.url}
                  onClick={trackRecommendationClick}
                  className="inline-flex min-h-11 items-center justify-center rounded-md bg-blue-700 px-3 text-center text-sm font-bold text-white outline-none transition hover:bg-blue-800 focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2"
                >
                  {recommendation.cta.label}
                </Link>
                <a
                  href={companyConfig.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackWhatsAppClick("recommendation")}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-green-200 bg-white px-3 text-sm font-bold text-green-700 outline-none transition hover:bg-green-50 focus-visible:ring-2 focus-visible:ring-green-700 focus-visible:ring-offset-2"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  WhatsApp
                </a>
              </div>
            </article>
          ) : null}
          <div ref={messagesEndRef} />
        </div>

        <footer className="space-y-3 border-t border-slate-200 bg-white p-3">
          {error ? (
            <p role="alert" className="rounded-md border border-red-200 bg-red-50 p-2 text-xs font-medium text-red-700">
              {error}
            </p>
          ) : null}
          <form
            onSubmit={handleSubmit}
            className="flex min-h-11 items-center gap-2 rounded-md border border-slate-200 bg-white pl-3 pr-1 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100"
          >
            <input
              ref={inputRef}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              className="min-w-0 flex-1 bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
              placeholder="Expliquez votre besoin..."
              aria-label="Message pour l'assistant IA"
              disabled={isLoading}
            />
            <Button
              type="submit"
              size="icon"
              disabled={isLoading}
              className="min-h-11 min-w-11 bg-blue-700 text-white hover:bg-blue-800 focus-visible:ring-blue-700"
              aria-label="Envoyer le message"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
            </Button>
          </form>
          <div className="grid grid-cols-2 gap-2">
            <CallbackButton
              source="product_assistant"
              eventName="product_assistant_callback_click"
              eventParams={{ source: "footer" }}
              className="min-h-11 px-2 text-xs font-bold sm:text-sm"
              variant="secondary"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              Être rappelé
            </CallbackButton>
            <a
              href={companyConfig.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackWhatsAppClick("footer")}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-green-600 px-2 text-xs font-bold text-white outline-none transition hover:bg-green-700 focus-visible:ring-2 focus-visible:ring-green-700 focus-visible:ring-offset-2 sm:text-sm"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              WhatsApp
            </a>
          </div>
        </footer>
      </section>
    </>
  )
}
