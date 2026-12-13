import { createElement, useEffect, useRef, useState } from 'react'
import { DECK } from '../slides/deck'
import { StepCtx } from '../slides/ui'
import { CHANNEL } from './Presenter'

const MARK = '[▶]'

/** A slide at a given build step, scaled down. */
function Preview({ idx, step, width }: { idx: number; step: number; width: number }) {
  const slide = DECK[idx]
  if (!slide) return <div style={{ width, height: (width * 9) / 16, flex: 'none', display: 'grid', placeItems: 'center', border: '1px solid var(--line)', borderRadius: 10, color: 'var(--dim)' }}>end</div>
  const scale = width / 1920
  return (
    <div style={{ width, height: 1080 * scale, flex: 'none', overflow: 'hidden', borderRadius: 10, border: '1px solid var(--line)', position: 'relative' }}>
      <div className="stage" style={{ transform: `scale(${scale})`, transformOrigin: 'top left', position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }}>
        <StepCtx.Provider value={step}>{createElement(slide.render)}</StepCtx.Provider>
      </div>
    </div>
  )
}

const LABEL: Record<string, string> = { poll: 'Voting now', rate: 'Rating now', quiz: 'Quiz question', quizReveal: 'Quiz answers' }
const avatarSrc = (a: string) => `${import.meta.env.BASE_URL}avatars/${/^a\d+$/.test(a) ? a : 'a1'}.png`

/** Big, hard-to-miss banner while the audience is answering on their phones. */
function VoteBanner({ kind, answered, online, heads }: { kind: string | null; answered: number; online: number; heads: string[] }) {
  const total = Math.max(online, answered)
  const done = total > 0 && answered >= total
  const waiting = Math.max(0, total - answered)
  return (
    <div className={`vote-banner${done ? ' done' : ''}`}>
      <div className="vb-top">
        <span className="vb-label">{LABEL[kind ?? ''] ?? 'Answering'}</span>
        <span className="vb-count">
          <b>{answered}</b> / {total}
        </span>
        <span className="vb-state">{done ? 'Everyone answered' : `waiting for ${waiting}`}</span>
      </div>
      <div className="vb-bar"><div style={{ width: `${total ? (answered / total) * 100 : 0}%` }} /></div>
      <div className="vb-heads">
        {heads.map((h, i) => <img key={i} src={avatarSrc(h)} alt="" />)}
        {Array.from({ length: Math.min(waiting, 40) }, (_, i) => <span key={`w${i}`} className="vb-empty" />)}
      </div>
    </div>
  )
}

