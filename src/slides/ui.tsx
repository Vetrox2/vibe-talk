import { animate, motion, useMotionValue, useTransform, type MotionStyle } from 'motion/react'
import QRCode from 'qrcode'
import { createContext, useContext, useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import type { Answer, Player, Vote } from '../lib/types'

/** URL of a file in /public, correct on any page path. */
export const asset = (p: string) => `${import.meta.env.BASE_URL}${p}`

/** Current build step of the visible slide. */
export const StepCtx = createContext(0)
export const useStep = () => useContext(StepCtx)

export type LiveData = { votes: Vote[]; answers: Answer[]; players: Player[]; online: boolean; connected: boolean }
export const LiveCtx = createContext<LiveData>({ votes: [], answers: [], players: [], online: false, connected: false })
export const useLive = () => useContext(LiveCtx)

/**
 * Shows its children from build step `at`. With `focus`, the item is bright only
 * while it is the current step and dims once the talk moves on.
 */
export function R({
  at = 0,
  focus = false,
  children,
  style,
  className,
  y = 28,
  until,
}: {
  at?: number
  focus?: boolean
  children: ReactNode
  style?: CSSProperties
  className?: string
  y?: number
  until?: number
}) {
  const step = useStep()
  const shown = step >= at && (until === undefined || step <= until)
  const dim = focus && step > at
  return (
    <motion.div
      className={className}
      style={style as MotionStyle}
      initial={false}
      animate={{ opacity: shown ? (dim ? 0.32 : 1) : 0, y: shown ? 0 : y, filter: dim ? 'saturate(0.4)' : 'saturate(1)' }}
      transition={{ duration: 0.45, ease: [0.2, 0.7, 0.2, 1] }}
    >
      {children}
    </motion.div>
  )
}

export function Slide({
  kicker,
  kickerColor,
  title,
  size,
  sub,
  children,
  center,
  source,
}: {
  kicker?: string
  kickerColor?: string
  title?: ReactNode
  size?: 'md' | 'sm'
  sub?: ReactNode
  children?: ReactNode
  center?: boolean
  source?: string
}) {
  return (
    <div className={`slide${center ? ' center' : ''}`}>
      {kicker && (
        <motion.div className="kicker" style={{ color: kickerColor }} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4 }}>
          {kicker}
        </motion.div>
      )}
      {title && (
        <motion.h1 className={`title ${size ?? ''}`} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.05 }}>
          {title}
        </motion.h1>
      )}
      {sub && (
        <motion.div className="sub" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2, duration: 0.5 }}>
          {sub}
        </motion.div>
      )}
      {children && <div className="body">{children}</div>}
      {source && <div className="src">{source}</div>}
    </div>
  )
}

/** Number that counts up from zero when it appears. */
export function CountUp({ to, decimals = 0, suffix = '', duration = 1.4, start = true }: { to: number; decimals?: number; suffix?: string; duration?: number; start?: boolean }) {
  const mv = useMotionValue(0)
  const text = useTransform(mv, (v) => v.toFixed(decimals).replace('.', decimals ? '.' : '') + suffix)
  useEffect(() => {
    if (!start) {
      mv.set(0)
      return
    }
    const c = animate(mv, to, { duration, ease: [0.16, 1, 0.3, 1] })
    return () => c.stop()
  }, [to, start, duration, mv])
  return <motion.span>{text}</motion.span>
}

export function QR({ text, size = 360 }: { text: string; size?: number }) {
  const [svg, setSvg] = useState('')
  useEffect(() => {
    QRCode.toString(text, { type: 'svg', margin: 1, color: { dark: '#12151c', light: '#f3efe6' } }).then(setSvg)
  }, [text])
  return <div style={{ width: size, height: size, borderRadius: 24, overflow: 'hidden', background: '#f3efe6' }} dangerouslySetInnerHTML={{ __html: svg }} />
}

export function Bars({ rows, max, unit = '', colors }: { rows: { label: string; value: number; display?: string }[]; max?: number; unit?: string; colors?: string[] }) {
  const m = max ?? Math.max(1, ...rows.map((r) => r.value))
  const palette = colors ?? ['var(--teal)', 'var(--amber)', 'var(--coral)', 'var(--violet)']
  return (
    <div className="bars">
      {rows.map((r, i) => (
        <div className="bar-row" key={r.label}>
          <div>{r.label}</div>
          <div className="bar-track">
            <motion.div className="bar-fill" style={{ background: palette[i % palette.length] }} initial={{ width: 0 }} animate={{ width: `${(r.value / m) * 100}%` }} transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }} />
          </div>
          <div className="bar-val">{r.display ?? `${r.value}${unit}`}</div>
        </div>
      ))}
    </div>
  )
}

/** Code block whose lines light up by step: `marks[step]` lists the 1-based lines to highlight. */
export function Code({ code, marks, size }: { code: string; marks?: Record<number, number[]>; size?: number }) {
  const step = useStep()
  const lines = code.replace(/\n$/, '').split('\n')
  const active = marks?.[step]
  return (
    <div className="code" style={size ? { fontSize: size } : undefined}>
      {lines.map((l, i) => {
        const on = active?.includes(i + 1)
        return (
          <span key={i} className={`ln${on ? ' on' : active ? ' dim' : ''}`}>
            {l || ' '}
          </span>
        )
      })}
    </div>
  )
}
