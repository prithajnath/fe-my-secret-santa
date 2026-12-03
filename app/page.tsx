import { Button } from "@/components/ui/button"
import { ChevronRight } from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import { getUser } from "@/lib/auth"
import HomeDashboard from "@/components/home-dashboard"
import type React from "react"
import { cn } from "@/lib/utils"
import GroupsDemo from "@/components/landing/groups-demo"
import ManagementDemo from "@/components/landing/management-demo"
import MessagesDemo from "@/components/landing/messages-demo"
import WishlistDemo from "@/components/landing/wishlist-demo"

// Logged-in users get their dashboard; everyone else sees the landing page
export default async function Home() {
  const user = await getUser()
  if (user) {
    return (
      <HomeDashboard
        user={{
          first_name: user.first_name,
          hint: user.hint,
          address: user.address,
          address_verified: user.address_verified,
        }}
      />
    )
  }
  return <LandingPage />
}

function LandingPage() {
  return (
    <div>
      <div className="space-y-12 md:space-y-16">
        <section className="space-y-8 md:space-y-0 flex flex-col md:flex-row md:items-center">
          <div className="md:w-2/3 space-y-6">
            <h2 className="font-serif text-4xl md:text-5xl lg:text-6xl leading-tight md:leading-[1.1] max-w-2xl font-light">
              Spread joy this season by getting your loved ones together.
            </h2>
            <p className="text-base md:text-lg text-gray-700 max-w-xl">
              Start with a wishlist in seconds, no account needed. When it&apos;s time to run the exchange, bring
              everyone together in a private group.
            </p>
          </div>
          <div className="md:w-1/3 mt-8 md:mt-0">
            <Image
              src="https://res.cloudinary.com/dzmp7xptn/image/upload/v1739155951/6cb6031409e1e48197e84108023d1fee_ghsa3j.jpg"
              alt="Artistic Santa Claus"
              width={400}
              height={500}
              // Above the fold and the page's largest element, so don't lazy-load it
              loading="eager"
              className="w-full h-auto rounded-lg shadow-md dark:brightness-[0.85]"
            />
          </div>
        </section>

        {/* Wishlists come first: anyone can use them right now, without an account */}
        <FeatureSection
          eyebrow="WISHLISTS"
          title="Tell your Santa exactly what you'd love."
          body="Paste links from any shop, add a size or colour, and share it all with one link. Your Secret Santa sees each gift checked against your group's budget."
          demo={<WishlistDemo />}
          action={
            <div className="space-y-3">
              <Link href="/wishlist/new">
                <Button
                  size="lg"
                  variant="outline"
                  className="w-full sm:w-auto rounded-full text-base px-6 md:px-8 py-3 h-auto border-2 border-black hover:bg-gray-100 transition-colors duration-300 group bg-transparent"
                >
                  Start your wishlist
                  <ChevronRight className="ml-2 h-4 w-4 group-hover:translate-x-0.5 transition-transform duration-300" />
                </Button>
              </Link>
              <p className="text-sm text-gray-600">
                No account needed to start.{" "}
                <Link href="/register?next=%2Fwishlists" className="underline hover:text-black">
                  Create a free account
                </Link>{" "}
                to keep it and show it to your Secret Santa.
              </p>
            </div>
          }
        />

        {/* Then the rest of the exchange, which needs an account */}
        <div className="text-center space-y-3 max-w-xl mx-auto pt-4">
          <p className="text-xs font-medium tracking-widest text-red-800">RUNNING THE EXCHANGE</p>
          <h3 className="font-serif text-3xl md:text-4xl font-light leading-tight">
            Everything else, when you&apos;re ready.
          </h3>
          <p className="text-base text-gray-700">
            With a free account you can organise the whole Secret Santa, from the first invite to the draw.
          </p>
        </div>

        <FeatureSection
          eyebrow="PRIVATE GROUPS"
          title="Just the people you invite."
          body="Make a group for family, friends or the office and invite people by email. Nobody gets in without an invite, and only members see who's taking part."
          demo={<GroupsDemo />}
          flip
        />

        <FeatureSection
          eyebrow="ANONYMOUS MESSAGES"
          title="Ask questions without giving yourself away."
          body="Chat with the person you're buying for to find out their size or favourite colour. They won't know it's you until the reveal."
          demo={<MessagesDemo />}
        />

        <FeatureSection
          eyebrow="GROUP MANAGEMENT"
          title="Set a budget, draw names, done."
          body="Admins set a spending limit, choose who's taking part, and draw names in one click. Everyone instantly sees who they're buying for."
          demo={<ManagementDemo />}
          flip
          action={
            <Link href="/groups/create">
              <Button
                size="lg"
                variant="outline"
                className="w-full sm:w-auto rounded-full text-base px-6 md:px-8 py-3 h-auto border-2 border-black hover:bg-gray-100 transition-colors duration-300 group bg-transparent"
              >
                Create a Group
                <ChevronRight className="ml-2 h-4 w-4 group-hover:translate-x-0.5 transition-transform duration-300" />
              </Button>
            </Link>
          }
        />
      </div>
    </div>
  )
}

// One feature: the pitch on one side, a looping demo of it on the other. `flip` puts the demo first
// on wide screens, so consecutive sections alternate.
function FeatureSection({
  eyebrow,
  title,
  body,
  demo,
  action,
  flip = false,
}: {
  eyebrow: string
  title: string
  body: string
  demo: React.ReactNode
  action?: React.ReactNode
  flip?: boolean
}) {
  return (
    <section className="grid gap-10 md:grid-cols-2 md:items-center rounded-2xl border border-black/5 bg-white/50 p-6 md:p-10">
      <div className={cn("space-y-5", flip && "md:order-2")}>
        <p className="text-xs font-medium tracking-widest text-red-800">{eyebrow}</p>
        <h3 className="font-serif text-3xl md:text-4xl font-light leading-tight">{title}</h3>
        <p className="text-base text-gray-700 leading-relaxed">{body}</p>
        {action}
      </div>
      <div className={cn(flip && "md:order-1")}>{demo}</div>
    </section>
  )
}
