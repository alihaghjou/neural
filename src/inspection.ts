import { gradient, loss, predict, type Model } from './engine'
export function small(): Model {
  return {
    regression: true,
    activation: 'sigmoid',
    layers: [
      {
        w: [
          [0.5, -0.25],
          [0.25, 0.5],
        ],
        b: [0, 0.25],
      },
      { w: [[0.75, -0.5]], b: [0.1] },
    ],
  }
}
export function inspectEdge(
  model: Model,
  row: number[],
  edge: number[],
  rate: number,
) {
  const [l, j, k] = edge,
    x = row.slice(0, -1),
    target = row.at(-1)!,
    a = predict(model, x)
  const grads = gradient(model, [row]),
    before = loss(model, row)
  const weight = model.layers[l].w[j][k],
    input = a[l][k],
    grad = grads[l].w[j][k]
  const after = structuredClone(model)
  after.layers.forEach(({ w, b }, i) =>
    b.forEach((_, u) => {
      b[u] -= rate * grads[i].b[u]
      w[u].forEach((_, v) => (w[u][v] -= rate * grads[i].w[u][v]))
    }),
  )
  function perturbed(h: number) {
    const copy = structuredClone(model)
    copy.layers[l].w[j][k] += h
    return loss(copy, row)
  }
  return {
    target,
    a,
    grads,
    before,
    after,
    next: loss(after, row),
    nextValues: predict(after, x),
    weight,
    input,
    grad,
    product: weight * input,
    delta: -rate * grad,
    numeric: (perturbed(0.00001) - perturbed(-0.00001)) / 0.00002,
  }
}
