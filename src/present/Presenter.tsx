import { AnimatePresence, motion } from 'motion/react'
import { createElement, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { usePresence, useTable } from '../lib/live'
import { savedPin, savePin, sb } from '../lib/sb'
import { DECK, panelFor } from '../slides/deck'
import { LiveCtx, StepCtx } from '../slides/ui'

type Pos = { idx: number; step: number }
export const CHANNEL = 'vibe-talk-presenter'

function loadPos(): Pos {
  try {
    const p = JSON.parse(localStorage.getItem('vt-pos') ?? '')
    if (typeof p.idx === 'number' && p.idx < DECK.length) return { idx: p.idx, step: Math.min(p.step ?? 0, DECK[p.idx].steps - 1) }
  } catch {
    /* fresh start */
  }
  return { idx: 0, step: 0 }
}

export function Presenter() {
  const [pos, setPos] = useState<Pos>(loadPos)
  const [dir, setDir] = useState(1)
  const [scale, setScale] = useState(1)
  const [pin, setPin] = useState<string | null>(null)
  const [askPin, setAskPin] = useState(true)
  const [blank, setBlank] = useState(false)
  const [syncError, setSyncError] = useState(false)
  const [idleCursor, setIdleCursor] = useState(false)
  const connected = pin !== null

  const votes = useTable('votes', connected)
  const answers = useTable('quiz_answers', connected)
  const players = useTable('players', connected)
  const onlineCount = usePresence('presenter', 'presenter', {}, connected)
  const live = useMemo(
    () => ({ votes: votes.rows, answers: answers.rows, players: players.rows, online: votes.online && !syncError, connected }),
    [votes.rows, answers.rows, players.rows, votes.online, syncError, connected],
  )

  const curPanel = panelFor(DECK[pos.idx], pos.step)
  let answeredIds: string[] | null = null
  if (curPanel.kind === 'poll') answeredIds = [...new Set(votes.rows.filter((v) => v.poll_id === curPanel.id).map((v) => v.device_id))]
  if (curPanel.kind === 'rate') answeredIds = [...new Set(votes.rows.filter((v) => v.poll_id.startsWith(`rate-${curPanel.app}-`)).map((v) => v.device_id))]
  if (curPanel.kind === 'quiz' || curPanel.kind === 'quizReveal') answeredIds = [...new Set(answers.rows.filter((a) => a.question_id === curPanel.qid).map((a) => a.device_id))]
  const answered = answeredIds ? answeredIds.length : null
  const avatarOf = new Map(players.rows.map((p) => [p.device_id, p.avatar ?? 'a1']))
  const heads = (answeredIds ?? []).map((id) => avatarOf.get(id) ?? 'a1').join(',')
  const voteKind = answeredIds ? curPanel.kind : null

  // Restore a saved PIN silently.
  useEffect(() => {
    const p = savedPin()
    if (!p) return
    sb.rpc('check_pin', { p_pin: p }).then(({ data }) => {
      if (data === true) {
        setPin(p)
        setAskPin(false)
      }
    })
  }, [])

  // Fit the 1920x1080 stage into the window.
  useEffect(() => {
    const fit = () => setScale(Math.min(window.innerWidth / 1920, window.innerHeight / 1080))
    fit()
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [])

  const go = useCallback((delta: 1 | -1) => {
    setDir(delta)
    setPos(({ idx, step }) => {
      if (delta === 1) {
        if (step < DECK[idx].steps - 1) return { idx, step: step + 1 }
        if (idx < DECK.length - 1) return { idx: idx + 1, step: 0 }
        return { idx, step }
      }
      if (step > 0) return { idx, step: step - 1 }
      if (idx > 0) return { idx: idx - 1, step: DECK[idx - 1].steps - 1 }
      return { idx, step }
    })
  }, [])

  const jump = useCallback((idx: number) => {
    setDir(1)
    setPos({ idx: Math.max(0, Math.min(DECK.length - 1, idx)), step: 0 })
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem('vt-pos', JSON.stringify(pos))
    } catch {
      /* ignore */
    }
  }, [pos])

  // Push what the phones should show. Only when it actually changes.
  const lastPushed = useRef('')
  useEffect(() => {
    if (!pin) return
    const slide = DECK[pos.idx]
    const panel = panelFor(slide, pos.step)
    const key = JSON.stringify(panel)
    if (key === lastPushed.current) return
    let cancelled = false
    const push = async (attempt: number) => {
      const { error } = await sb.rpc('set_state', { p_pin: pin, p_slide: pos.idx, p_panel: panel })
      if (cancelled) return
      if (error) {
        setSyncError(true)
        if (attempt < 4) window.setTimeout(() => push(attempt + 1), 800 * (attempt + 1))
      } else {
        setSyncError(false)
        lastPushed.current = key
      }
    }
    push(0)
    return () => {
      cancelled = true
    }
  }, [pos, pin])

  // Notes window sync.
  const channel = useRef<BroadcastChannel | null>(null)
  useEffect(() => {
    if (typeof BroadcastChannel === 'undefined') return
    const ch = new BroadcastChannel(CHANNEL)
    channel.current = ch
    ch.onmessage = (e) => {
      if (e.data?.cmd === 'next') go(1)
      if (e.data?.cmd === 'prev') go(-1)
      if (e.data?.cmd === 'hello') ch.postMessage({ pos, online: onlineCount, answered, heads, voteKind })
      if (e.data?.cmd === 'jump') jump(e.data.idx)
    }
    return () => ch.close()
  }, [go, jump, pos, onlineCount, answered, heads, voteKind])
  useEffect(() => {
    channel.current?.postMessage({ pos, online: onlineCount, answered, heads, voteKind })
  }, [pos, onlineCount, answered, heads, voteKind])

  // Keyboard and clicker.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (askPin) return
      const k = e.key
      if (['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter'].includes(k)) {
        e.preventDefault()
        go(1)
      } else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(k)) {
        e.preventDefault()
        go(-1)
      } else if (k === 'f') {
        if (document.fullscreenElement) document.exitFullscreen()
        else document.documentElement.requestFullscreen().catch(() => undefined)
      } else if (k === 'b' || k === '.') setBlank((b) => !b)
      else if (k === 'n') window.open(`${location.pathname}#/notes`, 'vt-notes', 'width=1200,height=800')
      else if (k === 'Home') jump(0)
      else if (k === 'End') jump(DECK.length - 1)
      else if (k === 'k') {
        const v = document.querySelector('video')
        if (v) v.paused ? v.play() : v.pause()
      } else if (k === 'R' && e.shiftKey && pin) {
        if (window.confirm('Delete all votes, answers and players, and go back to slide 1?')) {
          sb.rpc('reset_session', { p_pin: pin }).then(() => {
            lastPushed.current = ''
            jump(0)
          })
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [askPin, go, jump, pin])

  // Hide the mouse cursor after 2 s of no movement.
  useEffect(() => {
    let t = 0
    const move = () => {
      setIdleCursor(false)
      window.clearTimeout(t)
      t = window.setTimeout(() => setIdleCursor(true), 2000)
    }
    window.addEventListener('mousemove', move)
    return () => window.removeEventListener('mousemove', move)
  }, [])

  const slide = DECK[pos.idx]
  const progress = ((pos.idx + (pos.step + 1) / slide.steps) / DECK.length) * 100

  return (
    <LiveCtx.Provider value={live}>
      <div className={`stage-wrap${idleCursor ? ' hide-cursor' : ''}`} onClick={(e) => !askPin && e.target instanceof HTMLElement && e.target.tagName !== 'VIDEO' && go(1)}>
        <div className="stage" style={{ position: "absolute", left: "50%", top: "50%", transformOrigin: "center center", transform: `translate(-50%, -50%) scale(${scale})` }}>
          <AnimatePresence mode="wait" custom={dir}>
            <motion.div
              key={slide.id}
              style={{ position: 'absolute', inset: 0 }}
              initial={{ opacity: 0, x: 60 * dir }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -60 * dir }}
              transition={{ duration: 0.35, ease: [0.2, 0.7, 0.2, 1] }}
            >
              <StepCtx.Provider value={pos.step}>{createElement(slide.render)}</StepCtx.Provider>
            </motion.div>
          </AnimatePresence>
          <div className="section-tag">{slide.section}</div>
          <div className="progress" style={{ width: `${progress}%` }} />
          {connected && (
            <div className={`hud${live.online ? '' : ' off'}`}>
              <span className="hud-dot" />
              <b>{onlineCount}</b> online
              {answered !== null && (
                <span className={`hud-ans${onlineCount > 0 && answered >= onlineCount ? ' done' : ''}`}>
                  <b>{answered}</b> / {Math.max(onlineCount, answered)} answered
                </span>
              )}
              {!live.online && <span style={{ color: 'var(--red)' }}>reconnecting…</span>}
            </div>
          )}
          {blank && <div style={{ position: 'absolute', inset: 0, background: '#000' }} />}
        </div>
      </div>
      {askPin && <PinDialog onDone={(p) => { setPin(p); setAskPin(false) }} onOffline={() => setAskPin(false)} />}
    </LiveCtx.Provider>
  )
}

