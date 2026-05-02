import type { Metadata } from "next"
import Link from "next/link"
import { Calculator, ExternalLink, Info, ShieldCheck } from "lucide-react"

import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { carteGriseDepartments } from "@/lib/carte-grise-reference"
import { getCarteGriseRegionTax } from "@/lib/carte-grise-simulation"
import { companyConfig } from "@/lib/config/company"

export const revalidate = 86400

export const metadata: Metadata = {
  title: "Prix carte grise par département | Bureau Immatriculation",
  description:
    "Consultez le prix du cheval fiscal par département pour estimer le coût régional de votre carte grise. Tableau clair et guide de calcul.",
  openGraph: {
    title: "Prix carte grise par département | Bureau Immatriculation",
    description:
      "Guide des prix de carte grise par département : tarif du cheval fiscal, région concernée et explication du calcul.",
    url: "https://bureau-immatriculation.fr/guide",
    images: [
      {
        url: "/european-car-registration-office-professional.jpg",
        width: 1200,
        height: 630,
        alt: "Guide des prix de carte grise par département",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Prix carte grise par département | Bureau Immatriculation",
    description: "Tableau des prix du cheval fiscal par département pour comprendre le coût d'une carte grise.",
  },
  alternates: {
    canonical: "https://bureau-immatriculation.fr/guide",
  },
}

const departmentNames: Record<string, string> = {
  "01": "Ain",
  "02": "Aisne",
  "03": "Allier",
  "04": "Alpes-de-Haute-Provence",
  "05": "Hautes-Alpes",
  "06": "Alpes-Maritimes",
  "07": "Ardèche",
  "08": "Ardennes",
  "09": "Ariège",
  "10": "Aube",
  "11": "Aude",
  "12": "Aveyron",
  "13": "Bouches-du-Rhône",
  "14": "Calvados",
  "15": "Cantal",
  "16": "Charente",
  "17": "Charente-Maritime",
  "18": "Cher",
  "19": "Corrèze",
  "2A": "Corse-du-Sud",
  "2B": "Haute-Corse",
  "21": "Côte-d'Or",
  "22": "Côtes-d'Armor",
  "23": "Creuse",
  "24": "Dordogne",
  "25": "Doubs",
  "26": "Drôme",
  "27": "Eure",
  "28": "Eure-et-Loir",
  "29": "Finistère",
  "30": "Gard",
  "31": "Haute-Garonne",
  "32": "Gers",
  "33": "Gironde",
  "34": "Hérault",
  "35": "Ille-et-Vilaine",
  "36": "Indre",
  "37": "Indre-et-Loire",
  "38": "Isère",
  "39": "Jura",
  "40": "Landes",
  "41": "Loir-et-Cher",
  "42": "Loire",
  "43": "Haute-Loire",
  "44": "Loire-Atlantique",
  "45": "Loiret",
  "46": "Lot",
  "47": "Lot-et-Garonne",
  "48": "Lozère",
  "49": "Maine-et-Loire",
  "50": "Manche",
  "51": "Marne",
  "52": "Haute-Marne",
  "53": "Mayenne",
  "54": "Meurthe-et-Moselle",
  "55": "Meuse",
  "56": "Morbihan",
  "57": "Moselle",
  "58": "Nièvre",
  "59": "Nord",
  "60": "Oise",
  "61": "Orne",
  "62": "Pas-de-Calais",
  "63": "Puy-de-Dôme",
  "64": "Pyrénées-Atlantiques",
  "65": "Hautes-Pyrénées",
  "66": "Pyrénées-Orientales",
  "67": "Bas-Rhin",
  "68": "Haut-Rhin",
  "69": "Rhône",
  "70": "Haute-Saône",
  "71": "Saône-et-Loire",
  "72": "Sarthe",
  "73": "Savoie",
  "74": "Haute-Savoie",
  "75": "Paris",
  "76": "Seine-Maritime",
  "77": "Seine-et-Marne",
  "78": "Yvelines",
  "79": "Deux-Sèvres",
  "80": "Somme",
  "81": "Tarn",
  "82": "Tarn-et-Garonne",
  "83": "Var",
  "84": "Vaucluse",
  "85": "Vendée",
  "86": "Vienne",
  "87": "Haute-Vienne",
  "88": "Vosges",
  "89": "Yonne",
  "90": "Territoire de Belfort",
  "91": "Essonne",
  "92": "Hauts-de-Seine",
  "93": "Seine-Saint-Denis",
  "94": "Val-de-Marne",
  "95": "Val-d'Oise",
  "971": "Guadeloupe",
  "972": "Martinique",
  "973": "Guyane",
  "974": "La Réunion",
  "976": "Mayotte",
}

const euroFormatter = new Intl.NumberFormat("fr-FR", {
  style: "currency",
  currency: "EUR",
})

function getDepartmentRows() {
  const asOfDate = new Date()

  return carteGriseDepartments.map((department) => {
    const regionTax = getCarteGriseRegionTax(department.regionCode, asOfDate)

    return {
      code: department.code,
      departmentName: departmentNames[department.code] ?? department.label.replace(`${department.code} - `, ""),
      regionName: regionTax?.regionName ?? department.regionName,
      horsePowerTax: regionTax?.horsePowerTax ?? 0,
      zeroEmissionExemptionRate: regionTax?.zeroEmissionExemptionRate ?? 0,
    }
  })
}

const faqItems = [
  {
    question: "Comment utiliser le prix du cheval fiscal ?",
    answer:
      "Le prix du cheval fiscal est multiplié par la puissance fiscale du véhicule, indiquée en rubrique P.6 de la carte grise. Le résultat sert à calculer la taxe régionale.",
  },
  {
    question: "Le prix est-il identique dans tous les départements ?",
    answer:
      "Non. Le tarif est fixé par région. Plusieurs départements peuvent donc partager le même prix lorsqu'ils appartiennent à la même région.",
  },
  {
    question: "Le tableau affiche-t-il le prix final de ma carte grise ?",
    answer:
      "Non. Le tableau affiche le prix du cheval fiscal. Le montant final dépend aussi du véhicule, de la démarche, des taxes officielles applicables et des frais de prestation éventuels.",
  },
]

export default function GuidePage() {
  const rows = getDepartmentRows()

  return (
    <div className="min-h-screen bg-slate-50">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faqItems.map((item) => ({
              "@type": "Question",
              name: item.question,
              acceptedAnswer: {
                "@type": "Answer",
                text: item.answer,
              },
            })),
          }),
        }}
      />

      <section className="bg-slate-950 text-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:px-8 lg:py-20">
          <div className="space-y-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm font-bold">
              <Calculator className="h-4 w-4 text-amber-300" />
              Guide prix carte grise
            </div>
            <div className="space-y-5">
              <h1 className="max-w-4xl text-4xl font-black tracking-tight sm:text-5xl lg:text-6xl">
                Prix carte grise par département
              </h1>
              <p className="max-w-3xl text-lg leading-8 text-slate-200">
                Retrouvez le prix du cheval fiscal utilisé pour calculer la taxe régionale de votre certificat d'immatriculation. Le montant varie selon la région de votre domicile.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" className="bg-amber-300 font-bold text-slate-950 hover:bg-amber-200">
                <Link href="/#simulateur">Simuler le prix</Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="border-white/40 bg-transparent text-white hover:bg-white hover:text-slate-950">
                <Link href="/services">Voir les démarches</Link>
              </Button>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/10 p-6 backdrop-blur">
            <div className="flex items-start gap-3">
              <Info className="mt-1 h-5 w-5 shrink-0 text-amber-300" />
              <div className="space-y-3 text-sm leading-7 text-slate-100">
                <p>
                  La taxe régionale se calcule principalement avec la formule : prix du cheval fiscal x puissance fiscale du véhicule.
                </p>
                <p>
                  Nos frais de prestation sont séparés des taxes et redevances officielles. Le montant affiché avant validation dépend de votre démarche et de votre dossier.
                </p>
                <a
                  href="https://www.service-public.gouv.fr/simulateur/calcul/PrixCV"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 font-bold text-amber-200 underline-offset-4 hover:underline"
                >
                  Source Service-Public.fr
                  <ExternalLink className="h-4 w-4" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-7xl space-y-10 px-4 py-12 sm:px-6 lg:px-8">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.18em] text-blue-700">Tableau par département</p>
              <h2 className="mt-2 text-3xl font-black text-slate-950">Prix du cheval fiscal</h2>
              <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">
                Le prix est régional : deux départements d'une même région peuvent afficher le même tarif. Les véhicules propres peuvent bénéficier d'exonérations selon les règles régionales.
              </p>
            </div>
            <div className="rounded-xl bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-900">
              {rows.length} départements affichés
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200">
            <div className="max-h-[760px] overflow-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead className="sticky top-0 z-10 bg-slate-100 text-xs uppercase tracking-[0.12em] text-slate-600">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-bold">Département</th>
                    <th scope="col" className="px-4 py-3 font-bold">Région</th>
                    <th scope="col" className="px-4 py-3 text-right font-bold">Cheval fiscal</th>
                    <th scope="col" className="px-4 py-3 text-right font-bold">Exonération zéro émission</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {rows.map((row) => (
                    <tr key={row.code} className="hover:bg-blue-50/60">
                      <td className="whitespace-nowrap px-4 py-3 font-bold text-slate-950">
                        {row.code} - {row.departmentName}
                      </td>
                      <td className="px-4 py-3 text-slate-700">{row.regionName}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-right text-lg font-black text-blue-800">
                        {euroFormatter.format(row.horsePowerTax)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right text-slate-700">
                        {new Intl.NumberFormat("fr-FR", { style: "percent", maximumFractionDigits: 0 }).format(row.zeroEmissionExemptionRate)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section className="grid gap-5 lg:grid-cols-3">
          {faqItems.map((item) => (
            <article key={item.question} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <ShieldCheck className="mb-4 h-6 w-6 text-blue-700" />
              <h3 className="text-lg font-black text-slate-950">{item.question}</h3>
              <p className="mt-3 text-sm leading-7 text-slate-600">{item.answer}</p>
            </article>
          ))}
        </section>

        <section className="rounded-2xl bg-blue-900 p-7 text-white sm:p-10">
          <div className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-center">
            <div>
              <h2 className="text-3xl font-black">Besoin d'une estimation complète ?</h2>
              <p className="mt-3 max-w-3xl text-blue-100">
                Le prix du cheval fiscal n'est qu'une partie du calcul. Le simulateur prend aussi en compte votre démarche, le type de véhicule et les frais de prestation {companyConfig.name}.
              </p>
            </div>
            <Button asChild size="lg" className="bg-amber-300 font-bold text-slate-950 hover:bg-amber-200">
              <Link href="/#simulateur">Simuler le prix</Link>
            </Button>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
