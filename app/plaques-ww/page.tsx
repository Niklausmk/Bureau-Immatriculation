import type { Metadata } from "next"
import { AnimatedSection } from "@/components/animated-section"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Phone, Mail, MapPin, MessageCircle } from "lucide-react"
import { companyConfig, formatCompanyAddress, siteUrl } from "@/lib/config/company"

export const metadata: Metadata = {
  title: "Plaques WW provisoires",
  description:
    "Informations sur les plaques WW provisoires liées à un CPI WW : usage, points de vigilance et accompagnement privé Bureau Immatriculation.",
  alternates: { canonical: `${siteUrl}/plaques-ww` },
  openGraph: {
    title: "Plaques WW | Bureau Immatriculation",
    description:
      "Comprendre le lien entre CPI WW, plaques WW provisoires et dossier d'immatriculation d'un véhicule importé.",
    url: `${siteUrl}/plaques-ww`,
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

export default function Page() {
  return (
    <main className="container mx-auto max-w-5xl py-12 px-4">
      <h1 className="text-3xl font-bold mb-6">Plaques WW provisoires</h1>
      <p className="text-muted-foreground mb-8">
        Les plaques WW sont liées à une immatriculation provisoire WW. Bureau Immatriculation peut vous accompagner
        dans la préparation du dossier CPI WW et vous orienter sur les informations à vérifier avant de circuler.
      </p>
      <AnimatedSection>
        <h2 className="text-2xl font-semibold mb-2">Points à vérifier avant de demander des plaques WW</h2>
        <p className="text-muted-foreground mb-6">
          Les plaques doivent correspondre aux informations du certificat provisoire et à la situation réelle du véhicule.
        </p>
        <div className="grid gap-6 sm:grid-cols-2">
          <div className="rounded-lg border p-4">
            <h3 className="font-semibold">CPI WW d'abord</h3>
            <p className="text-muted-foreground">
              La plaque WW doit être cohérente avec le certificat provisoire d'immatriculation obtenu pour le véhicule.
            </p>
          </div>
          <div className="rounded-lg border p-4">
            <h3 className="font-semibold">Dossier import complet</h3>
            <p className="text-muted-foreground">
              Carte grise étrangère, justificatifs d'identité, domicile, achat et assurance peuvent être nécessaires selon le cas.
            </p>
          </div>
        </div>
      </AnimatedSection>

      <AnimatedSection className="mt-12">
        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-lg border bg-slate-50 p-5">
            <h2 className="text-xl font-semibold">Service privé indépendant</h2>
            <p className="mt-3 text-muted-foreground">
              Bureau Immatriculation n'est pas un site officiel. Vous pouvez aussi réaliser vos démarches auprès des
              services officiels lorsque le téléservice est disponible.
            </p>
          </div>
          <div className="rounded-lg border bg-slate-50 p-5">
            <h2 className="text-xl font-semibold">Frais et taxes</h2>
            <p className="mt-3 text-muted-foreground">
              Les frais de prestation du service privé sont distincts des taxes ou redevances officielles éventuellement
              dues selon la démarche et le véhicule.
            </p>
          </div>
          <div className="rounded-lg border bg-slate-50 p-5">
            <h2 className="text-xl font-semibold">Accompagnement</h2>
            <p className="mt-3 text-muted-foreground">
              Un conseiller peut vérifier la démarche adaptée, les documents à préparer et les étapes à suivre pour un
              véhicule importé ou en attente d'immatriculation définitive.
            </p>
          </div>
        </div>
      </AnimatedSection>

      <AnimatedSection className="mt-12">
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle>Nous contacter</CardTitle>
            <CardDescription>Coordonnées alignées avec le site</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-full bg-blue-600 text-white flex items-center justify-center">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-semibold">Téléphone</div>
                  <a className="text-muted-foreground hover:underline" href={companyConfig.phoneHref}>{companyConfig.phoneDisplay}</a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-full bg-green-600 text-white flex items-center justify-center">
                  <MessageCircle className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-semibold">WhatsApp</div>
                  <a href={companyConfig.whatsappUrl} target="_blank" rel="noopener noreferrer" className="text-green-700 hover:underline">{companyConfig.phoneDisplay}</a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-full bg-indigo-600 text-white flex items-center justify-center">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-semibold">Email</div>
                  <div className="text-muted-foreground">contact@bureau-immatriculation.fr</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-full bg-purple-600 text-white flex items-center justify-center">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-semibold">Adresse</div>
                  <div className="text-muted-foreground">{formatCompanyAddress()}</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </AnimatedSection>
    </main>
  )
}
