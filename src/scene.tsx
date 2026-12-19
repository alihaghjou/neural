import { useState, useRef, lazy, Suspense, type ReactNode } from 'react'
import { Maximize, RotateCcw, Plus, Minus } from 'lucide-react'
import { projection } from './project'
import { useStore } from './store'
import { days, concepts } from './course'
import { range, type Model, type Rows } from './engine'
const Surface = lazy(() => import('./Surface'))
export type Point = number[]
type Draw = (p: ReturnType<typeof projection>) => ReactNode
export function Scene({
  children,
  label,
  flat = false,
  surface = false,
}: {
  children: Draw
  label: string
  flat?: boolean
  surface?: boolean
}) {
  const initial = flat ? [0, 0, 1, 0, 0] : [-0.32, 0.19, 1, 0, 0]
  const [view, set] = useState(initial),
    [drag, setDrag] = useState(false),
    root = useRef<HTMLDivElement>(null)
  const reduced = useStore((s) => s.reduced)
  const zoom = (k: number) =>
    set(([a, b, s, x, y]) => [a, b, Math.min(4, Math.max(0.35, s * k)), x, y])
  return (
    <div className="scene" ref={root}>
      {surface && (
        <Suspense>
          <Surface view={view} />
        </Suspense>
      )}
      <svg
        viewBox="0 0 600 320"
        tabIndex={0}
        role="group"
        aria-label={
          label +
          ' · arrows rotate, Shift and arrows pan, plus or minus zoom, 0 resets'
        }
        onKeyDown={(e) => {
          const x = +(e.key === 'ArrowRight') - +(e.key === 'ArrowLeft'),
            y = +(e.key === 'ArrowDown') - +(e.key === 'ArrowUp')
          if (x || y) {
            e.preventDefault()
            set(([a, b, s, u, v]) =>
              e.shiftKey
                ? [a, b, s, u + x * 15, v + y * 15]
                : [a + x * 0.1, b - y * 0.1, s, u, v],
            )
          } else if (e.key === '+' || e.key === '=') zoom(1.25)
          else if (e.key === '-') zoom(0.8)
          else if (e.key === '0') set(initial)
        }}
        onDoubleClick={(e) => {
          const matrix = e.currentTarget.getScreenCTM()
          if (!matrix) return
          const point = new DOMPoint(e.clientX, e.clientY).matrixTransform(
            matrix.inverse(),
          )
          const [a, b, s, u, v] = view,
            factor = Math.min(1.4, 4 / s)
          const n = [
            a,
            b,
            s * factor,
            (300 - point.x + u) * factor,
            (160 - point.y + v) * factor,
          ]
          if (reduced) {
            set(n)
            return
          }
          const start = performance.now()
          function move(now: number) {
            const t = Math.min(1, Math.max(0, (now - start) / 250))
            set(view.map((v, i) => v + (n[i] - v) * t))
            if (t < 1) requestAnimationFrame(move)
          }
          requestAnimationFrame(move)
        }}
        onPointerDown={(e) => {
          if (
            e.target instanceof SVGCircleElement ||
            e.target instanceof SVGTextElement ||
            (e.target instanceof SVGLineElement &&
              e.target.style.cursor === 'pointer')
          )
            return
          e.currentTarget.setPointerCapture(e.pointerId)
          setDrag(true)
        }}
        onPointerUp={() => setDrag(false)}
        onPointerCancel={() => setDrag(false)}
        onPointerMove={(e) => {
          if (drag)
            set(([a, b, s, x, y]) =>
              e.shiftKey
                ? [a, b, s, x + e.movementX, y + e.movementY]
                : [a + e.movementX * 0.01, b - e.movementY * 0.01, s, x, y],
            )
        }}
      >
        {children(projection(view))}
      </svg>
      <div className="tools">
        {[Plus, Minus, RotateCcw, Maximize].map((Icon, i) => (
          <button
            key={i}
            title={['Zoom in', 'Zoom out', 'Reset view', 'Fullscreen'][i]}
            onClick={() =>
              i < 2
                ? zoom(i ? 0.8 : 1.25)
                : i === 2
                  ? set(initial)
                  : document.fullscreenElement
                    ? document.exitFullscreen()
                    : root.current?.requestFullscreen()
            }
          >
            <Icon />
          </button>
        ))}
      </div>
      <span className="caption">{label}</span>
    </div>
  )
}
export function Edge({
  a,
  b,
  color,
  width = 1,
  opacity = 1,
  onClick,
}: {
  a: Point
  b: Point
  color: string
  width?: number
  opacity?: number
  onClick?: () => void
}) {
  return (
    <line
      x1={a[0]}
      y1={a[1]}
      x2={b[0]}
      y2={b[1]}
      stroke={color}
      strokeWidth={width}
      opacity={opacity}
      onClick={onClick}
      style={{ cursor: onClick ? 'pointer' : undefined }}
    />
  )
}
const colors = [
  '#68ceff',
  '#80b5ff',
  '#969eff',
  '#ac95ff',
  '#bb93ff',
  '#d89bff',
  '#f4bdff',
]
export function Curriculum({ compact = false }) {
  const passed = useStore((s) => s.passed),
    [hover, set] = useState('')
  return (
    <Scene label={hover || 'Curriculum map  ·  Drag to rotate'}>
      {(p) => {
        const groups = concepts.map(({ length: n }, i) =>
          range(n).map((j) =>
            p([
              (i - 3) * 80,
              (j - (n - 1) / 2) * 29 - (i - 3) * 10,
              Math.sin(j * 0.83 + i) * 30,
            ]),
          ),
        )
        return (
          <>
            <defs>
              {colors.map((c, i) => (
                <radialGradient id={'light' + i} key={i}>
                  <stop stopColor="white" />
                  <stop offset=".18" stopColor={c} />
                  <stop offset=".34" stopColor={c} stopOpacity=".4" />
                  <stop offset="1" stopColor={c} stopOpacity="0" />
                </radialGradient>
              ))}
            </defs>
            {groups.map((g, i) =>
              g.map((a, j) =>
                groups[i + 1]?.map((b, k) => (
                  <Edge
                    key={i + '-' + j + '-' + k}
                    a={a}
                    b={b}
                    color={passed['day' + i] ? '#52D9A5' : colors[i]}
                    opacity={0.12 + 0.46 / (1 + Math.abs(k - j) * 0.45)}
                    width={0.85}
                  />
                )),
              ),
            )}
            {groups.map((g, i) =>
              g.map(([x, y, k], j) => (
                <g
                  key={j}
                  transform={'translate(' + x + ' ' + y + ') scale(' + k + ')'}
                  style={{ cursor: 'pointer' }}
                  onMouseEnter={() =>
                    set(
                      days[i] + ' · ' + concepts[i][j % concepts[i].length][0],
                    )
                  }
                  onMouseLeave={() => set('')}
                  onClick={() =>
                    (location.hash =
                      'lesson/' + i + '/' + (j % concepts[i].length))
                  }
                >
                  <circle r={compact ? 20 : 17} fill={'url(#light' + i + ')'} />
                  <circle
                    r={5}
                    stroke="white"
                    strokeWidth=".9"
                    fill={
                      passed[i + '.' + (j % concepts[i].length)]
                        ? '#52D9A5'
                        : colors[i]
                    }
                  />
                  <circle r="2" fill="white" />
                </g>
              )),
            )}
          </>
        )
      }}
    </Scene>
  )
}
export function NetworkView({
  model,
  values,
  onSelect,
  limit = 99,
  focus,
  selected,
}: {
  model: Model
  values: Rows
  onSelect?: (i: number, j: number, k: number) => void
  limit?: number
  focus?: number[]
  selected?: number[]
}) {
  const [label, set] = useState('')
  return (
    <Scene label={label || 'First 12 units per layer · Shift-drag to pan'}>
      {(p) => {
        const groups = values.map((a, i) =>
          a
            .slice(0, 12)
            .map((_, j) =>
              p([
                (i / (values.length - 1) - 0.5) * 440,
                (j - (Math.min(a.length, 12) - 1) / 2) *
                  Math.min(44, 230 / Math.min(a.length, 12)),
                0,
              ]),
            ),
        )
        return (
          <>
            {model.layers.map(({ w }, i) =>
              groups[i + 1].map((b, j) =>
                groups[i].map((a, k) =>
                  focus && (i !== focus[0] || j !== focus[1]) ? null : (
                    <Edge
                      key={k}
                      a={a}
                      b={b}
                      color={
                        selected?.[0] === i &&
                        selected[1] === j &&
                        selected[2] === k
                          ? '#ffda80'
                          : w[j][k] > 0
                            ? '#52d9a5'
                            : '#f07888'
                      }
                      width={0.6 + Math.min(5, Math.abs(w[j][k]) * 3)}
                      opacity={i < limit ? 0.55 : 0.1}
                      onClick={onSelect ? () => onSelect(i, j, k) : undefined}
                    />
                  ),
                ),
              ),
            )}
            {groups.map((g, i) =>
              g.map(([x, y], j) => (
                <circle
                  key={j}
                  cx={x}
                  cy={y}
                  r={8}
                  stroke="#b6bcff"
                  fill="#939fff"
                  fillOpacity={
                    i > limit ? 0 : Math.min(1, 0.08 + Math.abs(values[i][j]))
                  }
                  onMouseEnter={() =>
                    set(
                      'Layer ' +
                        i +
                        ' · Unit ' +
                        j +
                        ' = ' +
                        values[i][j].toFixed(4),
                    )
                  }
                  onMouseLeave={() => set('')}
                  onClick={() => i && onSelect?.(i - 1, j, 0)}
                />
              )),
            )}
          </>
        )
      }}
    </Scene>
  )
}
