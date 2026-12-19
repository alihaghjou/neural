import { useRef, useState, useEffect } from 'react'
import {
  createModel,
  defaults,
  datasets,
  predict,
  range,
  compatible,
  configOK,
  type Run,
  type Update,
  type Request,
  type Config,
} from './engine'
import { useStore, save, download } from './store'
import { Digit } from './Digit'
import { NetworkView } from './scene'
import { Plot, Pixels, fmt } from './shared'
import pretrained from './starter.json'
export default function Training({
  mode,
  index,
}: {
  mode: number
  index?: string
}) {
  const saved = useStore((s) => s.runs),
    initial = saved[Number(index)]
  const [selection, selectEdge] = useState<number[]>([0, 0, 0]),
    [cursor, scrub] = useState(-1)
  const [bundled, mark] = useState(false)
  const [c, set] = useState<Config>(
    initial?.config ??
      (mode === 3
        ? {
            ...defaults,
            data: 'XOR',
            hidden: '8',
            size: 400,
            activation: 'tanh',
            epochs: 50,
          }
        : defaults),
  )
  const [result, display] = useState<Update>(),
    [status, say] = useState('Ready'),
    [busy, wait] = useState(false),
    [shift, move] = useState(0)
  const worker = useRef<Worker | null>(null),
    playing = useRef(false),
    run = useRef<Run | undefined>(initial)
  const m = result?.run.model,
    h = result?.run.history ?? [],
    last = h.at(-1),
    n = result?.actual[1] ?? 1
  function stop() {
    playing.current = false
    worker.current?.terminate()
    worker.current = null
    wait(false)
    say('Stopped at last completed update')
  }
  function send(action: Request['action'], r = run.current) {
    if (!r) return
    const w = (worker.current ??= new Worker(
      new URL('./train.worker.ts', import.meta.url),
      { type: 'module' },
    ))
    wait(true)
    say(
      action === 'inspect'
        ? 'Preparing data…'
        : 'Computing · ' + r.config.runtime,
    )
    w.onerror = (e) => {
      stop()
      say(e.message || 'Worker failed')
    }
    w.onmessage = ({ data }: MessageEvent<Update & { error?: string }>) => {
      if (data.error) {
        stop()
        say(data.error)
        return
      }
      display(data)
      run.current = data.run
      if (
        playing.current &&
        data.run.step < data.actual[1] * data.run.config.epochs
      )
        send('epoch')
      else {
        playing.current = false
        wait(false)
        say(
          data.run.step >= data.actual[1] * data.run.config.epochs
            ? 'Target reached'
            : 'Paused',
        )
      }
    }
    w.postMessage({ run: r, action } satisfies Request)
  }
  function reset(model?: Run['model']) {
    try {
      if (!configOK(c)) throw Error('Check configuration ranges.')
      const fresh = createModel(c)
      if (model && !compatible(model, c))
        throw Error('Invalid parameters or incompatible dimensions')
      const config = model
        ? {
            ...c,
            activation: model.activation,
            hidden: model.layers
              .slice(0, -1)
              .map((l) => l.b.length)
              .join(','),
          }
        : c
      selectEdge([0, 0, 0])
      scrub(-1)
      mark(model === pretrained)
      set(config)
      stop()
      display(undefined)
      run.current = {
        config,
        model: model ?? fresh,
        name: c.data,
        history: [],
        step: 0,
      }
      send('inspect')
    } catch (e) {
      say(String(e))
    }
  }
  useEffect(() => {
    if (initial) send('inspect')
    else reset(mode === 9 ? pretrained : undefined)
    return () => worker.current?.terminate()
  }, [])
  const dirty = JSON.stringify(result?.run.config) !== JSON.stringify(c)
  const options = {
    data: datasets,
    activation: ['relu', 'tanh', 'sigmoid', 'linear'],
    optimizer: ['SGD', 'Momentum', 'Adam'],
    runtime: ['JavaScript', 'NumPy'],
  }
  const limits = {
    size: [40, 5000, 1],
    rate: [0, 10, 0.001],
    epochs: [1, 2000, 1],
    batch: [1, 512, 1],
    noise: [0, 1, 0.05],
    split: [0.05, 0.45, 0.05],
    seed: [0, 1e8, 1],
    l2: [0, 2, 0.001],
  }
  const matrix = range(10).map((i) =>
    range(10).map(
      (j) =>
        result?.prediction.filter(([a, b]) => a === i && b === j).length ?? 0,
    ),
  )
  const [unit, select] = useState(0)
  const errors =
    result?.prediction.flatMap(([a, b], i) => (a === b ? [] : [i])) ?? []
  const row = result?.validation[errors[unit % errors.length] ?? 0]
  const digits = result?.run.config.data === 'Digits'
  function histogram(values: number[]) {
    const counts = Array(25).fill(0),
      scale = values.reduce((v, t) => Math.max(v, Math.abs(t)), 1e-12)
    for (const v of values) counts[Math.round(12 + (12 * v) / scale)]++
    return (
      <>
        <small>
          −{fmt(scale)} to {fmt(scale)} · count per bin
        </small>
        <Plot series={[counts]} />
      </>
    )
  }
  const buttons = ['Start / resume', 'One batch', 'One epoch', 'Final test']
  return (
    <>
      <div className="controls">
        <a href="#history">Restore checkpoint →</a>
        <a href="#python/12">NumPy project →</a>
      </div>
      {mode === 9 && m && digits && (
        <>
          <p>
            {bundled && !result.run.step
              ? 'Starts with bundled NumPy weights trained on the training partition. '
              : ''}
            Use Reset below to train from random weights.
          </p>
          <Digit model={m} />
        </>
      )}
      <details open={mode !== 9}>
        <summary>Training configuration</summary>
        <div className="controls">
          {Object.entries(options).map(([k, opts]) => (
            <label key={k}>
              {k}
              <select
                value={c[k as keyof Config]}
                onChange={(e) => set({ ...c, [k]: e.target.value })}
              >
                {opts.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
          ))}
          <label>
            Hidden widths
            <input
              value={c.hidden}
              onChange={(e) => set({ ...c, hidden: e.target.value })}
            />
          </label>
          {Object.entries(limits).map(([k, [min, max, step]]) => (
            <label key={k}>
              {k === 'size' && c.data === 'Digits' ? 'Training cap' : k}
              <input
                type="number"
                min={min}
                max={max}
                step={step}
                value={c[k as keyof Config]}
                onChange={(e) => set({ ...c, [k]: Number(e.target.value) })}
              />
            </label>
          ))}
        </div>
        <p>
          Blank hidden widths give a linear model. Try XOR with no hidden units,
          then 8 tanh units. For instability try rate 5. Split reserves a
          validation fraction after holding out 15% for testing. NumPy uses
          local Pyodide when installed.
        </p>
        <div className="controls">
          <button onClick={() => reset()}>Reset & apply</button>
          <label>
            Import parameters
            <input
              type="file"
              accept=".json"
              onChange={async (e) => {
                try {
                  reset(JSON.parse(await e.target.files![0].text()))
                } catch {
                  say('Invalid JSON')
                }
              }}
            />
          </label>
        </div>
      </details>
      <div className="controls">
        {buttons.map((t, i) => (
          <button
            className={i === 0 ? 'primary' : ''}
            key={t}
            disabled={busy || dirty}
            onClick={() => {
              playing.current = !i
              send(i === 3 ? 'test' : i === 1 ? 'step' : 'epoch')
            }}
          >
            {t}
          </button>
        ))}
        <button
          onClick={() => {
            playing.current = false
            say('Pausing after this update')
          }}
          disabled={!busy}
        >
          Pause
        </button>
        <button onClick={stop} disabled={!busy}>
          Stop
        </button>
        <button
          disabled={!result}
          onClick={() => {
            if (result) {
              save({
                runs: [
                  {
                    ...result.run,
                    name:
                      result.run.config.data +
                      ' · ' +
                      new Date().toLocaleString(),
                  },
                  ...saved,
                ],
              })
              say('Checkpoint saved')
            }
          }}
        >
          Save checkpoint
        </button>
        <button disabled={!m} onClick={() => download('model.json', m)}>
          Export parameters
        </button>
      </div>
      <p role="status">
        {status} {dirty && result ? ' · Apply changes to continue' : ''}
      </p>
      {m && result && last && (
        <>
          <div className="panel pad">
            <output>
              Epochs completed {Math.floor(result.run.step / n)} · Batch{' '}
              {result.run.step % n} / {n} · {result.actual[0]} training examples
              · {fmt(result.ms)} ms/update
            </output>
            <div className="columns">
              <div>
                <NetworkView
                  model={m}
                  selected={selection}
                  onSelect={(i, j, k) => selectEdge([i, j, k])}
                  values={predict(m, result.sample.slice(0, -1))}
                />
                <p>
                  {m.layers.reduce(
                    (s, l) => s + l.b.length * (l.w[0].length + 1),
                    0,
                  )}{' '}
                  parameters · first training sample
                </p>
                <LiveEdge update={result} edge={selection} />
              </div>
              <div>
                <h3>Loss · training / validation</h3>
                <output>
                  {fmt(last[1])} / {fmt(last[3])}
                </output>
                <Plot series={[h.map((r) => r[1]), h.map((r) => r[3])]} />
                {!m.regression && (
                  <>
                    <h3>Accuracy · training / validation</h3>
                    <output>
                      {fmt(last[2] * 100)}% / {fmt(last[4] * 100)}%
                    </output>
                    <Plot series={[h.map((r) => r[2]), h.map((r) => r[4])]} />
                  </>
                )}
              </div>
            </div>
            {h.length > 1 && (
              <details>
                <summary>Scrub the training timeline</summary>
                <label>
                  Recorded snapshot{' '}
                  <input
                    type="range"
                    min={0}
                    max={h.length - 1}
                    value={cursor < 0 ? h.length - 1 : cursor}
                    onChange={(e) => scrub(+e.target.value)}
                  />
                </label>
                <pre>
                  {[
                    'Updates',
                    'Training loss',
                    'Training accuracy',
                    'Validation loss',
                    'Validation accuracy',
                  ]
                    .map((label, i) =>
                      m.regression && (i === 2 || i === 4)
                        ? ''
                        : label + ' ' + fmt((h[cursor] ?? last)[i]),
                    )
                    .filter(Boolean)
                    .join('\n')}
                </pre>
                <button onClick={() => scrub(-1)}>Follow latest</button>
              </details>
            )}
            {result.test && (
              <p>
                Final test loss {fmt(result.test[0])}{' '}
                {!m.regression &&
                  ' · accuracy ' + fmt(result.test[1] * 100) + '%'}
              </p>
            )}
          </div>
          {!digits && (
            <svg viewBox="0 0 400 240" className="panel w-full">
              {m.regression ? (
                <polyline
                  fill="none"
                  stroke="#adabff"
                  points={range(101)
                    .map(
                      (i) =>
                        4 * i +
                        ',' +
                        (120 - 40 * predict(m, [i / 50 - 1]).at(-1)![0]),
                    )
                    .join(' ')}
                />
              ) : (
                range(2400).map((i) => (
                  <rect
                    key={i}
                    x={(i % 60) * 6.67}
                    y={Math.floor(i / 60) * 6}
                    width="7"
                    height="6"
                    fill={
                      predict(m, [
                        (i % 60) / 15 - 1.6,
                        1.5 - Math.floor(i / 60) * 0.075,
                      ]).at(-1)![0] > 0.5
                        ? '#253857'
                        : '#462842'
                    }
                  />
                ))
              )}
              {result.validation.map(([x, y, t], i) => (
                <circle
                  key={i}
                  cx={m.regression ? (x + 1) * 200 : (x + 1.6) * 100}
                  cy={120 - y * (m.regression ? 40 : 80)}
                  r="2"
                  fill={t ? '#ff8ab4' : '#7bceff'}
                />
              ))}
            </svg>
          )}
          {!m.regression && (
            <details>
              <summary>
                Validation · {errors.length} mistakes and confusion matrix
              </summary>
              <p>
                Rows are true labels, columns are predictions. The diagonal
                counts correct answers.
              </p>
              <pre>
                {matrix
                  .slice(0, digits ? 10 : 2)
                  .map((r) =>
                    r
                      .slice(0, digits ? 10 : 2)
                      .map((v) => String(v).padStart(4))
                      .join(''),
                  )
                  .join('\n')}
              </pre>
              {digits && row && (
                <>
                  <Pixels
                    data={row
                      .slice(0, 64)
                      .map((_, i) => (i % 8 < shift ? 0 : row[i - shift]))}
                  />
                  <div className="controls">
                    <button onClick={() => select(unit + 1)}>
                      Next mistake
                    </button>
                    <button onClick={() => move((shift + 1) % 4)}>
                      Shift right · {shift}
                    </button>
                  </div>
                  True {row[64]} · probabilities{' '}
                  <pre>
                    {predict(
                      m,
                      row
                        .slice(0, 64)
                        .map((_, i) => (i % 8 < shift ? 0 : row[i - shift])),
                    )
                      .at(-1)!
                      .map(fmt)
                      .join(' ')}
                  </pre>
                </>
              )}
            </details>
          )}
          <div className="columns">
            <div>
              <h3>Weight distribution</h3>
              {histogram(m.layers.flatMap((l) => l.w.flat()))}
            </div>
            <div>
              <h3>Last batch gradients</h3>
              {result.grad.some((l) => l.w.some((r) => r.some(Boolean))) ? (
                histogram(result.grad.flatMap((l) => l.w.flat()))
              ) : (
                <p>Take a training step to inspect gradients.</p>
              )}
            </div>
          </div>
          <details>
            <summary>Weights, biases and last batch gradients</summary>
            <pre>{JSON.stringify({ model: m, gradients: result.grad })}</pre>
          </details>
        </>
      )}
    </>
  )
}

function LiveEdge({ update, edge }: { update: Update; edge: number[] }) {
  const [i, j, k] = edge,
    { run, previous, grad } = update,
    w = run.model.layers[i].w[j][k]
  const signal = predict(run.model, update.sample.slice(0, -1))[i][k]
  const old = previous?.layers[i].w[j][k]
  return (
    <div className="inspect">
      <h3>
        Layer {i + 1} · unit {j} · input {k}
      </h3>
      <pre>
        {fmt(w)} × {fmt(signal)} = {fmt(w * signal)}
      </pre>
      {old !== undefined && (
        <>
          <p>
            Last batch · {run.config.optimizer} · rate {run.config.rate}. The
            gradient averages the batch. The contribution above uses one example
            after the update.
          </p>
          <pre>
            {'Previous ' +
              fmt(old) +
              '\nData gradient ' +
              fmt(grad[i].w[j][k]) +
              '\nL2 gradient ' +
              fmt(old * run.config.l2) +
              '\nActual change ' +
              fmt(w - old) +
              '\nCurrent ' +
              fmt(w)}
          </pre>
        </>
      )}
    </div>
  )
}
