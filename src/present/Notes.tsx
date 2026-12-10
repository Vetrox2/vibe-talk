import { useEffect, useRef, useState } from 'react'
import { DECK } from '../slides/deck'
import { CHANNEL } from './Presenter'

/** Speaker notes in a second window. Follows the presenter window and can drive it. */
export function Notes() {
  const [pos, setPos] = useState<{ idx: number; step: number } | null>(null)
  const [counts, setCounts] = useState<{ online: number; answered: number | null }>({ online: 0, answered: null })
  const [start, setStart] = useState<number | null>(null)
  const [now, setNow] = useState(Date.now())
  const ch = useRef<BroadcastChannel | null>(null)

  useEffect(() => {
    const c = new BroadcastChannel(CHANNEL)
    ch.current = c
    c.onmessage = (e) => {
      if (!e.data?.pos) return
      setPos(e.data.pos)
      setCounts({ online: e.data.online ?? 0, answered: e.data.answered ?? null })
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

  if (!pos) return <div className="notes"><p>Waiting for the presenter window… (open it with N from the slides)</p></div>
  const slide = DECK[pos.idx]
  const next = DECK[pos.idx + 1]
  const elapsed = start ? Math.floor((now - start) / 1000) : 0
  const mm = String(Math.floor(elapsed / 60)).padStart(2, '0')
  const ss = String(elapsed % 60).padStart(2, '0')

  return (
    <div className="notes">
      <div className="notes-text">{slide.notes}</div>
      <div className="notes-side">
        <div className="clock" onClick={() => setStart(start ? null : Date.now())} style={{ cursor: 'pointer' }} title="Click to start / reset">
          {start ? `${mm}:${ss}` : 'start ⏱'}
        </div>
        <div style={{ fontSize: 26, color: 'var(--text)' }}>
          👥 <b>{counts.online}</b> online
          {counts.answered !== null && (
            <div style={{ color: counts.online > 0 && counts.answered >= counts.online ? 'var(--green)' : 'var(--amber)' }}>
              ✋ <b>{counts.answered}</b> / {Math.max(counts.online, counts.answered)} answered
            </div>
          )}
        </div>
        <div className="cur">
          {pos.idx + 1} / {DECK.length} · {slide.id}
        </div>
        <div>
          step {pos.step + 1} / {slide.steps} · {slide.section}
        </div>
        <div>Next: {next ? `${next.id} (${next.section})` : '—'}</div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn ghost" onClick={() => ch.current?.postMessage({ cmd: 'prev' })}>← back</button>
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
  )
}
