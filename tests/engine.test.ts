import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import {
  createModel,
  defaults,
  gradient,
  loss,
  predict,
  apply,
  samples,
  split,
  validate,
  evaluate,
  shuffle,
  type Run,
} from '../src/engine'
import { codeFor, exercises, setup } from '../src/exercises'
import starter from '../src/starter.json'
import { concepts } from '../src/course'
import katex from 'katex'
const data = samples(defaults, readFileSync('src/digits.csv', 'utf8')),
  part = split(data, defaults)
it('keeps test examples separate, including across training caps', () => {
  expect(data.length).toBe(1797)
  expect(part.train.length).toBe(1221)
  expect(new Set([...part.train, ...part.val, ...part.test]).size).toBe(1797)
  expect(split(data, { ...defaults, size: 100 }).test).toEqual(part.test)
  expect(
    data.every(
      (r) => r.length === 65 && r.slice(0, 64).every((x) => x >= 0 && x <= 1),
    ),
  ).toBe(true)
})
it('reproduces pretrained validation performance after serialization', () => {
  const restored = JSON.parse(JSON.stringify(starter))
  expect(validate(restored)).toBe(true)
  expect(evaluate(restored, part.val).metrics[1]).toBeCloseTo(295 / 306)
  restored.layers[0].w[0].pop()
  expect(validate(restored)).toBe(false)
})
it('keeps softmax and cross entropy stable', () => {
  const m = createModel({ ...defaults, data: 'XOR', hidden: '' })
  m.layers[0].b = [1000, -1000]
  expect(predict(m, [0, 0])[1]).toEqual([1, 0])
  expect(loss(m, [0, 0, 1])).toBe(2000)
})
it.each(['relu', 'tanh', 'sigmoid', 'linear'])(
  'checks %s gradients numerically',
  (activation) => {
    const m = createModel({
        ...defaults,
        data: 'XOR',
        activation,
        hidden: '3,2',
      }),
      r = [0.4, -0.6, 1],
      g = gradient(m, [r])
    m.layers.forEach(({ w }, i) =>
      w.forEach((row, j) =>
        row.forEach((v, k) => {
          row[k] = v + 1e-5
          const high = loss(m, r)
          row[k] = v - 1e-5
          const low = loss(m, r)
          row[k] = v
          expect(g[i].w[j][k]).toBeCloseTo((high - low) / 2e-5, 6)
        }),
      ),
    )
  },
)
it('converges on digits and reproduces the next update from a saved checkpoint', () => {
  const run: Run = {
    name: 'test',
    config: defaults,
    model: createModel(defaults),
    history: [],
    step: 0,
  }
  for (let i = 0; i < 5; i++) {
    const a = shuffle(part.train, 43 + i)
    for (let j = 0; j < a.length; j += 32)
      apply(run, gradient(run.model, a.slice(j, j + 32)))
  }
  expect(evaluate(run.model, part.val).metrics[1]).toBeGreaterThan(0.85)
  const copy = JSON.parse(JSON.stringify(run))
  for (const r of [run, copy])
    apply(r, gradient(r.model, part.train.slice(0, 32)))
  expect(copy).toEqual(run)
})
it('renders all formulas and validates answer options', () => {
  for (const item of concepts.flat()) {
    expect(katex.renderToString(item[3])).toContain('katex')
    if (item[5].includes('|'))
      expect(item[5].split('? ')[1].split(' | ')).toContain(item[6])
  }
})
describe.skipIf(!process.env.NUMPY_PYTHON)('native NumPy reference', () => {
  function py(source: string, payload: unknown) {
    return execFileSync(
      process.env.NUMPY_PYTHON!,
      ['-c', 'import json,sys\na=json.load(sys.stdin)\n' + source],
      { input: JSON.stringify(payload), encoding: 'utf8' },
    )
  }
  it('matches batch gradients and inference', () => {
    const rows = part.train.slice(0, 5)
    const result = JSON.parse(
      py(
        `from src.numpy_engine import backward,np
layers=a[0]
x=np.array(a[1])[:,:-1]
for layer in layers:
    z=x@np.array(layer["w"]).T+layer["b"]
    x=np.maximum(z,0)
p=np.exp(z-z.max(axis=1,keepdims=True))
print(json.dumps([(p/p.sum(axis=1,keepdims=True)).tolist(),json.loads(backward(layers,"relu",False,a[1]))]))`,
        [starter.layers, rows],
      ),
    )
    const g = gradient(starter, rows)
    for (const [i, row] of rows.entries())
      predict(starter, row.slice(0, 64))
        .at(-1)!
        .forEach((v, j) => expect(v).toBeCloseTo(result[0][i][j], 10))
    g.forEach((l, i) =>
      l.w.forEach((r, j) =>
        r.forEach((v, k) => expect(v).toBeCloseTo(result[1][i].w[j][k], 10)),
      ),
    )
  })
  it('executes all exercises against numerical checks', () => {
    py(
      setup
        .replace('training.to_py()', 'a[0]')
        .replace('validation.to_py()', 'a[1]') +
        '\n' +
        exercises.map((e) => codeFor(e, true) + '\n' + e.tests).join('\n'),
      [part.train, part.val],
    )
  })
})
it('converges on a scalar regression task', () => {
  const config = { ...defaults, data: 'Linear', hidden: '' }
  const run: Run = {
    config,
    name: 'linear',
    step: 0,
    model: createModel(config),
    history: [],
  }
  const samples2 = samples(config, '')
  for (let i = 0; i < 120; i++)
    apply(run, gradient(run.model, samples2.slice(0, 128)))
  expect(evaluate(run.model, samples2).metrics[0]).toBeLessThan(0.0001)
})
