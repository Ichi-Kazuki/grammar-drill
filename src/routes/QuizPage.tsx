import { useQuizSession } from '@/hooks/useQuizSession'
import { QuizProgressBar } from '@/features/quiz-session/QuizProgressBar'
import { QuestionView } from '@/features/quiz-session/QuestionView'

export function QuizPage() {
  const { total, index, currentQuestion, currentAnswer, submitAnswer, goToNext } = useQuizSession()

  if (!currentQuestion) return null

  return (
    <div>
      <QuizProgressBar current={index} total={total} />
      <div className="mx-auto max-w-2xl px-4 py-8">
        <QuestionView
          question={currentQuestion}
          currentAnswer={currentAnswer}
          onSubmit={(answer) => submitAnswer(currentQuestion.id, answer)}
          onNext={goToNext}
        />
      </div>
    </div>
  )
}
