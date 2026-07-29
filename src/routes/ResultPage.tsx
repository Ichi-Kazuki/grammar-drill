import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router'
import { useQuizStore } from '@/state/quizStore'
import { useProgressStore } from '@/state/progressStore'
import { ScoreSummary } from '@/features/quiz-result/ScoreSummary'
import { MissedQuestionList } from '@/features/quiz-result/MissedQuestionList'
import { ReviewSetButton } from '@/features/quiz-result/ReviewSetButton'
import { Button } from '@/components/ui/button'

export function ResultPage() {
  const navigate = useNavigate()
  const status = useQuizStore((state) => state.status)
  const answers = useQuizStore((state) => state.answers)
  const startSet = useQuizStore((state) => state.startSet)
  const recordAttempt = useProgressStore((state) => state.recordAttempt)

  // React StrictModeでのuseEffect二重実行、および再レンダーに対して安全にするためのガード(PLAN.md 2-3参照)
  const recordedRef = useRef(false)

  useEffect(() => {
    if (status !== 'finished') {
      navigate('/', { replace: true })
      return
    }
    if (!recordedRef.current) {
      recordedRef.current = true
      recordAttempt(answers)
    }
  }, [status, answers, recordAttempt, navigate])

  if (status !== 'finished') return null

  const correctCount = answers.filter((a) => a.isCorrect).length
  const missed = answers.filter((a) => !a.isCorrect)

  function handleReview() {
    startSet(
      missed.map((a) => a.questionId),
      'review',
    )
    navigate('/quiz')
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <div className="flex flex-col gap-8">
        <ScoreSummary correct={correctCount} total={answers.length} />

        <MissedQuestionList missed={missed} />

        <div className="flex flex-col gap-3">
          {missed.length > 0 && <ReviewSetButton onClick={handleReview} />}
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={() => navigate('/')}
            className="w-full rounded-xl py-6 text-base font-medium"
          >
            新しいセットを始める
          </Button>
        </div>
      </div>
    </div>
  )
}
