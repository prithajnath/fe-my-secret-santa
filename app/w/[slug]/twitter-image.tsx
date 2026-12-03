import { OG_SIZE, renderPreviewCard } from "@/lib/og"
import { getPublicWishlist } from "@/lib/wishlist-server"

// Same card as opengraph-image.tsx; X reads twitter:image separately.
// Only people holding the link see this preview, so the list's title is fine to show.
// Item images aren't drawn: shops serve WebP and other formats the image renderer can't read.
export const alt = "A wishlist on My Secret Santa"
export const size = OG_SIZE
export const contentType = "image/png"

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const list = await getPublicWishlist(slug)
  if (!list) {
    return renderPreviewCard({ eyebrow: "WISHLIST", title: "A gift wishlist", subtitle: "Shared on My Secret Santa" })
  }
  const count = list.item_count === 1 ? "1 gift idea" : `${list.item_count} gift ideas`
  return renderPreviewCard({
    eyebrow: list.owner ? `${list.owner.first_name.toUpperCase()}'S WISHLIST` : "WISHLIST",
    title: list.title.length > 48 ? `${list.title.slice(0, 47)}…` : list.title,
    subtitle: count,
  })
}
