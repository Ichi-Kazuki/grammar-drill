import { beforeEach, describe, expect, it } from 'vitest'
import { zodLocalStorage } from '@/lib/storage'
import { initialProgressData } from '@/state/progressStore'

const KEY = 'grammar-drill:progress'

beforeEach(() => {
  localStorage.clear()
})

describe('zodLocalStorage.getItem', () => {
  it('returns null when nothing is stored', () => {
    expect(zodLocalStorage.getItem(KEY)).toBeNull()
  })

  it('returns null when the stored value is not valid JSON', () => {
    localStorage.setItem(KEY, '{not json')
    expect(zodLocalStorage.getItem(KEY)).toBeNull()
  })

  it('returns null when the stored JSON does not match the schema', () => {
    localStorage.setItem(KEY, JSON.stringify({ state: { garbage: true }, version: 1 }))
    expect(zodLocalStorage.getItem(KEY)).toBeNull()
  })

  it('returns the parsed state when it matches the schema', () => {
    localStorage.setItem(
      KEY,
      JSON.stringify({ state: initialProgressData, version: 1 }),
    )
    expect(zodLocalStorage.getItem(KEY)).toEqual({ state: initialProgressData, version: 1 })
  })
})

describe('zodLocalStorage.setItem / removeItem', () => {
  it('round-trips a value through localStorage', () => {
    zodLocalStorage.setItem(KEY, { state: initialProgressData, version: 1 })
    expect(zodLocalStorage.getItem(KEY)).toEqual({ state: initialProgressData, version: 1 })
    zodLocalStorage.removeItem(KEY)
    expect(zodLocalStorage.getItem(KEY)).toBeNull()
  })
})
