import { describe, expect, it } from 'vitest'
import { answerPoints, averageRating, countVotes, leaderboard } from './scoring'

describe('scoring', () => {
  it('counts poll votes per option', () => {
    const v = [
      { poll_id: 'p', device_id: '1', value: 'yes' },
      { poll_id: 'p', device_id: '2', value: 'no' },
      { poll_id: 'p', device_id: '3', value: 'yes' },
      { poll_id: 'x', device_id: '4', value: 'yes' },
    ]
    expect(countVotes(v, 'p')).toEqual({ yes: 2, no: 1 })
  })
  it('averages ratings and ignores junk values', () => {
    const v = [
      { poll_id: 'rate-A-look', device_id: '1', value: '5' },
      { poll_id: 'rate-A-look', device_id: '2', value: '3' },
      { poll_id: 'rate-A-look', device_id: '3', value: '9' },
    ]
    expect(averageRating(v, 'A', 'look')).toEqual({ avg: 4, n: 2 })
    expect(averageRating(v, 'B', 'look')).toEqual({ avg: null, n: 0 })
  })
  it('gives more points for faster correct answers and none for wrong ones', () => {
    expect(answerPoints(true, 0)).toBe(1000)
    expect(answerPoints(true, 20_000)).toBe(500)
    expect(answerPoints(true, 99_999)).toBe(500)
    expect(answerPoints(false, 0)).toBe(0)
  })
  it('ranks players by total points', () => {
    const board = leaderboard(
      [
        { question_id: 'q1', device_id: 'a', answer: 'b', ms: 1000 },
        { question_id: 'q1', device_id: 'b', answer: 'a', ms: 500 },
        { question_id: 'q2', device_id: 'b', answer: 'c', ms: 0 },
      ],
      [{ device_id: 'a', nickname: 'Ala' }, { device_id: 'b', nickname: 'Bob' }],
      { q1: ['b'], q2: ['c', 'd'] },
    )
    expect(board.map((r) => r.nickname)).toEqual(['Bob', 'Ala'])
    expect(board[0].points).toBe(1000)
  })
})
