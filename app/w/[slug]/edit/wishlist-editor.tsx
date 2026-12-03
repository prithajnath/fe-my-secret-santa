"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import {
  AlertTriangle,
  Check,
  Clock,
  Copy,
  Eye,
  Gift,
  KeyRound,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import ItemCard from "@/components/wishlist/item-card"
import CopyShareLink, { copyText } from "@/components/wishlist/copy-share-link"
import { selectClass } from "@/components/wishlist/styles"
import { editLink, fetchEditToken, wishlistApi, WishlistApiError } from "@/lib/wishlist-api"
import { groupsApi } from "@/lib/api"
import { GroupAvatars, groupAccent } from "@/components/wishlist/santa-group-badge"
import {
  USER_MAX_ITEMS,
  VISIBILITY_OPTIONS,
  WISHLIST_TITLE_MAX,
  daysUntil,
  formatDate,
} from "@/lib/wishlist"
import type { GroupListItem, ManagedWishlist, WishlistItem, WishlistVisibility } from "@/types"
import { cn } from "@/lib/utils"
import AddItem from "./add-item"
import ItemForm from "./item-form"
import SortableItems from "./sortable-items"

// Sign-up and log-in both come back to the claim page, which moves the list to the new account
function claimLinks(slug: string) {
  const next = encodeURIComponent(`/w/${slug}/claim`)
  return { register: `/register?next=${next}`, login: `/login?next=${next}` }
}

