"use client"

import type React from "react"
import { useRef } from "react"
import { cn } from "@/lib/utils"
import { ARTWORKS } from "./artwork"
import ArtworkImage from "./artwork-image"

// A row of illustrations to pick from when an item has no photo. Behaves like a radio group:
// arrow keys move and select, and clicking the selected one again clears it.
export default function ArtworkPicker({
  value,
  onChange,
  labelId,
}: {
  value: string | null
  onChange: (name: string | null) => void
  labelId: string
}) {
  const buttons = useRef<(HTMLButtonElement | null)[]>([])
  const selectedIndex = ARTWORKS.findIndex((a) => a.name === value)
  // The one that takes Tab focus: the selected drawing, else the first
  const focusIndex = selectedIndex >= 0 ? selectedIndex : 0

  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]
    if (step === undefined) return
    e.preventDefault()
    const next = (index + step + ARTWORKS.length) % ARTWORKS.length
    onChange(ARTWORKS[next].name)
    buttons.current[next]?.focus()
  }

  return (
    <div role="radiogroup" aria-labelledby={labelId} className="grid grid-cols-6 sm:grid-cols-9 gap-1.5">
      {ARTWORKS.map((artwork, index) => {
        const selected = artwork.name === value
        return (
          <button
            key={artwork.name}
            ref={(el) => {
              buttons.current[index] = el
            }}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={artwork.label}
            title={artwork.label}
            tabIndex={index === focusIndex ? 0 : -1}
            onClick={() => onChange(selected ? null : artwork.name)}
            onKeyDown={(e) => handleKeyDown(e, index)}
            className={cn(
              "aspect-square rounded-lg bg-[var(--art-tile)] p-1 transition-[box-shadow,opacity] outline-none",
              "focus-visible:ring-[3px] focus-visible:ring-ring/50",
              selected ? "ring-2 ring-red-600 ring-offset-2 ring-offset-background" : "opacity-80 hover:opacity-100",
            )}
          >
            <ArtworkImage artwork={artwork} className="h-full w-full" />
          </button>
        )
      })}
    </div>
  )
}
