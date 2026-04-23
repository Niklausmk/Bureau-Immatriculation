"use client"

import { forwardRef, type MouseEvent, type ReactNode } from "react"

import type { SimulatorProduct } from "@/components/carte-grise-simulator"
import type { CarteGriseDemarche } from "@/lib/carte-grise-simulation"

type SimulatorShortcutLinkProps = {
  children: ReactNode
  className?: string
  demarche?: CarteGriseDemarche
  product?: SimulatorProduct
  targetId: string
}

export const SimulatorShortcutLink = forwardRef<HTMLAnchorElement, SimulatorShortcutLinkProps>(
  ({ children, className, demarche, product, targetId }, ref) => {
    function handleClick(event: MouseEvent<HTMLAnchorElement>) {
      event.preventDefault()

      if (product) {
        window.dispatchEvent(
          new CustomEvent("bureau:simulator-select", {
            detail: {
              targetId,
              product,
              demarche,
            },
          }),
        )
      }

      const target = document.getElementById(targetId)
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" })
      }

      const hash = `#${targetId}`
      if (window.location.hash !== hash) {
        window.history.replaceState(null, "", hash)
      }
    }

    return (
      <a ref={ref} className={className} href={`#${targetId}`} onClick={handleClick}>
        {children}
      </a>
    )
  },
)

SimulatorShortcutLink.displayName = "SimulatorShortcutLink"
