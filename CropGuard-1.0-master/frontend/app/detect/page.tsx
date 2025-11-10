"use client";
import { useState, useEffect } from "react";
import useSWRMutation from "swr/mutation";
import { z } from "zod";
import { useLanguage } from "@/components/language-provider";
import { UploadDropzone } from "@/components/upload-dropzone";
import { ProgressBar } from "@/components/progress-bar";
import { ConfidenceMeter } from "@/components/confidence-meter";
import { AlertCircle, CheckCircle, MapPin, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import AuthModal from "@/components/AuthModal"; // Import AuthModal
import { useAuth } from "@/components/auth-provider";

const PredictResponse = z.object({
  predicted_class: z.string(),
  is_healthy: z.boolean(),
  unhealthy_percent: z.number(),
  guidance: z.object({
    summary: z.string().optional(),
    causal_agent: z.string().optional(),
    prevention: z.array(z.string()).optional(),
    treatment: z.array(z.string()).optional(),
    regional_advice: z.array(z.string()).optional(),
    india_market_treatments: z.array(z.string()).optional(),
  }),
  language: z.string(),
});

async function predictApi(url: string, { arg }: { arg: FormData }) {
  const res = await fetch(url, { method: "POST", body: arg });
  if (!res.ok) throw new Error("Detection failed");
  return res.json();
}

async function saveDetection(body: any) {
  const res = await fetch("/api/save-detection", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error("Save failed");
  return res.json();
}

const DetectPage = () => {
  const { user, isAuthenticated, isLoading } = useAuth();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const { language, t } = useLanguage();
  const [city, setCity] = useState("");
  const [coords, setCoords] = useState({ lat: 0, lon: 0 });
  const [progress, setProgress] = useState(0);

  const userId = user?.id || "demo_user";
  const predictUrl = `/api/predict?user_id=${encodeURIComponent(userId)}`;
  const { trigger, data, error, isMutating, reset } = useSWRMutation(
    predictUrl,
    predictApi,
  );

  const getSeverityBadge = (unhealthyPercent: number, isHealthy: boolean) => {
    if (unhealthyPercent >= 80) {
      return (
        <span className="rounded bg-destructive px-2 py-0.5 text-xs text-destructive-foreground">
          HIGH
        </span>
      );
    }
    if (unhealthyPercent >= 50) {
      return (
        <span className="rounded bg-yellow-500 px-2 py-0.5 text-xs text-black">
          MEDIUM
        </span>
      );
    }
    return (
      <span className="rounded bg-blue-500 px-2 py-0.5 text-xs text-white">
        LOW
      </span>
    );
  };

  const onAnalyze = async () => {
    if (!file) return;
    setProgress(10);
    const fd = new FormData();
    fd.append("file", file);
    if (city) fd.append("city", city);
    if (coords.lat) fd.append("lat", String(coords.lat));
    if (coords.lon) fd.append("lon", String(coords.lon));
    fd.append("language", language);
    setProgress(30);
    try {
      const resp = await trigger(fd);
      setProgress(100);
      PredictResponse.parse(resp);

      // Always save detection to history after successful detection
      await saveDetection({
        user_id: user?.id || "demo_user",
        disease: resp.predicted_class,
        crop_type: resp.predicted_class.split("___")[0],
        confidence: resp.unhealthy_percent / 100,
        timestamp: Date.now() / 1000,
        location: { city, lat: coords.lat, lon: coords.lon },
        type: "disease_detection",
      });

      // Optionally, refresh dashboard if on dashboard page
      // If you want to redirect to dashboard after detection, uncomment below:
      // router.push("/dashboard");
    } catch (e) {
      console.error("[v0] Predict error", e);
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-[60vh] flex-col items-center justify-center text-center">
        <Loader2 className="mb-4 h-12 w-12 animate-spin text-primary" />
        <h2 className="text-xl font-semibold">Authenticating...</h2>
        <p className="text-muted-foreground">
          Please wait while we check your login status.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <AuthModal isOpen={!isAuthenticated} onClose={() => {}} />
      {isAuthenticated ? (
        <>
          <h1 className="mb-4 text-2xl font-semibold">
            {t("diseaseDetectionHub")}
          </h1>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-[2fr_1fr]">
            <div className="space-y-4">
              <UploadDropzone
                onFileSelected={(f) => {
                  setFile(f);
                  setPreview(URL.createObjectURL(f));
                  reset();
                  setProgress(0);
                }}
              />
              {preview && (
                <div className="rounded-lg border p-3">
                  <img
                    src={preview || "/placeholder.svg"}
                    alt="Selected crop"
                    className="h-48 w-full rounded object-cover"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                <label className="flex flex-col gap-1">
                  <span className="text-sm">{t("location")}</span>
                  <div className="flex items-center gap-2">
                    <input
                      aria-label="City"
                      placeholder="Mumbai"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full rounded border bg-background px-3 py-2 text-sm"
                    />
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => {
                        navigator.geolocation.getCurrentPosition((pos) => {
                          setCoords({
                            lat: pos.coords.latitude,
                            lon: pos.coords.longitude,
                          });
                        });
                      }}
                    >
                      <MapPin size={16} className="mr-1" /> {t("useGPS")}
                    </Button>
                  </div>
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-sm">{t("language")}</span>
                  <input
                    disabled
                    value={language.toUpperCase()}
                    className="w-full rounded border bg-muted px-3 py-2 text-sm"
                  />
                </label>

                <div className="flex items-end">
                  <Button
                    onClick={onAnalyze}
                    disabled={!file || isMutating}
                    className="w-full"
                  >
                    {isMutating && (
                      <Loader2 className="mr-2 animate-spin" size={16} />
                    )}{" "}
                    {t("analyzeImage")}
                  </Button>
                </div>
              </div>

              {(isMutating || progress > 0) && progress < 100 && (
                <div className="space-y-2 rounded-lg border bg-card p-4">
                  <p className="text-sm text-muted-foreground">
                    Analyzing disease...
                  </p>
                  <ProgressBar progress={progress} />
                </div>
              )}

              {error && (
                <div className="flex items-center gap-2 rounded-lg border bg-destructive/10 p-3 text-destructive">
                  <AlertCircle size={18} />
                  <span>Detection failed. Please retry.</span>
                </div>
              )}

              {data && (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-4"
                >
                  <div className="rounded-lg border bg-card p-4">
                    <div className="mb-2 flex items-center justify-between">
                      <p className="text-lg font-semibold">
                        {data.predicted_class}
                      </p>
                      {getSeverityBadge(
                        data.unhealthy_percent,
                        data.is_healthy,
                      )}
                    </div>
                    <ConfidenceMeter confidence={data.unhealthy_percent} />
                  </div>

                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    <div className="rounded-lg border bg-card p-4">
                      <h3 className="mb-2 font-medium">Summary</h3>
                      <p className="text-sm text-muted-foreground">
                        {data.guidance.summary ?? "—"}
                      </p>
                    </div>
                    <div className="rounded-lg border bg-card p-4">
                      <h3 className="mb-2 font-medium">Causal Agent</h3>
                      <p className="text-sm text-muted-foreground">
                        {data.guidance.causal_agent ?? "—"}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    <div className="rounded-lg border bg-card p-4">
                      <h3 className="mb-2 font-medium">Prevention</h3>
                      <ul className="list-disc pl-4 text-sm text-muted-foreground">
                        {(data.guidance.prevention ?? []).map((p: string) => (
                          <li key={p}>{p}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="rounded-lg border bg-card p-4">
                      <h3 className="mb-2 font-medium">Treatment</h3>
                      <ul className="list-disc pl-4 text-sm text-muted-foreground">
                        {(data.guidance.treatment ?? []).map((p: string) => (
                          <li key={p}>{p}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {data.guidance.regional_advice &&
                    data.guidance.regional_advice.length > 0 && (
                      <div className="rounded-lg border bg-card p-4">
                        <h3 className="mb-2 font-medium">Regional Advice</h3>
                        <ul className="list-disc pl-4 text-sm text-muted-foreground">
                          {data.guidance.regional_advice.map(
                            (advice: string) => (
                              <li key={advice}>{advice}</li>
                            ),
                          )}
                        </ul>
                      </div>
                    )}

                  {data.guidance.india_market_treatments &&
                    data.guidance.india_market_treatments.length > 0 && (
                      <div className="rounded-lg border bg-card p-4">
                        <h3 className="mb-2 font-medium">
                          Indian Market Treatments
                        </h3>
                        <ul className="list-disc pl-4 text-sm text-muted-foreground">
                          {data.guidance.india_market_treatments.map(
                            (treatment: string) => (
                              <li key={treatment}>{treatment}</li>
                            ),
                          )}
                        </ul>
                      </div>
                    )}

                  <div className="flex flex-wrap gap-2">
                    <Button
                      onClick={() =>
                        saveDetection({
                          user_id: user?.id || "demo_user",
                          disease: data.predicted_class,
                          crop_type: data.predicted_class.split("___")[0],
                          location: { city, lat: coords.lat, lon: coords.lon },
                          confidence: data.unhealthy_percent / 100,
                          timestamp: Date.now() / 1000,
                        })
                      }
                    >
                      <CheckCircle size={16} className="mr-2" />
                      {t("saveToHistory")}
                    </Button>
                    <Button variant="secondary" asChild>
                      <a href="/fertilizer">{t("getFertilizers")}</a>
                    </Button>
                  </div>
                </motion.div>
              )}
            </div>

            <aside className="space-y-3">
              <div className="rounded-lg border bg-card p-4">
                <h2 className="mb-2 font-medium">Quick Guide</h2>
                <ol className="list-decimal pl-4 text-sm text-muted-foreground">
                  <li>Capture/Upload</li>
                  <li>Select Location</li>
                  <li>Get Results</li>
                </ol>
              </div>
            </aside>
          </div>
        </>
      ) : (
        <AuthModal isOpen={!isAuthenticated} />
      )}
    </div>
  );
};

export default DetectPage;
