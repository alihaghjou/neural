import { it, expect, vi } from 'vitest'
import { validRun, defaults, createModel } from '../src/engine'
const db = vi.hoisted(() => new Map<string, unknown>())
vi.mock('idb', () => ({
  openDB: async () => ({
    get: async (_: string, key: string) => structuredClone(db.get(key)),
    put: async (_: string, state: unknown, key: string) =>
      db.set(key, structuredClone(state)),
  }),
}))
it('writes and hydrates progress, preserving wrong-answer revision flags', async () => {
  vi.stubGlobal('matchMedia', () => ({ matches: false }))
  vi.useFakeTimers()
  const store = await import('../src/store')
  await store.restore()
  store.grade('1.0', false)
  expect(store.useStore.getState().passed['1.0']).toBeUndefined()
  store.grade('1.0', true)
  store.grade('2.0', false)
  store.save(
    {
      ...structuredClone(store.useStore.getState()),
      notes: { 1: 'Test' },
      day: 2,
      seconds: 47,
    },
    true,
  )
  vi.resetModules()
  const fresh = await import('../src/store')
  await fresh.restore()
  expect(fresh.useStore.getState()).toMatchObject({
    missed: ['2.0'],
    notes: { 1: 'Test' },
    day: 2,
    seconds: 47,
  })
  expect(fresh.useStore.getState().passed['1.0']).toBeGreaterThan(0)
  vi.useRealTimers()
})
it('rejects mismatched checkpoint dimensions and unbounded batch sizes', () => {
  const run = {
    name: 'training',
    step: 0,
    config: defaults,
    model: createModel(defaults),
    history: [[0, 1, 0.1, 2, 0.1]],
  }
  expect(validRun(run)).toBe(true)
  expect(validRun({ ...run, config: { ...defaults, batch: 0 } })).toBe(false)
  expect(
    validRun({ ...run, model: createModel({ ...defaults, data: 'Linear' }) }),
  ).toBe(false)
})