/** Speaker notes in a second window. Follows the presenter window and can drive it. */
export function Notes() {
  const [pos, setPos] = useState<{ idx: number; step: number } | null>(null)
  const [counts, setCounts] = useState<{ online: number; answered: number | null; heads: string[]; voteKind: string | null }>({ online: 0, answered: null, heads: [], voteKind: null })
  const side = useRef<HTMLDivElement | null>(null)
  const [sideW, setSideW] = useState(560)
  const [start, setStart] = useState<number | null>(null)
  const [now, setNow] = useState(Date.now())
  const ch = useRef<BroadcastChannel | null>(null)
  const current = useRef<HTMLSpanElement | null>(null)

  useEffect(() => {
    const c = new BroadcastChannel(CHANNEL)
    ch.current = c
    c.onmessage = (e) => {
      if (!e.data?.pos) return
      setPos(e.data.pos)
      setCounts({ online: e.data.online ?? 0, answered: e.data.answered ?? null, heads: e.data.heads ? String(e.data.heads).split(',').filter(Boolean) : [], voteKind: e.data.voteKind ?? null })
    }
    c.postMessage({ cmd: 'hello' })
    const t = window.setInterval(() => setNow(Date.now()), 1000)
    const onKey = (e: KeyboardEvent) => {
      if (['ArrowRight', ' ', 'PageDown'].includes(e.key)) c.postMessage({ cmd: 'next' })
      if (['ArrowLeft', 'PageUp'].includes(e.key)) c.postMessage({ cmd: 'prev' })
    }
    window.addEventListener('keydown', onKey)
    return () => {
      c.close()
      window.clearInterval(t)
      window.removeEventListener('keydown', onKey)
    }
  }, [])

  useEffect(() => {
    const el = side.current
    if (!el) return
    const ro = new ResizeObserver(() => setSideW(el.clientWidth))
    ro.observe(el)
    return () => ro.disconnect()
  }, [pos === null])

  useEffect(() => {
    current.current?.scrollIntoView({ block: 'center', behavior: 'smooth' })
  }, [pos])

  if (!pos) return <div className="notes"><p>Waiting for the presenter window… (open it with N from the slides)</p></div>
  const slide = DECK[pos.idx]
  const nextPos = pos.step < slide.steps - 1 ? { idx: pos.idx, step: pos.step + 1 } : { idx: pos.idx + 1, step: 0 }
  const nextIsNewSlide = nextPos.idx !== pos.idx
  const elapsed = start ? Math.floor((now - start) / 1000) : 0
  const mm = String(Math.floor(elapsed / 60)).padStart(2, '0')
  const ss = String(elapsed % 60).padStart(2, '0')

  const parts = slide.notes.split(MARK)
  const marked = parts.length === slide.steps && parts.length > 1

  return (
    <div className="notes">
      <div className="notes-text">
        {counts.answered !== null && <VoteBanner kind={counts.voteKind} answered={counts.answered} online={counts.online} heads={counts.heads} />}
        {marked
          ? parts.map((t, i) => (
              <span key={i} ref={i === pos.step ? current : undefined} style={{ opacity: i === pos.step ? 1 : i < pos.step ? 0.35 : 0.6, transition: 'opacity 0.3s' }}>
                {i > 0 && <span className="click-mark">▶ click</span>}
                {t}
              </span>
            ))
          : slide.notes}
        {DECK[pos.idx + 1] && (
          <div className="next-notes">
            <div className="next-label">Next slide · {DECK[pos.idx + 1].id}</div>
            {DECK[pos.idx + 1].notes.split(MARK)[0]}
            {DECK[pos.idx + 1].notes.includes(MARK) && <span className="click-mark dim">▶ click</span>}
          </div>
        )}
      </div>
      <div className="notes-side" ref={side}>
        <div className="notes-top">
          <div className="clock" onClick={() => setStart(start ? null : Date.now())} style={{ cursor: 'pointer' }} title="Click to start / reset">
            {start ? `${mm}:${ss}` : 'start ⏱'}
          </div>
          <div className="cur">
            {pos.idx + 1} / {DECK.length} · step {pos.step + 1} / {slide.steps}
          </div>
          <div style={{ fontSize: 20, color: 'var(--text)' }}>
            👥 <b>{counts.online}</b> online
          </div>
        </div>
        <Preview idx={pos.idx} step={pos.step} width={sideW - 4} />
        <div className="notes-next">
          <Preview idx={nextPos.idx} step={nextPos.step} width={Math.round(sideW * 0.5)} />
          <div className="notes-ctrl">
            <div style={{ color: nextIsNewSlide ? 'var(--amber)' : 'var(--teal)' }}>{nextIsNewSlide ? 'Next click: new slide' : 'Next click: same slide'}</div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn ghost" onClick={() => ch.current?.postMessage({ cmd: 'prev' })}>←</button>
              <button className="btn" onClick={() => ch.current?.postMessage({ cmd: 'next' })}>next →</button>
            </div>
              <select className="input" value={pos.idx} onChange={(e) => ch.current?.postMessage({ cmd: 'jump', idx: Number(e.target.value) })}>
            {DECK.map((s, i) => (
              <option key={s.id} value={i}>
                {i + 1}. {s.id}
              </option>
            ))}
          </select>
          </div>
        </div>
      </div>
    </div>
  )
}
