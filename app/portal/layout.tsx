import Link from 'next/link'
import { ClerkProvider, UserButton } from '@clerk/nextjs'
import { dark } from '@clerk/themes'
import { getPortalUser } from '@/lib/portal-auth'
import { PortalNav } from '@/components/portal/portal-nav'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Client Portal', robots: { index: false, follow: false } }

export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  const user = await getPortalUser()
  return (
    <ClerkProvider appearance={{ baseTheme: dark }}>
      {user?.previewing && (
        <div className="bg-purple/30 border-b border-purple/50 text-sm px-4 py-2 flex flex-wrap items-center justify-between gap-2">
          <span>
            Admin preview: you’re seeing <strong>{user.client.name}</strong>’s portal. Anything you mark done is logged as you.
          </span>
          <a href="/api/admin/portal-preview" className="underline">
            Exit preview
          </a>
        </div>
      )}
      <header className="border-b border-white/10 bg-midnight/90 backdrop-blur sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <Link href="/portal" className="flex items-center gap-2">
            <img src="/logocaake.png" alt="" className="w-9 h-9 object-contain" />
            <span className="font-block text-lg">C.A.A.K.E.</span>
            <span className="hidden sm:inline text-xs text-white/50 border border-white/15 rounded-full px-2 py-0.5">Client portal</span>
          </Link>
          <div className="flex items-center gap-3">
            {user && <PortalNav />}
            <UserButton />
          </div>
        </div>
      </header>
      <main id="main" className="max-w-5xl mx-auto px-4 py-8 md:py-12">{children}</main>
    </ClerkProvider>
  )
}
