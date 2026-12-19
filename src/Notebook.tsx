import { useEffect, useState, useRef } from 'react'
import { save, useStore } from './store'
import { studyConfig, studies, type Study } from './studies'
import { fmt, Plot } from './shared'
function fresh(index: number, seed = 42): Study {
  return {
    index,
    seed,
    results: [],
    prediction: '',
    interpretation: '',
    conclusion: '',
  }
}
export default function Studies() {
  const saved = useStore((s) => s.studies)
  const [s, set] = useState(fresh(0)),
    [msg, say] = useState(''),
    [busy, wait] = useState(false),
    [metric, measure] = useState(2)
  const worker = useRef<Worker | null>(null)
  const [question, key, a, b, expected] = studies[s.index],
    config = studyConfig(s.index, s.seed)
  useEffect(() => () => worker.current?.terminate(), [])
  function stop() {
    worker.current?.terminate()
    worker.current = null
    wait(false)
  }
  function run() {
    const w = (worker.current = new Worker(
      new URL('./study.worker.ts', import.meta.url),
      { type: 'module' },
    ))
    wait(true)
    say('Training two models…')
    w.onmessage = ({ data }) => {
      if (worker.current !== w) return
      stop()
      say(data.error ?? '')
      if (data.results) set({ ...s, results: data.results })
    }
    w.onerror = (e) => {
      stop()
      say(e.message)
    }
    w.postMessage({ index: s.index, seed: s.seed })
  }
  const last = s.results[0]?.history.length - 1
  return (
    <section className="panel pad">
      <div className="eyebrow">Controlled experiments</div>
      <h2>{question}</h2>
      <select
        aria-label="Research question"
        disabled={busy}
        value={s.index}
        onChange={(e) => {
          set(fresh(+e.target.value))
          say('')
        }}
      >
        {studies.map(([q], i) => (
          <option key={q} value={i}>
            {q}
          </option>
        ))}
      </select>
      <h3>
        {key} · A {String(a) || 'none'} → B {String(b) || 'none'}
      </h3>
      <p>
        Controlled settings ·{' '}
        {Object.entries(config)
          .filter(([k]) => k !== key)
          .map(([k, v]) => k + ' ' + v)
          .join(' · ')}
      </p>
      <label>
        Predict which run will perform better and explain why
        <textarea
          disabled={busy || !!s.results.length}
          value={s.prediction}
          onChange={(e) => set({ ...s, prediction: e.target.value })}
        />
      </label>
      <div className="controls">
        <button
          className="primary"
          disabled={busy || !s.prediction.trim() || !!s.results.length}
          onClick={run}
        >
          Test hypothesis
        </button>
        {busy && (
          <button
            onClick={() => {
              stop()
              say('Cancelled')
            }}
          >
            Cancel
          </button>
        )}
        <output>{msg}</output>
      </div>
      {s.results.length > 0 && (
        <>
          <div className="columns">
            <div>
              <select
                aria-label="Overlay metric"
                value={metric}
                onChange={(e) => measure(+e.target.value)}
              >
                {[
                  'Training loss',
                  'Training accuracy',
                  'Validation loss',
                  'Validation accuracy',
                ].map((t, i) => (
                  <option key={t} value={i}>
                    {t}
                  </option>
                ))}
              </select>
              <Plot
                series={s.results.map((r) =>
                  r.history.map((row) => row[metric]),
                )}
              />
              <small>Epochs 0–{last} · A lavender · B mint</small>
            </div>
            <div>
              {s.results.map((r, i) => (
                <div key={i}>
                  <h3>
                    Run {i ? 'B' : 'A'} · {r.updates} updates
                  </h3>
                  <output>
                    {fmt(r.history[0][metric])} → {fmt(r.history[last][metric])}
                  </output>
                  <small>
                    Initial mean absolute first-layer gradient{' '}
                    {r.signal.toExponential(3)}
                  </small>
                </div>
              ))}
            </div>
          </div>
          <details>
            <summary>Expected behavior</summary>
            <p>{expected}</p>
          </details>
          <label>
            Interpretation
            <textarea
              value={s.interpretation}
              onChange={(e) => set({ ...s, interpretation: e.target.value })}
            />
          </label>
          <label>
            Conclusion and next test
            <textarea
              value={s.conclusion}
              onChange={(e) => set({ ...s, conclusion: e.target.value })}
            />
          </label>
          <div className="controls">
            <button
              disabled={!s.conclusion.trim() || !s.interpretation.trim()}
              onClick={() => {
                save({ studies: [s, ...saved] })
                say('Saved comparison')
              }}
            >
              Save experiment
            </button>
            <button
              onClick={() => {
                set(fresh(s.index, s.seed + 1))
                say('Changed only the seed. Make a new prediction.')
              }}
            >
              Duplicate with next seed
            </button>
          </div>
        </>
      )}
      {saved.length > 0 && (
        <>
          <h3>Saved comparisons</h3>
          {saved.map((record, i) => (
            <button
              disabled={busy}
              key={i}
              onClick={() => {
                set(record)
                say('')
              }}
            >
              {studies[record.index][0]} · seed {record.seed}
            </button>
          ))}
        </>
      )}
    </section>
  )
}
