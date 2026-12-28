import { AnimatePresence, motion, MotionConfig } from 'framer-motion'
import { useEffect, useMemo, useRef } from 'react'
import { acts, actUnlocked, incidentUnlocked, incidents, isUnlocked, lessonById, setTestMode, trackOf, tracks, worldOf, worlds, type WorldId } from './content/index.ts'
import { getDb } from './db/engine.ts'
import { LangContext } from './lib/i18n.tsx'
import { goTo, parseRoute, useHash, type Route } from './lib/route.ts'
import { setMusic, setMuted, sfx } from './lib/sound.ts'
import { useProgress } from './state/progress.ts'
import { CityMap } from './screens/CityMap.tsx'
import { IncidentReplay } from './screens/IncidentReplay.tsx'
import { Intro } from './screens/Intro.tsx'
import { Journal } from './screens/Journal.tsx'
import { LessonPlayer } from './screens/LessonPlayer.tsx'
import { dueSkills, Standup } from './screens/Standup.tsx'

type Screen = { name: 'intro' } | Route

const worldOfAct = (id: string) => tracks.find((t) => t.acts.includes(id))?.world

/** A link to something unknown or still locked opens the map instead. */
function allowed(r: Route, completed: Record<string, unknown>): Route {
  const map: Route = { name: 'map', act: null }
  if (r.name === 'lesson') return lessonById(r.id) && isUnlocked(r.id, completed) ? r : map
  if (r.name === 'incident') return incidents.some((i) => i.id === r.id && incidentUnlocked(i, completed)) ? r : map
  if (r.name === 'map' && r.act) return acts.some((a) => a.id === r.act && actUnlocked(a, completed)) ? r : map
  return r
}

