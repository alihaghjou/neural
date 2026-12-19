import { fmt } from './shared'
import type { Model } from './engine'
import type { inspectEdge } from './inspection'
type Node = {
  label: string
  value: number
  x: number
  y: number
  step: number
  edge?: number[]
}
export function Graph({
  t,
  model,
  step,
  choose,
  selected,
}: {
  t: ReturnType<typeof inspectEdge>
  model: Model
  step: number
  choose: (n: number, e?: number[]) => void
  selected: number[]
}) {
  const nodes: Node[] = [],
    edges: number[][] = []
  const add = (
    label: string,
    value: number,
    x: number,
    y: number,
    step: number,
    from: number[],
    edge?: number[],
  ) => {
    const id = nodes.push({ label, value, x, y, step, edge }) - 1
    for (const i of from) edges.push([i, id])
    return id
  }
  const back = step >= 7 && step <= 12
  const [x, h, [p]] = t.a
  const inputs = x.map((a, i) => add('x' + i, a, 42, 92 + i * 154, 0, []))
  const output = h.map((a, j) => {
    const products = x.map((n, k) =>
      add(
        '× w' + j + k,
        n * model.layers[0].w[j][k],
        137,
        43 + j * 185 + k * 67,
        1,
        [inputs[k]],
        [0, j, k],
      ),
    )
    const b = add(
      'b' + j,
      model.layers[0].b[j],
      232,
      33 + j * 170,
      12,
      [],
      [0, j, 0],
    )
    const z = add(
      'Σ',
      model.layers[0].b[j] + products.reduce((s, i) => s + nodes[i].value, 0),
      232,
      95 + j * 177,
      2,
      [...products, b],
      [0, j, 0],
    )
    const act = add('σ', a, 324, 95 + j * 177, 3, [z], [0, j, 0])
    return add(
      '× v' + j,
      a * model.layers[1].w[0][j],
      417,
      95 + j * 177,
      4,
      [act],
      [1, 0, j],
    )
  })
  const bias = add('c', model.layers[1].b[0], 504, 70, 12, [], [1, 0, 0])
  const prediction = add('p', p, 504, 174, 5, [...output, bias], [1, 0, 0])
  const target = add('target', t.target, 594, 265, 0, [])
  add('loss', t.before, 594, 174, 6, [prediction, target])
  return (
    <div className="graph">
      <svg
        viewBox="0 0 640 340"
        aria-label="Trace two inputs through products, sums, gates and squared loss"
      >
        {edges.map(([a, b]) => (
          <line
            key={a + '-' + b}
            x1={nodes[a].x}
            y1={nodes[a].y}
            x2={nodes[b].x}
            y2={nodes[b].y}
            stroke={back ? '#57dfb3' : '#969fff'}
            opacity=".65"
            strokeWidth={1.8}
            strokeDasharray={back ? '4 4' : undefined}
          />
        ))}
        {nodes.map((n, i) => {
          const phase = back
            ? ((
                { 1: 11, 2: 10, 3: 8, 4: 9, 5: 7, 6: 7 } as Record<
                  number,
                  number
                >
              )[n.step] ?? n.step)
            : n.step
          const active = phase === step,
            sel = n.edge?.join() === selected.join() && [1, 4].includes(n.step)
          const trigger = () => choose(phase, n.edge)
          const [l, j, k] = n.edge ?? [0, 0, 0]
          const derivative =
            n.step === 1 || n.step === 4
              ? t.grads[l].w[j][k]
              : n.step === 3
                ? t.grads[1].b[0] * model.layers[1].w[0][j]
                : n.step === 5
                  ? t.grads[1].b[0]
                  : t.grads[l].b[j]
          const gradient = back && n.step !== 0 && n.step !== 6
          return (
            <g
              key={i}
              transform={'translate(' + n.x + ',' + n.y + ')'}
              tabIndex={0}
              role="button"
              aria-label={
                (gradient ? 'Loss derivative for ' : '') +
                n.label +
                ' ' +
                fmt(gradient ? derivative : n.value)
              }
              onClick={trigger}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  trigger()
                }
              }}
            >
              <rect
                x="-36"
                y="-21"
                width="72"
                height="42"
                rx="7"
                fill={active ? '#303553' : '#161923'}
                stroke={sel ? '#ffcf76' : active ? '#adb4ff' : '#44495e'}
              />
              <text y="-4" fill={sel ? '#ffcf76' : '#bfc6da'}>
                {gradient
                  ? '∂L/∂' +
                    (n.step === 2
                      ? 'z' + j
                      : n.step === 3
                        ? 'h' + j
                        : n.label.replace('× ', ''))
                  : n.label}
              </text>
              <text y="12" fill={gradient ? '#73e5be' : 'white'}>
                {Number((gradient ? derivative : n.value).toFixed(4))}
              </text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}
