import { days } from './course'
import { validStudy } from './studies'
import { validRun } from './engine'
import { initial, type Progress } from './store'
export function valid(p: Progress) {
  const record = (value: unknown) =>
    value !== null && typeof value === 'object' && !Array.isArray(value)
  const strings = (o: object) =>
    record(o) && Object.values(o).every((x) => typeof x === 'string')
  return (
    p.version === 1 &&
    [p.lessons, p.projects].every(
      (a) => Array.isArray(a) && a.every((n) => Number.isInteger(n) && days[n]),
    ) &&
    strings(p.reflections) &&
    Array.isArray(p.studies) &&
    p.studies.every(validStudy) &&
    Array.isArray(p.intervals) &&
    p.intervals.length === 5 &&
    p.intervals.every(
      (n, i) =>
        Number.isSafeInteger(n) &&
        n > 0 &&
        n <= 365 &&
        (!i || n > p.intervals[i - 1]),
    ) &&
    record(p.reviews) &&
    Object.values(p.reviews).every(
      (n) => Number.isInteger(n) && n >= 0 && n < 5,
    ) &&
    Number.isInteger(p.day) &&
    days[p.day] &&
    Number.isFinite(p.seconds) &&
    typeof p.reduced === 'boolean' &&
    strings(p.notes) &&
    strings(p.code) &&
    Array.isArray(p.bookmarks) &&
    p.bookmarks.every(Number.isInteger) &&
    Array.isArray(p.missed) &&
    p.missed.every((x) => typeof x === 'string') &&
    record(p.passed) &&
    Object.values(p.passed).every(Number.isFinite) &&
    Array.isArray(p.runs) &&
    p.runs.every(validRun)
  )
}

export function parseBackup(json: string): Progress {
  const raw = JSON.parse(json)
  if (raw?.version !== 1) throw Error('Unsupported version')
  const { studies, reviews, intervals, reflections, lessons, projects } =
    initial
  const data = {
    studies,
    reviews,
    intervals,
    reflections,
    lessons,
    projects,
    ...raw,
  }
  if (!valid(data)) throw Error('Invalid learning backup')
  return data
}
