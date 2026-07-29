import type { Question } from '@/schemas/question'
import type { AnswerValue, AttemptRecord } from '@/schemas/storage'
import { StructureQuestion } from '@/features/quiz-session/StructureQuestion'
import { WrittenExpressionQuestion } from '@/features/quiz-session/WrittenExpressionQuestion'
import { AnswerFeedback } from '@/features/quiz-session/AnswerFeedback'
import { Button } from '@/components/ui/button'

export function QuestionView({
  question,
  currentAnswer,
  onSubmit,
  onNext,
}: {
  question: Question
  currentAnswer: AttemptRecord | undefined
  onSubmit: (answer: AnswerValue) => void
  onNext: () => void
}) {
  const isAnswered = currentAnswer !== undefined

  let correctAnswerLabel = ''
  if (question.type === 'structure') {
    const correctChoice = question.choices.find((c) => c.key === question.correctChoiceKey)
    correctAnswerLabel = correctChoice ? `${correctChoice.key}. ${correctChoice.text}` : ''
  } else {
    const correctSegment = question.segments.find(
      (s) => s.kind === 'underline' && s.index === question.correctSegmentIndex,
    )
    correctAnswerLabel = correctSegment?.content ?? ''
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-2xl border border-border bg-card p-6 shadow-[0_2px_8px_rgba(39,38,46,0.06)]">
        {question.type === 'structure' ? (
          <StructureQuestion
            question={question}
            selectedChoiceKey={
              currentAnswer?.answer.type === 'structure' ? currentAnswer.answer.choiceKey : undefined
            }
            onSelect={(choiceKey) => onSubmit({ type: 'structure', choiceKey })}
          />
        ) : (
          <WrittenExpressionQuestion
            question={question}
            selectedSegmentIndex={
              currentAnswer?.answer.type === 'written_expression'
                ? currentAnswer.answer.segmentIndex
                : undefined
            }
            onSelect={(segmentIndex) => onSubmit({ type: 'written_expression', segmentIndex })}
          />
        )}
      </div>

      {isAnswered && (
        <>
          <AnswerFeedback
            isCorrect={currentAnswer.isCorrect}
            correctAnswerLabel={correctAnswerLabel}
            explanation={question.explanation}
          />
          <Button
            type="button"
            size="lg"
            autoFocus
            onClick={onNext}
            className="self-end rounded-xl bg-primary px-6 py-3 text-primary-foreground hover:bg-accent-hover active:translate-y-0 active:bg-accent-active"
          >
            次の問題へ →
          </Button>
        </>
      )}
    </div>
  )
}
