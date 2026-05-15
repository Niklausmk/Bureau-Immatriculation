import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, CheckCircle2, FileText, Globe2, Info, ShieldCheck, TriangleAlert } from "lucide-react"

import { OrderNowButton } from "@/components/order-form-provider"
import { Button } from "@/components/ui/button"
import { siteUrl } from "@/lib/config/company"

export const metadata: Metadata = {
  title: "Véhicule importé : démarches carte grise en France",
  description:
    "Guide pour immatriculer un véhicule importé : COC, quitus fiscal, CPI WW, contrôle technique, carte grise définitive et cas UE/hors UE.",
  alternates: { canonical: `${siteUrl}/vehicules-importes` },
  openGraph: {
    title: "Véhicule importé : démarches carte grise en France | Bureau Immatriculation",
    description:
      "Comprendre le parcours d'un véhicule importé : certificat de conformité, quitus fiscal, WW provisoire et carte grise définitive.",
    url: `${siteUrl}/vehicules-importes`,
    type: "article",
    images: [
      {
        url: "/european-car-registration-office-professional.jpg",
        width: 1200,
        height: 630,
        alt: "Démarches pour véhicule importé",
      },
    ],
  },
}

const importSteps = [
  {
    title: "Identifier le pays d'origine",
    text: "Union européenne, EEE, Suisse, Royaume-Uni ou hors UE : le pays d'origine change les justificatifs fiscaux, douaniers et techniques.",
  },
  {
    title: "Vérifier la conformité technique",
    text: "Le certificat de conformité COC, une attestation d'identification ou une RTI peut être nécessaire selon le véhicule.",
  },
  {
    title: "Régulariser la partie fiscale",
    text: "Quitus fiscal pour de nombreux véhicules achetés dans l'Union européenne, ou document douanier pour certains imports hors UE.",
  },
  {
    title: "Prévoir un WW si besoin",
    text: "L'immatriculation provisoire WW peut permettre de circuler pendant la préparation du dossier définitif, selon la situation.",
  },
  {
    title: "Déposer la carte grise définitive",
    text: "Une fois les pièces réunies, le dossier d'immatriculation française peut être préparé et transmis.",
  },
]

const relatedServices = [
  {
    title: "Certificat de conformité COC",
    href: "/certificat-de-conformite-vehicule",
    text: "Pour vérifier l'identification technique d'un véhicule importé éligible.",
  },
  {
    title: "CPI WW provisoire",
    href: "/cpi-ww",
    text: "Pour une immatriculation provisoire lorsque le dossier définitif n'est pas encore complet.",
  },
  {
    title: "Quitus fiscal",
    href: "/quitus-fiscal",
    text: "Pour préparer le justificatif fiscal d'un véhicule acheté dans l'Union européenne.",
  },
  {
    title: "Carte grise définitive",
    href: "/carte-grise-finale-voiture-importee",
    text: "Pour finaliser l'immatriculation française de votre voiture importée.",
  },
]

const documents = [
  "Carte grise étrangère complète, avec toutes les parties disponibles",
  "Facture d'achat ou certificat de cession",
  "Pièce d'identité et justificatif de domicile",
  "Certificat de conformité COC ou justificatif technique équivalent",
  "Quitus fiscal, certificat 846 A ou document fiscal/douanier selon le pays",
  "Contrôle technique valide si le véhicule est concerné",
  "Permis de conduire et attestation d'assurance pour la carte grise définitive",
]

const pitfalls = [
  "Carte grise étrangère incomplète ou document en plusieurs parties non transmis",
  "VIN mal recopié ou différent entre le véhicule, la facture et la carte grise",
  "Véhicule modifié, transformé ou incomplet traité comme un dossier standard",
  "Confusion entre COC, quitus fiscal, WW et carte grise définitive",
  "Contrôle technique expiré ou non accepté pour la situation du véhicule",
]

const faq = [
  [
    "Le COC est-il toujours obligatoire pour un véhicule importé ?",
    "Non. Il peut être nécessaire selon le pays, le véhicule et les informations présentes sur la carte grise étrangère. Dans certains cas, une attestation d'identification ou une RTI peut être demandée.",
  ],
  [
    "Le quitus fiscal remplace-t-il la carte grise ?",
    "Non. Le quitus fiscal traite la situation fiscale du véhicule. Il ne remplace ni le COC, ni le WW, ni la carte grise définitive.",
  ],
  [
    "Un CPI WW permet-il de circuler définitivement ?",
    "Non. Le WW est provisoire. Il peut être utile pendant que le dossier définitif est préparé, mais il ne remplace pas la carte grise française définitive.",
  ],
  [
    "Les véhicules suisses ou britanniques suivent-ils le même parcours que les véhicules UE ?",
    "Pas forcément. La Suisse et le Royaume-Uni ne sont pas traités comme un import simple depuis l'Union européenne. Des justificatifs douaniers ou techniques peuvent être nécessaires.",
  ],
]