export default function App() {
  const api = useProgress()
  const { progress } = api
  const hash = useHash()
  setTestMode(progress.testMode) // before any lock is checked below
  const route = useMemo(() => allowed(parseRoute(hash), progress.completed), [hash, progress.completed, progress.testMode])
  const screen: Screen = progress.seenIntro ? route : { name: 'intro' }
  // The open trail survives a trip into another screen, so leaving it brings you back to the same trail.
  const lastAct = useRef<string | null>(null)
  if (route.name === 'map') lastAct.current = route.act
  else if (route.name === 'lesson') lastAct.current = acts.find((a) => a.lessons.some((l) => l.id === route.id))?.id ?? null

  // A link may point into the other world: open that world's map too.
  useEffect(() => {
    const r = parseRoute(window.location.hash)
    const world = r.name === 'lesson' && lessonById(r.id) ? worldOf(trackOf(r.id)) : r.name === 'map' && r.act ? worldOfAct(r.act) : undefined
    if (world) api.setWorld(world)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hash])

  useEffect(() => {
    getDb() // warm up the in-browser Postgres while the story plays
  }, [])
  useEffect(() => setMuted(progress.muted), [progress.muted])
  useEffect(() => setMusic(progress.music !== false), [progress.music])
  useEffect(() => {
    document.documentElement.lang = 'en'
  }, [])

  const toMap = (world: WorldId = progress.world ?? 'qa') => {
    const act = lastAct.current
    goTo({ name: 'map', act: act && worldOfAct(act) === world ? act : null })
  }
  const stars = Object.values(progress.completed).reduce((s, c) => s + c.stars, 0)
  // the rank shown is the one earned in the world that is open
  const worldActs = acts.filter((a) => tracks.some((t) => t.world === (progress.world ?? 'qa') && t.acts.includes(a.id)))
  const rank = [...worldActs].reverse().find((a) => a.lessons.length > 0 && a.lessons.every((l) => progress.completed[l.id]))?.rank ?? (progress.world === 'data' ? 'Data Trainee' : 'New Hire')
  const due = dueSkills(api).length

  return (
    <MotionConfig reducedMotion="user">
      <LangContext.Provider value={{ marathi: progress.marathi, name: progress.playerName }}>
        <div className="app">
          {screen.name !== 'intro' && (
            <header className="topbar">
              <button type="button" className="brand" onClick={() => toMap()}>
                QA <mark>Quest</mark>
              </button>
              <nav className="world-switch" aria-label="Choose a world">
                {worlds.map((w) => (
                  <button
                    type="button"
                    key={w.id}
                    className={`world-tab ${(progress.world ?? 'qa') === w.id ? 'on' : ''}`}
                    aria-pressed={(progress.world ?? 'qa') === w.id}
                    disabled={!w.available}
                    title={w.available ? w.title.en : `${w.title.en}: coming later`}
                    onClick={() => {
                      sfx.click()
                      api.setWorld(w.id)
                      toMap(w.id)
                    }}
                  >
                    <span aria-hidden>{w.icon}</span> {w.title.en}
                    {!w.available && <span className="soon-chip">soon</span>}
                  </button>
                ))}
              </nav>
              <div className="who">
                <span className="who-name">{progress.playerName}</span>
                <span className="rank">{rank}</span>
              </div>
              <div className="top-actions">
                <span className="star-count tabular" aria-label={`${stars} stars`}>★ {stars}</span>
                <button type="button" className={`btn small ${due ? 'due' : 'quiet'}`} onClick={() => goTo({ name: 'standup' })}>
                  Standup{due ? ` (${due} due)` : ''}
                </button>
                <button type="button" className="btn small quiet" onClick={() => goTo({ name: 'journal' })}>
                  Journal
                </button>
                <button type="button" className={`btn small ${progress.marathi ? 'toggle-on' : 'quiet'}`} onClick={api.toggleMarathi} aria-pressed={progress.marathi} title="Show Marathi under English">
                  मराठी
                </button>
                <button type="button" className={`btn small ${progress.testMode ? 'toggle-on' : 'quiet'}`} onClick={api.toggleTestMode} aria-pressed={progress.testMode} title="Open any lesson and any step, for testing. Progress is not saved while this is on.">
                  {progress.testMode ? '🔓 Test mode on' : '🔒 Test mode'}
                </button>
                <button type="button" className="btn small quiet" onClick={api.toggleMute} aria-pressed={!progress.muted} aria-label="Sound">
                  {progress.muted ? '🔇 Sound off' : '🔊 Sound on'}
                </button>
                {!progress.muted && (
                  <button type="button" className={`btn small ${progress.music !== false ? 'toggle-on' : 'quiet'}`} onClick={api.toggleMusic} aria-pressed={progress.music !== false} title="Soft background music">
                    {progress.music !== false ? '🎵 Music on' : '🎵 Music off'}
                  </button>
                )}
              </div>
            </header>
          )}

          <AnimatePresence mode="wait">
            <motion.main key={screen.name + ('id' in screen ? screen.id : '')} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
              {screen.name === 'intro' && (
                <Intro
                  initialName={progress.playerName}
                  marathi={progress.marathi}
                  onStart={(n) => {
                    api.setName(n)
                    toMap()
                  }}
                />
              )}
              {screen.name === 'map' && <CityMap api={api} openAct={screen.act} onOpenAct={(act) => goTo({ name: 'map', act })} onOpenLesson={(id) => goTo({ name: 'lesson', id })} onOpenIncident={(id) => goTo({ name: 'incident', id })} />}
              {screen.name === 'lesson' && <LessonPlayer key={screen.id} lesson={lessonById(screen.id)!} api={api} onExit={() => toMap()} />}
              {screen.name === 'journal' && <Journal api={api} onExit={() => toMap()} />}
              {screen.name === 'standup' && <Standup api={api} onExit={() => toMap()} />}
              {screen.name === 'incident' && <IncidentReplay incident={incidents.find((i) => i.id === screen.id)!} onCaught={() => api.catchIncident(screen.id)} onExit={() => toMap()} />}
            </motion.main>
          </AnimatePresence>
        </div>
      </LangContext.Provider>
    </MotionConfig>
  )
}
