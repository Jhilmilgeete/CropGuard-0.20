"use client"
import { useCallback, useRef, useState } from "react"
import type React from "react"

import { Upload, Camera } from "lucide-react"

type Props = {
  onFileSelected: (file: File) => void
  disabled?: boolean
}

export function UploadDropzone({ onFileSelected, disabled }: Props) {
  const [dragOver, setDragOver] = useState(false)
  const inputRef = useRef<HTMLInputElement | null>(null)

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setDragOver(false)
      const f = e.dataTransfer.files?.[0]
      if (f) onFileSelected(f)
    },
    [onFileSelected],
  )

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault()
        setDragOver(true)
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={onDrop}
      role="region"
      aria-label="Image upload zone"
      className={`grid h-56 place-items-center rounded-lg border-2 border-dashed transition ${dragOver ? "border-primary bg-primary/5" : "border-border"}`}
    >
      <div className="flex flex-col items-center gap-2 text-center">
        <Upload className="text-muted-foreground" />
        <p className="text-sm text-muted-foreground">Drag & drop image here</p>
        <button
          disabled={disabled}
          onClick={() => inputRef.current?.click()}
          className="inline-flex items-center gap-2 rounded-md bg-primary px-3 py-1.5 text-sm text-primary-foreground hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring"
        >
          <Camera size={16} />
          <span>Browse</span>
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/jpg,image/png"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0]
            if (f) onFileSelected(f)
          }}
        />
      </div>
    </div>
  )
}
