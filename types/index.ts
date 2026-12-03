export interface ApiResponse<T> {
  success: boolean
  data: T
}

export interface ApiError {
  success: false
  error: string
  message?: string
}

// ==================== User Types ====================
export interface User {
  id: number
  username: string
  email: string
  first_name: string
  last_name: string
  avatar_url?: string
  admin?: boolean
}

export interface UserProfile extends User {
  hint?: string
  // Composed display string of address_components (or legacy free text)
  address?: string
  address_components?: AddressComponents | null
  // True once the backend has coordinates for the address
  address_verified?: boolean
  created_at: string
}

export interface PublicUserProfile {
  id: number
  username: string
  first_name: string
  last_name: string
  avatar_url?: string
  hint?: string
  address?: string
  address_components?: AddressComponents | null
}

// ==================== Address Types ====================
export interface AddressComponents {
  address_line1: string
  address_line2?: string | null
  city: string
  // 2-letter US state code
  state: string
  zip: string
}

// What PUT /users/me accepts. Coordinates come from a picked suggestion; omit them for manual
// entry and the backend geocodes the address later.
export interface AddressInput extends AddressComponents {
  lat?: number
  lon?: number
}

export interface AddressSuggestion {
  place_id: string
  label: string
  address_line1: string
  city: string
  state: string
  zip: string
  lat: number
  lon: number
  result_type: string
}

// ==================== Auth Types ====================
export interface AuthTokens {
  access_token: string
  refresh_token: string
}

export interface LoginResponse extends AuthTokens {
  user: User
}

export interface RegisterResponse extends AuthTokens {
  user: User
}

export interface OAuthUser extends User {
  is_new_user?: boolean
}

export interface OAuthResponse extends AuthTokens {
  user: OAuthUser
}

// ==================== Group Types ====================
export type BudgetCurrency = "USD" | "CAD" | "GBP" | "EUR" | "INR" | "AUD"

// Spending limit per gift. amount_cents is in the currency's minor unit (cents, pence, paise)
export interface Budget {
  amount_cents: number
  currency: BudgetCurrency
}

export interface GroupListItem {
  id: number
  name: string
  member_count: number
  is_admin: boolean
  reveal_latest_pairs: boolean
  created_at: string
  member_avatars?: string[]
  // null when the group has no budget (absent on older backends)
  budget?: Budget | null
  // Latest draw, or null if names haven't been drawn (absent on older backends)
  pairs_drawn_at?: string | null
  // Whether the viewer is part of the draw (absent on older backends)
  participating?: boolean
  draw_status?: "none" | "in_progress" | "done"
}

export interface GroupMember {
  user_id: number
  username: string
  first_name: string
  last_name: string
  avatar_url?: string
  is_admin: boolean
  participating: boolean
}

export interface GroupDetail {
  id: number
  name: string
  member_count: number
  reveal_latest_pairs: boolean
  created_at: string
  members: GroupMember[]
  // null when the group has no budget (absent on older backends)
  budget?: Budget | null
}

// ==================== Map Types ====================
export interface MapLocation {
  lat: number
  lon: number
  // "approximate" is snapped to a ~5 km grid; only the viewer's own giftee is "exact"
  precision: "approximate" | "exact"
  // From the member's verified address; may be absent on older backends
  city?: string
  state?: string
}

export interface MapMember {
  user_id: number
  username: string
  first_name: string
  last_name: string
  avatar_url?: string
  is_me: boolean
  is_my_giftee: boolean
  location: MapLocation | null
  // Only present on the viewer's own entry
  location_unavailable_reason?: "opted_out" | "no_verified_address" | "outside_us" | null
}

export interface GroupMap {
  // The viewer's own opt-in for this group
  show_on_map: boolean
  // True if anyone in the group has a non-US address (the map is US-only). Never says who.
  has_non_us_members?: boolean
  members: MapMember[]
}

// ==================== Message Types ====================
export interface MessageSender {
  id: number
  username: string
  first_name: string
  avatar_url?: string
}

export interface GroupMessage {
  id: number
  text: string
  created_at: string
  is_own_message: boolean
  sender: MessageSender
}

export interface PairMessage {
  id: number
  text: string
  created_at: string
  direction: "sent" | "received"
}

