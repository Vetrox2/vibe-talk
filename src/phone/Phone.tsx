import { useEffect, useRef, useState } from 'react'
import { APP_URLS, REPO_URLS } from '../config'
import { usePresence, useSessionState, useTable } from '../lib/live'
import { RATE_CRITERIA, QUIZ_TIME_MS, answerPoints } from '../lib/scoring'
import { deviceId, savedAvatar, saveAvatar, savedNickname, saveNickname, sb } from '../lib/sb'
import type { AppId, Panel } from '../lib/types'
import { QUIZ } from '../quiz'

const mark = (key: string, value?: string) => {
  try {
    if (value !== undefined) localStorage.setItem(`vt-done-${key}`, value)
    return localStorage.getItem(`vt-done-${key}`)
  } catch {
    return value ?? null
  }
}

export function Phone() {
  const [nick, setNick] = useState<string | null>(savedNickname)
  const { state, online } = useSessionState()
  usePresence('phone', deviceId(), { nick: nick ?? '' }, !!nick)

  // Make sure this device is registered (for the join counter and the quiz ranking).
  useEffect(() => {
    if (!nick) return
    sb.from('players').upsert({ device_id: deviceId(), nickname: nick, avatar: savedAvatar() }).then(() => undefined)
  }, [nick])

  if (!nick) return <NickForm onDone={(n, av) => { saveAvatar(av); saveNickname(n); setNick(n) }} />

  return (
    <div className="phone">
      <div className="phone-head">
        <span className="me">
          <img src={avatarUrl(savedAvatar())} alt="" /> <b>{nick}</b>
        </span>
        <span style={{ color: online ? 'var(--green)' : 'var(--red)' }}>{online ? '● live' : '● offline'}</span>
      </div>
      <div className="phone-main">{state ? <PanelView panel={state.panel} key={JSON.stringify(state.panel)} /> : <Waiting title="Connecting…" />}</div>
    </div>
  )
}

const ADJ = ['Turbo', 'Senior', 'Async', 'Caffeinated', 'Rogue', 'Lazy', 'Quantum', 'Hotfix', 'Legacy', 'Prompt']
const NOUN = ['Gorilla', 'Orangutan', 'Chimp', 'Baboon', 'Lemur', 'Gibbon', 'Coder', 'Intern']
const AVATARS = Array.from({ length: 16 }, (_, i) => `a${i + 1}`)
const randomNick = () => `${ADJ[Math.floor(Math.random() * ADJ.length)]} ${NOUN[Math.floor(Math.random() * NOUN.length)]}`
export const avatarUrl = (id: string | null | undefined) => `${import.meta.env.BASE_URL}avatars/${id && /^a\d+$/.test(id) ? id : 'a1'}.svg`

function NickForm({ onDone }: { onDone: (n: string, avatar: string) => void }) {
  const [v, setV] = useState('')
  const [avatar, setAvatar] = useState(() => AVATARS[Math.floor(Math.random() * AVATARS.length)])
  const { rows: players } = useTable('players')
  const submit = () => onDone((v.trim() || randomNick()).slice(0, 24), avatar)
  return (
    <div className="phone landing">
      <form className="landing-inner" onSubmit={(e) => { e.preventDefault(); submit() }}>
        <div className="live-line">
          <i /> {players.length} {players.length === 1 ? 'person' : 'people'} here
        </div>
        <h1 className="landing-title">
          Same AI.
          <br />
          Different results.
        </h1>
        <div className="abc" aria-hidden="true">
          {[['A', 'var(--coral)', '38%'], ['B', 'var(--teal)', '78%'], ['C', 'var(--amber)', '100%']].map(([l, c, w]) => (
            <div className="abc-row" key={l}>
              <span>{l}</span>
              <div className="abc-track">
                <div className="abc-bar" style={{ background: c, ['--w' as string]: w }} />
              </div>
            </div>
          ))}
        </div>
        <p className="landing-sub">Three apps, built by the same AI. You'll test them, vote and play a quiz at the end.</p>

        <fieldset className="pick">
          <legend>Pick an avatar</legend>
          <div className="avatars">
            {AVATARS.map((a) => (
              <button type="button" key={a} className={`av${a === avatar ? ' sel' : ''}`} onClick={() => setAvatar(a)} aria-pressed={a === avatar} aria-label={`Avatar ${a.slice(1)}`}>
                <img src={avatarUrl(a)} alt="" />
              </button>
            ))}
          </div>
        </fieldset>

        <label className="name-field">
          <span>Your name in the quiz</span>
          <div className="nick-row">
            <input className="input" maxLength={24} value={v} onChange={(e) => setV(e.target.value)} placeholder="Turbo Gorilla" />
            <button type="button" className="dice" onClick={() => setV(randomNick())}>
              Random
            </button>
          </div>
        </label>
        <button className="btn join">Join</button>
      </form>
    </div>
  )
}

