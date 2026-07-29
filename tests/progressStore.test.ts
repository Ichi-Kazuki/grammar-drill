import { beforeEach, describe, expect, it } from 'vitest'
import { initialProgressData, useProgressStore } from '@/state/progressStore'
import type { AttemptRecord } from '@/schemas/storage'

function makeRecord(overrides: Partial<AttemptRecord>): AttemptRecord {
  return {
    questionId: 'q1',
    setId: 'set-1',
    isCorrect: false,
    answer: { type: 'structure', choiceKey: 'A' },
    attemptedAt: '2026-07-29T00:00:00.000Z',
    ...overrides,
  }
}

beforeEach(() => {
  localStorage.clear()
  useProgressStore.setState({ ...initialProgressData })
})

describe('progressStore.recordAttempt', () => {
  it('does nothing when given an empty array', () => {
    useProgressStore.getState().recordAttempt([])
    expect(useProgressStore.getState().history).toHaveLength(0)
  })

  it('adds a missed question to the review set', () => {
    useProgressStore.getState().recordAttempt([makeRecord({ questionId: 'q1', isCorrect: false })])
    const { reviewSet } = useProgressStore.getState()
    expect(reviewSet).toHaveLength(1)
    expect(reviewSet[0]).toMatchObject({ questionId: 'q1', missCount: 1 })
  })

  it('increments missCount on repeated misses of the same question', () => {
    useProgressStore.getState().recordAttempt([makeRecord({ questionId: 'q1', isCorrect: false })])
    useProgressStore.getState().recordAttempt([makeRecord({ questionId: 'q1', isCorrect: false })])
    const { reviewSet } = useProgressStore.getState()
    expect(reviewSet).toHaveLength(1)
    expect(reviewSet[0]?.missCount).toBe(2)
  })

  it('removes a question from the review set once answered correctly', () => {
    useProgressStore.getState().recordAttempt([makeRecord({ questionId: 'q1', isCorrect: false })])
    useProgressStore.getState().recordAttempt([makeRecord({ questionId: 'q1', isCorrect: true })])
    expect(useProgressStore.getState().reviewSet).toHaveLength(0)
  })

  it('accumulates stats across calls', () => {
    useProgressStore.getState().recordAttempt([
      makeRecord({ questionId: 'q1', isCorrect: true }),
      makeRecord({ questionId: 'q2', isCorrect: false }),
    ])
    const { stats } = useProgressStore.getState()
    expect(stats.totalAttempts).toBe(2)
    expect(stats.totalCorrect).toBe(1)
    expect(stats.lastPlayedAt).toBe('2026-07-29T00:00:00.000Z')
  })

  it('caps history at 1000 entries (FIFO)', () => {
    const many = Array.from({ length: 1005 }, (_, i) =>
      makeRecord({ questionId: `q${i}`, isCorrect: true }),
    )
    useProgressStore.getState().recordAttempt(many)
    const { history } = useProgressStore.getState()
    expect(history).toHaveLength(1000)
    expect(history[0]?.questionId).toBe('q5')
  })
})
