import { motion } from 'motion/react'
import type { ReactNode } from 'react'
import xray from '../data/xray.json'
import { averageRating, countVotes, leaderboard, QUIZ_TIME_MS, RATE_CRITERIA } from '../lib/scoring'
import { QUIZ, QUIZ_CORRECT } from '../quiz'
import { Bars, R, useLive, useStep } from './ui'
import { useEffect, useState } from 'react'

/* ---------------- Ladder: autocomplete -> chat -> agent ---------------- */
export function Ladder({ rungs }: { rungs: { title: string; text: string; color: string }[] }) {
  const step = useStep()
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 36, height: 560 }}>
      {rungs.map((r, i) => (
        <motion.div
          key={r.title}
          className="card"
          initial={false}
          animate={{ opacity: step >= i ? (step === i ? 1 : 0.45) : 0, y: step >= i ? 0 : 60 }}
          transition={{ duration: 0.5 }}
          style={{ flex: 1, height: 220 + i * 160, borderColor: r.color, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}
        >
          <div className="mono" style={{ color: r.color, fontSize: 28, marginBottom: 10 }}>
            0{i + 1}
          </div>
          <h3 style={{ color: r.color }}>{r.title}</h3>
          <p>{r.text}</p>
        </motion.div>
      ))}
    </div>
  )
}

/* ---------------- Code x-ray: every file is a block, area = lines ---------------- */
const KIND_COLOR: Record<string, string> = {
  ui: 'var(--teal)',
  logic: 'var(--amber)',
  state: 'var(--violet)',
  test: 'var(--green)',
  lib: '#3a4058',
}
type XFile = { path: string; lines: number; kind: string }

