import { differenceInCalendarDays, differenceInDays, format, formatDistanceToNowStrict } from "date-fns"

// A draw older than this is from a previous season: the pairs are stale and the admin should draw again
export const STALE_AFTER_DAYS = 60

export interface DrawAge {
  // "today", "yesterday", "3 days ago", "4 years ago"
  ago: string
  // "December 5th, 2022", for tooltips
  fullDate: string
  stale: boolean
}

// How long ago names were drawn. Relative rather than a date, since a bare "Dec 5" doesn't say which year
export function drawAge(drawnAt?: string | null, now = new Date()): DrawAge | null {
  if (!drawnAt) return null
  const date = new Date(drawnAt)
  if (Number.isNaN(date.getTime())) return null
  const days = differenceInCalendarDays(now, date)
  const ago =
    days <= 0
      ? "today"
      : days === 1
        ? "yesterday"
        : formatDistanceToNowStrict(date, { addSuffix: true, roundingMethod: "floor" })
  return { ago, fullDate: format(date, "PPP"), stale: differenceInDays(now, date) > STALE_AFTER_DAYS }
}
