export const capitalStatuses = ['To do', 'In progress', 'Waiting', 'Done'] as const

export type CapitalStatus = (typeof capitalStatuses)[number]

export type CapitalProgress = {
  task_id: string
  status: CapitalStatus
  note: string
  due_date: string | null
  revision: number
}

export function isCalendarDate(input: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input) || input < '1900-01-01') return false
  const date = new Date(input + 'T00:00:00Z')
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === input
}

export function indianapolisToday(): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Indianapolis',
    year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts()
  const get = (part: string) => parts.find(({ type }) => type === part)?.value
  return get('year') + '-' + get('month') + '-' + get('day')
}

export function dateLabel(date: string) {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC',
  }).format(new Date(date + 'T00:00:00Z'))
}

export function cashScenario(values: string[]) {
  if (values.length !== 5 || values.some((value) => !/^(?:\d+(?:\.\d{0,2})?|\.\d{1,2})$/.test(value.trim()))) return null
  const amounts = values.map(Number)
  if (amounts.some((amount) => !Number.isFinite(amount) || amount < 0 || amount > 1e10)) return null
  const [opening, collections, costs, payments, reserve] = amounts.map((amount) => Math.round(amount * 100))
  const ending = opening + collections - costs - payments
  return { ending: ending / 100, cushion: (ending - reserve) / 100 }
}
