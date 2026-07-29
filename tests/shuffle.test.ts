import { describe, expect, it, vi } from 'vitest'
import { pickRandomSet, shuffleArray } from '@/lib/shuffle'

describe('shuffleArray', () => {
  it('keeps the same elements, only reordered', () => {
    const input = [1, 2, 3, 4, 5]
    const result = shuffleArray(input)
    expect(result).toHaveLength(input.length)
    expect([...result].sort()).toEqual([...input].sort())
  })

  it('does not mutate the input array', () => {
    const input = [1, 2, 3]
    shuffleArray(input)
    expect(input).toEqual([1, 2, 3])
  })
})

describe('pickRandomSet', () => {
  it('returns the requested count when available', () => {
    const input = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
    expect(pickRandomSet(input, 5)).toHaveLength(5)
  })

  it('caps at the pool size when count exceeds it', () => {
    const input = [1, 2, 3]
    expect(pickRandomSet(input, 10)).toHaveLength(3)
  })

  it('returns only unique items drawn from the pool', () => {
    const input = ['a', 'b', 'c', 'd', 'e']
    const result = pickRandomSet(input, 3)
    expect(new Set(result).size).toBe(3)
    for (const item of result) {
      expect(input).toContain(item)
    }
  })

  it('produces different orderings across calls (statistically)', () => {
    const input = Array.from({ length: 20 }, (_, i) => i)
    const randomSpy = vi.spyOn(Math, 'random')
    const first = pickRandomSet(input, 20)
    const second = pickRandomSet(input, 20)
    randomSpy.mockRestore()
    expect(first).not.toEqual(second)
  })
})
