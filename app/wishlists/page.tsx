import type { Metadata } from "next"
import type { ReactNode } from "react"
import Link from "next/link"
import { Clock, Eye, Globe, Lock, Pencil, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { getUser } from "@/lib/auth"
import { getDeviceWishlists, getMyGroups, getMyWishlists } from "@/lib/wishlist-server"
import SantaGroupBadge from "@/components/wishlist/santa-group-badge"
import { formatDate } from "@/lib/wishlist"
import type { GroupListItem, Wishlist } from "@/types"

export const metadata: Metadata = { title: "My wishlists · My Secret Santa" }

const VISIBILITY = {
  private: { icon: Lock, label: "Private" },
  link: { icon: Globe, label: "Anyone with the link" },
} as const

function ListRow({
  list,
  groups,
  children,
}: {
  list: Wishlist
  groups?: Map<number, GroupListItem>
  children?: ReactNode
}) {
  const visibility = VISIBILITY[list.visibility] ?? VISIBILITY.private
  const santaGroups = list.santa_groups ?? []
  return (
    <li className="rounded-2xl border border-black/5 bg-white/50 p-5 md:p-6 space-y-4 transition-colors hover:bg-white/70">
      <div className="flex flex-col sm:flex-row sm:items-start gap-3">
        <div className="flex-1 min-w-0">
          <Link href={`/w/${list.slug}/edit`} className="font-serif text-2xl leading-tight hover:underline break-words">
            {list.title}
          </Link>
          <p className="text-sm text-gray-600 flex flex-wrap items-center gap-x-3 gap-y-1 mt-1.5">
            <span>{list.item_count === 1 ? "1 item" : `${list.item_count} items`}</span>
            <span className="inline-flex items-center gap-1">
              <visibility.icon className="h-3.5 w-3.5" />
              {visibility.label}
            </span>
            {list.expires_at && (
              <span className="inline-flex items-center gap-1 text-amber-700">
                <Clock className="h-3.5 w-3.5" />
                {new Date(list.expires_at).getTime() <= Date.now()
                  ? "Expired: save it to keep it"
                  : `Deleted ${formatDate(list.expires_at)} unless saved`}
              </span>
            )}
          </p>
        </div>
        <div className="flex gap-1 flex-shrink-0">
          {children}
          <Link href={`/w/${list.slug}/edit`}>
            <Button size="sm" variant="ghost" className="gap-1.5">
              <Pencil className="h-4 w-4" />
              Edit
            </Button>
          </Link>
          <Link href={`/w/${list.slug}`}>
            <Button size="sm" variant="ghost" className="gap-1.5">
              <Eye className="h-4 w-4" />
              View
            </Button>
          </Link>
        </div>
      </div>
      {santaGroups.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 border-t border-black/5 pt-4">
          <span className="text-xs text-gray-600 mr-1">Your Secret Santa sees it in</span>
          {santaGroups.map((g) => {
            const group = groups?.get(g.group_id)
            return (
              <SantaGroupBadge
                key={g.group_id}
                groupId={g.group_id}
                name={g.group_name}
                drawn={g.drawn}
                avatars={group?.member_avatars ?? []}
                memberCount={group?.member_count ?? 0}
              />
            )
          })}
        </div>
      )}
    </li>
  )
}

// Signed in: the account's lists, plus any anonymous lists made in this browser that could be
// saved to it. Signed out: just the lists made in this browser.
export default async function WishlistsPage() {
  const user = await getUser()
  const [mine, onDevice, myGroups] = await Promise.all([
    user ? getMyWishlists() : Promise.resolve(null),
    getDeviceWishlists(),
    user ? getMyGroups() : Promise.resolve(null),
  ])
  const groups = new Map((myGroups ?? []).map((g) => [g.id, g]))

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div className="space-y-2">
          <h1 className="font-serif text-4xl md:text-5xl font-light">My wishlists</h1>
          <p className="text-gray-700">Paste links to gifts you&apos;d love and share them with one link.</p>
        </div>
        <Link href="/wishlist/new">
          <Button className="gap-1.5">
            <Plus className="h-4 w-4" />
            New wishlist
          </Button>
        </Link>
      </div>

      {user && (
        <section className="space-y-3">
          {mine === null ? (
            <Card className="p-6 bg-white/50 border border-black/5 text-gray-600">
              Your wishlists couldn&apos;t be loaded. Please refresh to try again.
            </Card>
          ) : mine.length === 0 ? (
            <Card className="p-8 bg-white/50 border border-black/5 text-center text-gray-600 gap-3">
              <p>You haven&apos;t made a wishlist yet.</p>
              <p className="text-sm">
                Show one to your Secret Santa in a group and they&apos;ll see it next to your gift hints, even if
                it&apos;s private.
              </p>
            </Card>
          ) : (
            <ul className="space-y-3">
              {mine.map((list) => (
                <ListRow key={list.slug} list={list} groups={groups} />
              ))}
            </ul>
          )}
        </section>
      )}

      {onDevice.length > 0 && (
        <section className="space-y-3">
          <div className="space-y-1">
            <h2 className="font-serif text-2xl">{user ? "Not saved to your account yet" : "Made in this browser"}</h2>
            <p className="text-sm text-gray-600">
              {user
                ? "You made these without an account. Save them to keep them for good."
                : "These lists are deleted 30 days after your last edit. Create a free account to keep them."}
            </p>
          </div>
          <ul className="space-y-3">
            {onDevice.map((list) => (
              <ListRow key={list.slug} list={list}>
                {user && (
                  <Link href={`/w/${list.slug}/claim`}>
                    <Button size="sm">Save to account</Button>
                  </Link>
                )}
              </ListRow>
            ))}
          </ul>
        </section>
      )}

      {!user && (
        <Card className="p-6 bg-white/50 border border-black/5 gap-3">
          {onDevice.length === 0 && <p className="text-gray-700">No wishlists in this browser yet.</p>}
          <p className="text-sm text-gray-600">
            Made a list on another device? Open the private edit link you saved. Lists on an account show up here when
            you{" "}
            <Link href="/login?next=%2Fwishlists" className="underline hover:text-black">
              log in
            </Link>
            .
          </p>
        </Card>
      )}
    </div>
  )
}
