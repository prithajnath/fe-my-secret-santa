import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { ChevronRight, ListChecks, Lock, MessageCircle, Users } from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import { getUser } from "@/lib/auth"
import HomeDashboard from "@/components/home-dashboard"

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
              Create private groups, send anonymous messages, and organize your Secret Santa exchange with ease.
            </p>
            <div className="pt-2 md:pt-4">
              <Link href="/groups/create">
                <Button
                  size="lg"
                  variant="outline"
                  className="w-full md:w-auto rounded-full text-base px-6 md:px-8 py-3 md:py-4 h-auto border-2 border-black hover:bg-gray-100 transition-colors duration-300 group bg-transparent"
                >
                  Create a Group
                  <ChevronRight className="ml-2 h-4 w-4 group-hover:translate-x-0.5 transition-transform duration-300" />
                </Button>
              </Link>
            </div>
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

        <section className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          <Card className="p-6 md:p-8 space-y-4 bg-white/50 border border-black/5">
            <Lock className="h-8 w-8" />
            <h3 className="font-serif text-xl md:text-2xl">Private Groups</h3>
            <p className="text-sm md:text-base text-gray-700 leading-relaxed">
              Create exclusive groups for your family, friends, or colleagues. Only invited members can join.
            </p>
          </Card>

          <Card className="p-6 md:p-8 space-y-4 bg-white/50 border border-black/5">
            <MessageCircle className="h-8 w-8" />
            <h3 className="font-serif text-xl md:text-2xl">Anonymous Messages</h3>
            <p className="text-sm md:text-base text-gray-700 leading-relaxed">
              Exchange messages with your giftee while keeping your identity secret until the reveal.
            </p>
          </Card>

          <Card className="p-6 md:p-8 space-y-4 bg-white/50 border border-black/5">
            <Users className="h-8 w-8" />
            <h3 className="font-serif text-xl md:text-2xl">Group Management</h3>
            <p className="text-sm md:text-base text-gray-700 leading-relaxed">
              Admins can manage members, set budgets, and ensure everyone participates.
            </p>
          </Card>
        </section>

        <section>
          <Card className="p-6 md:p-8 bg-white/50 border border-black/5 flex-col md:flex-row md:items-center gap-6 md:gap-10">
            <ListChecks className="h-8 w-8 flex-shrink-0" />
            <div className="flex-1 space-y-2">
              <h3 className="font-serif text-xl md:text-2xl">Wishlists</h3>
              <p className="text-sm md:text-base text-gray-700 leading-relaxed max-w-2xl">
                Paste links to the gifts you&apos;d love, add a note about sizes or colours, and share it all with one
                link. No account needed.
              </p>
            </div>
            <Link href="/wishlist/new" className="flex-shrink-0">
              <Button
                variant="outline"
                className="w-full md:w-auto rounded-full text-base px-6 py-3 h-auto border-2 border-black hover:bg-gray-100 transition-colors duration-300 group bg-transparent"
              >
                Make a wishlist
                <ChevronRight className="ml-2 h-4 w-4 group-hover:translate-x-0.5 transition-transform duration-300" />
              </Button>
            </Link>
          </Card>
        </section>
      </div>
    </div>
  )
}
