import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { getUser, loginPath } from "@/lib/auth"
import ClaimWishlist from "./claim-wishlist"

export const metadata: Metadata = {
  title: "Save wishlist · My Secret Santa",
  robots: { index: false, follow: false },
}

// Sign-up and log-in send people here (?next=/w/{slug}/claim) to move an anonymous list, made in
// this browser, onto their account. The slug and share link stay the same.
export default async function ClaimWishlistPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const user = await getUser()
  if (!user) redirect(await loginPath())

  return <ClaimWishlist slug={slug} />
}
