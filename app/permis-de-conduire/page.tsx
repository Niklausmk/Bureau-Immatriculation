import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { ArrowRight, BadgeCheck, CheckCircle2, Clock3, FileText, ShieldCheck } from "lucide-react"

import { Footer } from "@/components/footer"
import { OrderNowButton } from "@/components/order-form-provider"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { formatServicePrice, serviceConfigs } from "@/lib/config/services"
import { companyConfig, siteUrl } from "@/lib/config/company"

const service = serviceConfigs["permis-de-conduire"]
const pageUrl = `${siteUrl}/permis-de-conduire`
const price = `${formatServicePrice(service.amountCents)} TTC`

export const metadata: Metadata = {
  title: "Permis de conduire en ligne",
  description:
    "Service prive pour vous accompagner dans votre demande de permis en ligne. Dossier saisi sous 48h des pieces completes. 49,95 EUR TTC.",
  alternates: {
    canonical: pageUrl,
  },
  openGraph: {
    title: "Permis de conduire en ligne | Bureau Immatriculation",
    description:
      "Accompagnement prive pour demande, duplicata, renouvellement ou mise a jour de permis de conduire.",
    url: pageUrl,
    siteName: companyConfig.name,
    type: "article",
    locale: "fr_FR",
    images: [
      {
        url: "/elegant-modern-car-registration-office-with-profes.jpg",
        width: 1200,
        height: 630,
        alt: "Demande de permis de conduire en ligne",
      },
    ],
  },
}

const scenarios = [
  {
    title: "Suite a la reussite de l'examen",
    text: "Vous avez obtenu votre examen du permis de conduire ? Nous vous accompagnons dans la demande de fabrication de votre titre definitif.",
    documents: [
      "Piece d'identite en cours de validite",
      "Justificatif de domicile de moins de 6 mois",
      "Attestation de reussite a l'examen, aussi appelee CEPC",
      "Photo d'identite numerique avec code e-photo",
      "Permis de conduire si vous possedez deja une autre categorie",
      "Attestation de recensement ou JAPD si necessaire",
      "Attestation ASSR 1 ou ASSR 2 si necessaire",
    ],
  },
  {
    title: "Duplicata en cas de perte ou de vol",
    text: "Votre permis a ete perdu ou vole ? Nous vous aidons a constituer votre demande de duplicata en ligne.",
    documents: [
      "Piece d'identite en cours de validite",
      "Justificatif de domicile de moins de 6 mois",
      "Declaration de perte ou de vol",
      "Photo d'identite numerique avec code e-photo",
      "Avis medical obligatoire pour les permis poids lourds si concerne",
      "En cas de perte: date, lieu et ville ou prefecture de delivrance du permis perdu",
      "Timbre fiscal de 25 EUR si applicable",
    ],
  },
  {
    title: "Renouvellement d'un permis 3 volets ou deteriore",
    text: "Vous possedez encore un ancien permis papier rose ou votre permis est abime, illisible ou deteriore ?",
    documents: [
      "Piece d'identite en cours de validite",
      "Justificatif de domicile de moins de 6 mois",
      "Permis de conduire en votre possession, format 3 volets ou deteriore",
      "Photo d'identite numerique avec code e-photo",
    ],
  },
  {
    title: "Changement d'etat civil",
    text: "Votre nom ou votre etat civil a change ? Vous pouvez demander la mise a jour de votre permis de conduire.",
    documents: [
      "Piece d'identite en cours de validite",
      "Justificatif de domicile de moins de 6 mois",
      "Permis de conduire en votre possession",
      "Justificatif du changement d'etat civil: acte de naissance, acte de mariage, jugement de divorce, etc.",
      "Photo d'identite numerique avec code e-photo",
    ],
  },
  {
    title: "Apres annulation, suspension ou invalidation",
    text: "Vous devez recuperer ou redemander votre permis ? Nous vous aidons a preparer le dossier selon votre situation.",
    documents: [
      "Piece d'identite en cours de validite",
      "Justificatif de domicile de moins de 6 mois",
      "Photo d'identite numerique avec code e-photo",
      "Avis medical delivre par un medecin agree selon les cas",
      "Resultat de l'examen du permis, code et/ou conduite",
      "Attestation ASSR ou attestation de recensement si necessaire",
      "Permis invalide, annule ou suspendu s'il est encore en votre possession",
      "Decision de suspension, d'annulation ou d'invalidation",
      "Tests psychotechniques en cas d'annulation ou de certaines suspensions",
    ],
  },
]

