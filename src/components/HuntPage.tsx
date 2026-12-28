import { motion } from 'framer-motion'
import { useRef, useState } from 'react'
import type { HuntStep, T } from '../content/types.ts'
import { Bi, L } from '../lib/i18n.tsx'
import { sfx } from '../lib/sound.ts'

/** Bug hunt: a pretend app page. Tap every part that breaks the spec. */
export function HuntPage({ step, solved, onSuccess, onFail }: { step: HuntStep; solved: boolean; onSuccess: () => void; onFail: (t: T) => void }) {
  const [found, setFound] = useState<number[]>([])
  const [wrong, setWrong] = useState<{ i: number; n: number } | null>(null)
  const alarms = useRef(0)
  const total = step.page.filter((p) => p.bug).length

  const tap = (i: number) => {
    if (solved || found.includes(i)) return
    if (!step.page[i].bug) {
      alarms.current += 1
      setWrong((w) => ({ i, n: (w?.n ?? 0) + 1 }))
      onFail(
        alarms.current < 3
          ? { en: 'False alarm: the spec allows this. Check the rules again.', mr: 'खोटा इशारा: spec नुसार हे बरोबर आहे. नियम पुन्हा पाहा.' }
          : { en: 'Another false alarm. Take one rule at a time, and find the line on the page that it talks about.', mr: 'पुन्हा खोटा इशारा. एकेक नियम घ्या, आणि तो page वरच्या कोणत्या ओळीबद्दल आहे ते शोधा.' },
      )
      return
    }
    const now = [...found, i]
    setFound(now)
    if (now.length === total) onSuccess()
    else sfx.chime()
  }

  return (
    <div className="hunt">
      <section className="hunt-spec" aria-label="Spec">
        <h3>
          <L en="The spec" mr="नियम" />
        </h3>
        <ul>
          {step.spec.map((s, i) => (
            <li key={i}>
              <Bi t={s} />
            </li>
          ))}
        </ul>
        <div className="hunt-count tabular" role="status">
          🐞 <L en={`${found.length} of ${total} bugs found`} mr={`${total} पैकी ${found.length} सापडले`} />
        </div>
      </section>
      <div className="hunt-page">
        <div className="hunt-bar" aria-hidden>
          <span />
          <span />
          <span />
        </div>
        {step.page.map((p, i) => {
          const hit = found.includes(i)
          const bad = wrong?.i === i
          return (
            <motion.div key={`${i}-${bad ? wrong.n : 0}`} initial={false} animate={bad ? { x: [0, -6, 6, -3, 3, 0] } : { x: 0 }} transition={{ duration: 0.35 }}>
              <button type="button" className={`hunt-part hunt-${p.kind} ${hit ? 'hit' : ''}`} onClick={() => tap(i)} aria-pressed={hit}>
                {p.label && <span className="hunt-label">{p.label}</span>}
                <span className="hunt-text">{p.text}</span>
                {hit && <span aria-hidden>🐞</span>}
              </button>
              {hit && p.bug && <Bi t={p.bug} className="hunt-why" />}
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
