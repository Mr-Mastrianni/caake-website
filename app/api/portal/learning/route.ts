import { NextResponse } from 'next/server'
import { z } from 'zod'
import { requirePortalApi } from '@/lib/portal-auth'
import { completeKeyedSteps, logActivity, saveCards, saveQuiz } from '@/lib/clients'
import { getModule } from '@/lib/learning'

const Body = z.discriminatedUnion('type', [
  z.object({ type: z.literal('cards'), module: z.string().max(40), known: z.array(z.string().max(20)).max(100) }),
  z.object({ type: z.literal('quiz'), module: z.string().max(40), answers: z.array(z.number().int().min(0).max(10)).max(50) }),
])

const LESSON_KEY: Record<string, string> = { using: 'lesson_using', growth: 'lesson_growth' }

export async function POST(req: Request) {
  const { user, response } = await requirePortalApi()
  if (response) return response
  const parsed = Body.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: 'Invalid input' }, { status: 400 })
  const mod = getModule(parsed.data.module)
  if (!mod) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  const cid = user.client.id

  if (parsed.data.type === 'cards') {
    const valid = new Set(mod.cards.map((c) => c.id))
    await saveCards(cid, mod.id, parsed.data.known.filter((k) => valid.has(k)))
    return NextResponse.json({ ok: true })
  }

  // Score on the server so results can't be faked from the browser.
  const answers = parsed.data.answers
  const score = mod.quiz.reduce((n, q, i) => n + (answers[i] === q.answer ? 1 : 0), 0)
  const total = mod.quiz.length
  const { best } = await saveQuiz(cid, mod.id, score, total)
  await logActivity(cid, 'learning', `Quiz “${mod.title}”: ${score}/${total}`, true, user.actor)
  if (score === total && LESSON_KEY[mod.id]) await completeKeyedSteps(cid, LESSON_KEY[mod.id], user.actor)
  return NextResponse.json({ ok: true, score, total, best })
}
