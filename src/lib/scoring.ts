import type { Question } from '@/schemas/question'
import type { AnswerValue } from '@/schemas/storage'

export function isCorrectAnswer(question: Question, answer: AnswerValue): boolean {
  if (question.type === 'structure' && answer.type === 'structure') {
    return answer.choiceKey === question.correctChoiceKey
  }
  if (question.type === 'written_expression' && answer.type === 'written_expression') {
    return answer.segmentIndex === question.correctSegmentIndex
  }
  return false
}
