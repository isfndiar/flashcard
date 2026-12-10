"use client"

import { useEffect, useState } from "react"
import { Check, RotateCcw, X } from "lucide-react"
import { getAllCards, getCardsByCategorySlug } from "@/lib/cards"
import { cn, shuffle } from "@/lib/utils"
import { normalizeSentence, scrambledWords } from "@/lib/text"
import { ModeSetup } from "@/components/mode-setup"
import { ResultPanel } from "@/components/result-panel"
import { SessionHeader } from "@/components/session-header"
import { Button } from "@/components/ui/button"
import type { Flashcard } from "@/types"

function tokenize(sentence: string): string[] {
  return sentence.split(/\s+/).filter(Boolean)
}

function tilesFor(card: Flashcard | undefined): string[] {
  return card?.example ? scrambledWords(tokenize(card.example)) : []
}

export default function ScramblePage() {
  const [selected, setSelected] = useState("")
  const [queue, setQueue] = useState<Flashcard[]>([])
  const [index, setIndex] = useState(0)
  const [started, setStarted] = useState(false)
  const [finished, setFinished] = useState(false)
  const [correct, setCorrect] = useState(0)
  const [wrong, setWrong] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [tiles, setTiles] = useState<string[]>([])
  const [picked, setPicked] = useState<number[]>([])
  const [checked, setChecked] = useState(false)
  const [isCorrect, setIsCorrect] = useState(false)

  const card = queue[index]
  const words = card?.example ? tokenize(card.example) : []

  function startScramble() {
    const cards = selected === "all" ? getAllCards() : getCardsByCategorySlug(selected)
    const eligible = cards.filter((item) => item.example && tokenize(item.example).length > 1)
    if (eligible.length === 0) {
      setError("This deck has no multi-word example sentence. Pick another deck.")
      return
    }
    setError(null)
    const nextQueue = shuffle(eligible)
    setQueue(nextQueue)
    setTiles(tilesFor(nextQueue[0]))
    setIndex(0)
    setCorrect(0)
    setWrong(0)
    setPicked([])
    setChecked(false)
    setIsCorrect(false)
    setFinished(false)
    setStarted(true)
  }

  function exitScramble() {
    setStarted(false)
    setFinished(false)
    setQueue([])
    setPicked([])
    setChecked(false)
    setIsCorrect(false)
  }

  function handleCheck() {
    if (!card || checked || picked.length !== words.length) return
    const answer = picked.map((tile) => tiles[tile]).join(" ")
    setIsCorrect(normalizeSentence(answer) === normalizeSentence(words.join(" ")))
    setChecked(true)
  }

  function handleNext() {
    if (!checked) return
    if (isCorrect) {
      setCorrect((value) => value + 1)
    } else {
      setWrong((value) => value + 1)
    }
    const nextIndex = index + 1
    if (nextIndex >= queue.length) {
      setFinished(true)
      return
    }
    setTiles(tilesFor(queue[nextIndex]))
    setPicked([])
    setChecked(false)
    setIsCorrect(false)
    setIndex(nextIndex)
  }

  function handleShuffle() {
    if (!card?.example) return
    setTiles(tilesFor(card))
    setPicked([])
    setChecked(false)
    setIsCorrect(false)
  }

  useEffect(() => {
    if (!started || finished) return
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Enter") return
      if (event.target instanceof HTMLElement && event.target.closest("[data-action]")) return
      event.preventDefault()
      if (checked) {
        handleNext()
      } else {
        handleCheck()
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => {
      window.removeEventListener("keydown", onKeyDown)
    }
  })

  if (!started) {
    return (
      <ModeSetup
        eyebrow="Drill 04"
        title="Put the sentence back together."
        description="The example sentence is split into shuffled words. Tap the words in the correct order to rebuild it."
        steps={[
          "Choose one deck or all cards.",
          "Read the word and its Indonesian meaning.",
          "Tap the shuffled words in the correct order.",
          "Check the sentence, then continue.",
        ]}
        selected={selected}
        onSelect={(value) => {
          setSelected(value)
          setError(null)
        }}
        onStart={startScramble}
        startLabel="Start scramble"
        error={error}
      />
    )
  }

  if (finished) {
    const score = queue.length > 0 ? Math.round((correct / queue.length) * 100) : 0
    const grade = score >= 90 ? "A" : score >= 80 ? "B" : score >= 70 ? "C" : score >= 60 ? "D" : "F"

    return (
      <ResultPanel
        eyebrow="Scramble complete"
        title="Sentences rebuilt."
        description="Word order is part of meaning. Rebuilding it makes the pattern stick."
        score={score}
        grade={grade}
        stats={[
          { label: "cards", value: queue.length },
          { label: "correct", value: correct, tone: "primary" },
          { label: "wrong", value: wrong, tone: "destructive" },
        ]}
        onRetry={() => {
          const nextQueue = shuffle(queue)
          setQueue(nextQueue)
          setTiles(tilesFor(nextQueue[0]))
          setIndex(0)
          setCorrect(0)
          setWrong(0)
          setPicked([])
          setChecked(false)
          setIsCorrect(false)
          setFinished(false)
        }}
      />
    )
  }

  if (!card || !card.example) return null

  const progress = queue.length > 0 ? ((index + 1) / queue.length) * 100 : 0

  return (
    <div className="mx-auto w-full max-w-3xl px-5 py-8 md:py-12">
      <h1 className="sr-only">Scramble session</h1>
      <SessionHeader
        onExit={exitScramble}
        progress={progress}
        counter={`${index + 1} / ${queue.length}`}
        stats={[
          { label: "correct", value: correct, tone: "primary" },
          { label: "wrong", value: wrong, tone: "destructive" },
        ]}
      />

      <div className="glass-panel mt-8 rounded-2xl border border-border p-6 md:p-8">
        <div className="text-center">
          <p className="field-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            Word
          </p>
          <p className="mt-1 text-2xl font-semibold tracking-tight">{card.english}</p>
          <p className="mt-1 text-sm text-muted-foreground">{card.indonesian}</p>
          {card.indonesianExample ? (
            <p className="mx-auto mt-2 max-w-lg text-sm text-muted-foreground/70">
              {card.indonesianExample}
            </p>
          ) : null}
        </div>

        <div className="mt-8 min-h-16 rounded-xl border-2 border-dashed border-border p-3">
          {picked.length === 0 ? (
            <p className="py-3 text-center text-sm text-muted-foreground">
              Tap words below to build the sentence
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {picked.map((tile, position) => (
                <button
                  key={`${tile}-${position}`}
                  type="button"
                  onClick={() => {
                    if (checked) return
                    setPicked((current) => current.filter((_, item) => item !== position))
                  }}
                  className={cn(
                    "rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors",
                    checked
                      ? isCorrect
                        ? "border-primary/40 bg-primary/10 text-primary"
                        : "border-destructive/40 bg-destructive/10 text-destructive"
                      : "border-primary/30 bg-primary/10 text-primary hover:bg-primary/15"
                  )}
                >
                  {tiles[tile]}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {tiles.map((tile, tileIndex) => (
            <button
              key={`${tile}-${tileIndex}`}
              type="button"
              onClick={() => {
                if (checked || picked.includes(tileIndex)) return
                setPicked((current) => [...current, tileIndex])
              }}
              disabled={checked || picked.includes(tileIndex)}
              className={cn(
                "rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors",
                picked.includes(tileIndex)
                  ? "border-border bg-background/40 text-muted-foreground/40"
                  : "border-border bg-background/40 hover:border-primary/40 hover:text-primary"
              )}
            >
              {tile}
            </button>
          ))}
        </div>

        <div className="mt-8 flex items-center gap-3">
          {checked ? (
            <>
              <div className="flex flex-1 items-center justify-center gap-2 text-sm">
                {isCorrect ? (
                  <>
                    <Check className="size-4 text-primary" />
                    <span className="font-medium text-primary">Correct</span>
                  </>
                ) : (
                  <>
                    <X className="size-4 text-destructive" />
                    <span className="text-muted-foreground">
                      Answer:{" "}
                      <span className="font-medium text-foreground">{card.example}</span>
                    </span>
                  </>
                )}
              </div>
              <Button data-action onClick={handleNext} className="h-10">
                Next
              </Button>
            </>
          ) : (
            <>
              <Button
                data-action
                variant="outline"
                onClick={handleShuffle}
                className="h-10 gap-1.5"
              >
                <RotateCcw className="size-4" />
                Shuffle
              </Button>
              <Button
                data-action
                onClick={handleCheck}
                disabled={picked.length !== words.length}
                className="h-10 flex-1"
              >
                <Check className="size-4" />
                Check
              </Button>
            </>
          )}
        </div>
      </div>

      <p className="mt-5 text-center field-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
        Enter checks the sentence
      </p>
    </div>
  )
}
