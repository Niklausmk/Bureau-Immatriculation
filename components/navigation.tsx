"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Award, Menu, Phone, X } from "lucide-react"

import { CallbackButton } from "@/components/callback-provider"
import { companyConfig } from "@/lib/config/company"
import { serviceConfigList } from "@/lib/config/services"
import { trackEvent } from "@/lib/analytics"
import { cn } from "@/lib/utils"

const navItems = [
  { href: "/", label: "Accueil" },
  { href: "/services", label: "Nos Services" },
  { href: "/guide", label: "Guide & FAQ" },
  { href: "/contact", label: "Contact" },
]

export function Navigation() {
  const [isOpen, setIsOpen] = useState(false)
  const pathname = usePathname()

  if (pathname?.startsWith("/admin")) {
    return null
  }

  return (
    <nav className="sticky top-0 z-50 border-b border-border bg-white/95 shadow-sm backdrop-blur-sm">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-20 items-center justify-between">
          <Link href="/" className="flex items-center space-x-3">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white shadow-sm">
              <Image
                src="/icon-192x192.png"
                alt=""
                width={64}
                height={64}
                priority
                className="h-14 w-14 object-contain"
              />
            </div>
            <div>
              <div className="text-xl font-bold text-foreground">Bureau Immatriculation</div>
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Award className="h-3 w-3" />
              </div>
            </div>
          </Link>

          <div className="hidden items-center space-x-8 md:flex">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:text-primary",
                  pathname === item.href ? "bg-accent text-primary" : "text-muted-foreground",
                )}
              >
                {item.label}
              </Link>
            ))}
            <a
              href={companyConfig.phoneHref}
              onClick={() => trackEvent("phone_click", { source: "header" })}
              className="flex items-center space-x-2 rounded-lg bg-muted px-3 py-2 text-sm text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <Phone className="h-4 w-4" />
              <span className="font-medium">{companyConfig.phoneDisplay}</span>
            </a>
            <CallbackButton source="header" eventName="header_callback_cta_click" className="bg-primary shadow-sm hover:bg-primary/90">
              Être rappelé
            </CallbackButton>
          </div>

          <button
            onClick={() => setIsOpen((current) => !current)}
            className="rounded-md p-2 text-muted-foreground hover:bg-muted hover:text-foreground md:hidden"
            aria-label={isOpen ? "Fermer le menu mobile" : "Ouvrir le menu mobile"}
            aria-expanded={isOpen}
          >
            {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {isOpen && (
        <div className="border-t border-border bg-white shadow-lg md:hidden">
          <div className="space-y-2 px-4 py-3">
            <Link
              href="/"
              className={cn(
                "block rounded-lg px-3 py-3 text-base font-medium transition-colors",
                pathname === "/" ? "bg-accent text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
              onClick={() => setIsOpen(false)}
            >
              Accueil
            </Link>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <div className="px-1 pb-2 text-base font-bold text-slate-700">Nos Services</div>
              <div className="grid grid-cols-1 gap-1">
                {serviceConfigList.map((service) => (
                  <Link
                    key={service.normalizedType}
                    href={`/${service.slug}`}
                    onClick={() => {
                      trackEvent("mobile_service_menu_click", { service: service.normalizedType })
                      setIsOpen(false)
                    }}
                    className="rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-white hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    {service.shortTitle}
                  </Link>
                ))}
              </div>
            </div>

            <Link
              href="/guide"
              className={cn(
                "block rounded-lg px-3 py-3 text-base font-medium transition-colors",
                pathname === "/guide" ? "bg-accent text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
              onClick={() => setIsOpen(false)}
            >
              Guide & FAQ
            </Link>
            <Link
              href="/contact"
              className={cn(
                "block rounded-lg px-3 py-3 text-base font-medium transition-colors",
                pathname === "/contact" ? "bg-accent text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
              onClick={() => setIsOpen(false)}
            >
              Contact
            </Link>
            <a
              href={companyConfig.phoneHref}
              onClick={() => trackEvent("phone_click", { source: "mobile_header" })}
              className="flex items-center space-x-2 rounded-lg bg-muted px-3 py-3 text-sm text-muted-foreground"
            >
              <Phone className="h-4 w-4" />
              <span className="font-medium">{companyConfig.phoneDisplay}</span>
            </a>
            <div className="px-3 py-2">
              <CallbackButton source="mobile_header" eventName="header_callback_cta_click" className="w-full bg-primary hover:bg-primary/90">
                Être rappelé
              </CallbackButton>
            </div>
          </div>
        </div>
      )}
    </nav>
  )
}
