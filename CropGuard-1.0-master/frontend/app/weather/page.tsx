"use client"
import useSWR from "swr"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { CloudSun, Droplets, CloudRain, Wind, MapPin, Loader2 } from "lucide-react"
import { useLanguage } from "@/components/language-provider"

const fetcher = (url: string, body?: any) =>
  fetch(
    url,
    body ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : undefined,
  ).then((r) => r.json())

export default function WeatherPage() {
  const { t, language } = useLanguage()
  const [city, setCity] = useState("Mumbai")
  const [coords, setCoords] = useState<{ lat?: number; lon?: number }>({})
  const { data, isLoading, mutate } = useSWR(["/api/weather", city, coords, language], ([url]) =>
    fetcher(url, { city, ...coords, language }),
  )
  const {
    data: risk,
    isLoading: riskLoading,
    mutate: mutateRisk,
  } = useSWR(["/api/disease-risk-alert", city, coords, language], ([url]) =>
    fetcher(url, { crop_type: "Tomato", city, ...coords, language }),
  )

  const onRefresh = () => {
    mutate()
    mutateRisk()
  }

  const riskColor = (level?: string) =>
    level === "HIGH"
      ? "bg-destructive text-destructive-foreground"
      : level === "MEDIUM"
        ? "bg-warning text-black"
        : "bg-success text-success-foreground"

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="mb-4 text-2xl font-semibold">{t("weatherRisk")}</h1>

      <div className="mb-4 grid grid-cols-1 gap-3 md:grid-cols-[2fr_1fr]">
        <div className="flex items-center gap-2">
          <input
            aria-label="City"
            placeholder={t("enterCity")}
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="w-full rounded border bg-background px-3 py-2 text-sm"
          />
          <Button
            variant="secondary"
            onClick={() =>
              navigator.geolocation.getCurrentPosition((pos) =>
                setCoords({ lat: pos.coords.latitude, lon: pos.coords.longitude }),
              )
            }
          >
            <MapPin size={16} className="mr-1" /> {t("useGpsShort")}
          </Button>
        </div>
        <div className="flex items-center justify-end gap-2">
          <Button onClick={onRefresh}>{t("refreshWeather")}</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-lg border bg-card p-4">
          <h2 className="mb-2 font-medium">Current Weather</h2>
          {isLoading ? (
            <div className="flex items-center gap-2 text-muted-foreground">
              <Loader2 className="animate-spin" /> Loading...
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-lg font-semibold">{data?.location ?? city}</p>
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-2">
                  <CloudSun /> <span>{data?.conditions ?? "—"}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Droplets /> <span>Humidity: {data?.humidity_percent ?? "—"}%</span>
                </div>
                <div className="flex items-center gap-2">
                  <CloudRain /> <span>Rainfall: {data?.rainfall_mm ?? "—"}mm</span>
                </div>
                <div className="flex items-center gap-2">
                  <Wind /> <span>Wind: {data?.wind_speed_kmph ?? "—"} km/h</span>
                </div>
                <div className="flex items-center gap-2">
                  <span>🌡️</span> <span>Temp: {data?.temperature_c ?? "—"}°C</span>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="rounded-lg border bg-card p-4">
          <h2 className="mb-2 font-medium">Disease Risk Alerts</h2>
          {riskLoading ? (
            <div className="flex items-center gap-2 text-muted-foreground">
              <Loader2 className="animate-spin" /> Loading...
            </div>
          ) : (
            <div className="space-y-3">
              {risk?.risks && risk.risks.length > 0 ? (
                risk.risks.map((riskItem: any, index: number) => (
                  <div key={index} className={`rounded-md p-3 ${riskColor(riskItem.risk)}`}>
                    <p className="font-semibold">{riskItem.risk} RISK - {riskItem.disease}</p>
                    <p className="text-sm opacity-90">{riskItem.rationale}</p>
                    {Array.isArray(riskItem.preventive_actions) && (
                      <ul className="mt-2 list-disc pl-4 text-sm">
                        {riskItem.preventive_actions.map((action: string) => (
                          <li key={action}>{action}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))
              ) : (
                <div className="rounded-md p-3 bg-green-100 text-green-800">
                  <p className="font-semibold">LOW RISK</p>
                  <p className="text-sm opacity-90">No significant disease risks detected for current weather conditions.</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
