import { NextResponse } from "next/server"
const BASE = "http://localhost:8000"
export async function POST(req: Request) {
  const body = await req.json()
  const res = await fetch(`${BASE}/disease-risk-alert`, {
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
