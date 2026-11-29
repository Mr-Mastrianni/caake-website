// The 8 stages every client moves through, and the default steps each stage adds.
// Safe to import from client components (no server code here).

export const STAGES = [
  { id: 'lead', label: 'Lead', blurb: 'We’ve met and are learning about your business.' },
  { id: 'audit_booked', label: 'Audit booked', blurb: 'Your free Lead Leak Audit call is on the calendar.' },
  { id: 'audit_delivered', label: 'Audit delivered', blurb: 'Your teardown is in. Time to pick the first fix.' },
  { id: 'proposal_sent', label: 'Proposal sent', blurb: 'A fixed price and scope is waiting for your OK.' },
  { id: 'onboarding', label: 'Onboarding', blurb: 'We’re gathering what we need to start building.' },
  { id: 'building', label: 'Building', blurb: 'We’re building. You’ll review drafts along the way.' },
  { id: 'launched', label: 'Launched', blurb: 'It’s live. Now we make sure your team can run it.' },
  { id: 'care', label: 'Ongoing care', blurb: 'We keep it running, measure results and suggest the next win.' },
] as const

export type StageId = (typeof STAGES)[number]['id']
export const STAGE_IDS = STAGES.map((s) => s.id) as StageId[]

export function stageIndex(id: string): number {
  const i = STAGE_IDS.indexOf(id as StageId)
  return i < 0 ? 0 : i
}
export function stageLabel(id: string): string {
  return STAGES[stageIndex(id)].label
}

export type StepOwner = 'us' | 'client'
export type StepTemplate = { title: string; owner: StepOwner; detail?: string; dueDays?: number; key?: string }

export const STAGE_STEPS: Record<StageId, StepTemplate[]> = {
  lead: [{ title: 'Book your free Lead Leak Audit', owner: 'client', dueDays: 7 }],
  audit_booked: [
    { title: 'Review your website, booking path and follow-up', owner: 'us' },
    { title: 'Hold the 15-minute audit call', owner: 'us' },
  ],
  audit_delivered: [
    { title: 'Send your written teardown and fixed price', owner: 'us', dueDays: 2 },
    { title: 'Read your teardown and pick the first fix', owner: 'client', dueDays: 5 },
  ],
  proposal_sent: [
    { title: 'Approve the proposal and fixed price', owner: 'client', dueDays: 5 },
    { title: 'Pay the deposit', owner: 'client', dueDays: 7 },
  ],
  onboarding: [
    {
      title: 'Complete your onboarding questions',
      owner: 'client',
      detail: 'About 5 minutes in this portal. Tells us your goals, brand and who approves things.',
      dueDays: 3,
      key: 'onboarding_form',
    },
    {
      title: 'Give us access to your website, domain and Google Business Profile',
      owner: 'client',
      detail: 'Add us as a user where you can. Never email or text passwords; we’ll set up a secure way to share them.',
      dueDays: 5,
    },
    { title: 'Send your logo, photos and any brand colors', owner: 'client', dueDays: 5 },
    { title: 'Kickoff call', owner: 'us', dueDays: 7 },
    { title: 'Start the “How to use what we built” lessons', owner: 'client', key: 'lesson_using' },
  ],
  building: [
    { title: 'Build the first draft', owner: 'us', dueDays: 10 },
    { title: 'Review the draft and send feedback', owner: 'client', dueDays: 3 },
    { title: 'Make revisions', owner: 'us' },
    { title: 'Give final approval to launch', owner: 'client' },
  ],
  launched: [
    { title: 'Go live and test everything on a phone', owner: 'us' },
    { title: 'Train your team (30-minute session)', owner: 'us', dueDays: 7 },
    { title: 'Finish the “How to use what we built” lessons', owner: 'client', dueDays: 14, key: 'lesson_using' },
  ],
  care: [
    { title: 'Monthly check-in and results summary', owner: 'us' },
    { title: 'Ask 5 happy customers for a Google review', owner: 'client', dueDays: 30 },
    { title: 'Complete the “Getting more customers” lessons', owner: 'client', key: 'lesson_growth' },
  ],
}

export const SERVICES_LIST = [
  'Launch Site',
  'Lead Follow-Up System',
  'Custom App or AI Build',
  'AI training',
  'Ongoing care',
]
