// Wishlist helpers shared by server and client code
import type { Budget } from "@/types"

// Same rule as the backend's slugs
export const WISHLIST_SLUG_RE = /^[A-Za-z0-9]{10,16}$/

// The httpOnly cookie holding an anonymous list's edit token. One per list.
export const WISHLIST_TOKEN_COOKIE_PREFIX = "wl_"
export function wishlistTokenCookie(slug: string): string {
  return `${WISHLIST_TOKEN_COOKIE_PREFIX}${slug}`
}
// Lists live 30 days after the last edit plus a 7-day grace period; every write renews the cookie
export const WISHLIST_TOKEN_MAX_AGE = 60 * 60 * 24 * 60

// Same limits as the backend
export const WISHLIST_TITLE_MAX = 80
export const ITEM_TITLE_MAX = 120
export const ITEM_NOTE_MAX = 500
export const REPORT_DETAILS_MAX = 1000
export const ANON_MAX_ITEMS = 10
export const USER_MAX_ITEMS = 50

// Currencies offered in the price picker. The backend accepts any ISO code, so an item
// unfurled in another currency keeps it (see priceCurrencyOptions)
export const PRICE_CURRENCIES = ["USD", "CAD", "GBP", "EUR", "INR", "AUD", "JPY", "NZD", "MXN", "SGD"]

export function priceCurrencyOptions(current: string | null | undefined): string[] {
  return current && !PRICE_CURRENCIES.includes(current) ? [current, ...PRICE_CURRENCIES] : PRICE_CURRENCIES
}

// Digits after the decimal point in a currency's minor unit: 2 for USD, 0 for JPY
export function minorUnitDigits(currency: string): number {
  try {
    return new Intl.NumberFormat("en", { style: "currency", currency }).resolvedOptions().maximumFractionDigits ?? 2
  } catch {
    return 2
  }
}

// "$25", "£12.50", "¥3,000"
export function formatPrice(priceCents: number, currency: string): string {
  const digits = minorUnitDigits(currency)
  const amount = priceCents / 10 ** digits
  try {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency,
      // Hide ".00" on whole amounts
      minimumFractionDigits: Number.isInteger(amount) ? 0 : digits,
      maximumFractionDigits: digits,
    }).format(amount)
  } catch {
    return `${amount} ${currency}`
  }
}

// The price field's text for an existing price: 2500 USD -> "25", 1250 USD -> "12.50"
export function priceInputValue(priceCents: number | null | undefined, currency: string | null | undefined): string {
  if (priceCents == null || !currency) return ""
  const digits = minorUnitDigits(currency)
  const amount = priceCents / 10 ** digits
  return Number.isInteger(amount) ? String(amount) : amount.toFixed(digits)
}

const MAX_PRICE = 1_000_000

// What the user typed as a price, in minor units. Empty means no price.
// Throws with a message for the form when it isn't a valid amount
export function parsePriceInput(amount: string, currency: string): number | null {
  if (!amount.trim()) return null
  const digits = minorUnitDigits(currency)
  const message = digits
    ? "Enter the price as a number, like 25 or 25.50"
    : "Enter the price as a whole number, like 3000"

  let cleaned = amount.replace(/[\s$£€₹¥]/g, "")
  // Commas only as thousands separators. A decimal comma ("25,50") must not become 2550
  if (cleaned.includes(",")) {
    if (!/^\d{1,3}(,\d{3})+(\.\d*)?$/.test(cleaned)) throw new Error(message)
    cleaned = cleaned.replace(/,/g, "")
  }
  const pattern = digits ? new RegExp(`^(\\d+(\\.\\d{0,${digits}})?|\\.\\d{1,${digits}})$`) : /^\d+$/
  if (!pattern.test(cleaned)) throw new Error(message)

  const minor = Math.round(Number(cleaned) * 10 ** digits)
  if (minor < 1) throw new Error("The price must be more than 0")
  if (minor / 10 ** digits > MAX_PRICE) throw new Error(`The price can be at most ${MAX_PRICE.toLocaleString()}`)
  return minor
}

// Compares an item's price with a group's gift budget. null when they can't be compared
// (no price, no budget, or different currencies)
export function budgetFit(
  item: { price_cents: number | null; currency: string | null },
  budget: Budget | null | undefined,
): "within" | "over" | null {
  if (!budget || item.price_cents == null || item.currency !== budget.currency) return null
  return item.price_cents <= budget.amount_cents ? "within" : "over"
}

// "example.com" from a link, for display
export function linkDomain(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "")
  } catch {
    return url
  }
}

// "in 5 days", "tomorrow", "today"
export function daysUntil(iso: string, now = Date.now()): number {
  return Math.ceil((new Date(iso).getTime() - now) / (24 * 60 * 60 * 1000))
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })
}

export const VISIBILITY_OPTIONS = [
  { value: "link", label: "Anyone with the link", description: "Share the link with whoever you like" },
  { value: "private", label: "Private", description: "Hidden from everyone else, except a Secret Santa you show it to below" },
] as const
