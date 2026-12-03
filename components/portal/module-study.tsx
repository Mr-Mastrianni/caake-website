'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { RotateCcw, Check, X } from 'lucide-react'
import type { Module } from '@/lib/learning'
import { SuccessBurst } from '@/components/flow'
import { cn } from '@/lib/utils'

export function ModuleStudy({ mod, initialKnown, initialBest }: { mod: Module; initialKnown: string[]; initialBest: number | null }) {
  const [tab, setTab] = useState<'cards' | 'quiz'>('cards')
  return (
    <div>
      <div className="inline-flex rounded-full border border-white/15 p-1 mb-6" role="tablist">
        {(['cards', 'quiz'] as const).map((t) => (
          <button
            key={t}
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={cn('px-5 py-2 rounded-full text-sm font-semibold transition-colors', tab === t ? 'bg-gold text-midnight' : 'text-white/70 hover:text-white')}
          >
            {t === 'cards' ? 'Flashcards' : 'Quiz'}
          </button>
        ))}
      </div>
      {tab === 'cards' ? <Cards mod={mod} initialKnown={initialKnown} onDone={() => setTab('quiz')} /> : <Quiz mod={mod} initialBest={initialBest} />}
    </div>
  )
}

function Cards({ mod, initialKnown, onDone }: { mod: Module; initialKnown: string[]; onDone: () => void }) {
  const [i, setI] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [known, setKnown] = useState<string[]>(initialKnown)
  const card = mod.cards[i]
  const finished = i >= mod.cards.length

  async function mark(gotIt: boolean) {
    const next = gotIt ? Array.from(new Set([...known, card.id])) : known.filter((k) => k !== card.id)
    setKnown(next)
    setFlipped(false)
    setI((n) => n + 1)
    fetch('/api/portal/learning', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'cards', module: mod.id, known: next }),
    }).catch(() => {})
  }

  if (finished) {
    return (
      <div className="card p-8 text-center step-in">
        <p className="font-block text-3xl uppercase">
          {known.length}/{mod.cards.length} <span className="text-gold">known</span>
        </p>
        <p className="text-white/70 mt-2">Run through again to lock in the rest, or take the quiz.</p>
        <div className="mt-6 flex flex-wrap gap-3 justify-center">
          <button onClick={() => setI(0)} className="btn btn-secondary gap-2">
            <RotateCcw size={16} aria-hidden="true" /> Go again
          </button>
          <button onClick={onDone} className="btn btn-primary">Take the quiz</button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-xl">
      <div className="flex justify-between text-sm text-white/55 mb-3">
        <span>Card {i + 1} of {mod.cards.length}</span>
        <span>{known.length} known</span>
      </div>
      <button
        key={card.id}
        onClick={() => setFlipped((f) => !f)}
        className="flip-card step-in w-full h-64 md:h-72 text-left"
        aria-label={flipped ? 'Show question' : 'Show answer'}
      >
        <div className={cn('flip-inner', flipped && 'is-flipped')}>
          <div className="flip-face card p-6 md:p-8 flex flex-col justify-between">
            <span className="text-xs uppercase tracking-wider text-gold">Question</span>
            <p className="font-block text-xl md:text-2xl uppercase leading-snug">{card.front}</p>
            <span className="text-sm text-white/45">Tap to flip</span>
          </div>
          <div className="flip-face flip-back card p-6 md:p-8 flex flex-col justify-between border-gold/50 bg-gold/10">
            <span className="text-xs uppercase tracking-wider text-gold">Answer</span>
            <p className="text-lg md:text-xl leading-relaxed">{card.back}</p>
            <span className="text-sm text-white/45">Tap to flip back</span>
          </div>
        </div>
      </button>
      <div className={cn('mt-4 grid grid-cols-2 gap-3 transition-opacity', flipped ? 'opacity-100' : 'opacity-40')}>
        <button onClick={() => mark(false)} className="btn btn-ghost border border-white/15 gap-2 py-3.5">
          <X size={18} aria-hidden="true" /> Still learning
        </button>
        <button onClick={() => mark(true)} className="btn btn-primary gap-2 py-3.5">
          <Check size={18} aria-hidden="true" /> Got it
        </button>
      </div>
    </div>
  )
}

