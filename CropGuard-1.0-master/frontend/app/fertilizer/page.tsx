"use client"
import { useMemo, useState } from "react"
import useSWR from "swr"
import { useLanguage } from "@/components/language-provider"
import { Button } from "@/components/ui/button"
import { Leaf, Mountain, TreePine, FlaskConical } from "lucide-react"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

const popularCrops = ["Rice", "Wheat", "Tomato", "Corn", "Potato", "Apple"]

export default function FertilizerPage() {
  const { t, language } = useLanguage()
  const [crop, setCrop] = useState("Tomato")
  const [tab, setTab] = useState<"Organic" | "Chemical" | "Soil">("Organic")
  const [areaHa, setAreaHa] = useState<number>(1)

  const { data } = useSWR(
    `/api/fertilizer-recommendations?crop_type=${encodeURIComponent(crop)}&language=${language}`,
    fetcher,
  )

  const items = useMemo(() => {
    const list: any[] = data?.[tab.toLowerCase()] ?? []
    return list
  }, [data, tab])

  const totalKg = useMemo(() => {
    // Simple calculator: sum dosage kg/ha * area
    const sumPerHa = (items ?? []).reduce((acc: number, it: any) => {
      const m = /(\d+(?:\.\d+)?)\s*kg\/ha/i.exec(it?.dosage ?? "")
      return acc + (m ? Number.parseFloat(m[1]) : 0)
    }, 0)
    return Math.round(sumPerHa * (areaHa || 0))
  }, [items, areaHa])

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="mb-4 text-2xl font-semibold">🌱 {t("fertilizerTitle")}</h1>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <input
          aria-label="Search crops"
          placeholder={t("selectCrop")}
          className="w-full max-w-xs rounded border bg-background px-3 py-2 text-sm"
          value={crop}
          onChange={(e) => setCrop(e.target.value)}
          list="crop-list"
        />
        <datalist id="crop-list">
          {popularCrops.map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <span>{t("popular")}:</span>
          <div className="flex flex-wrap gap-2">
            {popularCrops.map((c) => (
              <button
                key={c}
                onClick={() => setCrop(c)}
                className={`rounded border px-2 py-1 ${c === crop ? "bg-primary text-primary-foreground" : ""}`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        {(["Organic", "Chemical", "Soil"] as const).map((k) => (
          <button
            key={k}
            onClick={() => setTab(k)}
            className={`inline-flex items-center gap-2 rounded-md border px-3 py-1.5 ${k === tab ? "bg-primary text-primary-foreground" : "bg-card"}`}
          >
            {k === "Organic" && <TreePine size={16} />}
            {k === "Chemical" && <FlaskConical size={16} />}
            {k === "Soil" && <Mountain size={16} />}
            {t(k.toLowerCase()) || k}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {(items ?? []).map((it: any, idx: number) => (
          <div key={idx} className="rounded-lg border bg-card p-4">
            <div className="mb-1 flex items-center gap-2">
              <Leaf className="text-primary" />
              <p className="font-medium">{it?.name ?? "—"}</p>
            </div>
            <p className="text-sm text-muted-foreground">NPK: {it?.npk ?? "—"}</p>
            <p className="text-sm text-muted-foreground">Dosage: {it?.dosage ?? "—"}</p>
            <p className="text-sm text-muted-foreground">Timing: {it?.timing ?? "—"}</p>
            <p className="text-sm text-muted-foreground">Method: {it?.method ?? "—"}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 rounded-lg border bg-card p-4 md:grid-cols-3">
        <div className="md:col-span-2">
          <h2 className="mb-2 font-medium">📊 {t("dosageCalculator")}</h2>
          <div className="flex items-center gap-3">
            <label className="text-sm">{t("areaHa")}</label>
            <input
              type="number"
              min={0}
              value={areaHa}
              onChange={(e) => setAreaHa(Number.parseFloat(e.target.value))}
              className="w-32 rounded border bg-background px-3 py-2 text-sm"
            />
            <span className="text-sm">
              {t("totalKg")}: <strong>{isFinite(totalKg) ? totalKg : 0}</strong>
            </span>
          </div>
        </div>
        <div className="flex items-end justify-end gap-2">
          <Button onClick={() => window.print()} variant="secondary">
            {t("downloadPdf")}
          </Button>
          <Button>{t("saveRecommendations")}</Button>
        </div>
      </div>
    </div>
  )
}
