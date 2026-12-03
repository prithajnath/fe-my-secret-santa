"use client"

import { Check, Loader2, Shuffle, Wallet } from "lucide-react"
import { cn } from "@/lib/utils"
import { DemoAvatar, DemoFrame, useDemoStep } from "./demo"

// An admin sets a budget, checks who's taking part, and draws names. Steps: 1 budget set,
// 2 everyone ticked in, 3 drawing, 4 drawn
const MEMBERS = ["You", "Sam", "Priya", "Alex"]
const LAST_STEP = 4

export default function ManagementDemo() {
  const step = useDemoStep(LAST_STEP, { holdSteps: 5 })

  return (
    <DemoFrame
      tilt="left"
      description="Example: an admin sets a $25 budget for the Office party group, includes all four members, and draws names."
    >
      <div className="flex items-center justify-between gap-3 pb-3">
        <div>
          <p className="text-xs text-gray-600">Admin</p>
          <p className="font-serif text-lg leading-tight">Office party</p>
        </div>
        <span
          className={cn(
            "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium transition-all duration-300",
            step >= 1 ? "bg-red-100 text-red-800 scale-100" : "bg-black/5 text-gray-500 scale-95",
          )}
        >
          <Wallet className="h-3 w-3" />
          {step >= 1 ? "Budget $25" : "No budget"}
        </span>
      </div>

      <ul className="space-y-1.5 pb-3 min-h-[11.5rem]">
        {MEMBERS.map((name, i) => {
          const on = step >= 2
          return (
            <li key={name} className="flex items-center gap-3 rounded-xl border border-black/5 bg-white/60 px-2.5 py-2">
              <DemoAvatar name={name} index={i} className="h-7 w-7" />
              <span className="flex-1 text-sm">{name}</span>
              <span className="text-[11px] text-gray-500">Taking part</span>
              {/* A small switch, flipping on one after another */}
              <span
                style={{ transitionDelay: on ? `${i * 120}ms` : "0ms" }}
                className={cn(
                  "relative h-4 w-7 rounded-full transition-colors duration-300",
                  on ? "bg-green-600" : "bg-black/15",
                )}
              >
                <span
                  style={{ transitionDelay: on ? `${i * 120}ms` : "0ms" }}
                  className={cn(
                    "absolute top-0.5 h-3 w-3 rounded-full bg-white shadow transition-transform duration-300",
                    on ? "translate-x-3.5" : "translate-x-0.5",
                  )}
                />
              </span>
            </li>
          )
        })}
      </ul>

      <div
        className={cn(
          "flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-300",
          step >= 4 ? "bg-green-100 text-green-800" : step === 3 ? "bg-red-700 text-white" : "bg-black/5 text-gray-700",
        )}
      >
        {step >= 4 ? (
          <>
            <Check className="h-4 w-4" />
            Names drawn · everyone has a giftee
          </>
        ) : step === 3 ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Drawing names…
          </>
        ) : (
          <>
            <Shuffle className="h-4 w-4" />
            Draw names
          </>
        )}
      </div>
    </DemoFrame>
  )
}
