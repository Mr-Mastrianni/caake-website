import Link from 'next/link'
import { ArrowRight, Search, Hammer, Rocket, Globe, MessageSquareReply, AppWindow, Bot, GraduationCap, Users, Check, Store, Stethoscope } from 'lucide-react'
import { CASE_STUDIES, PACKAGES, SERVICES, SITE, SMALL_BUSINESS_SITES } from '@/lib/site'
import { CaseCard, CaseVideo, CtaBand, PrimaryCta } from '@/components/marketing'
import { LiquidText } from '@/components/liquid-text'
import { AnimatedLogo } from '@/components/animated-logo'

const serviceIcons = {
  websites: Globe,
  'follow-up': MessageSquareReply,
  apps: AppWindow,
  ai: Bot,
  training: GraduationCap,
  community: Users,
} as const

const steps = [
  {
    icon: Search,
    title: 'Audit',
    body: 'A free 15-minute call and a short teardown of where your website, booking and follow-up lose people.',
  },
  {
    icon: Hammer,
    title: 'Build',
    body: 'We fix the biggest leak first, at a fixed price agreed before we start.',
  },
  {
    icon: Rocket,
    title: 'Launch',
    body: 'It goes live, we train your team, and we stay on call for fixes.',
  },
]

const leaks = [
  'Your site is slow or hard to use on a phone',
  'Calls after 5pm go to voicemail and never get returned',
  'Web inquiries wait a day or more for a reply',
  'Booking takes more than two taps',
  'Patients or clients don’t show up and nobody reminds them',
  'Staff retype the same information into three systems',
]

const featured = ['delta-3n', 'indiana-university', 'evv-homecare-platform', 'blessed-recovery-agency']

const audiences = [
  {
    icon: Store,
    title: 'For small businesses',
    lede: 'A website that turns visitors into customers, plus AI that keeps up with them for you.',
    points: [
      'A new or rebuilt website, designed for phones first',
      'AI that drafts a reply to every new inquiry within minutes (you approve it)',
      'Missed-call text-back, booking reminders and review requests',
      'Hands-on AI training for you and your staff',
    ],
    cta: { label: 'Book a free Lead Leak Audit', href: '/book-call' },
  },
  {
    icon: Stethoscope,
    title: 'For hospitals, universities & clinics',
    lede: 'Supervised AI workers and custom software for clinical, research and academic teams.',
    points: [
      'Delta 3N: AI workers in use by an oncologist at Indiana University',
      'Approved vendor to Indiana University for AI training, apps and animation',
      'An offline-first EVV caregiver app for home care agencies',
      'A person reviews every AI output before it’s used',
    ],
    cta: { label: 'See Delta 3N', href: '/work/delta-3n' },
  },
]

