import { connections } from './connections'
import { useState } from 'react'
import katex from 'katex'
import { concepts } from './course'
import { domain, probes } from './probes'
import { Slider, fmt } from './shared'
import { range } from './engine'
import { useStore } from './store'
const dictionary: Record<string, string> = {
  gradient:
    'A list of slopes, one per adjustable parameter. Each holds all other parameters fixed.',
  loss: 'A number that scores how costly a prediction is. Training tries to reduce it.',
  derivative:
    'The local rate of change of an output with respect to one input.',
  parameter: 'A stored number that training can adjust, such as one weight.',
  logit: 'A raw class score before probabilities are computed.',
  activation: 'A neuron’s output after applying its nonlinear function.',
  bias: 'An additive offset shared across examples for one neuron.',
  weight: 'The multiplier on one incoming connection.',
  matrix: 'A rectangular array indexed by row and column.',
  vector: 'An ordered sequence of numerical coordinates.',
  sigmoid:
    'A smooth gate mapping a real number to a value between zero and one.',
  ReLU: 'A function returning the larger of zero and the input.',
  softmax: 'Exponentiate shifted class scores and divide by their total.',
  epoch: 'One pass through the training examples.',
  batch: 'A group of examples used together to estimate a gradient.',
  slope: 'The output change per unit change of the input.',
  feature: 'One measured property used as a model input.',
  label: 'The target category attached to a supervised example.',
  inference: 'Making a prediction while holding parameters fixed.',
}
export function Terms({ text }: { text: string }) {
  const [term, pick] = useState('')
  const parts = text.split(
    new RegExp('\\b((?:' + Object.keys(dictionary).join('|') + ')s?)\\b', 'gi'),
  )
  return (
    <>
      <p>
        {parts.map((s, i) => {
          if (!(i % 2)) return s
          const key = Object.keys(dictionary).find(
            (k) =>
              k.toLowerCase() === s.toLowerCase() ||
              k.toLowerCase() + 's' === s.toLowerCase(),
          )!
          return (
            <button
              key={i}
              className="term"
              title={dictionary[key]}
              onClick={() => pick(term === key ? '' : key)}
            >
              {s}
            </button>
          )
        })}
      </p>
      {term && (
        <div className="inspect" role="note">
          <strong>{term}</strong> · {dictionary[term]}
        </div>
      )}
    </>
  )
}
export function Probe({ day, j }: { day: number; j: number }) {
  const [label, start, py, f, challenge] = probes[day][j],
    [min, max] = domain(day, j)
  const [x, set] = useState(start),
    values = range(max - min + 1).map((i) => f(i + min))
  const lo = Math.min(0, ...values),
    hi = Math.max(1, ...values),
    y = (a: number) => 122 - (110 * (a - lo)) / (hi - lo)
  return (
    <div className="probe">
      <h3>{label}</h3>
      <p>{challenge}</p>
      <svg
        viewBox="0 0 380 146"
        role="img"
        aria-label={label + ' at ' + x + ' equals ' + fmt(f(x))}
      >
        <path d={'M10 ' + y(0) + 'H370'} stroke="#61687d" />
        {values.map((v, i) => (
          <g
            key={i}
            transform={'translate(' + (18 + (i * 344) / (max - min)) + ',0)'}
            onClick={() => set(i + min)}
            style={{ cursor: 'pointer' }}
          >
            <title>
              {i + min} → {fmt(v)}
            </title>
            <rect x={-9} width={18} height={140} fill="transparent" />
            <path
              d={'M0 ' + y(0) + 'V' + y(v)}
              stroke={x === i + min ? '#ffcf76' : '#626aa2'}
              strokeWidth={10}
            />
            <circle
              cy={y(v)}
              r="4"
              fill={x === i + min ? '#ffde94' : '#b4baff'}
            />
            <text y="140" fontSize="10" fill="#bbc0d3" textAnchor="middle">
              {i + min}
            </text>
          </g>
        ))}
      </svg>
      <div className="controls">
        <Slider name="x" min={min} max={max} step={1} value={x} set={set} />
        <output>Result {fmt(f(x))}</output>
        <button onClick={() => set(start)}>Reset</button>
      </div>
      <pre>
        {'import numpy as np\nx = ' +
          x +
          '\nprint(' +
          py +
          ')  # ≈ ' +
          fmt(f(x))}
      </pre>
    </div>
  )
}
function Neuron({ step, showCode }: { step: number; showCode: boolean }) {
  const [values, set] = useState([2, 1, 1, -3, 2]),
    [x, y, w, v, b] = values,
    z = x * w + y * v + b
  const parts = [
    `x = [${x}, ${y}]`,
    `w = [${w}, ${v}]`,
    'products = [a*b for a,b in zip(x,w)]',
    'total = sum(products)',
    `z = total + (${b})`,
    'activation = max(0,z)',
    'print(activation)',
  ]
  const results = [
    list(x, y),
    list(w, v),
    list(x * w, y * v),
    x * w + y * v,
    z,
    Math.max(0, z),
    Math.max(0, z),
  ]
  function list(a: number, b: number) {
    return '[' + fmt(a) + ', ' + fmt(b) + ']'
  }
  return (
    <>
      <div className="flow">
        {['x', '× w', 'Σ', '+ b', 'ReLU'].map((name, i) => (
          <span className={step >= [0, 1, 3, 4, 5][i] ? 'lit' : ''} key={name}>
            {name}
          </span>
        ))}
      </div>
      <svg
        viewBox="0 0 480 162"
        role="img"
        aria-label="Two weighted inputs join at a sum and feed a rectifier"
      >
        {[x, y].map((a, i) => (
          <g key={i}>
            <path
              d={'M55 ' + (39 + 84 * i) + ' L220 81'}
              stroke={
                step < 1 ? '#3b4051' : [w, v][i] < 0 ? '#f07888' : '#52d9a5'
              }
              strokeWidth={3}
            />
            <circle
              cx={42}
              cy={39 + i * 84}
              r="23"
              stroke="#979eff"
              fill="#212441"
            />
            <text x={42} y={44 + i * 84}>
              {a}
            </text>
            {step >= 1 && (
              <text x="128" y={33 + i * 103}>
                × {[w, v][i]}
                {step >= 2 ? ' = ' + fmt(a * [w, v][i]) : ''}
              </text>
            )}
          </g>
        ))}
        {step >= 3 && (
          <>
            <path d="M218 81H426" stroke="#8a98ee" strokeWidth="2" />
            <circle cx="219" cy="81" r="25" fill="#2b2c48" stroke="#a6aaff" />
            <text x="219" y="86">
              {fmt(x * w + y * v)}
            </text>
          </>
        )}
        {step >= 4 && (
          <text x="283" y="62">
            + ({b})
          </text>
        )}
        {step >= 5 && (
          <>
            <rect
              x="323"
              y="58"
              width="62"
              height="46"
              rx="8"
              fill="#22342e"
              stroke="#52d9a5"
            />
            <text x="354" y="86">
              ReLU
            </text>
          </>
        )}
        {step >= 6 && (
          <text x="451" y="86">
            {fmt(Math.max(0, z))}
          </text>
        )}
      </svg>
      <pre>
        {parts.slice(0, showCode ? 7 : step + 1).join('\n')}
        {'\n→ ' + results[Math.min(step, 6)]}
      </pre>
      {step >= 7 && (
        <div className="controls">
          {values.map((n, i) => (
            <Slider
              key={i}
              name={['x₁', 'x₂', 'w₁', 'w₂', 'bias'][i]}
              value={n}
              set={(v) => set(values.map((a, k) => (i === k ? v : a)))}
            />
          ))}
        </div>
      )}
    </>
  )
}
const neuronSteps = [
  'Start with two measurements. Keep their order fixed.',
  'Give each input a signed multiplier. Which input counts against activation?',
  'Multiply matching entries. A negative product subtracts evidence.',
  'Sum the products into a single score. Opposite signs can cancel.',
  'Add one bias after the sum. It moves the threshold independently of the inputs.',
  'ReLU clips a negative score to zero.',
  'Read the activation as the next layer’s input.',
  'Change one value at a time. Find the smallest integer bias producing a positive result.',
  'Use the original inputs and weights. Predict what changing bias to −2 does.',
  'Rebuild the computation from an empty function in the Python lab.',
]
export function Guided({
  day,
  j,
  practice,
  nextConcept,
}: {
  day: number
  j: number
  practice: React.ReactNode
  nextConcept?: () => void
}) {
  const item = concepts[day][j],
    neuron = day === 1 && j === 2
  const steps = neuron
    ? neuronSteps
    : [
        item[1],
        item[2],
        item[4],
        probes[day][j][4],
        item[8],
        connections[day][j][1],
      ]
  const [step, go] = useState(0),
    [detail, show] = useState(''),
    [replay, again] = useState(0)
  const reduced = useStore((s) => s.reduced)
  function move(n: number) {
    go(n)
    show('')
  }
  return (
    <section className="panel pad lecture">
      <div className="eyebrow">
        Guided learning · {step + 1} / {steps.length}
      </div>
      <h2>{item[0]}</h2>
      <div className="timeline">
        {steps.map((_, i) => (
          <button
            key={i}
            onClick={() => move(i)}
            aria-current={step === i ? 'step' : undefined}
          >
            {i + 1}
          </button>
        ))}
      </div>
      <div key={step + '-' + replay} className={reduced ? '' : 'reveal'}>
        <Terms text={steps[step]} />
      </div>
      {neuron ? (
        <Neuron step={step} showCode={detail === 'Show code'} />
      ) : step === 3 || detail === 'Show code' ? (
        <Probe day={day} j={j} />
      ) : null}
      {(detail === 'Show calculation' || (!neuron && step === 2)) && (
        <div className="inspect">
          <div
            className="overflow-auto"
            dangerouslySetInnerHTML={{ __html: katex.renderToString(item[3]) }}
          />
          <p>{item[4]}</p>
        </div>
      )}
      {detail === 'Explain further' && <Terms text={item[8]} />}
      {detail === 'Try yourself' || step === (neuron ? 8 : 5) ? practice : null}
      {neuron && step === 9 && <a href="#python/7">Implement the neuron →</a>}
      <div className="controls">
        {[
          'Explain further',
          'Show calculation',
          'Show code',
          'Try yourself',
        ].map((t) => (
          <button
            key={t}
            className={detail === t ? 'active' : ''}
            onClick={() => show(detail === t ? '' : t)}
          >
            {t}
          </button>
        ))}
      </div>
      {step === steps.length - 1 && <LinkConcept day={day} j={j} />}
      <div className="between">
        <button disabled={!step} onClick={() => move(step - 1)}>
          Previous
        </button>
        <button onClick={() => again(replay + 1)}>Replay</button>
        <button
          className="primary"
          onClick={() => {
            if (step !== steps.length - 1) move(step + 1)
            else if (nextConcept) nextConcept()
            else document.getElementById('workshop')?.scrollIntoView()
          }}
        >
          {step !== steps.length - 1
            ? 'Next'
            : nextConcept
              ? 'Next concept'
              : 'Workshop'}
        </button>
      </div>
    </section>
  )
}

export function LinkConcept({ day, j }: { day: number; j: number }) {
  const [trap, transfer, path] = connections[day][j],
    [d, i] = path.split('/').map(Number)
  return (
    <section className="inspect">
      <h3>Check your reasoning</h3>
      <Terms text={trap} />
      <p>{transfer}</p>
      <a href={'#lesson/' + path}>Connect to {concepts[d][i][0]} →</a>
    </section>
  )
}
