import { create } from 'zustand'
import { openDB } from 'idb'
import type { Run } from './engine'
import type { Study } from './studies'
export interface Progress {
  studies: Study[]
  reviews: Record<string, number>
  intervals: number[]
  reflections: Record<string, string>
  lessons: number[]
  projects: number[]

  version: 1
  day: number
  seconds: number
  passed: Record<string, number>
  missed: string[]
  bookmarks: number[]
  notes: Record<string, string>
  code: Record<string, string>
  runs: Run[]
  reduced: boolean
}
export const initial: Progress = {
  studies: [],
  reviews: {},
  intervals: [1, 3, 7, 14, 30],
  reflections: {},
  lessons: [],
  projects: [],

  version: 1,
  day: 0,
  seconds: 0,
  passed: {},
  missed: [],
  bookmarks: [],
  notes: {},
  code: {},
  runs: [],
  reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
}
export const useStore = create<Progress>(() => initial)
export const save = useStore.setState
export function due(s: Progress, id: string, now = Date.now()) {
  return (
    s.missed.includes(id) ||
    (!!s.passed[id] &&
      now - s.passed[id] >= 86400000 * s.intervals[s.reviews[id] ?? 0])
  )
}
export function grade(id: string, ok: boolean) {
  const s = useStore.getState(),
    { passed, missed, reviews, intervals } = s
  if (ok && passed[id] && !due(s, id)) return
  const level =
    ok && passed[id] && !missed.includes(id)
      ? Math.min(intervals.length - 1, (reviews[id] ?? 0) + 1)
      : 0
  save({
    reviews: { ...reviews, [id]: level },
    passed: ok ? { ...passed, [id]: Date.now() } : passed,
    missed: ok ? missed.filter((x) => x !== id) : [...new Set([...missed, id])],
  })
}
export async function restore() {
  const db = await openDB('neuron', 1, {
    upgrade(db) {
      db.createObjectStore('journal')
    },
  })
  const state = await db.get('journal', 'v1')
  if (state?.version === 1) save({ ...initial, ...state })
  useStore.subscribe((s, old) => {
    if (
      old.passed === s.passed &&
      old.seconds !== s.seconds &&
      s.seconds % 30 !== 0
    )
      return
    db.put('journal', s, 'v1').catch(() =>
      alert('Storage full. Export your progress in Settings.'),
    )
  })
  setInterval(() => {
    if (
      !document.hidden &&
      /^#(lesson|playground|math|training|projects|python|glossary|notes)/.test(
        location.hash,
      )
    )
      save((s) => ({ seconds: s.seconds + 1 }))
  }, 1000)
}
export function download(name: string, data: unknown) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(
    new Blob([typeof data === 'string' ? data : JSON.stringify(data)], {
      type: name.endsWith('html') ? 'text/html' : 'application/json',
    }),
  )
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 3000)
}