export default function VehiculesImportesPage() {
  return (
    <main className="bg-slate-50 text-slate-950">
      <section className="relative overflow-hidden bg-blue-950">
        <div className="absolute inset-0 bg-[url('/european-car-registration-office-professional.jpg')] bg-cover bg-center opacity-20" />
        <div className="absolute inset-0 bg-blue-950/82" />
        <div className="relative mx-auto grid min-h-[620px] max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[minmax(0,1fr)_390px] lg:px-8">
          <div className="flex max-w-4xl flex-col justify-center text-white">
            <div className="mb-6 inline-flex w-fit items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold">
              <ShieldCheck className="h-4 w-4 text-amber-300" />
              Service privé indépendant
            </div>
            <h1 className="text-4xl font-black tracking-tight sm:text-6xl">
              Véhicule importé : démarches pour l'immatriculer en France
            </h1>
            <p className="mt-6 max-w-3xl text-lg leading-8 text-blue-50">
              Importer un véhicule ne se limite pas à demander une carte grise. Selon le pays d'origine, le type de véhicule et les documents disponibles, il peut falloir préparer un COC, un quitus fiscal, un WW provisoire puis la carte grise définitive.
            </p>
            <p className="mt-4 max-w-3xl leading-7 text-blue-100">
              Cette page vous aide à comprendre le parcours complet avant de lancer une démarche. Bureau Immatriculation est un service privé indépendant de l'ANTS, de l'administration, des impôts, des douanes, des DREAL et des constructeurs.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" className="bg-amber-300 text-slate-950 hover:bg-amber-200">
                <Link href="#demarches">
                  Voir les démarches import
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <OrderNowButton serviceType="Carte grise définitive" size="lg" className="bg-white text-blue-950 hover:bg-blue-50">
                Démarrer ma carte grise définitive
              </OrderNowButton>
            </div>
          </div>

          <aside className="self-end rounded-lg border border-white/20 bg-white p-6 shadow-2xl lg:mb-8">
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-blue-700">Parcours import</p>
            <h2 className="mt-2 text-2xl font-black text-slate-950">Les pièces varient selon votre dossier</h2>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Un véhicule allemand avec documents complets ne se traite pas comme un véhicule suisse, britannique, modifié ou incomplet.
            </p>
            <div className="mt-5 space-y-3">
              {["COC", "Quitus fiscal", "CPI WW", "Carte grise définitive"].map((item) => (
                <div key={item} className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  {item}
                </div>
              ))}
            </div>
            <p className="mt-5 rounded-lg bg-amber-50 p-4 text-sm leading-6 text-amber-950">
              L'accompagnement est facultatif. Vous pouvez aussi effectuer vos démarches directement auprès des organismes compétents.
            </p>
          </aside>
        </div>
      </section>

      <section className="px-4 py-14 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="max-w-3xl">
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-blue-700">Comprendre le parcours</p>
            <h2 className="mt-2 text-3xl font-black text-slate-950">Les étapes d'un dossier import</h2>
            <p className="mt-3 text-slate-600">
              L'ordre exact dépend de votre véhicule, mais ces étapes permettent d'éviter les confusions les plus fréquentes.
            </p>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-5">
            {importSteps.map((step, index) => (
              <article key={step.title} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-300 text-lg font-black text-slate-950">
                  {index + 1}
                </div>
                <h3 className="mt-5 text-lg font-black text-slate-950">{step.title}</h3>
                <p className="mt-3 text-sm leading-6 text-slate-600">{step.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="demarches" className="bg-white px-4 py-14 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="max-w-3xl">
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-blue-700">Démarches liées</p>
            <h2 className="mt-2 text-3xl font-black text-slate-950">Choisir le bon service pour votre véhicule importé</h2>
          </div>
          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {relatedServices.map((service) => (
              <Link
                key={service.href}
                href={service.href}
                className="group rounded-lg border border-slate-200 bg-slate-50 p-5 transition hover:border-blue-200 hover:bg-blue-50"
              >
                <Globe2 className="h-7 w-7 text-blue-800" />
                <h3 className="mt-4 text-lg font-black text-slate-950 group-hover:text-blue-900">{service.title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{service.text}</p>
                <span className="mt-4 inline-flex items-center text-sm font-bold text-blue-800">
                  Voir la démarche
                  <ArrowRight className="ml-2 h-4 w-4" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 py-14 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-3">
          <InfoPanel title="Import UE / EEE">
            Pour un véhicule acheté dans l'Union européenne ou l'EEE, le parcours passe souvent par le quitus fiscal, la vérification technique du véhicule et la carte grise définitive. Le COC peut être nécessaire si les informations techniques ne suffisent pas.
          </InfoPanel>
          <InfoPanel title="Suisse, Royaume-Uni, hors UE">
            Ces dossiers peuvent demander une analyse plus précise : documents douaniers, certificat 846 A, conformité technique, traduction ou procédure spécifique selon le véhicule.
          </InfoPanel>
          <InfoPanel title="Véhicule modifié ou incomplet">
            Un véhicule transformé, ancien, incomplet ou techniquement particulier ne doit pas être traité comme un dossier standard. Une attestation ou une réception à titre isolé peut être nécessaire.
          </InfoPanel>
        </div>
      </section>

      <section className="bg-white px-4 py-14 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-blue-700">Documents</p>
            <h2 className="mt-2 text-3xl font-black text-slate-950">Documents à préparer</h2>
            <p className="mt-3 text-slate-600">
              La liste exacte dépend du pays, du véhicule et de la démarche choisie. Les documents étrangers doivent être lisibles et complets.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {documents.map((document) => (
              <div key={document} className="flex items-start gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4">
                <FileText className="mt-0.5 h-5 w-5 shrink-0 text-blue-800" />
                <span className="text-sm font-semibold leading-6 text-slate-800">{document}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 py-14 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-blue-700">Points de vigilance</p>
            <h2 className="mt-2 text-3xl font-black text-slate-950">Erreurs fréquentes dans un dossier import</h2>
            <p className="mt-3 text-slate-600">
              Un dossier import peut être retardé par une pièce manquante, une incohérence ou une mauvaise orientation de démarche.
            </p>
          </div>
          <div className="space-y-3">
            {pitfalls.map((pitfall) => (
              <div key={pitfall} className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4">
                <TriangleAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
                <span className="text-sm font-semibold leading-6 text-amber-950">{pitfall}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white px-4 py-14 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-blue-700">FAQ</p>
            <h2 className="mt-2 text-3xl font-black text-slate-950">Questions fréquentes</h2>
          </div>
          <div className="space-y-4">
            {faq.map(([question, answer]) => (
              <article key={question} className="rounded-lg border border-slate-200 bg-slate-50 p-5">
                <h3 className="font-black text-slate-950">{question}</h3>
                <p className="mt-2 text-sm leading-7 text-slate-600">{answer}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 py-14 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl rounded-lg bg-blue-950 p-8 text-white sm:p-10">
          <div className="grid gap-7 lg:grid-cols-[1fr_auto] lg:items-center">
            <div>
              <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-bold">
                <ShieldCheck className="h-4 w-4 text-amber-300" />
                Accompagnement import
              </div>
              <h2 className="text-3xl font-black">Vous savez déjà quelle démarche lancer ?</h2>
              <p className="mt-3 max-w-3xl text-blue-100">
                Le formulaire vous guide selon votre situation : COC, WW, quitus fiscal ou carte grise définitive.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
              <OrderNowButton serviceType="Carte grise définitive" className="bg-amber-300 text-slate-950 hover:bg-amber-200">
                Démarrer un dossier import
              </OrderNowButton>
              <Button asChild variant="outline" className="border-white/40 bg-transparent text-white hover:bg-white hover:text-slate-950">
                <Link href="/certificat-de-conformite-vehicule">Voir le COC</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl rounded-lg border border-slate-200 bg-slate-50 p-5 text-sm leading-7 text-slate-600">
          <p className="font-bold text-slate-950">Sources utiles</p>
          <p className="mt-2">
            Pour vérifier les règles applicables, consultez aussi les informations officielles sur{" "}
            <ExternalSource href="https://www.service-public.fr/particuliers/vosdroits/F20992">Service-Public</ExternalSource>,{" "}
            <ExternalSource href="https://www.service-public.fr/particuliers/vosdroits/F179">le quitus fiscal</ExternalSource> et{" "}
            <ExternalSource href="https://www.ecologie.gouv.fr/politiques-publiques/homologation-vehicules">l'homologation des véhicules</ExternalSource>.
          </p>
        </div>
      </section>
    </main>
  )
}

function InfoPanel({ title, children }: { title: string; children: string }) {
  return (
    <article className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
      <Info className="h-7 w-7 text-blue-800" />
      <h2 className="mt-4 text-xl font-black text-slate-950">{title}</h2>
      <p className="mt-3 text-sm leading-7 text-slate-600">{children}</p>
    </article>
  )
}

function ExternalSource({ href, children }: { href: string; children: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="font-semibold text-blue-800 underline underline-offset-4">
      {children}
    </a>
  )
}
