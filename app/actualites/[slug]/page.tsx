import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, ExternalLink, ShieldCheck } from "lucide-react"

import BreadcrumbSchema from "../../../components/breadcrumb-schema"
import { Button } from "@/components/ui/button"
import { Footer } from "@/components/footer"
import { companyConfig, siteUrl } from "@/lib/config/company"
import { getNewsArticle, publishedNewsArticles } from "@/lib/news-articles"

type ArticlePageProps = {
  params: {
    slug: string
  }
}

export function generateStaticParams() {
  return publishedNewsArticles.map((article) => ({
    slug: article.slug,
  }))
}

export function generateMetadata({ params }: ArticlePageProps): Metadata {
  const article = getNewsArticle(params.slug)

  if (!article) {
    return {}
  }

  const url = `${siteUrl}/actualites/${article.slug}`

  return {
    title: article.metaTitle,
    description: article.metaDescription,
    openGraph: {
      title: article.metaTitle,
      description: article.metaDescription,
      url,
      siteName: companyConfig.name,
      locale: "fr_FR",
      type: "article",
      publishedTime: article.datePublished,
      modifiedTime: article.dateModified,
      images: [
        {
          url: "/european-car-registration-office-professional.jpg",
          width: 1200,
          height: 630,
          alt: article.title,
        },
      ],
    },
    alternates: {
      canonical: url,
    },
  }
}

export default function NewsArticlePage({ params }: ArticlePageProps) {
  const article = getNewsArticle(params.slug)

  if (!article) {
    notFound()
  }

  const articleUrl = `${siteUrl}/actualites/${article.slug}`
  const relatedArticles = [
    ...publishedNewsArticles.filter((other) => other.slug !== article.slug && other.category === article.category),
    ...publishedNewsArticles.filter((other) => other.slug !== article.slug && other.category !== article.category),
  ].slice(0, 3)
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.h1,
    description: article.metaDescription,
    author: {
      "@type": "Organization",
      name: companyConfig.name,
    },
    publisher: {
      "@type": "Organization",
      name: companyConfig.name,
    },
    datePublished: article.datePublished,
    dateModified: article.dateModified,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": articleUrl,
    },
  }

  return (
    <>
      <BreadcrumbSchema
        items={[
          { name: "Accueil", url: siteUrl },
          { name: "Actualités", url: `${siteUrl}/actualites` },
          { name: article.title, url: articleUrl },
        ]}
      />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />

      <main className="bg-slate-50 text-slate-950">
        <section className="bg-white px-4 py-8 shadow-sm sm:px-6 lg:px-8">
          <div className="mx-auto max-w-5xl">
            <Button asChild variant="ghost" className="mb-6">
              <Link href="/actualites">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Retour aux actualités
              </Link>
            </Button>
            <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-800">
              <BookOpen className="h-4 w-4" />
              {article.category}
            </div>
            <h1 className="mt-6 text-4xl font-black tracking-tight text-slate-950 lg:text-5xl">
              {article.h1}
            </h1>
            <p className="mt-4 text-sm font-semibold uppercase tracking-[0.12em] text-slate-500">
              {article.dateLabel}
            </p>
            <div className="mt-6 space-y-4 text-lg leading-8 text-slate-700">
              {article.intro.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </div>
        </section>

        <section className="px-4 py-10 sm:px-6 lg:px-8">
          <div className="mx-auto grid max-w-5xl gap-8 lg:grid-cols-[minmax(0,1fr)_18rem]">
            <article className="space-y-8">
              <div className="rounded-lg border border-blue-100 bg-blue-50 p-6">
                <h2 className="text-xl font-black text-blue-950">À retenir</h2>
                <div className="mt-4 space-y-3">
                  {article.takeaways.map((takeaway) => (
                    <div key={takeaway} className="flex items-start gap-3 text-sm font-semibold leading-6 text-blue-950">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      <span>{takeaway}</span>
                    </div>
                  ))}
                </div>
              </div>

              {article.sections.map((section) => (
                <section key={section.title} className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
                  <h2 className="text-2xl font-black text-slate-950">{section.title}</h2>
                  {section.paragraphs ? (
                    <div className="mt-4 space-y-4 text-base leading-8 text-slate-700">
                      {section.paragraphs.map((paragraph) => (
                        <p key={paragraph}>{paragraph}</p>
                      ))}
                    </div>
                  ) : null}
                  {section.bullets ? (
                    <ul className="mt-4 space-y-3 text-base leading-7 text-slate-700">
                      {section.bullets.map((bullet) => (
                        <li key={bullet} className="flex items-start gap-3">
                          <span className="mt-3 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-700" />
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </section>
              ))}

              <section className="rounded-lg border border-amber-200 bg-amber-50 p-6">
                <div className="flex items-start gap-3">
                  <ShieldCheck className="mt-1 h-5 w-5 shrink-0 text-amber-800" />
                  <div>
                    <h2 className="text-xl font-black text-amber-950">Service privé indépendant</h2>
                    <p className="mt-3 text-sm leading-7 text-amber-950">
                      Bureau Immatriculation propose un accompagnement administratif payant. Le site n'est pas un site officiel et ne se substitue pas à l'ANTS, à France Titres ou à l'administration. Les démarches peuvent aussi être réalisées directement via les services officiels lorsque ceux-ci sont disponibles.
                    </p>
                  </div>
                </div>
              </section>
            </article>

            <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
              <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
                <h2 className="text-lg font-black text-slate-950">Démarches liées</h2>
                <div className="mt-4 space-y-2">
                  {article.internalLinks.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      className="flex items-center justify-between rounded-md border border-slate-200 bg-slate-50 px-3 py-3 text-sm font-bold text-slate-950 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-900"
                    >
                      <span>{link.label}</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  ))}
                </div>
              </div>

              <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
                <h2 className="text-lg font-black text-slate-950">Sources officielles</h2>
                <div className="mt-4 space-y-3">
                  {article.sourceLinks.map((link) => (
                    <a
                      key={link.href}
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-start gap-2 text-sm font-semibold leading-6 text-blue-800 hover:text-blue-950"
                    >
                      <ExternalLink className="mt-1 h-4 w-4 shrink-0" />
                      <span>{link.label}</span>
                    </a>
                  ))}
                </div>
              </div>
            </aside>
          </div>
        </section>

        <section className="px-4 pb-14 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-5xl">
            <h2 className="text-2xl font-black text-slate-950">À lire aussi</h2>
            <div className="mt-5 grid gap-4 md:grid-cols-3">
              {relatedArticles.map((related) => (
                <Link
                  key={related.slug}
                  href={`/actualites/${related.slug}`}
                  className="flex h-full flex-col justify-between rounded-lg border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-200 hover:bg-blue-50"
                >
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.12em] text-blue-800">{related.category}</p>
                    <p className="mt-2 text-base font-bold leading-6 text-slate-950">{related.title}</p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-blue-800">
                    Lire l'article
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
