import { NextResponse } from 'next/server'
import { z } from 'zod'
import { requirePortalApi } from '@/lib/portal-auth'
import { saveOnboarding } from '@/lib/clients'

const short = z.string().trim().max(500).optional()
const Body = z.object({
  goals: z.array(z.string().max(100)).max(10),
  success: z.string().trim().max(1500).optional(),
  customers: z.string().trim().max(1500).optional(),
  brandLinks: z.string().trim().max(1500).optional(),
  colors: short,
  approver: short,
  contactBy: z.enum(['Email', 'Text', 'Phone call']).optional(),
  access: z.array(z.string().max(100)).max(10),
  anythingElse: z.string().trim().max(2000).optional(),
})

export async function POST(req: Request) {
  const { user, response } = await requirePortalApi()
  if (response) return response
  const parsed = Body.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: 'Please check your answers and try again.' }, { status: 400 })
  await saveOnboarding(user.client.id, parsed.data, user.actor)
  return NextResponse.json({ ok: true })
}