function PanelView({ panel }: { panel: Panel }) {
  switch (panel.kind) {
    case 'wait':
      return <Waiting title={panel.title ?? 'Look at the big screen'} />
    case 'poll':
      return <Poll id={panel.id} question={panel.question} options={panel.options} />
    case 'rate':
      return <Rate app={panel.app} />
    case 'app':
      return <AppFrame app={panel.app} />
    case 'quiz':
      return <Quiz qid={panel.qid} />
    case 'quizReveal':
      return <QuizReveal qid={panel.qid} />
    case 'end':
      return <End />
  }
}

function Waiting({ title }: { title: string }) {
  return (
    <div className="phone-wait">
      <div>
        <img className="pulse" src={avatarUrl(savedAvatar())} alt="" />
        <h1>{title}</h1>
        <p>This screen changes by itself when there's something to do.</p>
      </div>
    </div>
  )
}

function Poll({ id, question, options }: { id: string; question: string; options: { value: string; label: string }[] }) {
  const [chosen, setChosen] = useState<string | null>(() => mark(`poll-${id}`))
  const [err, setErr] = useState('')
  const vote = async (value: string) => {
    if (chosen) return
    setChosen(value)
    const { error } = await sb.from('votes').insert({ poll_id: id, device_id: deviceId(), value })
    if (error && error.code !== '23505') {
      setChosen(null)
      setErr('Could not send. Try again.')
      return
    }
    mark(`poll-${id}`, value)
  }
  return (
    <>
      <h2>{question}</h2>
      {options.map((o) => (
        <button key={o.value} className={`opt${chosen === o.value ? ' sel' : ''}`} disabled={!!chosen} onClick={() => vote(o.value)}>
          {o.label}
        </button>
      ))}
      {chosen && <div className="toast">Vote sent. Results are on the big screen.</div>}
      {err && <div className="toast" style={{ color: 'var(--red)' }}>{err}</div>}
    </>
  )
}

function Rate({ app }: { app: AppId }) {
  const [vals, setVals] = useState<Record<string, number>>({})
  const [done, setDone] = useState(() => !!mark(`rate-${app}`))
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const ready = RATE_CRITERIA.every((c) => vals[c.key])
  const send = async () => {
    setBusy(true)
    setErr('')
    const rows = RATE_CRITERIA.map((c) => ({ poll_id: `rate-${app}-${c.key}`, device_id: deviceId(), value: String(vals[c.key]) }))
    const results = await Promise.all(rows.map((r) => sb.from('votes').insert(r)))
    setBusy(false)
    if (results.some((r) => r.error && r.error.code !== '23505')) return setErr('Could not send. Try again.')
    mark(`rate-${app}`, '1')
    setDone(true)
  }
  if (done)
    return <Waiting title={`Thanks! Version ${app} rated.`} />
  return (
    <>
      <h2>Rate version {app}</h2>
      {RATE_CRITERIA.map((c) => (
        <div className="rate-row" key={c.key}>
          <div className="lbl">{c.label}</div>
          <div className="stars">
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} className={`star${vals[c.key] === n ? ' sel' : ''}`} onClick={() => setVals((v) => ({ ...v, [c.key]: n }))}>
                {n}
              </button>
            ))}
          </div>
        </div>
      ))}
      <button className="btn" disabled={!ready || busy} onClick={send}>
        {busy ? 'Sending…' : 'Send rating'}
      </button>
      {err && <div className="toast" style={{ color: 'var(--red)' }}>{err}</div>}
      <div className="hint">1 = bad, 5 = great</div>
    </>
  )
}

