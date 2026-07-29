import type { PersistStorage, StorageValue } from 'zustand/middleware'
import { progressStateSchema, type ProgressStateData } from '@/schemas/storage'
import { markProgressCorrupted } from '@/lib/corruptionNotice'

// localStorage の生JSONを必ず Zod でパースしてから zustand/persist に渡すカスタムアダプタ。
// パースに失敗した場合(不正JSON・スキーマ不一致どちらも)は null を返し、zustand を初期状態にフォールバックさせる。
export const zodLocalStorage: PersistStorage<ProgressStateData> = {
  getItem: (name) => {
    const raw = localStorage.getItem(name)
    if (!raw) return null
    try {
      const parsed = JSON.parse(raw) as StorageValue<unknown>
      const result = progressStateSchema.safeParse(parsed.state)
      if (!result.success) {
        markProgressCorrupted()
        return null
      }
      return { state: result.data, version: parsed.version }
    } catch {
      markProgressCorrupted()
      return null
    }
  },
  setItem: (name, value) => {
    localStorage.setItem(name, JSON.stringify(value))
  },
  removeItem: (name) => localStorage.removeItem(name),
}
