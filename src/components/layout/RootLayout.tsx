import { Outlet, useBlocker } from 'react-router'
import { SiteHeader } from '@/components/layout/SiteHeader'
import { SiteFooter } from '@/components/layout/SiteFooter'
import { useQuizStore } from '@/state/quizStore'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'

export function RootLayout() {
  const status = useQuizStore((state) => state.status)
  const answerCount = useQuizStore((state) => state.answers.length)

  // PLAN.md 2-3: セット進行中(回答済み1問以上)にヘッダーロゴ/ブラウザバックで離脱しようとした場合に確認する。
  const isSetInProgress = status === 'in-progress' && answerCount > 0
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      isSetInProgress &&
      currentLocation.pathname !== nextLocation.pathname &&
      // セット完了時のQuizPage→ResultPage自動遷移は「離脱」ではないため、常に許可する
      // (goToNext()によるstatus更新とこのブロッカー条件の再評価がuseEffectのコミット順序上
      // 一瞬ズレることがあり、pathnameで明示的に除外しないと誤って離脱確認が出てしまう)
      nextLocation.pathname !== '/result',
  )

  return (
    <div className="flex min-h-svh flex-col bg-background text-foreground">
      <SiteHeader />
      <main className="flex-1">
        <Outlet />
      </main>
      <SiteFooter />

      <AlertDialog
        open={blocker.state === 'blocked'}
        onOpenChange={(open) => {
          if (!open) blocker.reset?.()
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>セットを中断しますか?</AlertDialogTitle>
            <AlertDialogDescription>
              このセットの進行状況は保存されません。中断しますか?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => blocker.reset?.()}>戻る</AlertDialogCancel>
            <AlertDialogAction onClick={() => blocker.proceed?.()}>中断する</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
