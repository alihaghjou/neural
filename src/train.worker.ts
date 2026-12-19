import csvUrl from './digits.csv?url'
import {
  apply,
  evaluate,
  gradient,
  shuffle,
  samples,
  split,
  zeros,
  type Request,
  type Update,
} from './engine'
import source from './numpy_engine.py?raw'
import { python } from './runtime'
let cache = '',
  last = '',
  data: ReturnType<typeof split>,
  runtime: ReturnType<typeof python> | undefined
self.onmessage = async ({ data: { run, action } }: MessageEvent<Request>) => {
  try {
    const c = run.config,
      m = run.model,
      start = performance.now()
    if (last !== JSON.stringify(c)) {
      if (c.data === 'Digits' && !cache)
        cache = await (await fetch(csvUrl)).text()
      data = split(samples(c, cache), c)
      last = JSON.stringify(c)
    }
    const { train, val, test } = data,
      n = Math.ceil(train.length / c.batch)
    let previous: Update['previous']
    let grad = zeros(m)
    if (action === 'step' || action === 'epoch') {
      const epoch = Math.floor(run.step / n),
        rows = shuffle(train, c.seed + epoch + 1)
      const py = c.runtime === 'NumPy' ? await (runtime ??= python()) : null
      if (py) py.runPython(source)
      do {
        const offset = (run.step % n) * c.batch,
          b = rows.slice(offset, offset + c.batch)
        if (py) {
          py.globals.set(
            'payload',
            JSON.stringify([m.layers, m.activation, m.regression, b]),
          )
          grad = JSON.parse(py.runPython('backward(*json.loads(payload))'))
        } else grad = gradient(m, b)
        if (action === 'step' || (run.step + 1) % n === 0)
          previous = structuredClone(m)
        apply(run, grad)
      } while (action === 'epoch' && run.step % n)
    }
    const a = evaluate(m, train),
      b = evaluate(m, val)
    if (run.history.at(-1)?.[0] !== run.step)
      run.history.push([run.step, ...a.metrics, ...b.metrics])
    const msg: Update = {
      run,
      previous,
      grad,
      sample: train[0],
      prediction: b.predictions,
      actual: [train.length, n],
      validation: val,
      test: action === 'test' ? evaluate(m, test).metrics : undefined,
      ms: performance.now() - start,
    }
    postMessage(msg)
  } catch (e) {
    postMessage({ error: String(e) })
  }
}