const faq = [
  [
    "Bureau Immatriculation est-il un site officiel ?",
    "Non. Bureau Immatriculation est un service prive independant de l'ANTS et de l'administration. Vous pouvez aussi effectuer vos demarches directement sur l'ANTS.",
  ],
  [
    "Quel est le prix du service ?",
    "Le tarif est de 49,95 EUR TTC. Il correspond a notre accompagnement pour preparer, saisir et deposer le dossier en ligne.",
  ],
  [
    "Le timbre fiscal est-il inclus ?",
    "Non. Les frais officiels eventuels restent a votre charge. En cas de duplicata, un timbre fiscal de 25 EUR peut etre demande si applicable.",
  ],
  [
    "Quand mon dossier est-il traite ?",
    "Votre dossier est saisi sous 48h apres reception de l'ensemble des pieces completes.",
  ],
  [
    "Pouvez-vous garantir le delai d'obtention du permis ?",
    "Non. Les delais de validation, de fabrication et d'envoi dependent de l'administration.",
  ],
  [
    "Ai-je besoin d'une photo avec code e-photo ?",
    "Oui, dans la plupart des cas une photo d'identite numerique avec code e-photo est necessaire pour associer votre photo et votre signature a la demande.",
  ],
  [
    "Que se passe-t-il si mon dossier est incomplet ?",
    "Nous vous indiquons les elements manquants ou a corriger. La saisie sous 48h commence apres reception de toutes les pieces completes.",
  ],
]

