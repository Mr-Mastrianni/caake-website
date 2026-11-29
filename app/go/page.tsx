import { redirect } from 'next/navigation'
import { getAdmin } from '@/lib/admin-auth'

export const dynamic = 'force-dynamic'

// After sign-in: admins go to the Business OS, everyone else to their client portal.
export default async function Go() {
  redirect((await getAdmin()) ? '/admin' : '/portal')
}
