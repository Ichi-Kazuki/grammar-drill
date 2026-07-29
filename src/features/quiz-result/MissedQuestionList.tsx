import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import type { AttemptRecord } from '@/schemas/storage'
import { getQuestionById } from '@/lib/questionBank'
import { cn } from '@/lib/utils'

function summarize(questionId: string): string {
  const question = getQuestionById(questionId)
  if (!question) return questionId
  if (question.type === 'structure') return question.sentenceWithBlank
  return question.segments.map((s) => s.content).join('')
}

export function MissedQuestionList({ missed }: { missed: AttemptRecord[] }) {
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set())

  function toggle(questionId: string) {
    setExpandedIds((prev) => {
      const next = new Set(prev)
      if (next.has(questionId)) next.delete(questionId)
      else next.add(questionId)
      return next
    })
  }

  if (missed.length === 0) {
    return (
      <p className="text-center text-base text-foreground">
        間違えた問題はありませんでした 🎉
      </p>
    )
  }

  return (
    <div>
      <h2 className="text-base font-medium text-foreground">間違えた問題 ({missed.length}問)</h2>
      <ul className="mt-3 flex flex-col gap-2">
        {missed.map((record, i) => {
          const question = getQuestionById(record.questionId)
          const isExpanded = expandedIds.has(record.questionId)

          return (
            <li key={record.questionId} className="rounded-xl border border-border bg-card">
              <button
                type="button"
                onClick={() => toggle(record.questionId)}
                className="flex min-h-11 w-full items-start justify-between gap-3 p-4 text-left"
                aria-expanded={isExpanded}
              >
                <span className="text-sm text-foreground">
                  <span className="font-medium">Q{i + 1}: </span>
                  {summarize(record.questionId)}
                </span>
                <ChevronDown
                  className={cn(
                    'mt-0.5 size-4 shrink-0 text-muted-foreground transition-transform motion-safe:duration-150',
                    isExpanded && 'rotate-180',
                  )}
                  aria-hidden="true"
                />
              </button>
              {isExpanded && question && (
                <p className="px-4 pb-4 text-sm whitespace-pre-wrap text-muted-foreground">
                  {question.explanation}
                </p>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
