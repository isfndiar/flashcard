'use client'

import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { getCardsByCategorySlug, getAllCards, getCategoriesWithCount } from '@/lib/data'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Card, CardContent } from '@/components/ui/card'
import { Check, X, ArrowLeft, Loader2, Trophy } from 'lucide-react'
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

export default function ExamPage() {
  const router = useRouter()
  const [categories, setCategories] = useState<Category[]>([])
  const [selectedCategory, setSelectedCategory] = useState<string>('')
  const [queue, setQueue] = useState<FlashcardType[]>([])
  const [index, setIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [animating, setAnimating] = useState(false)
  const [loading, setLoading] = useState(false)
  const [started, setStarted] = useState(false)
  const [loadingCategories, setLoadingCategories] = useState(true)
  const [finished, setFinished] = useState(false)
  const [correct, setCorrect] = useState(0)
  const [wrong, setWrong] = useState(0)
  const [total, setTotal] = useState(0)

  useEffect(() => {
    getCategoriesWithCount()
      .then(setCategories)
      .catch(console.error)
      .finally(() => setLoadingCategories(false))
  }, [])

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (!started || queue.length === 0 || index >= total) return
      if (e.key === ' ') {
        e.preventDefault()
        setFlipped((f) => !f)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [started, queue.length, index, total])

  async function handleStart() {
    setLoading(true)
    try {
      let cards: FlashcardType[]
      if (selectedCategory === 'all') {
        cards = await getAllCards()
      } else {
        cards = await getCardsByCategorySlug(selectedCategory)
      }
      setQueue(shuffleArray(cards))
      setTotal(cards.length)
      setIndex(0)
      setCorrect(0)
      setWrong(0)
      setFlipped(false)
      setStarted(true)
      setFinished(false)
    } finally {
      setLoading(false)
    }
  }

  const handleKnow = useCallback(() => {
    if (animating) return
    setAnimating(true)
    setFlipped(true)
    setTimeout(() => {
      setFlipped(false)
      setTimeout(() => {
        setCorrect((c) => c + 1)
        setIndex((i) => i + 1)
        setAnimating(false)
      }, 500)
    }, 700)
  }, [animating])

  const handleDontKnow = useCallback(() => {
    if (animating) return
    setAnimating(true)
    setFlipped(true)
    setTimeout(() => {
      setFlipped(false)
      setTimeout(() => {
        setWrong((w) => w + 1)
        setIndex((i) => i + 1)
        setAnimating(false)
      }, 500)
    }, 700)
  }, [animating])

  useEffect(() => {
    if (started && index >= total && total > 0) {
      setFinished(true)
    }
  }, [index, total, started])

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
              <h1 className="text-2xl font-bold">Exam Result</h1>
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
              <Button
                className="flex-1"
                onClick={() => {
                  setFinished(false)
                  setIndex(0)
                  setCorrect(0)
                  setWrong(0)
                  setQueue((q) => shuffleArray(q))
                }}
              >
                <Trophy className="mr-2 size-4" />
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
            <h1 className="text-2xl font-bold">Exam Mode</h1>
            <p className="text-muted-foreground">
              One pass through all cards. Don&apos;t Know = wrong answer.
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
              Start Exam
            </Button>
          </div>
        </div>
      </div>
    )
  }

  const card = queue[index]
  if (!card) return null

  const progress = total > 0 ? ((index) / total) * 100 : 0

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

      <div
        className="w-full cursor-pointer"
        style={{ perspective: 1000 }}
        onClick={() => setFlipped(!flipped)}
      >
        <div
          className="relative transition-transform duration-500 ease-in-out"
          style={{
            transformStyle: 'preserve-3d',
            transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
          }}
        >
          <Card className="backface-hidden">
            <CardContent className="flex flex-col items-center justify-center gap-4 py-12">
              <p className="text-sm text-muted-foreground">ENGLISH</p>
              <p className="text-3xl font-bold">{card.english}</p>
              <p className="text-sm text-muted-foreground">Tap or Space to reveal</p>
            </CardContent>
          </Card>

          <Card
            className="backface-hidden absolute inset-0"
            style={{ transform: 'rotateY(180deg)' }}
          >
            <CardContent className="flex flex-col items-center justify-center gap-3 py-12">
              <p className="text-sm text-muted-foreground">INDONESIAN</p>
              <p className="text-2xl font-bold">{card.indonesian}</p>
              {card.example && (
                <p className="text-sm text-muted-foreground text-center max-w-md">
                  {card.example}
                </p>
              )}
              <p className="text-sm text-muted-foreground">Tap or Space to flip back</p>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="flex gap-4 w-full">
        <Button
          variant="outline"
          size="lg"
          className="flex-1 border-red-500/30 text-red-500 hover:bg-red-500/10 hover:text-red-500"
          onClick={handleDontKnow}
        >
          <X className="mr-2 size-4" />
          Don&apos;t Know
        </Button>
        <Button
          variant="outline"
          size="lg"
          className="flex-1 border-green-500/30 text-green-500 hover:bg-green-500/10 hover:text-green-500"
          onClick={handleKnow}
        >
          <Check className="mr-2 size-4" />
          I Know
        </Button>
      </div>
    </div>
  )
}
