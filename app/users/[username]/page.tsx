import { getUser, loginPath } from "@/lib/auth"
import { redirect } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import GifteeProfile from "./giftee-profile"
import { profileBackLink } from "@/lib/utils"

export default async function UserProfilePage({
  params,
  searchParams,
}: {
  params: Promise<{ username: string }>
  searchParams: Promise<{ from?: string }>
}) {
  const user = await getUser()
  const { username } = await params
  const back = profileBackLink((await searchParams).from)

  if (!user) {
    redirect(await loginPath())
  }

  if (decodeURIComponent(username) === user.username) {
    redirect("/profile")
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Link href={back.href} className="flex items-center gap-2 text-gray-600 hover:text-black">
        <ArrowLeft className="h-4 w-4" />
        {back.label}
      </Link>

      <GifteeProfile username={decodeURIComponent(username)} />
    </div>
  )
}
