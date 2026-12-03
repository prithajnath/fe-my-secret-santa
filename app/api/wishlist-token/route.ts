import { NextResponse, type NextRequest } from "next/server"
import { cookies } from "next/headers"
import { sessionCookie } from "@/lib/session"
import { wishlistBackendFetch } from "@/lib/wishlist-server"
import { WISHLIST_SLUG_RE, WISHLIST_TOKEN_MAX_AGE, wishlistTokenCookie } from "@/lib/wishlist"

// The private edit link (/w/{slug}/edit#t=TOKEN) and this browser's edit-token cookie.
//   POST {slug, token}  stores a token from an edit link, if the backend accepts it
//   POST {slug}         returns this browser's token so the owner can copy their edit link again

function forbidden(request: NextRequest): boolean {
  const fetchSite = request.headers.get("sec-fetch-site")
  return !!fetchSite && fetchSite !== "same-origin"
}

function error(message: string, status: number) {
  return NextResponse.json({ success: false, error: { message } }, { status })
}

export async function POST(request: NextRequest) {
  if (forbidden(request)) return error("Forbidden", 403)

  let slug: unknown
  let token: unknown
  try {
    ;({ slug, token } = await request.json())
  } catch {
    return error("Invalid request", 400)
  }
  if (typeof slug !== "string" || !WISHLIST_SLUG_RE.test(slug)) return error("Invalid wishlist", 400)

  const cookieStore = await cookies()
  const name = wishlistTokenCookie(slug)

  if (token === undefined) {
    const current = cookieStore.get(name)?.value
    if (!current) return error("This browser doesn't have an edit link for this wishlist", 404)
    return NextResponse.json({ success: true, data: { token: current } })
  }

  if (typeof token !== "string" || token.length < 16 || token.length > 128) {
    return error("That edit link isn't valid", 400)
  }

  // Only keep tokens the backend accepts, checked with the token alone
  const result = await wishlistBackendFetch(`wishlists/${slug}/manage`, { accessToken: null, editToken: token })
  if (result.status !== 200) {
    return error("That edit link doesn't work. It may have expired, or the list was claimed.", 404)
  }
  const response = NextResponse.json({ success: true, data: { slug } })
  response.cookies.set(name, token, sessionCookie(WISHLIST_TOKEN_MAX_AGE))
  return response
}
