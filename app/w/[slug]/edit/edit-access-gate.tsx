"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Loader2, Lock } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { storeEditToken } from "@/lib/wishlist-api"

// Shown when this browser can't edit the list. If the URL carries a private edit link's token
// (#t=…), store it in this browser's cookie and reload into the editor.
export default function EditAccessGate({ slug, signedIn }: { slug: string; signedIn: boolean }) {
  const [state, setState] = useState<"checking" | "denied">("checking")
  const [error, setError] = useState("")

  useEffect(() => {
    const token = new URLSearchParams(window.location.hash.slice(1)).get("t")
    // Keep the token out of history whatever happens next
    window.history.replaceState(null, "", window.location.pathname)
    if (!token) {
      setState("denied")
      return
    }
    storeEditToken(slug, token)
      .then(() => window.location.replace(`/w/${slug}/edit`))
      .catch((err) => {
        setError(err instanceof Error ? err.message : "That edit link doesn't work")
        setState("denied")
      })
  }, [slug])

  if (state === "checking") {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
      </div>
    )
  }

  const next = encodeURIComponent(`/w/${slug}/edit`)
  return (
    <div className="max-w-md mx-auto">
      <Card className="p-8 bg-white/50 border border-black/5 text-center gap-3">
        <Lock className="h-10 w-10 mx-auto text-gray-400" />
        <h1 className="font-serif text-2xl">You can&apos;t edit this list</h1>
        <p className="text-gray-600">
          {error ||
            (signedIn
              ? "It isn't one of your lists. If you made it without an account, open your private edit link."
              : "Log in if it's on your account, or open the private edit link you saved when you made it.")}
        </p>
        <div className="flex flex-col sm:flex-row gap-2 justify-center pt-2">
          {!signedIn && (
            <Link href={`/login?next=${next}`}>
              <Button className="w-full">Log in</Button>
            </Link>
          )}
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
