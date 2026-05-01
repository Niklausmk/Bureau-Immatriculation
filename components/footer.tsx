import Link from "next/link"
import { Lock, Mail, Phone, Shield } from "lucide-react"

import { Button } from "@/components/ui/button"

function formatPhoneHref(phone: string) {
  return `tel:${phone.replace(/[^\d+]/g, "")}`
}

export function Footer({ contactPhone }: { contactPhone?: string }) {
  return (
    <footer className="bg-slate-950 py-20 text-slate-100">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-amber-300 p-3 text-slate-950">
                <Shield className="h-7 w-7" />
              </div>
              <div>
                <div className="text-2xl font-black tracking-tight">Bureau Immatriculation</div>
                <div className="text-sm text-slate-400">Service d'immatriculation en ligne</div>
              </div>
            </div>

            <p className="max-w-xl text-sm leading-7 text-slate-300">
              Bureau Immatriculation accompagne les demandes de carte grise, les certificats provisoires et les dossiers de vehicules importes avec un parcours national, clair et sans faux guichet local.
            </p>

            <Button asChild variant="link" className="h-auto p-0 text-amber-300 hover:text-amber-200">
              <Link href="/admin/login">Acces professionnel</Link>
            </Button>
          </div>

          <div>
            <h3 className="text-lg font-bold text-white">Demarches</h3>
            <ul className="mt-6 space-y-3 text-sm text-slate-300">
              <li>
                <Link href="/carte-grise" className="transition-colors hover:text-white">
                  Carte grise en ligne
                </Link>
              </li>
              <li>
                <Link href="/carte-grise" className="transition-colors hover:text-white">
                  Changement de titulaire
                </Link>
              </li>
              <li>
                <Link href="/duplicata-carte-grise" className="transition-colors hover:text-white">
                  Duplicata de carte grise
                </Link>
              </li>
              <li>
                <Link href="/cpi-ww" className="transition-colors hover:text-white">
                  CPI WW provisoire
                </Link>
              </li>
              <li>
                <Link href="/carte-grise-finale-voiture-importee" className="transition-colors hover:text-white">
                  Carte grise finale importée
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-lg font-bold text-white">Aide</h3>
            <ul className="mt-6 space-y-3 text-sm text-slate-300">
              <li>
                <Link href="/guide" className="transition-colors hover:text-white">
                  Guide et FAQ
                </Link>
              </li>
              <li>
                <Link href="/contact" className="transition-colors hover:text-white">
                  Contact
                </Link>
              </li>
              <li>
                <Link href="/mentions-legales" className="transition-colors hover:text-white">
                  Mentions legales
                </Link>
              </li>
              <li>
                <Link href="/rgpd" className="transition-colors hover:text-white">
                  Protection des donnees
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-lg font-bold text-white">Identite</h3>
            <div className="mt-6 space-y-4 text-sm text-slate-300">
              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 h-4 w-4 text-amber-300" />
                {contactPhone ? (
                  <a className="transition-colors hover:text-white" href={formatPhoneHref(contactPhone)}>
                    {contactPhone}
                  </a>
                ) : (
                  <span>+33 7 56 89 89 50</span>
                )}
              </div>
              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-4 w-4 text-amber-300" />
                <span>contact@bureau-immatriculation.fr</span>
              </div>
            </div>
          </div>
        </div>

        <div className="group relative mt-16 border-t border-white/10 pt-8 text-sm text-slate-400">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p>&copy; 2026 Bureau Immatriculation. Tous droits reserves.</p>
            <p>Service en ligne national pour les demarches d'immatriculation.</p>
          </div>

          <Link
            href="/admin/login"
            aria-label="Acces administrateur"
            title="Acces administrateur"
            className="absolute right-0 top-8 inline-flex items-center justify-center opacity-0 transition-opacity duration-300 group-hover:opacity-100 focus:opacity-100"
          >
            <Lock className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </footer>
  )
}