export default function WishlistEditor({
  initial,
  signedIn,
  isNew,
}: {
  initial: ManagedWishlist
  signedIn: boolean
  isNew: boolean
}) {
  const [list, setList] = useState(initial)
  const [items, setItems] = useState<WishlistItem[]>(initial.items)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [notice, setNotice] = useState("")
  const slug = list.slug
  const expired = list.status === "expired"
  const full = items.length >= list.max_items

  // An edit link's token has done its job by now (it's in the cookie); keep it out of history
  useEffect(() => {
    if (window.location.hash.startsWith("#t=") || isNew) {
      window.history.replaceState(null, "", window.location.pathname)
    }
  }, [isNew])

  // Writes return the item or list; keep the list's expiry and counts fresh after item changes
  const refresh = async () => {
    try {
      const fresh = await wishlistApi.manage(slug)
      setList(fresh)
      setItems(fresh.items)
    } catch {
      // Keep what we have
    }
  }

  // Errors that change the page rather than one form
  const handleListError = (err: WishlistApiError): boolean => {
    if (err.code === "list_expired") {
      setList((l) => ({ ...l, status: "expired", claimable_until: (err.details?.claimable_until as string) ?? l.claimable_until }))
      return true
    }
    if (err.code === "anon_item_limit" || err.code === "item_limit") {
      refresh()
      return true
    }
    if (err.code === "not_found") {
      window.location.reload()
      return true
    }
    return false
  }

  const showError = (err: unknown) => {
    if (err instanceof WishlistApiError && handleListError(err)) return
    setNotice(err instanceof Error ? err.message : "Something went wrong")
  }

  // Shown straight away; put back if the server refuses
  const reorder = async (next: WishlistItem[]) => {
    const previous = items
    setItems(next)
    try {
      const fresh = await wishlistApi.reorder(slug, next.map((i) => i.id))
      setList(fresh)
      setItems(fresh.items)
    } catch (err) {
      setItems(previous)
      showError(err)
    }
  }

  const removeItem = async (item: WishlistItem) => {
    if (!window.confirm(`Remove "${item.title}" from your list?`)) return
    try {
      await wishlistApi.removeItem(slug, item.id)
      setItems((current) => current.filter((i) => i.id !== item.id))
      refresh()
    } catch (err) {
      showError(err)
    }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
        {signedIn ? (
          <Link href="/wishlists" className="text-gray-600 hover:text-black">
            ← My wishlists
          </Link>
        ) : (
          <span className="text-gray-600">Editing your wishlist</span>
        )}
        <Link href={`/w/${slug}`} className="inline-flex items-center gap-1.5 text-gray-600 hover:text-black">
          <Eye className="h-4 w-4" />
          See it as others do
        </Link>
      </div>

      <TitleEditor list={list} disabled={expired} onSaved={setList} onError={showError} />

      {notice && (
        <Card className="p-3 bg-red-50 border-red-200 text-sm text-red-800 flex-row items-center justify-between gap-3">
          {notice}
          <button type="button" onClick={() => setNotice("")} className="text-red-800 underline">
            Dismiss
          </button>
        </Card>
      )}

      {expired ? (
        <ExpiredBanner list={list} signedIn={signedIn} />
      ) : (
        list.is_anonymous && <AnonymousBanner list={list} signedIn={signedIn} isNew={isNew} />
      )}

      <Card className="p-4 md:p-5 bg-white/50 border border-black/5 gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:justify-between">
          <div className="space-y-1">
            <h2 className="font-medium">Share</h2>
            <p className="text-sm text-gray-600">{shareSummary(list)}</p>
          </div>
          {list.visibility !== "private" && <CopyShareLink slug={slug} title={list.title} />}
        </div>
        <VisibilityPicker list={list} disabled={expired} onSaved={setList} onError={showError} />
        {list.is_anonymous ? (
          <p className="text-sm text-gray-600 border-t border-black/5 pt-4">
            <Gift className="inline h-4 w-4 mr-1 -mt-0.5 text-red-700" />
            Want your Secret Santa to see it?{" "}
            {signedIn ? (
              <Link href={`/w/${slug}/claim`} className="underline hover:text-black">
                Save it to your account
              </Link>
            ) : (
              <Link href={claimLinks(slug).register} className="underline hover:text-black">
                Create a free account
              </Link>
            )}{" "}
            to show it to them in your groups.
          </p>
        ) : (
          <SantaGroupsPicker list={list} disabled={expired} onSaved={setList} onError={showError} />
        )}
      </Card>

      <Card className="p-4 md:p-5 bg-white/50 border border-black/5 gap-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-medium">Items</h2>
          <span className={`text-sm ${full ? "text-amber-700 font-medium" : "text-gray-600"}`}>
            {items.length} of {list.max_items}
          </span>
        </div>

        {expired ? null : full ? (
          <FullNotice list={list} signedIn={signedIn} />
        ) : (
          <>
            {list.is_anonymous && items.length >= list.max_items - 3 && (
              <p className="text-sm text-gray-700 flex items-start gap-2">
                <Sparkles className="h-4 w-4 mt-0.5 flex-shrink-0 text-red-700" />
                <span>
                  {list.max_items - items.length} left.{" "}
                  <Link href={claimLinks(slug).register} className="underline hover:text-black">
                    Create a free account
                  </Link>{" "}
                  to add up to {USER_MAX_ITEMS}.
                </span>
              </p>
            )}
            <AddItem
              slug={slug}
              onError={handleListError}
              onAdded={(item) => {
                setItems((current) => [...current, item])
                refresh()
              }}
            />
          </>
        )}

        {items.length > 0 && (
          <SortableItems
            items={items}
            // No dragging while an item's form is open: the form would move under the cursor
            disabled={expired || editingId !== null}
            onReorder={reorder}
            renderItem={(item) =>
                editingId === item.id ? (
                  <div className="rounded-xl border border-black/10 p-4">
                    <ItemForm
                      initial={{
                        title: item.title,
                        note: item.note,
                        price_cents: item.price_cents,
                        currency: item.currency,
                        image_display: item.image_url,
                        source_image_url: item.source_image_url ?? null,
                        artwork: item.artwork ?? null,
                      }}
                      titleRequired
                      submitLabel="Save"
                      submittingLabel="Saving..."
                      onCancel={() => setEditingId(null)}
                      onSubmit={async (changes) => {
                        if (Object.keys(changes).length === 0) {
                          setEditingId(null)
                          return
                        }
                        try {
                          const updated = await wishlistApi.updateItem(slug, item.id, changes)
                          setItems((current) => current.map((i) => (i.id === item.id ? updated : i)))
                          setEditingId(null)
                        } catch (err) {
                          if (err instanceof WishlistApiError && handleListError(err)) {
                            setEditingId(null)
                            return
                          }
                          throw err
                        }
                      }}
                    />
                  </div>
                ) : (
                  <ItemCard
                    item={item}
                    actions={
                      !expired && (
                        <div className="flex flex-wrap items-center gap-1 pt-1">
                          <Button size="sm" variant="ghost" className="h-7 px-2 gap-1" onClick={() => setEditingId(item.id)}>
                            <Pencil className="h-3.5 w-3.5" />
                            Edit
                          </Button>
                          <Button size="sm" variant="ghost" className="h-7 px-2 gap-1 text-red-700" onClick={() => removeItem(item)}>
                            <Trash2 className="h-3.5 w-3.5" />
                            Remove
                          </Button>
                        </div>
                      )
                    }
                  />
                )
            }
          />
        )}
      </Card>

      <DeleteList slug={slug} signedIn={signedIn} />
    </div>
  )
}

