"use client"

import { Check, Lock, Mail, Users } from "lucide-react"
import { cn } from "@/lib/utils"
import { DemoAvatar, DemoFrame, Reveal, useDemoStep } from "./demo"

// An invite goes out, then people join one by one. Steps: 1 email typed, 2 invite sent,
// 3–5 members join
const JOINERS = ["Sam", "Priya", "Alex"]
const LAST_STEP = 5

export default function GroupsDemo() {
  const step = useDemoStep(LAST_STEP)
  const members = 1 + Math.max(0, Math.min(JOINERS.length, step - 2))

  return (
    <DemoFrame
      tilt="left"
      description="Example: inviting Sam by email to a private Family Secret Santa group, then Sam, Priya and Alex joining."
    >
      <div className="flex items-center justify-between gap-3 pb-3">
        <div>
          <p className="text-xs text-gray-600 flex items-center gap-1">
            <Users className="h-3.5 w-3.5" />
            {members} {members === 1 ? "member" : "members"}
          </p>
          <p className="font-serif text-lg leading-tight">Family Secret Santa</p>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full border border-black/10 px-2 py-0.5 text-xs text-gray-600">
          <Lock className="h-3 w-3" />
          Invite only
        </span>
      </div>

      <div className="flex gap-2 pb-3">
        <div className="flex flex-1 items-center gap-2 rounded-md border border-black/10 px-2.5 py-1.5 text-sm min-w-0">
          <Mail className="h-3.5 w-3.5 flex-shrink-0 text-gray-400" />
          <span className={cn("truncate transition-opacity duration-300", step >= 1 ? "opacity-100" : "opacity-0")}>
            sam@example.com
          </span>
        </div>
        <span
          className={cn(
            "inline-flex flex-shrink-0 items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors duration-300",
            step >= 2 ? "border-green-200 bg-green-100 text-green-800" : "border-black/10 text-gray-700",
          )}
        >
          {step >= 2 && <Check className="h-3.5 w-3.5" />}
          {step >= 2 ? "Invite sent" : "Invite"}
        </span>
      </div>

      <ul className="space-y-2 min-h-[13rem]">
        <li className="flex items-center gap-3 rounded-xl border border-black/5 bg-white/60 p-2.5">
          <DemoAvatar name="You" index={0} />
          <span className="flex-1 text-sm font-medium">You</span>
          <span className="rounded-full bg-black/5 px-2 py-0.5 text-[11px] text-gray-600">Admin</span>
        </li>
        {JOINERS.map((name, i) => (
          <li key={name}>
            <Reveal shown={step >= 3 + i}>
              <div className="flex items-center gap-3 rounded-xl border border-black/5 bg-white/60 p-2.5">
                <DemoAvatar name={name} index={i + 1} />
                <span className="flex-1 text-sm font-medium">{name}</span>
                <span className="text-[11px] text-green-700">Joined</span>
              </div>
            </Reveal>
          </li>
        ))}
      </ul>
    </DemoFrame>
  )
}
