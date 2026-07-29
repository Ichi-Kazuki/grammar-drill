import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Coffee, Leaf, NotebookPen, TriangleAlert } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { SetLengthSelector } from '@/features/quiz-setup/SetLengthSelector'
import { useQuizStore } from '@/state/quizStore'
import { useProgressStore } from '@/state/progressStore'
import { questionBankLoadFailed, questions } from '@/lib/questionBank'
import { pickRandomSet } from '@/lib/shuffle'
import { consumeProgressCorruptedNotice } from '@/lib/corruptionNotice'

export function HomePage() {
  const navigate = useNavigate()
  const startSet = useQuizStore((state) => state.startSet)
  const stats = useProgressStore((state) => state.stats)
  const [setLength, setSetLength] = useState(10)
  // 遅延初期化で1回だけ判定する(マウント後のuseEffectでsetStateすると再レンダーが余分に発生するため避ける)
  const [showCorruptedNotice] = useState(() => consumeProgressCorruptedNotice())

  const hasStats = stats.totalAttempts > 0
  const correctRate = hasStats ? Math.round((stats.totalCorrect / stats.totalAttempts) * 100) : 0

  function handleStart() {
    const ids = pickRandomSet(
      questions.map((q) => q.id),
      setLength,
    )
    startSet(ids, 'normal')
    navigate('/quiz')
  }

  return (
    <div className="relative mx-auto max-w-2xl overflow-hidden px-4 py-12">
      <NotebookPen
        className="pointer-events-none absolute -top-2 -right-6 size-28 text-primary/10"
        strokeWidth={1}
        aria-hidden="true"
      />
      <Coffee
        className="pointer-events-none absolute top-40 -left-8 size-24 text-primary/10"
        strokeWidth={1}
        aria-hidden="true"
      />
      <Leaf
        className="pointer-events-none absolute bottom-0 right-0 size-24 text-primary/10"
        strokeWidth={1}
        aria-hidden="true"
      />

      <div className="relative flex flex-col gap-8">
        <div className="text-center">
          <h1 className="font-display text-3xl font-bold text-foreground text-balance">
            Small steps, better grammar.
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">毎日の積み重ねが、力になる。</p>
        </div>

        {showCorruptedNotice && (
          <div
            role="status"
            className="flex items-start gap-2 rounded-2xl border border-warning/30 bg-warning-subtle p-4 text-sm text-foreground"
          >
            <TriangleAlert className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden="true" />
            <p>保存されていた学習履歴の読み込みに失敗したため、リセットしました。</p>
          </div>
        )}

        <div className="rounded-2xl border border-border bg-card p-6 shadow-[0_2px_8px_rgba(39,38,46,0.06)]">
          {questionBankLoadFailed ? (
            <div className="flex items-start gap-2 rounded-xl border border-warning/30 bg-warning-subtle p-4 text-sm text-foreground">
              <TriangleAlert className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden="true" />
              <p>問題データの読み込みに失敗しました。ページを再読み込みしてください。</p>
            </div>
          ) : (
            <SetLengthSelector value={setLength} onChange={setSetLength} />
          )}

          <Button
            type="button"
            size="lg"
            disabled={questionBankLoadFailed}
            onClick={handleStart}
            className="mt-6 w-full rounded-xl bg-primary py-6 text-base font-medium text-primary-foreground hover:bg-accent-hover active:translate-y-0 active:bg-accent-active disabled:bg-disabled-bg disabled:text-disabled-text"
          >
            セットを始める
          </Button>

          {hasStats && (
            <p className="mt-4 text-center text-sm text-muted-foreground">
              累計正答率: {correctRate}%
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
