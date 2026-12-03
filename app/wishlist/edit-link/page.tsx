import type { Metadata } from "next"
import Link from "next/link"
import { KeyRound } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"

export const metadata: Metadata = {
  title: "Edit link · My Secret Santa",
  robots: { index: false, follow: false },
}

const MESSAGES: Record<string, string> = {
  invalid:
    "This edit link doesn't work any more. It may have been reset, the list may have been saved to an account, or the list expired.",
  rate_limited: "Too many edit links were opened from this network. Please try again in a little while.",
  unavailable: "We couldn't open this edit link right now. Please try again in a moment.",
}

// Where /e/{token} sends people when the link can't be used
export default async function EditLinkErrorPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams
  return (
    <div className="max-w-md mx-auto">
      <Card className="p-8 bg-white/50 border border-black/5 text-center gap-3">
        <KeyRound className="h-10 w-10 mx-auto text-gray-400" />
        <h1 className="font-serif text-2xl">Edit link not working</h1>
        <p className="text-gray-600">{MESSAGES[error ?? ""] ?? MESSAGES.invalid}</p>
        <p className="text-sm text-gray-600">If you saved the list to your account, log in to edit it.</p>
        <div className="flex flex-col sm:flex-row gap-2 justify-center pt-2">
          <Link href="/login?next=%2Fwishlists">
            <Button className="w-full">Log in</Button>
          </Link>
          <Link href="/wishlists">
            <Button variant="outline" className="w-full bg-transparent">
              My wishlists
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  )
}
