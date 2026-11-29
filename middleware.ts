import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server'

// First layer of defense: require a Clerk session for admin + portal pages and APIs.
// Real authorization happens server-side: admins via the ADMIN_EMAILS allow-list
// (lib/admin-auth.ts); clients only see the client record matching a verified email
// (lib/portal-auth.ts). A session alone never grants access to anything.
const isProtected = createRouteMatcher(['/admin(.*)', '/api/admin(.*)', '/portal(.*)', '/api/portal(.*)', '/go'])

export default clerkMiddleware(async (auth, req) => {
  if (isProtected(req)) {
    await auth.protect()
  }
})

// Only run on auth-related routes so the public marketing site never depends on Clerk.
export const config = {
  matcher: ['/admin(.*)', '/api/admin(.*)', '/portal(.*)', '/api/portal(.*)', '/go', '/sign-in(.*)', '/sign-up(.*)'],
}
