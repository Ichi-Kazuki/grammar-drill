import rawQuestions from '@/data/questions.json'
import { questionArraySchema, type Question } from '@/schemas/question'

// scripts/validateQuestions.ts が prebuild 時に全件検証済みだが、
// 実行時にも同じスキーマで safeParse し、万一の不整合時は例外でアプリを落とさず
// HomePageの「読み込み失敗」状態(PLAN.md 1-5)に倒す。
const result = questionArraySchema.safeParse(rawQuestions)

export const questions: Question[] = result.success ? result.data : []
export const questionBankLoadFailed = !result.success

const questionsById = new Map(questions.map((question) => [question.id, question]))

export function getQuestionById(id: string): Question | undefined {
  return questionsById.get(id)
}
