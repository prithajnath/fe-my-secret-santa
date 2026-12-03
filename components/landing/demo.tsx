"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { cn } from "@/lib/utils"

// Shared by the landing page's looping feature demos.

// Steps 0..lastStep, one every stepMs, a pause on the last, then around again. People who prefer
// reduced motion get the finished state, still. Starts finished so the server render shows a
// complete picture.
export function useDemoStep(lastStep: number, { stepMs = 850, holdSteps = 4 } = {}): number {
  const [step, setStep] = useState(lastStep)

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    let tick = 0
    setStep(0)
    const timer = window.setInterval(() => {
      tick = (tick + 1) % (lastStep + holdSteps + 1)
      setStep(Math.min(tick, lastStep))
    }, stepMs)
    return () => window.clearInterval(timer)
  }, [lastStep, stepMs, holdSteps])

  return step
}

// The tilted card the demo plays in. Decorative: screen readers get `description` instead.
export function DemoFrame({
  description,
  tilt = "right",
  children,
}: {
  description: string
  tilt?: "left" | "right"
  children: React.ReactNode
}) {
  return (
    <div className="relative">
      <p className="sr-only">{description}</p>
      <div
        aria-hidden="true"
        className={cn(
          "rounded-2xl border border-black/10 bg-background/80 p-4 shadow-lg transition-transform duration-500 hover:rotate-0",
          tilt === "right" ? "md:rotate-1" : "md:-rotate-1",
        )}
      >
        {children}
      </div>
    </div>
  )
}

// Slides and fades a piece of the demo in once `shown`
export function Reveal({
  shown,
  className,
  delayMs = 0,
  children,
}: {
  shown: boolean
  className?: string
  delayMs?: number
  children: React.ReactNode
}) {
  return (
    <div
      style={{ transitionDelay: shown ? `${delayMs}ms` : "0ms" }}
      className={cn(
        "transition-all duration-500 ease-out",
        shown ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0",
        className,
      )}
    >
      {children}
    </div>
  )
}

// A coloured initial, standing in for a member's avatar
const AVATAR_COLOURS = [
  "bg-red-200 text-red-900",
  "bg-green-200 text-green-900",
  "bg-amber-200 text-amber-900",
  "bg-blue-200 text-blue-900",
  "bg-violet-200 text-violet-900",
]

export function DemoAvatar({ name, index, className }: { name: string; index: number; className?: string }) {
  return (
    <span
      className={cn(
        "flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full text-xs font-semibold",
        AVATAR_COLOURS[index % AVATAR_COLOURS.length],
        className,
      )}
    >
      {name[0]}
    </span>
  )
}