export default function PermisDeConduirePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Service",
            name: "Demande de permis de conduire en ligne",
            description:
              "Accompagnement prive pour les demandes de permis de conduire: examen, duplicata, renouvellement, changement d'etat civil, annulation ou suspension.",
            url: pageUrl,
            provider: {
              "@type": "Organization",
              name: companyConfig.name,
              telephone: companyConfig.phoneDisplay,
            },
            offers: {
              "@type": "Offer",
              priceCurrency: "EUR",
              price: "49.95",
            },
          }),
        }}
      />

      <main className="bg-slate-50">
        <section className="relative overflow-hidden bg-slate-950 px-4 pb-16 pt-28 text-white lg:pt-32">
          <Image
            src="/elegant-modern-car-registration-office-with-profes.jpg"
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-slate-950/70" />
          <div className="relative mx-auto max-w-6xl">
            <Badge className="mb-5 bg-amber-300 text-slate-950 hover:bg-amber-300">Permis de conduire</Badge>
            <div className="max-w-3xl">
              <h1 className="text-4xl font-black tracking-tight sm:text-5xl lg:text-6xl">
                Demande de permis de conduire en ligne
              </h1>
              <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-100">
                Bureau Immatriculation vous accompagne dans la constitution et le depot de votre dossier en ligne,
                avec les bons justificatifs selon votre situation.
              </p>
              <p className="mt-4 text-sm font-semibold text-amber-200">
                Service prive independant de l'ANTS et de l'administration.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <OrderNowButton size="lg" serviceType={service.serviceType} className="bg-amber-300 text-slate-950 hover:bg-amber-200">
                  Commencer ma demande
                  <ArrowRight className="ml-2 h-5 w-5" />
                </OrderNowButton>
                <Button size="lg" variant="outline" asChild className="border-white bg-transparent text-white hover:bg-white hover:text-slate-950">
                  <Link href="#documents">Voir les documents</Link>
                </Button>
              </div>
            </div>
            <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {["49,95 EUR TTC", "Dossier saisi sous 48h", "5 situations guidees", "Pieces controlees"].map((item) => (
                <div key={item} className="flex items-center gap-2 rounded-lg border border-white/15 bg-white/10 px-4 py-3 text-sm backdrop-blur">
                  <CheckCircle2 className="h-4 w-4 text-amber-300" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="px-4 py-14">
          <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[1.05fr_0.95fr]">
            <div>
              <div className="mb-7 flex items-center gap-3">
                <BadgeCheck className="h-7 w-7 text-blue-700" />
                <div>
                  <h2 className="text-2xl font-bold text-slate-950">Dans quels cas demander ce service ?</h2>
                  <p className="text-sm text-slate-600">Le formulaire vous demandera de choisir votre situation.</p>
                </div>
              </div>
              <div className="grid gap-4">
                {scenarios.map((scenario) => (
                  <Card key={scenario.title} className="rounded-lg">
                    <CardHeader>
                      <CardTitle className="text-lg">{scenario.title}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm leading-6 text-slate-700">{scenario.text}</p>
                      <ul className="mt-4 grid gap-2 text-sm leading-6 text-slate-600 sm:grid-cols-2">
                        {scenario.documents.map((document) => (
                          <li key={document} className="flex gap-2">
                            <span className="mt-2 h-1.5 w-1.5 flex-none rounded-full bg-blue-700" />
                            <span>{document}</span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            <aside id="documents" className="lg:sticky lg:top-24 lg:self-start">
              <Card className="rounded-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-xl">
                    <FileText className="h-5 w-5 text-blue-700" />
                    Documents a preparer
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3 text-sm leading-6 text-slate-700">
                    {[
                      "Piece d'identite en cours de validite",
                      "Justificatif de domicile de moins de 6 mois",
                      "Photo d'identite numerique avec code e-photo",
                      "Permis actuel si vous en possedez un",
                      "Justificatif lie a votre situation",
                      "Avis medical ou tests psychotechniques si necessaire",
                      "Attestation ASSR, recensement ou JAPD si necessaire",
                      "Timbre fiscal de 25 EUR en cas de duplicata si applicable",
                    ].map((document) => (
                      <li key={document} className="flex gap-3">
                        <span className="mt-2 h-1.5 w-1.5 flex-none rounded-full bg-blue-700" />
                        <span>{document}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-6 rounded-lg bg-blue-50 p-4 text-sm leading-6 text-blue-950">
                    Le tarif Bureau Immatriculation est de <strong>{price}</strong>. Des frais officiels peuvent rester a votre charge selon le cas.
                  </div>
                  <OrderNowButton serviceType={service.serviceType} className="mt-6 w-full">
                    Commencer ma demande
                  </OrderNowButton>
                </CardContent>
              </Card>
            </aside>
          </div>
        </section>

        <section className="border-y bg-white px-4 py-14">
          <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-3">
            <div className="flex gap-4">
              <ShieldCheck className="mt-1 h-7 w-7 flex-none text-blue-700" />
              <div>
                <h2 className="text-xl font-bold text-slate-950">Ce que comprend notre accompagnement</h2>
                <p className="mt-3 text-sm leading-6 text-slate-600">
                  Identification de la demarche, controle de coherence des pieces, saisie de la demande et information en cas de retour ou complement.
                </p>
              </div>
            </div>
            <div className="flex gap-4">
              <Clock3 className="mt-1 h-7 w-7 flex-none text-blue-700" />
              <div>
                <h2 className="text-xl font-bold text-slate-950">Delais et traitement</h2>
                <p className="mt-3 text-sm leading-6 text-slate-600">
                  Votre dossier est saisi sous 48h apres reception de toutes les pieces completes. Les delais administratifs restent variables.
                </p>
              </div>
            </div>
            <div className="flex gap-4">
              <FileText className="mt-1 h-7 w-7 flex-none text-blue-700" />
              <div>
                <h2 className="text-xl font-bold text-slate-950">Tarif</h2>
                <p className="mt-3 text-sm leading-6 text-slate-600">
                  {price} pour la preparation, la saisie et le depot du dossier. Les frais officiels eventuels ne sont pas inclus.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="px-4 py-14">
          <div className="mx-auto max-w-6xl">
            <h2 className="text-2xl font-bold text-slate-950">FAQ</h2>
            <div className="mt-8 grid gap-4 md:grid-cols-2">
              {faq.map(([question, answer]) => (
                <Card key={question} className="rounded-lg">
                  <CardContent className="p-5">
                    <h3 className="font-bold text-slate-950">{question}</h3>
                    <p className="mt-2 text-sm leading-6 text-slate-600">{answer}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
