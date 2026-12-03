"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Gift, MapPin, Lightbulb, ListChecks, Loader2, MessageSquare, Lock } from "lucide-react"
import { santaApi, usersApi } from "@/lib/api"
import ItemCard from "@/components/wishlist/item-card"
import type { Budget, PublicUserProfile, SanteeRelationship, Wishlist } from "@/types"

// The backend only returns this profile to the user's Secret Santa
export default function GifteeProfile({ username }: { username: string }) {
  const [profile, setProfile] = useState<PublicUserProfile | null>(null)
  const [pairings, setPairings] = useState<SanteeRelationship[]>([])
  const [wishlists, setWishlists] = useState<Wishlist[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const [profileData, santaData] = await Promise.all([
          usersApi.getUser(username),
          santaApi.getRelationships(),
        ])
        setProfile(profileData)
        setPairings(santaData.santees.filter((s) => s.santee.username === username))
        // Optional: the profile still shows if wishlists can't be loaded
        usersApi
          .getWishlists(username)
          .then(setWishlists)
          .catch(() => setWishlists([]))
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load profile")
      } finally {
        setLoading(false)
      }
    }
    fetchProfile()
  }, [username])

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
      </div>
    )
  }

  if (error || !profile) {
    return (
      <Card className="p-8 bg-white/50 border border-black/5 text-center">
        <Lock className="h-10 w-10 mx-auto text-gray-400 mb-3" />
        <h2 className="font-serif text-2xl mb-2">Profile unavailable</h2>
        <p className="text-gray-600">{error || "This profile couldn't be loaded."}</p>
      </Card>
    )
  }

  const initials = `${profile.first_name[0] ?? ""}${profile.last_name[0] ?? ""}`.toUpperCase()

  return (
    <div className="space-y-6">
      <Card className="p-6 md:p-8 bg-white/50 border border-black/5">
        <div className="flex flex-col md:flex-row gap-8">
          <div className="flex flex-col items-center md:items-start gap-4">
            <Avatar className="h-32 w-32 md:h-40 md:w-40">
              <AvatarImage src={profile.avatar_url} alt={profile.first_name} />
              <AvatarFallback className="text-3xl">{initials}</AvatarFallback>
            </Avatar>
            {pairings.map((pairing) => (
              <Link key={pairing.channel_id} href={`/messages/${pairing.channel_id}?role=giver`} className="w-full">
                <Button variant="outline" className="w-full gap-2 bg-transparent">
                  <MessageSquare className="h-4 w-4" />
                  {pairings.length > 1 ? `Message · ${pairing.group_name}` : "Message anonymously"}
                </Button>
              </Link>
            ))}
          </div>

          <div className="flex-1 space-y-6">
            <div className="space-y-2">
              <p className="text-sm text-red-800 flex items-center gap-1.5">
                <Gift className="h-4 w-4" />
                You&apos;re their Secret Santa
                {pairings.length > 0 && ` in ${pairings.map((p) => p.group_name).join(", ")}`}
              </p>
              <h1 className="font-serif text-3xl md:text-4xl font-light">
                {profile.first_name} {profile.last_name}
              </h1>
              <p className="text-gray-600">@{profile.username}</p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Lightbulb className="h-5 w-5 text-yellow-600" />
                <h3 className="font-serif text-xl">Gift Hints</h3>
              </div>
              {profile.hint ? (
                <p className="text-gray-700 leading-relaxed whitespace-pre-line">{profile.hint}</p>
              ) : (
                <p className="text-gray-500">
                  {profile.first_name} hasn&apos;t added any hints yet. Ask them in your anonymous chat!
                </p>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <MapPin className="h-5 w-5 text-red-600" />
                <h3 className="font-serif text-xl">Shipping Address</h3>
              </div>
              {profile.address ? (
                <p className="text-gray-700 leading-relaxed whitespace-pre-line">{profile.address}</p>
              ) : (
                <p className="text-gray-500">No shipping address yet.</p>
              )}
            </div>
          </div>
        </div>
      </Card>

      {wishlists.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <ListChecks className="h-5 w-5 text-red-700" />
            <h3 className="font-serif text-2xl">
              {wishlists.length === 1 ? `${profile.first_name}'s wishlist` : `${profile.first_name}'s wishlists`}
            </h3>
          </div>
          {wishlists.map((list) => (
            <Card key={list.slug} className="p-4 md:p-6 bg-white/50 border border-black/5 gap-4">
              <div className="flex items-baseline justify-between gap-3">
                <div className="min-w-0">
                  <h4 className="font-medium text-lg break-words">{list.title}</h4>
                  {list.groups && list.groups.length > 0 && (
                    <p className="text-xs text-gray-600">
                      Shared with you as their Secret Santa in {list.groups.map((g) => g.group_name).join(", ")}
                    </p>
                  )}
                </div>
                <Link href={`/w/${list.slug}`} className="text-sm text-gray-600 hover:text-black flex-shrink-0">
                  Open list
                </Link>
              </div>
              {list.items && list.items.length > 0 ? (
                <ul className="space-y-3">
                  {list.items.map((item) => (
                    <li key={item.id}>
                      <ItemCard item={item} budget={listBudget(list)} />
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-gray-500">Nothing on this list yet.</p>
              )}
            </Card>
          ))}
        </section>
      )}
    </div>
  )
}

// The budget to compare a list's prices with: only when every group it's shared with you in
// agrees on one
function listBudget(list: Wishlist): Budget | null {
  const budgets = (list.groups ?? []).map((g) => g.budget ?? null)
  const first = budgets[0]
  if (!first) return null
  return budgets.every((b) => b && b.amount_cents === first.amount_cents && b.currency === first.currency) ? first : null
}
