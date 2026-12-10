import Link from "next/link"
import { ArrowLeft, Play } from "lucide-react"
import { categories } from "@/lib/data"
import { CategoryIcon } from "@/components/category-icon"
import { Reveal } from "@/components/reveal"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export function ModeSetup({
  eyebrow,
  title,
  description,
  steps,
  selected,
  onSelect,
  onStart,
  startLabel,
  error,
  children,
}: {
  eyebrow: string
  title: string
  description: string
  steps: string[]
  selected: string
  onSelect: (value: string) => void
  onStart: () => void
  startLabel: string
  error?: string | null
  children?: React.ReactNode
}) {
  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-10 md:py-16">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        All drills
      </Link>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
        <Reveal>
          <p className="field-mono text-[10px] uppercase tracking-[0.24em] text-primary">
            {eyebrow}
          </p>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight md:text-5xl">{title}</h1>
          <p className="mt-4 max-w-md text-base leading-relaxed text-muted-foreground">
            {description}
          </p>

          <ol className="mt-8 space-y-3 border-t border-border pt-6">
            {steps.map((step, index) => (
              <li key={step} className="flex gap-3 text-sm">
                <span className="field-mono pt-0.5 text-[11px] text-primary">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="text-muted-foreground">{step}</span>
              </li>
            ))}
          </ol>
        </Reveal>

        <Reveal delay={0.08}>
          <div className="glass-panel rounded-2xl border border-border p-6">
            <label className="field-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
              Deck
            </label>
            <Select value={selected} onValueChange={onSelect}>
              <SelectTrigger aria-label="Deck" className="mt-2 h-11 w-full bg-background/40">
                <SelectValue placeholder="Choose a deck" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All categories</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={category.slug}>
                    <CategoryIcon slug={category.slug} className="size-4" />
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Button
              onClick={onStart}
              disabled={!selected}
              className="mt-6 h-11 w-full"
            >
              {startLabel}
              <Play className="size-4" />
            </Button>

            {error ? (
              <p role="alert" className="mt-4 text-xs text-destructive">
                {error}
              </p>
            ) : null}

            <p className="mt-4 text-center text-[11px] leading-relaxed text-muted-foreground">
              Cards shuffle every session. Your progress stays in this tab.
            </p>

            {children}
          </div>
        </Reveal>
      </div>
    </div>
  )
}
