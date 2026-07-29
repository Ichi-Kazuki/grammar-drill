import { z } from 'zod'

export const answerValueSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('structure'), choiceKey: z.enum(['A', 'B', 'C', 'D']) }),
  z.object({
    type: z.literal('written_expression'),
    segmentIndex: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3)]),
  }),
])

export const attemptRecordSchema = z.object({
  questionId: z.string().min(1),
  setId: z.string().min(1),
  isCorrect: z.boolean(),
  answer: answerValueSchema,
  attemptedAt: z.string().min(1), // ISO8601
})

export const reviewSetEntrySchema = z.object({
  questionId: z.string().min(1),
  missedAt: z.string().min(1),
  missCount: z.number().int().nonnegative(),
})

// state/progressStore.ts が localStorage と同期する永続データ本体。
// アクション関数(recordAttempt等)はスキーマの対象外(外部境界を通過しないため)。
export const progressStateSchema = z.object({
  schemaVersion: z.literal(1),
  history: z.array(attemptRecordSchema),
  reviewSet: z.array(reviewSetEntrySchema),
  stats: z.object({
    totalAttempts: z.number().int().nonnegative(),
    totalCorrect: z.number().int().nonnegative(),
    lastPlayedAt: z.string().nullable(),
  }),
})

export type AnswerValue = z.infer<typeof answerValueSchema>
export type AttemptRecord = z.infer<typeof attemptRecordSchema>
export type ReviewSetEntry = z.infer<typeof reviewSetEntrySchema>
export type ProgressStateData = z.infer<typeof progressStateSchema>
