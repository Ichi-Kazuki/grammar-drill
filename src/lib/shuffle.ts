// Fisher-Yates shuffle. i/j は常に 0..result.length-1 の範囲内なのでインデックスアクセスは
// 必ず値を返すが、noUncheckedIndexedAccess の型上は T | undefined になるため非nullアサーションで明示する。
export function shuffleArray<T>(items: readonly T[]): T[] {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const temp = result[i]!
    result[i] = result[j]!
    result[j] = temp
  }
  return result
}

export function pickRandomSet<T>(items: readonly T[], count: number): T[] {
  return shuffleArray(items).slice(0, Math.min(count, items.length))
}
