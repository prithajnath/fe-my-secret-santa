"use client"

import { useState } from "react"
import { Check, Copy } from "lucide-react"
import { Button } from "@/components/ui/button"
import { shareLink } from "@/lib/wishlist-api"

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}

// Copies the public /w/{slug} link, or opens the share sheet on phones
export default function CopyShareLink({ slug, title }: { slug: string; title?: string }) {
  const [copied, setCopied] = useState(false)

  const handleClick = async () => {
    const url = shareLink(slug)
    if (title && typeof navigator.share === "function" && window.matchMedia("(pointer: coarse)").matches) {
      try {
        await navigator.share({ title, url })
        return
      } catch {
        // Cancelled or unsupported; fall back to copying
      }
    }
    if (await copyText(url)) {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } else {
      window.prompt("Copy this link", url)
    }
  }

  return (
    <Button type="button" size="sm" variant="outline" className="gap-1.5 bg-transparent" onClick={handleClick}>
      {copied ? <Check className="h-4 w-4 text-green-600" /> : <Copy className="h-4 w-4" />}
      {copied ? "Link copied" : "Copy share link"}
    </Button>
  )
}
