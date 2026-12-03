import { NextResponse, type NextRequest } from "next/server"
import { sessionCookie } from "@/lib/session"
import { wishlistBackendFetch } from "@/lib/wishlist-server"
import { WISHLIST_SLUG_RE, WISHLIST_TOKEN_MAX_AGE, wishlistTokenCookie } from "@/lib/wishlist"

// A private edit link: /e/{edit_token}. Looks the list up by its token, keeps the token in this
// browser's httpOnly cookie, and redirects to the editor before anything renders, so the secret
// doesn't stay in the address bar or leak through the Referer header.

const TOKEN_RE = /^[A-Za-z0-9_-]{16,128}$/

function redirect(request: NextRequest, path: string) {
  const response = NextResponse.redirect(new URL(path, request.url), 303)
  response.headers.set("Referrer-Policy", "no-referrer")
  response.headers.set("Cache-Control", "no-store")
  return response
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  if (!TOKEN_RE.test(token)) return redirect(request, "/wishlist/edit-link?error=invalid")

  let slug: string | null = null
  let status = 0
  try {
    // The token alone: a signed-in visitor's session has nothing to do with this link
    const result = await wishlistBackendFetch("wishlists/by-edit-token", { accessToken: null, editToken: token })
    status = result.status
    if (status === 200) {
      const candidate = JSON.parse(result.body)?.data?.slug
      if (typeof candidate === "string" && WISHLIST_SLUG_RE.test(candidate)) slug = candidate
    }
  } catch {
    status = 0
  }

  if (!slug) {
    const error = status === 429 ? "rate_limited" : status === 404 ? "invalid" : "unavailable"
    return redirect(request, `/wishlist/edit-link?error=${error}`)
  }

  const response = redirect(request, `/w/${slug}/edit`)
  response.cookies.set(wishlistTokenCookie(slug), token, sessionCookie(WISHLIST_TOKEN_MAX_AGE))
  return response
}
