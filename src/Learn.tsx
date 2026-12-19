import { isCorrect } from './course'
import { connections } from './connections'
import { Rubric, misconceptions } from './Assessment'
import { Guided, Probe, Terms, LinkConcept } from './Guided'
import { useEffect, useState } from 'react'
import katex from 'katex'
import 'katex/dist/katex.min.css'
import {
  workshops,
  concepts,
  days,
  projects,
  projectExercise,
  number,
  type Concept,
} from './course'
import { save, useStore, grade } from './store'
import { Lab, Landscape } from './Labs'
import { Slider, fmt } from './shared'
import { codeFor, exercises } from './exercises'
import { Bookmark, Maximize2 } from 'lucide-react'
export function Notes({ day }: { day: number }) {
  const notes = useStore((s) => s.notes)
  return (
    <textarea
      aria-label="Personal notes"
      placeholder="Explain it in your own words…"
      rows={5}
      value={notes[day] ?? ''}
      onChange={(e) => save({ notes: { ...notes, [day]: e.target.value } })}
    />
  )
}
function Question({ item, id }: { item: Concept; id: string }) {
  const [value, set] = useState(''),
    [msg, say] = useState('')
  const [d, i] = id.split('.').map(Number)
  const [q, ...choices] = item[5].split('? ')
  return (
    <>
      <h3>Predict & check</h3>
      <p>
        {q}
        {q.endsWith('?') ? '' : '?'}
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          const ok = isCorrect(item[6], value)
          grade(id, ok)
          say(
            ok
              ? 'Correct. ' + item[6]
              : 'Try again. ' +
                  (misconceptions[id]?.[value.trim()] ??
                    (connections[d]?.[i]?.[0] ?? '') + ' ' + item[7]) +
                  ' Review ' +
                  item[0] +
                  '.',
          )
        }}
      >
        {choices.length ? (
          <select
            aria-label="Answer"
            required
            value={value}
            onChange={(e) => set(e.target.value)}
          >
            <option value="">Select</option>
            {choices[0].split(' | ').map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        ) : (
          <input
            required
            aria-label="Answer"
            value={value}
            onChange={(e) => set(e.target.value)}
          />
        )}
        <div className="controls">
          <button className="primary">Check answer</button>
          <button type="button" onClick={() => say(item[7])}>
            Hint
          </button>
          <button type="button" onClick={() => say(item[6] + ' · ' + item[7])}>
            Solution
          </button>
        </div>
        <output aria-live="polite">{msg}</output>
      </form>
    </>
  )
}
export default function Learn({ day, math }: { day: number; math: boolean }) {
  const missed = useStore((s) => s.missed),
    passed = useStore((s) => s.passed),
    marks = useStore((s) => s.bookmarks)
  const plan = workshops[day],
    list = concepts[day],
    id = (j: number) => day + '.' + j
  const requested = Number(location.hash.split('/')[2])
  const [j, pick] = useState(
      list[requested]
        ? requested
        : Math.max(
            0,
            list.findIndex((_, i) => missed.includes(id(i)) || !passed[id(i)]),
          ),
    ),
    [focus, toggle] = useState(false),
    [tab, show] = useState(0),
    [guided, guide] = useState(false),
    [left, openLeft] = useState(true),
    [right, openRight] = useState(true),
    [mobile, view] = useState(0)
  const item = list[j],
    bookmarked = marks.includes(day),
    exercise = projectExercise[day]
  useEffect(() => {
    if (!math) save({ day })
  }, [day, math])
  return (
    <>
      <div className="between">
        <h2>
          Day {number(day)} · {days[day]}
        </h2>
        <div className="controls">
          <button
            title="Bookmark"
            className={bookmarked ? 'active' : ''}
            onClick={() =>
              save({
                bookmarks: bookmarked
                  ? marks.filter((i) => i !== day)
                  : [...marks, day],
              })
            }
          >
            <Bookmark />
          </button>
          <button title="Focus mode" onClick={() => toggle(!focus)}>
            <Maximize2 />
          </button>
        </div>
      </div>
      <div className="controls learnbar">
        <button className={guided ? 'active' : ''} onClick={() => guide(true)}>
          Guided Learning
        </button>
        <button
          className={!guided ? 'active' : ''}
          onClick={() => guide(false)}
        >
          Free Exploration
        </button>
        <button aria-pressed={left} onClick={() => openLeft(!left)}>
          Concepts
        </button>
        <button aria-pressed={right} onClick={() => openRight(!right)}>
          Explanation
        </button>
        {focus && <button onClick={() => toggle(false)}>Exit focus</button>}
      </div>
      {!guided && (
        <div className="phone controls">
          {['Learn', 'Visualize', 'Calculate', 'Code', 'Practice'].map(
            (name, i) => (
              <button
                key={name}
                className={mobile === i ? 'active' : ''}
                onClick={() => {
                  view(i)
                  show([0, 0, 1, 2, 4][i])
                  openRight(true)
                }}
              >
                {name}
              </button>
            ),
          )}
        </div>
      )}
      <div
        className={
          'work mobile' +
          mobile +
          (focus ? ' focused' : '') +
          (guided ? ' guiding' : '')
        }
      >
        {!focus && left && (
          <div className="panel pad nav">
            <h3>Concepts</h3>
            {list.map(([name], i) => (
              <button
                key={i}
                onClick={() => {
                  pick(i)
                  view(0)
                  show(0)
                  openRight(true)
                }}
                className={i === j ? 'active' : ''}
              >
                {missed.includes(id(i)) ? '↻' : passed[id(i)] ? '✓' : number(i)}{' '}
                {name}
              </button>
            ))}
            <p>Prerequisite · {days[day - 1] ?? 'Basic Python'}</p>
            <h3>Daily project</h3>
            <p>{projects[day]}</p>
            <a
              href={
                day === 6
                  ? '#projects'
                  : day === 5
                    ? '#training'
                    : '#python/' + exercise
              }
            >
              Open project →
            </a>
          </div>
        )}
        {guided ? (
          <div className="grow min-w-0">
            <Guided
              key={j}
              day={day}
              j={j}
              nextConcept={j + 1 < list.length ? () => pick(j + 1) : undefined}
              practice={<Question key={j} item={item} id={id(j)} />}
            />
          </div>
        ) : (
          <div className="panel pad grow min-w-0">
            <Lab day={day} />
          </div>
        )}
        {right && !guided && (
          <section className="panel pad explain">
            <h2>{item[0]}</h2>
            <div className="controls">
              {['Simply', 'Math', 'Engineer', 'Notes', 'Practice'].map(
                (t, i) => (
                  <button
                    key={i}
                    className={tab === i ? 'active' : ''}
                    onClick={() => show(i)}
                  >
                    {t}
                  </button>
                ),
              )}
            </div>
            {tab === 0 ? (
              <>
                <Terms text={item[1]} />
                <p>{item[2]}</p>
                <button onClick={() => show(1)}>Work through the math →</button>
              </>
            ) : tab === 1 ? (
              <>
                <div
                  className="overflow-auto"
                  dangerouslySetInnerHTML={{
                    __html: katex.renderToString(item[3], {
                      throwOnError: false,
                    }),
                  }}
                />
                <Terms text={item[4]} />
                <Probe key={j} day={day} j={j} />
              </>
            ) : tab === 2 ? (
              <>
                <Terms text={item[8]} />
                <Probe key={j} day={day} j={j} />
                <details>
                  <summary>Day project implementation</summary>
                  <pre>{codeFor(exercises[exercise], true)}</pre>
                </details>
                <a href={'#python/' + exercise}>Practice in Python →</a>
              </>
            ) : tab === 3 ? (
              <Notes day={day} />
            ) : null}
            <details>
              <summary>Go deeper</summary>
              <Terms text={item[8]} />
              <LinkConcept day={day} j={j} />
            </details>
            <Question key={j} item={item} id={id(j)} />
            {passed[id(j)] && j < list.length - 1 && (
              <button
                onClick={() => {
                  pick(j + 1)
                  view(0)
                  show(0)
                }}
              >
                Next concept →
              </button>
            )}
            <button
              onClick={() =>
                document.getElementById('workshop')?.scrollIntoView()
              }
            >
              Daily workshop ↓
            </button>
          </section>
        )}
      </div>
      <div id="workshop">
        <h2>Independent workshop · 90 min plan</h2>
        <p>
          Use 20 minutes for the concepts above. Then work through the following
          tasks at your own pace.
        </p>
        {[plan.investigate, plan.build, plan.audit].map((task, i) => (
          <div key={task}>
            <h3>
              {
                [
                  'Predict & investigate · 20 min',
                  'Build · 30 min',
                  'Audit · 15 min',
                ][i]
              }
            </h3>
            <p>{task}</p>
          </div>
        ))}
        <Notes day={day} />
        <Rubric day={day} />
        <section className="panel pad">
          <h3>{plan.check[0]} · 5 min</h3>
          {list.every((_, i) => passed[id(i)] && !missed.includes(id(i))) ? (
            <>
              <Question item={plan.check} id={'day' + day} />
              {passed['day' + day] && (
                <a href={day === 6 ? '#projects' : '#lesson/' + (day + 1)}>
                  {day === 6 ? 'Open final project' : 'Continue to next day'} →
                </a>
              )}
            </>
          ) : (
            <p>Pass each concept question to unlock this check.</p>
          )}
        </section>
      </div>
      {math && <Stats />}
    </>
  )
}
function Stats() {
  const [x, set] = useState(3),
    m = (1 + 2 + x) / 3,
    v = ((1 - m) ** 2 + (2 - m) ** 2 + (x - m) ** 2) / 3,
    p = x / 10
  return (
    <>
      <Spectral />
      <section className="panel pad mt-5">
        <h2>Calculus · derivatives and gradients</h2>
        <p>
          The slope is change in height divided by change in position. On this
          two-parameter surface, fix one coordinate to see a single slope. The
          partial derivatives are 2u and 4v. Predict which direction changes
          faster at (1,1).
        </p>
        <Landscape />
        <pre>
          {'u,v = 1,1\ngradient = np.array([2*u,4*v])\nprint(gradient)'}
        </pre>
        <a href="#lesson/4">Explore the chain rule in backpropagation →</a>
      </section>
      <section className="panel pad mt-5">
        <h2>Probability & statistics</h2>
        <p>
          Change the last observation in [1, 2, x]. Mean balances the points.
          Variance averages squared distances to the mean. Standard deviation
          restores the original units.
        </p>
        <input
          type="range"
          aria-label="Third observation"
          min="1"
          max="9"
          value={x}
          onChange={(e) => set(+e.target.value)}
        />
        <pre>
          x = {x} · mean = {m.toFixed(3)} · variance = {v.toFixed(3)} · standard
          deviation = {Math.sqrt(v).toFixed(3)}
        </pre>
        <p>
          Let x of ten examples be positive. The probability distribution
          assigns the remaining mass to negatives. Entropy measures average
          surprise in bits. Predict which split maximizes surprise.
        </p>
        <progress value={p} max="1" />
        <pre>
          −p log₂ p − (1−p) log₂ (1−p) ={' '}
          {(-p * Math.log2(p) - (1 - p) * Math.log2(1 - p)).toFixed(4)}
        </pre>
        <p>
          Bayes’ theorem reverses a conditional probability. If 80% of positives
          trigger an alert and 10% of negatives do, the fraction of alerts that
          come from positives is the true alert mass divided by all alert mass.
        </p>
        <pre>
          0.8p / (0.8p + 0.1(1−p)) ={' '}
          {((0.8 * p) / (0.8 * p + 0.1 * (1 - p))).toFixed(3)}
        </pre>
        <p>
          Cross-entropy measures surprise when you predict a fixed 70% positive
          rate instead of the observed rate. Compare it to entropy at x = 7 and
          x = 1.
        </p>
        <pre>
          −p log₂ 0.7 − (1−p) log₂ 0.3 ={' '}
          {fmt(-p * Math.log2(0.7) - (1 - p) * Math.log2(0.3))}
        </pre>
        <pre>
          {'a = np.array([1,2,' +
            x +
            '])\nprint(a.mean(), a.var(), a.std())\np = ' +
            p +
            '\nprint(.8*p / (.8*p + .1*(1-p)))'}
        </pre>
      </section>
    </>
  )
}
function Spectral() {
  const [a, set] = useState(2),
    [b, change] = useState(1),
    [angle, turn] = useState(30)
  const x = Math.cos((angle * Math.PI) / 180),
    y = Math.sin((angle * Math.PI) / 180)
  return (
    <section className="panel pad mt-5">
      <h2>Eigenvectors · directions preserved by a matrix</h2>
      <p>
        A diagonal matrix stretches the horizontal and vertical axes
        independently. An eigenvector is a nonzero arrow that the matrix only
        scales. Its multiplier is called an eigenvalue. Negative multipliers
        reverse direction. In machine learning these directions can reveal the
        main axes of variation in data.
      </p>
      <div className="controls">
        <Slider name="Horizontal" value={a} set={set} />
        <Slider name="Vertical" value={b} set={change} />
        <Slider
          name="Angle"
          min={0}
          max={180}
          step={1}
          value={angle}
          set={turn}
        />
      </div>
      <div className="columns">
        <svg viewBox="-180 -115 360 230">
          <path d="M-180 0H180 M0 -115V115" stroke="#42445b" />
          <line
            x2={a * x * 35}
            y2={-b * y * 35}
            stroke="#5fe4b1"
            strokeWidth="5"
          />
          <line x2={x * 35} y2={-y * 35} stroke="#abafff" strokeWidth="3" />
        </svg>
        <div>
          <pre>
            [{a}, 0] [{fmt(x)}] [{fmt(a * x)}]{'\n'}[0, {b}] × [{fmt(y)}] = [
            {fmt(b * y)}]
          </pre>
          <p>
            {Math.abs(x * y * (b - a)) < 1e-8
              ? 'Eigenvector found'
              : 'Rotate the lavender input until it lies on the same line as the mint result.'}
          </p>
          <p>Try 0° and 90°. What changes when both scales are equal?</p>
        </div>
      </div>
      <p>
        Transposing a matrix swaps rows and columns. This diagonal matrix equals
        its transpose. Check the eigenvalues with NumPy.
      </p>
      <pre>
        {'A = np.diag([' +
          a +
          ', ' +
          b +
          '])\nprint(A.T)\nprint(np.linalg.eig(A))'}
      </pre>
    </section>
  )
}
