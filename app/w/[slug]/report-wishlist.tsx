"use client"

import type React from "react"
import { useState } from "react"
import { Check, Flag } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { selectClass } from "@/components/wishlist/styles"
import { errorCode, wishlistApi } from "@/lib/wishlist-api"
import { REPORT_DETAILS_MAX } from "@/lib/wishlist"
import type { WishlistReportReason } from "@/types"

const REASONS: { value: WishlistReportReason; label: string }[] = [
  { value: "spam", label: "Spam or advertising" },
  { value: "scam", label: "Scam or harmful links" },
  { value: "offensive", label: "Offensive content" },
  { value: "other", label: "Something else" },
]

export default function ReportWishlist({ slug }: { slug: string }) {
  const [open, setOpen] = useState(false)
  const [reason, setReason] = useState<WishlistReportReason>("spam")
  const [details, setDetails] = useState("")
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState("")

  if (sent) {
    return (
      <p className="text-sm text-gray-600 flex items-center gap-1.5">
        <Check className="h-4 w-4 text-green-600" />
        Thanks, we&apos;ll take a look.
      </p>
    )
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="text-sm text-gray-500 hover:text-black inline-flex items-center gap-1.5 self-start sm:self-auto"
      >
        <Flag className="h-3.5 w-3.5" />
        Report this list
      </button>
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setSending(true)
    try {
      await wishlistApi.report(slug, reason, details.trim())
      setSent(true)
    } catch (err) {
      setError(
        errorCode(err) === "rate_limited"
          ? "Too many reports from this network. Please try again later."
          : err instanceof Error
            ? err.message
            : "Couldn't send the report",
      )
    } finally {
      setSending(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="w-full sm:max-w-sm space-y-3">
      <label htmlFor="report-reason" className="block text-sm font-medium">
        What&apos;s wrong with this list?
      </label>
      <select
        id="report-reason"
        value={reason}
        onChange={(e) => setReason(e.target.value as WishlistReportReason)}
        className={selectClass}
      >
        {REASONS.map((r) => (
          <option key={r.value} value={r.value}>
            {r.label}
          </option>
        ))}
      </select>
      <Textarea
        aria-label="Details (optional)"
        value={details}
        onChange={(e) => setDetails(e.target.value)}
        placeholder="Details (optional)"
        maxLength={REPORT_DETAILS_MAX}
        rows={3}
      />
      {error && (
        <p className="text-sm text-red-700" role="alert">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <Button type="submit" size="sm" disabled={sending}>
          {sending ? "Sending..." : "Send report"}
        </Button>
        <Button type="button" size="sm" variant="ghost" onClick={() => setOpen(false)}>
          Cancel
        </Button>
      </div>
    </form>
  )
}
