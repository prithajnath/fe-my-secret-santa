"use client"

import { useState } from "react"
import { Gift, Users } from "lucide-react"
import { cn } from "@/lib/utils"

// Each group keeps one accent colour wherever it appears (wishlist cards, the editor's checklist),
// so groups are easy to tell apart
const ACCENTS = [
  "bg-red-100 text-red-800 border-red-200",
  "bg-green-100 text-green-800 border-green-200",
  "bg-amber-100 text-amber-800 border-amber-200",
  "bg-blue-100 text-blue-800 border-blue-200",
  "bg-violet-100 text-violet-800 border-violet-200",
]

const MAX_AVATARS = 3

export function groupAccent(groupId: number): string {
  return ACCENTS[Math.abs(groupId) % ACCENTS.length]
}

// Up to three overlapping member faces, then +N
export function GroupAvatars({ avatars, memberCount }: { avatars: string[]; memberCount: number }) {
  const shown = avatars.slice(0, MAX_AVATARS)
  const extra = Math.max(memberCount, avatars.length) - shown.length
  return (
    <span className="flex -space-x-2 flex-shrink-0" aria-hidden="true">
      {shown.length > 0 ? (
        shown.map((src, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={`${src}-${i}`}
            src={src}
            alt=""
            width={24}
            height={24}
            className="h-6 w-6 rounded-full bg-white ring-2 ring-white object-cover"
          />
        ))
      ) : (
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/70">
          <Users className="h-3.5 w-3.5" />
        </span>
      )}
      {extra > 0 && (
        <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-white px-1 text-[10px] ring-2 ring-white">
          +{extra}
        </span>
      )}
    </span>
  )
}

// A group the list is shown to the owner's Secret Santa in: the members' faces, opening to the
// group's name on hover, keyboard focus or tap (there's no hover on phones), and closing again
// after. Never says who the santa is.
export default function SantaGroupBadge({
  groupId,
  name,
  drawn,
  avatars,
  memberCount,
}: {
  groupId: number
  name: string
  drawn: boolean
  avatars: string[]
  memberCount: number
}) {
  const [open, setOpen] = useState(false)

  return (
    <button
      type="button"
      onClick={() => setOpen((o) => !o)}
      onBlur={() => setOpen(false)}
      onMouseLeave={() => setOpen(false)}
      data-open={open}
      aria-label={
        drawn
          ? `Your Secret Santa in ${name} can see this list`
          : `Your Secret Santa in ${name} will see this list once names are drawn`
      }
      className={cn(
        "group/badge inline-flex items-center rounded-full border py-1 pl-1 pr-2 text-xs font-medium",
        "transition-shadow hover:shadow-sm focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
        !drawn && "border-dashed",
        groupAccent(groupId),
      )}
    >
      <GroupAvatars avatars={avatars} memberCount={memberCount} />
      {/* The name slides open in place and folds away again */}
      <span
        aria-hidden="true"
        className={cn(
          "max-w-0 overflow-hidden whitespace-nowrap opacity-0 transition-[max-width,opacity,margin] duration-300 ease-out",
          "group-hover/badge:ml-2 group-hover/badge:max-w-[16rem] group-hover/badge:opacity-100",
          "group-focus-visible/badge:ml-2 group-focus-visible/badge:max-w-[16rem] group-focus-visible/badge:opacity-100",
          "group-data-[open=true]/badge:ml-2 group-data-[open=true]/badge:max-w-[16rem] group-data-[open=true]/badge:opacity-100",
        )}
      >
        {name}
        {!drawn && <span className="font-normal opacity-80"> · after the draw</span>}
      </span>
      <Gift className="ml-1.5 h-3.5 w-3.5 flex-shrink-0" aria-hidden="true" />
    </button>
  )
}
