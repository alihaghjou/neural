import { useEffect, useState } from 'react'
import {
  createModel,
  defaults,
  gradient,
  loss,
  predict,
  range,
  samples,
  split,
  type Rows,
} from './engine'
import csv from './digits.csv?url'
import { Scene, Edge, NetworkView } from './scene'
import { fmt, Pixels, Plot, Slider } from './shared'
import Trace, { Inspector } from './Trace'
import { Digit } from './Digit'
import model from './starter.json'
export function DataLab() {
  const [coord, place] = useState(160)
  const [rows, set] = useState<Rows>([]),
    [index, pick] = useState(0),
    [fraction, change] = useState(0.2),
    [leak, toggle] = useState(false)
  const [pts, add] = useState([
      [60, 90, 0],
      [90, 155, 0],
      [290, 50, 1],
      [310, 130, 1],
    ]),
    [group, color] = useState(0),
    [fixed, rule] = useState(false)
  useEffect(() => {
    fetch(csv)
      .then((r) => r.text())
      .then((s) => set(samples(defaults, s)))
  }, [])
  const { train, val } = split(rows, { ...defaults, split: fraction })
  if (!val.length) return <p>Loading 1,797 samples…</p>
  const row = val[index % val.length]
  const templates = range(10).map((i) => {
    const group = (leak ? [...train, ...val] : train).filter((r) => r[64] === i)
    return range(64).map(
      (j) => group.reduce((s, r) => s + r[j], 0) / group.length,
    )
  })
  const d = templates.map((t) =>
    t.reduce((s, v, i) => s + (v - row[i]) ** 2, 0),
  )
  const [a, b] = [0, 1].map((k) => {
    const g = pts.filter((r) => r[2] === k)
    return g.reduce((s, r) => s + r[0], 0) / g.length
  })
  const boundary = fixed ? 200 : (a + b) / 2
  const reversed = !fixed && a > b
  const correct = pts.filter(
    ([x, , c]) => +(reversed ? x < boundary : x >= boundary) === c,
  ).length
  return (
    <>
      <h3>Place labeled points</h3>
      <p>
        Click to add the selected class. The fitted rule splits the two mean
        horizontal positions halfway. Vertical position is ignored.
      </p>
      <div className="controls">
        <button onClick={() => color(1 - group)}>
          {group ? 'Coral' : 'Blue'} · change class
        </button>
        <button onClick={() => rule(!fixed)}>
          {fixed ? 'Fixed rule' : 'Learned rule'}
        </button>
        <button onClick={() => add(pts.slice(0, 4))}>Reset</button>
      </div>
      <svg
        viewBox="0 0 400 200"
        className="w-full cursor-crosshair"
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect()
          add([
            ...pts,
            [
              ((e.clientX - r.left) * 400) / r.width,
              ((e.clientY - r.top) * 200) / r.height,
              group,
            ],
          ])
        }}
      >
        <rect
          width="400"
          height="200"
          fill={reversed ? '#182944' : '#341e31'}
        />
        <rect
          width={boundary}
          height="200"
          fill={reversed ? '#341e31' : '#182944'}
        />
        <path d={'M' + boundary + ' 0v200'} stroke="white" />
        {pts.map(([x, y, c], i) => (
          <circle
            key={i}
            cx={x}
            cy={y}
            r={5}
            fill={c ? '#ff8b99' : '#8accff'}
          />
        ))}
      </svg>
      <output>
        Boundary x = {fmt(boundary)} · {correct}/{pts.length} correct
      </output>
      <div className="controls">
        <Slider
          name="Horizontal coordinate"
          value={coord}
          set={place}
          min={0}
          max={400}
          step={1}
        />
        <button onClick={() => add([...pts, [coord, 100, group]])}>
          Add point
        </button>
        <button
          disabled={pts.length <= 4}
          onClick={() => add(pts.slice(0, -1))}
        >
          Undo
        </button>
      </div>
      <details>
        <summary>Calculate the boundary</summary>
        <pre>
          {fixed
            ? 'Fixed x = 200'
            : '(' + fmt(a) + ' + ' + fmt(b) + ') / 2 = ' + fmt(boundary)}
        </pre>
        <p>
          Each mean is the sum of one class’s horizontal coordinates divided by
          its count. The midpoint separates the two nearest means. If they
          coincide, this example uses blue on the left.
        </p>
      </details>
      <h3>Class templates</h3>
      <div className="controls">
        <Slider
          name="Validation"
          min={0.1}
          max={0.4}
          step={0.05}
          value={fraction}
          set={change}
        />
        <button onClick={() => toggle(!leak)}>
          {leak ? 'Leakage on' : 'Leakage off'}
        </button>
        <button onClick={() => pick(index + 1)}>Next image</button>
      </div>
      <p>
        {train.length} train · {val.length} validation · 270 held out.{' '}
        {leak
          ? 'Contaminated! Validation answers now affect the templates.'
          : 'Only training rows shape the averages.'}
      </p>
      <div className="controls">
        <Pixels data={row.slice(0, 64)} />
        <Pixels data={templates[d.indexOf(Math.min(...d))]} />
      </div>
      <p>
        Image {row[64]} · nearest template {d.indexOf(Math.min(...d))}
      </p>
      <pre>Squared distances 0–9{'\n' + d.map(fmt).join(' ')}</pre>
      <details>
        <summary>Flatten to 64 features</summary>
        <pre>{row.slice(0, 64).join(', ')}</pre>
      </details>
      <Scene label="First 160 validation digits · XYZ axes = pixels 19, 28, 42">
        {(p) =>
          val.slice(0, 160).map((r, i) => {
            const [x, y] = p([
              300 * r[19] - 150,
              200 * r[28] - 100,
              180 * r[42] - 90,
            ])
            return (
              <text
                key={i}
                x={x}
                y={y}
                fill={'hsl(' + r[64] * 36 + ' 90% 74%)'}
                onClick={() => pick(i)}
              >
                {r[64]}
              </text>
            )
          })
        }
      </Scene>
    </>
  )
}
export function MathLab() {
  const [blend, transform] = useState(1)
  const [v, set] = useState([2, 1, -1, 2, 0]),
    [x, y, u, w, b] = v,
    [act, choose] = useState('relu')
  function drag(
    e: React.PointerEvent<SVGCircleElement>,
    i: number,
    p: (x: number[]) => number[],
  ) {
    if (i > 1 || !e.currentTarget.hasPointerCapture(e.pointerId)) return
    const matrix = e.currentTarget.ownerSVGElement!.getScreenCTM()
    if (!matrix) return
    const mouse = new DOMPoint(e.clientX, e.clientY).matrixTransform(
      matrix.inverse(),
    )
    const a = p([0, 0, 0]),
      h = p([22, 0, 0]),
      v = p([0, -22, 0])
    const dx = mouse.x - a[0],
      dy = mouse.y - a[1],
      hx = h[0] - a[0],
      hy = h[1] - a[1],
      vx = v[0] - a[0],
      vy = v[1] - a[1],
      det = hx * vy - hy * vx
    if (Math.abs(det) < 5) return
    const clip = (n: number) =>
      Math.max(-3, Math.min(3, Math.round(n * 10) / 10))
    set((old) => {
      const values = old.slice()
      values[2 * i] = clip((dx * vy - dy * vx) / det)
      values[2 * i + 1] = clip((dy * hx - dx * hy) / det)
      return values
    })
  }
  const z = x * u + y * w + b,
    f = (n: number) =>
      act === 'relu'
        ? Math.max(0, n)
        : act === 'sigmoid'
          ? 1 / (1 + Math.exp(-n))
          : Math.tanh(n)
  const slope = (n: number) =>
    act === 'relu'
      ? +(n > 0)
      : act === 'sigmoid'
        ? f(n) * (1 - f(n))
        : 1 - f(n) ** 2
  const span = Math.max(5, Math.ceil(Math.abs(z)))
  const dot = z - b,
    cos = dot / (Math.hypot(x, y) * Math.hypot(u, w))
  const update = (i: number, n: number) =>
    set(v.map((a, j) => (i === j ? n : a)))
  return (
    <>
      <h3>Vector addition and one neuron</h3>
      <div className="controls">
        {['Input x', 'Input y', 'Weight u', 'Weight v', 'Bias'].map(
          (name, i) => (
            <Slider
              key={i}
              name={name}
              value={v[i]}
              set={(n) => update(i, n)}
            />
          ),
        )}
      </div>
      <div className="controls">
        <Slider
          name="Grid transformation"
          min={0}
          max={1}
          step={0.01}
          value={blend}
          set={transform}
        />
        <button
          onClick={() => {
            set([2, 1, -1, 2, 0])
            transform(1)
            choose('relu')
          }}
        >
          Reset values
        </button>
      </div>
      <Scene flat label="Inputs · weights · sum in gold">
        {(p) => (
          <>
            {range(13).flatMap((i) =>
              [0, 1].map((j) => {
                const q = (a: number, b: number) =>
                  p([
                    22 * ((1 - blend) * a + blend * (x * a + u * b)),
                    -22 * ((1 - blend) * b + blend * (y * a + w * b)),
                    0,
                  ])
                return (
                  <Edge
                    key={i + '-' + j}
                    a={j ? q(i - 6, -6) : q(-6, i - 6)}
                    b={j ? q(i - 6, 6) : q(6, i - 6)}
                    color="#34384c"
                  />
                )
              }),
            )}
            {[
              [x, y],
              [u, w],
              [x + u, y + w],
            ].map(([a, b], i) => {
              const end = p([a * 22, -b * 22, 0]),
                color = ['#99adff', '#65e8c0', '#f3cd73'][i]
              return (
                <g key={i}>
                  <Edge a={p([0, 0, 0])} b={end} color={color} width={3} />
                  <circle
                    cx={end[0]}
                    cy={end[1]}
                    r="7"
                    fill={color}
                    style={{ cursor: i === 2 ? 'default' : 'move' }}
                    onPointerDown={(e) =>
                      e.currentTarget.setPointerCapture(e.pointerId)
                    }
                    onPointerMove={(e) => drag(e, i, p)}
                  />
                </g>
              )
            })}
          </>
        )}
      </Scene>
      <p>
        Drag the lavender and mint endpoints. Move the grid slider from the
        identity to the matrix with these two vectors as columns. At full
        transformation, parallel columns collapse the plane to a line.
      </p>
      <pre>
        Target matrix = [[{x}, {u}], [{y}, {w}]]{'\n'}Signed area multiplier ={' '}
        {fmt(x * w - y * u)}
        {'\n'}
        Sum = ({fmt(x + u)}, {fmt(y + w)}) · angle ={' '}
        {Number.isFinite(cos)
          ? fmt((Math.acos(Math.max(-1, Math.min(1, cos))) * 180) / Math.PI) +
            '°'
          : 'undefined'}
        {'\n'}
        {x} × {u} + {y} × {w} = {fmt(dot)}
        {'\n'}
        {fmt(dot)} + {b} = {fmt(z)} → {act} = {fmt(f(z))}
      </pre>
      <div className="controls">
        {['relu', 'sigmoid', 'tanh'].map((a) => (
          <button
            key={a}
            className={a === act ? 'active' : ''}
            onClick={() => choose(a)}
          >
            {a}
          </button>
        ))}
      </div>
      <Plot
        series={[
          range(101).map((i) => f(((i - 50) * span) / 50)),
          range(101).map((i) => slope(((i - 50) * span) / 50)),
        ]}
        cursor={(z + span) / (2 * span)}
      />
      <small>
        −{span} to {span} · lavender activation · mint slope · gold current
        input
      </small>
      <p>
        Local slope {fmt(slope(z))}.{' '}
        {act === 'relu'
          ? 'The slope at the corner is undefined. We use zero for backpropagation.'
          : act === 'sigmoid'
            ? 'Multiply the output by one minus itself.'
            : 'Subtract the squared output from one.'}
      </p>
      <a href="#python/7">Build this neuron in Python →</a>
    </>
  )
}
const bowl = ([x, y]: number[]) => x * x + 2 * y * y
export function Landscape() {
  const [path, set] = useState([[2, 1.5]]),
    [prev, keep] = useState<Rows>([]),
    [rate, adjust] = useState(0.12),
    [play, toggle] = useState(false),
    [speed, pace] = useState(400)
  const [x, y] = path.at(-1)!,
    next = [x - rate * 2 * x, y - rate * 4 * y],
    outside = Math.max(...next.map(Math.abs)) > 4
  function step() {
    if (!outside) set([...path, next])
    else toggle(false)
  }
  useEffect(() => {
    if (play) {
      const t = setTimeout(step, speed)
      return () => clearTimeout(t)
    }
  }, [play, path, rate, speed])
  return (
    <>
      <Scene surface label="Loss = u² + 2v² · negative gradient in coral">
        {(p) => {
          const q = ([x, y]: number[]) =>
            p([x * 64, 90 - bowl([x, y]) * 8, y * 55])
          return (
            <>
              {range(25).map((i) =>
                range(25).map((j) => {
                  const x = i / 4 - 3,
                    y = j / 4 - 3
                  return (
                    <g key={j}>
                      {[
                        [x + 0.25, y],
                        [x, y + 0.25],
                      ].map((b, k) => (
                        <Edge
                          key={k}
                          a={q([x, y])}
                          b={q(b)}
                          color={'hsl(' + (180 + bowl(b) * 3) + ' 80% 65%)'}
                          opacity={0.55}
                        />
                      ))}
                    </g>
                  )
                }),
              )}
              {[prev, path].map((r, i) => (
                <polyline
                  key={i}
                  points={r.map((a) => q(a).slice(0, 2).join(',')).join(' ')}
                  fill="none"
                  stroke={i ? '#ffdc8c' : 'white'}
                  strokeWidth={3}
                />
              ))}
              <Edge
                a={q([x, y])}
                b={q([x - 0.2 * x, y - 0.4 * y])}
                color="#ff8390"
                width={4}
              />
              <circle
                cx={q([x, y])[0]}
                cy={q([x, y])[1]}
                r="7"
                fill="#ffdc8c"
              />
            </>
          )
        }}
      </Scene>
      <div className="controls">
        <Slider
          name="Rate"
          min={0.01}
          max={0.7}
          step={0.01}
          value={rate}
          set={adjust}
        />
        <Slider
          name="Start u"
          value={path[0][0]}
          set={(v) => set([[v, path[0][1]]])}
        />
        <Slider
          name="Start v"
          value={path[0][1]}
          set={(v) => set([[path[0][0], v]])}
        />
        <Slider
          name="Delay ms"
          min={80}
          max={800}
          step={40}
          value={speed}
          set={pace}
        />
      </div>
      <pre>
        Step {path.length - 1} · loss {fmt(bowl([x, y]))}
        {'\n'}u = {fmt(x)} − {rate} × {fmt(2 * x)} → {fmt(next[0])}
        {'\n'}v = {fmt(y)} − {rate} × {fmt(4 * y)} → {fmt(next[1])}
      </pre>
      {outside && (
        <p className="bad">Next step leaves the plot. Lower the rate.</p>
      )}
      <div className="controls">
        <button
          disabled={path.length === 1}
          onClick={() => {
            toggle(false)
            set(path.slice(0, -1))
          }}
        >
          Back
        </button>
        <button onClick={step}>Step</button>
        <button onClick={() => toggle(!play)}>{play ? 'Pause' : 'Play'}</button>
        <button
          onClick={() => {
            keep(path)
            set([path[0]])
            toggle(false)
          }}
        >
          Reset & compare
        </button>
      </div>
      <Plot series={[path.map(bowl), prev.map(bowl)]} />
    </>
  )
}
export function Builder({ back = false }: { back?: boolean }) {
  const [m, set] = useState(() =>
      createModel({
        ...defaults,
        data: 'XOR',
        hidden: '3',
        activation: 'tanh',
      }),
    ),
    [[i, j, k], select] = useState([0, 0, 0]),
    [x, change] = useState(0.7),
    [focus, focusOn] = useState(false),
    [stage, show] = useState(0),
    [auto, play] = useState(false)
  const r = [x, 0.5, 1],
    a = predict(m, r.slice(0, 2)),
    g = gradient(m, [r]),
    w = m.layers[i].w[j][k],
    b = m.layers[i].b[j],
    d = g[i].w[j][k]
  function edit(v: number, bias = false) {
    const n = structuredClone(m)
    if (bias) n.layers[i].b[j] = v
    else n.layers[i].w[j][k] = v
    return n
  }
  const approx =
    (loss(edit(w + 0.00001), r) - loss(edit(w - 0.00001), r)) / 0.00002
  const next = structuredClone(m)
  next.layers.forEach((l, h) =>
    l.b.forEach((v, t) => {
      l.b[t] = v - 0.1 * g[h].b[t]
      l.w[t] = l.w[t].map((w, k) => w - 0.1 * g[h].w[t][k])
    }),
  )
  function step() {
    if (back && stage === 3) {
      set(next)
      show(0)
    } else show((stage + 1) % (back ? 4 : m.layers.length + 1))
  }
  useEffect(() => {
    if (auto) {
      const t = setTimeout(step, 800)
      return () => clearTimeout(t)
    }
  }, [auto, stage, m])
  const dims = m.layers.slice(0, -1).map((l) => l.b.length)
  function rebuild(widths: number[]) {
    set(
      createModel({
        ...defaults,
        data: 'XOR',
        hidden: widths.join(','),
        activation: m.activation,
      }),
    )
    select([0, 0, 0])
    show(0)
  }
  return (
    <>
      <div className="controls">
        <button
          disabled={dims.length >= 5}
          onClick={() => rebuild([...dims, 3])}
        >
          + Layer
        </button>
        <button
          disabled={!dims.length}
          onClick={() => rebuild(dims.slice(0, -1))}
        >
          − Layer
        </button>
        {dims.map((v, h) => (
          <Slider
            key={h}
            name={'Width ' + (h + 1)}
            value={v}
            min={1}
            max={12}
            step={1}
            set={(n) => rebuild(dims.map((t, l) => (l === h ? n : t)))}
          />
        ))}
        <select
          aria-label="Activation"
          value={m.activation}
          onChange={(e) => set({ ...m, activation: e.target.value })}
        >
          {['linear', 'relu', 'sigmoid', 'tanh'].map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </div>
      <p>
        {m.layers.map((l) => l.b.length + ' × ' + l.w[0].length).join(' → ')} ·{' '}
        {m.layers.reduce((s, l) => s + l.b.length * (l.w[0].length + 1), 0)}{' '}
        parameters. Shape changes reinitialize weights.
      </p>
      <NetworkView
        values={a}
        model={m}
        limit={back ? (stage ? 99 : 0) : stage}
        onSelect={(i, j, k) => select([i, j, k])}
        focus={focus ? [i, j] : undefined}
        selected={[i, j, k]}
      />
      <div className="controls">
        <button onClick={step}>
          {back
            ? [
                'Forward pass',
                'Calculate loss',
                'Backpropagate',
                'Apply update',
              ][stage]
            : 'Trace next layer'}
        </button>
        <button onClick={() => play(!auto)}>{auto ? 'Pause' : 'Play'}</button>
        <button onClick={() => focusOn(!focus)}>Isolate neuron</button>
        <button onClick={() => rebuild([3])}>Reset</button>
      </div>
      <p>
        Click an edge or neuron. Mint weights are positive. Coral weights are
        negative. Brighter nodes have larger magnitudes.
      </p>
      <div className="controls">
        <label>
          Inspect weight
          <select
            value={[i, j, k].join(',')}
            onChange={(e) => {
              const [layer, unit, input] = e.target.value.split(',').map(Number)
              select([layer, unit, input])
            }}
          >
            {m.layers.flatMap((l, h) =>
              l.w.flatMap((row, t) =>
                row.map((_, u) => (
                  <option key={[h, t, u].join(',')} value={[h, t, u].join(',')}>
                    Layer {h + 1} · unit {t} · input {u}
                  </option>
                )),
              ),
            )}
          </select>
        </label>
        <Slider name="Input" value={x} set={change} />
        <Slider name="Weight" value={w} set={(v) => set(edit(v))} />
        <Slider name="Bias" value={b} set={(v) => set(edit(v, true))} />
      </div>
      <pre>
        <mark style={{ background: '#453b24', color: '#ffdc85' }}>
          contribution = W[{i}][{j}, {k}] * a[{i}][{k}]
        </mark>
        {'\n'}
        W[{i}][{j},{k}] × a[{i}][{k}] = {fmt(w)} × {fmt(a[i][k])}
        {'\n'}z ={' '}
        {m.layers[i].w[j]
          .map((v, t) => fmt(v) + ' × ' + fmt(a[i][t]))
          .join(' + ')}{' '}
        + {fmt(b)}
        {'\n'}Output = {fmt(a[i + 1][j])}
        {'\n'}Probabilities = {a.at(-1)!.map(fmt).join(', ')}
      </pre>
      <details>
        <summary>Inspect gradient and update</summary>
        <Inspector model={m} row={r} edge={[i, j, k]} rate={0.1} />
      </details>
      {back && stage >= 2 && (
        <pre>
          Target 1 · loss = −log({fmt(a.at(-1)![1])}) = {fmt(loss(m, r))}
          {stage === 3 &&
            '\nBias gradient = ' +
              fmt(g[i].b[j]) +
              '\nWeight gradient = ' +
              fmt(g[i].b[j]) +
              ' × ' +
              fmt(a[i][k]) +
              ' = ' +
              fmt(d) +
              '\nCentral difference = ' +
              fmt(approx) +
              '\nWeight after update = ' +
              fmt(w) +
              ' − 0.1 × ' +
              fmt(d) +
              ' = ' +
              fmt(w - 0.1 * d) +
              '\nNew loss = ' +
              fmt(loss(next, r))}
        </pre>
      )}
    </>
  )
}
export function Lab({ day }: { day: number }) {
  return day === 0 ? (
    <DataLab />
  ) : day === 1 ? (
    <MathLab />
  ) : day === 2 ? (
    <Landscape />
  ) : day === 3 ? (
    <Builder />
  ) : day === 4 ? (
    <>
      <Trace />
      <details>
        <summary>Explore the original softmax classifier</summary>
        <Builder back />
      </details>
    </>
  ) : day === 5 ? (
    <>
      <h3>Run a controlled comparison</h3>
      <p>
        Set the training cap to 100 and save a checkpoint after 15 epochs. Reset
        at 1,200 with the same seed. Compare validation loss and mistakes. Keep
        the final test closed until you select one model.
      </p>
      <a className="primary" href="#training">
        Open Training Lab →
      </a>
    </>
  ) : (
    <Digit model={model} />
  )
}
