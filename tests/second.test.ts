import { expect, it, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { concepts } from '../src/course'
import { probes, domain } from '../src/probes'
import { compare, studies, validStudy } from '../src/studies'
import { small, inspectEdge } from '../src/inspection'
import { exercises } from '../src/exercises'
import { range } from '../src/engine'
it('traces both layers and verifies each weight by finite difference', () => {
  const m = small()
  m.layers.forEach((layer, i) =>
    layer.w.forEach((r, j) =>
      r.forEach((w, k) => {
        const t = inspectEdge(m, [1, 2, 1], [i, j, k], 0.1)
        expect(t.numeric).toBeCloseTo(t.grad, 7)
        expect(t.after.layers[i].w[j][k]).toBeCloseTo(w - 0.1 * t.numeric, 7)
        expect(t.next).toBeLessThan(t.before)
        expect(m.layers[i].w[j][k]).toBe(w)
      }),
    ),
  )
})
it('keeps every interactive example aligned with an addressable lesson', () => {
  expect(concepts.flat()).toHaveLength(53)
  expect(exercises.length).toBeGreaterThanOrEqual(35)
  expect(probes.map((x) => x.length)).toEqual(concepts.map((x) => x.length))
  const snippets: string[] = ['import numpy as np']
  probes.forEach((list, i) =>
    list.forEach(([, start, code, f], j) => {
      const [min, max] = domain(i, j)
      expect(start).toBeGreaterThanOrEqual(min)
      expect(start).toBeLessThanOrEqual(max)
      for (const x of range(max - min + 1).map((n) => min + n)) {
        expect(Number.isFinite(f(x))).toBe(true)
        snippets.push(
          'x=' + x,
          'assert np.isclose(' + code + ',' + f(x) + '), "' + i + '.' + j + '"',
        )
      }
    }),
  )
  if (process.env.NUMPY_PYTHON)
    execFileSync(process.env.NUMPY_PYTHON, ['-c', snippets.join('\n')])
})
it('executes each paired experiment without accessing a final test metric', () => {
  const csv = readFileSync('src/digits.csv', 'utf8')
  for (const index of range(studies.length)) {
    const results = compare(index, 42, csv)
    console.log(
      studies[index][0],
      results.map((r) => r.history.at(-1)![3].toFixed(4)),
    )
    expect(
      validStudy({
        index,
        seed: 42,
        results,
        prediction: '',
        interpretation: '',
        conclusion: '',
      }),
    ).toBe(true)
    const [a, b] = results
    if (index === 1) expect(b.history.at(-1)).toEqual(b.history[0])
    if (index === 12)
      expect(a.history.map((r) => r[0])).toEqual(b.history.map((r) => r[0]))
  }
}, 60000)
it('advances only on a due success and resets on a missed review', async () => {
  vi.stubGlobal('matchMedia', () => ({ matches: false }))
  vi.useFakeTimers()
  try {
    const { grade, due, useStore } = await import('../src/store')
    const id = '3.1'
    grade(id, true)
    grade(id, true)
    expect(useStore.getState().reviews[id]).toBe(0)
    vi.advanceTimersByTime(86400000)
    expect(due(useStore.getState(), id)).toBe(true)
    grade(id, true)
    expect(useStore.getState().reviews[id]).toBe(1)
    grade(id, false)
    expect(due(useStore.getState(), id)).toBe(true)
    grade(id, true)
    expect(useStore.getState().reviews[id]).toBe(0)
  } finally {
    vi.useRealTimers()
  }
})
import { connections } from '../src/connections'
import { nativeSource, codeFor } from '../src/exercises'
it('resolves every transfer link and validates native challenge exports', () => {
  concepts.forEach((list, day) =>
    list.forEach((_, j) => {
      const [d, i] = connections[day][j][2].split('/').map(Number)
      expect(concepts[d][i]).toBeDefined()
    }),
  )
  if (process.env.NUMPY_PYTHON) {
    const programs = exercises.map((e) => nativeSource(codeFor(e, true), e))
    execFileSync(
      process.env.NUMPY_PYTHON,
      ['-c', 'import sys,json\nfor code in json.load(sys.stdin):exec(code,{})'],
      { input: JSON.stringify(programs) },
    )
  }
})
import { workshops, isCorrect } from '../src/course'
it('accepts all authored answers, including uppercase daily choices, and rejects blanks', () => {
  for (const c of [...concepts.flat(), ...workshops.map((w) => w.check)]) {
    expect(isCorrect(c[6], c[6].toLowerCase())).toBe(true)
    expect(isCorrect(c[6], '   ')).toBe(false)
    expect(isCorrect(c[6], '?')).toBe(false)
  }
})
it('imports original version 1 backups, round trips studies and rejects damaged snapshots', async () => {
  vi.stubGlobal('matchMedia', () => ({ matches: false }))
  const { parseBackup } = await import('../src/backup')
  const p = parseBackup(
    JSON.stringify({
      version: 1,
      day: 5,
      seconds: 0,
      bookmarks: [],
      reduced: false,
      missed: [],
      code: {},
      runs: [],
      notes: { 1: 'Keep me' },
      passed: { '0.0': 1 },
    }),
  )
  expect(p.notes[1]).toBe('Keep me')
  expect(p.intervals).toEqual([1, 3, 7, 14, 30])
  const data = {
    ...p,
    studies: [
      {
        index: 1,
        seed: 42,
        prediction: 'Frozen',
        interpretation: 'No updates',
        conclusion: 'Agrees',
        results: compare(1, 42, ''),
      },
    ],
  }
  expect(parseBackup(JSON.stringify(data))).toEqual(data)
  for (const bad of [
    { version: 2 },
    { code: undefined },
    { reviews: null },
    { runs: [{}] },
    { studies: [{}] },
    { intervals: [1, 3, 2, 6, 7] },
  ])
    expect(() => parseBackup(JSON.stringify({ ...data, ...bad }))).toThrow()
})