function TitleEditor({
  list,
  disabled,
  onSaved,
  onError,
}: {
  list: ManagedWishlist
  disabled: boolean
  onSaved: (list: ManagedWishlist) => void
  onError: (err: unknown) => void
}) {
  const [editing, setEditing] = useState(false)
  const [value, setValue] = useState(list.title)
  const [saving, setSaving] = useState(false)

  const save = async () => {
    const title = value.trim()
    if (!title || title === list.title) {
      setValue(list.title)
      setEditing(false)
      return
    }
    setSaving(true)
    try {
      onSaved(await wishlistApi.update(list.slug, { title }))
      setEditing(false)
    } catch (err) {
      onError(err)
    } finally {
      setSaving(false)
    }
  }

  if (editing) {
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault()
          save()
        }}
        className="flex gap-2"
      >
        <Input
          aria-label="List name"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              setValue(list.title)
              setEditing(false)
            }
          }}
          maxLength={WISHLIST_TITLE_MAX}
          autoFocus
          className="text-lg h-11"
        />
        <Button type="submit" className="h-11" disabled={saving}>
          {saving ? "Saving..." : "Save"}
        </Button>
      </form>
    )
  }

  return (
    <div className="flex items-start gap-2">
      <h1 className="font-serif text-4xl md:text-5xl font-light break-words min-w-0">{list.title}</h1>
      {!disabled && (
        <Button size="icon-sm" variant="ghost" className="mt-2 flex-shrink-0" aria-label="Rename list" onClick={() => setEditing(true)}>
          <Pencil className="h-4 w-4" />
        </Button>
      )}
    </div>
  )
}

