"use client"

import { FlipCard } from "@/components/flip-card"
import type { Flashcard } from "@/types"

export function QuizCard({
  card,
  flipped,
  onFlip,
  onFlipComplete,
  disabled,
  position,
}: {
  card: Flashcard
  flipped: boolean
  onFlip: () => void
  onFlipComplete?: () => void
  disabled?: boolean
  position: string
}) {
  return (
    <FlipCard
      flipped={flipped}
      onFlip={onFlip}
      onFlipComplete={onFlipComplete}
      disabled={disabled}
      label={`${card.english} flashcard`}
      front={
        <div className="flex min-h-[20rem] flex-col justify-between rounded-2xl border border-border bg-card/70 p-6 md:p-10">
          <div className="flex items-center justify-between">
            <span className="field-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
              English
            </span>
            <span className="field-mono text-[10px] text-muted-foreground">{position}</span>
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
        <div className="flex min-h-[20rem] flex-col justify-between rounded-2xl border border-primary/20 bg-card/80 p-6 md:p-10">
          <div className="flex items-center justify-between">
            <span className="field-mono text-[10px] uppercase tracking-[0.2em] text-primary">
              Indonesian
            </span>
            <span className="field-mono text-[10px] text-muted-foreground">{position}</span>
          </div>
          <div className="text-center">
            <p className="text-3xl font-semibold tracking-tight md:text-4xl">{card.indonesian}</p>
            {card.example ? (
              <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-muted-foreground">
                {card.example}
              </p>
            ) : null}
          </div>
          <p className="text-center text-[11px] text-muted-foreground">
            Tap the card or press Space to flip back
          </p>
        </div>
      }
    />
  )
}
