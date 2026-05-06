"use client"

import { useEffect } from "react"

type DiagnosticPayload = {
  kind: string
  message?: string
  stack?: string
  source?: string
  details?: Record<string, unknown>
}

export const ORDER_SUBMIT_ATTEMPT_STORAGE_KEY = "bureau-immatriculation.lastOrderSubmitAttemptAt"

export function reportClientDiagnostic(payload: DiagnosticPayload) {
  if (typeof window === "undefined") return

  try {
    const body = JSON.stringify({
      ...payload,
      url: window.location.href,
      userAgent: navigator.userAgent,
    })

    if (navigator.sendBeacon) {
      const blob = new Blob([body], { type: "application/json" })
      if (navigator.sendBeacon("/api/client-diagnostics", blob)) return
    }

    void fetch("/api/client-diagnostics", {
      method: "POST",
      headers: {
        "content-type": "application/json",
      },
      body,
      keepalive: true,
    })
  } catch {
    // Diagnostics must never break the customer flow.
  }
}

function messageFromReason(reason: unknown) {
  if (reason instanceof Error) return reason.message
  if (typeof reason === "string") return reason
  try {
    return JSON.stringify(reason)
  } catch {
    return "Unknown client error"
  }
}

function stackFromReason(reason: unknown) {
  return reason instanceof Error ? reason.stack : undefined
}

export function ClientErrorReporter() {
  useEffect(() => {
    let sentCount = 0

    function send(payload: DiagnosticPayload) {
      if (sentCount >= 8) return
      sentCount += 1
      reportClientDiagnostic(payload)
    }

    function handleError(event: ErrorEvent) {
      send({
        kind: "window_error",
        message: event.message,
        stack: event.error instanceof Error ? event.error.stack : undefined,
        source: event.filename,
        details: {
          line: event.lineno,
          column: event.colno,
          lastOrderSubmitAttemptAt: window.sessionStorage.getItem(ORDER_SUBMIT_ATTEMPT_STORAGE_KEY) || "",
        },
      })
    }

    function handleUnhandledRejection(event: PromiseRejectionEvent) {
      send({
        kind: "unhandled_rejection",
        message: messageFromReason(event.reason),
        stack: stackFromReason(event.reason),
        details: {
          lastOrderSubmitAttemptAt: window.sessionStorage.getItem(ORDER_SUBMIT_ATTEMPT_STORAGE_KEY) || "",
        },
      })
    }

    window.addEventListener("error", handleError)
    window.addEventListener("unhandledrejection", handleUnhandledRejection)

    return () => {
      window.removeEventListener("error", handleError)
      window.removeEventListener("unhandledrejection", handleUnhandledRejection)
    }
  }, [])

  return null
}
