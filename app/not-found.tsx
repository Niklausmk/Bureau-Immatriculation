import Link from "next/link"
import type { Metadata } from "next"

import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"

export const metadata: Metadata = {
  title: "Page introuvable",
  robots: { index: false, follow: true },
}

const usefulLinks = [
  ["/carte-grise", "Carte grise en ligne"],
  ["/services", "Toutes les démarches"],
  ["/guide", "Prix de la carte grise"],
  ["/actualites", "Actualités & conseils"],
  ["/contact", "Contacter un conseiller"],
]

export default function NotFound() {
  return (
    <>
      <main className="min-h-[60vh] bg-slate-50 px-4 py-20">
        <div className="mx-auto max-w-2xl rounded-3xl bg-white p-10 text-center shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-amber-600">Erreur 404</p>
          <h1 className="mt-3 text-3xl font-black tracking-tight text-slate-950">Cette page n'existe pas ou a été déplacée</h1>
          <p className="mt-4 text-base leading-7 text-slate-600">
            L'adresse demandée est peut-être ancienne ou mal orthographiée. Voici les pages les plus utiles pour reprendre votre démarche.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {usefulLinks.map(([href, label]) => (
              <Button key={href} asChild variant="outline">
                <Link href={href}>{label}</Link>
              </Button>
            ))}
          </div>
          <Button asChild size="lg" className="mt-8 bg-blue-700 text-white hover:bg-blue-800">
            <Link href="/">Retour à l'accueil</Link>
          </Button>
        </div>
      </main>
      <Footer />
    </>
  )
}
