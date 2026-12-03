"use client"

import type React from "react"
import { useState } from "react"
import { AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import Turnstile, { TURNSTILE_SITE_KEY } from "@/components/wishlist/turnstile"
import { errorCode, wishlistApi } from "@/lib/wishlist-api"
import { WISHLIST_TITLE_MAX } from "@/lib/wishlist"

export default function NewWishlistForm({ signedIn }: { signedIn: boolean }) {
  const [title, setTitle] = useState("")
  const [captcha, setCaptcha] = useState<string | null>(null)
  const [captchaReset, setCaptchaReset] = useState(0)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const needsCaptcha = !signedIn && !!TURNSTILE_SITE_KEY

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    if (needsCaptcha && !captcha) {
      setError("Please complete the check below first")
      return
    }
    setLoading(true)
    try {
      const created = await wishlistApi.create(title.trim(), signedIn ? null : captcha)
      // Anonymous lists land on the edit page with their private edit link on show (the token is
      // already in this browser's cookie; the page fetches it to build the link)
      window.location.assign(`/w/${created.slug}/edit${created.edit_token ? "?new=1" : ""}`)
    } catch (err) {
      setLoading(false)
      if (errorCode(err) === "captcha_failed") setCaptchaReset((n) => n + 1)
      if (errorCode(err) === "rate_limited") {
        setError("You've made a lot of wishlists in the last hour. Please try again later.")
      } else {
        setError(err instanceof Error ? err.message : "Couldn't create your wishlist")
      }
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-2">
        <label htmlFor="wishlist-title" className="block text-sm font-medium">
          Name your list <span className="font-normal text-gray-500">(optional)</span>
        </label>
        <Input
          id="wishlist-title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="My wishlist"
          maxLength={WISHLIST_TITLE_MAX}
          autoFocus
        />
      </div>

      {!signedIn && <Turnstile onToken={setCaptcha} resetKey={captchaReset} />}

      {error && (
        <p className="flex items-center gap-2 text-sm text-red-700" role="alert">
          <AlertCircle className="h-4 w-4 flex-shrink-0" />
          {error}
        </p>
      )}

      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? "Creating..." : "Create wishlist"}
      </Button>
    </form>
  )
}
