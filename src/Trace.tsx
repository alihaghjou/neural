import katex from 'katex'
import { Graph } from './Graph'
import { useState, useEffect, lazy, Suspense } from 'react'
import { inspectEdge, small } from './inspection'
import { type Model, range } from './engine'
import { fmt, Slider } from './shared'
import { NetworkView } from './scene'
import { grade, useStore } from './store'
const Highlight = lazy(() => import('./Highlight'))
const stages = [
  [
    'Assign inputs',
    'The two features form a column. The target is kept outside the network.',
  ],
  [
    'Weight each signal',
    'Multiply each input by its own connection strength. Read a row across to see all contributions to one unit.',
  ],
  [
    'Add terms and bias',
    'Add the two products in each row and one offset. The offset shifts the response even for zero input.',
  ],
  [
    'Activate hidden units',
    'Sigmoid converts each signed sum z to a gate h between zero and one.',
  ],
  [
    'Propagate forward',
    'Each gate is now an input. Scale it by the corresponding output weight.',
  ],
  [
    'Predict',
    'Sum the output contributions with the output bias. The linear output can represent any real target.',
  ],
  [
    'Measure error',
    'Subtract the target and square the difference. This is squared error for one example.',
  ],
  [
    'Differentiate loss',
    'Twice the residual gives the sensitivity to the prediction. Its sign tells which way to move.',
  ],
  [
    'Follow the chain rule',
    'Send the slope backward through each output weight. A negative weight reverses the direction.',
  ],
  [
    'Output gradients',
    'Multiply the loss slope by the hidden activation that crossed each output edge.',
  ],
  [
    'Hidden slopes',
    'A sigmoid gate has local slope h(1−h). Multiply by its incoming derivative to obtain the slope at its sum.',
  ],
  [
    'Weight gradients',
    'Multiply each hidden slope by each input. The outer product gives a two-by-two matrix.',
  ],
  [
    'Bias gradients',
    'A bias is added once, so its derivative is one. The slope at the sum passes through unchanged.',
  ],
  [
    'Update together',
    'Subtract rate times gradient from every old parameter simultaneously. Using updated output weights too early changes the hidden gradient.',
  ],
  [
    'Predict again',
    'Pass the same features through the updated parameters. Only the parameters have changed.',
  ],
  [
    'Compare losses',
    'A lower loss means this update helped this example. It says nothing yet about unseen data.',
  ],
]
const concise = [
  'x, t = row[:2], row[2]',
  'products = W * x',
  'z = products.sum(axis=1) + b',
  'h = 1/(1+np.exp(-z))',
  'terms = v * h',
  'p = terms.sum() + c',
  'L = (p-t)**2',
  'dp = 2*(p-t)',
  'dh = dp*v',
  'dv = dp*h',
  'dz = dh*h*(1-h)',
  'dW = dz[:,None]*x',
  'db, dc = dz, dp',
  'W,b,v,c = W-r*dW,b-r*db,v-r*dv,c-r*dc',
  'p2 = v @ (1/(1+np.exp(-(W@x+b)))) + c',
  'L2 = (p2-t)**2',
]
const list = (a: number[]) => a.map(fmt).join(', ')
export function Inspector({
  model,
  row,
  edge,
  rate,
}: {
  model: Model
  row: number[]
  edge: number[]
  rate: number
}) {
  const [l, j, k] = edge,
    t = inspectEdge(model, row, edge, rate)
  return (
    <section className="inspect">
      <span className="eyebrow">
        Layer {l + 1} · neuron {j} · input {k}
      </span>
      <p>
        The selected input scales both the forward contribution and the backward
        weight gradient. All values use this example and the current parameters.
      </p>
      <div
        className="overflow-auto"
        dangerouslySetInnerHTML={{
          __html: katex.renderToString(
            String.raw`w'_{${j},${k}}=\color{#eacb76}{${fmt(t.weight)}}-${rate}\,(${fmt(t.grad)})\approx ${fmt(t.weight + t.delta)}`,
          ),
        }}
      />
      <pre>{`w = ${fmt(t.weight)}     input = ${fmt(t.input)}
contribution = ${fmt(t.weight)} × ${fmt(t.input)} = ${fmt(t.product)}
∂L/∂w = ${fmt(t.grads[l].b[j])} × ${fmt(t.input)} = ${fmt(t.grad)}
central difference = ${fmt(t.numeric)}
Δw = −${rate} × ${fmt(t.grad)} = ${fmt(t.delta)}
w′ = ${fmt(t.weight)} − ${rate} × ${fmt(t.grad)} = ${fmt(t.after.layers[l].w[j][k])}`}</pre>
      <code>
        W[{l}][{j}, {k}] -= rate * dW[{l}][{j}, {k}]
      </code>
    </section>
  )
}
export default function Trace() {
  const [model, set] = useState(small),
    [row, assign] = useState([1, 2, 1]),
    [edge, select] = useState([0, 0, 0]),
    [step, go] = useState(0),
    [rate, adjust] = useState(0.1),
    [auto, play] = useState(false),
    [speed, pace] = useState(1800),
    [advanced, mode] = useState(false),
    [answer, type] = useState(''),
    [message, say] = useState(''),
    [previous, remember] = useState('')
  useEffect(() => {
    say('')
    type('')
  }, [model, row, rate])
  const [diagram, feedback] = useState('')
  function chooseEdge(e: number[]) {
    select(e)
    feedback('')
    type('')
    say('')
    jump(e[0] === 0 ? 11 : 9)
  }
  const reduced = useStore((s) => s.reduced)
  const [l, j, k] = edge,
    [hidden, out] = model.layers
  const t = inspectEdge(model, row, edge, rate),
    [x, h, [p]] = t.a,
    v = out.w[0],
    g = t.grads,
    dp = 2 * (p - row[2]),
    [title, why] = stages[step]
  const sums = hidden.w.map((w, i) => w[0] * x[0] + w[1] * x[1] + hidden.b[i])
  const lines = [
    'x = [' + list(x) + '] · target = ' + row[2],
    hidden.w
      .map(
        (w, i) =>
          'Unit ' +
          i +
          ' · ' +
          w
            .map((n, u) => fmt(n) + ' × ' + x[u] + ' = ' + fmt(n * x[u]))
            .join('   '),
      )
      .join('\n'),
    hidden.w
      .map(
        (w, i) =>
          list(w.map((n, u) => n * x[u])) +
          ' plus bias ' +
          fmt(hidden.b[i]) +
          ' → ' +
          fmt(sums[i]),
      )
      .join('\n'),
    sums
      .map((z, i) => '1 / (1 + exp(−(' + fmt(z) + '))) = ' + fmt(h[i]))
      .join('\n'),
    v
      .map((w, i) => fmt(w) + ' × ' + fmt(h[i]) + ' = ' + fmt(w * h[i]))
      .join('\n'),
    list(v.map((w, i) => w * h[i])) + ' plus ' + fmt(out.b[0]) + ' → ' + fmt(p),
    '(' + fmt(p) + ' − ' + row[2] + ')² = ' + fmt(t.before),
    'dL/dp = 2 × (' + fmt(p) + ' − ' + row[2] + ') = ' + fmt(dp),
    v
      .map(
        (w, i) =>
          'dL/dh' + i + ' = ' + fmt(dp) + ' × ' + fmt(w) + ' = ' + fmt(dp * w),
      )
      .join('\n'),
    h
      .map(
        (a, i) =>
          'dL/dv' +
          i +
          ' = ' +
          fmt(dp) +
          ' × ' +
          fmt(a) +
          ' = ' +
          fmt(g[1].w[0][i]),
      )
      .join('\n'),
    h
      .map(
        (a, i) =>
          'dL/dz' +
          i +
          ' = ' +
          fmt(dp * v[i]) +
          ' × ' +
          fmt(a) +
          ' × ' +
          fmt(1 - a) +
          ' = ' +
          fmt(g[0].b[i]),
      )
      .join('\n'),
    g[0].w
      .map(
        (r, i) => fmt(g[0].b[i]) + ' × [' + list(x) + '] = [' + list(r) + ']',
      )
      .join('\n'),
    'Hidden = [' + list(g[0].b) + '] · output = ' + fmt(dp),
    'Selected w′ = ' +
      fmt(t.weight) +
      ' − ' +
      rate +
      ' × ' +
      fmt(t.grad) +
      ' = ' +
      fmt(t.weight + t.delta),
    'New hidden = [' +
      list(t.nextValues[1]) +
      '] · prediction = ' +
      fmt(t.nextValues[2][0]),
    'Loss ' +
      fmt(t.before) +
      ' → ' +
      fmt(t.next) +
      ' · change ' +
      fmt(t.next - t.before),
  ]
  const selectedUpdate =
    l === 0
      ? 'W[' + j + ', ' + k + '] - r * dW[' + j + ', ' + k + ']'
      : 'v[' + k + '] - r * dv[' + k + ']'
  const code = [
    'import numpy as np',
    'row = np.array(' + JSON.stringify(row) + ')',
    'W = np.array(' + JSON.stringify(hidden.w) + ')',
    'b = np.array(' + JSON.stringify(hidden.b) + ')',
    'v = np.array(' + JSON.stringify(v) + ')',
    'c, r = ' + out.b[0] + ', ' + rate,
    ...concise.slice(0, 13),
    'selected_next = ' + selectedUpdate,
    ...concise.slice(13),
  ].join('\n')
  useEffect(() => {
    if (!auto) return
    if (step === 15) {
      play(false)
      return
    }
    const id = setTimeout(() => go(step + 1), speed)
    return () => clearTimeout(id)
  }, [step, auto, speed])
  function jump(i: number) {
    go(i)
    play(false)
  }
  function edit(value: number, bias = false) {
    const next = structuredClone(model)
    if (bias) next.layers[l].b[j] = value
    else next.layers[l].w[j][k] = value
    set(next)
  }
  return (
    <article className="trace">
      <div className="between">
        <h2>One example, one update</h2>
        <button onClick={() => mode(!advanced)}>
          {advanced ? 'Beginner mode' : 'Advanced mode'}
        </button>
      </div>
      <p>2 inputs → 2 sigmoid units → 1 linear prediction · squared error</p>
      <details>
        <summary>Notation and shapes</summary>
        <p>
          x contains two input features, t is the target, and W is a two-by-two
          weight matrix. Each row belongs to one hidden unit. Add the bias
          vector b to obtain sums z. The sigmoid σ turns z into hidden
          activations h.
        </p>
        <p>
          Two output weights v and one scalar bias c give prediction p. Loss L
          measures its squared error. A leading d in the code means the loss
          derivative with respect to the named value. The learning rate r sets
          update size. A prime or suffix 2 denotes the result after updating.
        </p>
      </details>
      <div className="timeline">
        {stages.map(([name], i) => (
          <button
            key={name}
            title={name}
            aria-current={step === i ? 'step' : undefined}
            onClick={() => jump(i)}
          >
            {i + 1}
          </button>
        ))}
      </div>
      <NetworkView
        model={step >= 14 ? t.after : model}
        values={step >= 14 ? t.nextValues : t.a}
        limit={step < 3 ? 0 : step < 5 ? 1 : 2}
        selected={edge}
        onSelect={(a, b, c) => chooseEdge([a, b, c])}
      />
      <h3>
        {step >= 7 && step <= 12
          ? 'Sensitivity of loss · read right to left'
          : 'Original forward graph · read left to right'}
      </h3>
      <Graph
        t={t}
        model={model}
        step={step}
        selected={edge}
        choose={(n, e) => {
          if (e) {
            select(e)
            feedback('')
            type('')
            say('')
          }
          jump(n)
        }}
      />
      <small>
        Choose a node to inspect its operation. W maps inputs to hidden units, b
        shifts their sums, v weights the gates, and c offsets prediction p.
        Indices start at zero.
      </small>
      <div className="flow">
        {['x', '× W', '+ b', 'σ', '× v', '+ c', 'L'].map((label, i) => (
          <button
            key={label}
            className={
              i === (step < 7 ? step : [6, 4, 4, 3, 1, 2, 1, 5, 6][step - 7])
                ? 'active'
                : ''
            }
            onClick={() => jump(i)}
          >
            {label}
          </button>
        ))}
      </div>
      <small>
        {step >= 7 && step <= 12
          ? '← Reverse pass · derivatives flow toward the inputs'
          : 'Forward path → · σ denotes sigmoid · L denotes loss'}
      </small>
      <div className="controls">
        <button disabled={!step} onClick={() => jump(step - 1)}>
          Previous
        </button>
        <button
          className="primary"
          onClick={() => {
            if (step === 15) go(0)
            play(!auto)
          }}
        >
          {auto ? 'Pause' : step === 15 ? 'Replay' : 'Play'}
        </button>
        <button disabled={step === 15} onClick={() => jump(step + 1)}>
          Next
        </button>
        <Slider
          name="Delay ms"
          min={500}
          max={5000}
          step={100}
          value={speed}
          set={pace}
        />
      </div>
      <div key={step} className={reduced ? '' : 'reveal'} aria-live="polite">
        <h3>
          {step + 1}. {title}
        </h3>
        <p>{why}</p>
        <pre>{lines[step]}</pre>
        <code>{concise[step]}</code>
      </div>
      {advanced && (
        <Suspense fallback={<pre>{code}</pre>}>
          <Highlight code={code} line={step + 7 + (step > 13 ? 1 : 0)} />
        </Suspense>
      )}
      <div className="controls">
        {row.map((a, i) => (
          <Slider
            key={i}
            name={['First input', 'Second input', 'Target'][i]}
            value={a}
            set={(n) => assign(row.map((b, u) => (i === u ? n : b)))}
          />
        ))}
        <label>
          Inspect edge
          <select
            value={edge.join()}
            onChange={(e) => chooseEdge(e.target.value.split(',').map(Number))}
          >
            {model.layers.flatMap((layer, i) =>
              layer.w.flatMap((r, j) =>
                range(r.length).map((k) => (
                  <option key={[i, j, k].join()} value={[i, j, k].join()}>
                    {i ? 'Output' : 'Hidden ' + j} ← {k}
                  </option>
                )),
              ),
            )}
          </select>
        </label>
        <Slider name="Weight" value={t.weight} step={0.05} set={edit} />
        <Slider
          name="Bias"
          value={model.layers[l].b[j]}
          step={0.05}
          set={(n) => edit(n, true)}
        />
        <Slider
          name="Learning rate"
          min={0}
          max={1}
          step={0.01}
          value={rate}
          set={adjust}
        />
      </div>
      <details open={step === 9 || step === 11 || step === 13}>
        <summary>Trace selected edge and check its gradient</summary>
        <Inspector model={model} row={row} edge={edge} rate={rate} />
      </details>
      <details>
        <summary>Read the diagram</summary>
        <p>
          Select the edge carrying the first input into the second hidden unit.
          Use the graph or edge selector.
        </p>
        <button
          onClick={() => {
            const ok = edge.join() === '0,1,0'
            if (ok) grade('diagram', true)
            feedback(
              ok
                ? 'Correct. Row 1 is the second unit, column 0 is the first input.'
                : l === 1
                  ? 'That edge leads to the output. Start in the input layer.'
                  : 'Read destination row first, source column second. Indices begin at zero.',
            )
          }}
        >
          Check edge
        </button>
        <output>{diagram}</output>
      </details>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          const ok = Math.abs(+answer - t.weight - t.delta) < 0.001
          grade('trace', ok)
          say(
            ok
              ? 'Correct. All six weights update together.'
              : 'Check the sign. Multiply the gradient by the rate before subtracting.',
          )
        }}
      >
        <p>
          Calculate the selected weight after one update, within 0.001. Its
          slope is {fmt(t.grad)}.
        </p>
        <div className="controls">
          <input
            aria-label="Updated weight"
            required
            type="number"
            step="any"
            value={answer}
            onChange={(e) => type(e.target.value)}
          />
          <button>Check update</button>
          <output>{message}</output>
        </div>
      </form>
      <div className="controls">
        <button
          onClick={() => {
            remember(lines[15] + ' · ' + lines[13])
            set(t.after)
            jump(0)
            say('')
            type('')
          }}
        >
          Apply all gradients
        </button>
        <button
          onClick={() => {
            set(small())
            assign([1, 2, 1])
            adjust(0.1)
            jump(0)
            remember('')
            say('')
            type('')
          }}
        >
          Reset graph
        </button>
      </div>
      {previous && <pre>Last update · {previous}</pre>}
    </article>
  )
}
