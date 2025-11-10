"use client"
import { motion } from "framer-motion"

export function ConfidenceMeter({ confidence }: { confidence: number }) {
  const safe = Math.max(0, Math.min(100, Math.round(confidence)))
  const level = safe >= 80 ? "bg-success" : safe >= 50 ? "bg-warning" : "bg-destructive"
  return (
    <div className="w-full">
      <div className="mb-1 flex items-center justify-between text-sm">
        <span>Confidence</span>
        <span className="font-medium">{safe}%</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded bg-muted">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${safe}%` }}
          transition={{ duration: 1, ease: "easeOut" }}
          className={`h-full ${level}`}
        />
      </div>
    </div>
  )
}
