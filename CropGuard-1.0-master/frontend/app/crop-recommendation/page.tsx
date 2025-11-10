"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function CropRecommendationPage() {
  const [formData, setFormData] = useState({
    N: "",
    P: "",
    K: "",
    temperature: "",
    humidity: "",
    ph: "",
    rainfall: "",
  });

  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setResult(null);
    setIsLoading(true);

    try {
      const fd = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        if (value) fd.append(key, value);
      });

      const response = await fetch("/api/crop-recommendation", {
        method: "POST",
        body: fd,
      });

      if (!response.ok) {
        throw new Error("Failed to get recommendation");
      }

      const data = await response.json()
      setResult(data)

      // Save crop recommendation to history
      try {
        const user = JSON.parse(localStorage.getItem("user") || "{}");
        const user_id = user?.id || user?.username || "demo_user";
        await fetch("/api/save-detection", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            user_id,
            disease: "crop_recommendation",
            crop_type: data.crop,
            confidence: 1,
            timestamp: Date.now() / 1000,
            location: {}, // Optionally add city/lat/lon if available
            type: "crop_recommendation"
          }),
        });
        // Optionally, redirect or refresh dashboard here
        // window.location.href = "/dashboard";
      } catch (saveErr) {
        console.error("Failed to save crop recommendation to history", saveErr);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setIsLoading(false)
    }
  }
  };

  const downloadCSV = () => {
    if (!result) return;

    const csvContent = [
      ["Parameter", "Value"],
      ["Recommended Crop", result.crop],
      ["Nitrogen (N)", result.features.N],
      ["Phosphorus (P)", result.features.P],
      ["Potassium (K)", result.features.K],
      ["Temperature (°C)", result.features.temperature],
      ["Humidity (%)", result.features.humidity],
      ["pH Level", result.features.ph],
      ["Rainfall (mm)", result.features.rainfall],
      ["Timestamp", new Date().toISOString()],
    ]
      .map((row) => row.join(","))
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `crop-recommendation-${result.crop.toLowerCase().replace(/\s+/g, "-")}-${new Date().toISOString().split("T")[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="flex justify-center items-center min-h-[80vh] px-4 py-8">
      <div className="w-full max-w-4xl space-y-8">
        <div className="text-center">
          <h1 className="mb-4 text-3xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
            Smart Crop Recommendation
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Get personalized crop suggestions based on your soil conditions and
            weather parameters
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-8 justify-center items-center">
          {/* Input Form */}
          <Card className="p-6 shadow-lg w-full max-w-xl">
            <h2 className="text-xl font-semibold mb-6">
              Soil & Weather Parameters
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="N">Nitrogen (N)</Label>
                  <Input
                    id="N"
                    name="N"
                    type="number"
                    step="0.1"
                    min="0"
                    placeholder="0-100"
                    value={formData.N}
                    onChange={handleInputChange}
                    required
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="P">Phosphorus (P)</Label>
                  <Input
                    id="P"
                    name="P"
                    type="number"
                    step="0.1"
                    min="0"
                    placeholder="0-100"
                    value={formData.P}
                    onChange={handleInputChange}
                    required
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="K">Potassium (K)</Label>
                  <Input
                    id="K"
                    name="K"
                    type="number"
                    step="0.1"
                    min="0"
                    placeholder="0-100"
                    value={formData.K}
                    onChange={handleInputChange}
                    required
                    className="mt-1"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="temperature">Temperature (°C)</Label>
                  <Input
                    id="temperature"
                    name="temperature"
                    type="number"
                    step="0.1"
                    placeholder="10-45"
                    value={formData.temperature}
                    onChange={handleInputChange}
                    required
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="humidity">Humidity (%)</Label>
                  <Input
                    id="humidity"
                    name="humidity"
                    type="number"
                    step="0.1"
                    min="0"
                    max="100"
                    placeholder="20-100"
                    value={formData.humidity}
                    onChange={handleInputChange}
                    required
                    className="mt-1"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="ph">pH Level</Label>
                  <Input
                    id="ph"
                    name="ph"
                    type="number"
                    step="0.1"
                    min="0"
                    max="14"
                    placeholder="4-9"
                    value={formData.ph}
                    onChange={handleInputChange}
                    required
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="rainfall">Rainfall (mm)</Label>
                  <Input
                    id="rainfall"
                    name="rainfall"
                    type="number"
                    step="0.1"
                    min="0"
                    placeholder="0-300"
                    value={formData.rainfall}
                    onChange={handleInputChange}
                    required
                    className="mt-1"
                  />
                </div>
              </div>

              <Button
                type="submit"
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
              >
                {isLoading ? "Analyzing..." : "Get Crop Recommendation"}
              </Button>
            </form>
          </Card>

          {/* Results */}
          <div className="space-y-6">
            {error && (
              <Card className="p-4 border-red-200 bg-red-50">
                <p className="text-red-700">{error}</p>
              </Card>
            )}

            {result && (
              <Card className="p-6 shadow-lg border-green-200">
                <h2 className="text-xl font-semibold mb-4">Recommended Crop</h2>
                <div className="text-center py-6">
                  <div className="text-4xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent mb-2">
                    {result.crop}
                  </div>
                  <p className="text-muted-foreground">
                    Based on your soil and weather conditions
                  </p>
                </div>

                <div className="mt-6">
                  <h3 className="text-lg font-semibold mb-3">
                    Input Parameters
                  </h3>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Nitrogen:</span>
                      <span className="font-medium">{result.features.N}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Phosphorus:</span>
                      <span className="font-medium">{result.features.P}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Potassium:</span>
                      <span className="font-medium">{result.features.K}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">
                        Temperature:
                      </span>
                      <span className="font-medium">
                        {result.features.temperature}°C
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Humidity:</span>
                      <span className="font-medium">
                        {result.features.humidity}%
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">pH Level:</span>
                      <span className="font-medium">{result.features.ph}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Rainfall:</span>
                      <span className="font-medium">
                        {result.features.rainfall}mm
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-6">
                  <Button
                    onClick={downloadCSV}
                    className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800"
                  >
                    <svg
                      className="w-4 h-4 mr-2"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                      />
                    </svg>
                    Download CSV Report
                  </Button>
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
