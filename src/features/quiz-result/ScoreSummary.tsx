export function ScoreSummary({ correct, total }: { correct: number; total: number }) {
  const percentage = total > 0 ? Math.round((correct / total) * 100) : 0

  return (
    <div className="text-center">
      <h1 className="font-display text-2xl font-bold text-foreground">セット終了!</h1>
      <p className="mt-2 text-xl text-foreground tabular-nums">
        {correct} / {total} 正解 ({percentage}%)
      </p>
    </div>
  )
}
