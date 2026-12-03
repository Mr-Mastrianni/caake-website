// Portal learning modules: flashcards + a short quiz each.
// Safe to import from client components.

export type Flashcard = { id: string; front: string; back: string }
export type QuizQ = { id: string; q: string; options: string[]; answer: number; why: string }
export type Module = {
  id: string
  title: string
  blurb: string
  cards: Flashcard[]
  quiz: QuizQ[]
}

export const MODULES: Module[] = [
  {
    id: 'using',
    title: 'How to use what we built',
    blurb: 'Leads, replies, bookings and small website edits without waiting on anyone.',
    cards: [
      { id: 'u1', front: 'Where do new inquiries show up?', back: 'In your lead dashboard, and as an email alert. Every web form and booking lands there with its details.' },
      { id: 'u2', front: 'How fast should a new lead get a reply?', back: 'Within 5 minutes is ideal and within the same business hour at most. The odds of reaching someone drop sharply after that.' },
      { id: 'u3', front: 'What is a “drafted reply”?', back: 'A reply the system writes for you. Nothing goes out until a person reads it and clicks approve.' },
      { id: 'u4', front: 'A customer says the booking page is broken. First step?', back: 'Try it yourself on your phone, then screenshot what you see and send it to us through this portal or by email.' },
      { id: 'u5', front: 'What can you safely change on your website yourself?', back: 'Text, photos, hours, prices and announcements. Ask us before changing forms, booking links or anything technical.' },
      { id: 'u6', front: 'How should you share a password with us?', back: 'Don’t email or text it. Add us as a user where possible, or use the secure method we send you.' },
    ],
    quiz: [
      { id: 'uq1', q: 'A web inquiry arrives at 2:10pm. When should you reply?', options: ['Tomorrow morning', 'Within the hour, ideally within 5 minutes', 'Whenever you have time this week'], answer: 1, why: 'Fast replies win the customer; the chance of reaching a lead falls quickly after the first hour.' },
      { id: 'uq2', q: 'Will the system send a drafted reply on its own?', options: ['Yes, right away', 'Only at night', 'No, a person must approve it'], answer: 2, why: 'Every draft waits for your approval.' },
      { id: 'uq3', q: 'Which is safe to edit yourself?', options: ['Your business hours', 'The booking form code', 'Your domain settings'], answer: 0, why: 'Content like hours and photos is yours to change. Ask us before touching forms or domain settings.' },
      { id: 'uq4', q: 'Best way to give us access to your Google Business Profile?', options: ['Text us the password', 'Add us as a manager on the profile', 'Post it in a group chat'], answer: 1, why: 'Adding us as a user keeps your password private and lets you remove access any time.' },
    ],
  },
  {
    id: 'ai',
    title: 'AI basics for your team',
    blurb: 'What AI is good at, what it must never be trusted with, and how to ask it well.',
    cards: [
      { id: 'a1', front: 'What is AI good at?', back: 'Drafting, summarizing, rewording, brainstorming and sorting. Fast first drafts that a person checks.' },
      { id: 'a2', front: 'What should AI never decide alone?', back: 'Anything about a person’s health, money, safety or rights. A qualified person makes those calls.' },
      { id: 'a3', front: 'PCTF stands for…', back: 'Persona, Context, Task, Format: who the AI should act as, the background, what to do, and how the answer should look.' },
      { id: 'a4', front: 'SBAR stands for…', back: 'Situation, Background, Assessment, Recommendation: a clear structure for handing off information.' },
      { id: 'a5', front: 'Can you paste patient or client private info into a public AI tool?', back: 'No. Only use tools your organization has approved for that kind of data.' },
      { id: 'a6', front: 'The AI gave a confident answer with a statistic. Now what?', back: 'Check it against a real source before using it. AI can state wrong facts confidently.' },
    ],
    quiz: [
      { id: 'aq1', q: 'In PCTF, what does the “F” tell the AI?', options: ['Facts to include', 'The format of the answer', 'Who to forward it to'], answer: 1, why: 'Format: e.g. “a 3-bullet summary” or “a friendly 2-sentence text message.”' },
      { id: 'aq2', q: 'Which is a good use of AI?', options: ['Deciding a medication dose', 'Drafting a reply you will review', 'Approving a refund on its own'], answer: 1, why: 'AI drafts; people decide.' },
      { id: 'aq3', q: 'An AI answer includes a surprising number. You should…', options: ['Use it, AI is accurate', 'Verify it with a trusted source', 'Round it up'], answer: 1, why: 'AI can be confidently wrong. Always verify facts.' },
      { id: 'aq4', q: 'Private client details belong in…', options: ['Any free chatbot', 'Only tools approved for that data', 'A public forum to get advice'], answer: 1, why: 'Protect private data by using approved tools only.' },
    ],
  },
  {
    id: 'growth',
    title: 'Getting more customers',
    blurb: 'Small habits that bring in more calls, bookings and reviews.',
    cards: [
      { id: 'g1', front: 'What is a Google Business Profile?', back: 'Your free listing on Google Search and Maps: hours, phone, photos, reviews. Often the first thing customers see.' },
      { id: 'g2', front: 'How often should you post on your Google profile?', back: 'About once a week: a photo, an offer or an update. Active profiles look trustworthy.' },
      { id: 'g3', front: 'Best time to ask for a review?', back: 'Right after a good visit or result, with a direct link. Make it one tap.' },
      { id: 'g4', front: 'How should you answer a bad review?', back: 'Calmly and briefly: thank them, take it offline, show future customers you care. Never argue.' },
      { id: 'g5', front: 'What is a “missed-call text-back”?', back: 'An automatic text sent when you miss a call, so the caller doesn’t move on to a competitor.' },
      { id: 'g6', front: 'Why do reminders matter?', back: 'Reminder texts or emails before appointments cut no-shows and keep your calendar full.' },
    ],
    quiz: [
      { id: 'gq1', q: 'When is the best time to ask for a review?', options: ['A month later', 'Right after a good experience', 'Never, it’s pushy'], answer: 1, why: 'People are most willing right after a good experience.' },
      { id: 'gq2', q: 'A caller hangs up after hours. What helps most?', options: ['A longer voicemail greeting', 'An automatic text back', 'Nothing'], answer: 1, why: 'A quick text keeps the conversation going before they call someone else.' },
      { id: 'gq3', q: 'How should you respond to an unfair 1-star review?', options: ['Argue the facts publicly', 'Ignore it forever', 'Reply politely and offer to talk offline'], answer: 2, why: 'Future customers read your reply more than the review.' },
      { id: 'gq4', q: 'How often should you post to your Google profile?', options: ['About weekly', 'Once a year', 'Only when you move'], answer: 0, why: 'Regular posts signal you are active and open.' },
    ],
  },
]

export function getModule(id: string): Module | undefined {
  return MODULES.find((m) => m.id === id)
}
