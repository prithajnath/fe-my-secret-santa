"use client"

import type React from "react"
import { useState } from "react"
import { ExternalLink, Gift } from "lucide-react"
import type { Budget, WishlistItem } from "@/types"
import { formatBudget } from "@/lib/budget"
import { budgetFit, formatPrice, linkDomain } from "@/lib/wishlist"
import { cn } from "@/lib/utils"
import { findArtwork } from "./artwork"
import ArtworkImage from "./artwork-image"

// Most big shops refuse our fetch, so many items have no photo. They show the illustration the
// owner picked, or a plain gift placeholder. A photo, when there is one, always wins.
export function ItemImage({
  src,
  artwork,
  className,
}: {
  src: string | null
  artwork?: string | null
  className?: string
}) {
  // Shops' images do go missing; fall back rather than show a broken image
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const show = src && src !== failedSrc
  const drawing = show ? null : findArtwork(artwork)
  return (
    <div
      className={cn(
        "flex-shrink-0 overflow-hidden rounded-lg flex items-center justify-center",
        drawing ? "bg-[var(--art-tile)]" : "bg-black/5",
        className ?? "h-24 w-24",
      )}
    >
      {show ? (
        // Our own image proxy on the API host; next/image's optimizer isn't needed
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt=""
          loading="lazy"
          onError={() => setFailedSrc(src)}
          className="h-full w-full object-contain bg-white"
        />
      ) : drawing ? (
        <ArtworkImage artwork={drawing} className="h-[78%] w-[78%]" />
      ) : (
        <Gift className="h-8 w-8 text-gray-400" />
      )}
    </div>
  )
}

export function SiteLabel({ item }: { item: Pick<WishlistItem, "url" | "site_name" | "favicon_url"> }) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-gray-600 min-w-0">
      {item.favicon_url && item.favicon_url !== failedSrc && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={item.favicon_url}
          alt=""
          width={14}
          height={14}
          onError={() => setFailedSrc(item.favicon_url)}
          className="h-3.5 w-3.5 rounded-sm flex-shrink-0"
        />
      )}
      <span className="truncate">{item.site_name || linkDomain(item.url)}</span>
    </span>
  )
}

export function BudgetBadge({ item, budget }: { item: WishlistItem; budget?: Budget | null }) {
  const fit = budgetFit(item, budget)
  if (!fit || !budget) return null
  return (
    <span
      title={`Group budget: ${formatBudget(budget)}`}
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
        fit === "within" ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800",
      )}
    >
      {fit === "within" ? "Within budget" : "Over budget"}
    </span>
  )
}

// Read-only card, used on the public page and the giftee profile
export default function ItemCard({
  item,
  budget,
  actions,
}: {
  item: WishlistItem
  budget?: Budget | null
  actions?: React.ReactNode
}) {
  return (
    <div className="flex gap-4 rounded-xl border border-black/5 bg-white/50 p-3 sm:p-4">
      <a href={item.url} target="_blank" rel="nofollow noopener noreferrer ugc" tabIndex={-1} aria-hidden="true">
        <ItemImage src={item.image_url} artwork={item.artwork} className="h-20 w-20 sm:h-24 sm:w-24" />
      </a>
      <div className="flex-1 min-w-0 space-y-1.5">
        <SiteLabel item={item} />
        <a
          href={item.url}
          target="_blank"
          rel="nofollow noopener noreferrer ugc"
          className="group block font-medium leading-snug hover:underline break-words"
        >
          {item.title}
          <ExternalLink className="inline-block ml-1 h-3.5 w-3.5 text-gray-400 group-hover:text-gray-700 align-baseline" />
        </a>
        {(item.price_cents != null && item.currency) || budget ? (
          <div className="flex flex-wrap items-center gap-2">
            {item.price_cents != null && item.currency && (
              <span className="text-sm font-semibold">{formatPrice(item.price_cents, item.currency)}</span>
            )}
            <BudgetBadge item={item} budget={budget} />
          </div>
        ) : null}
        {item.note && <p className="text-sm text-gray-700 whitespace-pre-line break-words">{item.note}</p>}
        {actions}
      </div>
    </div>
  )
}
