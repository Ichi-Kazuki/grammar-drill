import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'

type SegmentState = 'default' | 'selected-correct' | 'selected-incorrect' | 'reveal-correct' | 'disabled'

export function UnderlinedSegment({
  content,
  state,
  onClick,
}: {
  content: string
  state: SegmentState
  onClick: () => void
}) {
  const isDisabled = state === 'disabled' || state === 'reveal-correct'

  return (
    <span className="relative inline-block">
      {state === 'reveal-correct' && (
        <Check
          className="absolute -top-4 left-1/2 size-3.5 -translate-x-1/2 text-success"
          aria-hidden="true"
        />
      )}
      <button
        type="button"
        disabled={isDisabled}
        onClick={onClick}
        className={cn(
          'inline rounded-md border border-transparent px-0.5 py-0.5 underline decoration-2 underline-offset-2 transition-colors',
          state === 'default' && 'cursor-pointer bg-accent/50 hover:border-primary hover:bg-accent',
          state === 'selected-correct' && 'border-success bg-success-subtle text-success',
          state === 'selected-incorrect' && 'border-error bg-error-subtle text-error',
          state === 'reveal-correct' && 'border-success border-dashed pointer-events-none',
          state === 'disabled' && 'pointer-events-none cursor-default opacity-50',
        )}
      >
        {content}
      </button>
    </span>
  )
}
