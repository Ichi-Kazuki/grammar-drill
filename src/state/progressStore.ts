import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { AttemptRecord, ProgressStateData } from '@/schemas/storage'
import { zodLocalStorage } from '@/lib/storage'

const HISTORY_LIMIT = 1000

interface ProgressStore extends ProgressStateData {
  // セット全体を1回で反映する(PLAN.md 2-3: ResultPageマウント時にuseRefガード付きで1回呼ぶ)
  recordAttempt: (records: AttemptRecord[]) => void
}

export const initialProgressData: ProgressStateData = {
  schemaVersion: 1,
  history: [],
  reviewSet: [],
  stats: { totalAttempts: 0, totalCorrect: 0, lastPlayedAt: null },
}

export const useProgressStore = create<ProgressStore>()(
  persist(
    (set, get) => ({
      ...initialProgressData,

      recordAttempt: (records) => {
        if (records.length === 0) return
        const { history, reviewSet, stats } = get()

        const nextHistory = [...history, ...records].slice(-HISTORY_LIMIT)

        const reviewMap = new Map(reviewSet.map((entry) => [entry.questionId, entry]))
        for (const record of records) {
          if (record.isCorrect) {
            reviewMap.delete(record.questionId)
          } else {
            const existing = reviewMap.get(record.questionId)
            reviewMap.set(record.questionId, {
              questionId: record.questionId,
              missedAt: record.attemptedAt,
              missCount: (existing?.missCount ?? 0) + 1,
            })
          }
        }

        const correctCount = records.filter((record) => record.isCorrect).length

        set({
          history: nextHistory,
          reviewSet: Array.from(reviewMap.values()),
          stats: {
            totalAttempts: stats.totalAttempts + records.length,
            totalCorrect: stats.totalCorrect + correctCount,
            lastPlayedAt: records.at(-1)!.attemptedAt,
          },
        })
      },
    }),
    {
      name: 'grammar-drill:progress',
      version: 1,
      storage: zodLocalStorage,
      // 永続化対象をデータ本体(ProgressStateData)のみに限定し、recordAttempt関数は含めない。
      // zodLocalStorage(PersistStorage<ProgressStateData>)とここで型を一致させる。
      partialize: (state): ProgressStateData => ({
        schemaVersion: state.schemaVersion,
        history: state.history,
        reviewSet: state.reviewSet,
        stats: state.stats,
      }),
    },
  ),
)
