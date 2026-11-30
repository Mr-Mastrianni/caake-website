import { NextResponse } from 'next/server'
import { z } from 'zod'
import { requireAdminApi } from '@/lib/admin-auth'
import { allTasks } from '@/lib/capital-readiness'
import { capitalStatuses, isCalendarDate } from '@/lib/capital-progress'
import { saveCapitalProgress } from '@/lib/db'

const Body = z.object({
  task_id: z.string().max(80),
  status: z.enum(capitalStatuses),
  note: z.string().trim().max(1200),
  due_date: z.string().refine(isCalendarDate).nullable(),
  revision: z.number().int().min(0).max(2147483646),
})

export async function PATCH(req: Request) {
  const { response } = await requireAdminApi()
  if (response) return response
  if (req.headers.get('content-type')?.split(';', 1)[0].trim().toLowerCase() !== 'application/json') {
    return NextResponse.json({ error: 'Send JSON.' }, { status: 415 })
  }

  const parsed = Body.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: 'Check the status, date and note length.' }, { status: 400 })

  const task = allTasks.find(({ id }) => id === parsed.data.task_id)
  if (!task) return NextResponse.json({ error: 'Task was not found.' }, { status: 404 })
  if (task.requiresNote && parsed.data.status === 'Done' && !parsed.data.note) {
    return NextResponse.json({ error: 'Add the evidence reference before marking this task done.' }, { status: 400 })
  }

  try {
    const saved = await saveCapitalProgress(parsed.data)
    if (!saved) {
      return NextResponse.json({
        error: 'This task changed in another session. Copy your unsaved note and reload before editing.',
      }, { status: 409 })
    }
    return NextResponse.json(saved, { headers: { 'Cache-Control': 'no-store' } })
  } catch (error) {
    console.error('Capital readiness save failed', error instanceof Error ? error.name : 'Unknown error')
    return NextResponse.json({ error: 'Could not save progress. Try again.' }, { status: 500 })
  }
}
