'use client'

import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { getCardsByCategorySlug, getAllCards, getCategoriesWithCount } from '@/lib/data'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Card, CardContent } from '@/components/ui/card'
import { Check, X, ArrowLeft, Loader2 } from 'lucide-react'
import type { Flashcard as FlashcardType } from '@/types'
import type { Category } from '@/types'

function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled
}

function blankOutWord(sentence: string, word: string): string {
  const regex = new RegExp(`\\b${word}\\b`, 'i')
  return sentence.replace(regex, '________')
}

export default function ClozePage() {
  const router = useRouter()
  const [categories, setCategories] = useState<Category[]>([])
  const [selectedCategory, setSelectedCategory] = useState<string>('')
  const [queue, setQueue] = useState<FlashcardType[]>([])
  const [index, setIndex] = useState(0)
  const [loading, setLoading] = useState(false)
  const [started, setStarted] = useState(false)
  const [loadingCategories, setLoadingCategories] = useState(true)
  const [finished, setFinished] = useState(false)
  const [correct, setCorrect] = useState(0)
  const [wrong, setWrong] = useState(0)
  const [total, setTotal] = useState(0)
  const [answer, setAnswer] = useState('')
  const [checked, setChecked] = useState(false)
  const [isCorrect, setIsCorrect] = useState(false)

  useEffect(() => {
    getCategoriesWithCount()
      .then(setCategories)
      .catch(console.error)
      .finally(() => setLoadingCategories(false))
  }, [])

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (!started || finished) return
      if (e.key === 'Enter' && answer.trim() && !checked) {
        handleCheck()
      }
      if (e.key === 'Enter' && checked) {
        handleNext()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [started, finished, answer, checked])

  async function handleStart() {
    setLoading(true)
    try {
      let cards: FlashcardType[]
      if (selectedCategory === 'all') {
        cards = await getAllCards()
      } else {
        cards = await getCardsByCategorySlug(selectedCategory)
      }
      const withExamples = cards.filter((c) => c.example)
      const shuffled = shuffleArray(withExamples)
      setQueue(shuffled)
      setTotal(shuffled.length)
      setIndex(0)
      setCorrect(0)
      setWrong(0)
      setAnswer('')
      setChecked(false)
      setStarted(true)
      setFinished(false)
    } finally {
      setLoading(false)
    }
  }

  function handleCheck() {
    if (!answer.trim()) return
    const card = queue[index]
    const match = answer.trim().toLowerCase() === card.english.toLowerCase()
    setIsCorrect(match)
    setChecked(true)
  }

  function handleNext() {
    if (isCorrect) {
      setCorrect((c) => c + 1)
    } else {
      setWrong((w) => w + 1)
    }
    const nextIndex = index + 1
    if (nextIndex >= queue.length) {
      setFinished(true)
    } else {
      setIndex(nextIndex)
      setAnswer('')
      setChecked(false)
    }
  }

  if (!started && loading) {
    return (
      <div className="container mx-auto max-w-md py-12 px-4 flex flex-col items-center gap-6">
        <Button variant="ghost" onClick={() => router.push('/')}>
          <ArrowLeft className="mr-2 size-4" />
          Back
        </Button>
        <Loader2 className="size-8 animate-spin" />
      </div>
    )
  }

  if (finished) {
    const score = total > 0 ? Math.round((correct / total) * 100) : 0
    const grade = score >= 90 ? 'A' : score >= 80 ? 'B' : score >= 70 ? 'C' : score >= 60 ? 'D' : 'F'
    const emoji = score >= 80 ? '🎉' : score >= 60 ? '👍' : '📚'

    return (
      <div className="container mx-auto max-w-md py-12 px-4 flex flex-col items-center gap-6">
        <Button variant="ghost" onClick={() => router.push('/')}>
          <ArrowLeft className="mr-2 size-4" />
          Back
        </Button>
        <Card className="w-full">
          <CardContent className="flex flex-col items-center gap-6 py-12">
            <div className="text-6xl">{emoji}</div>
            <div className="text-center space-y-2">
              <h1 className="text-2xl font-bold">Cloze Test Complete!</h1>
              <div className="text-5xl font-bold text-primary">{score}%</div>
              <div className="text-3xl font-semibold">Grade: {grade}</div>
            </div>

            <div className="grid grid-cols-3 gap-4 w-full text-center">
              <div className="space-y-1">
                <div className="text-2xl font-bold">{total}</div>
                <div className="text-sm text-muted-foreground">Total</div>
              </div>
              <div className="space-y-1">
                <div className="text-2xl font-bold text-green-500">{correct}</div>
                <div className="text-sm text-muted-foreground">Correct</div>
              </div>
              <div className="space-y-1">
                <div className="text-2xl font-bold text-red-500">{wrong}</div>
                <div className="text-sm text-muted-foreground">Wrong</div>
              </div>
            </div>

            <div className="flex gap-4 w-full">
              <Button variant="outline" className="flex-1" onClick={() => router.push('/')}>
                Home
              </Button>
              <Button className="flex-1" onClick={() => {
                setFinished(false)
                setIndex(0)
                setCorrect(0)
                setWrong(0)
                setAnswer('')
                setChecked(false)
                setQueue((q) => shuffleArray(q))
              }}>
                Retry
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!started) {
    return (
      <div className="container mx-auto max-w-md py-12 px-4">
        <Button variant="ghost" onClick={() => router.push('/')} className="mb-8">
          <ArrowLeft className="mr-2 size-4" />
          Back
        </Button>
        <div className="space-y-8">
          <div>
            <h1 className="text-2xl font-bold">Cloze Test</h1>
            <p className="text-muted-foreground">
              Fill in the blank with the correct English word.
            </p>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Category</label>
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">📚 All Categories</SelectItem>
                  {categories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.slug}>
                      {cat.icon} {cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Button
              className="w-full"
              onClick={handleStart}
              disabled={!selectedCategory || loading}
            >
              {loading ? <Loader2 className="mr-2 size-4 animate-spin" /> : null}
              Start Cloze Test
            </Button>
          </div>
        </div>
      </div>
    )
  }

  const card = queue[index]
  if (!card) return null

  const blankedSentence = blankOutWord(card.example!, card.english)
  const progress = total > 0 ? ((index + 1) / total) * 100 : 0

  return (
    <div className="container mx-auto max-w-lg py-8 px-4 flex flex-col items-center gap-8">
      <div className="w-full space-y-2">
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="sm" onClick={() => { setStarted(false); setQueue([]) }}>
            <ArrowLeft className="mr-2 size-4" />
            Quit
          </Button>
          <div className="flex items-center gap-4 text-sm">
            <span className="text-green-500">{correct} ✓</span>
            <span className="text-red-500">{wrong} ✗</span>
            <span className="text-muted-foreground">{index + 1} / {total}</span>
          </div>
        </div>
        <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
          <div
            className="h-full bg-primary transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <Card className="w-full">
        <CardContent className="flex flex-col items-center gap-6 py-12 px-6">
          <p className="text-3xl font-bold text-center leading-relaxed">
            {blankedSentence}
          </p>

          <div className="text-sm text-muted-foreground text-center">
            <span className="font-medium">Hint:</span> {card.indonesian}
          </div>

          <div className="w-full max-w-sm flex gap-2">
            <Input
              type="text"
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              disabled={checked}
              placeholder="Type the missing word..."
              className={`text-center text-lg ${
                checked
                  ? isCorrect
                    ? 'border-green-500 text-green-500'
                    : 'border-red-500 text-red-500'
                  : ''
              }`}
            />
            {!checked ? (
              <Button onClick={handleCheck} disabled={!answer.trim()}>
                <Check className="size-4" />
              </Button>
            ) : (
              <Button onClick={handleNext}>
                Next
              </Button>
            )}
          </div>

          {checked && !isCorrect && (
            <p className="text-sm text-red-500">
              Correct answer: <span className="font-bold">{card.english}</span>
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
