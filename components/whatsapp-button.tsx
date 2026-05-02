"use client"

import { Button } from "@/components/ui/button"
import { MessageCircle } from "lucide-react"
import { usePathname } from "next/navigation"
import { companyConfig } from "@/lib/config/company"
import { trackEvent } from "@/lib/analytics"

export function WhatsAppButton() {
  const pathname = usePathname()
  if (pathname?.startsWith("/admin")) return null

  return (
    <div className="fixed bottom-20 right-4 z-50 md:bottom-4">
      <Button
        asChild
        className="flex items-center gap-3 rounded-full bg-green-600 px-4 py-3 text-white shadow-lg hover:bg-green-700"
      >
        <a
          href={companyConfig.whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackEvent("whatsapp_click", { source: "floating_button" })}
          aria-label="Nous contacter sur WhatsApp"
        >
          <MessageCircle className="h-6 w-6" />
          <span className="text-sm font-medium">Nous contacter sur WhatsApp</span>
        </a>
      </Button>
    </div>
  )
}
