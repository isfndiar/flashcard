"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react"
import gsap from "gsap"
import { categories } from "@/lib/data"
import { getCardsByCategorySlug } from "@/lib/cards"
import { useGeneratedCards } from "@/lib/use-generated-cards"
import { Button } from "@/components/ui/button"
import { FlipCard } from "@/components/flip-card"
import { ProgressBar } from "@/components/progress-bar"
import type { Flashcard } from "@/types"

export default function StudyPage() {
  const { slug } = useParams<{ slug: string }>()
  const generatedCards = useGeneratedCards()
  const cards = useMemo(
    () => getCardsByCategorySlug(slug, generatedCards),
    [generatedCards, slug]
  )
  const category = categories.find((item) => item.slug === slug)

  if (cards.length === 0) {
    return (
      <div className="mx-auto w-full max-w-xl px-5 py-20 text-center">
        <p className="field-mono text-[10px] uppercase tracking-[0.24em] text-primary">
          Empty deck
        </p>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight">No cards here yet.</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          This deck has no cards. Return to the deck list and pick another one.
        </p>
        <Button asChild className="mt-6">
          <Link href="/">
            <ArrowLeft className="size-4" />
            Back to decks
          </Link>
        </Button>
      </div>
    )
  }

  return (
    <StudySession
      key={slug}
      cards={cards}
      title={category?.name ?? slug}
    />
  )
}

function StudySession({ cards, title }: { cards: Flashcard[]; title: string }) {
  const [index, setIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const cardRef = useRef<HTMLDivElement>(null)
  const safeIndex = Math.min(index, cards.length - 1)
  const card = cards[safeIndex]

  useEffect(() => {
    if (!cardRef.current) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const tween = gsap.fromTo(
      cardRef.current,
      { autoAlpha: 0, x: 28 },
      { autoAlpha: 1, x: 0, duration: 0.45, ease: "power2.out", clearProps: "transform" }
    )
    return () => {
      tween.kill()
    }
  }, [safeIndex])

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "ArrowLeft") {
        setFlipped(false)
        setIndex((value) => Math.max(0, value - 1))
      }
      if (event.key === "ArrowRight") {
        setFlipped(false)
        setIndex((value) => Math.min(cards.length - 1, value + 1))
      }
      if (event.code === "Space") {
        if (event.target instanceof HTMLElement && event.target.closest("button")) {
          return
        }
        event.preventDefault()
        setFlipped((value) => !value)
      }
    }

    window.addEventListener("keydown", onKeyDown)
    return () => {
      window.removeEventListener("keydown", onKeyDown)
    }
  }, [cards.length])

  const progress = ((safeIndex + 1) / cards.length) * 100

  return (
    <div className="mx-auto w-full max-w-3xl px-5 py-8 md:py-12">
      <h1 className="sr-only">{title} study deck</h1>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Decks
        </Link>
        <p className="field-mono text-[10px] uppercase tracking-[0.2em] text-primary">
          {title}
        </p>
        <p className="field-mono text-xs text-muted-foreground">
          {safeIndex + 1} / {cards.length}
        </p>
      </div>

      <div className="mt-4">
        <ProgressBar value={progress} />
      </div>

      <div ref={cardRef} className="mt-8">
        <FlipCard
          flipped={flipped}
          onFlip={() => setFlipped((value) => !value)}
          label={`${card.english} flashcard`}
          front={
            <div className="flex min-h-[22rem] flex-col justify-between rounded-2xl border border-border bg-card/70 p-6 md:p-10">
              <div className="flex items-center justify-between">
                <span className="field-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                  English
                </span>
                <span className="field-mono text-[10px] text-muted-foreground">
                  {String(safeIndex + 1).padStart(2, "0")}
                </span>
              </div>
              <p className="text-center text-4xl font-semibold tracking-tight md:text-5xl">
                {card.english}
              </p>
              <p className="text-center text-[11px] text-muted-foreground">
                Tap the card or press Space to reveal
              </p>
            </div>
          }
          back={
            <div className="flex min-h-[22rem] flex-col justify-between rounded-2xl border border-primary/20 bg-card/80 p-6 md:p-10">
              <div className="flex items-center justify-between">
                <span className="field-mono text-[10px] uppercase tracking-[0.2em] text-primary">
                  Indonesian
                </span>
                <span className="field-mono text-[10px] text-muted-foreground">
                  {String(safeIndex + 1).padStart(2, "0")}
                </span>
              </div>
              <div className="text-center">
                <p className="text-3xl font-semibold tracking-tight md:text-4xl">
                  {card.indonesian}
                </p>
                {card.example ? (
                  <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-muted-foreground">
                    {card.example}
                  </p>
                ) : null}
                {card.indonesianExample ? (
                  <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-muted-foreground/70">
                    {card.indonesianExample}
                  </p>
                ) : null}
              </div>
              <p className="text-center text-[11px] text-muted-foreground">
                Tap the card or press Space to flip back
              </p>
            </div>
          }
        />
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Button
          variant="outline"
          onClick={() => {
            setFlipped(false)
            setIndex((value) => Math.max(0, value - 1))
          }}
          disabled={safeIndex === 0}
          className="h-10"
        >
          <ChevronLeft className="size-4" />
          Previous
        </Button>
        <Button
          variant="outline"
          onClick={() => {
            setFlipped(false)
            setIndex((value) => Math.min(cards.length - 1, value + 1))
          }}
          disabled={safeIndex === cards.length - 1}
          className="h-10"
        >
          Next
          <ChevronRight className="size-4" />
        </Button>
      </div>

      <p className="mt-5 text-center field-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
        Left and right arrows navigate. Space flips.
      </p>
    </div>
  )
}
