"use client"

import { useEffect, useRef, useState } from "react"
import { Check, X } from "lucide-react"
import { getAllCards, getCardsByCategorySlug } from "@/lib/cards"
import { shuffle } from "@/lib/utils"
import { ModeSetup } from "@/components/mode-setup"
import { QuizCard } from "@/components/quiz-card"
import { ResultPanel } from "@/components/result-panel"
import { SessionHeader } from "@/components/session-header"
import { Button } from "@/components/ui/button"
import type { Flashcard } from "@/types"

export default function TestPage() {
  const [selected, setSelected] = useState("")
  const [queue, setQueue] = useState<Flashcard[]>([])
  const [started, setStarted] = useState(false)
  const [completed, setCompleted] = useState(false)
  const [flipped, setFlipped] = useState(false)
  const [animating, setAnimating] = useState(false)
  const [remembered, setRemembered] = useState(0)
  const [missed, setMissed] = useState(0)
  const [total, setTotal] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const timer = useRef<number | null>(null)
  const advance = useRef<(() => void) | null>(null)

  useEffect(() => {
    return () => {
      if (timer.current) window.clearTimeout(timer.current)
      advance.current = null
    }
  }, [])

  function handleFlipComplete() {
    const next = advance.current
    if (!next) return
    advance.current = null
    next()
  }

  function startSession() {
    const cards = selected === "all" ? getAllCards() : getCardsByCategorySlug(selected)
    if (cards.length === 0) {
      setError("This deck has no cards yet. Pick another deck.")
      return
    }
    setError(null)
    advance.current = null
    setQueue(shuffle(cards))
    setTotal(cards.length)
    setRemembered(0)
    setMissed(0)
    setFlipped(false)
    setAnimating(false)
    setCompleted(false)
    setStarted(true)
  }

  function exitSession() {
    if (timer.current) window.clearTimeout(timer.current)
    advance.current = null
    setStarted(false)
    setCompleted(false)
    setQueue([])
    setFlipped(false)
    setAnimating(false)
  }

  function answer(known: boolean) {
    if (animating || queue.length === 0) return
    const current = queue[0]
    const delay = 1000
    setAnimating(true)
    setFlipped(true)
    timer.current = window.setTimeout(() => {
      advance.current = () => {
        if (known) {
          const rest = queue.slice(1)
          setRemembered((value) => value + 1)
          setQueue(rest)
          if (rest.length === 0) setCompleted(true)
        } else {
          setMissed((value) => value + 1)
          setQueue([...queue.slice(1), current])
        }
        setAnimating(false)
      }
      setFlipped(false)
    }, delay)
  }

  useEffect(() => {
    if (!started || completed || animating) return
    function onKeyDown(event: KeyboardEvent) {
      if (event.code !== "Space") return
      if (event.target instanceof HTMLElement && event.target.closest("button")) {
        return
      }
      event.preventDefault()
      setFlipped((value) => !value)
    }
    window.addEventListener("keydown", onKeyDown)
    return () => {
      window.removeEventListener("keydown", onKeyDown)
    }
  }, [animating, completed, started])

  if (!started) {
    return (
      <ModeSetup
        eyebrow="Drill 01"
        title="Test until it sticks."
        description="Clear a deck one card at a time. Remembered cards leave the queue. Unknown cards return to the back."
        steps={[
          "Choose one deck or all cards.",
          "Reveal the answer, then grade yourself.",
          "Remember removes the card from the queue.",
          "Don't know sends it to the back.",
        ]}
        selected={selected}
        onSelect={(value) => {
          setSelected(value)
          setError(null)
        }}
        onStart={startSession}
        startLabel="Start test"
        error={error}
      />
    )
  }

  if (completed) {
    return (
      <ResultPanel
        eyebrow="Session complete"
        title="Queue cleared."
        description="Every card left the queue. Run it again tomorrow to keep the words warm."
        stats={[
          { label: "cards", value: total },
          { label: "remembered", value: remembered, tone: "primary" },
          { label: "missed", value: missed, tone: "destructive" },
        ]}
        onRetry={startSession}
        retryLabel="Run it again"
      />
    )
  }

  const card = queue[0]
  if (!card) return null

  const progress = total > 0 ? (remembered / total) * 100 : 0

  return (
    <div className="mx-auto w-full max-w-2xl px-5 py-8 md:py-12">
      <h1 className="sr-only">Test session</h1>
      <SessionHeader
        onExit={exitSession}
        progress={progress}
        stats={[
          { label: "known", value: remembered, tone: "primary" },
          { label: "missed", value: missed, tone: "destructive" },
          { label: "left", value: queue.length },
        ]}
      />

      <div className="mt-8">
        <QuizCard
          card={card}
          flipped={flipped}
          onFlip={() => setFlipped((value) => !value)}
          onFlipComplete={handleFlipComplete}
          disabled={animating}
          position={`${queue.length} left`}
        />
      </div>

      <div className="mt-6 flex gap-3">
        <Button
          variant="outline"
          onClick={() => answer(false)}
          disabled={animating}
          className="h-11 flex-1 border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive"
        >
          <X className="size-4" />
          Don&apos;t know
        </Button>
        <Button
          onClick={() => answer(true)}
          disabled={animating}
          className="h-11 flex-1"
        >
          <Check className="size-4" />
          Remember
        </Button>
      </div>

      <p className="mt-5 text-center field-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
        Space flips the card
      </p>
    </div>
  )
}
