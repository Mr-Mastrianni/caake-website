import { requirePortalPage } from '@/lib/portal-auth'
import { NotLinked } from '@/components/portal/not-linked'
import { OnboardingFlow } from '@/components/portal/onboarding-flow'

export const dynamic = 'force-dynamic'

export default async function OnboardingPage() {
  const user = await requirePortalPage()
  if (!user) return <NotLinked />
  return <OnboardingFlow firstName={user.client.name.split(' ')[0]} alreadyDone={!!user.client.onboarded_at} />
}
