import { z } from 'zod'

const baseQuestionSchema = z.object({
  id: z.string().min(1),
  category: z.string().min(1),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  explanation: z.string().min(1),
})

export const structureQuestionSchema = baseQuestionSchema.extend({
  type: z.literal('structure'),
  sentenceWithBlank: z.string().min(1),
  choices: z
    .array(z.object({ key: z.enum(['A', 'B', 'C', 'D']), text: z.string().min(1) }))
    .length(4),
  correctChoiceKey: z.enum(['A', 'B', 'C', 'D']),
})

export const writtenExpressionQuestionSchema = baseQuestionSchema.extend({
  type: z.literal('written_expression'),
  segments: z
    .array(
      z.discriminatedUnion('kind', [
        z.object({ kind: z.literal('text'), content: z.string() }),
        z.object({
          kind: z.literal('underline'),
          index: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3)]),
          content: z.string().min(1),
        }),
      ]),
    )
    .min(1),
  correctSegmentIndex: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3)]),
})

export const questionSchema = z.discriminatedUnion('type', [
  structureQuestionSchema,
  writtenExpressionQuestionSchema,
])
export const questionArraySchema = z.array(questionSchema)

export type Question = z.infer<typeof questionSchema>
export type StructureQuestion = z.infer<typeof structureQuestionSchema>
export type WrittenExpressionQuestion = z.infer<typeof writtenExpressionQuestionSchema>
