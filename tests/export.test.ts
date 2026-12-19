import { it, expect, vi } from 'vitest'
import { runInNewContext } from 'node:vm'
import model from '../src/starter.json'
import { predict } from '../src/engine'
it('runs standalone inference without external assets', async () => {
  vi.stubGlobal('matchMedia', () => ({ matches: false }))
  const { html } = await import('../src/Digit')
  const script = html(model).split('<script>')[1].split('</script>')[0]
  const controls = { onclick: () => {}, textContent: '' }
  const ctx = {
    clearRect() {},
    getImageData() {
      return { data: new Uint8Array(256) }
    },
  }
  const canvas = { getContext: () => ctx }
  runInNewContext(script, {
    document: {
      createElement: () => canvas,
      querySelector: (s: string) => (s === 'canvas' ? canvas : controls),
    },
  })
  controls.onclick()
  const p = predict(model, Array(64).fill(0)).at(-1)!
  const labels = controls.textContent.split('\n')
  expect(labels.length).toBe(10)
  for (const line of labels)
    expect(line.trim()).toBe(
      line[0] + '    ' + (p[+line[0]] * 100).toFixed(2) + '%',
    )
})
