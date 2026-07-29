import { create } from 'zustand'
import type { QuizSessionState } from '@/types/quizSession'
import type { AttemptRecord } from '@/schemas/storage'
import { getQuestionById } from '@/lib/questionBank'
import { isCorrectAnswer } from '@/lib/scoring'

// 意図的に persist しない揮発性ストア。PLAN.md 2-3/2-5参照:
// リロード時に進行中セットが失われる仕様として受け入れている。
export const useQuizStore = create<QuizSessionState>((set, get) => ({
  status: 'idle',
  mode: 'normal',
  setId: '',
  questionIds: [],
  currentIndex: 0,
  answers: [],

  startSet: (ids, mode) => {
    set({
      status: 'in-progress',
      mode,
      setId: crypto.randomUUID(),
      questionIds: ids,
      currentIndex: 0,
      answers: [],
    })
  },

  submitAnswer: (questionId, answer) => {
    const { setId, answers } = get()
    if (answers.some((record) => record.questionId === questionId)) return

    const question = getQuestionById(questionId)
    if (!question) return

    const record: AttemptRecord = {
      questionId,
      setId,
      isCorrect: isCorrectAnswer(question, answer),
      answer,
      attemptedAt: new Date().toISOString(),
    }
    set({ answers: [...answers, record] })
  },

  goToNext: () => {
    const { currentIndex, questionIds } = get()
    const nextIndex = currentIndex + 1
    set({
      currentIndex: nextIndex,
      status: nextIndex >= questionIds.length ? 'finished' : 'in-progress',
    })
  },
}))
