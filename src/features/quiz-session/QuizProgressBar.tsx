import { Progress } from '@/components/ui/progress'

export function QuizProgressBar({ current, total }: { current: number; total: number }) {
  const value = total > 0 ? ((current + 1) / total) * 100 : 0

  return (
    <div className="sticky top-[57px] z-10 border-b border-border bg-background/95 px-4 py-3 backdrop-blur">
      <div className="mx-auto flex max-w-2xl items-center gap-3">
        <Progress value={value} className="h-2 bg-accent [&>div]:bg-primary" />
        <span className="shrink-0 text-sm text-muted-foreground tabular-nums">
          {Math.min(current + 1, total)} / {total}
        </span>
      </div>
    </div>
  )
}
