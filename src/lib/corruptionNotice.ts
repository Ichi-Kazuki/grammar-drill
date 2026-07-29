// PLAN.md 1-5: localStorageデータ破損からのフォールバック発生を、HomePageで一度だけ警告表示するためのマーカー。
// progressStateSchema とは無関係な単純な文字列キーなので Zod 検証の対象外でよい。
const NOTICE_KEY = 'grammar-drill:progress-corrupted-notice'

export function markProgressCorrupted(): void {
  try {
    localStorage.setItem(NOTICE_KEY, '1')
  } catch {
    // localStorageが使用不可(プライベートモード等)の場合は無視する
  }
}

export function consumeProgressCorruptedNotice(): boolean {
  try {
    const wasCorrupted = localStorage.getItem(NOTICE_KEY) === '1'
    if (wasCorrupted) localStorage.removeItem(NOTICE_KEY)
    return wasCorrupted
  } catch {
    return false
  }
}