export function XRay({ apps, showLegend = true }: { apps: ('A' | 'B' | 'C')[]; showLegend?: boolean }) {
  const step = useStep()
  const data = xray as Record<string, XFile[]>
  const maxTotal = Math.max(...apps.map((a) => data[a].reduce((s, f) => s + f.lines, 0)))
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 30 }}>
      {apps.map((a, ai) => {
        const files = data[a]
        const total = files.reduce((s, f) => s + f.lines, 0)
        const biggest = files[0]
        return (
          <R at={ai} key={a}>
            <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: 28, alignItems: 'center' }}>
              <div style={{ fontSize: 72, fontWeight: 800 }}>{a}</div>
              <div>
                <div style={{ display: 'flex', height: 120, width: `${(total / maxTotal) * 100}%`, gap: 3 }}>
                  {files.map((f, i) => (
                    <motion.div
                      key={f.path}
                      title={`${f.path} (${f.lines})`}
                      initial={{ scaleY: 0 }}
                      animate={{ scaleY: step >= ai ? 1 : 0 }}
                      transition={{ delay: i * 0.012, duration: 0.35 }}
                      style={{ flex: f.lines, minWidth: 3, background: KIND_COLOR[f.kind], borderRadius: 6, transformOrigin: 'bottom' }}
                    />
                  ))}
                </div>
                <div style={{ fontSize: 30, color: 'var(--muted)', marginTop: 12 }}>
                  <b style={{ color: 'var(--text)' }}>{files.length} files</b> · biggest: <span className="mono">{biggest.path}</span> ({biggest.lines} lines) ·{' '}
                  {files.filter((f) => f.kind === 'test').length} test files
                </div>
              </div>
            </div>
          </R>
        )
      })}
      {showLegend && (
        <div style={{ display: 'flex', gap: 34, fontSize: 28, color: 'var(--muted)', marginTop: 10 }}>
          {[
            ['ui', 'UI'],
            ['logic', 'logic / services'],
            ['state', 'state'],
            ['test', 'tests'],
            ['lib', 'UI library'],
          ].map(([k, l]) => (
            <span key={k} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <i style={{ width: 22, height: 22, borderRadius: 5, background: KIND_COLOR[k], display: 'inline-block' }} />
              {l}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

/* ---------------- Flow of boxes with arrows (pipeline, OMC) ---------------- */
export function Flow({
  boxes,
  loopFrom,
  loopTo,
  loopLabel,
  loopAt,
}: {
  boxes: { title: string; text: string; color: string }[]
  loopFrom?: number
  loopTo?: number
  loopLabel?: string
  loopAt?: number
}) {
  const step = useStep()
  const w = 1664
  const gap = 90
  const bw = (w - gap * (boxes.length - 1)) / boxes.length
  const cx = (i: number) => i * (bw + gap) + bw / 2
  const showLoop = loopFrom !== undefined && loopTo !== undefined && step >= (loopAt ?? boxes.length)
  return (
    <div style={{ position: 'relative', width: w, height: 520 }}>
      {boxes.map((b, i) => (
        <motion.div
          key={b.title}
          className="card"
          initial={false}
          animate={{ opacity: step >= i ? 1 : 0, y: step >= i ? 0 : 30, scale: step === i ? 1.04 : 1 }}
          transition={{ duration: 0.4 }}
          style={{ position: 'absolute', left: i * (bw + gap), top: 40, width: bw, height: 280, borderColor: b.color, textAlign: 'center', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}
        >
          <h3 style={{ color: b.color, fontSize: 46 }}>{b.title}</h3>
          <p>{b.text}</p>
        </motion.div>
      ))}
      <svg width={w} height={520} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
        <defs>
          <marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" fill="#f3efe6" />
          </marker>
          <marker id="ahc" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" fill="#f07a5a" />
          </marker>
        </defs>
        {boxes.slice(0, -1).map((_, i) => (
          <motion.line
            key={i}
            x1={i * (bw + gap) + bw + 8}
            x2={(i + 1) * (bw + gap) - 10}
            y1={180}
            y2={180}
            stroke="#f3efe6"
            strokeWidth={4}
            markerEnd="url(#ah)"
            initial={false}
            animate={{ opacity: step >= i + 1 ? 1 : 0 }}
          />
        ))}
        {loopFrom !== undefined && loopTo !== undefined && (
          <motion.path
            d={`M ${cx(loopFrom)} 330 L ${cx(loopFrom)} 420 L ${cx(loopTo)} 420 L ${cx(loopTo)} 338`}
            fill="none"
            stroke="#f07a5a"
            strokeWidth={5}
            strokeDasharray="10 12"
            markerEnd="url(#ahc)"
            initial={false}
            animate={{ pathLength: showLoop ? 1 : 0, opacity: showLoop ? 1 : 0 } as never}
            transition={{ duration: 0.9 }}
          />
        )}
      </svg>
      {loopLabel && (
        <motion.div
          initial={false}
          animate={{ opacity: showLoop ? 1 : 0 }}
          style={{ position: 'absolute', top: 440, left: (cx(loopTo ?? 0) + cx(loopFrom ?? 0)) / 2 - 400, width: 800, textAlign: 'center', color: 'var(--coral)', fontSize: 36, fontWeight: 600 }}
        >
          {loopLabel}
        </motion.div>
      )}
    </div>
  )
}

/* ---------------- MCP: many different cables -> one plug ---------------- */
export function McpPlug() {
  const step = useStep()
  const unified = step >= 1
  const tools = [
    { name: 'Browser', color: 'var(--coral)' },
    { name: 'Database', color: 'var(--amber)' },
    { name: 'GitHub', color: 'var(--violet)' },
    { name: 'Figma', color: 'var(--green)' },
  ]
  const shapes = ['M0,-22 L22,0 L0,22 L-22,0 Z', 'M-22,-22 H22 V22 H-22 Z', 'M0,-24 L22,18 H-22 Z', 'M-24,-12 H24 V12 H-24 Z']
  return (
    <div style={{ position: 'relative', width: 1664, height: 560 }}>
      <svg width={1664} height={560} style={{ position: 'absolute', inset: 0 }}>
        {tools.map((t, i) => {
          const y = 70 + i * 140
          return (
            <g key={t.name}>
              <motion.path d={`M 470 ${y} C 700 ${y}, 760 280, 1010 280`} fill="none" stroke={unified ? '#3fd0c0' : t.color} strokeWidth={6} initial={false} animate={{ pathLength: 1, opacity: 1 } as never} transition={{ duration: 0.6 }} />
              <motion.path
                d={unified ? 'M-26,-16 H26 V16 H-26 Z' : shapes[i]}
                transform={`translate(470 ${y})`}
                fill={unified ? '#3fd0c0' : t.color}
                initial={false}
                animate={{ d: unified ? 'M-26,-16 H26 V16 H-26 Z' : shapes[i] }}
                transition={{ duration: 0.5 }}
              />
            </g>
          )
        })}
      </svg>
      {tools.map((t, i) => (
        <div key={t.name} className="card" style={{ position: 'absolute', left: 0, top: 30 + i * 140, width: 400, height: 84, padding: '0 30px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderColor: t.color }}>
          <span style={{ fontSize: 34, fontWeight: 700 }}>{t.name}</span>
          <motion.span className="mono" initial={false} animate={{ opacity: 1 }} style={{ fontSize: 22, color: unified ? 'var(--teal)' : 'var(--muted)' }}>
            {unified ? 'MCP' : `own API #${i + 1}`}
          </motion.span>
        </div>
      ))}
      <motion.div
        className="card"
        initial={false}
        animate={{ borderColor: unified ? '#3fd0c0' : '#333a52' }}
        style={{ position: 'absolute', left: 1020, top: 160, width: 420, height: 240, display: 'grid', placeItems: 'center', textAlign: 'center' }}
      >
        <div>
          <div style={{ fontSize: 64, fontWeight: 800 }}>AI agent</div>
          <motion.div initial={false} animate={{ opacity: unified ? 1 : 0 }} className="mono" style={{ fontSize: 30, color: 'var(--teal)', marginTop: 8 }}>
            one plug: MCP
          </motion.div>
        </div>
      </motion.div>
    </div>
  )
}

/* ---------------- Live widgets (presenter only) ---------------- */
const avatarSrc = (id?: string | null) => `${import.meta.env.BASE_URL}avatars/${id && /^a\d+$/.test(id) ? id : 'a1'}.svg`

export function JoinCounter() {
  const { players, connected } = useLive()
  if (!connected) return <div style={{ fontSize: 30, color: 'var(--muted)' }}>offline mode</div>
  const shown = players.slice(-14)
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
      <div style={{ display: 'flex' }}>
        {shown.map((p, i) => (
          <motion.img key={p.device_id} src={avatarSrc(p.avatar)} alt="" initial={{ scale: 0 }} animate={{ scale: 1 }} style={{ width: 54, height: 54, borderRadius: '50%', marginLeft: i ? -16 : 0, border: '3px solid var(--bg)' }} />
        ))}
      </div>
      <div style={{ fontSize: 34, color: 'var(--text)', fontWeight: 700 }}>{players.length}</div>
    </div>
  )
}

export function PollResult({ pollId, options }: { pollId: string; options: { value: string; label: string }[] }) {
  const { votes } = useLive()
  const c = countVotes(votes, pollId)
  const total = Object.values(c).reduce((a, b) => a + b, 0)
  return (
    <div>
      <Bars rows={options.map((o) => ({ label: o.label, value: c[o.value] ?? 0, display: `${c[o.value] ?? 0}` }))} max={Math.max(1, total)} />
      <div className="foot" style={{ marginTop: 24 }}>
        {total} votes
      </div>
    </div>
  )
}

export function VotesIn({ prefix }: { prefix: string }) {
  const { votes, connected } = useLive()
  if (!connected) return null
  const devices = new Set(votes.filter((v) => v.poll_id.startsWith(prefix)).map((v) => v.device_id))
  return (
    <div style={{ fontSize: 40, color: 'var(--muted)' }}>
      <span style={{ color: 'var(--amber)', fontWeight: 800, fontSize: 64 }}>{devices.size}</span> ratings in
    </div>
  )
}

export function RatingResult({ apps }: { apps: ('A' | 'B' | 'C')[] }) {
  const { votes } = useLive()
  const colors = ['var(--coral)', 'var(--teal)', 'var(--amber)']
  return (
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(${RATE_CRITERIA.length}, 1fr)`, gap: 60 }}>
      {RATE_CRITERIA.map((c) => (
        <div key={c.key}>
          <div style={{ fontSize: 42, fontWeight: 700, marginBottom: 26 }}>{c.label}</div>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 26, height: 420 }}>
            {apps.map((a, i) => {
              const r = averageRating(votes, a, c.key)
              return (
                <div key={a} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, height: '100%', justifyContent: 'flex-end' }}>
                  <div className="mono" style={{ fontSize: 34 }}>{r.avg === null ? '–' : r.avg.toFixed(1)}</div>
                  <motion.div initial={{ height: 0 }} animate={{ height: `${((r.avg ?? 0) / 5) * 300}px` }} transition={{ duration: 0.8 }} style={{ width: '100%', background: colors[i], borderRadius: 14 }} />
                  <div style={{ fontSize: 40, fontWeight: 800 }}>{a}</div>
                  <div className="foot">n={r.n}</div>
                </div>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}

/* Quiz on the big screen: step 2k = question k open, 2k+1 = answer shown. */
export function QuizStage() {
  const step = useStep()
  const { answers, players } = useLive()
  const qi = Math.min(Math.floor(step / 2), QUIZ.length - 1)
  const finished = step >= QUIZ.length * 2
  const reveal = step % 2 === 1
  const q = QUIZ[qi]
  const [left, setLeft] = useState(QUIZ_TIME_MS / 1000)
  useEffect(() => {
    if (reveal || finished) return
    const start = Date.now()
    setLeft(QUIZ_TIME_MS / 1000)
    const t = window.setInterval(() => setLeft(Math.max(0, Math.ceil((QUIZ_TIME_MS - (Date.now() - start)) / 1000))), 250)
    return () => window.clearInterval(t)
  }, [step, reveal, finished])

  if (finished) {
    const board = leaderboard(answers, players, QUIZ_CORRECT).slice(0, 5)
    const av = new Map(players.map((p) => [p.device_id, p.avatar]))
    return (
      <Box>
        <div style={{ fontSize: 40, color: 'var(--muted)', marginBottom: 30 }}>Final ranking</div>
        {board.length === 0 && <div style={{ fontSize: 40 }}>No answers yet.</div>}
        {board.map((r, i) => (
          <motion.div key={r.device_id} initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: (board.length - i) * 0.4 }} style={{ display: 'flex', justifyContent: 'space-between', fontSize: i === 0 ? 72 : 52, padding: '14px 0', borderBottom: '2px solid var(--line)', color: i === 0 ? 'var(--amber)' : 'var(--text)', fontWeight: i === 0 ? 800 : 600 }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
              {i + 1}. <img src={avatarSrc(av.get(r.device_id))} alt="" style={{ width: i === 0 ? 90 : 66, height: i === 0 ? 90 : 66, borderRadius: '50%' }} /> {r.nickname}
            </span>
            <span className="mono">{r.points}</span>
          </motion.div>
        ))}
      </Box>
    )
  }
  if (reveal && q.revealImage)
    return (
      <Box>
        <div style={{ fontSize: 56, fontWeight: 800, marginBottom: 30 }}>{q.text} Every answer is correct.</div>
        <img src={`${import.meta.env.BASE_URL}${q.revealImage}`} alt="" style={{ height: 640, objectFit: 'contain', alignSelf: 'center' }} />
      </Box>
    )
  const inThis = answers.filter((a) => a.question_id === q.id)
  const counts: Record<string, number> = {}
  for (const a of inThis) counts[a.answer] = (counts[a.answer] ?? 0) + 1
  const colors = ['var(--coral)', 'var(--teal)', 'var(--amber)', 'var(--violet)']
  return (
    <Box>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 32, color: 'var(--muted)' }}>
        <span>
          Question {qi + 1} / {QUIZ.length}
        </span>
        <span className="mono">{reveal ? `${inThis.length} answers` : `${left}s · ${inThis.length} answers`}</span>
      </div>
      <div style={{ fontSize: 72, fontWeight: 800, margin: '30px 0 50px', letterSpacing: '-0.02em' }}>{q.text}</div>
      <div className="grid2" style={{ gap: 28 }}>
        {q.options.map((o, i) => {
          const right = q.correct.includes(o.id)
          return (
            <motion.div key={o.id} className="card" initial={false} animate={{ opacity: reveal && !right ? 0.3 : 1, scale: reveal && right ? 1.03 : 1 }} style={{ borderColor: reveal && right ? 'var(--green)' : colors[i], fontSize: 44, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>
                <b style={{ color: colors[i], marginRight: 18 }}>{o.id.toUpperCase()}</b>
                {o.text}
              </span>
              {reveal && <span className="mono" style={{ fontSize: 36, color: 'var(--muted)' }}>{counts[o.id] ?? 0}</span>}
            </motion.div>
          )
        })}
      </div>
    </Box>
  )
}

function Box({ children }: { children: ReactNode }) {
  return <div style={{ display: 'flex', flexDirection: 'column' }}>{children}</div>
}

/* ---------------- Intro gags (original, animated) ---------------- */

/** Slot machine that "randomly" picks today's topic. Spoiler: it's always vibe coding. */
export function TopicSlots() {
  const topics = ['Blockchain', 'Kubernetes', 'Ethics in IT', 'COBOL', 'Agile', 'Metaverse', 'Quantum', 'Excel']
  const final = 'VIBE CODING'
  const reelH = 170
  return (
    <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 44, color: 'var(--muted)', marginBottom: 30, letterSpacing: '0.15em' }}>🎰 RANDOM TOPIC GENERATOR 🎰</div>
        <div style={{ display: 'flex', gap: 26, background: '#2a1b0c', border: '8px solid #f8b23a', borderRadius: 40, padding: 30 }}>
          {[0, 1, 2].map((r) => {
            const list = [...topics.slice(r * 2), ...topics, final]
            return (
              <div key={r} style={{ width: 480, height: reelH, overflow: 'hidden', background: '#f3efe6', borderRadius: 20, position: 'relative' }}>
                <motion.div initial={{ y: 0 }} animate={{ y: -(list.length - 1) * reelH }} transition={{ duration: 1.6 + r * 0.7, ease: [0.2, 0.6, 0.3, 1], delay: 0.3 }}>
                  {list.map((t, i) => (
                    <div key={i} style={{ height: reelH, display: 'grid', placeItems: 'center', fontSize: t === final ? 64 : 52, fontWeight: 800, color: t === final ? '#c2410c' : '#12151c' }}>
                      {t}
                    </div>
                  ))}
                </motion.div>
              </div>
            )
          })}
        </div>
        <motion.div initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: [0.5, 1.2, 1] }} transition={{ delay: 3.4, duration: 0.6 }} style={{ fontSize: 110, fontWeight: 800, marginTop: 40, color: '#f8b23a' }}>
          JACKPOT!
        </motion.div>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 4 }} style={{ fontSize: 34, color: 'var(--muted)' }}>
          (the machine may be slightly rigged)
        </motion.div>
      </div>
    </div>
  )
}

/** Side project analytics vs. a real product. */
export function SideProjectVsBusiness() {
  const flat = 'M0,150 L60,148 L120,149 L180,147 L240,150 L300,149 L360,148 L420,150 L480,149'
  const up = 'M0,170 L60,160 L120,150 L180,120 L240,110 L300,70 L360,60 L420,25 L480,5'
  const Panel = ({ title, color, rows, path, badge }: { title: string; color: string; rows: [string, string][]; path: string; badge: string }) => (
    <div className="card" style={{ borderColor: color, width: 760, padding: 44 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ fontSize: 50, fontWeight: 800 }}>{title}</div>
        <div className="mono" style={{ fontSize: 24, color, border: `2px solid ${color}`, borderRadius: 999, padding: '6px 16px' }}>
          {badge}
        </div>
      </div>
      <svg width={672} height={190} style={{ marginTop: 26 }}>
        <motion.path d={path} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" initial={{ pathLength: 0 } as never} animate={{ pathLength: 1 } as never} transition={{ duration: 1.6, delay: 0.4 }} transform="scale(1.4,1)" />
      </svg>
      {rows.map(([k, v]) => (
        <div key={k} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 34, padding: '12px 0', borderTop: '2px solid var(--line)' }}>
          <span style={{ color: 'var(--muted)' }}>{k}</span>
          <span style={{ fontWeight: 700 }}>{v}</span>
        </div>
      ))}
    </div>
  )
  return (
    <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 80 }}>
      <motion.div initial={{ x: -80, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ duration: 0.6 }}>
        <Panel
          title="my-cool-app"
          color="var(--dim)"
          badge="side project"
          path={flat}
          rows={[
            ['Active users', '2 (me + 1 forced friend)'],
            ['Revenue', '$0.00'],
            ['Last commit', '8 months ago'],
          ]}
        />
      </motion.div>
      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.9, type: 'spring' }} style={{ fontSize: 120 }}>
        →
      </motion.div>
      <motion.div initial={{ x: 80, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ duration: 0.6, delay: 0.5 }} style={{ position: 'relative' }}>
        <Panel
          title="real-product"
          color="var(--teal)"
          badge="business"
          path={up}
          rows={[
            ['Active users', '12,480'],
            ['Revenue', '$48,200 / month'],
            ['Your salary', '💸 yes'],
          ]}
        />
        <motion.div
          initial={{ opacity: 0, y: -40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 2.2, type: 'spring' }}
          style={{ position: 'absolute', top: -70, right: -40, background: '#5fd38a', color: '#0b2615', borderRadius: 20, padding: '18px 28px', fontSize: 32, fontWeight: 800, boxShadow: '0 20px 40px rgba(0,0,0,0.4)' }}
        >
          💰 Payment received: +$4,999
        </motion.div>
      </motion.div>
    </div>
  )
}
