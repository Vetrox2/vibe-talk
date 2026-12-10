export type AppId = 'A' | 'B' | 'C'

export type Panel =
  | { kind: 'wait'; title?: string }
  | { kind: 'poll'; id: string; question: string; options: { value: string; label: string }[] }
  | { kind: 'rate'; app: AppId }
  | { kind: 'app'; app: AppId }
  | { kind: 'quiz'; qid: string }
  | { kind: 'quizReveal'; qid: string }
  | { kind: 'end' }

export type Vote = { poll_id: string; device_id: string; value: string }
export type Answer = { question_id: string; device_id: string; answer: string; ms: number }
export type Player = { device_id: string; nickname: string; avatar?: string | null }

export type SessionState = { slide: number; panel: Panel; updated_at: string }
