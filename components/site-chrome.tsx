'use client'

import { usePathname } from 'next/navigation'
import { Navigation } from '@/components/navigation'
import { Footer } from '@/components/footer'
import Link from 'next/link'
import { CTA } from '@/lib/site'

// Public marketing chrome (nav + footer). Hidden on admin and sign-in routes,
// which have their own layout.
export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || ''
  const bare = ['/admin', '/sign-in', '/sign-up', '/portal', '/go'].some((p) => pathname.startsWith(p))

  if (bare) return <>{children}</>

  return (
    <>
      <Navigation />
      <main id="main" className="pt-16 md:pt-20">{children}</main>
      <Footer />
      {pathname !== CTA.href && <div className="md:hidden h-20" aria-hidden="true" />}
      {pathname !== CTA.href && (
        // Sticky booking button on phones, so the next step is always one tap away.
        <div className="md:hidden fixed bottom-0 inset-x-0 z-40 p-3 bg-midnight/90 backdrop-blur border-t border-white/10">
          <Link href={CTA.href} className="btn btn-primary w-full py-3.5 text-base font-semibold rounded-full">
            {CTA.label}
          </Link>
        </div>
      )}
    </>
  )
}
