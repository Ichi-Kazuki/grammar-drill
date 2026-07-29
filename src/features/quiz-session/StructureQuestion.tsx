import type { StructureQuestion as StructureQuestionType } from '@/schemas/question'
import { cn } from '@/lib/utils'

export function StructureQuestion({
  question,
  selectedChoiceKey,
  onSelect,
}: {
  question: StructureQuestionType
  selectedChoiceKey: 'A' | 'B' | 'C' | 'D' | undefined
  onSelect: (choiceKey: 'A' | 'B' | 'C' | 'D') => void
}) {
  const isAnswered = selectedChoiceKey !== undefined

  return (
    <div>
      <p className="text-sm text-muted-foreground">
        Choose the word or phrase that best completes the sentence.
      </p>
      <p className="mt-3 text-lg text-foreground">{question.sentenceWithBlank}</p>

      <div className="mt-6 grid gap-3">
        {question.choices.map((choice) => {
          const isSelected = choice.key === selectedChoiceKey
          const isCorrectChoice = choice.key === question.correctChoiceKey

          return (
            <button
              key={choice.key}
              type="button"
              disabled={isAnswered}
              onClick={() => onSelect(choice.key)}
              className={cn(
                'flex min-h-11 items-center gap-3 rounded-xl border border-border bg-card p-4 text-left transition-colors',
                !isAnswered && 'hover:border-primary/50 hover:bg-accent/50',
                isAnswered && isSelected && isCorrectChoice && 'border-success bg-success-subtle',
                isAnswered && isSelected && !isCorrectChoice && 'border-error bg-error-subtle',
                isAnswered &&
                  !isSelected &&
                  isCorrectChoice &&
                  'border-success bg-card',
                isAnswered && !isSelected && !isCorrectChoice && 'pointer-events-none opacity-60',
              )}
            >
              <span className="font-medium text-muted-foreground">{choice.key}.</span>
              <span className="text-foreground">{choice.text}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
