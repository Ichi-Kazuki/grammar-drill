import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { cn } from '@/lib/utils'

const SET_LENGTH_OPTIONS = [5, 10, 20] as const

export function SetLengthSelector({
  value,
  onChange,
}: {
  value: number
  onChange: (value: number) => void
}) {
  return (
    <div>
      <p className="mb-3 text-sm font-medium text-foreground">出題数を選んでください</p>
      <RadioGroup
        value={String(value)}
        onValueChange={(next) => onChange(Number(next))}
        className="grid grid-cols-3 gap-3"
      >
        {SET_LENGTH_OPTIONS.map((count) => (
          <label
            key={count}
            htmlFor={`set-length-${count}`}
            className={cn(
              'flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-border bg-card px-4 py-3 text-sm font-medium transition-colors',
              'hover:border-primary/50 hover:bg-accent',
              value === count && 'border-primary bg-accent text-accent-foreground',
            )}
          >
            <RadioGroupItem value={String(count)} id={`set-length-${count}`} />
            {count}問
          </label>
        ))}
      </RadioGroup>
    </div>
  )
}
