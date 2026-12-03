// Server-side wishlist calls. Used by the /api/wl route handler and by server components.
// The backend accepts either the owner's Bearer token or an anonymous list's edit token
// (X-Wishlist-Token); both live in httpOnly cookies, so the browser never handles them directly.
import { cookies } from "next/headers"
import type { ApiResponse, GroupListItem, ManagedWishlist, Wishlist } from "@/types"
import { ACCESS_COOKIE } from "./session"
import { serverFetch } from "./server-fetch"
import { WISHLIST_SLUG_RE, WISHLIST_TOKEN_COOKIE_PREFIX, wishlistTokenCookie } from "./wishlist"

const API_BASE = process.env.API_BASE_URL || "https://localhost:9100"

export interface BackendResult {
  status: number
  body: string
  contentType: string | null
}

// Calls the backend at /api/{path}. Sends the Bearer token (if signed in) and, for paths under
// wishlists/{slug}, that list's edit token. An expired or bad Bearer token makes the backend
// answer 401 even where the edit token alone would do, so that case is retried without it.
export async function wishlistBackendFetch(
  path: string,
  init: {
    method?: string
    body?: string
    search?: string
    // Override what the cookies hold; null sends none
    accessToken?: string | null
    editToken?: string | null
  } = {},
): Promise<BackendResult> {
  const cookieStore = await cookies()
  const accessToken = init.accessToken !== undefined ? init.accessToken : cookieStore.get(ACCESS_COOKIE)?.value
  const slug = slugFromPath(path)
  const editToken =
    init.editToken !== undefined ? init.editToken : slug ? cookieStore.get(wishlistTokenCookie(slug))?.value : undefined

  const send = async (bearer: string | null | undefined): Promise<BackendResult> => {
    const headers: Record<string, string> = { "Content-Type": "application/json", Accept: "application/json" }
    if (bearer) headers.Authorization = `Bearer ${bearer}`
    if (editToken) headers["X-Wishlist-Token"] = editToken
    const response = await serverFetch(`${API_BASE}/api/${path}${init.search ?? ""}`, {
      method: init.method ?? "GET",
      headers,
      body: init.body,
      cache: "no-store",
    })
    return { status: response.status, body: await response.text(), contentType: response.headers.get("content-type") }
  }

  const result = await send(accessToken)
  if (result.status === 401 && accessToken && editToken) return send(null)
  return result
}

// "wishlists/{slug}/..." -> slug, when it's a valid slug
export function slugFromPath(path: string): string | null {
  const [first, second] = path.split("/")
  return first === "wishlists" && second && WISHLIST_SLUG_RE.test(second) ? second : null
}

async function getJson<T>(path: string): Promise<T | null> {
  try {
    const result = await wishlistBackendFetch(path)
    if (result.status !== 200) return null
    const data = JSON.parse(result.body) as ApiResponse<T>
    return data.success ? data.data : null
  } catch {
    return null
  }
}

// The public view, or null if it's private, expired, deleted or missing. The owner's
// credentials are sent, so the owner can see their own private list here.
export function getPublicWishlist(slug: string): Promise<Wishlist | null> {
  if (!WISHLIST_SLUG_RE.test(slug)) return Promise.resolve(null)
  return getJson<Wishlist>(`wishlists/${slug}`)
}

// The owner view, or null if the visitor doesn't own the list
export function getManagedWishlist(slug: string): Promise<ManagedWishlist | null> {
  if (!WISHLIST_SLUG_RE.test(slug)) return Promise.resolve(null)
  return getJson<ManagedWishlist>(`wishlists/${slug}/manage`)
}

export function getMyWishlists(): Promise<Wishlist[] | null> {
  return getJson<Wishlist[]>("users/me/wishlists")
}

// The signed-in user's groups (for member avatars on wishlist cards)
export function getMyGroups(): Promise<GroupListItem[] | null> {
  return getJson<GroupListItem[]>("groups")
}

// Anonymous lists made in this browser: every list we hold an edit token for. Lists that were
// since claimed, deleted or purged drop out (the backend no longer accepts their token).
export async function getDeviceWishlists(): Promise<ManagedWishlist[]> {
  const cookieStore = await cookies()
  const slugs = cookieStore
    .getAll()
    .filter((c) => c.name.startsWith(WISHLIST_TOKEN_COOKIE_PREFIX))
    .map((c) => c.name.slice(WISHLIST_TOKEN_COOKIE_PREFIX.length))
    .filter((slug) => WISHLIST_SLUG_RE.test(slug))
    // A browser shouldn't hold many; don't let a stuffed cookie jar fan out into many calls
    .slice(0, 20)

  const lists = await Promise.all(
    slugs.map(async (slug) => {
      // Edit token only: a signed-in user's Bearer would make claimed lists show up here too
      const result = await wishlistBackendFetch(`wishlists/${slug}/manage`, { accessToken: null }).catch(() => null)
      if (result?.status !== 200) return null
      try {
        const data = JSON.parse(result.body) as ApiResponse<ManagedWishlist>
        return data.success && data.data.is_anonymous ? data.data : null
      } catch {
        return null
      }
    }),
  )
  return lists
    .filter((list): list is ManagedWishlist => list !== null)
    .sort((a, b) => b.updated_at.localeCompare(a.updated_at))
}

export async function hasEditToken(slug: string): Promise<boolean> {
  const cookieStore = await cookies()
  return !!cookieStore.get(wishlistTokenCookie(slug))?.value
}
