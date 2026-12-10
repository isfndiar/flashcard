import Link from "next/link"

export function SiteFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-8 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <p className="field-mono uppercase tracking-[0.14em]">
          English vocabulary, repeated until it stays.
        </p>
        <div className="flex items-center gap-5 field-mono uppercase tracking-[0.14em]">
          <Link href="/generate" className="transition-colors hover:text-primary">
            Generate
          </Link>
          <Link href="/test" className="transition-colors hover:text-primary">
            Test
          </Link>
          <span>Local model via 9Router</span>
        </div>
      </div>
    </footer>
  )
}
