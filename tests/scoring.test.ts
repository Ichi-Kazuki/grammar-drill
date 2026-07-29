import { describe, expect, it } from 'vitest'
import { isCorrectAnswer } from '@/lib/scoring'
import type { StructureQuestion, WrittenExpressionQuestion } from '@/schemas/question'

const structureQuestion: StructureQuestion = {
  id: 'q1',
  type: 'structure',
  category: 'noun-clause',
  difficulty: 'easy',
  explanation: 'because clause requires a full clause after it.',
  sentenceWithBlank: 'She left early ___ she was tired.',
  choices: [
    { key: 'A', text: 'because' },
    { key: 'B', text: 'because of' },
    { key: 'C', text: 'due to' },
    { key: 'D', text: 'despite' },
  ],
  correctChoiceKey: 'A',
}

const writtenExpressionQuestion: WrittenExpressionQuestion = {
  id: 'q2',
  type: 'written_expression',
  category: 'subject-verb-agreement',
  difficulty: 'medium',
  explanation: 'The subject "list" is singular, so the verb must be "was".',
  segments: [
    { kind: 'text', content: 'The ' },
    { kind: 'underline', index: 0, content: 'list' },
    { kind: 'text', content: ' of items ' },
    { kind: 'underline', index: 1, content: 'were' },
    { kind: 'text', content: ' placed ' },
    { kind: 'underline', index: 2, content: 'on' },
    { kind: 'text', content: ' the ' },
    { kind: 'underline', index: 3, content: 'table' },
    { kind: 'text', content: '.' },
  ],
  correctSegmentIndex: 1,
}

describe('isCorrectAnswer', () => {
  it('returns true for a matching structure choice', () => {
    expect(isCorrectAnswer(structureQuestion, { type: 'structure', choiceKey: 'A' })).toBe(true)
  })

  it('returns false for a non-matching structure choice', () => {
    expect(isCorrectAnswer(structureQuestion, { type: 'structure', choiceKey: 'B' })).toBe(false)
  })

  it('returns true for a matching written expression segment', () => {
    expect(
      isCorrectAnswer(writtenExpressionQuestion, {
        type: 'written_expression',
        segmentIndex: 1,
      }),
    ).toBe(true)
  })

  it('returns false for a non-matching written expression segment', () => {
    expect(
      isCorrectAnswer(writtenExpressionQuestion, {
        type: 'written_expression',
        segmentIndex: 0,
      }),
    ).toBe(false)
  })

  it('returns false when answer type does not match question type', () => {
    expect(
      isCorrectAnswer(structureQuestion, { type: 'written_expression', segmentIndex: 0 }),
    ).toBe(false)
  })
})
