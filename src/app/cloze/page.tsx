"use client"

import { useEffect, useRef, useState } from "react"
import { Check, X } from "lucide-react"
import { getAllCards, getCardsByCategorySlug } from "@/lib/cards"
import { shuffle, cn } from "@/lib/utils"
import { blankOutWord } from "@/lib/text"
import { ModeSetup } from "@/components/mode-setup"
import { ResultPanel } from "@/components/result-panel"
import { SessionHeader } from "@/components/session-header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { Flashcard } from "@/types"

export default function ClozePage() {
  const [selected, setSelected] = useState("")
  const [queue, setQueue] = useState<Flashcard[]>([])
  const [index, setIndex] = useState(0)
  const [started, setStarted] = useState(false)
  const [finished, setFinished] = useState(false)
  const [answer, setAnswer] = useState("")
  const [checked, setChecked] = useState(false)
  const [isCorrect, setIsCorrect] = useState(false)
  const [correct, setCorrect] = useState(0)
  const [wrong, setWrong] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  function startCloze() {
    const cards = selected === "all" ? getAllCards() : getCardsByCategorySlug(selected)
    const eligible = cards.filter(
      (card) => card.example && blankOutWord(card.example, card.english) !== null
    )
    if (eligible.length === 0) {
      setError("This deck has no example sentence with the target word. Pick another deck.")
      return
    }
    setError(null)
    setQueue(shuffle(eligible))
    setIndex(0)
    setCorrect(0)
    setWrong(0)
    setAnswer("")
    setChecked(false)
    setIsCorrect(false)
    setFinished(false)
    setStarted(true)
  }

  function exitCloze() {
    setStarted(false)
    setFinished(false)
    setQueue([])
    setAnswer("")
    setChecked(false)
    setIsCorrect(false)
  }

  function handleCheck() {
    const card = queue[index]
    if (!card || !answer.trim() || checked) return
    setIsCorrect(answer.trim().toLowerCase() === card.english.toLowerCase())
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
    setIndex(nextIndex)
    setAnswer("")
    setChecked(false)
    setIsCorrect(false)
  }

  useEffect(() => {
    if (!started || finished) return
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Enter") return
      if (event.target instanceof HTMLElement && event.target.closest("button")) return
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

  useEffect(() => {
    if (started && !finished && !checked) inputRef.current?.focus()
  }, [checked, finished, index, started])

  if (!started) {
    return (
      <ModeSetup
        eyebrow="Drill 03"
        title="Fill the missing word."
        description="Each prompt is a real example sentence with one word removed. Type the English word that belongs in the blank."
        steps={[
          "Choose one deck or all cards.",
          "Read the sentence and its Indonesian hint.",
          "Type the missing English word.",
          "Press Enter to check, then Enter to continue.",
        ]}
        selected={selected}
        onSelect={(value) => {
          setSelected(value)
          setError(null)
        }}
        onStart={startCloze}
        startLabel="Start cloze"
        error={error}
      />
    )
  }

  if (finished) {
    const score = queue.length > 0 ? Math.round((correct / queue.length) * 100) : 0
    const grade = score >= 90 ? "A" : score >= 80 ? "B" : score >= 70 ? "C" : score >= 60 ? "D" : "F"

    return (
      <ResultPanel
        eyebrow="Cloze complete"
        title="Blanks filled."
        description="The sentence gives context. Context gives the word a place to live."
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
          setAnswer("")
          setChecked(false)
          setIsCorrect(false)
          setFinished(false)
        }}
      />
    )
  }

  const card = queue[index]
  if (!card || !card.example) return null

  const blanked = blankOutWord(card.example, card.english)
  if (!blanked) return null

  const progress = queue.length > 0 ? ((index + 1) / queue.length) * 100 : 0

  return (
    <div className="mx-auto w-full max-w-2xl px-5 py-8 md:py-12">
      <h1 className="sr-only">Cloze session</h1>
      <SessionHeader
        onExit={exitCloze}
        progress={progress}
        counter={`${index + 1} / ${queue.length}`}
        stats={[
          { label: "correct", value: correct, tone: "primary" },
          { label: "wrong", value: wrong, tone: "destructive" },
        ]}
      />

      <div
        className={cn(
          "glass-panel mt-8 rounded-2xl border border-border p-6 md:p-10",
          checked && !isCorrect && "animate-shake motion-reduce:animate-none"
        )}
      >
        <p className="field-mono text-[10px] uppercase tracking-[0.2em] text-primary">
          Fill the blank
        </p>
        <p className="mt-6 text-2xl font-medium leading-relaxed md:text-3xl">{blanked}</p>
        <p className="mt-4 text-sm text-muted-foreground">Hint: {card.indonesian}</p>

        <div className="mt-8 flex gap-2">
          <Input
            ref={inputRef}
            value={answer}
            onChange={(event) => setAnswer(event.target.value)}
            disabled={checked}
            placeholder="Type the missing word"
            autoComplete="off"
            spellCheck={false}
            className={cn(
              "field-mono h-11 text-base",
              checked &&
                (isCorrect
                  ? "border-primary text-primary"
                  : "border-destructive text-destructive")
            )}
          />
          {checked ? (
            <Button onClick={handleNext} className="h-11">
              Next
            </Button>
          ) : (
            <Button onClick={handleCheck} disabled={!answer.trim()} className="h-11">
              <Check className="size-4" />
              Check
            </Button>
          )}
        </div>

        {checked ? (
          <div className="mt-4 flex items-center gap-2 text-sm">
            {isCorrect ? (
              <>
                <Check className="size-4 text-primary" />
                <span className="text-primary">Correct</span>
              </>
            ) : (
              <>
                <X className="size-4 text-destructive" />
                <span className="text-muted-foreground">
                  Correct answer:{" "}
                  <span className="font-semibold text-foreground">{card.english}</span>
                </span>
              </>
            )}
          </div>
        ) : null}
      </div>

      <p className="mt-5 text-center field-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
        Enter checks the answer
      </p>
    </div>
  )
}