export default function HomePage() {
  const featuredStudies = featured
    .map((slug) => CASE_STUDIES.find((c) => c.slug === slug))
    .filter((c): c is NonNullable<typeof c> => Boolean(c))
  const startPrice = PACKAGES.find((p) => p.slug === 'launch-site')?.price
  const iuVideo = CASE_STUDIES.find((c) => c.slug === 'indiana-university')?.video

  return (
    <div className="overflow-hidden">
      {/* Hero */}
      <section className="relative flex items-center overflow-hidden py-20 md:py-28">
        <div className="absolute inset-0 bg-midnight" aria-hidden="true">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-gold/10 via-midnight to-midnight opacity-60" />
          <div className="absolute top-1/4 -left-20 w-80 h-80 bg-purple/20 rounded-full blur-[100px]" />
          <div className="absolute bottom-1/4 -right-20 w-80 h-80 bg-gold/10 rounded-full blur-[100px]" />
        </div>

        <div className="relative z-10 container-custom">
          <div className="max-w-4xl mx-auto text-center flex flex-col items-center">
            <AnimatedLogo className="w-48 sm:w-60 md:w-72 mb-6" />
            <p className="text-gold text-xs sm:text-sm font-semibold uppercase tracking-[0.2em] mb-4 pop-in" style={{ animationDelay: '0.3s' }}>
              Websites · AI automation · Custom apps
            </p>
            <LiquidText
              className="mb-6"
              startDelay={0.5}
              lines={[
                { text: 'Stop losing', tone: 'chrome' },
                { text: 'customers.', tone: 'gold' },
              ]}
            />
            <p className="text-xl md:text-2xl text-white font-semibold mb-3 pop-in" style={{ animationDelay: '1.4s' }}>
              We build your website and put AI to work across your business.
            </p>
            <p className="text-lg md:text-xl text-white/70 mb-10 max-w-2xl leading-relaxed pop-in" style={{ animationDelay: '1.6s' }}>
              A {SITE.city}, {SITE.regionName} team. We design websites people book from, then use AI to answer
              leads, book appointments, follow up and take busywork off your staff. We start by finding where you’re
              losing customers and fix the biggest leak first, at a fixed price.
            </p>
            <div className="pop-in" style={{ animationDelay: '1.8s' }}>
              <PrimaryCta className="text-lg md:text-xl px-8 md:px-10 py-4 md:py-5 rounded-full shadow-lg shadow-gold/30 font-semibold" />
            </div>
            <p className="mt-4 text-sm text-white/50">
              Free, 15 minutes, no obligation. Websites start at {startPrice?.replace(/^From /, '')}, fixed price.
            </p>
          </div>
        </div>
      </section>

      {/* Who we help */}
      <section className="px-4 sm:px-6 lg:px-8 pt-4 pb-20 md:pb-28">
        <div className="container-custom">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="font-display text-3xl md:text-4xl font-bold mb-4">Two kinds of teams, one build crew</h2>
            <p className="text-white/65">
              The same people who build a local shop’s booking site built AI workers for academic medicine. Here’s what
              that looks like for you.
            </p>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {audiences.map((a) => (
              <div key={a.title} className="card p-6 md:p-8 flex flex-col">
                <div className="w-12 h-12 rounded-xl bg-gold/10 flex items-center justify-center mb-4">
                  <a.icon className="w-6 h-6 text-gold" aria-hidden="true" />
                </div>
                <h3 className="font-block text-2xl uppercase mb-2">{a.title}</h3>
                <p className="text-white/75 mb-5 leading-relaxed">{a.lede}</p>
                <ul className="space-y-3 mb-8 flex-1">
                  {a.points.map((pt) => (
                    <li key={pt} className="flex gap-3 text-white/80 text-sm leading-relaxed">
                      <Check className="w-4 h-4 text-gold flex-shrink-0 mt-0.5" aria-hidden="true" />
                      {pt}
                    </li>
                  ))}
                </ul>
                <Link href={a.cta.href} className="btn btn-secondary self-start gap-2">
                  {a.cta.label} <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Who it's for */}
      <section className="section-padding bg-cosmic/30 border-y border-white/5">
        <div className="container-custom grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="font-display text-3xl md:text-4xl font-bold mb-4">Sound familiar?</h2>
            <p className="text-white/70 mb-6 leading-relaxed">
              Most businesses don’t need “more AI.” They need the customers who already found them to stop slipping
              away. These are the leaks we see most:
            </p>
            <PrimaryCta label="Check my business for leaks" />
          </div>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {leaks.map((l) => (
              <li key={l} className="card p-4 text-sm text-white/80 leading-relaxed">
                {l}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* What we build */}
      <section className="section-padding">
        <div className="container-custom">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="font-display text-3xl md:text-4xl font-bold mb-4">One team, from your website to your back office</h2>
            <p className="text-white/65">
              You don’t need a web designer, an automation freelancer and a software agency. We’ve shipped all of it,
              for local businesses and for academic healthcare.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {SERVICES.map((s) => {
              const Icon = serviceIcons[s.id as keyof typeof serviceIcons] ?? Globe
              return (
                <Link key={s.id} href={`/services#${s.id}`} className="card p-6 group">
                  <div className="w-12 h-12 rounded-xl bg-gold/10 flex items-center justify-center mb-4">
                    <Icon className="w-6 h-6 text-gold" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-xl font-bold mb-2">{s.title}</h3>
                  <p className="text-white/65 text-sm leading-relaxed mb-4">{s.plain}</p>
                  <p className="text-xs text-white/45">Built for: {s.examples.join(' · ')}</p>
                </Link>
              )
            })}
          </div>
        </div>
      </section>

      {/* Proof */}
      <section className="section-padding bg-cosmic/30 border-y border-white/5">
        <div className="container-custom">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-10">
            <div className="max-w-2xl">
              <h2 className="font-display text-3xl md:text-4xl font-bold mb-3">Work we can show you</h2>
              <p className="text-white/65">
                Real projects, labeled honestly: what’s live, what’s a private deployment, and what’s still in progress.
              </p>
            </div>
            <Link href="/work" className="text-gold inline-flex items-center gap-1 text-sm font-medium">
              See all work <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>
          {iuVideo && (
            <div className="mb-8 max-w-4xl">
              <CaseVideo video={iuVideo} />
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {featuredStudies.map((c) => (
              <CaseCard key={c.slug} study={c} />
            ))}
          </div>
          <div className="mt-10">
            <p className="text-sm text-white/50 mb-3">Recent small-business websites</p>
            <ul className="flex flex-wrap gap-3">
              {SMALL_BUSINESS_SITES.map((s) => (
                <li key={s.name}>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block px-4 py-2 rounded-full border border-white/10 text-sm text-white/75 hover:border-gold/40 hover:text-white"
                  >
                    {s.name} ↗
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="section-padding">
        <div className="container-custom">
          <div className="text-center mb-14">
            <h2 className="font-display text-3xl md:text-4xl font-bold mb-4">How it works</h2>
            <p className="text-white/60">Simple, fixed-price, and you see the plan before you pay for anything.</p>
          </div>
          <ol className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {steps.map((s, i) => (
              <li key={s.title} className="card p-8">
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-4xl font-display font-bold text-gold/30">0{i + 1}</span>
                  <s.icon className="w-6 h-6 text-gold" aria-hidden="true" />
                </div>
                <h3 className="font-display text-2xl font-bold mb-2">{s.title}</h3>
                <p className="text-white/70 text-sm leading-relaxed">{s.body}</p>
              </li>
            ))}
          </ol>
          <p className="text-center mt-10">
            <Link href="/pricing" className="text-gold inline-flex items-center gap-1 font-medium">
              See packages and prices <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </p>
        </div>
      </section>

      <CtaBand />
    </div>
  )
}
