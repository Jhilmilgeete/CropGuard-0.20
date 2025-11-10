"use client"
import { motion } from "framer-motion"

export function ProgressBar({ progress }: { progress: number }) {
  const safe = Math.max(0, Math.min(100, Math.round(progress)))
  return (
    <div
      className="h-2 w-full overflow-hidden rounded bg-muted"
      aria-label="Upload progress"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={safe}
      role="progressbar"
    >
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${safe}%` }}
        transition={{ duration: 0.4 }}
        className="h-full bg-primary"
      />
    </div>
  )
}
