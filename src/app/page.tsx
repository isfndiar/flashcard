"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { ArrowDown, ArrowUpRight, Sparkles } from "lucide-react"
import { CategoryIcon } from "@/components/category-icon"
import { CountUp } from "@/components/count-up"
import { FlipCard } from "@/components/flip-card"
import { LandingDrills } from "@/components/landing-drills"
import { Reveal } from "@/components/reveal"
import { SlideRows } from "@/components/slide-rows"
import { Button } from "@/components/ui/button"
import { flashcards } from "@/lib/data"
import { getCategoriesWithCount } from "@/lib/cards"
import { DRILLS } from "@/lib/landing"
import { useGeneratedCards } from "@/lib/use-generated-cards"

function DeckPreview({ generated, count }: { generated: number; count: number }) {
  const [flipped, setFlipped] = useState(false)
  const card = flashcards[0]

  return (
    <div className="border border-border bg-card">
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <span className="field-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
          Deck preview
        </span>
        <span className="field-mono text-[10px] uppercase tracking-[0.18em] text-primary">
          Food & Drink
        </span>
      </div>

      <div className="p-4 sm:p-6">
        <FlipCard
          flipped={flipped}
          onFlip={() => setFlipped((value) => !value)}
          label="Preview flashcard"
          className="rounded-none"
          front={
            <div className="flex min-h-64 flex-col justify-between bg-foreground p-6 text-background">
              <div className="flex items-center justify-between field-mono text-[10px] uppercase tracking-[0.18em] text-background/70">
                <span>English</span>
                <span>01</span>
              </div>
              <div>
                <p className="text-4xl font-semibold tracking-tight sm:text-5xl">
                  {card.english}
                </p>
                <p className="mt-4 field-mono text-[10px] uppercase tracking-[0.18em] text-background/70">
                  Tap to reveal
                </p>
              </div>
            </div>
          }
          back={
            <div className="flex min-h-64 flex-col justify-between bg-primary p-6 text-primary-foreground">
              <div className="flex items-center justify-between field-mono text-[10px] uppercase tracking-[0.18em] text-primary-foreground/80">
                <span>Indonesian</span>
                <span>01</span>
              </div>
              <div>
                <p className="text-3xl font-semibold tracking-tight sm:text-4xl">
                  {card.indonesian}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-primary-foreground/80">
                  {card.example}
                </p>
                <p className="mt-4 field-mono text-[10px] uppercase tracking-[0.18em] text-primary-foreground/80">
                  Tap to flip back
                </p>
              </div>
            </div>
          }
        />
      </div>

      <div className="grid grid-cols-2 border-t border-border">
        <div className="border-r border-border px-4 py-3">
          <p className="field-mono text-sm font-medium">{count} cards</p>
          <p className="mt-0.5 text-[11px] text-muted-foreground">in this deck</p>
        </div>
        <div className="px-4 py-3">
          <p className="field-mono text-sm font-medium">Click / Space</p>
          <p className="mt-0.5 text-[11px] text-muted-foreground">
            {generated > 0 ? `${generated} AI cards added` : "No AI cards yet"}
          </p>
        </div>
      </div>
    </div>
  )
}

