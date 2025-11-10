import { NextResponse } from "next/server"
const BASE = "http://localhost:8000"
export async function GET() {
  const res = await fetch(`${BASE}/classes`)
  const text = await res.text()
  return new NextResponse(text, {
    status: res.status,
    headers: { "content-type": res.headers.get("content-type") || "application/json" },
  })
}