function AppFrame({ app }: { app: AppId }) {
  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>Test version {app}. Try to break it!</h2>
      </div>
      <iframe className="app-frame" src={APP_URLS[app]} title={`NettoPL ${app}`} />
      <a className="btn ghost" style={{ textAlign: 'center', textDecoration: 'none' }} href={APP_URLS[app]} target="_blank" rel="noreferrer">
        Open in a new tab
      </a>
    </>
  )
}

function Quiz({ qid }: { qid: string }) {
  const q = QUIZ.find((x) => x.id === qid)
  const shownAt = useRef(Date.now())
  const [chosen, setChosen] = useState<string | null>(() => mark(`quiz-${qid}`))
  const [left, setLeft] = useState(QUIZ_TIME_MS)
  useEffect(() => {
    const t = window.setInterval(() => setLeft(Math.max(0, QUIZ_TIME_MS - (Date.now() - shownAt.current))), 200)
    return () => window.clearInterval(t)
  }, [])
  if (!q) return <Waiting title="Quiz" />
  const answer = async (id: string) => {
    if (chosen || left === 0) return
    const ms = Date.now() - shownAt.current
    setChosen(id)
    mark(`quiz-${qid}`, id)
    mark(`quizms-${qid}`, String(ms))
    await sb.from('quiz_answers').insert({ question_id: qid, device_id: deviceId(), answer: id, ms })
  }
  return (
    <>
      <div className="timer-bar">
        <div style={{ width: `${(left / QUIZ_TIME_MS) * 100}%` }} />
      </div>
      <h2>{q.text}</h2>
      {q.options.map((o) => (
        <button key={o.id} className={`opt${chosen === o.id ? ' sel' : ''}`} disabled={!!chosen || left === 0} onClick={() => answer(o.id)}>
          <b style={{ marginRight: 10 }}>{o.id.toUpperCase()}</b>
          {o.text}
        </button>
      ))}
      {chosen && <div className="toast">Locked in. Wait for the answer.</div>}
      {!chosen && left === 0 && <div className="toast">Time's up.</div>}
    </>
  )
}

function QuizReveal({ qid }: { qid: string }) {
  const q = QUIZ.find((x) => x.id === qid)
  if (!q) return <Waiting title="Quiz" />
  const mine = mark(`quiz-${qid}`)
  const ms = Number(mark(`quizms-${qid}`) ?? QUIZ_TIME_MS)
  const right = !!mine && q.correct.includes(mine)
  return (
    <>
      <h2>{mine ? (right ? `Correct! +${answerPoints(true, ms)}` : 'Not this time.') : 'No answer.'}</h2>
      {q.options.map((o) => (
        <div key={o.id} className={`opt${q.correct.includes(o.id) ? ' right' : o.id === mine ? ' wrong' : ''}`}>
          <b style={{ marginRight: 10 }}>{o.id.toUpperCase()}</b>
          {o.text}
        </div>
      ))}
    </>
  )
}

function End() {
  return (
    <div className="phone-wait">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <h1>Thank you!</h1>
        <p>The prompts and code of all three versions:</p>
        {(Object.keys(REPO_URLS) as AppId[]).map((k) => (
          <a key={k} className="btn ghost" style={{ textDecoration: 'none' }} href={REPO_URLS[k]} target="_blank" rel="noreferrer">
            NettoPL {k} on GitHub
          </a>
        ))}
      </div>
    </div>
  )
}
