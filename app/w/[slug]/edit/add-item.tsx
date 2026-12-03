"use client"

import type React from "react"
import { useState } from "react"
import { AlertCircle, Link2, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { SiteLabel } from "@/components/wishlist/item-card"
import { errorCode, wishlistApi, WishlistApiError } from "@/lib/wishlist-api"
import { linkDomain } from "@/lib/wishlist"
import type { LinkPreview, WishlistItem } from "@/types"
import ItemForm from "./item-form"

const PREVIEW_ERRORS: Record<string, string> = {
  invalid_url: "That doesn't look like a link. Paste the full address, starting with https://",
  url_not_allowed: "We can't add links to that address.",
  rate_limited: "You've added a lot of links in the last hour. Please try again a bit later.",
}

// Paste a link, review what we read from the page, then add it
export default function AddItem({
  slug,
  onAdded,
  onError,
}: {
  slug: string
  onAdded: (item: WishlistItem) => void
  // Errors the editor handles itself (list full, list expired)
  onError: (error: WishlistApiError) => boolean
}) {
  const [url, setUrl] = useState("")
  const [preview, setPreview] = useState<{ url: string; data: LinkPreview } | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const fetchPreview = async (raw: string) => {
    let value = raw.trim()
    if (!value) return
    if (!/^https?:\/\//i.test(value)) value = `https://${value}`
    setError("")
    setLoading(true)
    try {
      const data = await wishlistApi.unfurl(value)
      setPreview({ url: value, data })
    } catch (err) {
      const code = errorCode(err)
      setError(
        (code && PREVIEW_ERRORS[code]) ?? (err instanceof Error ? err.message : "Couldn't read that link"),
      )
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    fetchPreview(url)
  }

  const reset = () => {
    setPreview(null)
    setUrl("")
    setError("")
  }

  if (preview) {
    const { data } = preview
    const guessed = data.unfurl_status === "blocked"
    return (
      <div className="space-y-4">
        <div className="space-y-1">
          <SiteLabel
            item={{ url: preview.url, site_name: data.site_name ?? linkDomain(preview.url), favicon_url: data.favicon_url }}
          />
          {guessed ? (
            <p className="text-sm text-gray-600">
              This shop didn&apos;t let us read the page, so we guessed the name from the link. Check it, pick a
              picture, and add a price if you like.
            </p>
          ) : data.unfurl_status === "partial" ? (
            <p className="text-sm text-gray-600">We couldn&apos;t find everything on that page. Fill in what&apos;s missing.</p>
          ) : null}
        </div>
        <ItemForm
          initial={{
            title: data.title ?? linkDomain(preview.url),
            note: null,
            price_cents: data.price_cents,
            currency: data.currency,
            image_display: data.image_url,
            source_image_url: data.source_image_url,
            artwork: null,
          }}
          titleRequired={false}
          submitLabel="Add to list"
          submittingLabel="Adding..."
          onCancel={reset}
          onSubmit={async (changes) => {
            try {
              const item = await wishlistApi.addItem(slug, { url: preview.url, ...changes })
              onAdded(item)
              reset()
            } catch (err) {
              if (err instanceof WishlistApiError) {
                if (err.code === "duplicate_item") throw new Error("That link is already on your list.")
                if (onError(err)) {
                  reset()
                  return
                }
                if (err.code && PREVIEW_ERRORS[err.code]) throw new Error(PREVIEW_ERRORS[err.code])
              }
              throw err
            }
          }}
        />
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-2">
      <label htmlFor="add-item-url" className="block text-sm font-medium">
        Add something
      </label>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Link2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            id="add-item-url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onPaste={(e) => {
              // Pasting a link is the whole gesture: fetch straight away
              const pasted = e.clipboardData.getData("text").trim()
              if (pasted && !url.trim() && /^(https?:\/\/)?[^\s]+\.[^\s]+$/i.test(pasted)) {
                e.preventDefault()
                setUrl(pasted)
                fetchPreview(pasted)
              }
            }}
            placeholder="Paste a link to a product"
            inputMode="url"
            autoComplete="off"
            className="pl-9"
            disabled={loading}
          />
        </div>
        <Button type="submit" disabled={loading || !url.trim()}>
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Add"}
        </Button>
      </div>
      {loading && <p className="text-sm text-gray-600">Reading the page…</p>}
      {error && (
        <p className="flex items-center gap-2 text-sm text-red-700" role="alert">
          <AlertCircle className="h-4 w-4 flex-shrink-0" />
          {error}
        </p>
      )}
    </form>
  )
}
