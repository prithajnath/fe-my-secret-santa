import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft, Gift, Link2, Share2 } from "lucide-react"
import { getUser } from "@/lib/auth"
import { Card } from "@/components/ui/card"
import { ANON_MAX_ITEMS, USER_MAX_ITEMS } from "@/lib/wishlist"
import NewWishlistForm from "./new-wishlist-form"

export const metadata: Metadata = {
  title: "Make a wishlist · My Secret Santa",
  description: "Paste links to the gifts you'd love, add notes, and share one link. No account needed.",
}

// Works with or without an account
export default async function NewWishlistPage() {
  const user = await getUser()

  return (
    <div className="max-w-xl mx-auto space-y-6">
      {user && (
        <Link href="/wishlists" className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-black">
          <ArrowLeft className="h-4 w-4" />
          Back to my wishlists
        </Link>
      )}

      <div className="space-y-2">
        <h1 className="font-serif text-4xl md:text-5xl font-light">Make a wishlist</h1>
        <p className="text-gray-700">
          Paste links to things you&apos;d love, add a note to each, and share one link with whoever&apos;s shopping
          for you.
        </p>
      </div>

      <Card className="p-6 md:p-8 bg-white/50 border border-black/5">
        <NewWishlistForm signedIn={!!user} />
      </Card>

      <ul className="grid gap-3 sm:grid-cols-3 text-sm text-gray-700">
        <li className="flex gap-2">
          <Link2 className="h-4 w-4 mt-0.5 flex-shrink-0 text-red-700" />
          Paste a link from any shop
        </li>
        <li className="flex gap-2">
          <Gift className="h-4 w-4 mt-0.5 flex-shrink-0 text-red-700" />
          Add sizes, colours, or &ldquo;any of these&rdquo;
        </li>
        <li className="flex gap-2">
          <Share2 className="h-4 w-4 mt-0.5 flex-shrink-0 text-red-700" />
          Share one link
        </li>
      </ul>

      {!user && (
        <p className="text-sm text-gray-600">
          No account needed for up to {ANON_MAX_ITEMS} items. Lists without an account are deleted 30 days after your
          last edit.{" "}
          <Link href="/register?next=%2Fwishlists" className="underline hover:text-black">
            Create a free account
          </Link>{" "}
          to keep them and add up to {USER_MAX_ITEMS}.
        </p>
      )}
    </div>
  )
}
