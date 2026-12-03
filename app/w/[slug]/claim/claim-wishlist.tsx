"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { AlertCircle, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { errorCode, wishlistApi } from "@/lib/wishlist-api"

const MESSAGES: Record<string, string> = {
  list_limit: "You already have 20 wishlists, the most an account can hold. Delete one, then try again.",
  invalid_edit_token: "This browser's edit link for the list doesn't match. Open your private edit link here, then try again.",
  not_found: "We couldn't find that list. It may have been deleted, or it expired more than a week ago.",
  already_claimed: "This list already belongs to an account.",
}

export default function ClaimWishlist({ slug }: { slug: string }) {
  const [error, setError] = useState("")
  const started = useRef(false)

  useEffect(() => {
    // StrictMode runs effects twice in development; claim once
    if (started.current) return
    started.current = true

    wishlistApi
      .claim(slug)
      .then(() => window.location.replace(`/w/${slug}/edit`))
      .catch(async (err) => {
        const code = errorCode(err)
        // Already ours (claimed in another tab, or a retry): just open it
        if (code === "already_claimed") {
          const mine = await wishlistApi.manage(slug).catch(() => null)
          if (mine && !mine.is_anonymous) {
            window.location.replace(`/w/${slug}/edit`)
            return
          }
        }
        if (err?.status === 401 && !code) {
          // The edit token never reached the backend: this browser didn't make the list
          setError(MESSAGES.invalid_edit_token)
          return
        }
        setError((code && MESSAGES[code]) ?? (err instanceof Error ? err.message : "Couldn't save the list"))
      })
  }, [slug])

  if (!error) {
    return (
      <div className="max-w-md mx-auto">
        <Card className="p-8 bg-white/50 border border-black/5 text-center gap-3">
          <Loader2 className="h-10 w-10 animate-spin mx-auto text-gray-400" />
          <h1 className="font-serif text-2xl">Saving your wishlist…</h1>
        </Card>
      </div>
    )
  }

  return (
    <div className="max-w-md mx-auto">
      <Card className="p-8 bg-white/50 border border-black/5 text-center gap-3">
        <AlertCircle className="h-10 w-10 mx-auto text-red-600" />
        <h1 className="font-serif text-2xl">Couldn&apos;t save the list</h1>
        <p className="text-gray-600">{error}</p>
        <div className="flex flex-col sm:flex-row gap-2 justify-center pt-2">
          <Link href="/wishlists">
            <Button className="w-full">My wishlists</Button>
          </Link>
          <Link href={`/w/${slug}`}>
            <Button variant="outline" className="w-full bg-transparent">
              View the list
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  )
}
