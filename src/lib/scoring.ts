import type { Answer, Player, Vote } from './types'

export const RATE_CRITERIA = [
  { key: 'look', label: 'Look' },
  { key: 'function', label: 'Function' },
  { key: 'ease', label: 'Ease of use' },
] as const

export const QUIZ_TIME_MS = 20_000

export function countVotes(votes: Vote[], pollId: string): Record<string, number> {
  const out: Record<string, number> = {}
  for (const v of votes) if (v.poll_id === pollId) out[v.value] = (out[v.value] ?? 0) + 1
  return out
}

/** Average 1–5 score for one app and criterion, or null when nobody voted. */
export function averageRating(votes: Vote[], app: string, criterion: string): { avg: number | null; n: number } {
  const id = `rate-${app}-${criterion}`
  const nums = votes.filter((v) => v.poll_id === id).map((v) => Number(v.value)).filter((n) => n >= 1 && n <= 5)
  if (!nums.length) return { avg: null, n: 0 }
  return { avg: nums.reduce((a, b) => a + b, 0) / nums.length, n: nums.length }
}

/** Points for one answer: 0 when wrong, 500–1000 when right, faster = more. */
export function answerPoints(correct: boolean, ms: number): number {
  if (!correct) return 0
  const t = Math.min(Math.max(ms, 0), QUIZ_TIME_MS)
  return Math.round(500 + 500 * (1 - t / QUIZ_TIME_MS))
}

export function leaderboard(
  answers: Answer[],
  players: Player[],
  correctById: Record<string, string[]>,
): { device_id: string; nickname: string; points: number }[] {
  const pts = new Map<string, number>()
  for (const a of answers) {
    const right = correctById[a.question_id]
    if (right === undefined) continue
    pts.set(a.device_id, (pts.get(a.device_id) ?? 0) + answerPoints(right.includes(a.answer), a.ms))
  }
  const names = new Map(players.map((p) => [p.device_id, p.nickname]))
  return [...pts.entries()]
    .map(([device_id, points]) => ({ device_id, points, nickname: names.get(device_id) ?? 'anonymous' }))
    .sort((a, b) => b.points - a.points)
}