// ==================== Inbox Types ====================
export interface InboxSummary {
  groups: { group_id: number; unread: number; last_message_at: string | null }[]
  pairs: { channel_id: string; unread: number; last_message_at: string | null }[]
}

// ==================== Santa Types ====================
export interface SantaRelationship {
  channel_id: string
  group_id: number
  group_name: string
  reveal_enabled?: boolean
  budget?: Budget | null
}

export interface SanteeRelationship {
  channel_id: string
  group_id: number
  group_name: string
  budget?: Budget | null
  // Lists this santee shared with their santa in this group (absent on older backends)
  wishlists?: Wishlist[]
  santee: {
    username: string
    first_name: string
    last_name: string
    avatar_url?: string
  }
}

export interface SantaData {
  santas: SantaRelationship[]
  santees: SanteeRelationship[]
}

export interface RevealData {
  secret_santa_username: string
  secret_santa: {
    username: string
    first_name: string
    last_name: string
    avatar_url?: string
  }
  // Up to 10 random group members (may repeat), for the reveal spin
  decoy_usernames: string[]
}

// ==================== Issue Types ====================
export interface IssueResponse {
  issue_id: number
  message: string
}

// ==================== Invite Types ====================
export interface InviteAcceptResponse {
  message: string
  group_id: number
  is_admin: boolean
}

// ==================== Wishlist Types ====================
// Separately from this, an account's list can be shown to the owner's Secret Santa in chosen
// groups (santa_groups), even when it's private
export type WishlistVisibility = "private" | "link"

// A group the owner shows the list to their Secret Santa in. drawn=false: names aren't drawn yet,
// so nobody sees it until they are. Never says who the santa is.
export interface WishlistSantaGroup {
  group_id: number
  group_name: string
  drawn: boolean
}

// On lists shared with you as someone's santa: the groups you're their santa in
export interface WishlistSharedGroup {
  group_id: number
  group_name: string
  budget?: Budget | null
}
export type UnfurlStatus = "ok" | "partial" | "blocked"

export interface WishlistItem {
  id: number
  url: string
  // Plain text, not HTML-escaped by the backend
  title: string
  note: string | null
  // Already our signed image-proxy URLs; use directly in <img>
  image_url: string | null
  favicon_url: string | null
  // In the currency's minor unit (whole yen for JPY)
  price_cents: number | null
  // Any 3-letter ISO code
  currency: string | null
  site_name: string
  position: number
  unfurl_status: UnfurlStatus
  created_at: string
  updated_at: string
  // Built-in illustration name (components/wishlist/artwork.ts), shown when there's no image
  artwork?: string | null
  // Manage view only: the shop's own image URL, for the edit form
  source_image_url?: string | null
}

export interface WishlistOwner {
  username: string
  first_name: string
  avatar_url?: string | null
}

export interface Wishlist {
  slug: string
  title: string
  visibility: WishlistVisibility
  // null for anonymous lists
  owner: WishlistOwner | null
  item_count: number
  // Only anonymous lists expire
  expires_at: string | null
  created_at: string
  updated_at: string
  // Absent on GET /users/me/wishlists
  items?: WishlistItem[]
  // Owner views only (manage, /users/me/wishlists)
  santa_groups?: WishlistSantaGroup[]
  // Lists shared with the caller as the owner's santa (/users/{username}/wishlists, /santa)
  groups?: WishlistSharedGroup[]
}

// GET /wishlists/{slug}/manage and every write response
export interface ManagedWishlist extends Wishlist {
  items: WishlistItem[]
  santa_groups: WishlistSantaGroup[]
  is_anonymous: boolean
  // "expired" lists are in their grace period: readable here, claimable, but not writable
  status: "active" | "expired"
  claimable_until: string | null
  max_items: number
}

export interface CreatedWishlist {
  slug: string
  // null when created by a signed-in user
  edit_token: string | null
  wishlist: ManagedWishlist
}

export interface LinkPreview {
  title: string | null
  image_url: string | null
  source_image_url: string | null
  price_cents: number | null
  currency: string | null
  site_name: string | null
  favicon_url: string | null
  description: string | null
  final_url: string | null
  unfurl_status: UnfurlStatus
}

export type WishlistReportReason = "spam" | "scam" | "offensive" | "other"