export default function Home() {
  const generatedCards = useGeneratedCards()
  const decks = useMemo(
    () => getCategoriesWithCount(generatedCards),
    [generatedCards]
  )
  const generated = generatedCards.length
  const totalCards = decks.reduce((total, deck) => total + deck.count, 0)

  return (
    <div>
      <section className="border-b border-border">
        <div className="mx-auto max-w-7xl px-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border py-3 field-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
            <span>Flashcard / Vol. 01</span>
            <span className="hidden sm:inline">English to Indonesian</span>
            <span className="text-primary">Local model via 9Router</span>
          </div>

          <div className="grid gap-12 py-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:py-20">
            <div>
              <Reveal>
                <p className="field-mono text-[10px] uppercase tracking-[0.24em] text-primary">
                  English vocabulary trainer
                </p>
              </Reveal>
              <Reveal delay={0.05}>
                <h1 className="mt-6 text-[clamp(3.5rem,9vw,7.5rem)] font-semibold leading-[0.86] tracking-[-0.06em]">
                  Learn it.
                  <br />
                  <span className="text-primary">Keep it.</span>
                </h1>
              </Reveal>
              <Reveal delay={0.1}>
                <p className="mt-8 max-w-md text-base leading-relaxed text-muted-foreground">
                  Ten decks, four drills, and a local model. Build recall with
                  repetition, not passive scrolling.
                </p>
              </Reveal>
              <Reveal delay={0.15}>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Button asChild size="lg" className="h-12 rounded-none px-6">
                    <Link href="#decks">
                      Browse decks
                      <ArrowDown className="size-4" />
                    </Link>
                  </Button>
                  <Button
                    asChild
                    size="lg"
                    variant="outline"
                    className="h-12 rounded-none px-6"
                  >
                    <Link href="/test">Start a drill</Link>
                  </Button>
                </div>
              </Reveal>

              <Reveal delay={0.2}>
                <dl className="mt-12 grid grid-cols-3 border-t border-border">
                  <div className="border-r border-border py-5 pr-4">
                    <dd className="field-mono text-3xl font-semibold">
                      <CountUp value={totalCards} />
                    </dd>
                    <dt className="mt-1 field-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                      Words
                    </dt>
                  </div>
                  <div className="border-r border-border px-4 py-5">
                    <dd className="field-mono text-3xl font-semibold">
                      <CountUp value={decks.length} />
                    </dd>
                    <dt className="mt-1 field-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                      Decks
                    </dt>
                  </div>
                  <div className="py-5 pl-4">
                    <dd className="field-mono text-3xl font-semibold">
                      <CountUp value={DRILLS.length} />
                    </dd>
                    <dt className="mt-1 field-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                      Drills
                    </dt>
                  </div>
                </dl>
              </Reveal>
            </div>

            <Reveal delay={0.1}>
              <DeckPreview
                generated={generated}
                count={decks.find((deck) => deck.slug === "food-drink")?.count ?? 0}
              />
            </Reveal>
          </div>
        </div>
      </section>

      <LandingDrills />

      <section id="decks" className="scroll-mt-16 border-b border-border">
        <div className="mx-auto max-w-7xl px-5 py-16 md:py-24">
          <Reveal>
            <div className="flex flex-wrap items-end justify-between gap-6 border-b border-border pb-8">
              <div>
                <p className="field-mono text-[10px] uppercase tracking-[0.24em] text-primary">
                  03 / Decks
                </p>
                <h2 className="mt-3 text-3xl font-semibold tracking-tight md:text-5xl">
                  Pick a starting point.
                </h2>
              </div>
              <p className="field-mono text-xs text-muted-foreground">
                {totalCards} cards
              </p>
            </div>
          </Reveal>

          <SlideRows className="grid border-l border-t border-border sm:grid-cols-2">
              {decks.map((deck, index) => (
                <Link
                  key={deck.id}
                  href={`/study/${deck.slug}`}
                  className="group flex items-center justify-between gap-4 border-b border-r border-border px-5 py-4 transition-colors duration-150 hover:bg-foreground hover:text-background"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="field-mono text-[10px] text-muted-foreground group-hover:text-background/70">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <CategoryIcon
                      slug={deck.slug}
                      className="size-4 shrink-0 text-primary group-hover:text-background"
                    />
                    <span className="truncate font-medium">{deck.name}</span>
                  </div>
                  <div className="flex shrink-0 items-center gap-4">
                    <span className="field-mono text-[11px] text-muted-foreground group-hover:text-background/70">
                      {deck.count}
                    </span>
                    <ArrowUpRight className="size-4 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </div>
                </Link>
              ))}
          </SlideRows>
        </div>
      </section>

      <section className="bg-primary text-primary-foreground">
        <div className="mx-auto grid max-w-7xl gap-8 px-5 py-16 md:grid-cols-[1fr_auto] md:items-end md:py-24">
          <Reveal>
            <p className="field-mono text-[10px] uppercase tracking-[0.24em] text-primary-foreground/80">
              04 / Deck lab
            </p>
            <h2 className="mt-4 max-w-2xl text-4xl font-semibold leading-[0.95] tracking-[-0.04em] md:text-6xl">
              Generate the words you need.
            </h2>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-primary-foreground/80">
              Point Flashcard at your local model and build a deck for any topic.
              The cards stay in this browser.
            </p>
          </Reveal>
          <Reveal delay={0.05}>
            <Button
              asChild
              size="lg"
              className="h-12 rounded-none bg-foreground px-6 text-background hover:bg-foreground/90"
            >
              <Link href="/generate">
                Open deck lab
                <Sparkles className="size-4" />
              </Link>
            </Button>
          </Reveal>
        </div>
      </section>
    </div>
  )
}