function Quiz({ mod, initialBest }: { mod: Module; initialBest: number | null }) {
  const router = useRouter()
  const [i, setI] = useState(0)
  const [answers, setAnswers] = useState<number[]>([])
  const [picked, setPicked] = useState<number | null>(null)
  const [result, setResult] = useState<{ score: number; total: number; best: number } | null>(null)
  const [err, setErr] = useState('')
  const q = mod.quiz[i]

  async function submit(all: number[]) {
    const res = await fetch('/api/portal/learning', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'quiz', module: mod.id, answers: all }),
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) return setErr('Could not save your score. Please try again.')
    setResult({ score: data.score, total: data.total, best: data.best })
    router.refresh()
  }

  function nextQ() {
    if (picked == null) return
    const all = [...answers, picked]
    setAnswers(all)
    setPicked(null)
    if (i + 1 < mod.quiz.length) setI(i + 1)
    else submit(all)
  }

  if (result) {
    const perfect = result.score === result.total
    return (
      <div className="card p-8 text-center step-in max-w-xl" role="status" aria-live="polite">
        {perfect && <SuccessBurst />}
        <p className="font-block text-4xl uppercase">
          {result.score}/{result.total}
          <span className="text-gold"> {perfect ? 'Perfect!' : 'Nice work'}</span>
        </p>
        <p className="text-white/70 mt-2">Best score: {result.best}/{result.total}</p>
        {!perfect && <p className="text-white/60 mt-1 text-sm">Get them all to complete this lesson.</p>}
        <button
          onClick={() => {
            setI(0)
            setAnswers([])
            setResult(null)
          }}
          className="btn btn-secondary mt-6 gap-2"
        >
          <RotateCcw size={16} aria-hidden="true" /> Try again
        </button>
      </div>
    )
  }

  return (
    <div className="max-w-xl">
      <div className="flex justify-between text-sm text-white/55 mb-3">
        <span>Question {i + 1} of {mod.quiz.length}</span>
        {initialBest != null && <span>Best so far: {initialBest}/{mod.quiz.length}</span>}
      </div>
      <div key={q.id} className="card p-6 md:p-8 step-in">
        <h2 className="font-block text-xl md:text-2xl uppercase leading-snug mb-6">{q.q}</h2>
        <div className="space-y-3" role="radiogroup" aria-label={q.q}>
          {q.options.map((o, n) => {
            const show = picked != null
            const right = n === q.answer
            return (
              <button
                key={n}
                role="radio"
                aria-checked={picked === n}
                disabled={show}
                onClick={() => setPicked(n)}
                className={cn(
                  'w-full text-left rounded-xl border px-4 py-3.5 transition-all',
                  !show && 'border-white/15 bg-white/5 hover:border-gold/50',
                  show && right && 'border-emerald-400 bg-emerald-500/15',
                  show && picked === n && !right && 'border-red-400 bg-red-500/15',
                  show && picked !== n && !right && 'border-white/10 opacity-50',
                )}
              >
                {o}
              </button>
            )
          })}
        </div>
        {picked != null && (
          <div className="mt-5 step-in">
            <p className={cn('font-semibold', picked === q.answer ? 'text-emerald-300' : 'text-red-300')}>
              {picked === q.answer ? 'Correct!' : 'Not quite.'}
            </p>
            <p className="text-white/70 text-sm mt-1">{q.why}</p>
            <button onClick={nextQ} className="btn btn-primary mt-5">
              {i + 1 < mod.quiz.length ? 'Next question' : 'See my score'}
            </button>
          </div>
        )}
        {err && <p role="alert" className="mt-3 text-sm text-red-300">{err}</p>}
      </div>
    </div>
  )
}
