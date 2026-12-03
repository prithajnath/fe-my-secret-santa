import type { Metadata } from "next"
import Link from "next/link"
import { Clock, Gift, Lock, Pencil } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import ItemCard from "@/components/wishlist/item-card"
import { getUser } from "@/lib/auth"
import { getManagedWishlist, getPublicWishlist, hasEditToken } from "@/lib/wishlist-server"
import { daysUntil, formatDate } from "@/lib/wishlist"
import CopyShareLink from "@/components/wishlist/copy-share-link"
import ReportWishlist from "./report-wishlist"

type Props = { params: Promise<{ slug: string }> }

// Lists are shared by link only: keep them out of search engines
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const list = await getPublicWishlist(slug)
  const robots = { index: false, follow: false }
  if (!list) return { title: "Wishlist · My Secret Santa", robots }

  const title = `${list.title} · My Secret Santa`
  const description = list.owner
    ? `${list.owner.first_name}'s wishlist: ${countLabel(list.item_count)}`
    : `A wishlist with ${countLabel(list.item_count)}`
  return {
    title,
    description,
    robots,
    openGraph: { type: "website", siteName: "My Secret Santa", title: list.title, description },
    twitter: { card: "summary_large_image", title: list.title, description },
  }
}

function countLabel(n: number) {
  return n === 1 ? "1 gift idea" : `${n} gift ideas`
}

export default async function WishlistPage({ params }: Props) {
  const { slug } = await params
  const [list, user, withToken] = await Promise.all([getPublicWishlist(slug), getUser(), hasEditToken(slug)])
  // Only ask for the owner view when this visitor could be the owner
  const managed = user || withToken ? await getManagedWishlist(slug) : null
  const isOwner = !!managed

  if (!list) {
    return (
      <div className="max-w-md mx-auto">
        <Card className="p-8 bg-white/50 border border-black/5 text-center space-y-3">
          <Lock className="h-10 w-10 mx-auto text-gray-400" />
          <h1 className="font-serif text-2xl">Wishlist unavailable</h1>
          <p className="text-gray-600">
            {managed?.status === "expired"
              ? "This wishlist has expired."
              : "This wishlist is private, has expired, or the link is wrong."}
          </p>
          {isOwner ? (
            <Link href={`/w/${slug}/edit`}>
              <Button className="mt-2">Open your list</Button>
            </Link>
          ) : (
            <Link href="/wishlist/new">
              <Button variant="outline" className="mt-2 bg-transparent">
                Make your own wishlist
              </Button>
            </Link>
          )}
        </Card>
      </div>
    )
  }

  const items = list.items ?? []
  const expiresIn = list.expires_at ? daysUntil(list.expires_at) : null

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="space-y-3">
        <p className="text-sm text-red-800 flex items-center gap-1.5">
          <Gift className="h-4 w-4" />
          {list.owner ? `${list.owner.first_name}'s wishlist` : "Wishlist"}
          {" · "}
          {countLabel(list.item_count)}
        </p>
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
          <h1 className="font-serif text-4xl md:text-5xl font-light break-words">{list.title}</h1>
          {isOwner && (
            <div className="flex gap-2 flex-shrink-0">
              <CopyShareLink slug={slug} />
              <Link href={`/w/${slug}/edit`}>
                <Button size="sm" className="gap-1.5">
                  <Pencil className="h-4 w-4" />
                  Edit
                </Button>
              </Link>
            </div>
          )}
        </div>
        {isOwner && list.visibility === "private" && (
          <p className="text-sm text-gray-600 flex items-center gap-1.5">
            <Lock className="h-4 w-4" />
            {managed?.santa_groups?.length
              ? `Private: only you and your Secret Santa in ${managed.santa_groups.map((g) => g.group_name).join(", ")} can see it.`
              : "Only you can see this list. Change who can see it on the edit page."}
          </p>
        )}
        {expiresIn !== null && list.expires_at && (
          <p className="text-sm text-gray-600 flex items-center gap-1.5">
            <Clock className="h-4 w-4" />
            {expiresIn <= 1 ? "This list expires within a day" : `This list expires on ${formatDate(list.expires_at)}`}
          </p>
        )}
      </div>

      {items.length === 0 ? (
        <Card className="p-8 bg-white/50 border border-black/5 text-center text-gray-600">
          {isOwner ? (
            <>
              Nothing here yet.{" "}
              <Link href={`/w/${slug}/edit`} className="underline hover:text-black">
                Add your first item
              </Link>
              .
            </>
          ) : (
            "Nothing on this list yet. Check back soon!"
          )}
        </Card>
      ) : (
        <ul className="space-y-3">
          {items.map((item) => (
            <li key={item.id}>
              <ItemCard item={item} />
            </li>
          ))}
        </ul>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-t border-black/5 pt-6">
        {!isOwner ? (
          <p className="text-sm text-gray-700">
            Want one of your own?{" "}
            <Link href="/wishlist/new" className="font-medium underline hover:text-black">
              Make a wishlist
            </Link>
            .{!user && " No account needed."}
          </p>
        ) : (
          <span />
        )}
        {!isOwner && <ReportWishlist slug={slug} />}
      </div>
    </div>
  )
}
