"use client"

import type { AnchorHTMLAttributes, ReactNode } from "react"

import { trackEvent } from "@/lib/analytics"

type TrackedLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  children: ReactNode
  eventName: string
  eventParams?: Record<string, unknown>
}

export function TrackedLink({ children, eventName, eventParams, onClick, ...props }: TrackedLinkProps) {
  return (
    <a
      {...props}
      onClick={(event) => {
        trackEvent(eventName, eventParams)
        onClick?.(event)
      }}
    >
      {children}
    </a>
  )
}
