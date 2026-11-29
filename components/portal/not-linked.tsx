import { SITE } from '@/lib/site'

export function NotLinked() {
  return (
    <div className="card p-8 max-w-xl mx-auto text-center">
      <h1 className="font-block text-2xl uppercase mb-3">Almost there</h1>
      <p className="text-white/70">
        You’re signed in, but this account isn’t linked to a client project yet. Make sure you signed in with the email
        your invitation was sent to, or contact us and we’ll sort it out.
      </p>
      <p className="mt-4 text-sm">
        <a href={`mailto:${SITE.email}`} className="text-gold hover:underline">{SITE.email}</a> ·{' '}
        <a href={SITE.phoneHref} className="text-gold hover:underline">{SITE.phone}</a>
      </p>
    </div>
  )
}
