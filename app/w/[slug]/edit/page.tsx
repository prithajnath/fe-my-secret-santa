import type { Metadata } from "next"
import { getUser } from "@/lib/auth"
import { getManagedWishlist } from "@/lib/wishlist-server"
import EditAccessGate from "./edit-access-gate"
import WishlistEditor from "./wishlist-editor"

export const metadata: Metadata = {
  title: "Edit wishlist · My Secret Santa",
  robots: { index: false, follow: false },
}

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ new?: string }> }

// Works without an account: the owner is whoever holds the list's edit token (in a cookie) or
// the account that owns it
export default async function EditWishlistPage({ params, searchParams }: Props) {
  const { slug } = await params
  const { new: isNew } = await searchParams
  const [list, user] = await Promise.all([getManagedWishlist(slug), getUser()])

  if (!list) {
    // Possibly a private edit link (#t=…) opened in a new browser. The fragment never reaches the
    // server, so the gate checks for it in the browser.
    return <EditAccessGate slug={slug} signedIn={!!user} />
  }

  return <WishlistEditor key={list.updated_at} initial={list} signedIn={!!user} isNew={isNew === "1"} />
}
