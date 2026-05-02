import type { Metadata } from "next"
import { AnimatedSection } from "@/components/animated-section"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Mail, MapPin, Phone, ShieldCheck } from "lucide-react"
import { formatCompanyAddress } from "@/lib/config/company"

export const metadata: Metadata = {
  title: "RGPD - Protection des données personnelles",
  description:
    "Informations RGPD sur la collecte, l'utilisation, la conservation et l'exercice de vos droits concernant les données personnelles traitées par Bureau Immatriculation.",
  alternates: { canonical: "/rgpd" },
  openGraph: {
    title: "RGPD - Protection des données personnelles | Bureau Immatriculation",
    description:
      "Notice de protection des données personnelles conforme aux exigences de transparence du RGPD et de la réglementation française.",
    url: "https://bureau-immatriculation.fr/rgpd",
    type: "article",
    images: [
      {
        url: "/CPI WW-carte grise.png",
        width: 1200,
        height: 630,
        alt: "Bureau Immatriculation",
      },
    ],
  },
}

const dataCategories = [
  "Données d'identité et de contact : nom, prénom, email, téléphone.",
  "Données postales utiles au traitement de votre dossier : adresse, code postal, ville.",
  "Informations liées à votre demande : type de démarche, commentaires, suivi administratif.",
  "Pièces justificatives transmises pour l'immatriculation : pièce d'identité, permis, justificatif de domicile, assurance, contrôle technique, acte de vente et documents similaires selon le dossier.",
  "Données techniques minimales nécessaires au fonctionnement, à la sécurité du site et à la traçabilité des échanges.",
]

const purposes = [
  {
    title: "Traiter votre demande et constituer votre dossier",
    legalBasis: "Exécution de mesures précontractuelles ou du contrat.",
  },
  {
    title: "Respecter les obligations applicables aux démarches d'immatriculation",
    legalBasis: "Obligation légale et réglementaire.",
  },
  {
    title: "Assurer le suivi client, les échanges opérationnels et l'envoi des confirmations",
    legalBasis: "Exécution du contrat et intérêt légitime de bonne gestion du service.",
  },
  {
    title: "Prévenir les abus, sécuriser les transmissions et conserver la preuve des échanges",
    legalBasis: "Intérêt légitime et, selon les cas, obligation légale.",
  },
]

const rights = [
  "Droit d'accès à vos données personnelles.",
  "Droit de rectification si une information est inexacte ou incomplète.",
  "Droit à l'effacement, dans les limites prévues par la réglementation.",
  "Droit à la limitation du traitement dans certains cas.",
  "Droit d'opposition lorsque le traitement repose sur l'intérêt légitime.",
  "Droit à la portabilité lorsque ce droit est applicable.",
  "Droit de définir des directives sur le sort de vos données après votre décès, conformément au droit français.",
]

