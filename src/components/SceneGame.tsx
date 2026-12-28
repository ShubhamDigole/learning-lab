import { motion, PresenceContext } from 'framer-motion'
import { useMemo, useRef, useState } from 'react'
import type { Scene, SceneItem, T } from '../content/types.ts'
import { Bi, L, useLang } from '../lib/i18n.tsx'
import { sfx } from '../lib/sound.ts'

// "Play it yourself" for every real-life scene. The games are built from the scene data the lessons
// already have, so a lesson never needs extra content. A wrong move bounces back; nothing is graded.

type Of<K extends Scene['type']> = Extract<Scene, { type: K }>
type Done = (misses: number) => void

const same = (a: SceneItem, b: SceneItem) => a.icon === b.icon && a.label === b.label

function shuffled(n: number): number[] {
  const a = Array.from({ length: n }, (_, i) => i)
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  // never hand over the finished order
  return n > 1 && a.every((v, i) => v === i) ? [...a.slice(1), a[0]] : a
}

function Words({ item }: { item: SceneItem }) {
  const { marathi } = useLang()
  if (!item.label) return null
  return (
    <span className="scene-label">
      <span lang="en">{item.label}</span>
      {marathi && item.mr && <span lang="mr" className="scene-label-mr">{item.mr}</span>}
    </span>
  )
}

export function SceneGame({ scene, onDone }: { scene: Scene; onDone: Done }) {
  switch (scene.type) {
    case 'filter':
      return <FilterGame scene={scene} onDone={onDone} />
    case 'group':
      return <GroupGame scene={scene} onDone={onDone} />
    case 'match':
      return <MatchGame scene={scene} onDone={onDone} />
    case 'ruler':
      return <RulerGame scene={scene} onDone={onDone} />
    case 'exchange':
      return <ExchangeGame scene={scene} onDone={onDone} />
    case 'sort':
      return <SortGame scene={scene} onDone={onDone} />
    case 'steps':
      return scene.breakAt === undefined ? <OrderGame scene={scene} onDone={onDone} /> : <BreakGame scene={scene} onDone={onDone} />
    case 'tally':
      return <TallyGame scene={scene} onDone={onDone} />
  }
}

// ---------- drag (or tap) cards into boxes ----------

interface Card extends SceneItem {
  /** boxes this card may go in */
  boxes: number[]
  /** small icon on cards that would otherwise look the same */
  badge?: string
}

interface BoxGameProps {
  ask: T
  cards: Card[]
  boxes: SceneItem[]
  rule?: T
  onDone: Done
}

/** Draggable cards must not hold up a page or task change, or the next one stays blank. */
export function BoxGame(props: BoxGameProps) {
  return (
    <PresenceContext.Provider value={null}>
      <Boxes {...props} />
    </PresenceContext.Provider>
  )
}

