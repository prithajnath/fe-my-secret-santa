"use client"

import type React from "react"
import { Gift, Lock } from "lucide-react"
import { cn } from "@/lib/utils"
import { DemoFrame, Reveal, useDemoStep } from "./demo"

// A chat with your Secret Santa, whose name stays hidden. Steps: 1 their question, 2 you typing,
// 3 your answer, 4 their reply, 5 the "hidden until the reveal" note lights up
const LAST_STEP = 5

function Bubble({ from, children }: { from: "santa" | "you"; children: React.ReactNode }) {
  return (
    <div className={cn("flex", from === "you" && "justify-end")}>
      <p
        className={cn(
          "max-w-[80%] rounded-2xl px-3 py-2 text-sm leading-snug",
          from === "santa" ? "rounded-bl-sm bg-red-100 text-red-900" : "rounded-br-sm bg-black/5 text-gray-900",
        )}
      >
        {children}
      </p>
    </div>
  )
}

export default function MessagesDemo() {
  const step = useDemoStep(LAST_STEP)

  return (
    <DemoFrame description="Example: an anonymous chat where your Secret Santa asks whether you prefer tea or coffee, without revealing who they are.">
      <div className="flex items-center gap-3 pb-3 border-b border-black/5">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-red-100 text-red-800">
          <Gift className="h-4 w-4" />
        </span>
        <div className="flex-1">
          <p className="text-sm font-medium">Your Secret Santa</p>
          <p className="text-xs text-gray-600">Name hidden</p>
        </div>
        <Lock className="h-4 w-4 text-gray-400" />
      </div>

      <div className="space-y-2 py-3 min-h-[13.5rem]">
        <Reveal shown={step >= 1}>
          <Bubble from="santa">Tea or coffee person? Asking for… reasons.</Bubble>
        </Reveal>
        <div className="relative">
          {/* Typing dots give way to the answer in the same spot */}
          <div
            className={cn(
              "absolute right-0 flex gap-1 rounded-2xl rounded-br-sm bg-black/5 px-3 py-3 transition-opacity duration-300",
              step === 2 ? "opacity-100" : "opacity-0",
            )}
          >
            {[0, 150, 300].map((delay) => (
              <span
                key={delay}
                className="h-1.5 w-1.5 animate-bounce rounded-full bg-gray-500"
                style={{ animationDelay: `${delay}ms` }}
              />
            ))}
          </div>
          <Reveal shown={step >= 3}>
            <Bubble from="you">Coffee, always. Oat milk!</Bubble>
          </Reveal>
        </div>
        <Reveal shown={step >= 4}>
          <Bubble from="santa">Noted. Not saying why 🤫</Bubble>
        </Reveal>
      </div>

      <p
        className={cn(
          "flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs transition-colors duration-300",
          step >= 5 ? "bg-green-100 text-green-800" : "bg-black/5 text-gray-600",
        )}
      >
        <Lock className="h-3.5 w-3.5" />
        Their name stays hidden until the reveal
      </p>
    </DemoFrame>
  )
}
