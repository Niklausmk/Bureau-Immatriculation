"use client"

import { useState } from "react"
import { ShieldCheck } from "lucide-react"
import { useRouter } from "next/navigation"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export default function AdminLoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const form = new FormData()
      form.append("email", email)
      form.append("password", password)
      const res = await fetch("/api/admin/login", { method: "POST", body: form })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data?.error || "Échec de connexion")
      }
      router.replace("/admin")
    } catch (err: any) {
      setError(err.message || "Une erreur est survenue")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,#dce8fb_0%,#eff4fb_45%,#f8fafc_100%)] p-4">
      <div className="mx-auto grid min-h-screen w-full max-w-6xl items-center gap-8 py-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(420px,0.9fr)]">
        <div className="hidden lg:block">
          <div className="max-w-xl space-y-6">
            <div className="inline-flex items-center gap-3 rounded-full border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-medium text-[#11438e]">
              <ShieldCheck className="h-4 w-4" />
              Administration sécurisée
            </div>
            <div className="space-y-4">
              <h1 className="text-5xl font-black leading-tight tracking-tight text-[#0f2f63]">
                Pilotez vos commandes depuis un espace clair et rapide.
              </h1>
              <p className="text-base leading-7 text-slate-600">
                Accédez au hub d'administration pour suivre les paiements, vérifier les documents et traiter chaque
                dossier avec une vue complète.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <InfoTile title="Vue opérations" description="Commandes, statuts, paiement et documents au même endroit." />
              <InfoTile title="Suivi interne" description="Historique des actions et notes internes pour chaque dossier." />
            </div>
          </div>
        </div>

        <Card className="border-slate-200 bg-white/95 shadow-[0_28px_70px_rgba(17,67,142,0.14)]">
          <CardHeader className="space-y-3 border-b border-slate-100">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#11438e] text-white shadow-sm">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div className="space-y-1">
              <CardTitle className="text-2xl font-black tracking-tight text-[#0f2f63]">Connexion administrateur</CardTitle>
              <CardDescription>Connectez-vous pour accéder au hub de gestion des commandes.</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            <form onSubmit={onSubmit} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Mot de passe</Label>
                <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
              </div>
              {error ? <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p> : null}
              <Button type="submit" className="h-11 w-full bg-[#11438e] text-white hover:bg-[#0d3571]" disabled={loading}>
                {loading ? "Connexion..." : "Se connecter"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function InfoTile({ title, description }: { title: string; description: string }) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white/75 p-5 shadow-sm">
      <p className="text-sm font-bold uppercase tracking-[0.14em] text-[#11438e]">{title}</p>
      <p className="mt-3 text-sm leading-6 text-slate-600">{description}</p>
    </div>
  )
}
