import Editor, { loader } from '@monaco-editor/react'
import { useEffect, useRef, useState } from 'react'
import { codeFor, exercises, setup, cost, nativeSource } from './exercises'
import { save, useStore, grade, download } from './store'
import { compatible, defaults, predict, type Model } from './engine'
import { Plot } from './shared'
loader.config({ paths: { vs: new URL('./vs', document.baseURI).href } })
export default function Coding({ index }: { index: number }) {
  if (!Number.isInteger(index) || !exercises[index]) index = 0
  const ex = exercises[index],
    stored = useStore((s) => s.code),
    code = stored[index] ?? codeFor(ex)
  const [out, set] = useState(
      'Ready · Local Python assets preferred, CDN fallback.',
    ),
    [vars, inspect] = useState(''),
    [plot, chart] = useState<number[]>([]),
    [busy, wait] = useState(false)
  const [difference, compare] = useState<number>()
  const [model, trained] = useState<Model>()
  const ref = useRef<Worker | null>(null)
  function edit(v: string) {
    save({ code: { ...stored, [index]: v } })
  }
  function stop() {
    ref.current?.terminate()
    ref.current = null
    wait(false)
    set('Stopped')
  }
  useEffect(
    () => () => {
      ref.current?.terminate()
      ref.current = null
    },
    [],
  )
  function run(test: boolean) {
    const w = (ref.current = new Worker(
      new URL('./code.worker.ts', import.meta.url),
      { type: 'module' },
    ))
    trained(undefined)
    wait(true)
    set('Starting isolated Python worker…')
    inspect('')
    chart([])
    const timer = setTimeout(() => {
      if (ref.current === w) {
        stop()
        set('90-second limit reached. Check the connection and any loops.')
      }
    }, 90000)
    w.onerror = (e) => {
      if (ref.current !== w) return
      stop()
      set(e.message)
    }
    w.onmessage = ({ data }) => {
      if (ref.current !== w) return
      clearTimeout(timer)
      stop()
      set(data.output + (data.error ?? (test ? 'Tests passed' : 'Finished')))
      if (test && !data.error) grade('code' + index, true)
      if (data.model && compatible(data.model, defaults)) {
        trained(data.model)
        const p = predict(data.model, data.input).at(-1)!
        compare(
          Math.max(...p.map((v, i) => Math.abs(v - data.probabilities[i]))),
        )
      }
      inspect(data.variables ?? '')
      chart(data.plot ?? [])
    }
    w.postMessage({ code, project: index === 12, tests: test ? ex.tests : '' })
  }
  return (
    <>
      <select
        aria-label="Exercise"
        value={index}
        onChange={(e) => (location.hash = 'python/' + e.target.value)}
      >
        {exercises.map((e, i) => (
          <option key={i} value={i}>
            {i + 1} · {e.title}
          </option>
        ))}
      </select>
      <h2>{ex.title}</h2>
      <p>
        Implement <code>{ex.signature}</code> to satisfy these numerical checks.
        Only run code you trust. Workers can access this origin’s data and
        network.
      </p>
      <details>
        <summary>Expected outputs and numerical checks</summary>
        <pre>{ex.tests}</pre>
        <p>
          The last argument of check is the expected value. Compare shapes
          first, then signs and scales.
        </p>
      </details>
      <details>
        <summary>Hint</summary>
        {ex.hint}
        <details>
          <summary>Next hint · key operation</summary>
          <code>{ex.solution.split('\n')[0]}</code>
        </details>
      </details>
      <details>
        <summary>Computational cost</summary>
        <p>{cost(index)}</p>
      </details>
      <details>
        <summary>Provided data and helper functions</summary>
        <pre>{setup}</pre>
      </details>
      <div className="controls">
        <button className="primary" disabled={busy} onClick={() => run(false)}>
          Run code
        </button>
        <button disabled={busy} onClick={() => run(true)}>
          Run tests
        </button>
        <button disabled={!busy} onClick={stop}>
          Stop
        </button>
        <button
          onClick={() => download('challenge.py', nativeSource(code, ex))}
        >
          Export native challenge
        </button>
        <button onClick={() => edit(codeFor(ex))}>Reset code</button>
        <button onClick={() => edit(codeFor(ex, true))}>Reveal solution</button>
      </div>
      {model && (
        <div className="controls">
          <p>
            Same weights and first validation image · maximum probability
            difference between NumPy and JavaScript{' '}
            {difference?.toExponential(3)}
          </p>
          <button onClick={() => download('python-model.json', model)}>
            Export Python weights
          </button>
          <a href="#projects">Import them in Final Projects →</a>
        </div>
      )}
      <div className="columns">
        <Editor
          height="490px"
          theme="vs-dark"
          language="python"
          value={code}
          onChange={(v) => edit(v ?? '')}
          options={{
            minimap: { enabled: false },
            fontSize: 14,
            automaticLayout: true,
            wordWrap: 'on',
          }}
        />
        <div className="panel pad">
          <h3>Output & tests</h3>
          <pre role="status">{out}</pre>
          <h3>Variables</h3>
          <pre>{vars || 'Run to inspect values'}</pre>
          {plot.length > 0 && <Plot series={[plot]} />}
        </div>
      </div>
    </>
  )
}
