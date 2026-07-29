import { useEffect } from 'react'
import { useNavigate } from 'react-router'
import { useQuizStore } from '@/state/quizStore'
import { getQuestionById } from '@/lib/questionBank'

export function useQuizSession() {
  const navigate = useNavigate()
  const status = useQuizStore((state) => state.status)
  const questionIds = useQuizStore((state) => state.questionIds)
  const currentIndex = useQuizStore((state) => state.currentIndex)
  const answers = useQuizStore((state) => state.answers)
  const submitAnswer = useQuizStore((state) => state.submitAnswer)
  const goToNext = useQuizStore((state) => state.goToNext)

  useEffect(() => {
    if (status === 'idle') {
      navigate('/', { replace: true })
    } else if (status === 'finished') {
      navigate('/result', { replace: true })
    }
  }, [status, navigate])

  const currentQuestionId = questionIds[currentIndex]
  const currentQuestion = currentQuestionId ? getQuestionById(currentQuestionId) : undefined
  const currentAnswer = currentQuestionId
    ? answers.find((record) => record.questionId === currentQuestionId)
    : undefined

  return {
    status,
    total: questionIds.length,
    index: currentIndex,
    currentQuestion,
    currentAnswer,
    submitAnswer,
    goToNext,
  }
}
