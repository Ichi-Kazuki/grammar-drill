import { createBrowserRouter } from 'react-router'
import { RootLayout } from '@/components/layout/RootLayout'
import { HomePage } from '@/routes/HomePage'
import { QuizPage } from '@/routes/QuizPage'
import { ResultPage } from '@/routes/ResultPage'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'quiz', element: <QuizPage /> },
      { path: 'result', element: <ResultPage /> },
    ],
  },
])
