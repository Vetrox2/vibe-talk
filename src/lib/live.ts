import { useEffect, useRef, useState } from 'react'
import { sb } from './sb'
import type { Answer, Player, SessionState, Vote } from './types'

type TableName = 'votes' | 'quiz_answers' | 'players'
type RowOf<T extends TableName> = T extends 'votes' ? Vote : T extends 'quiz_answers' ? Answer : Player

/** Whole table, refetched (throttled) whenever realtime reports a change. Small tables only. */
export function useTable<T extends TableName>(table: T, enabled = true): { rows: RowOf<T>[]; online: boolean } {
  const [rows, setRows] = useState<RowOf<T>[]>([])
  const [online, setOnline] = useState(true)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => {
    if (!enabled) return
    let alive = true
    const load = async () => {
      const { data, error } = await sb.from(table).select('*').limit(5000)
      if (!alive) return
      if (error) setOnline(false)
      else {
        setOnline(true)
        setRows(data as RowOf<T>[])
      }
    }
    const schedule = () => {
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(load, 250)
    }
    load()
    const ch = sb
      .channel(`t-${table}-${Math.random().toString(36).slice(2)}`)
      .on('postgres_changes', { event: '*', schema: 'public', table }, schedule)
      .subscribe()
    const poll = window.setInterval(load, 8000)
    return () => {
      alive = false
      window.clearInterval(poll)
      window.clearTimeout(timer.current)
      sb.removeChannel(ch)
    }
  }, [table, enabled])

  return { rows, online }
}

/** The shared presentation state, for phones. Realtime plus a slow poll as a safety net. */
export function useSessionState(): { state: SessionState | null; online: boolean } {
  const [state, setState] = useState<SessionState | null>(null)
  const [online, setOnline] = useState(true)
  useEffect(() => {
    let alive = true
    const load = async () => {
      const { data, error } = await sb.from('session_state').select('slide,panel,updated_at').eq('id', 1).single()
      if (!alive) return
      setOnline(!error)
      if (data) setState((prev) => (prev?.updated_at === data.updated_at ? prev : (data as SessionState)))
    }
    load()
    const ch = sb
      .channel(`state-${Math.random().toString(36).slice(2)}`)
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'session_state' }, (p) => {
        setOnline(true)
        setState(p.new as SessionState)
      })
      .subscribe()
    const poll = window.setInterval(load, 4000)
    const onVis = () => document.visibilityState === 'visible' && load()
    document.addEventListener('visibilitychange', onVis)
    return () => {
      alive = false
      window.clearInterval(poll)
      document.removeEventListener('visibilitychange', onVis)
      sb.removeChannel(ch)
    }
  }, [])
  return { state, online }
}

/** Phones announce themselves on a shared presence channel; the presenter counts them. */
export function usePresence(role: 'phone' | 'presenter', key: string, meta: Record<string, string> = {}, enabled = true): number {
  const [online, setOnline] = useState(0)
  const metaKey = JSON.stringify(meta)
  useEffect(() => {
    if (!enabled) return
    const ch = sb.channel('room', { config: { presence: { key } } })
    ch.on('presence', { event: 'sync' }, () => {
      const state = ch.presenceState() as Record<string, { role?: string }[]>
      setOnline(Object.values(state).filter((metas) => metas.some((m) => m.role === 'phone')).length)
    }).subscribe((status) => {
      if (status === 'SUBSCRIBED') ch.track({ role, ...JSON.parse(metaKey) })
    })
    return () => {
      sb.removeChannel(ch)
    }
  }, [role, key, metaKey, enabled])
  return online
}