function PinDialog({ onDone, onOffline }: { onDone: (pin: string) => void; onOffline: () => void }) {
  const [value, setValue] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const submit = async () => {
    setBusy(true)
    setError('')
    const p = value.trim().toUpperCase()
    const { data, error } = await sb.rpc('check_pin', { p_pin: p })
    setBusy(false)
    if (error) return setError('Could not reach the server. Check the internet connection.')
    if (data !== true) return setError('Wrong PIN.')
    savePin(p)
    onDone(p)
  }
  return (
    <div className="overlay">
      <form className="panel-box" onSubmit={(e) => { e.preventDefault(); submit() }}>
        <h2>Presenter</h2>
        <p>Enter the presenter PIN to control what the audience sees on their phones.</p>
        <input className="input mono" autoFocus value={value} onChange={(e) => setValue(e.target.value)} placeholder="PIN" />
        {error && <p style={{ color: 'var(--red)' }}>{error}</p>}
        <button className="btn" disabled={busy || !value.trim()}>{busy ? 'Checking…' : 'Start presenting'}</button>
        <button type="button" className="btn ghost" onClick={onOffline}>Continue without phones (offline)</button>
        <div className="hint">Keys: → / space next · ← back · F fullscreen · N notes window · B black screen · K play/pause video · Shift+R reset votes</div>
      </form>
    </div>
  )
}
