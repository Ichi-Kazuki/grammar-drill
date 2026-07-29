import { Button } from '@/components/ui/button'

export function ReviewSetButton({ onClick }: { onClick: () => void }) {
  return (
    <Button
      type="button"
      size="lg"
      onClick={onClick}
      className="w-full rounded-xl bg-primary py-6 text-base font-medium text-primary-foreground hover:bg-accent-hover active:translate-y-0 active:bg-accent-active"
    >
      間違えた問題だけ復習する
    </Button>
  )
}