function Boxes({ ask, cards: given, boxes, rule, onDone }: BoxGameProps) {
  const [cards, setCards] = useState(given)
  const order = useMemo(() => shuffled(given.length), [given.length])
  const [placed, setPlaced] = useState<Record<number, number>>({})
  const [picked, setPicked] = useState<number | null>(null)
  const [over, setOver] = useState<number | null>(null)
  const [wrong, setWrong] = useState<{ card: number; n: number } | null>(null)
  const [tries, setTries] = useState<Record<number, number>>({})
  const misses = useRef(0)
  const dragged = useRef(false)

  const boxAt = (e: MouseEvent | TouchEvent | PointerEvent): number | null => {
    const p = 'changedTouches' in e ? e.changedTouches[0] : e
    if (!p) return null
    for (const el of document.elementsFromPoint(p.clientX, p.clientY)) {
      const box = el.closest<HTMLElement>('[data-box]')
      if (box) return Number(box.dataset.box)
    }
    return null
  }

  const drop = (card: number, box: number) => {
    if (placed[card] !== undefined) return
    let next = cards
    if (!cards[card].boxes.includes(box)) {
      // Two cards that look the same are interchangeable: swap their answers.
      const twin = cards.findIndex((c, i) => i !== card && placed[i] === undefined && same(c, cards[card]) && c.badge === cards[card].badge && c.boxes.includes(box))
      if (twin < 0) {
        sfx.wrong()
        misses.current += 1
        setTries((t) => ({ ...t, [card]: (t[card] ?? 0) + 1 }))
        setWrong((w) => ({ card, n: (w?.n ?? 0) + 1 }))
        return
      }
      next = cards.map((c, i) => (i === card ? { ...c, boxes: cards[twin].boxes } : i === twin ? { ...c, boxes: cards[card].boxes } : c))
      setCards(next)
    }
    const now = { ...placed, [card]: box }
    setPlaced(now)
    setPicked(null)
    if (Object.keys(now).length === cards.length) onDone(misses.current)
    else sfx.chime()
  }

  const hintBox = picked !== null && (tries[picked] ?? 0) >= 2 ? cards[picked].boxes : wrong && (tries[wrong.card] ?? 0) >= 2 && placed[wrong.card] === undefined ? cards[wrong.card].boxes : []
  const left = order.filter((i) => placed[i] === undefined)

  return (
    <div className="game">
      <Bi t={ask} className="game-ask" />
      {rule && <Bi t={rule} className="rule-card" />}
      <div className="game-tray">
        {left.map((i) => {
          const c = cards[i]
          const bad = wrong?.card === i
          return (
            <motion.button
              type="button"
              key={`${i}-${bad ? wrong.n : 0}`}
              className={`game-card ${c.label ? '' : 'icon-only'} ${picked === i ? 'picked' : ''}`}
              aria-pressed={picked === i}
              aria-label={[c.label || c.icon, c.badge].filter(Boolean).join(' ')}
              drag
              dragSnapToOrigin
              dragMomentum={false}
              whileDrag={{ scale: 1.08, zIndex: 20 }}
              initial={false}
              animate={bad ? { x: [0, -7, 7, -4, 4, 0] } : { x: 0 }}
              transition={{ duration: 0.35 }}
              onPointerDown={() => (dragged.current = false)}
              onDragStart={() => (dragged.current = true)}
              onDrag={(e) => setOver(boxAt(e))}
              onDragEnd={(e) => {
                const box = boxAt(e)
                setOver(null)
                if (box !== null) drop(i, box)
              }}
              onClick={() => {
                if (dragged.current) return
                sfx.click()
                setPicked((p) => (p === i ? null : i))
              }}
            >
              <span className="chip-icon" aria-hidden>{c.icon}</span>
              <Words item={c} />
              {c.badge && <span className="game-badge" aria-hidden>{c.badge}</span>}
            </motion.button>
          )
        })}
      </div>
      <div className={`game-boxes ${boxes.length > 3 ? 'many' : ''}`}>
        {boxes.map((b, bi) => (
          <button
            type="button"
            key={bi}
            data-box={bi}
            className={`game-box ${over === bi ? 'over' : ''} ${hintBox.includes(bi) ? 'hint' : ''} ${picked !== null ? 'ready' : ''}`}
            onClick={() => picked !== null && drop(picked, bi)}
          >
            <span className="game-box-head">
              <span aria-hidden>{b.icon}</span> <Words item={b} />
            </span>
            <span className="game-box-items">
              {order
                .filter((i) => placed[i] === bi)
                .map((i) => (
                  <motion.span key={i} className="game-placed" initial={{ scale: 0.4 }} animate={{ scale: 1 }}>
                    <span aria-hidden>{cards[i].icon}</span>
                    <Words item={cards[i]} />
                  </motion.span>
                ))}
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}

function FilterGame({ scene, onDone }: { scene: Of<'filter'>; onDone: Done }) {
  return (
    <BoxGame
      ask={{ en: 'Use the rule. Drag each card to a box, or tap the card and then the box.', mr: 'नियम वापरा. प्रत्येक कार्ड योग्य डब्यात ओढा, किंवा आधी कार्ड आणि मग डबा टॅप करा.' }}
      rule={scene.rule}
      cards={scene.items.map((it) => ({ ...it, boxes: [it.pass ? 0 : 1] }))}
      boxes={[
        { icon: '✅', label: 'Keep', mr: 'ठेवा' },
        { icon: '🚫', label: 'Leave out', mr: 'बाजूला काढा' },
      ]}
      onDone={onDone}
    />
  )
}

function GroupGame({ scene, onDone }: { scene: Of<'group'>; onDone: Done }) {
  // Cards that look the same but belong to different piles carry their pile's icon.
  const clash = scene.items.some((a) => scene.items.some((b) => a.icon === b.icon && a.group !== b.group))
  return (
    <BoxGame
      ask={{ en: 'Make the piles yourself. Drag each one to its pile, or tap it and then the pile.', mr: 'ढीग तुम्हीच करा. प्रत्येक वस्तू तिच्या ढिगात ओढा, किंवा आधी वस्तू आणि मग ढीग टॅप करा.' }}
      cards={scene.items.map((it) => ({ icon: it.icon, label: '', boxes: [it.group], badge: clash ? scene.groups[it.group].icon : undefined }))}
      boxes={scene.groups}
      onDone={onDone}
    />
  )
}

function MatchGame({ scene, onDone }: { scene: Of<'match'>; onDone: Done }) {
  const none = scene.left.length
  const partners = scene.right.map((_, r) => scene.links.filter(([, x]) => x === r).map(([l]) => l))
  const boxes = partners.some((p) => p.length === 0) ? [...scene.left, { icon: '🤷', label: 'No partner', mr: 'जोडीदार नाही' }] : scene.left
  return (
    <BoxGame
      ask={{ en: 'Find the partners. Drag each card onto its match, or tap the card and then the match.', mr: 'जोड्या लावा. प्रत्येक कार्ड त्याच्या जोडीदारावर ओढा, किंवा आधी कार्ड आणि मग जोडीदार टॅप करा.' }}
      cards={scene.right.map((it, r) => ({ ...it, boxes: partners[r].length ? partners[r] : [none] }))}
      boxes={boxes}
      onDone={onDone}
    />
  )
}

function RulerGame({ scene, onDone }: { scene: Of<'ruler'>; onDone: Done }) {
  return (
    <BoxGame
      ask={{ en: 'Who is inside the limit? Drag each number, or tap it and then the box.', mr: 'मर्यादेच्या आत कोण? प्रत्येक आकडा ओढा, किंवा आधी आकडा आणि मग डबा टॅप करा.' }}
      rule={{ en: `Allowed: ${scene.lo} to ${scene.hi} ${scene.unit}`, mr: `चालेल: ${scene.lo} ते ${scene.hi} ${scene.unit}` }}
      cards={scene.marks.map((m) => ({ icon: '📏', label: `${m.value} ${scene.unit}`, boxes: [m.value >= scene.lo && m.value <= scene.hi ? 0 : 1] }))}
      boxes={[
        { icon: '✅', label: 'Inside the limit', mr: 'मर्यादेच्या आत' },
        { icon: '🚫', label: 'Outside the limit', mr: 'मर्यादेच्या बाहेर' },
      ]}
      onDone={onDone}
    />
  )
}

function ExchangeGame({ scene, onDone }: { scene: Of<'exchange'>; onDone: Done }) {
  return (
    <BoxGame
      ask={{ en: 'Who sends what? Drag each card to its sender, or tap the card and then the sender.', mr: 'कोण काय पाठवतं? प्रत्येक कार्ड पाठवणाऱ्याकडे ओढा, किंवा आधी कार्ड आणि मग पाठवणारा टॅप करा.' }}
      cards={[
        { ...scene.request, boxes: [0] },
        { ...scene.response, boxes: [1] },
      ]}
      boxes={[scene.client, scene.server]}
      onDone={onDone}
    />
  )
}

// ---------- tap in the right order ----------

function PickGame({ ask, items, next, picked, onPick, hint, badges }: { ask: T; items: (SceneItem & { extra?: string })[]; next: (i: number) => boolean; picked: number[]; onPick: (i: number, ok: boolean) => void; hint: boolean; badges: boolean }) {
  const order = useMemo(() => shuffled(items.length), [items.length])
  const [wrong, setWrong] = useState<{ i: number; n: number } | null>(null)
  return (
    <div className="game">
      <Bi t={ask} className="game-ask" />
      <div className="game-tray">
        {(badges ? order : items.map((_, i) => i)).map((i) => {
          const place = picked.indexOf(i)
          const bad = wrong?.i === i
          return (
            <motion.button
              type="button"
              key={`${i}-${bad ? wrong.n : 0}`}
              disabled={place >= 0}
              className={`game-card pick ${place >= 0 ? 'done' : ''} ${hint && place < 0 && next(i) ? 'hint' : ''}`}
              initial={false}
              animate={bad ? { x: [0, -7, 7, -4, 4, 0] } : { x: 0 }}
              transition={{ duration: 0.35 }}
              onClick={() => {
                const ok = next(i)
                if (!ok) setWrong((w) => ({ i, n: (w?.n ?? 0) + 1 }))
                onPick(i, ok)
              }}
            >
              <span className="chip-icon" aria-hidden>{items[i].icon}</span>
              <Words item={items[i]} />
              {items[i].extra && <span className="tabular game-extra">{items[i].extra}</span>}
              {badges && place >= 0 && <span className="game-badge tabular">{place + 1}</span>}
            </motion.button>
          )
        })}
      </div>
    </div>
  )
}

/** Shared state for "tap them in order": counts misses and gives a hint after two in a row. */
function usePicks(total: number, onDone: Done) {
  const [picked, setPicked] = useState<number[]>([])
  const [streak, setStreak] = useState(0)
  const misses = useRef(0)
  const onPick = (i: number, ok: boolean) => {
    if (!ok) {
      sfx.wrong()
      misses.current += 1
      setStreak((s) => s + 1)
      return
    }
    const now = [...picked, i]
    setPicked(now)
    setStreak(0)
    if (now.length === total) onDone(misses.current)
    else sfx.chime()
  }
  return { picked, onPick, hint: streak >= 2 }
}

function SortGame({ scene, onDone }: { scene: Of<'sort'>; onDone: Done }) {
  const p = usePicks(scene.items.length, onDone)
  const best = Math.max(...scene.items.filter((_, i) => !p.picked.includes(i)).map((i) => i.value))
  return <PickGame {...p} badges ask={{ en: 'Put them in order. Tap the biggest number first, then the next biggest.', mr: 'क्रम लावा. आधी सर्वात मोठा आकडा टॅप करा, मग त्यानंतरचा.' }} items={scene.items.map((it) => ({ ...it, extra: `${it.value} ${scene.unit}` }))} next={(i) => scene.items[i].value === best} />
}

function OrderGame({ scene, onDone }: { scene: Of<'steps'>; onDone: Done }) {
  const p = usePicks(scene.steps.length, onDone)
  return <PickGame {...p} badges ask={{ en: 'The story is mixed up. Tap the cards in the right order.', mr: 'गोष्टीचा क्रम बिघडलाय. कार्ड्स योग्य क्रमाने टॅप करा.' }} items={scene.steps} next={(i) => i === p.picked.length} />
}

function BreakGame({ scene, onDone }: { scene: Of<'steps'>; onDone: Done }) {
  const p = usePicks(1, onDone)
  return <PickGame {...p} badges={false} ask={{ en: 'Be the tester. Where does it go wrong? Tap that step.', mr: 'टेस्टर व्हा. कुठे बिघडतं? ती पायरी टॅप करा.' }} items={scene.steps} next={(i) => i === scene.breakAt} />
}

// ---------- guess the total ----------

function TallyGame({ scene, onDone }: { scene: Of<'tally'>; onDone: Done }) {
  const round = (n: number) => Math.round(n * 100) / 100
  const fmt = (n: number) => `${n < 0 ? '−' : ''}${scene.unit}${Math.abs(n).toLocaleString('en-IN')}`
  const options = useMemo(() => {
    const total = round(scene.items.reduce((s, i) => s + i.value, 0))
    const last = scene.items[scene.items.length - 1].value
    const wrong = [round(total - last), round(scene.items.reduce((s, i) => s + Math.abs(i.value), 0)), round(total + last), round(total + Math.abs(scene.items[0].value))]
    const all = [total, ...[...new Set(wrong)].filter((w) => w !== total).slice(0, 2)]
    return shuffled(all.length).map((i) => ({ value: all[i], ok: i === 0 }))
  }, [scene])
  const [tried, setTried] = useState<number[]>([])
  const [won, setWon] = useState(false)
  return (
    <div className="game">
      <Bi t={{ en: 'Add it up in your head. What is the final balance?', mr: 'मनातल्या मनात बेरीज करा. शेवटची शिल्लक किती?' }} className="game-ask" />
      <div className="game-tray">
        {scene.items.map((it, i) => (
          <span key={i} className="game-card still">
            <span className="chip-icon" aria-hidden>{it.icon}</span>
            <Words item={it} />
            <span className={`tabular game-extra ${it.value < 0 ? 'neg' : 'pos'}`}>
              {it.value > 0 ? '+' : ''}
              {fmt(it.value)}
            </span>
          </span>
        ))}
      </div>
      <div className="game-guesses">
        {options.map((o) => (
          <button
            type="button"
            key={o.value}
            className={`btn tabular ${won && o.ok ? 'primary' : ''}`}
            disabled={won || tried.includes(o.value)}
            onClick={() => {
              if (o.ok) {
                setWon(true)
                onDone(tried.length)
              } else {
                sfx.wrong()
                setTried((t) => [...t, o.value])
              }
            }}
          >
            {fmt(o.value)}
          </button>
        ))}
      </div>
      {tried.length > 0 && !won && (
        <p className="game-tip">
          <L en="Not that one. Go card by card: plus adds, minus takes away." mr="हे नाही. एकेक कार्ड घ्या: अधिक म्हणजे मिळवा, उणे म्हणजे वजा करा." />
        </p>
      )}
    </div>
  )
}
