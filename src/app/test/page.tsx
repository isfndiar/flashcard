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

export default function TestPage() {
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
  const [remaining, setRemaining] = useState(0)
  const [completed, setCompleted] = useState(false)
  const [remembered, setRemembered] = useState(0)
  const [dontKnow, setDontKnow] = useState(0)

  useEffect(() => {
    getCategoriesWithCount()
      .then(setCategories)
      .catch(console.error)
      .finally(() => setLoadingCategories(false))
  }, [])

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (!started || queue.length === 0) return
      if (e.key === ' ') {
        e.preventDefault()
        setFlipped((f) => !f)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [started, queue.length])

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
      setRemaining(cards.length)
      setIndex(0)
      setFlipped(false)
      setStarted(true)
      setCompleted(false)
      setRemembered(0)
      setDontKnow(0)
    } finally {
      setLoading(false)
    }
  }

  const handleRemember = useCallback(() => {
    if (animating) return
    setAnimating(true)
    setFlipped(true)
    setTimeout(() => {
      setFlipped(false)
      setTimeout(() => {
        setRemembered((r) => r + 1)
        setQueue((prev) => {
          const next = prev.slice(1)
          setRemaining(next.length)
          if (next.length === 0) {
            setCompleted(true)
          }
          return next
        })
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
        setDontKnow((d) => d + 1)
        setQueue((prev) => {
          if (prev.length === 0) return prev
          const current = prev[0]
          const next = prev.slice(1)
          next.push(current)
          setRemaining(next.length)
          return next
        })
        setAnimating(false)
      }, 500)
    }, 700)
  }, [animating])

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

  if (completed) {
    return (
      <div className="container mx-auto max-w-md py-12 px-4 flex flex-col items-center gap-6">
        <Button variant="ghost" onClick={() => router.push('/')}>
          <ArrowLeft className="mr-2 size-4" />
          Back
        </Button>
        <div className="text-center space-y-4">
          <div className="text-6xl">🎉</div>
          <h1 className="text-2xl font-bold">All Done!</h1>
          <p className="text-muted-foreground">You remembered all the cards!</p>
          <Button onClick={() => router.push('/')}>Back to Home</Button>
        </div>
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
            <h1 className="text-2xl font-bold">Test Mode</h1>
            <p className="text-muted-foreground">
              Cards shuffled. Remember = skip. Don&apos;t Know = back to queue.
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
              Start Test
            </Button>
          </div>
        </div>
      </div>
    )
  }

  const card = queue[0]

  return (
    <div className="container mx-auto max-w-lg py-8 px-4 flex flex-col items-center gap-8">
      <div className="w-full flex items-center justify-between">
        <Button variant="ghost" onClick={() => { setStarted(false); setQueue([]) }}>
          <ArrowLeft className="mr-2 size-4" />
          Back
        </Button>
        <div className="flex items-center gap-4 text-sm">
          <span className="text-green-500">{remembered} ✓</span>
          <span className="text-red-500">{dontKnow} ✗</span>
          <span className="text-muted-foreground">{remaining} left</span>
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
          onClick={handleRemember}
        >
          <Check className="mr-2 size-4" />
          Remember
        </Button>
      </div>
    </div>
  )
}
