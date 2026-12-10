import { createClient } from '@supabase/supabase-js'
import { SUPABASE_ANON_KEY, SUPABASE_URL } from '../config'

export const sb = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: { persistSession: false },
  realtime: { params: { eventsPerSecond: 20 } },
})

function store(key: string, value?: string): string | null {
  try {
    if (value !== undefined) localStorage.setItem(key, value)
    return localStorage.getItem(key)
  } catch {
    return value ?? null
  }
}

let memoryDevice: string | null = null
export function deviceId(): string {
  const saved = store('vt-device')
  if (saved) return saved
  memoryDevice ??= crypto.randomUUID()
  return store('vt-device', memoryDevice) ?? memoryDevice
}

export const savedNickname = () => store('vt-nick')
export const saveNickname = (n: string) => store('vt-nick', n)
export const savedPin = () => store('vt-pin')
export const savePin = (p: string) => store('vt-pin', p)
export const savedAvatar = () => store('vt-avatar')
export const saveAvatar = (a: string) => store('vt-avatar', a)
