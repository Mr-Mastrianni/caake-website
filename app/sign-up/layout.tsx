import { ClerkProvider } from '@clerk/nextjs'
import { dark } from '@clerk/themes'

export const dynamic = 'force-dynamic'

export default function SignUpLayout({ children }: { children: React.ReactNode }) {
  return <ClerkProvider appearance={{ baseTheme: dark }}>{children}</ClerkProvider>
}
