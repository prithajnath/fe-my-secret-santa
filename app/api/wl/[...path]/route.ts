import { NextResponse, type NextRequest } from "next/server"
import { cookies } from "next/headers"
import { refreshServerToken } from "@/lib/auth"
import { ACCESS_COOKIE, sessionCookie } from "@/lib/session"
import { slugFromPath, wishlistBackendFetch } from "@/lib/wishlist-server"
import { WISHLIST_SLUG_RE, WISHLIST_TOKEN_MAX_AGE, wishlistTokenCookie } from "@/lib/wishlist"

// The browser's only route to the wishlist API. It attaches the session's Bearer token and the
// list's edit token from httpOnly cookies, and keeps the edit-token cookie in step with the list:
// set on create, renewed on every edit, replaced when the edit link is reset, removed once the
// list is claimed or deleted.

type Params = { params: Promise<{ path: string[] }> }

export const GET = handle
export const POST = handle
export const PUT = handle
export const PATCH = handle
export const DELETE = handle

function isAllowedPath(parts: string[]): boolean {
  if (parts.length === 1 && parts[0] === "unfurl") return true
  if (parts.join("/") === "users/me/wishlists") return true
  if (parts[0] !== "wishlists") return false
  return parts.length === 1 || WISHLIST_SLUG_RE.test(parts[1])
}

async function handle(request: NextRequest, { params }: Params) {
  const parts = (await params).path
  if (!isAllowedPath(parts)) {
    return NextResponse.json({ success: false, error: { message: "Not found" } }, { status: 404 })
  }

  const method = request.method
  // These cookies authorize writes, so only this site's own pages may make them
  const fetchSite = request.headers.get("sec-fetch-site")
  if (method !== "GET" && fetchSite && fetchSite !== "same-origin") {
    return NextResponse.json({ success: false, error: { message: "Forbidden" } }, { status: 403 })
  }

  const path = parts.join("/")
  const body = method === "GET" ? undefined : await request.text()
  const init = { method, body, search: request.nextUrl.search }

  let result = await wishlistBackendFetch(path, init)
  const cookieStore = await cookies()
  // A stale access token: refresh it once (route handlers may set cookies) and retry
  if (result.status === 401 && cookieStore.get(ACCESS_COOKIE)?.value && (await refreshServerToken())) {
    result = await wishlistBackendFetch(path, { ...init, accessToken: cookieStore.get(ACCESS_COOKIE)?.value })
  }

  const response = new NextResponse(result.body, {
    status: result.status,
    headers: { "content-type": result.contentType ?? "application/json", "cache-control": "no-store" },
  })

  const ok = result.status >= 200 && result.status < 300
  const slug = slugFromPath(path)

  if (ok && method === "POST" && path === "wishlists") {
    // A new anonymous list: remember its edit token for this browser
    try {
      const data = JSON.parse(result.body)?.data
      if (data?.edit_token && WISHLIST_SLUG_RE.test(data.slug)) {
        response.cookies.set(wishlistTokenCookie(data.slug), data.edit_token, sessionCookie(WISHLIST_TOKEN_MAX_AGE))
      }
    } catch {
      // Not JSON; nothing to remember
    }
  } else if (slug && ok && method !== "GET") {
    const tokenCookie = wishlistTokenCookie(slug)
    const token = cookieStore.get(tokenCookie)?.value
    const action = parts[2]
    if (action === "edit-token") {
      // The edit link was reset: the old token is dead, so remember the new one
      try {
        const newToken = JSON.parse(result.body)?.data?.edit_token
        if (typeof newToken === "string") {
          response.cookies.set(tokenCookie, newToken, sessionCookie(WISHLIST_TOKEN_MAX_AGE))
        }
      } catch {
        // Not JSON; leave the cookie alone
      }
    } else if (action === "claim" || (method === "DELETE" && parts.length === 2)) {
      // The backend forgets the token once the list is claimed or deleted
      response.cookies.set(tokenCookie, "", { ...sessionCookie(0), expires: new Date(0) })
    } else if (token && action !== "report") {
      // Each edit pushes the list's expiry back, so keep the cookie alive as long
      response.cookies.set(tokenCookie, token, sessionCookie(WISHLIST_TOKEN_MAX_AGE))
    }
  }

  return response
}