function VisibilityPicker({
  list,
  disabled,
  onSaved,
  onError,
}: {
  list: ManagedWishlist
  disabled: boolean
  onSaved: (list: ManagedWishlist) => void
  onError: (err: unknown) => void
}) {
  const [saving, setSaving] = useState(false)
  const current = VISIBILITY_OPTIONS.find((o) => o.value === list.visibility)

  const change = async (visibility: WishlistVisibility) => {
    setSaving(true)
    try {
      onSaved(await wishlistApi.update(list.slug, { visibility }))
    } catch (err) {
      onError(err)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-1.5">
      <label htmlFor="wishlist-visibility" className="block text-sm font-medium">
        Who can see it
      </label>
      <select
        id="wishlist-visibility"
        value={list.visibility}
        onChange={(e) => change(e.target.value as WishlistVisibility)}
        disabled={disabled || saving}
        className={cn(selectClass, "sm:max-w-xs")}
      >
        {VISIBILITY_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {current && <p className="text-xs text-gray-600">{current.description}</p>}
    </div>
  )
}

function joinNames(names: string[]): string {
  if (names.length <= 1) return names[0] ?? ""
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`
}

function shareSummary(list: ManagedWishlist): string {
  const santaGroups = list.santa_groups ?? []
  if (list.visibility === "link") {
    return santaGroups.length
      ? "Anyone with the link can see this list, including your Secret Santa. Nobody can edit it but you."
      : "Anyone with the link can see this list. They can't edit it."
  }
  if (!santaGroups.length) return "Only you can see this list right now."
  return `Private: only you and your Secret Santa in ${joinNames(santaGroups.map((g) => g.group_name))} can see it.`
}

// Shows an account's list to the owner's Secret Santa in chosen groups, even when it's private.
// The santa is whoever drew the owner in that group's latest draw; we never say who.
function SantaGroupsPicker({
  list,
  disabled,
  onSaved,
  onError,
}: {
  list: ManagedWishlist
  disabled: boolean
  onSaved: (list: ManagedWishlist) => void
  onError: (err: unknown) => void
}) {
  const [groups, setGroups] = useState<GroupListItem[] | null>(null)
  const [loadError, setLoadError] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const shared = list.santa_groups ?? []
  const sharedIds = new Set(shared.map((g) => g.group_id))

  useEffect(() => {
    groupsApi
      .list()
      .then(setGroups)
      .catch(() => setLoadError(true))
  }, [])

  const toggle = async (groupId: number, on: boolean) => {
    const next = new Set(sharedIds)
    if (on) next.add(groupId)
    else next.delete(groupId)
    setError("")
    setSaving(true)
    try {
      onSaved(await wishlistApi.setSantaGroups(list.slug, [...next]))
    } catch (err) {
      if (err instanceof WishlistApiError && err.code === "not_a_member") {
        setError("You're no longer in that group.")
        groupsApi.list().then(setGroups).catch(() => {})
      } else {
        onError(err)
      }
    } finally {
      setSaving(false)
    }
  }

  // Groups the list is shared in come first, even if the group list hasn't loaded
  const byId = new Map((groups ?? []).map((g) => [g.id, g]))
  const rows = [
    ...shared.map((g) => ({ id: g.group_id, name: g.group_name })),
    ...(groups ?? []).filter((g) => !sharedIds.has(g.id)).map((g) => ({ id: g.id, name: g.name })),
  ]

  return (
    <fieldset className="space-y-2 border-t border-black/5 pt-4" disabled={disabled || saving}>
      <legend className="text-sm font-medium flex items-center gap-1.5">
        <Gift className="h-4 w-4 text-red-700" />
        Show to my Secret Santa in…
      </legend>
      <p className="text-xs text-gray-600">
        Tap a group to show it to the person who drew you there, even if the list is private. Other members don&apos;t
        see it, and you won&apos;t find out who it is.
      </p>
      {rows.length === 0 ? (
        <p className="text-sm text-gray-600">
          {loadError ? (
            "Your groups couldn't be loaded. Refresh to try again."
          ) : groups === null ? (
            "Loading your groups…"
          ) : (
            <>
              You&apos;re not in any groups yet.{" "}
              <Link href="/groups" className="underline hover:text-black">
                Join or create one
              </Link>
              .
            </>
          )}
        </p>
      ) : (
        <ul className="flex flex-wrap gap-2">
          {rows.map((group) => {
            const entry = shared.find((g) => g.group_id === group.id)
            const info = byId.get(group.id)
            return (
              <li key={group.id}>
                {/* Same faces and colour as the group's badge on My wishlists. The pill itself is the
                    toggle: it fills with the group's colour when shared */}
                <button
                  type="button"
                  aria-pressed={!!entry}
                  onClick={() => toggle(group.id, !entry)}
                  className={cn(
                    "flex items-center gap-2.5 rounded-2xl border py-1.5 pl-1.5 pr-3 text-left text-sm transition-colors",
                    "focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:opacity-60",
                    entry
                      ? cn(groupAccent(group.id), !entry.drawn && "border-dashed")
                      : "border-black/10 text-gray-700 hover:bg-black/5",
                  )}
                >
                  <GroupAvatars avatars={info?.member_avatars ?? []} memberCount={info?.member_count ?? 0} />
                  <span className="leading-tight">
                    <span className="font-medium">{group.name}</span>
                    {entry && (
                      <span className="block text-xs opacity-80">
                        {entry.drawn ? "Your Secret Santa here can see it" : "They'll see it once names are drawn"}
                      </span>
                    )}
                  </span>
                  {entry ? (
                    <Check className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
                  ) : (
                    <Plus className="h-4 w-4 flex-shrink-0 opacity-60" aria-hidden="true" />
                  )}
                </button>
              </li>
            )
          })}
        </ul>
      )}
      {error && <p className="text-sm text-red-700">{error}</p>}
    </fieldset>
  )
}

// Anonymous lists: when they expire, the private edit link, and the way to keep them
function AnonymousBanner({ list, signedIn, isNew }: { list: ManagedWishlist; signedIn: boolean; isNew: boolean }) {
  const links = claimLinks(list.slug)
  const expiresIn = list.expires_at ? daysUntil(list.expires_at) : null
  const soon = expiresIn !== null && expiresIn <= 7

  return (
    <Card className={`p-4 md:p-5 gap-3 ${soon ? "bg-amber-50 border-amber-200" : "bg-blue-50 border-blue-200"}`}>
      <div className="flex gap-3">
        <Clock className={`h-5 w-5 flex-shrink-0 mt-0.5 ${soon ? "text-amber-700" : "text-blue-700"}`} />
        <div className="space-y-2 text-sm">
          <p className={soon ? "text-amber-900" : "text-blue-900"}>
            {list.expires_at && (
              <>
                <strong>This list will be deleted on {formatDate(list.expires_at)}</strong> unless you edit it again. Lists
                without an account last 30 days after the last edit.{" "}
              </>
            )}
            {signedIn
              ? "Save it to your account to keep it for good and add up to 50 items."
              : "Create a free account to keep it for good and add up to 50 items."}
          </p>
          <div className="flex flex-wrap gap-2">
            {signedIn ? (
              <Link href={`/w/${list.slug}/claim`}>
                <Button size="sm">Save to my account</Button>
              </Link>
            ) : (
              <>
                <Link href={links.register}>
                  <Button size="sm">Create an account</Button>
                </Link>
                <Link href={links.login}>
                  <Button size="sm" variant="outline" className="bg-transparent">
                    Log in
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
      <EditLinkBox slug={list.slug} highlight={isNew} />
    </Card>
  )
}

// The only way back to an anonymous list from another browser
function EditLinkBox({ slug, highlight }: { slug: string; highlight: boolean }) {
  const [link, setLink] = useState<string | null>(null)
  const [error, setError] = useState("")
  const [copied, setCopied] = useState(false)

  const [resetting, setResetting] = useState(false)

  const reveal = async () => {
    setError("")
    try {
      setLink(editLink(await fetchEditToken(slug)))
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't load your edit link")
    }
  }

  const reset = async () => {
    if (
      !window.confirm(
        "Make a new edit link? The old one stops working straight away, on every device. Your share link doesn't change.",
      )
    )
      return
    setError("")
    setResetting(true)
    try {
      const { edit_token } = await wishlistApi.resetEditLink(slug)
      setLink(editLink(edit_token))
      setCopied(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't reset your edit link")
    } finally {
      setResetting(false)
    }
  }

  useEffect(() => {
    if (highlight) reveal()
    // Only on first render of a brand-new list
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="rounded-lg border border-black/10 bg-white/70 p-3 space-y-2">
      <p className="text-sm font-medium flex items-center gap-1.5">
        <KeyRound className="h-4 w-4 text-gray-600" />
        Your private edit link
      </p>
      <p className="text-xs text-gray-600">
        Bookmark this to edit your list later, on any device. Anyone with it can edit your list, so don&apos;t share it:
        use the share link above instead. If it gets out, reset it.
      </p>
      {link ? (
        <div className="flex gap-2">
          <Input readOnly value={link} onFocus={(e) => e.target.select()} className="font-mono text-xs" aria-label="Private edit link" />
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="h-9 gap-1.5 bg-transparent"
            onClick={async () => {
              if (await copyText(link)) {
                setCopied(true)
                setTimeout(() => setCopied(false), 2000)
              }
            }}
          >
            {copied ? <Check className="h-4 w-4 text-green-600" /> : <Copy className="h-4 w-4" />}
            {copied ? "Copied" : "Copy"}
          </Button>
        </div>
      ) : (
        <Button type="button" size="sm" variant="outline" className="bg-transparent" onClick={reveal}>
          Show edit link
        </Button>
      )}
      <button
        type="button"
        onClick={reset}
        disabled={resetting}
        className="block text-xs text-gray-600 underline hover:text-black disabled:opacity-50"
      >
        {resetting ? "Resetting..." : "Reset edit link"}
      </button>
      {error && <p className="text-xs text-red-700">{error}</p>}
    </div>
  )
}

function ExpiredBanner({ list, signedIn }: { list: ManagedWishlist; signedIn: boolean }) {
  const links = claimLinks(list.slug)
  return (
    <Card className="p-4 md:p-5 bg-amber-50 border-amber-200 gap-3">
      <div className="flex gap-3">
        <AlertTriangle className="h-5 w-5 flex-shrink-0 mt-0.5 text-amber-700" />
        <div className="space-y-2 text-sm text-amber-900">
          <p>
            <strong>This list has expired</strong>, so nobody else can see it and it can&apos;t be changed.
            {list.claimable_until && <> You can still keep it until {formatDate(list.claimable_until)}.</>}
          </p>
          <div className="flex flex-wrap gap-2">
            {signedIn ? (
              <Link href={`/w/${list.slug}/claim`}>
                <Button size="sm">Save to my account</Button>
              </Link>
            ) : (
              <>
                <Link href={links.register}>
                  <Button size="sm">Create an account to keep it</Button>
                </Link>
                <Link href={links.login}>
                  <Button size="sm" variant="outline" className="bg-transparent">
                    Log in
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </Card>
  )
}

function FullNotice({ list, signedIn }: { list: ManagedWishlist; signedIn: boolean }) {
  if (!list.is_anonymous) {
    return <p className="text-sm text-gray-700">This list is full. Remove something to add more, or start another list.</p>
  }
  const links = claimLinks(list.slug)
  return (
    <div className="rounded-lg border border-red-200 bg-red-50 p-4 space-y-3">
      <p className="text-sm text-red-900">
        <strong>You&apos;ve reached {list.max_items} items.</strong>{" "}
        {signedIn ? "Save this list to your account" : "Create a free account"} to add up to {USER_MAX_ITEMS}. Your
        list and its share link stay the same.
      </p>
      <div className="flex flex-wrap gap-2">
        {signedIn ? (
          <Link href={`/w/${list.slug}/claim`}>
            <Button size="sm">Save to my account</Button>
          </Link>
        ) : (
          <>
            <Link href={links.register}>
              <Button size="sm">Create an account to add more</Button>
            </Link>
            <Link href={links.login}>
              <Button size="sm" variant="outline" className="bg-transparent">
                Log in
              </Button>
            </Link>
          </>
        )}
      </div>
    </div>
  )
}

function DeleteList({ slug, signedIn }: { slug: string; signedIn: boolean }) {
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState("")

  const handleDelete = async () => {
    if (!window.confirm("Delete this wishlist? Its share link will stop working.")) return
    setDeleting(true)
    setError("")
    try {
      await wishlistApi.remove(slug)
      window.location.assign(signedIn ? "/wishlists" : "/wishlist/new")
    } catch (err) {
      setDeleting(false)
      setError(err instanceof Error ? err.message : "Couldn't delete the list")
    }
  }

  return (
    <div className="border-t border-black/5 pt-6 space-y-2">
      <Button variant="ghost" className="text-red-700 gap-1.5 px-2" onClick={handleDelete} disabled={deleting}>
        <Trash2 className="h-4 w-4" />
        {deleting ? "Deleting..." : "Delete this list"}
      </Button>
      {error && <p className="text-sm text-red-700">{error}</p>}
    </div>
  )
}
