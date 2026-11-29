import 'server-only'
import { query, type Client } from '@/lib/db'
import { STAGE_IDS, STAGE_STEPS, stageLabel, type StageId, type StepOwner } from '@/lib/stages'

export interface Step {
  id: string
  client_id: string
  stage: string
  title: string
  detail: string | null
  owner: StepOwner
  key: string | null
  due_at: string | null
  status: 'todo' | 'done'
  done_at: string | null
  done_by: string | null
  created_at: string
}

export interface Activity {
  id: string
  client_id: string
  kind: 'note' | 'stage' | 'step' | 'invite' | 'reminder' | 'onboarding' | 'learning'
  body: string
  visible: boolean
  author: string | null
  created_at: string
}

export interface Progress {
  client_id: string
  module: string
  known: string[]
  quiz_best: number | null
  quiz_total: number | null
  quiz_attempts: number
  updated_at: string
}

export type ClientSummary = Client & {
  open_client_steps: number
  overdue_client_steps: number
  open_our_steps: number
  next_step: string | null
}

export function isStage(s: string): s is StageId {
  return (STAGE_IDS as string[]).includes(s)
}

// ---------- clients ----------
export async function getClient(id: string): Promise<Client | null> {
  const rows = await query<Client>('SELECT * FROM clients WHERE id = $1', [id])
  return rows[0] ?? null
}

export async function getClientByEmail(email: string): Promise<Client | null> {
  const rows = await query<Client>(
    'SELECT * FROM clients WHERE lower(email) = lower($1) ORDER BY created_at DESC LIMIT 1',
    [email],
  )
  return rows[0] ?? null
}

export async function listClientSummaries(): Promise<ClientSummary[]> {
  return query<ClientSummary>(
    `SELECT c.*,
       (SELECT count(*) FROM client_steps s WHERE s.client_id = c.id AND s.owner = 'client' AND s.status = 'todo')::int AS open_client_steps,
       (SELECT count(*) FROM client_steps s WHERE s.client_id = c.id AND s.owner = 'client' AND s.status = 'todo' AND s.due_at < now())::int AS overdue_client_steps,
       (SELECT count(*) FROM client_steps s WHERE s.client_id = c.id AND s.owner = 'us' AND s.status = 'todo')::int AS open_our_steps,
       (SELECT s.title FROM client_steps s WHERE s.client_id = c.id AND s.status = 'todo'
          ORDER BY s.due_at ASC NULLS LAST, s.created_at ASC LIMIT 1) AS next_step
     FROM clients c
     ORDER BY c.created_at DESC
     LIMIT 500`,
  )
}

/** Create a client and seed the default steps for their starting stage. */
export async function createClientWithSteps(c: {
  name: string
  email?: string | null
  company?: string | null
  notes?: string | null
  stage?: StageId
  service?: string | null
  goal?: string | null
}): Promise<Client> {
  const stage = c.stage ?? 'onboarding'
  const [row] = await query<Client>(
    `INSERT INTO clients (name, email, company, notes, stage, service, goal, last_contact_at)
     VALUES ($1,$2,$3,$4,$5,$6,$7, now()) RETURNING *`,
    [c.name, c.email ?? null, c.company ?? null, c.notes ?? null, stage, c.service ?? null, c.goal ?? null],
  )
  await seedStageSteps(row.id, stage)
  await logActivity(row.id, 'stage', `Started at stage: ${stageLabel(stage)}`, true, 'system')
  return row
}

export async function updateClient(
  id: string,
  patch: Partial<Pick<Client, 'name' | 'email' | 'company' | 'notes' | 'service' | 'goal'>> & { stage?: StageId },
  author: string,
): Promise<Client | null> {
  const before = await getClient(id)
  if (!before) return null
  const [row] = await query<Client>(
    `UPDATE clients SET
       name = COALESCE($2, name), email = COALESCE($3, email), company = COALESCE($4, company),
       notes = COALESCE($5, notes), service = COALESCE($6, service), goal = COALESCE($7, goal),
       stage = COALESCE($8, stage)
     WHERE id = $1 RETURNING *`,
    [id, patch.name ?? null, patch.email ?? null, patch.company ?? null, patch.notes ?? null,
     patch.service ?? null, patch.goal ?? null, patch.stage ?? null],
  )
  if (patch.stage && patch.stage !== before.stage) {
    await seedStageSteps(id, patch.stage)
    await logActivity(id, 'stage', `Moved to stage: ${stageLabel(patch.stage)}`, true, author)
  }
  return row
}

// ---------- steps ----------
/** Adds a stage's template steps, skipping any the client already has for that stage. */
export async function seedStageSteps(clientId: string, stage: StageId): Promise<void> {
  const existing = await query<{ title: string }>(
    'SELECT title FROM client_steps WHERE client_id = $1 AND stage = $2',
    [clientId, stage],
  )
  const have = new Set(existing.map((e) => e.title))
  for (const t of STAGE_STEPS[stage]) {
    if (have.has(t.title)) continue
    await query(
      `INSERT INTO client_steps (client_id, stage, title, detail, owner, key, due_at)
       VALUES ($1,$2,$3,$4,$5,$6, CASE WHEN $7::int IS NULL THEN NULL ELSE now() + make_interval(days => $7::int) END)`,
      [clientId, stage, t.title, t.detail ?? null, t.owner, t.key ?? null, t.dueDays ?? null],
    )
  }
}

