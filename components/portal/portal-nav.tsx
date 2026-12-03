'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

const items = [
  { href: '/portal', label: 'Home' },
  { href: '/portal/learn', label: 'Learn' },
]

export function PortalNav() {
  const path = usePathname()
  return (
    <nav className="flex gap-1 text-sm" aria-label="Portal">
      {items.map((i) => {
        const active = i.href === '/portal' ? path === '/portal' : path.startsWith(i.href)
        return (
          <Link
            key={i.href}
            href={i.href}
            aria-current={active ? 'page' : undefined}
            className={cn('px-3 py-1.5 rounded-lg', active ? 'bg-gold/15 text-gold' : 'text-white/70 hover:text-white hover:bg-white/5')}
          >
            {i.label}
          </Link>
        )
      })}
    </nav>
  )
}
