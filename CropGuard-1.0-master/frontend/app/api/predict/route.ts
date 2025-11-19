
import { NextResponse } from "next/server"

const BASE = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"

export async function POST(req: Request) {
  try {
    // Extract query parameters from the request URL
    const url = new URL(req.url)
    const user_id = url.searchParams.get("user_id")
    
    // Get FormData
    const form = await req.formData()
    
    // Extract other parameters from FormData (they're sent as form fields)
    const city = form.get("city")?.toString()
    const lat = form.get("lat")?.toString()
    const lon = form.get("lon")?.toString()
    const language = form.get("language")?.toString() || "en"
    
    // Build query parameters for backend
    const queryParams = new URLSearchParams()
    if (user_id) queryParams.append("user_id", user_id)
    if (city) queryParams.append("city", city)
    if (lat) queryParams.append("lat", lat)
    if (lon) queryParams.append("lon", lon)
    if (language) queryParams.append("language", language)
    
    // Create a new FormData with only the file (backend expects file in body, params in query)
    const backendForm = new FormData()
    const file = form.get("file")
    if (file instanceof File) {
      backendForm.append("file", file)
    } else {
      return new NextResponse(JSON.stringify({ error: "No file provided" }), {
        status: 400,
        headers: { "content-type": "application/json" },
      })
    }
    
    // Build backend URL with query parameters
    const backendUrl = `${BASE}/predict?${queryParams.toString()}`
    console.log("Fetching URL:", backendUrl)
    
    const res = await fetch(backendUrl, {
      method: "POST",
      body: backendForm,
    })
    
    const text = await res.text()
    
    if (!res.ok) {
      console.error("Backend error:", text)
      return new NextResponse(text, {
        status: res.status,
        headers: { "content-type": "application/json" },
      })
    }
    
    return new NextResponse(text, {
      status: res.status,
      headers: { "content-type": res.headers.get("content-type") || "application/json" },
    })
  } catch (error) {
    console.error("Error fetching from FastAPI:", error)
    return new NextResponse(JSON.stringify({ error: "Failed to fetch prediction", details: error instanceof Error ? error.message : String(error) }), {
      status: 500,
      headers: { "content-type": "application/json" },
    })
  }
}
