import type { Metadata } from "next"
import Link from "next/link"
import type { ReactNode } from "react"
import { ArrowRight, CheckCircle2, FileCheck2, Info, ShieldCheck } from "lucide-react"

import { OrderNowButton } from "@/components/order-form-provider"
import { Button } from "@/components/ui/button"
import { companyConfig, siteUrl } from "@/lib/config/company"
import { formatServicePrice, serviceConfigs } from "@/lib/config/services"

const serviceType = "Certificat de conformité européen COC"
const service = serviceConfigs["certificat-conformite-coc"]
const pageUrl = `${siteUrl}/certificat-de-conformite-vehicule`
const startingPrice = formatServicePrice(service.amountCents)
const schemaPrice = String(service.amountCents / 100)

export const metadata: Metadata = {
  title: "Certificat de conformité véhicule COC | Demande en ligne",
  description:
    `Demandez votre certificat de conformité véhicule, aussi appelé COC. Vérifiez l'éligibilité, les documents à fournir, le prix dès ${startingPrice} et le délai estimé.`,
  alternates: {
    canonical: pageUrl,
  },
  openGraph: {
    title: "Certificat de conformité véhicule COC | Demande en ligne",
    description:
      `Demande de certificat de conformité véhicule COC avec vérification d'éligibilité, documents à fournir et prix dès ${startingPrice}.`,
    url: pageUrl,
    siteName: companyConfig.name,
    type: "website",
    locale: "fr_FR",
    images: [
      {
        url: "/european-car-registration-office-professional.jpg",
        width: 1200,
        height: 630,
        alt: "Demande de certificat de conformité véhicule COC",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Certificat de conformité véhicule COC",
    description: `Vérifiez l'éligibilité et le prix de départ du certificat de conformité COC dès ${startingPrice}.`,
    images: ["/european-car-registration-office-professional.jpg"],
  },
}

const quickFacts = [
  "Véhicule UE / EEE",
  "Véhicule non modifié",
  "Carte grise étrangère complète",
  "VIN disponible",
  "Véhicule à partir de 1997",
]

const documents = [
  ["Carte grise étrangère complète", "Recto/verso ou toutes les parties disponibles selon le pays."],
  ["VIN / numéro de châssis", "À recopier avec précision."],
  ["Pièce d'identité", "Demandée selon la marque et le dossier."],
  [
    "Facture d'achat ou certificat de cession",
    "Demandé selon la marque, le type de véhicule ou la situation d'achat.",
  ],
]

const faq = [
  [
    "Qu'est-ce qu'un certificat de conformité véhicule ?",
    "Le certificat de conformité véhicule est un document technique qui permet d'identifier les caractéristiques d'un véhicule et sa conformité à un type homologué. Il est aussi appelé COC ou certificat de conformité européen.",
  ],
  [
    "Le COC est-il obligatoire pour immatriculer un véhicule importé ?",
    "Il peut être nécessaire selon le véhicule, le pays d'origine et les informations présentes sur la carte grise étrangère. Dans certains cas, un autre justificatif technique peut être demandé, comme une attestation d'identification ou une RTI.",
  ],
  [
    "Qui peut demander un certificat de conformité ?",
    "Le propriétaire du véhicule, l'acquéreur ou une personne mandatée peut préparer la demande. Les documents doivent être cohérents avec le véhicule et la situation d'achat.",
  ],
  [
    "Quels véhicules sont éligibles à une commande immédiate ?",
    "Les véhicules généralement éligibles sont les véhicules d'origine Union européenne ou EEE, non modifiés, avec une carte grise étrangère complète, un VIN disponible et une date à partir de 1997.",
  ],
  [
    "Les véhicules suisses sont-ils disponibles en commande immédiate ?",
    "Non. Les véhicules provenant de Suisse ne sont pas disponibles en commande immédiate par défaut. Une autre analyse du dossier peut être nécessaire.",
  ],
  [
    "Les véhicules venant du Royaume-Uni sont-ils disponibles en commande immédiate ?",
    "Non. Les véhicules provenant du Royaume-Uni ne sont pas disponibles en commande immédiate par défaut. Leur situation peut nécessiter une vérification particulière.",
  ],
  [
    "Peut-on demander un COC pour un véhicule modifié ?",
    "Un véhicule modifié n'est généralement pas éligible à une commande immédiate. Selon la modification, une autre démarche peut être nécessaire, comme une attestation spécifique ou une réception à titre isolé.",
  ],
  [
    "Peut-on demander un COC sans carte grise étrangère ?",
    "La carte grise étrangère complète est généralement nécessaire. Sans ce document, la commande immédiate peut être impossible ou bloquée.",
  ],
  [
    "Où trouver le VIN du véhicule ?",
    "Le VIN, ou numéro de châssis, se trouve généralement sur la carte grise étrangère, sur le véhicule et parfois sur la facture d'achat. Il doit être saisi sans erreur.",
  ],
  [
    "Quels documents faut-il fournir ?",
    "Les documents généralement demandés sont la carte grise étrangère complète, le VIN, une pièce d'identité selon la marque, ainsi que la facture d'achat ou le certificat de cession selon le véhicule.",
  ],
  [
    "Quel est le prix d'un certificat de conformité ?",
    "Le prix public commence à partir de 139 € TTC. Le tarif exact est affiché immédiatement lorsque le véhicule est éligible à une commande en ligne.",
  ],
  [
    "Le prix est-il affiché avant paiement ?",
    "Oui. Lorsque le véhicule est éligible à la commande immédiate, le tarif est affiché avant paiement selon la marque, l'année, le pays d'origine et la situation du véhicule.",
  ],
  [
    "Quel est le délai pour recevoir le COC ?",
    "Le délai dépend de la marque, de l'année du véhicule, du dossier et de la conformité des documents. Le délai estimé est affiché avant paiement selon la marque et la situation du véhicule.",
  ],
  [
    "Quand le délai commence-t-il ?",
    "Le délai commence à courir à partir de la réception d'un dossier complet et conforme. Si une pièce est manquante ou incorrecte, le traitement peut être retardé.",
  ],
  [
    "Bureau Immatriculation garantit-il l'obtention du COC ?",
    "Non. Bureau Immatriculation ne garantit pas l'obtention du certificat. L'obtention dépend de l'éligibilité du véhicule, de la conformité des documents et des règles applicables à la marque concernée.",
  ],
  [
    "Bureau Immatriculation est-il un site officiel ?",
    "Non. Bureau Immatriculation est un service privé indépendant de l'ANTS, de l'administration et des constructeurs. Le service propose un accompagnement administratif facultatif.",
  ],
  [
    "Peut-on faire la démarche sans Bureau Immatriculation ?",
    "Oui. Vous pouvez effectuer vos démarches directement auprès des organismes compétents. Bureau Immatriculation intervient comme service privé d'accompagnement pour simplifier et suivre votre dossier.",
  ],
  [
    "Le COC suffit-il pour obtenir la carte grise française ?",
    "Pas toujours. Le COC peut être une pièce du dossier, mais d'autres documents peuvent être nécessaires : quitus fiscal, carte grise étrangère, contrôle technique, justificatif d'identité, justificatif de domicile et formulaires administratifs.",
  ],
  [
    "Quelle est la différence entre COC et quitus fiscal ?",
    "Le COC est un justificatif technique. Le quitus fiscal est un justificatif fiscal lié à la TVA pour les véhicules achetés dans un pays de l'Union européenne autre que la France.",
  ],
  [
    "Que faire si mon véhicule n'est pas disponible en commande immédiate ?",
    "Le véhicule est indiqué comme Non disponible en commande immédiate. Cela signifie que la demande ne peut pas être traitée directement via le parcours standard. Une autre démarche peut être nécessaire selon la situation du véhicule.",
  ],
]

const serviceJsonLd = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "Certificat de conformité véhicule COC",
  description:
    "Service privé d'accompagnement pour une demande de certificat de conformité véhicule COC avec vérification d'éligibilité et documents adaptés.",
  url: pageUrl,
  provider: {
    "@type": "Organization",
    name: companyConfig.name,
    url: siteUrl,
    telephone: companyConfig.phoneDisplay,
  },
  areaServed: {
    "@type": "Country",
    name: "France",
  },
  serviceType,
  offers: {
    "@type": "Offer",
    price: schemaPrice,
    priceCurrency: "EUR",
    description: `Prix de départ ${startingPrice} TTC pour les dossiers éligibles à une commande standard.`,
    url: pageUrl,
  },
  termsOfService: companyConfig.legalDisclaimer,
}

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faq.map(([question, answer]) => ({
    "@type": "Question",
    name: question,
    acceptedAnswer: {
      "@type": "Answer",
      text: answer,
    },
  })),
}

export default function CertificatConformiteVehiculePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <main className="bg-[#f4f7fb] text-slate-950">
      <section className="relative overflow-hidden bg-[#07183d]">
        <div className="absolute inset-0 bg-[url('/european-car-registration-office-professional.jpg')] bg-cover bg-center opacity-20" />
        <div className="absolute inset-0 bg-[#07183d]/78" />
        <div className="relative mx-auto grid min-h-[680px] max-w-7xl gap-10 px-4 pb-12 pt-16 sm:px-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:px-8">
          <div className="flex max-w-4xl flex-col justify-center text-white">
            <div className="mb-6 inline-flex w-fit items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold">
              <ShieldCheck className="h-4 w-4" />
              Service privé indépendant
            </div>
            <h1 className="text-4xl font-black tracking-tight sm:text-6xl">
              Certificat de conformité véhicule : demande de COC en ligne
            </h1>
            <p className="mt-6 max-w-3xl text-lg leading-8 text-blue-50">
              Vous avez acheté un véhicule à l'étranger et vous souhaitez l'immatriculer en France ? Le certificat de conformité véhicule, aussi appelé COC ou certificat de conformité européen, peut être nécessaire pour constituer votre dossier de carte grise.
            </p>
            <p className="mt-4 max-w-3xl leading-7 text-blue-100">
              Bureau Immatriculation vous accompagne dans votre demande de certificat de conformité, ainsi que dans les démarches liées aux véhicules importés : COC - Certificat de conformité, WW - Immatriculation provisoire, quitus fiscal et carte grise définitive.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <OrderNowButton serviceType={serviceType} size="lg" className="bg-amber-300 text-slate-950 hover:bg-amber-200">
                Commencer ma demande de COC
                <ArrowRight className="ml-2 h-4 w-4" />
              </OrderNowButton>
              <Button asChild size="lg" variant="outline" className="border-white/40 bg-white/10 text-white hover:bg-white/20 hover:text-white">
                <Link href="/vehicules-importes">Voir les démarches pour véhicule importé</Link>
              </Button>
            </div>
            <p className="mt-6 max-w-3xl text-sm leading-6 text-blue-100">
              Bureau Immatriculation est un service privé indépendant de l'ANTS, de l'administration et des constructeurs. Vous pouvez effectuer vos démarches directement auprès des organismes compétents, sans passer par notre service.
            </p>
          </div>

          <aside className="self-end rounded-lg border border-white/20 bg-white p-6 shadow-2xl lg:mb-8">
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-blue-700">Prix</p>
            <p className="mt-2 text-4xl font-black text-blue-950">À partir de {startingPrice} TTC</p>
            <p className="mt-4 text-sm leading-6 text-slate-600">
              Obtenez votre tarif immédiatement selon la marque, le type de véhicule, l'année et le pays d'origine.
            </p>
            <div className="mt-5 space-y-2">
              {quickFacts.map((item) => (
                <div key={item} className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  {item}
                </div>
              ))}
            </div>
            <p className="mt-5 rounded-lg bg-amber-50 p-4 text-sm leading-6 text-amber-950">
              Le tarif affiché est ferme pour les dossiers éligibles à une demande standard de certificat de conformité. Le délai indiqué est estimatif et commence à courir à partir de la réception d'un dossier complet et conforme.
            </p>
          </aside>
        </div>
      </section>

      <section className="px-4 py-14 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
          <article className="space-y-8">
            <ContentBlock title="À quoi sert le certificat de conformité véhicule ?">
              <p>Le certificat de conformité véhicule sert à attester que les caractéristiques techniques du véhicule correspondent à un type homologué.</p>
              <p>Il peut notamment préciser la marque, le modèle, le numéro de châssis, aussi appelé VIN, le type mine ou la réception européenne, la motorisation, les masses, les dimensions, les émissions et les données nécessaires à l'immatriculation.</p>
              <p>Dans le cadre d'un véhicule importé, le COC permet de faciliter l'identification technique du véhicule. Il peut être demandé pour obtenir une carte grise française, notamment lorsque les informations présentes sur la carte grise étrangère ne suffisent pas.</p>
              <SourceLink href="https://www.service-public.fr/particuliers/vosdroits/F20992" label="Source Service-Public" />
            </ContentBlock>

            <ContentBlock title="Dans quels cas le COC est-il nécessaire ?">
              <p>Le certificat de conformité est généralement utile lorsqu'un véhicule a été acheté ou immatriculé à l'étranger et doit être immatriculé en France.</p>
              <Checklist
                items={[
                  "Achat d'un véhicule d'occasion dans un pays de l'Union européenne.",
                  "Import d'un véhicule depuis un pays de l'Espace économique européen.",
                  "Demande de première immatriculation française.",
                  "Dossier de carte grise définitive pour un véhicule étranger.",
                  "Besoin de compléter ou confirmer les données techniques du véhicule.",
                  "Absence de certaines informations sur la carte grise étrangère.",
                ]}
              />
              <p>Le COC peut concerner différents types de véhicules selon la marque et l'éligibilité : voiture particulière, utilitaire léger, moto, scooter, camping-car ou remorque.</p>
              <SourceLink href="https://www.service-public.fr/particuliers/vosdroits/F10293" label="Source Service-Public" />
            </ContentBlock>

            <ContentBlock title="Différence entre COC, attestation d'identification et RTI">
              <div className="grid gap-4 md:grid-cols-3">
                <MiniPanel title="Certificat de conformité européen">
                  Le COC est un document de conformité lié au véhicule. Il permet d'identifier ses caractéristiques techniques et son homologation.
                </MiniPanel>
                <MiniPanel title="Attestation d'identification">
                  Elle peut être utilisée dans certains cas lorsque le COC n'est pas disponible ou lorsque le dossier nécessite une identification spécifique du véhicule.
                </MiniPanel>
                <MiniPanel title="Réception à titre isolé">
                  La RTI peut être nécessaire lorsque le véhicule ne peut pas être identifié simplement avec un COC ou une attestation.
                </MiniPanel>
              </div>
              <SourceLink href="https://www.ecologie.gouv.fr/politiques-publiques/homologation-vehicules" label="Source Ministères Écologie et Territoire" />
            </ContentBlock>

            <ContentBlock title="Véhicules éligibles à une commande immédiate">
              <p>La commande immédiate d'un certificat de conformité est possible uniquement lorsque le véhicule répond à certains critères.</p>
              <Checklist items={quickFacts} />
              <p>Lorsque ces conditions sont réunies, le service peut afficher un tarif immédiat selon la marque, l'année, le pays d'origine et l'éligibilité du véhicule.</p>
              <p>La commande immédiate ne garantit pas automatiquement l'obtention du COC. Le dossier doit rester complet, conforme et cohérent avec les informations du véhicule.</p>
            </ContentBlock>

            <ContentBlock title="Cas non disponibles en commande immédiate">
              <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-base font-bold text-amber-950">
                Non disponible en commande immédiate
              </div>
              <Checklist
                items={[
                  "Véhicule provenant de Suisse.",
                  "Véhicule provenant du Royaume-Uni.",
                  "Véhicule hors Union européenne ou hors EEE.",
                  "Véhicule modifié ou transformé.",
                  "Véhicule antérieur à 1997.",
                  "Carte grise étrangère incomplète ou absente.",
                  "VIN manquant, illisible ou incohérent.",
                  "Véhicule susceptible de relever d'une attestation d'identification ou d'une RTI.",
                ]}
              />
            </ContentBlock>

            <ContentBlock title="Documents à préparer">
              <p>Les documents demandés varient selon la marque, le type de véhicule et les exigences du fournisseur. La carte grise étrangère complète est obligatoire pour toutes les demandes.</p>
              <div className="grid gap-3 md:grid-cols-2">
                {documents.map(([title, text]) => (
                  <MiniPanel key={title} title={title}>{text}</MiniPanel>
                ))}
              </div>
              <p>Des documents complémentaires peuvent être demandés selon la situation du véhicule. Un dossier incomplet ou incohérent peut retarder le traitement.</p>
            </ContentBlock>

            <ContentBlock title="Prix et délai">
              <p className="text-2xl font-black text-blue-950">À partir de {startingPrice} TTC</p>
              <p>Le tarif est affiché immédiatement lorsque le véhicule est éligible à une commande en ligne. Il dépend notamment de la marque, de l'année, du pays d'origine, du type de véhicule et de l'éligibilité du dossier.</p>
              <p className="font-semibold text-slate-950">Délai estimé affiché avant paiement selon la marque et la situation du véhicule.</p>
              <p>Le délai indiqué est estimatif. Il commence à courir à partir de la réception d'un dossier complet et conforme.</p>
              <p>Un document manquant, une carte grise incomplète, une erreur de VIN ou une incohérence dans les informations peut allonger le traitement.</p>
            </ContentBlock>

            <ContentBlock title="Ce que comprend l'accompagnement Bureau Immatriculation">
              <Checklist
                items={[
                  "Vérification des informations saisies.",
                  "Analyse de l'éligibilité à la commande immédiate.",
                  "Indication du tarif lorsque le véhicule est éligible.",
                  "Affichage d'un délai estimatif avant paiement.",
                  "Constitution du dossier à partir des documents transmis.",
                  "Suivi de la demande.",
                  "Information en cas de document manquant ou non conforme.",
                  "Orientation vers les démarches complémentaires si nécessaire.",
                ]}
              />
              <p>Bureau Immatriculation n'est pas un site officiel. Le service ne se substitue pas à l'ANTS, à l'administration, aux services fiscaux, aux DREAL ou aux constructeurs.</p>
            </ContentBlock>

            <ContentBlock title="Lien avec les autres démarches : WW, quitus fiscal, carte grise définitive">
              <div className="grid gap-4 md:grid-cols-3">
                <MiniPanel title="Immatriculation provisoire WW">
                  L'immatriculation provisoire WW peut permettre de circuler temporairement avec un véhicule importé, selon la situation du dossier et les justificatifs disponibles.
                </MiniPanel>
                <MiniPanel title="Quitus fiscal">
                  Le quitus fiscal indique que le véhicule est en situation régulière au regard de la TVA pour une immatriculation française.
                </MiniPanel>
                <MiniPanel title="Carte grise définitive">
                  Une fois les justificatifs réunis, le dossier de carte grise définitive peut être préparé.
                </MiniPanel>
              </div>
              <p>Selon le véhicule, le dossier peut comprendre la carte grise étrangère, le certificat de conformité ou un justificatif technique équivalent, le quitus fiscal, un contrôle technique valide si nécessaire, les justificatifs d'identité et de domicile, ainsi que les formulaires administratifs demandés.</p>
              <SourceLink href="https://www.service-public.fr/particuliers/vosdroits/F179" label="Source Service-Public" />
            </ContentBlock>

            <ContentBlock title="FAQ certificat de conformité véhicule">
              <div className="divide-y divide-slate-200">
                {faq.map(([question, answer]) => (
                  <details key={question} className="group py-4">
                    <summary className="cursor-pointer list-none text-lg font-bold text-slate-950">
                      {question}
                    </summary>
                    <p className="mt-3 leading-7 text-slate-700">{answer}</p>
                  </details>
                ))}
              </div>
            </ContentBlock>

            <section className="rounded-lg bg-blue-950 p-6 text-white shadow-sm sm:p-8">
              <h2 className="text-2xl font-black">Demandez votre certificat de conformité véhicule en ligne</h2>
              <p className="mt-4 max-w-3xl leading-7 text-blue-100">
                Vérifiez l'éligibilité de votre véhicule en quelques étapes. Obtenez un tarif immédiat lorsque la commande en ligne est disponible.
              </p>
              <p className="mt-3 text-xl font-black text-amber-200">Prix à partir de {startingPrice} TTC.</p>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <OrderNowButton serviceType={serviceType} className="bg-amber-300 text-slate-950 hover:bg-amber-200">
                  Commencer ma demande de COC
                  <ArrowRight className="ml-2 h-4 w-4" />
                </OrderNowButton>
                <Button asChild variant="outline" className="border-white/40 bg-white/10 text-white hover:bg-white/20 hover:text-white">
                  <Link href="/vehicules-importes">Voir les démarches pour véhicule importé</Link>
                </Button>
              </div>
            </section>
          </article>

          <aside className="space-y-5 lg:sticky lg:top-28 lg:self-start">
            <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-2 text-blue-800">
                <FileCheck2 className="h-5 w-5" />
                <h2 className="text-xl font-black">Documents à préparer</h2>
              </div>
              <div className="mt-5 space-y-4">
                {documents.map(([title, text]) => (
                  <div key={title} className="border-t border-slate-100 pt-4">
                    <p className="font-bold text-slate-950">{title}</p>
                    <p className="mt-1 text-sm leading-6 text-slate-600">{text}</p>
                  </div>
                ))}
              </div>
              <div className="mt-5 rounded-lg bg-blue-50 p-4 text-sm leading-6 text-blue-950">
                <Info className="mb-2 h-4 w-4" />
                Le délai commence uniquement après réception d'un dossier complet et conforme.
              </div>
            </div>

            <div className="rounded-lg border border-emerald-200 bg-white p-6 shadow-sm">
              <h2 className="text-xl font-black text-slate-950">Commande immédiate possible si :</h2>
              <Checklist items={quickFacts} />
            </div>

            <div className="rounded-lg border border-amber-200 bg-white p-6 shadow-sm">
              <h2 className="text-xl font-black text-slate-950">Non disponible en commande immédiate par défaut :</h2>
              <Checklist
                items={[
                  "Suisse",
                  "Royaume-Uni",
                  "Véhicule modifié",
                  "Véhicule hors UE / EEE",
                  "Dossier incomplet",
                ]}
              />
            </div>

            <div className="rounded-lg border border-blue-200 bg-white p-6 shadow-sm">
              <h2 className="text-xl font-black text-slate-950">Vous importez un véhicule en France ?</h2>
              <p className="mt-3 text-sm leading-6 text-slate-600">
                Bureau Immatriculation peut aussi vous accompagner pour l'immatriculation provisoire WW, le quitus fiscal et la carte grise définitive.
              </p>
              <OrderNowButton serviceType={serviceType} className="mt-5 w-full">
                Commencer ma demande de COC
              </OrderNowButton>
              <Button asChild variant="outline" className="mt-3 w-full">
                <Link href="/vehicules-importes">Voir les démarches pour véhicule importé</Link>
              </Button>
            </div>
          </aside>
        </div>
      </section>
      </main>
    </>
  )
}

function ContentBlock({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <h2 className="text-2xl font-black tracking-tight text-slate-950">{title}</h2>
      <div className="mt-5 space-y-4 leading-7 text-slate-700">{children}</div>
    </section>
  )
}

function Checklist({ items }: { items: string[] }) {
  return (
    <ul className="mt-4 grid gap-3">
      {items.map((item) => (
        <li key={item} className="flex gap-3 rounded-lg bg-slate-50 p-3">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  )
}

function MiniPanel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
      <h3 className="font-black text-slate-950">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-slate-600">{children}</p>
    </div>
  )
}

function SourceLink({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} target="_blank" rel="noreferrer" className="inline-flex text-sm font-semibold text-blue-700 hover:underline">
      {label}
    </Link>
  )
}
