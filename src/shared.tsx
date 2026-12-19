import { line } from 'd3-shape'
import type { Rows } from './engine'
export const fmt = (v: number) => Number(v.toFixed(5))
export function Slider({
  name,
  value,
  set,
  min = -3,
  max = 3,
  step = 0.1,
}: {
  name: string
  value: number
  set: (x: number) => void
  min?: number
  max?: number
  step?: number
}) {
  return (
    <label>
      {name} <output>{fmt(value)}</output>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => set(+e.target.value)}
      />
    </label>
  )
}
export function Plot({ series, cursor }: { series: Rows; cursor?: number }) {
  const low = Math.min(0, ...series.flat()),
    high = Math.max(1e-8, ...series.flat())
  return (
    <svg
      viewBox="0 0 400 150"
      role="img"
      aria-label={'Range ' + low + ' to ' + high}
    >
      {[10, 42, 74, 106, 138].map((y) => (
        <path key={y} stroke="#292d3c" d={'M0 ' + y + 'h400'} />
      ))}
      {cursor !== undefined && (
        <line
          x1={2 + 396 * cursor}
          y1={10}
          x2={2 + 396 * cursor}
          y2={138}
          stroke="#ffd987"
        />
      )}
      {series.map((row, i) => (
        <path
          key={i}
          fill="none"
          stroke={['#9fa9ff', '#55dcb4', '#ff829b'][i]}
          strokeWidth="2"
          d={
            line<number>()
              .x((_, j) => (j * 396) / Math.max(1, row.length - 1) + 2)
              .y((v) => 138 - (128 * (v - low)) / (high - low))(row) ?? ''
          }
        />
      ))}
    </svg>
  )
}
export function Pixels({ data }: { data: number[] }) {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(8,1fr)',
        width: 192,
        maxWidth: '100%',
        background: '#080a10',
      }}
    >
      {data.map((v, i) => (
        <span
          key={i}
          style={{
            background: 'rgba(158,167,255,' + v + ')',
            fontSize: 11,
            lineHeight: '24px',
            textAlign: 'center',
            color: v > 0.45 ? '#090a0d' : '#b0b4c9',
          }}
        >
          {Math.round(v * 16)}
        </span>
      ))}
    </div>
  )
}
