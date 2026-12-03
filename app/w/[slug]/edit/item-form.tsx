"use client"

import type React from "react"
import { useId, useState } from "react"
import { AlertCircle, ImageOff, RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { ItemImage } from "@/components/wishlist/item-card"
import ArtworkPicker from "@/components/wishlist/artwork-picker"
import { suggestArtwork } from "@/components/wishlist/artwork"
import { selectClass } from "@/components/wishlist/styles"
import { cn } from "@/lib/utils"
import type { ItemFields } from "@/lib/wishlist-api"
import {
  ITEM_NOTE_MAX,
  ITEM_TITLE_MAX,
  parsePriceInput,
  priceCurrencyOptions,
  priceInputValue,
} from "@/lib/wishlist"

export interface ItemFormInitial {
  title: string
  note: string | null
  price_cents: number | null
  currency: string | null
  // What to show (our proxied copy) and the shop's own URL, which is what the backend stores
  image_display: string | null
  source_image_url: string | null
  artwork: string | null
}

// Title, note, price and picture for one item: used to review a pasted link before adding it, and
// to edit an existing item. Calls onSubmit with only the fields the user changed.
export default function ItemForm({
  initial,
  submitLabel,
  submittingLabel,
  onSubmit,
  onCancel,
  titleRequired,
  defaultCurrency = "USD",
}: {
  initial: ItemFormInitial
  submitLabel: string
  submittingLabel: string
  onSubmit: (changes: ItemFields) => Promise<void>
  onCancel: () => void
  // Editing needs a title; when adding, an empty title means "use the page's"
  titleRequired: boolean
  defaultCurrency?: string
}) {
  const uid = useId()
  const [title, setTitle] = useState(initial.title)
  const [note, setNote] = useState(initial.note ?? "")
  const [price, setPrice] = useState(priceInputValue(initial.price_cents, initial.currency))
  const [currency, setCurrency] = useState(initial.currency ?? defaultCurrency)
  // The shop image URL to save; null for no image
  const [image, setImage] = useState<string | null>(initial.source_image_url)
  // Without a photo the item shows an illustration. Until the owner picks one themselves, we
  // suggest one from the item's name (and follow renames); a saved choice is never overridden.
  const [artwork, setArtwork] = useState<string | null>(
    initial.artwork ?? (initial.source_image_url ? null : suggestArtwork(initial.title)),
  )
  const [artworkPicked, setArtworkPicked] = useState(initial.artwork !== null)
  const [priceError, setPriceError] = useState("")
  const [error, setError] = useState("")
  const [saving, setSaving] = useState(false)

  const imageChanged = image !== initial.source_image_url
  // Our proxied copy of the shop's image, while it's kept
  const imageToShow = image ? initial.image_display : null

  const changeTitle = (value: string) => {
    setTitle(value)
    if (!artworkPicked && !image) setArtwork(suggestArtwork(value))
  }

  const removeImage = () => {
    setImage(null)
    if (!artworkPicked) setArtwork(suggestArtwork(title))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setPriceError("")

    let priceCents: number | null
    try {
      priceCents = parsePriceInput(price, currency)
    } catch (err) {
      setPriceError(err instanceof Error ? err.message : "Invalid price")
      return
    }

    const changes: ItemFields = {}
    const trimmedTitle = title.trim()
    if (trimmedTitle !== initial.title.trim()) {
      if (!trimmedTitle && titleRequired) {
        setError("Give the item a name")
        return
      }
      if (trimmedTitle) changes.title = trimmedTitle
    }
    const trimmedNote = note.trim()
    if (trimmedNote !== (initial.note ?? "").trim()) changes.note = trimmedNote || null
    if (priceCents !== initial.price_cents || (priceCents !== null && currency !== initial.currency)) {
      changes.price_cents = priceCents
      changes.currency = priceCents === null ? null : currency
    }
    if (imageChanged) changes.image_url = image
    if (artwork !== initial.artwork) changes.artwork = artwork

    setSaving(true)
    try {
      await onSubmit(changes)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't save")
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex gap-4">
        <div className="space-y-2">
          <ItemImage src={imageToShow} artwork={artwork} className="h-24 w-24" />
          {image ? (
            <button
              type="button"
              onClick={removeImage}
              className="flex items-center gap-1 text-xs text-gray-600 hover:text-black"
            >
              <ImageOff className="h-3.5 w-3.5" />
              Remove
            </button>
          ) : (
            initial.source_image_url && (
              <button
                type="button"
                onClick={() => setImage(initial.source_image_url)}
                className="flex items-center gap-1 text-xs text-gray-600 hover:text-black"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Restore
              </button>
            )
          )}
        </div>
        <div className="flex-1 min-w-0 space-y-2">
          <label htmlFor={`${uid}-title`} className="block text-sm font-medium">
            Name
          </label>
          <Input
            id={`${uid}-title`}
            value={title}
            onChange={(e) => changeTitle(e.target.value)}
            maxLength={ITEM_TITLE_MAX}
            placeholder="What is it?"
          />
        </div>
      </div>

      {!image && (
        <div className="space-y-2">
          <p id={`${uid}-artwork`} className="text-sm font-medium">
            Picture{" "}
            <span className="font-normal text-gray-500">
              {initial.source_image_url ? "(instead of the shop's photo)" : "(no photo for this one, so pick a drawing)"}
            </span>
          </p>
          <ArtworkPicker
            value={artwork}
            labelId={`${uid}-artwork`}
            onChange={(name) => {
              setArtwork(name)
              setArtworkPicked(true)
            }}
          />
        </div>
      )}

      <div className="space-y-2">
        <label htmlFor={`${uid}-price`} className="block text-sm font-medium">
          Price <span className="font-normal text-gray-500">(optional)</span>
        </label>
        <div className="flex gap-2 max-w-xs">
          <Input
            id={`${uid}-price`}
            inputMode="decimal"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="25"
            aria-invalid={!!priceError}
            className="flex-1 min-w-0"
          />
          <select
            aria-label="Currency"
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            className={cn(selectClass, "w-24 flex-none")}
          >
            {priceCurrencyOptions(currency).map((code) => (
              <option key={code} value={code}>
                {code}
              </option>
            ))}
          </select>
        </div>
        {priceError && <p className="text-sm text-red-700">{priceError}</p>}
      </div>

      <div className="space-y-2">
        <label htmlFor={`${uid}-note`} className="block text-sm font-medium">
          Note <span className="font-normal text-gray-500">(optional)</span>
        </label>
        <Textarea
          id={`${uid}-note`}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          maxLength={ITEM_NOTE_MAX}
          rows={3}
          placeholder="Size M, any colour but green…"
        />
        {note.length > ITEM_NOTE_MAX - 50 && (
          <p className="text-xs text-gray-500">
            {note.length}/{ITEM_NOTE_MAX}
          </p>
        )}
      </div>

      {error && (
        <p className="flex items-center gap-2 text-sm text-red-700" role="alert">
          <AlertCircle className="h-4 w-4 flex-shrink-0" />
          {error}
        </p>
      )}

      <div className="flex gap-2">
        <Button type="submit" disabled={saving}>
          {saving ? submittingLabel : submitLabel}
        </Button>
        <Button type="button" variant="ghost" onClick={onCancel} disabled={saving}>
          Cancel
        </Button>
      </div>
    </form>
  )
}
