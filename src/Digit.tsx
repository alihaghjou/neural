import { useEffect, useRef, useState } from 'react'
import { predict, range, type Model } from './engine'
import { NetworkView } from './scene'
import { download } from './store'
import { Pixels, fmt } from './shared'
function bind(canvas: HTMLCanvasElement, update: (x: number[]) => void) {
  const ctx = canvas.getContext('2d')!,
    mini = document.createElement('canvas')
  mini.width = mini.height = 8
  const small = mini.getContext('2d')!
  function read() {
    const pixels = ctx.getImageData(0, 0, 256, 256).data
    let left = 256,
      top = 256,
      right = 0,
      bottom = 0
    for (let i = 0; i < 65536; i++)
      if (pixels[i * 4 + 3]) {
        const x = i % 256,
          y = i >> 8
        left = Math.min(x, left)
        right = Math.max(x, right)
        top = Math.min(y, top)
        bottom = Math.max(y, bottom)
      }
    small.clearRect(0, 0, 8, 8)
    const width = right - left + 1,
      height = bottom - top + 1
    if (width > 0) {
      const scale = Math.min(6 / width, 8 / height)
      small.imageSmoothingQuality = 'high'
      small.drawImage(
        canvas,
        left,
        top,
        width,
        height,
        4 - (width * scale) / 2,
        4 - (height * scale) / 2,
        width * scale,
        height * scale,
      )
    }
    update(
      Array.from(small.getImageData(0, 0, 8, 8).data)
        .filter((_, i) => i % 4 === 3)
        .map((v) => Math.round((v * 16) / 255) / 16),
    )
  }
  ctx.strokeStyle = '#abb1ff'
  ctx.lineWidth = 24
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  function draw(e: PointerEvent) {
    if (!canvas.hasPointerCapture(e.pointerId)) return
    const r = canvas.getBoundingClientRect(),
      x = ((e.clientX - r.left) * 256) / r.width,
      y = ((e.clientY - r.top) * 256) / r.height
    if (e.type === 'pointerdown') {
      ctx.beginPath()
      ctx.moveTo(x, y)
    }
    ctx.lineTo(x, y)
    ctx.stroke()
    read()
  }
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId)
    draw(e)
  }
  canvas.onpointermove = draw
  return () => {
    ctx.clearRect(0, 0, 256, 256)
    read()
  }
}
export function html(model: Model) {
  return (
    '<!doctype html><meta name="viewport" content="width=device-width"><title>Neuron</title><style>body{background:#101116;color:white;text-align:center;font:18px system-ui}canvas{touch-action:none;border:1px solid #8388aa}</style><h2>Draw a digit</h2><canvas width="256" height="256"></canvas><p><button>Clear</button></p><pre></pre><script>document.querySelector("button").onclick=(' +
    bind.toString() +
    ')(document.querySelector("canvas"),x=>{document.querySelector("pre").textContent=(' +
    predict.toString() +
    ')(' +
    JSON.stringify(model).replaceAll('<', '\\u003c') +
    ',x).at(-1).map((v,i)=>[i,v]).sort((a,b)=>b[1]-a[1]).map(([i,v])=>i+"    "+(v*100).toFixed(2)+"%").join("\\n")})</script>'
  )
}
export function Digit({ model }: { model: Model }) {
  const ref = useRef<HTMLCanvasElement>(null),
    clear = useRef<() => void>(() => {}),
    [x, set] = useState<number[]>(Array(64).fill(0))
  useEffect(() => {
    clear.current = bind(ref.current!, set)
  }, [])
  const a = predict(model, x),
    p = a.at(-1)!,
    rank = range(10).sort((i, j) => p[j] - p[i]),
    j = rank[0],
    last = model.layers.at(-1)!
  return (
    <div className="panel pad">
      <h2>Draw a digit</h2>
      <p>
        Draw one large numeral. The ink is cropped, centered, resized and
        rounded to 17 intensity levels. Confidence can be high on unfamiliar
        shapes.
      </p>
      <div className="controls">
        <canvas
          ref={ref}
          width={256}
          height={256}
          style={{
            touchAction: 'none',
            background: '#06070b',
            border: '1px dashed #7e85bd',
            maxWidth: '100%',
          }}
        />
        <Pixels data={x} />
        <div className="grow">
          {x.some(Boolean) ? (
            <>
              <h3>Top three · {rank.slice(0, 3).join(' → ')}</h3>
              {rank.map((i) => (
                <div key={i}>
                  {i} <progress value={p[i]} max={1} />{' '}
                  <output>{(100 * p[i]).toFixed(2)}%</output>
                </div>
              ))}
            </>
          ) : (
            <p>Predictions appear as you draw.</p>
          )}
        </div>
      </div>
      <div className="controls">
        <button onClick={() => clear.current()}>Clear</button>
        <button onClick={() => download('neuron.html', html(model))}>
          Export standalone HTML
        </button>
      </div>
      <NetworkView model={model} values={a} />
      <details>
        <summary>Inspect activations and winning logit</summary>
        <pre>
          {a
            .map((r, i) => 'Layer ' + i + ': ' + r.map(fmt).join(', '))
            .join('\n')}
          {'\nScore ' +
            j +
            ' = ' +
            last.w[j]
              .map((w, k) => fmt(w) + ' × ' + fmt(a.at(-2)![k]))
              .join(' + ') +
            ' + ' +
            fmt(last.b[j])}
        </pre>
      </details>
    </div>
  )
}
