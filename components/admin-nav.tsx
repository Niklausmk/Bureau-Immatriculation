"use client"

import Link from "next/link"
import { LayoutDashboard, LogOut } from "lucide-react"
import { useRouter } from "next/navigation"

import { Button } from "@/components/ui/button"

export function AdminNav({ adminEmail }: { adminEmail?: string }) {
  const router = useRouter()

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" })
    router.replace("/admin/login")
  }

  return (
    <div className="sticky top-0 z-30 w-full border-b border-slate-200/80 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <Link href="/admin" className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#11438e] text-white shadow-sm">
            <LayoutDashboard className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Bureau Immatriculation</p>
            <p className="text-sm font-semibold text-slate-900">Hub des opérations admin</p>
          </div>
        </Link>

        <div className="flex items-center gap-3">
          {adminEmail ? (
            <div className="hidden rounded-full border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-600 sm:block">
              {adminEmail}
            </div>
          ) : null}
          <Button variant="outline" onClick={logout} className="border-slate-200 bg-white text-slate-700 hover:bg-slate-50">
            <LogOut className="h-4 w-4" />
            Se déconnecter
          </Button>
        </div>
      </div>
    </div>
  )
}
