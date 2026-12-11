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

export default function ExamPage() {
  const [selected, setSelected] = useState("")
  const [queue, setQueue] = useState<Flashcard[]>([])
  const [index, setIndex] = useState(0)
  const [started, setStarted] = useState(false)
  const [finished, setFinished] = useState(false)
  const [flipped, setFlipped] = useState(false)
  const [animating, setAnimating] = useState(false)
  const [correct, setCorrect] = useState(0)
  const [wrong, setWrong] = useState(0)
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

  function startExam() {
    const cards = selected === "all" ? getAllCards() : getCardsByCategorySlug(selected)
    if (cards.length === 0) {
      setError("This deck has no cards yet. Pick another deck.")
      return
    }
    setError(null)
    advance.current = null
    setQueue(shuffle(cards))
    setIndex(0)
    setCorrect(0)
    setWrong(0)
    setFlipped(false)
    setAnimating(false)
    setFinished(false)
    setStarted(true)
  }

  function exitExam() {
    if (timer.current) window.clearTimeout(timer.current)
    advance.current = null
    setStarted(false)
    setFinished(false)
    setQueue([])
    setFlipped(false)
    setAnimating(false)
  }

  function answer(known: boolean) {
    if (animating || !queue[index]) return
    const delay = 1000
    setAnimating(true)
    setFlipped(true)
    timer.current = window.setTimeout(() => {
      const nextIndex = index + 1
      advance.current = () => {
        if (known) {
          setCorrect((value) => value + 1)
        } else {
          setWrong((value) => value + 1)
        }
        setIndex(nextIndex)
        setAnimating(false)
        if (nextIndex >= queue.length) setFinished(true)
      }
      setFlipped(false)
    }, delay)
  }

  useEffect(() => {
    if (!started || finished || animating) return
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
  }, [animating, finished, started])

  if (!started) {
    return (
      <ModeSetup
        eyebrow="Drill 02"
        title="One pass. One score."
        description="Run through the deck once. Every card is scored on the spot and the result is final for this attempt."
        steps={[
          "Choose one deck or all cards.",
          "Reveal each card and grade yourself.",
          "I know scores a point. Don't know does not.",
          "See the grade after the final card.",
        ]}
        selected={selected}
        onSelect={(value) => {
          setSelected(value)
          setError(null)
        }}
        onStart={startExam}
        startLabel="Start exam"
        error={error}
      />
    )
  }

  if (finished) {
    const score = queue.length > 0 ? Math.round((correct / queue.length) * 100) : 0
    const grade = score >= 90 ? "A" : score >= 80 ? "B" : score >= 70 ? "C" : score >= 60 ? "D" : "F"

    return (
      <ResultPanel
        eyebrow="Exam complete"
        title="Result is in."
        description="Review the misses, then run the deck again. Repetition is the whole mechanism."
        score={score}
        grade={grade}
        stats={[
          { label: "cards", value: queue.length },
          { label: "correct", value: correct, tone: "primary" },
          { label: "wrong", value: wrong, tone: "destructive" },
        ]}
        onRetry={() => {
          setQueue((current) => shuffle(current))
          setIndex(0)
          setCorrect(0)
          setWrong(0)
          setFinished(false)
          setFlipped(false)
        }}
      />
    )
  }

  const card = queue[index]
  if (!card) return null

  const progress = queue.length > 0 ? (index / queue.length) * 100 : 0

  return (
    <div className="mx-auto w-full max-w-2xl px-5 py-8 md:py-12">
      <h1 className="sr-only">Exam session</h1>
      <SessionHeader
        onExit={exitExam}
        progress={progress}
        counter={`${index + 1} / ${queue.length}`}
        stats={[
          { label: "correct", value: correct, tone: "primary" },
          { label: "wrong", value: wrong, tone: "destructive" },
        ]}
      />

      <div className="mt-8">
        <QuizCard
          card={card}
          flipped={flipped}
          onFlip={() => setFlipped((value) => !value)}
          onFlipComplete={handleFlipComplete}
          disabled={animating}
          position={`${index + 1} / ${queue.length}`}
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
          I know
        </Button>
      </div>

      <p className="mt-5 text-center field-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
        Space flips the card
      </p>
    </div>
  )
}
