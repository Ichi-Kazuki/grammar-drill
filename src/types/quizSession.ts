import type { AnswerValue, AttemptRecord } from '@/schemas/storage'

export type QuizMode = 'normal' | 'review'
export type QuizStatus = 'idle' | 'in-progress' | 'finished'

export interface QuizSessionState {
  status: QuizStatus
  mode: QuizMode
  setId: string
  questionIds: string[]
  currentIndex: number
  answers: AttemptRecord[]
  startSet: (ids: string[], mode: QuizMode) => void
  submitAnswer: (questionId: string, answer: AnswerValue) => void
  goToNext: () => void
}
