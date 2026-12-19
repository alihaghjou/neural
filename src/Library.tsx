import { useState } from 'react'
import { days, concepts } from './course'
import { Notes } from './Learn'
import { save, useStore, download } from './store'
import Studies from './Notebook'
import { due } from './store'
import { Plot, fmt } from './shared'
import { valid, parseBackup } from './backup'
export default function Library({ page }: { page: number }) {
  const [q, set] = useState(''),
    s = useStore.getState(),
    reduced = useStore((a) => a.reduced)
  const [schedule, scheduleChange] = useState(s.intervals.join(', '))
  if (page === 12)
    return (
      <div className="panel pad">
        <label>
          <input
            type="checkbox"
            checked={reduced}
            onChange={() => save({ reduced: !reduced })}
          />{' '}
          Reduce motion
        </label>
        <h3>Review intervals</h3>
        <p>
          Five increasing day counts. A correct answer when due advances one
          level. A missed question returns to the first level after correction.
        </p>
        <div className="controls">
          <input
            aria-label="Review intervals"
            value={schedule}
            onChange={(e) => scheduleChange(e.target.value)}
          />
          <button
            onClick={() => {
              const intervals = schedule.split(',').map(Number)
              if (valid({ ...s, intervals })) {
                save({ intervals })
                set('Review schedule saved')
              } else set('Use five increasing whole numbers between 1 and 365')
            }}
          >
            Apply intervals
          </button>
        </div>
        <p>
          Progress and experiments are stored in this browser. Import replaces
          existing progress, including saved code. Use trusted backups only.
        </p>
        <div className="controls">
          <button
            onClick={() => download('progress.json', useStore.getState())}
          >
            Export progress
          </button>
          <label>
            Import JSON
            <input
              type="file"
              accept=".json"
              onChange={async (e) => {
                try {
                  const p = parseBackup(await e.target.files![0].text())
                  if (confirm('Replace all local learning data?')) {
                    save(p, true)
                    scheduleChange(p.intervals.join(', '))
                    set('Imported')
                  }
                } catch {
                  set('Invalid or incompatible backup.')
                }
              }}
            />
          </label>
        </div>
        {q}
      </div>
    )
  if (page === 11)
    return (
      <>
        {days.map((d, i) => (
          <section key={d}>
            <h3>{d}</h3>
            <Notes day={i} />
          </section>
        ))}
      </>
    )
  if (page === 7)
    return (
      <>
        <Studies />
        <h2>Saved checkpoints</h2>
        {s.runs.length ? (
          <div className="columns">
            {s.runs.map((r, i) => (
              <div key={i} className="panel pad">
                <h3>{r.name}</h3>
                <p>
                  {r.step} updates · {r.config.optimizer} · rate {r.config.rate}{' '}
                  · hidden {r.config.hidden || 'none'}
                </p>
                <Plot
                  series={[
                    r.history.map((a) => a[1]),
                    r.history.map((a) => a[3]),
                  ]}
                />
                <p>Validation loss {fmt(r.history.at(-1)![3])}</p>
                <a href={'#training/' + i}>Restore checkpoint →</a>
                {r.config.data === 'Digits' && (
                  <a href={'#projects/' + i}>Draw with this model →</a>
                )}
              </div>
            ))}
          </div>
        ) : (
          <a href="#training">Train and save your first experiment →</a>
        )}
      </>
    )
  return (
    <>
      <input
        placeholder="Find a concept…"
        value={q}
        onChange={(e) => set(e.target.value)}
      />
      <p>
        Recall the definition before opening a card. Review intervals in days ·{' '}
        {s.intervals.join(' → ')}.
      </p>
      {concepts.flatMap((list, i) =>
        list.map((c, j) => {
          const key = i + '.' + j
          return (
            c.join(' ').toLowerCase().includes(q.toLowerCase()) && (
              <details key={key}>
                <summary>
                  {c[0]} ·{' '}
                  {due(s, key)
                    ? 'Review due'
                    : s.passed[key]
                      ? 'Review ' +
                        new Date(
                          s.passed[key] +
                            86400000 * s.intervals[s.reviews[key] ?? 0],
                        ).toLocaleDateString()
                      : 'New'}
                </summary>
                <p>{c[1]}</p>
                <p>{c[4]}</p>
                <a href={'#lesson/' + i + '/' + j}>Practice day {i + 1} →</a>
              </details>
            )
          )
        }),
      )}
    </>
  )
}
