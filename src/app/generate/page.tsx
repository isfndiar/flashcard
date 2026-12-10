"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowLeft, Loader2, Sparkles, Wand2 } from "lucide-react"
import { toast } from "sonner"
import { categories } from "@/lib/data"
import { addGeneratedCards } from "@/lib/cards"
import { generateCards } from "@/lib/ai"
import { useSettings } from "@/lib/use-settings"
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
import type { Flashcard } from "@/types"

export default function GeneratePage() {
  const [selected, setSelected] = useState("")
  const [count, setCount] = useState(10)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [created, setCreated] = useState<Flashcard[]>([])
  const [createdDeck, setCreatedDeck] = useState<{ name: string; slug: string } | null>(null)
  const settings = useSettings()

  const category = categories.find((item) => item.id.toString() === selected)

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    if (!category) {
      setError("Choose a category first.")
      return
    }
    if (count < 5 || count > 20) {
      setError("Card count must stay between 5 and 20.")
      return
    }

    setLoading(true)
    setError(null)
    try {
      const cards = await generateCards(category.name, count)
      const saved = addGeneratedCards(category.id, cards)
      setCreated(saved)
      setCreatedDeck({ name: category.name, slug: category.slug })
      toast.success(`${saved.length} cards added to ${category.name}`)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Generation failed.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-10 md:py-16">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        All drills
      </Link>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_0.9fr] lg:items-start">
        <Reveal>
          <p className="field-mono text-[10px] uppercase tracking-[0.24em] text-primary">
            Deck lab
          </p>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight md:text-5xl">
            Generate words on demand.
          </h1>
          <p className="mt-4 max-w-md text-base leading-relaxed text-muted-foreground">
            The local model writes a batch of cards for any topic. Cards land in this
            browser and join the deck you choose.
          </p>

          <div className="mt-8 space-y-3 border-t border-border pt-6">
            <div className="flex items-center justify-between gap-4 text-sm">
              <span className="text-muted-foreground">Endpoint</span>
              <span className="field-mono max-w-[60%] truncate text-xs">
                {settings.apiBase}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4 text-sm">
              <span className="text-muted-foreground">Model</span>
              <span className="field-mono max-w-[60%] truncate text-xs">
                {settings.modelName}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4 text-sm">
              <span className="text-muted-foreground">API key</span>
              <span className="field-mono text-xs">
                {settings.apiKey ? "Configured" : "Not set"}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4 text-sm">
              <span className="text-muted-foreground">Storage</span>
              <span className="field-mono text-xs">This browser</span>
            </div>
          </div>

          <div className="mt-6 rounded-xl border border-border bg-background/40 p-4">
            <div className="flex gap-3">
              <Wand2 className="mt-0.5 size-4 shrink-0 text-primary" />
              <p className="text-xs leading-relaxed text-muted-foreground">
                Each card needs an example sentence that contains the target word.
                Cloze and scramble only use cards that pass this check.
              </p>
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.08}>
          <form
            onSubmit={handleSubmit}
            className="glass-panel rounded-2xl border border-border p-6"
          >
            <label className="field-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
              Topic
            </label>
            <Select
              value={selected}
              onValueChange={(value) => {
                setSelected(value)
                setError(null)
                setCreated([])
                setCreatedDeck(null)
              }}
            >
              <SelectTrigger aria-label="Topic" className="mt-2 h-11 w-full bg-background/40">
                <SelectValue placeholder="Choose a category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((item) => (
                  <SelectItem key={item.id} value={item.id.toString()}>
                    <CategoryIcon slug={item.slug} className="size-4" />
                    {item.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <div className="mt-6 flex items-center justify-between">
              <label
                htmlFor="card-count"
                className="field-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground"
              >
                Cards
              </label>
              <span className="field-mono text-sm text-primary">{count}</span>
            </div>
            <input
              id="card-count"
              type="range"
              min={5}
              max={20}
              step={1}
              value={count}
              onChange={(event) => setCount(Number(event.target.value))}
              className="mt-3 w-full accent-[var(--primary)]"
            />
            <div className="mt-1 flex justify-between field-mono text-[10px] text-muted-foreground">
              <span>5</span>
              <span>20</span>
            </div>

            <Button type="submit" disabled={loading} className="mt-6 h-11 w-full">
              {loading ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Sparkles className="size-4" />
              )}
              {loading ? "Generating" : "Generate deck"}
            </Button>

            {error ? (
              <p role="alert" className="mt-4 text-xs leading-relaxed text-destructive">
                {error}
              </p>
            ) : null}

            <p className="mt-4 text-center text-[11px] leading-relaxed text-muted-foreground">
              If the request fails, check the endpoint in Settings.
            </p>
          </form>
        </Reveal>
      </div>

      {loading ? (
        <div className="mt-12 space-y-3">
          {[0, 1, 2].map((item) => (
            <div
              key={item}
              className="h-20 animate-pulse rounded-xl border border-border bg-card/40"
            />
          ))}
        </div>
      ) : null}

      {created.length > 0 && !loading ? (
        <section className="mt-14">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="field-mono text-[10px] uppercase tracking-[0.24em] text-primary">
                Added
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight">
                {created.length} new cards in {createdDeck?.name}
              </h2>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setCreated([])
                  setCreatedDeck(null)
                }}
              >
                Clear preview
              </Button>
              <Button asChild>
                <Link href={`/study/${createdDeck?.slug ?? ""}`}>Study this deck</Link>
              </Button>
            </div>
          </div>

          <div className="mt-6 divide-y divide-border rounded-2xl border border-border bg-card/40">
            {created.map((card) => (
              <div key={card.id} className="grid gap-1 p-4 sm:grid-cols-[0.8fr_1fr_1.6fr] sm:gap-4">
                <p className="font-medium">{card.english}</p>
                <p className="text-sm text-muted-foreground">{card.indonesian}</p>
                <p className="text-sm text-muted-foreground">{card.example ?? "No example"}</p>
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  )
}
