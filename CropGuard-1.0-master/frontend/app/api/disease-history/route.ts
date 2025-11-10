import { NextResponse } from "next/server"

const BASE = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"

export async function POST(req: Request) {
  const form = await req.formData()
  try {
    const res = await fetch(`${BASE}/predict`, {
      method: "POST",
      body: form,
    })
    const text = await res.text()
    return new NextResponse(text, {
      status: res.status,
      headers: { "content-type": res.headers.get("content-type") || "application/json" },
    })
  } catch (error) {
    console.error("Error fetching from FastAPI:", error)
    return new NextResponse(JSON.stringify({ error: "Failed to fetch prediction" }), {
      status: 500,
      headers: { "content-type": "application/json" },
    })
  }
}