export default function Page() {
  return (
    <main className="container mx-auto max-w-5xl px-4 py-12">
      <AnimatedSection>
        <div className="rounded-3xl border bg-gradient-to-br from-slate-50 via-white to-blue-50 p-8 shadow-sm">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-medium text-blue-800">
            <ShieldCheck className="h-4 w-4" />
            Données personnelles et transparence
          </div>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">RGPD - Protection des données personnelles</h1>
          <p className="mt-4 max-w-3xl text-muted-foreground">
            Cette page vous informe sur la manière dont Bureau Immatriculation collecte, utilise, conserve et protège
            vos données personnelles dans le cadre de ses services de carte grise, d'immatriculation temporaire et de
            gestion des demandes transmises via le site.
          </p>
          <p className="mt-3 max-w-3xl text-muted-foreground">
            Cette information est fournie au titre du Règlement (UE) 2016/679 (RGPD) et de la loi Informatique et
            Libertés modifiée.
          </p>
        </div>
      </AnimatedSection>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <AnimatedSection>
          <Card className="h-full shadow-sm">
            <CardHeader>
              <CardTitle>Responsable du traitement</CardTitle>
              <CardDescription>Point de contact pour toute question relative à vos données personnelles</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-muted-foreground">
              <p>
                Les traitements de données personnelles réalisés via ce site sont effectués sous la responsabilité de
                <span className="font-medium text-foreground"> Bureau Immatriculation</span>.
              </p>
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-5 w-5 text-blue-600" />
                  <div>
                    <div className="font-medium text-foreground">Email</div>
                    <a className="hover:underline" href="mailto:contact@bureau-immatriculation.fr">
                      contact@bureau-immatriculation.fr
                    </a>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-5 w-5 text-blue-600" />
                  <div>
                    <div className="font-medium text-foreground">Téléphone</div>
                    <a className="hover:underline" href="tel:+33756898950">
                      +33 07 56 89 89 50
                    </a>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 text-blue-600" />
                  <div>
                    <div className="font-medium text-foreground">Adresse</div>
                    <div>{formatCompanyAddress()}</div>
                  </div>
                </div>
              </div>
              <p>
                En l'absence de délégué à la protection des données identifié sur le site, cette adresse de contact
                fait office de point d'entrée pour l'exercice de vos droits.
              </p>
            </CardContent>
          </Card>
        </AnimatedSection>

        <AnimatedSection>
          <Card className="h-full shadow-sm">
            <CardHeader>
              <CardTitle>Principes appliqués</CardTitle>
              <CardDescription>Les données sont traitées uniquement pour des finalités déterminées</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-muted-foreground">
              <p>Nous limitons la collecte aux informations utiles à l'instruction de votre demande et au suivi du dossier.</p>
              <p>Les données ne sont pas cédées ni vendues à des tiers à des fins commerciales.</p>
              <p>
                Aucune décision produisant des effets juridiques n'est prise de manière exclusivement automatisée sur
                la base des informations collectées via ce site.
              </p>
            </CardContent>
          </Card>
        </AnimatedSection>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <AnimatedSection>
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle>Données collectées</CardTitle>
              <CardDescription>Selon la nature de votre demande et des pièces transmises</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3 text-muted-foreground">
                {dataCategories.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </AnimatedSection>

        <AnimatedSection>
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle>Destinataires des données</CardTitle>
              <CardDescription>Accès limité aux personnes et prestataires habilités</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-muted-foreground">
              <p>Les données sont accessibles aux seules personnes habilitées chargées du traitement de votre dossier.</p>
              <p>
                Elles peuvent également être transmises, dans la stricte mesure nécessaire, à des prestataires
                techniques intervenant pour l'hébergement, la base de données, l'envoi des emails et la maintenance du
                site.
              </p>
              <p>
                Elles peuvent enfin être communiquées aux administrations ou autorités compétentes lorsque la loi ou la
                réglementation l'impose.
              </p>
            </CardContent>
          </Card>
        </AnimatedSection>
      </div>

      <AnimatedSection className="mt-8">
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle>Finalités et bases légales</CardTitle>
            <CardDescription>Chaque traitement repose sur une base juridique identifiée</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            {purposes.map((purpose) => (
              <div key={purpose.title} className="rounded-2xl border bg-slate-50 p-5">
                <h2 className="font-semibold">{purpose.title}</h2>
                <p className="mt-2 text-sm text-muted-foreground">{purpose.legalBasis}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </AnimatedSection>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <AnimatedSection>
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle>Durées de conservation</CardTitle>
              <CardDescription>Conservation limitée à ce qui est nécessaire</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-muted-foreground">
              <p>
                Les données de demande, de commande et les pièces justificatives sont conservées pendant le temps
                nécessaire à l'instruction du dossier, au suivi de la relation client et à la gestion des obligations
                administratives associées.
              </p>
              <p>
                Elles peuvent ensuite être archivées pendant la durée nécessaire à la preuve des opérations, à la
                défense des droits de l'entreprise et au respect des obligations légales, comptables ou de prescription
                applicables.
              </p>
              <p>
                Les données techniques de sécurité et de fonctionnement sont conservées pour une durée limitée,
                proportionnée à leur finalité.
              </p>
            </CardContent>
          </Card>
        </AnimatedSection>

        <AnimatedSection>
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle>Sécurité et transferts</CardTitle>
              <CardDescription>Protection des données et encadrement des accès</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-muted-foreground">
              <p>
                Des mesures techniques et organisationnelles raisonnables sont mises en œuvre pour protéger la
                confidentialité, l'intégrité et la disponibilité des données.
              </p>
              <p>
                Lorsque des prestataires techniques interviennent, ils n'agissent que sur instruction et dans le cadre
                d'obligations contractuelles de confidentialité et de sécurité.
              </p>
              <p>
                Si certains traitements impliquent un accès depuis l'extérieur de l'Espace économique européen, ils
                doivent être encadrés par les garanties prévues par le RGPD, notamment des clauses contractuelles
                appropriées lorsque cela est requis.
              </p>
            </CardContent>
          </Card>
        </AnimatedSection>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <AnimatedSection>
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle>Vos droits</CardTitle>
              <CardDescription>Vous gardez la maîtrise de vos données personnelles</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3 text-muted-foreground">
                {rights.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </AnimatedSection>

        <AnimatedSection>
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle>Exercer vos droits</CardTitle>
              <CardDescription>Réponse apportée dans les délais prévus par la réglementation</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-muted-foreground">
              <p>
                Pour toute demande relative à vos données personnelles, vous pouvez écrire à{" "}
                <a className="font-medium text-foreground underline" href="mailto:contact@bureau-immatriculation.fr">
                  contact@bureau-immatriculation.fr
                </a>{" "}
                ou par courrier à l'adresse de Reims mentionnée ci-dessus.
              </p>
              <p>
                Afin de protéger votre confidentialité, un justificatif d'identité peut être demandé en cas de doute
                raisonnable sur l'identité du demandeur.
              </p>
              <p>
                Si vous estimez, après nous avoir contactés, que vos droits ne sont pas respectés, vous pouvez
                introduire une réclamation auprès de la CNIL sur{" "}
                <a className="font-medium text-foreground underline" href="https://www.cnil.fr/" rel="noreferrer" target="_blank">
                  www.cnil.fr
                </a>
                .
              </p>
            </CardContent>
          </Card>
        </AnimatedSection>
      </div>
    </main>
  )
}
