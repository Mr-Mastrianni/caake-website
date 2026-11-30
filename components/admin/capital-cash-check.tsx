'use client'

import { useState } from 'react'
import { cashScenario } from '@/lib/capital-progress'

const fields = [
  'Starting unrestricted cash',
  'Expected customer collections',
  'Operating and project cash outflows',
  'Existing and proposed debt payments',
  'Minimum cash reserve',
]
const scenarios = ['Base case', 'Downside case'] as const
const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })

export function CapitalCashCheck() {
  const [amounts, setAmounts] = useState(() => scenarios.map(() => fields.map(() => '')))

  return (
    <section id="cash" className="space-y-3 scroll-mt-4" aria-labelledby="cash-title">
      <h2 id="cash-title" className="text-2xl font-bold">13-week cash check</h2>
      <p className="text-sm text-white/70">
        Enter 13-week totals, including new debt payments in both cases. Stress-test late collections and higher costs.
        Use explicit zeros where appropriate. These inputs reset on reload. Keep a weekly forecast separately to spot cash shortfalls within the quarter.
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        {scenarios.map((scenario, index) => {
          const result = cashScenario(amounts[index])
          return (
            <fieldset key={scenario} className="card space-y-3 p-4">
              <legend className="px-2 text-sm font-semibold text-gold">{scenario}</legend>
              {fields.map((label, fieldIndex) => (
                <label key={label} className="grid gap-1 text-sm text-white/85">
                  {label} ($)
                  <input type="number" min="0" max="10000000000" step="0.01" inputMode="decimal"
                    className="min-w-0 rounded-lg border border-white/15 bg-cosmic px-3 py-2"
                    value={amounts[index][fieldIndex]}
                    onChange={(event) => {
                      const value = event.target.value
                      setAmounts((previous) => previous.map((row, rowIndex) =>
                        rowIndex === index ? row.map((amount, i) => i === fieldIndex ? value : amount) : row))
                    }}
                  />
                </label>
              ))}
              <div className="border-t border-white/10 pt-3 text-sm" aria-live="polite">
                {result ? (
                  <>
                    <p>Ending cash <strong>{usd.format(result.ending)}</strong></p>
                    <p className={result.cushion < 0 ? 'text-amber-300' : 'text-emerald-300'}>
                      {result.cushion < 0 ? 'Below reserve by ' : 'Cash above reserve '}
                      <strong>{usd.format(Math.abs(result.cushion))}</strong>
                    </p>
                  </>
                ) : <p className="text-white/60">Enter five valid amounts to calculate.</p>}
              </div>
            </fieldset>
          )
        })}
      </div>
    </section>
  )
}
