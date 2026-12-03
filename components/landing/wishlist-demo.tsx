"use client"

import { Check, Gift, Link2 } from "lucide-react"
import { findArtwork } from "@/components/wishlist/artwork"
import ArtworkImage from "@/components/wishlist/artwork-image"
import { cn } from "@/lib/utils"
import { DemoFrame, useDemoStep } from "./demo"

// A wishlist that fills itself in on the landing page: items slide in, the budget check pops, the
// share link gets copied, then it starts over. Decorative: screen readers get one sentence instead,
// and people who prefer reduced motion see the finished list, still.

const ITEMS = [
  {
    artwork: "mug",
    site: "etsy.com",
    title: "Hand-thrown ceramic mug",
    price: "$32",
    note: "Any colour but white",
    fit: "within",
  },
  {
    artwork: "clothes",
    site: "uniqlo.com",
    title: "Merino crew-neck sweater",
    price: "$45",
    note: "Size M",
    fit: "within",
  },
  { artwork: "headphones", site: "sony.com", title: "Wireless headphones", price: "$79", note: null, fit: "over" },
] as const

// Steps: 1–3 items appear, 4 budget badges, 5 link copied, then a pause before starting over
const LAST_STEP = 5

export default function WishlistDemo() {
  const step = useDemoStep(LAST_STEP)

  return (
    <DemoFrame description="Example: Maya's wishlist with a ceramic mug, a sweater and headphones, each checked against her group's $50 budget, and a share link.">
      <div className="flex items-center justify-between gap-3 pb-3">
        <div>
          <p className="text-xs text-red-800 flex items-center gap-1">
            <Gift className="h-3.5 w-3.5" />
            Maya&apos;s wishlist
          </p>
          <p className="font-serif text-lg leading-tight">Cosy winter picks</p>
        </div>
        <span className="rounded-full border border-black/10 px-2 py-0.5 text-xs text-gray-600">Budget $50</span>
      </div>

      <ul className="space-y-2 min-h-[15.5rem]">
        {ITEMS.map((item, i) => {
          const artwork = findArtwork(item.artwork)
          const visible = step > i
          return (
            <li
              key={item.title}
              className={cn(
                "flex gap-3 rounded-xl border border-black/5 bg-white/60 p-2.5 transition-all duration-500 ease-out",
                visible ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0",
              )}
            >
              <div className="h-14 w-14 flex-shrink-0 rounded-lg bg-[var(--art-tile)] flex items-center justify-center">
                {artwork && <ArtworkImage artwork={artwork} className="h-[78%] w-[78%]" />}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] text-gray-500">{item.site}</p>
                <p className="text-sm font-medium leading-snug truncate">{item.title}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-sm font-semibold">{item.price}</span>
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[11px] font-medium transition-all duration-300",
                      item.fit === "within" ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800",
                      step >= 4 ? "scale-100 opacity-100" : "scale-75 opacity-0",
                    )}
                  >
                    {item.fit === "within" ? "Within budget" : "Over budget"}
                  </span>
                </div>
                {item.note && <p className="text-xs text-gray-600 truncate">{item.note}</p>}
              </div>
            </li>
          )
        })}
      </ul>

      <div className="flex items-center justify-between gap-3 pt-3">
        <span className="truncate text-xs text-gray-500 font-mono">mysecretsanta.io/w/…</span>
        <span
          className={cn(
            "inline-flex flex-shrink-0 items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors duration-300",
            step >= 5 ? "border-green-200 bg-green-100 text-green-800" : "border-black/10 text-gray-700",
          )}
        >
          {step >= 5 ? <Check className="h-3.5 w-3.5" /> : <Link2 className="h-3.5 w-3.5" />}
          {step >= 5 ? "Link copied" : "Copy share link"}
        </span>
      </div>
    </DemoFrame>
  )
}
