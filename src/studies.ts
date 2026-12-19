import {
  apply,
  createModel,
  defaults,
  evaluate,
  gradient,
  samples,
  shuffle,
  split,
  type Config,
  type Rows,
  type Run,
} from './engine'
export const studies = [
  [
    'What happens when learning rate increases?',
    'rate',
    0.05,
    0.6,
    'Large steps can make loss oscillate. Look at the whole curve, including early epochs.',
  ],
  [
    'What happens at zero learning rate?',
    'rate',
    0.1,
    0,
    'A zero rate freezes parameters even when the gradient is nonzero.',
  ],
  [
    'Can a linear model solve XOR?',
    'hidden',
    '8',
    '',
    'One line cannot isolate opposite quadrants. A nonlinear hidden layer can bend the boundary.',
  ],
  [
    'What if we remove activation functions?',
    'activation',
    'tanh',
    'linear',
    'Composing affine layers leaves the decision boundary linear.',
  ],
  [
    'What if all weights start identically?',
    'identical',
    false,
    true,
    'Identical hidden units receive identical gradients and remain redundant.',
  ],
  [
    'Does depth improve learning?',
    'hidden',
    '8',
    '8,8,8',
    'Depth adds parameters and can make optimization harder. Check both gaps and final scores.',
  ],
  [
    'Does batch size matter?',
    'batch',
    8,
    64,
    'Smaller batches mean more updates per epoch. Compare update counts before attributing differences to noise.',
  ],
  [
    'When does overfitting appear?',
    'size',
    1000,
    80,
    'With fewer examples, training loss can keep falling after validation stops improving.',
  ],
  [
    'Can gradients vanish?',
    'activation',
    'tanh',
    'sigmoid',
    'Compare first-layer gradient magnitudes in a deep stack. Small gate slopes repeatedly attenuate the signal.',
  ],
  [
    'How does noise affect generalization?',
    'noise',
    0,
    0.32,
    'Moving coordinates can make opposite classes overlap. Both training and validation inputs here receive noise.',
  ],
  [
    'Does normalization matter?',
    'raw',
    false,
    true,
    'Raw intensities magnify the first layer and its updates. The same rate can become unstable.',
  ],
  [
    'Does regularization help?',
    'l2',
    0,
    0.03,
    'The penalty resists large weights. Excessive shrinkage can make both errors worse.',
  ],
  [
    'How robust is the classifier to a shift?',
    'shift',
    false,
    true,
    'Only validation images move. A dense model can depend on exact pixel locations.',
  ],
] as const
export type Outcome = { history: Rows; updates: number; signal: number }
export type Study = {
  index: number
  prediction: string
  interpretation: string
  conclusion: string
  results: Outcome[]
  seed: number
}
export function studyConfig(index: number, seed: number) {
  const digits = [7, 10, 11, 12].includes(index)
  return {
    ...defaults,
    seed,
    data: digits ? 'Digits' : 'XOR',
    size: digits ? 1000 : 480,
    hidden: digits ? '32' : index === 8 ? '8,8,8,8,8' : '8',
    activation: digits ? 'relu' : 'tanh',
    epochs: digits ? 14 : 22,
  }
}
export function compare(index: number, seed: number, csv: string): Outcome[] {
  const [, key, a, b] = studies[index]
  return [a, b].map((value) => {
    const config: Config = { ...studyConfig(index, seed), [key]: value }
    const model = createModel(config)
    if (key === 'identical' && value)
      for (const l of model.layers) for (const w of l.w) w.fill(0.1)
    const { train, val } = split(samples(config, csv), config)
    if (key === 'raw' && value)
      for (const row of [...train, ...val])
        for (let i = 0; i < 64; i++) row[i] *= 16
    if (key === 'shift' && value)
      for (const row of val)
        for (let i = 63; i >= 0; i--) row[i] = i % 8 ? row[i - 1] : 0
    const first = gradient(model, train.slice(0, 32))[0].w.flat()
    const signal = first.reduce((s, x) => s + Math.abs(x), 0) / first.length
    const run: Run = { model, config, name: 'comparison', step: 0, history: [] }
    for (let epoch = 0; epoch <= config.epochs; epoch++) {
      const t = evaluate(model, train),
        v = evaluate(model, val)
      const metrics = [...t.metrics, ...v.metrics]
      if (!metrics.every(Number.isFinite))
        throw Error('Loss diverged at epoch ' + epoch)
      run.history.push(metrics)
      if (epoch === config.epochs) break
      const rows = shuffle(train, seed + epoch + 1)
      for (let i = 0; i < rows.length; i += config.batch)
        apply(run, gradient(model, rows.slice(i, i + config.batch)))
    }
    return { history: run.history, updates: run.step, signal }
  })
}
export function validStudy(s: Study) {
  return (
    Number.isInteger(s.index) &&
    !!studies[s.index] &&
    Number.isSafeInteger(s.seed) &&
    [s.prediction, s.interpretation, s.conclusion].every(
      (v) => typeof v === 'string',
    ) &&
    Array.isArray(s.results) &&
    s.results.length === 2 &&
    s.results.every(
      (r) =>
        Number.isFinite(r.signal) &&
        Number.isInteger(r.updates) &&
        Array.isArray(r.history) &&
        r.history.length > 0 &&
        r.history.every(
          (a) => Array.isArray(a) && a.length === 4 && a.every(Number.isFinite),
        ),
    )
  )
}
