"use client"
import useSWR from "swr"
import { useLanguage } from "@/components/language-provider"
import { Button } from "@/components/ui/button"
import Image from "next/image"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from "recharts"
import { useMemo } from "react"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

function toCSV(rows: any[]) {
  if (!rows?.length) return ""
  const headers = Object.keys(rows[0])
  const lines = rows.map((r) => headers.map((h) => JSON.stringify(r[h] ?? "")).join(","))
  return [headers.join(","), ...lines].join("\n")
}

export default function HistoryPage() {
  const { t } = useLanguage()
  const userId = "demo-user" // In real app, use auth
  const { data } = useSWR(`/api/disease-history?user_id=${encodeURIComponent(userId)}&days=30`, fetcher)

  const frequency = useMemo(() => {
    // Use the frequency_by_disease from backend response
    const freqData = data?.frequency_by_disease ?? {}
    return Object.entries(freqData).map(([name, value]) => ({ name, value }))
  }, [data])

  const confidenceTrend = useMemo(() => {
    return (data?.records ?? []).slice(0, 20).map((r: any) => ({
      name: new Date(r.timestamp * 1000).toLocaleDateString(),
      confidence: Math.round((r.confidence ?? 0) * 100),
    }))
  }, [data])

  const cropDistribution = useMemo(() => {
    const f: Record<string, number> = {}
    for (const r of data?.records ?? []) {
      const crop = r.crop_type || "Unknown"
      f[crop] = (f[crop] ?? 0) + 1
    }
    return Object.entries(f).map(([name, value]) => ({ name, value }))
  }, [data])

  const COLORS = ["#2D5016", "#4A7C59", "#F7931E", "#3B82F6", "#111827"]

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-8 p-6 rounded-lg border bg-card">
        <div className="flex items-center gap-4">
          <div className="relative w-16 h-16 rounded-full overflow-hidden">
            <Image
              src="/placeholder-user.jpg"
              alt="User Avatar"
              fill
              className="object-cover"
            />
          </div>
          <div>
            <h2 className="text-xl font-semibold">{userId}</h2>
            <p className="text-sm text-muted-foreground">Dashboard & Analysis History</p>
          </div>
        </div>
      </div>

      <h1 className="mb-4 text-2xl font-semibold">📊 {t("historyTitle")}</h1>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Button
          variant="secondary"
          onClick={() => {
            const csv = toCSV(data?.records ?? [])
            const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
            const url = URL.createObjectURL(blob)
            const a = document.createElement("a")
            a.href = url
            a.download = "disease-history.csv"
            a.click()
            URL.revokeObjectURL(url)
          }}
        >
          {t("exportCsv")}
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-lg border bg-card p-4">
          <h2 className="mb-2 font-medium">Disease Frequency</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={frequency}>
                <XAxis dataKey="name" hide />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="var(--color-primary)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-lg border bg-card p-4">
          <h2 className="mb-2 font-medium">Confidence Trend</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={confidenceTrend}>
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="confidence" stroke="var(--color-primary)" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-lg border bg-card p-4 md:col-span-2">
          <h2 className="mb-2 font-medium">Crop Distribution</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={cropDistribution} dataKey="value" nameKey="name" outerRadius={120}>
                  {cropDistribution.map((entry, index) => (
                    <Cell key={`c-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  )
}
