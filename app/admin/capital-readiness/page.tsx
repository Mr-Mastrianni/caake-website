import { requireAdminPage } from '@/lib/admin-auth'
import { dateLabel, indianapolisToday, type CapitalProgress } from '@/lib/capital-progress'
import {
  fundingPaths, phases, reportDue, researchDate, sources, structureOptions, timeline, transcriptNotes,
} from '@/lib/capital-readiness'
import { listCapitalProgress } from '@/lib/db'
import { CapitalTracker } from '@/components/admin/capital-tracker'
import { CapitalCashCheck } from '@/components/admin/capital-cash-check'

export const dynamic = 'force-dynamic'

function SourceLinks({ refs }: { refs?: (keyof typeof sources)[] }) {
  if (!refs?.length) return null
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
      {refs.map((ref) => (
        <li key={ref}><a href={sources[ref].url} className="text-gold underline underline-offset-4">{sources[ref].label}</a></li>
      ))}
    </ul>
  )
}

export default async function CapitalReadinessPage() {
  await requireAdminPage()

  let progress: CapitalProgress[] = []
  let trackerAvailable = true
  try {
    progress = await listCapitalProgress()
  } catch (error) {
    trackerAvailable = false
    console.error('Capital readiness load failed', error instanceof Error ? error.name : 'Unknown error')
  }

  const trackedPhases = phases.map((phase) => ({
    ...phase,
    tasks: phase.tasks.map(({ refs, ...task }) => ({ ...task, links: (refs ?? []).map((ref) => sources[ref]) })),
  }))
  const today = indianapolisToday()

  return (
    <div className="min-w-0 space-y-10">
      <header className="space-y-5 rounded-2xl border border-gold/25 bg-gradient-to-br from-gold/10 via-cosmic to-cosmic p-5 sm:p-7">
        <div className="space-y-2">
          <h1 className="font-display text-3xl font-bold sm:text-4xl">Capital Readiness</h1>
          <p className="max-w-2xl text-sm text-white/75 sm:text-base">
            CAAKE’s plan to reconcile the 2026 conversions, build a lender-ready financial record and finance its next healthcare or academic AI deployment.
          </p>
        </div>
        <dl className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-white/10 bg-midnight/50 p-3">
            <dt className="text-xs text-white/65">Indiana legal status</dt>
            <dd className="mt-1 font-semibold">Active domestic LLC</dd>
          </div>
          <div className="rounded-xl border border-white/10 bg-midnight/50 p-3">
            <dt className="text-xs text-white/65">Federal tax treatment</dt>
            <dd className="mt-1 font-semibold">
              <a href="#roadmap" className="underline decoration-gold/60 underline-offset-4">See CPA review task</a>
            </dd>
          </div>
          <div className="rounded-xl border border-white/10 bg-midnight/50 p-3">
            <dt className="text-xs text-white/65">Indiana report due</dt>
            <dd className="mt-1 font-semibold text-gold"><time dateTime={reportDue}>{dateLabel(reportDue)}</time></dd>
            <dd className="text-xs text-white/65">
              2027/2028 filing period
            </dd>
          </div>
        </dl>
        <nav aria-label="Capital readiness sections" className="flex flex-wrap gap-2 text-sm">
          {[
            ['roadmap', 'Roadmap'], ['entity-record', 'Entity record'], ['cash', 'Cash check'],
            ['funding-options', 'Funding options'], ['transcript', 'Transcript notes'],
          ].map(([id, label]) =>
            <a key={id} href={'#' + id} className="rounded-lg border border-white/15 px-3 py-2 hover:border-gold/50 hover:text-gold">{label}</a>
          )}
        </nav>
      </header>

      <section className="card space-y-3 p-5 sm:p-6" aria-labelledby="first-steps">
        <h2 id="first-steps" className="text-2xl font-bold">Start here</h2>
        <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed text-white/85">
          <li>Download both stamped conversion documents and the July governing-person filing from INBiz.</li>
          <li>Find the EIN letters, signed ownership records, returns and election notices. Ask a CPA to confirm which returns were due and whether action is needed now.</li>
          <li>Verify the addresses and registered agent. File the Business Entity Report with an authorized signer and save the acceptance.</li>
          <li>Reconcile your IU purchase order and invoice to actual collections. Build the next paid pilot and use a cash forecast to size any funding gap.</li>
        </ol>
        <SourceLinks refs={['inbiz', 'election', 'iu']} />
      </section>

      <CapitalTracker phases={trackedPhases} initial={progress} today={today} enabled={trackerAvailable} />

      <section id="entity-record" className="space-y-4 scroll-mt-4" aria-labelledby="entity-title">
        <h2 id="entity-title" className="text-2xl font-bold">Entity record</h2>
        <p className="text-sm text-white/75">
          Source is the November 30, 2026 INBiz snapshot. INBiz lists a creation date of February 23, 2025.
          The table uses the filing-history dates, which differ from dashboard activity dates. Confirm the legal effective dates on the stamped documents.
          Indiana generally treats a statutory conversion as continuity of the same entity. Determine federal treatment, tax identity and contract notices from the underlying records.
        </p>
        <div className="card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">CAAKE filing history from INBiz</caption>
            <thead className="bg-white/5 text-white/75">
              <tr>{['Event', 'Effective', 'Filed', 'Filing number'].map((h) => <th scope="col" key={h} className="px-3 py-2">{h}</th>)}</tr>
            </thead>
            <tbody>
              {timeline.map((item) => (
                <tr key={item.ref} className="border-t border-white/10">
                  <th scope="row" className="px-3 py-2 font-medium">{item.event}</th>
                  <td className="whitespace-nowrap px-3 py-2"><time dateTime={item.effective}>{dateLabel(item.effective)}</time></td>
                  <td className="whitespace-nowrap px-3 py-2"><time dateTime={item.filed}>{dateLabel(item.filed)}</time></td>
                  <td className="px-3 py-2 font-mono text-xs">{item.ref}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <SourceLinks refs={['inbiz', 'conversion', 'ber']} />
        <div className="card space-y-3 p-5">
          <h3 className="text-lg font-semibold">Ask the CPA about a possible short tax year</h3>
          <p className="text-sm text-white/80">
            If the April conversion ended a federal corporate tax period in April 2026, the general filing rules point to
            July 15 for Form 1120-S or August 17 for Form 1120 because August 15 fell on Saturday. The CPA should confirm
            whether any short period existed, the right form, extensions and Indiana obligations. A change away from corporate
            treatment may trigger a deemed liquidation. Review the basis and value of IP, assets and liabilities before deciding what to file.
          </p>
          <SourceLinks refs={['sreturn', 'creturn', 'llc', 'state']} />
        </div>
        <div className="grid gap-3 lg:grid-cols-3">
          {structureOptions.map((option) => (
            <article className="card space-y-2 p-4" key={option.title}>
              <h3 className="text-lg font-semibold">{option.title}</h3>
              <p className="text-sm text-white/80">{option.description}</p>
              <SourceLinks refs={option.refs} />
            </article>
          ))}
        </div>
      </section>

      <CapitalCashCheck />

      <section id="funding-options" className="space-y-4 scroll-mt-4" aria-labelledby="funding-title">
        <h2 id="funding-title" className="text-2xl font-bold">Funding options</h2>
        <div className="card space-y-2 p-5">
          <h3 className="text-lg font-semibold">Customer evidence</h3>
          <p className="text-sm text-white/80">
            CAAKE has documented Indiana University vendor work and an example purchase-order-backed invoice.
            Reconcile it to the remittance before counting it as collected revenue. Use the research automation deployment as a capability example
            with clearance for any external case study. Confirm the right contracting customer and make the next pilot measurable.
          </p>
          <SourceLinks refs={['iu', 'hhs']} />
        </div>
        <div className="grid gap-3 lg:grid-cols-2">
          {fundingPaths.map((option) => (
            <article key={option.title} className="card space-y-2 p-4">
              <h3 className="text-lg font-semibold">{option.title}</h3>
              <p className="text-sm text-white/80">{option.description}</p>
              <SourceLinks refs={option.refs} />
            </article>
          ))}
        </div>
        <p className="text-sm text-white/70">
          Weekly review. Update open tasks, confirmed collections and overdue invoices. Revisit the base and downside forecasts whenever a payment slips or a new commitment is proposed.
        </p>
      </section>

      <section id="transcript" className="space-y-3 scroll-mt-4" aria-labelledby="transcript-title">
        <h2 id="transcript-title" className="text-2xl font-bold">Transcript notes</h2>
        <p className="text-sm text-white/70">Derek Whitehead interview excerpts by timestamp. Sources checked {researchDate}.</p>
        {transcriptNotes.map((note) => (
          <article key={note.time} className="card space-y-2 p-4">
            <p className="text-xs font-medium tabular-nums text-gold">{note.time}</p>
            <h3 className="text-lg font-semibold">{note.title}</h3>
            <p className="text-sm text-white/80">{note.takeaway}</p>
            <SourceLinks refs={note.refs} />
          </article>
        ))}
      </section>
    </div>
  )
}
