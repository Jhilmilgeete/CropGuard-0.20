
import { NextResponse } from "next/server"

const BASE = process.env.NEXT_PUBLIC_FASTAPI_URL || "http://127.0.0.1:8000"

export async function POST(req: Request) {
  const body = await req.json()
  const res = await fetch(`${BASE}/save-detection`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  })
  const text = await res.text()
  return new NextResponse(text, {
    status: res.status,
    headers: { "content-type": res.headers.get("content-type") || "application/json" },
  })
}
