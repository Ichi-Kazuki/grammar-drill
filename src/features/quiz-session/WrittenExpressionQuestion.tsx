import { useState } from 'react'
import type { WrittenExpressionQuestion as WrittenExpressionQuestionType } from '@/schemas/question'
import { UnderlinedSegment } from '@/features/quiz-session/UnderlinedSegment'

const HINT_SEEN_KEY = 'grammar-drill:hasSeenWrittenExpressionHint'

export function WrittenExpressionQuestion({
  question,
  selectedSegmentIndex,
  onSelect,
}: {
  question: WrittenExpressionQuestionType
  selectedSegmentIndex: 0 | 1 | 2 | 3 | undefined
  onSelect: (index: 0 | 1 | 2 | 3) => void
}) {
  // 遅延初期化で1回だけ判定・記録する(マウント時のuseEffectでsetStateすると再レンダーが余分に発生するため避ける)
  const [showHint] = useState(() => {
    const hasSeenHint = localStorage.getItem(HINT_SEEN_KEY) === '1'
    if (hasSeenHint) return false
    localStorage.setItem(HINT_SEEN_KEY, '1')
    return true
  })

  const isAnswered = selectedSegmentIndex !== undefined

  return (
    <div>
      {showHint && (
        <p className="mb-4 text-sm text-muted-foreground">
          文中の下線部をタップして誤りを選んでください
        </p>
      )}
      <p className="text-lg leading-relaxed text-foreground">
        {question.segments.map((segment, i) => {
          if (segment.kind === 'text') {
            return <span key={i}>{segment.content}</span>
          }

          const isSelected = segment.index === selectedSegmentIndex
          const isCorrectSegment = segment.index === question.correctSegmentIndex

          let state: 'default' | 'selected-correct' | 'selected-incorrect' | 'reveal-correct' | 'disabled' =
            'default'
          if (isAnswered) {
            if (isSelected) {
              state = isCorrectSegment ? 'selected-correct' : 'selected-incorrect'
            } else if (isCorrectSegment) {
              state = 'reveal-correct'
            } else {
              state = 'disabled'
            }
          }

          return (
            <UnderlinedSegment
              key={i}
              content={segment.content}
              state={state}
              onClick={() => onSelect(segment.index)}
            />
          )
        })}
      </p>
    </div>
  )
}