export async function listSteps(clientId: string): Promise<Step[]> {
  return query<Step>(
    `SELECT * FROM client_steps WHERE client_id = $1
     ORDER BY status = 'done', due_at ASC NULLS LAST, created_at ASC`,
    [clientId],
  )
}

export async function getStep(id: string): Promise<Step | null> {
  const rows = await query<Step>('SELECT * FROM client_steps WHERE id = $1', [id])
  return rows[0] ?? null
}

export async function addStep(s: {
  client_id: string
  stage: string
  title: string
  detail?: string | null
  owner: StepOwner
  due_at?: string | null
}): Promise<Step> {
  const [row] = await query<Step>(
    `INSERT INTO client_steps (client_id, stage, title, detail, owner, due_at)
     VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
    [s.client_id, s.stage, s.title, s.detail ?? null, s.owner, s.due_at ?? null],
  )
  return row
}

export async function setStepStatus(id: string, status: 'todo' | 'done', by: string): Promise<Step | null> {
  const [row] = await query<Step>(
    `UPDATE client_steps SET status = $2,
       done_at = CASE WHEN $2 = 'done' THEN now() ELSE NULL END,
       done_by = CASE WHEN $2 = 'done' THEN $3 ELSE NULL END
     WHERE id = $1 RETURNING *`,
    [id, status, by],
  )
  if (row && status === 'done') {
    await logActivity(row.client_id, 'step', `Done: ${row.title}`, true, by)
  }
  return row ?? null
}

export async function deleteStep(id: string): Promise<void> {
  await query('DELETE FROM client_steps WHERE id = $1', [id])
}

/** Marks every open step with this key done (e.g. onboarding form, lessons). */
export async function completeKeyedSteps(clientId: string, key: string, by: string): Promise<void> {
  const rows = await query<Step>(
    `SELECT * FROM client_steps WHERE client_id = $1 AND key = $2 AND status = 'todo'`,
    [clientId, key],
  )
  for (const r of rows) await setStepStatus(r.id, 'done', by)
}

// ---------- activity ----------
export async function logActivity(
  clientId: string,
  kind: Activity['kind'],
  body: string,
  visible: boolean,
  author: string | null,
): Promise<void> {
  await query(
    'INSERT INTO client_activity (client_id, kind, body, visible, author) VALUES ($1,$2,$3,$4,$5)',
    [clientId, kind, body.slice(0, 4000), visible, author],
  )
}

export async function listActivity(clientId: string, visibleOnly = false): Promise<Activity[]> {
  return query<Activity>(
    `SELECT * FROM client_activity WHERE client_id = $1 ${visibleOnly ? 'AND visible' : ''}
     ORDER BY created_at DESC LIMIT 200`,
    [clientId],
  )
}

// ---------- portal invite & onboarding ----------
export async function markInvited(clientId: string, by: string): Promise<void> {
  await query('UPDATE clients SET portal_invited_at = now() WHERE id = $1', [clientId])
  await logActivity(clientId, 'invite', 'Invited to the client portal', true, by)
}

export async function saveOnboarding(clientId: string, answers: Record<string, unknown>, by: string): Promise<void> {
  await query('UPDATE clients SET onboarding = $2, onboarded_at = now() WHERE id = $1', [clientId, JSON.stringify(answers)])
  await logActivity(clientId, 'onboarding', 'Onboarding questions completed', true, by)
  await completeKeyedSteps(clientId, 'onboarding_form', by)
}

// ---------- learning ----------
export async function listProgress(clientId: string): Promise<Progress[]> {
  return query<Progress>('SELECT * FROM learning_progress WHERE client_id = $1', [clientId])
}

export async function saveCards(clientId: string, module: string, known: string[]): Promise<void> {
  await query(
    `INSERT INTO learning_progress (client_id, module, known) VALUES ($1,$2,$3::jsonb)
     ON CONFLICT (client_id, module) DO UPDATE SET known = EXCLUDED.known, updated_at = now()`,
    [clientId, module, JSON.stringify(known)],
  )
}

export async function saveQuiz(clientId: string, module: string, score: number, total: number): Promise<{ best: number }> {
  const [row] = await query<{ quiz_best: number }>(
    `INSERT INTO learning_progress (client_id, module, quiz_best, quiz_total, quiz_attempts)
     VALUES ($1,$2,$3,$4,1)
     ON CONFLICT (client_id, module) DO UPDATE SET
       quiz_best = GREATEST(COALESCE(learning_progress.quiz_best, 0), EXCLUDED.quiz_best),
       quiz_total = EXCLUDED.quiz_total,
       quiz_attempts = learning_progress.quiz_attempts + 1,
       updated_at = now()
     RETURNING quiz_best`,
    [clientId, module, score, total],
  )
  return { best: row.quiz_best }
}

// ---------- reminders ----------
export function reminderDraft(c: Client, open: Step[], portalUrl: string): { subject: string; body: string } {
  const first = c.name.split(' ')[0]
  const lines = open.map((s) => {
    const due = s.due_at ? ` (due ${new Date(s.due_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })})` : ''
    return `- ${s.title}${due}`
  })
  return {
    subject: `Quick check-in: ${open.length === 1 ? '1 item' : `${open.length} items`} waiting on you`,
    body: [
      `Hi ${first},`,
      '',
      `To keep your project moving, here’s what we need from you:`,
      '',
      ...lines,
      '',
      `You can see everything, mark items done and check your progress in your portal: ${portalUrl}`,
      '',
      'Reply to this email if anything is unclear or you’re stuck. Happy to help.',
      '',
      '— The C.A.A.K.E. team',
    ].join('\n'),
  }
}
