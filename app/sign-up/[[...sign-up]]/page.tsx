import { SignUp } from '@clerk/nextjs'

export const metadata = { title: 'Create your portal account', robots: { index: false, follow: false } }

// Invited clients land here from their invitation email (Clerk passes the invite ticket).
export default function SignUpPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-6 p-6">
      <p className="text-center text-white/70 max-w-sm">
        Welcome to your C.A.A.K.E. client portal. Create your account with the email your invitation was sent to.
      </p>
      <SignUp forceRedirectUrl="/portal" signInUrl="/sign-in" />
    </div>
  )
}
