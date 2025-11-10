import { NextResponse } from "next/server"
const BASE = "http://localhost:8000"
export async function GET(req: Request) {
  const { search } = new URL(req.url)
  const res = await fetch(`${BASE}/fertilizer-recommendations${search}`, { method: "GET" })
  const text = await res.text()
  return new NextResponse(text, {
    status: res.status,
    headers: { "content-type": res.headers.get("content-type") || "application/json" },
  })
}
