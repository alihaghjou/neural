import { useState } from 'react'
import { save, useStore } from './store'
import { projectExercise, projects } from './course'
import { predict } from './engine'
import { fmt } from './shared'
import starter from './starter.json'
export const misconceptions: Record<string, Record<string, string>> = {
  '0.0': {
    '0': 'With zero links the constant term remains. Look for the intercept.',
  },
  '0.1': {
    '35': 'Array positions here start at zero. Do not add one for the first cell.',
  },
  '0.3': { '3': 'That adds absolute gaps. Square each one before adding.' },
  '1.1': { '10': 'A negative times a positive remains negative.' },
  '1.2': { '-5': 'That is the preactivation. ReLU still needs to act.' },
  '1.3': {
    '0.5': 'Half is correct for two equal scores. Count the four classes.',
  },
  '2.0': {
    '0': 'Averaging signed errors lets opposite errors cancel. Square first.',
  },
  '2.2': { '0': 'The steeper axis has slope 4v, not 2v.' },
  '2.6': {
    '8': 'You computed the outer derivative. Include the inner factor of two.',
  },
  '3.0': {
    '2048': 'That counts only connections. Add one bias for each destination.',
  },
  '4.0': { '6': 'Six is the weight derivative. A bias has unit local slope.' },
  '4.1': { '4': 'The last partial batch still produces an update.' },
  '5.1': {
    '3': 'Precision divides hits by all predicted positives, including hits themselves.',
  },
  '6.0': {
    '0.4': 'Use the 16 subpixels in a block, not the largest decimal digit.',
  },
}
const prompts = [
  'Describe one example where a single class mean makes a mistake.',
  'Explain how bias changes a ReLU threshold with your own numbers.',
  'Compare two rates. Explain the sign of the second update.',
  'Account for all 2,410 parameters and describe one shape error.',
  'Trace one hidden gradient. Explain why updating the output first changes it.',
  'Justify your choice of model using the gap between training and validation.',
  'Report a drawing failure, the input preprocessing, and how you checked exported predictions.',
]
export function Rubric({ day }: { day: number }) {
  const [checked, check] = useState(false)
  const passed = useStore((s) => s.passed),
    projectsDone = useStore((s) => s.projects),
    lessons = useStore((s) => s.lessons),
    reports = useStore((s) => s.reflections),
    studies = useStore((s) => s.studies),
    runs = useStore((s) => s.runs)
  const [sample, choose] = useState(0),
    [response, reply] = useState('')
  const model = runs.find(
    (r) => r.config.data === 'Digits' && r.step > 0,
  )?.model
  const input = Array.from({ length: 64 }, (_, i) => +(i % 8 === sample))
  const scores = predict(model ?? starter, input).at(-1)!
  const practical =
    day === 6
      ? !!model &&
        response !== '' &&
        Math.abs(+response - Math.max(...scores)) < 0.001
      : day === 5
        ? studies.length > 0
        : !!passed['code' + projectExercise[day]] &&
          (day !== 4 || !!passed.trace)
  return (
    <details>
      <summary>
        {day === 6 ? 'Final practical examination' : 'Project assessment'} ·{' '}
        {projectsDone.includes(day) ? 'Recorded' : 'Open'}
      </summary>
      <h3>{projects[day]}</h3>
      <p>{prompts[day]}</p>
      <textarea
        aria-label="Project explanation"
        value={reports[day] ?? ''}
        onChange={(e) =>
          save({ reflections: { ...reports, [day]: e.target.value } })
        }
      />
      {day === 6 ? (
        <>
          <p>
            Save a trained digit checkpoint. Export its parameters, load them
            independently and compute the maximum softmax probability for a
            synthetic vertical line. Set all 8 pixels in the selected zero-based
            column to 1 and every other pixel to zero.
          </p>
          <label>
            Column{' '}
            <input
              type="range"
              min="0"
              max="7"
              value={sample}
              onChange={(e) => {
                choose(+e.target.value)
                reply('')
              }}
            />{' '}
            {sample}
          </label>
          <label>
            {' '}
            Maximum probability{' '}
            <input
              type="number"
              step="any"
              value={response}
              onChange={(e) => reply(e.target.value)}
            />
          </label>
          <p>
            {!model
              ? 'No trained checkpoint yet.'
              : response !== ''
                ? 'Absolute difference ' +
                  fmt(Math.abs(+response - Math.max(...scores)))
                : 'Use your newest trained digit checkpoint.'}
          </p>
        </>
      ) : day === 5 ? (
        <a href="#history">Save a controlled comparison →</a>
      ) : (
        <a href={'#python/' + projectExercise[day]}>
          Pass the project tests {day === 4 ? 'and the gradient trace' : ''} →
        </a>
      )}
      <p>
        {practical ? '✓' : '○'} Practical check ·{' '}
        {passed['day' + day] ? '✓' : '○'} Daily exam ·{' '}
        {reports[day]?.trim() ? '✓' : '○'} Written explanation
      </p>
      <label>
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => check(e.target.checked)}
        />{' '}
        I reproduced the calculation without the reference solution and checked
        one failure case.
      </label>
      <div className="controls">
        <button
          disabled={lessons.includes(day)}
          onClick={() => save({ lessons: [...lessons, day] })}
        >
          {lessons.includes(day) ? 'Reviewed' : 'Mark lesson reviewed'}
        </button>
        <button
          disabled={
            !checked ||
            !practical ||
            !reports[day]?.trim() ||
            !passed['day' + day] ||
            projectsDone.includes(day)
          }
          onClick={() => save({ projects: [...projectsDone, day] })}
        >
          Record project
        </button>
      </div>
    </details>
  )
}
