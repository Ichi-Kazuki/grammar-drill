import { Check, X } from 'lucide-react'
import { cn } from '@/lib/utils'

export function AnswerFeedback({
  isCorrect,
  correctAnswerLabel,
  explanation,
}: {
  isCorrect: boolean
  correctAnswerLabel: string
  explanation: string
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'motion-safe:animate-in motion-safe:fade-in motion-safe:duration-150 rounded-2xl border p-4',
        isCorrect
          ? 'border-success-border bg-success-subtle'
          : 'border-error-border bg-error-subtle',
      )}
    >
      <div className="flex items-center gap-2 font-medium">
        {isCorrect ? (
          <>
            <Check className="size-5 text-success" aria-hidden="true" />
            <span className="text-success">正解です</span>
          </>
        ) : (
          <>
            <X className="size-5 text-error" aria-hidden="true" />
            <span className="text-error">不正解です</span>
          </>
        )}
      </div>
      {!isCorrect && (
        <p className="mt-2 text-sm text-foreground">
          正解は「{correctAnswerLabel}」でした。
        </p>
      )}
      <p className="mt-2 text-sm whitespace-pre-wrap text-muted-foreground">{explanation}</p>
    </div>
  )
}
