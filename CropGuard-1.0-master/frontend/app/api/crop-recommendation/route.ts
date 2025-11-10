import { NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    
    // Extract and validate inputs
    const N = parseFloat(formData.get("N") as string)
    const P = parseFloat(formData.get("P") as string)
    const K = parseFloat(formData.get("K") as string)
    const temperature = parseFloat(formData.get("temperature") as string)
    const humidity = parseFloat(formData.get("humidity") as string)
    const ph = parseFloat(formData.get("ph") as string)
    const rainfall = parseFloat(formData.get("rainfall") as string)

    // Validate all inputs
    if (isNaN(N) || isNaN(P) || isNaN(K) || isNaN(temperature) || isNaN(humidity) || isNaN(ph) || isNaN(rainfall)) {
      return NextResponse.json({ error: "All fields are required and must be valid numbers" }, { status: 400 })
    }

    // Validate ranges
    if (N < 0 || N > 100) return NextResponse.json({ error: "Nitrogen must be between 0-100" }, { status: 400 })
    if (P < 0 || P > 100) return NextResponse.json({ error: "Phosphorus must be between 0-100" }, { status: 400 })
    if (K < 0 || K > 100) return NextResponse.json({ error: "Potassium must be between 0-100" }, { status: 400 })
    if (temperature < 10 || temperature > 45) return NextResponse.json({ error: "Temperature must be between 10-45°C" }, { status: 400 })
    if (humidity < 0 || humidity > 100) return NextResponse.json({ error: "Humidity must be between 0-100%" }, { status: 400 })
    if (ph < 0 || ph > 14) return NextResponse.json({ error: "pH must be between 0-14" }, { status: 400 })
    if (rainfall < 0 || rainfall > 300) return NextResponse.json({ error: "Rainfall must be between 0-300mm" }, { status: 400 })

    // Mock crop recommendation logic (replace with actual ML model call)
    let recommendedCrop = "Rice"
    
    if (N > 70 && P > 50 && K > 60 && rainfall > 200) {
      recommendedCrop = "Sugarcane"
    } else if (temperature > 30 && humidity > 70 && rainfall > 150) {
      recommendedCrop = "Cotton"
    } else if (ph > 6.5 && rainfall > 100 && rainfall < 200) {
      recommendedCrop = "Wheat"
    } else if (temperature > 25 && temperature < 35 && humidity > 60) {
      recommendedCrop = "Maize"
    } else if (ph < 6 && rainfall > 100) {
      recommendedCrop = "Coffee"
    } else if (rainfall < 100 && temperature > 25) {
      recommendedCrop = "Millet"
    }

    return NextResponse.json({
      crop: recommendedCrop,
      features: {
        N: N.toFixed(1),
        P: P.toFixed(1),
        K: K.toFixed(1),
        temperature: temperature.toFixed(1),
        humidity: humidity.toFixed(1),
        ph: ph.toFixed(1),
        rainfall: rainfall.toFixed(1)
      },
      message: `Based on your soil and weather conditions, ${recommendedCrop} is the recommended crop for optimal yield.`
    })

  } catch (error) {
    console.error("Crop recommendation error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}