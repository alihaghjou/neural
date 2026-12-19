export type Rows = number[][]
export type Layer = { w: Rows; b: number[] }
export type Model = { layers: Layer[]; activation: string; regression: boolean }
export const datasets = [
  'Digits',
  'XOR',
  'Circles',
  'Two moons',
  'Spirals',
  'Linear',
  'Polynomial',
]
export const defaults = {
  data: 'Digits',
  size: 1797,
  hidden: '32',
  activation: 'relu',
  seed: 42,
  rate: 0.1,
  batch: 32,
  epochs: 15,
  split: 0.2,
  noise: 0,
  l2: 0,
  optimizer: 'SGD',
  runtime: 'JavaScript',
}
export type Config = typeof defaults
export type Run = {
  name: string
  config: Config
  model: Model
  step: number
  history: Rows
  velocity?: Layer[]
  variance?: Layer[]
}
export type Update = {
  run: Run
  previous?: Model
  grad: Layer[]
  sample: number[]
  actual: number[]
  prediction: Rows
  validation: Rows
  test?: number[]
  ms: number
}
export type Request = {
  run: Run
  action: 'inspect' | 'step' | 'test' | 'epoch'
}
export function random(seed: number) {
  return () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
}
export function shuffle<T>(values: T[], seed: number) {
  const next = random(seed),
    a = values.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
export const range = (n: number) => Array.from({ length: n }, (_, i) => i)
export function samples(c: Config, csv: string) {
  const next = random(c.seed),
    noise = () => c.noise * (2 * next() - 1)
  if (c.data === 'Digits')
    return csv
      .trim()
      .split(/\r?\n/)
      .map((line) =>
        line
          .split(',')
          .map((x, i) =>
            i === 64 ? +x : Math.min(1, Math.max(0, +x / 16 + noise())),
          ),
      )
  return range(c.size).map((i) => {
    const t = next(),
      a = t * 2 * Math.PI,
      k = i % 2,
      x = t * 2 - 1,
      y = next() * 2 - 1,
      r = k ? 0.9 : 0.42
    switch (c.data) {
      case 'Linear':
        return [x, 2 * x + 0.2 + noise()]
      case 'Polynomial':
        return [x, x * x + noise()]
      case 'Circles':
        return [r * Math.cos(a) + noise(), r * Math.sin(a) + noise(), k]
      case 'Two moons':
        return [
          Math.cos(a / 2) * (1 - 2 * k) + k + noise(),
          Math.sin(a / 2) * (1 - 2 * k) - 0.5 + k * 0.5 + noise(),
          k,
        ]
      case 'Spirals':
        return [
          t * Math.cos(a + k * Math.PI) + noise(),
          t * Math.sin(a + k * Math.PI) + noise(),
          k,
        ]
      default:
        return [x + noise(), y + noise(), +(x * y < 0)]
    }
  })
}
export function split(rows: Rows, c: Config) {
  const all = shuffle(rows, c.seed),
    end = Math.ceil(all.length * 0.15),
    v = Math.ceil((all.length - end) * c.split)
  return {
    test: all.slice(0, end),
    val: all.slice(end, end + v),
    train: all.slice(end + v, end + v + c.size),
  }
}
export function createModel(c: Config): Model {
  const next = random(c.seed),
    digits = c.data === 'Digits',
    regression = ['Linear', 'Polynomial'].includes(c.data)
  const dims = [
    digits ? 64 : regression ? 1 : 2,
    ...(c.hidden.trim() ? c.hidden.split(',').map(Number) : []),
    digits ? 10 : regression ? 1 : 2,
  ]
  if (
    dims.length > 7 ||
    dims.some((d) => !Number.isInteger(d) || d < 1 || d > 128)
  )
    throw Error('Use up to five hidden widths between 1 and 128.')
  return {
    regression,
    activation: c.activation,
    layers: dims.slice(1).map((out, i) => ({
      w: range(out).map(() =>
        range(dims[i]).map(() => (2 * next() - 1) * Math.sqrt(6 / dims[i])),
      ),
      b: Array(out).fill(0),
    })),
  }
}
export function validate(m: Model) {
  if (
    !m ||
    !Array.isArray(m.layers) ||
    !m.layers.length ||
    m.layers.length > 6 ||
    !['relu', 'sigmoid', 'tanh', 'linear'].includes(m.activation) ||
    typeof m.regression !== 'boolean'
  )
    return false
  let width = m.layers[0]?.w?.[0]?.length
  if (!width || width > 128) return false
  for (const l of m.layers) {
    if (
      !Array.isArray(l.b) ||
      !l.b.length ||
      l.b.length > 128 ||
      !l.b.every(Number.isFinite) ||
      !Array.isArray(l.w) ||
      l.w.length !== l.b.length ||
      !l.w.every(
        (r) =>
          Array.isArray(r) && r.length === width && r.every(Number.isFinite),
      )
    )
      return false
    width = l.b.length
  }
  return true
}
export function predict(m: Model, x: number[]) {
  const values = [x]
  m.layers.forEach(({ w, b }, i) => {
    const z = w.map((r, j) => r.reduce((sum, v, k) => sum + v * x[k], b[j]))
    if (i < m.layers.length - 1)
      x = z.map((v) =>
        m.activation === 'relu'
          ? Math.max(0, v)
          : m.activation === 'tanh'
            ? Math.tanh(v)
            : m.activation === 'sigmoid'
              ? 1 / (1 + Math.exp(-v))
              : v,
      )
    else if (m.regression) x = z
    else {
      const peak = Math.max(...z),
        e = z.map((v) => Math.exp(v - peak)),
        sum = e.reduce((a, b) => a + b)
      x = e.map((v) => v / sum)
    }
    values.push(x)
  })
  return values
}
export function loss(m: Model, row: number[]) {
  const y = row.at(-1)!,
    a = predict(m, row.slice(0, -1))
  if (m.regression) return (a.at(-1)![0] - y) ** 2
  const { w, b } = m.layers.at(-1)!,
    z = w.map((r, j) => r.reduce((s, v, k) => s + v * a.at(-2)![k], b[j])),
    p = Math.max(...z)
  return p - z[y] + Math.log(z.reduce((s, v) => s + Math.exp(v - p), 0))
}
export function zeros(m: Model) {
  return m.layers.map(({ w, b }) => ({
    w: w.map((r) => r.map(() => 0)),
    b: b.map(() => 0),
  }))
}
export function gradient(m: Model, rows: Rows) {
  const g = zeros(m)
  for (const row of rows) {
    const a = predict(m, row.slice(0, -1)),
      y = row.at(-1)!
    let d = a
      .at(-1)!
      .map(
        (v, i) => (m.regression ? 2 * (v - y) : v - +(i === y)) / rows.length,
      )
    for (let i = g.length - 1; i >= 0; i--) {
      const prev = a[i],
        up = prev.map(() => 0)
      g[i].w.forEach((r, j) => {
        g[i].b[j] += d[j]
        for (let k = 0; k < r.length; k++) {
          r[k] += d[j] * prev[k]
          up[k] += d[j] * m.layers[i].w[j][k]
        }
      })
      d = up.map(
        (v, k) =>
          v *
          (m.activation === 'relu'
            ? +(prev[k] > 0)
            : m.activation === 'sigmoid'
              ? prev[k] * (1 - prev[k])
              : m.activation === 'tanh'
                ? 1 - prev[k] ** 2
                : 1),
      )
    }
  }
  return g
}
export function apply(run: Run, g: Layer[]) {
  const { model, config: c } = run
  const v = (run.velocity ??= zeros(model)),
    s = (run.variance ??= zeros(model))
  run.step++
  function update(
    a: number[],
    b: number[],
    u: number[],
    z: number[],
    decay: number,
  ) {
    for (let k = 0; k < a.length; k++) {
      let d = b[k] + decay * a[k]
      if (c.optimizer === 'Momentum') d = u[k] = 0.9 * u[k] + d
      if (c.optimizer === 'Adam') {
        u[k] = 0.9 * u[k] + 0.1 * d
        z[k] = 0.999 * z[k] + 0.001 * d * d
        d =
          u[k] /
          (1 - 0.9 ** run.step) /
          (Math.sqrt(z[k] / (1 - 0.999 ** run.step)) + 1e-8)
      }
      a[k] -= c.rate * d
    }
  }
  model.layers.forEach((l, i) => {
    update(l.b, g[i].b, v[i].b, s[i].b, 0)
    l.w.forEach((r, j) => update(r, g[i].w[j], v[i].w[j], s[i].w[j], c.l2))
  })
  if (!validate(model))
    throw Error('Diverged. Reduce the learning rate and reset.')
}
export function evaluate(m: Model, rows: Rows) {
  let correct = 0,
    total = 0
  const predictions = rows.map((row) => {
    const p = predict(m, row.slice(0, -1)).at(-1)!,
      y = row.at(-1)!,
      guess = m.regression ? p[0] : p.indexOf(Math.max(...p))
    correct += +(guess === y)
    total += loss(m, row)
    return [y, guess]
  })
  return { metrics: [total / rows.length, correct / rows.length], predictions }
}
export function compatible(m: Model, c: Config) {
  const fresh = createModel(c)
  return (
    validate(m) &&
    m.regression === fresh.regression &&
    m.layers[0].w[0].length === fresh.layers[0].w[0].length &&
    m.layers.at(-1)!.b.length === fresh.layers.at(-1)!.b.length
  )
}
export function configOK(c: Config) {
  return (
    datasets.includes(c.data) &&
    ['relu', 'linear', 'sigmoid', 'tanh'].includes(c.activation) &&
    ['NumPy', 'JavaScript'].includes(c.runtime) &&
    ['Momentum', 'Adam', 'SGD'].includes(c.optimizer) &&
    typeof c.hidden === 'string' &&
    Number.isInteger(c.seed) &&
    c.seed >= 0 &&
    c.seed <= 1e8 &&
    Number.isInteger(c.size) &&
    c.size >= 40 &&
    c.size <= 5000 &&
    Number.isInteger(c.batch) &&
    c.batch >= 1 &&
    c.batch <= 512 &&
    [c.split, c.rate, c.noise, c.l2].every(Number.isFinite) &&
    c.split >= 0.05 &&
    c.split <= 0.45 &&
    c.rate >= 0 &&
    c.rate <= 10 &&
    c.noise >= 0 &&
    c.noise <= 1 &&
    c.l2 >= 0 &&
    c.l2 <= 2 &&
    Number.isInteger(c.epochs) &&
    c.epochs >= 1 &&
    c.epochs <= 2000
  )
}
export function validRun(r: Run) {
  if (!r.config || !configOK(r.config) || !compatible(r.model, r.config))
    return false
  const shape = (layers: Layer[]) =>
    layers.map((l) => [l.w[0].length, l.b.length]).join()
  return (
    [r.velocity, r.variance].every(
      (l) =>
        !l ||
        (validate({ ...r.model, layers: l }) &&
          shape(l) === shape(r.model.layers)),
    ) &&
    typeof r.name === 'string' &&
    Number.isSafeInteger(r.step) &&
    r.step >= 0 &&
    Array.isArray(r.history) &&
    r.history.length > 0 &&
    r.history.every(
      (a) => Array.isArray(a) && a.length === 5 && a.every(Number.isFinite),
    )
  )
}
