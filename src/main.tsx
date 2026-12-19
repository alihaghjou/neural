import { lazy, Suspense, useState, useEffect, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import { motion } from 'motion/react'
import {
  LayoutDashboard,
  Route,
  BookOpen,
  Network,
  FunctionSquare,
  SquareTerminal,
  FlaskConical,
  History,
  Waypoints,
  Layers,
  BookMarked,
  NotebookPen,
  Settings,
  PanelLeft,
  ChevronRight,
  Search,
  CalendarDays,
  ArrowRight,
  Clock3,
  CircleCheck,
  Target,
  ChartNoAxesColumn,
  ArrowUpRight,
  HardDrive,
  Bookmark,
  Menu,
} from 'lucide-react'
import { days, projects, number, roadmap, concepts } from './course'
import { useStore, restore } from './store'
import { Curriculum } from './scene'
import './style.css'
const Learn = lazy(() => import('./Learn')),
  Training = lazy(() => import('./Training')),
  Coding = lazy(() => import('./Coding')),
  Library = lazy(() => import('./Library'))
export const pages = [
  'Dashboard',
  'Learning Path',
  'Interactive Lessons',
  'Playground',
  'Mathematics Lab',
  'Python Lab',
  'Training Lab',
  'Experiments',
  'Knowledge Map',
  'Final Projects',
  'Glossary',
  'Personal Notes',
  'Settings',
]
const icons = [
  LayoutDashboard,
  Route,
  BookOpen,
  Network,
  FunctionSquare,
  SquareTerminal,
  FlaskConical,
  History,
  Waypoints,
  Layers,
  BookMarked,
  NotebookPen,
  Settings,
]
const routes = [
  'dashboard',
  'path',
  'lesson',
  'playground',
  'math',
  'python',
  'training',
  'history',
  'map',
  'projects',
  'glossary',
  'notes',
  'settings',
]
function Path({ short = false }) {
  const passed = useStore((s) => s.passed),
    day = useStore((s) => s.day),
    marks = useStore((s) => s.bookmarks)
  return (
    <section>
      <div className="between">
        <h2>
          {short ? 'Learning path' : 'Week 01 · Neural network fundamentals'}
        </h2>
        {short && (
          <a href="#path">
            View all <ArrowRight />
          </a>
        )}
      </div>
      <div className="panel rows">
        {days.map((title, i) => (
          <a href={'#lesson/' + i} key={title}>
            <span className={'day ' + (day === i ? 'current' : '')}>
              {passed['day' + i] ? <CircleCheck /> : number(i)}
            </span>
            <div className="grow">
              {title}
              {!short && <small>{projects[i]}</small>}
            </div>
            {marks.includes(i) && <Bookmark />}
            {i === day && !passed['day' + i] && <em>Current</em>}
            <ChevronRight />
          </a>
        ))}
      </div>
      {!short && (
        <>
          <h2>Upcoming weeks</h2>
          {roadmap.map((title, i) => (
            <p key={title}>
              Week {number(i + 1)} · {title} <em>Planned</em>
            </p>
          ))}
        </>
      )}
    </section>
  )
}
function Dashboard() {
  const day = useStore((s) => s.day),
    passed = useStore((s) => s.passed),
    missed = useStore((s) => s.missed),
    runs = useStore((s) => s.runs)
  const questions = concepts.flatMap((list, i) =>
    list.map((_, j) => i + '.' + j),
  )
  const mastered = questions.filter(
    (id) => passed[id] && !missed.includes(id),
  ).length
  const done = days.filter((_, i) => passed['day' + i]).length
  return (
    <>
      <div className="between">
        <h1>Dashboard</h1>
        <span className="row muted date">
          <CalendarDays />
          {new Date().toLocaleDateString('en-US', {
            weekday: 'long',
            month: 'long',
            day: 'numeric',
          })}
        </span>
      </div>
      <div className="hero panel">
        <div className="intro">
          <div className="eyebrow">
            <i /> WEEK 01 <b>/</b> DAY {number(day)}
          </div>
          <h2>{days[day]}</h2>
          <p>
            {day === 0
              ? 'Explore how machines learn from data and build your first digit classifier.'
              : projects[day] + '.'}
          </p>
          <a className="primary" href={'#lesson/' + day}>
            Continue learning <ArrowRight />
          </a>
        </div>
        <Curriculum compact />
      </div>
      <div className="stats panel">
        {[
          'Concept mastery',
          'Exercises passed',
          'Learning time',
          'Day checks',
        ].map((name, i) => {
          const Icon = [ChartNoAxesColumn, CircleCheck, Clock3, Target][i]
          return (
            <div key={name}>
              <span className="row">
                <Icon />
                {name}
              </span>
              <strong>
                {
                  [
                    Math.round((mastered / questions.length) * 100) + '%',
                    Object.keys(passed).filter((x) => !missed.includes(x))
                      .length,
                    <Timer />,
                    done,
                  ][i]
                }
              </strong>
              {i === 3 && <span> / 7</span>}
              {!i && <progress value={mastered} max={questions.length} />}
            </div>
          )
        })}
      </div>
      <div className="columns">
        <Path short />
        <section>
          <h2>Quick access</h2>
          <div className="panel rows">
            {[
              'Build and explore networks',
              'Experiment with equations',
              'Write and run Python',
              'Train on handwritten digits',
            ].map((t, i) => {
              const Icon = icons[i + 3]
              return (
                <a key={t} href={'#' + routes[i + 3]}>
                  <span className={'tile c' + i}>
                    <Icon />
                  </span>
                  <div className="grow">
                    {pages[i + 3]}
                    <small>{t}</small>
                  </div>
                  <ArrowUpRight />
                </a>
              )
            })}
          </div>
          <h2>Recent experiments</h2>
          <div className="panel pad">
            {runs.length ? (
              <a href="#history">
                {runs[0].name} · {runs.length} saved models →
              </a>
            ) : (
              <p>Save a checkpoint in the Training Lab to compare runs here.</p>
            )}
          </div>
          <Mastery />
          <h2>Review</h2>
          {missed.length ? (
            missed.map((id) => {
              if (id === 'trace')
                return (
                  <a key={id} href="#lesson/4/5">
                    Trace the hidden weight →
                  </a>
                )
              const [d, j] = id.split('.').map(Number)
              return (
                <a
                  key={id}
                  href={
                    concepts[d]?.[j]
                      ? '#lesson/' + d + '/' + j
                      : '#lesson/' + id.slice(3)
                  }
                >
                  {concepts[d]?.[j]?.[0] ?? 'Day review ' + (+id.slice(3) + 1)}{' '}
                  →
                </a>
              )
            })
          ) : (
            <a href="#glossary">Practice with flashcards →</a>
          )}
        </section>
      </div>
    </>
  )
}
function Timer() {
  const m = Math.floor(useStore((s) => s.seconds) / 60)
  return (
    <>
      {Math.floor(m / 60)}h {m % 60}m
    </>
  )
}
function App() {
  const [hash, setHash] = useState(location.hash),
    [small, toggle] = useState(false),
    [query, search] = useState('')
  const dialog = useRef<HTMLDialogElement>(null)
  const commands = [
    ...pages.map((t, i) => [t, routes[i]]),
    ...days.map((t, i) => [t, 'lesson/' + i]),
    ...concepts.flatMap((list, i) =>
      list.map(([t], j) => [t, 'lesson/' + i + '/' + j]),
    ),
  ].filter(([name]) => name.toLowerCase().includes(query.toLowerCase()))
  const [route, arg] = hash.slice(1).split('/'),
    page = Math.max(0, routes.indexOf(route)),
    day = useStore((s) => s.day),
    reduced = useStore((s) => s.reduced)
  useEffect(() => {
    const change = () => {
      setHash(location.hash)
      dialog.current?.close()
      if (innerWidth < 800) toggle(false)
      window.scrollTo(0, 0)
    }
    const key = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        dialog.current?.showModal()
      }
    }
    addEventListener('hashchange', change)
    addEventListener('keydown', key)
    return () => {
      removeEventListener('hashchange', change)
      removeEventListener('keydown', key)
    }
  }, [])
  return (
    <div className={small ? 'shell compact' : 'shell'}>
      <aside>
        <a className="logo" href="#dashboard">
          <svg viewBox="0 0 36 36">
            {[0, 60, 120].map((a) => (
              <ellipse
                key={a}
                cx="18"
                cy="18"
                rx="7"
                ry="16"
                stroke="currentColor"
                fill="none"
                strokeWidth="2"
                transform={'rotate(' + a + ' 18 18)'}
              />
            ))}
            <circle cx="18" cy="18" r="2" fill="currentColor" />
          </svg>
          <span>Neuron</span>
        </a>
        {pages.map((name, i) => {
          const Icon = icons[i]
          return (
            <div key={name} className={i === 12 ? 'mt-auto' : ''}>
              {[0, 3, 7].includes(i) && (
                <label>
                  {i === 0 ? 'Learn' : i === 3 ? 'Workspace' : 'Library'}
                </label>
              )}
              <a
                className={page === i ? 'active' : ''}
                onClick={() => {
                  if (innerWidth < 800) toggle(false)
                }}
                href={'#' + routes[i]}
                title={name}
              >
                <Icon />
                <span>{name}</span>
              </a>
            </div>
          )
        })}
        <footer className="row">
          <HardDrive />
          <span>Local workspace</span>
          <i />
        </footer>
      </aside>
      <div className="content">
        <header>
          <button aria-label="Toggle navigation" onClick={() => toggle(!small)}>
            {innerWidth < 800 ? <Menu /> : <PanelLeft />}
          </button>
          <span>Workspace</span>
          <ChevronRight />
          {pages[page]}
          <button
            className="search"
            onClick={() => dialog.current?.showModal()}
          >
            <Search />
            <span>Search</span>
            <kbd>⌘ K</kbd>
          </button>
        </header>
        <motion.main
          key={hash}
          initial={reduced ? false : { opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
        >
          {page > 0 && <h1>{pages[page]}</h1>}
          <Suspense fallback={<p>Loading workspace…</p>}>
            {page === 0 ? (
              <Dashboard />
            ) : page === 1 ? (
              <Path />
            ) : page === 8 ? (
              <div className="panel">
                <Curriculum />
                <Path short />
              </div>
            ) : page === 2 || page === 4 ? (
              <Learn
                day={page === 4 ? 1 : days[+arg] ? +arg : day}
                math={page === 4}
              />
            ) : page === 5 ? (
              <Coding index={+arg || 0} />
            ) : page === 3 || page === 6 || page === 9 ? (
              <Training mode={page} index={arg} />
            ) : (
              <Library page={page} />
            )}
          </Suspense>
        </motion.main>
      </div>
      <dialog
        ref={dialog}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close()
        }}
      >
        <input
          autoFocus
          placeholder="Search pages and concepts…"
          value={query}
          onChange={(e) => search(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && commands.length) {
              location.hash = commands[0][1]
              dialog.current?.close()
            }
          }}
        />
        {commands.map(([t, url]) => (
          <a key={url} onClick={() => dialog.current?.close()} href={'#' + url}>
            {t}
          </a>
        ))}
        {commands.length === 0 && <p>No matching concepts</p>}
      </dialog>
    </div>
  )
}
restore()
  .catch(() =>
    alert('IndexedDB unavailable. Changes will last this session only.'),
  )
  .finally(() => createRoot(document.getElementById('root')!).render(<App />))

function Mastery() {
  const s = useStore((a) => a.passed),
    missed = useStore((a) => a.missed),
    lessons = useStore((a) => a.lessons),
    projects = useStore((a) => a.projects)
  const keys = Object.keys(s).filter((k) => !missed.includes(k))
  const numeric = concepts
    .flatMap((l, i) =>
      l.map((c, j) => (Number.isFinite(+c[6]) ? i + '.' + j : '')),
    )
    .filter(Boolean)
  return (
    <>
      <h2>Week 1 evidence</h2>
      <div className="panel pad">
        <p>Lessons reviewed · {lessons.length}/7</p>
        <p>
          Numerical checks · {numeric.filter((k) => keys.includes(k)).length}/
          {numeric.length}
        </p>
        <p>
          Python tests passed ·{' '}
          {keys.filter((k) => k.startsWith('code')).length}
        </p>
        <p>Project rubrics met · {projects.length}/7</p>
        <a href="#history">Run a controlled experiment →</a>
      </div>
    </>
  )
}
