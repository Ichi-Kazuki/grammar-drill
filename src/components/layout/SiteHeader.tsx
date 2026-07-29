import { BookOpen } from 'lucide-react'
import { Link } from 'react-router'

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-10 border-b border-border bg-background/95 backdrop-blur">
      <div className="mx-auto flex max-w-2xl items-center px-4 py-3">
        <Link
          to="/"
          className="flex items-center gap-2 rounded-lg text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <BookOpen className="size-5 text-primary" strokeWidth={1.75} aria-hidden="true" />
          <span className="font-display text-lg font-medium">Grammar Drill</span>
        </Link>
      </div>
    </header>
  )
}
