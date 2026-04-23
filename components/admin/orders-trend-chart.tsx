"use client"

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"

import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { formatRelativeDayLabel } from "@/lib/admin"

const chartConfig = {
  orders: {
    label: "Commandes",
    color: "#11438e",
  },
} as const

export function OrdersTrendChart({
  data,
}: {
  data: Array<{
    day: string
    orders: number
  }>
}) {
  return (
    <ChartContainer
      config={chartConfig}
      className="h-[260px] w-full rounded-2xl border border-slate-200 bg-white/70 p-3"
    >
      <BarChart data={data} margin={{ left: 0, right: 8, top: 8, bottom: 0 }}>
        <CartesianGrid vertical={false} strokeDasharray="3 3" />
        <XAxis
          dataKey="day"
          tickLine={false}
          axisLine={false}
          minTickGap={18}
          tickFormatter={(value) => formatRelativeDayLabel(String(value))}
        />
        <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={32} />
        <ChartTooltip
          cursor={false}
          content={
            <ChartTooltipContent
              labelFormatter={(value) => formatRelativeDayLabel(String(value))}
              formatter={(value) => ["Commandes", value]}
            />
          }
        />
        <Bar dataKey="orders" fill="var(--color-orders)" radius={[8, 8, 0, 0]} />
      </BarChart>
    </ChartContainer>
  )
}
