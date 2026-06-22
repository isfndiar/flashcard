'use client'

import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { getCardsByCategory, getAllCards, getCategories } from '@/actions/flashcard'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Check, X, ArrowLeft, Loader2 } from 'lucide-react'
import { SwipeableFlashcard } from '@/components/swipeable-flashcard'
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
    getCategories()
      .then(setCategories)
      .catch(console.error)
      .finally(() => setLoadingCategories(false))
  }, [])

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (!started || queue.length === 0 || animating) return
      if (e.key === ' ') {
        e.preventDefault()
        setFlipped((f) => !f)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [started, queue.length, animating])

  async function handleStart() {
    setLoading(true)
    try {
      let cards: FlashcardType[]
      if (selectedCategory === 'all') {
        cards = await getAllCards()
      } else {
        cards = await getCardsByCategory(selectedCategory)
      }
      setQueue(shuffleArray(cards))
      setRemaining(cards.length)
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

  const handleFlip = useCallback(() => {
    if (!animating) setFlipped((f) => !f)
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
          <p className="text-sm text-muted-foreground">
            Remembered: {remembered} | Don&apos;t Know: {dontKnow}
          </p>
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
              Swipe right = Remember, left = Don&apos;t Know. Cards loop until all remembered.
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

      <SwipeableFlashcard
        key={card.id}
        card={card}
        flipped={flipped}
        onFlip={handleFlip}
        onSwipeLeft={handleDontKnow}
        onSwipeRight={handleRemember}
        disabled={animating}
      />

      <div className="flex gap-4 w-full">
        <Button
          variant="outline"
          size="lg"
          className="flex-1 border-red-500/30 text-red-500 hover:bg-red-500/10 hover:text-red-500"
          onClick={handleDontKnow}
          disabled={animating}
        >
          <X className="mr-2 size-4" />
          Don&apos;t Know
        </Button>
        <Button
          variant="outline"
          size="lg"
          className="flex-1 border-green-500/30 text-green-500 hover:bg-green-500/10 hover:text-green-500"
          onClick={handleRemember}
          disabled={animating}
        >
          <Check className="mr-2 size-4" />
          Remember
        </Button>
      </div>
    </div>
  )
}
