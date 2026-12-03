// Browser-side wishlist API. Every call goes through our /api/wl route handler, which adds the
// session and edit-token cookies, so nothing here handles tokens.
import type {
  CreatedWishlist,
  LinkPreview,
  ManagedWishlist,
  WishlistItem,
  WishlistReportReason,
  WishlistVisibility,
} from "@/types"

// Keeps the backend's machine-readable error code (anon_item_limit, duplicate_item, list_expired…)
export class WishlistApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code?: string,
    readonly details?: Record<string, unknown>,
  ) {
    super(message)
    this.name = "WishlistApiError"
  }
}

export function errorCode(error: unknown): string | undefined {
  return error instanceof WishlistApiError ? error.code : undefined
}

async function call<T>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  let response: Response
  try {
    response = await fetch(`/api/wl/${path}`, {
      method: init.method ?? "GET",
      headers: { "Content-Type": "application/json" },
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
      credentials: "same-origin",
    })
  } catch {
    throw new WishlistApiError("Couldn't reach the server. Check your connection and try again.", 0)
  }

  let data: { success?: boolean; data?: T; error?: { message?: string; code?: string; details?: Record<string, unknown> } | string }
  try {
    data = await response.json()
  } catch {
    throw new WishlistApiError(
      response.ok ? "Unexpected response from server" : `Server error (${response.status})`,
      response.status,
    )
  }

  if (!response.ok || !data.success) {
    const error = typeof data.error === "object" ? data.error : undefined
    const message =
      error?.message ??
      (typeof data.error === "string" ? data.error : undefined) ??
      (response.status === 401 ? "Your session has expired. Please log in again." : `Request failed (${response.status})`)
    throw new WishlistApiError(message, response.status, error?.code, error?.details)
  }
  return data.data as T
}

export type ItemFields = {
  title?: string
  note?: string | null
  image_url?: string | null
  price_cents?: number | null
  currency?: string | null
  artwork?: string | null
}

export const wishlistApi = {
  create(title: string, turnstileToken: string | null): Promise<CreatedWishlist> {
    return call("wishlists", { method: "POST", body: { title: title || undefined, turnstile_token: turnstileToken } })
  },

  manage(slug: string): Promise<ManagedWishlist> {
    return call(`wishlists/${slug}/manage`)
  },

  update(slug: string, changes: { title?: string; visibility?: WishlistVisibility }): Promise<ManagedWishlist> {
    return call(`wishlists/${slug}`, { method: "PATCH", body: changes })
  },

  remove(slug: string): Promise<{ deleted: true }> {
    return call(`wishlists/${slug}`, { method: "DELETE" })
  },

  unfurl(url: string): Promise<LinkPreview> {
    return call("unfurl", { method: "POST", body: { url } })
  },

  // Send only what the user changed; the backend fills the rest from the page
  addItem(slug: string, item: { url: string } & ItemFields): Promise<WishlistItem> {
    return call(`wishlists/${slug}/items`, { method: "POST", body: item })
  },

  updateItem(slug: string, id: number, changes: ItemFields): Promise<WishlistItem> {
    return call(`wishlists/${slug}/items/${id}`, { method: "PATCH", body: changes })
  },

  removeItem(slug: string, id: number): Promise<{ deleted: true }> {
    return call(`wishlists/${slug}/items/${id}`, { method: "DELETE" })
  },

  // ids must be every item on the list, exactly once
  reorder(slug: string, ids: number[]): Promise<ManagedWishlist> {
    return call(`wishlists/${slug}/items/order`, { method: "PUT", body: { ids } })
  },

  // Shows the list to the owner's Secret Santa in these groups. Replaces the current set; []
  // stops sharing. Accounts only.
  setSantaGroups(slug: string, groupIds: number[]): Promise<ManagedWishlist> {
    return call(`wishlists/${slug}/santa-groups`, { method: "PUT", body: { group_ids: groupIds } })
  },

  // Issues a new edit token; the old private edit link stops working. Our route handler stores
  // the new token in this browser's cookie.
  resetEditLink(slug: string): Promise<{ edit_token: string }> {
    return call(`wishlists/${slug}/edit-token`, { method: "POST" })
  },

  claim(slug: string): Promise<ManagedWishlist> {
    return call(`wishlists/${slug}/claim`, { method: "POST" })
  },

  report(slug: string, reason: WishlistReportReason, details: string): Promise<{ reported: true }> {
    return call(`wishlists/${slug}/report`, { method: "POST", body: { reason, details: details || undefined } })
  },
}

// Edit-link helpers (see app/api/wishlist-token/route.ts)
async function tokenCall(body: Record<string, string>): Promise<{ token?: string }> {
  const response = await fetch("/api/wishlist-token", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    credentials: "same-origin",
  })
  const data = await response.json().catch(() => null)
  if (!response.ok || !data?.success) {
    throw new WishlistApiError(data?.error?.message ?? "Something went wrong", response.status)
  }
  return data.data
}

export async function storeEditToken(slug: string, token: string): Promise<void> {
  await tokenCall({ slug, token })
}

export async function fetchEditToken(slug: string): Promise<string> {
  const { token } = await tokenCall({ slug })
  if (!token) throw new WishlistApiError("No edit link found", 404)
  return token
}

// The private edit link. Holds only the token, not the list's public slug
export function editLink(token: string): string {
  return `${window.location.origin}/e/${encodeURIComponent(token)}`
}

export function shareLink(slug: string): string {
  return `${window.location.origin}/w/${slug}`
}
