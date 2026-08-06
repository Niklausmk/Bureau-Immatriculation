import Link from "next/link"
import { Lock, Mail, Phone, Shield } from "lucide-react"

import { Button } from "@/components/ui/button"
import { type AddressConfig, companyConfig, formatAddressWithoutCountry, getCurrentYear } from "@/lib/config/company"

export function Footer({ contactPhone, address }: { contactPhone?: string; address?: AddressConfig }) {
  const phone = contactPhone || companyConfig.phoneDisplay
  const phoneHref = contactPhone ? `tel:${contactPhone.replace(/[^\d+]/g, "")}` : companyConfig.phoneHref
  const addressToDisplay = address ?? companyConfig.legalAddress

  return (
    <footer className="bg-slate-950 py-20 text-slate-100">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr_1fr]">
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-amber-300 p-3 text-slate-950">
                <Shield className="h-7 w-7" />
              </div>
              <div>
                <div className="text-2xl font-black tracking-tight">{companyConfig.name}</div>
                <div className="text-sm text-slate-400">Service d'immatriculation en ligne</div>
              </div>
            </div>

            <p className="max-w-xl text-sm leading-7 text-slate-300">
              Bureau Immatriculation accompagne les demandes de carte grise, les certificats provisoires et les dossiers de véhicules importés avec un parcours national, clair et sans faux guichet local. {companyConfig.legalDisclaimer}
            </p>

            <Button asChild variant="link" className="h-auto p-0 text-amber-300 hover:text-amber-200">
              <Link href="/admin/login">Accès professionnel</Link>
            </Button>
          </div>

          <div>
            <h3 className="text-lg font-bold text-white">Démarches</h3>
            <ul className="mt-6 space-y-3 text-sm text-slate-300">
              {[
                ["/carte-grise", "Carte grise en ligne"],
                ["/immatriculation-temporaire", "Immatriculation temporaire"],
                ["/permis-de-conduire", "Permis de conduire"],
                ["/duplicata-carte-grise", "Duplicata de carte grise"],
                ["/fiche-identification-vehicule", "FIV fiche d'identification"],
                ["/cpi-ww", "CPI WW provisoire"],
                ["/certificat-de-conformite-vehicule", "Certificat COC européen"],
                ["/cpi-ww", "Certificat provisoire CPI WW"],
                ["/carte-grise-finale-voiture-importee", "Carte grise définitive"],
                ["/vehicules-importes", "Véhicules importés"],
                ["/plaques-ww", "Plaques WW"],
              ].map(([href, label]) => (
                <li key={`${href}-${label}`}>
                  <Link href={href} className="transition-colors hover:text-white">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-lg font-bold text-white">Aide</h3>
            <ul className="mt-6 space-y-3 text-sm text-slate-300">
              {[
                ["/guide", "Guide et FAQ"],
                ["/actualites", "Actualités & conseils"],
                ["/contact", "Contact"],
                ["/mentions-legales", "Mentions légales"],
                ["/conditions-generales-vente", "Conditions générales de vente"],
                ["/politique-confidentialite", "Politique de confidentialité"],
                ["/rgpd", "Protection des données"],
              ].map(([href, label]) => (
                <li key={href}>
                  <Link href={href} className="transition-colors hover:text-white">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-lg font-bold text-white">Villes</h3>
            <ul className="mt-6 space-y-3 text-sm text-slate-300">
              {[
                ["/carte-grise-paris", "Carte grise Paris"],
                ["/carte-grise-lyon", "Carte grise Lyon"],
                ["/carte-grise-marseille", "Carte grise Marseille"],
                ["/carte-grise-toulouse", "Carte grise Toulouse"],
                ["/carte-grise-bordeaux", "Carte grise Bordeaux"],
                ["/carte-grise-lille", "Carte grise Lille"],
                ["/carte-grise", "Toutes les villes"],
              ].map(([href, label]) => (
                <li key={href}>
                  <Link href={href} className="transition-colors hover:text-white">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
            <h3 className="mt-8 text-lg font-bold text-white">Agences</h3>
            <ul className="mt-6 space-y-3 text-sm text-slate-300">
              {[
                ["/reims", "Agence de Reims"],
                ["/epernay", "Agence d'Épernay"],
                ["/chalons-en-champagne", "Agence de Châlons-en-Champagne"],
              ].map(([href, label]) => (
                <li key={href}>
                  <Link href={href} className="transition-colors hover:text-white">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-lg font-bold text-white">Identité</h3>
            <div className="mt-6 space-y-4 text-sm text-slate-300">
              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 h-4 w-4 text-amber-300" />
                <a className="transition-colors hover:text-white" href={phoneHref}>
                  {phone}
                </a>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-4 w-4 text-amber-300" />
                <a className="transition-colors hover:text-white" href={`mailto:${companyConfig.email}`}>
                  {companyConfig.email}
                </a>
              </div>
              <p>{companyConfig.hours}</p>
              <p>
                {addressToDisplay.label} : {formatAddressWithoutCountry(addressToDisplay)}
              </p>
            </div>
          </div>
        </div>

        <div className="group relative mt-16 border-t border-white/10 pt-8 text-sm text-slate-400">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p>&copy; {getCurrentYear()} {companyConfig.name}. Tous droits réservés.</p>
            <p>{companyConfig.legalDisclaimer}</p>
          </div>

          <Link
            href="/admin/login"
            aria-label="Accès administrateur"
            title="Accès administrateur"
            className="absolute right-0 top-8 inline-flex items-center justify-center opacity-0 transition-opacity duration-300 group-hover:opacity-100 focus:opacity-100"
          >
            <Lock className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </footer>
  )
}
