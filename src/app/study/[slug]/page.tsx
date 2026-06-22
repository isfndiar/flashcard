'use client'

import { useEffect, useState, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { getCardsByCategory } from '@/actions/flashcard'
import { Flashcard } from '@/components/flashcard'
import { Button } from '@/components/ui/button'
import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react'
import type { Flashcard as FlashcardType } from '@/types'

export default function StudyPage() {
  const { slug } = useParams<{ slug: string }>()
  const router = useRouter()
  const [cards, setCards] = useState<FlashcardType[]>([])
  const [index, setIndex] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getCardsByCategory(slug)
      .then((c) => {
        setCards(c)
        setLoading(false)
      })
      .catch(() => {
        setCards([])
        setLoading(false)
      })
  }, [slug])

  const prev = useCallback(() => setIndex((i) => Math.max(0, i - 1)), [])
  const next = useCallback(
    () => setIndex((i) => Math.min(cards.length - 1, i + 1)),
    [cards.length]
  )

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'ArrowLeft') prev()
      if (e.key === 'ArrowRight') next()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [prev, next])

  if (loading) {
    return (
      <div className="container mx-auto py-8 px-4">
        <p className="text-muted-foreground">Loading…</p>
      </div>
    )
  }

  if (cards.length === 0) {
    return (
      <div className="container mx-auto py-8 px-4">
        <Button variant="ghost" onClick={() => router.push('/')}>
          <ArrowLeft className="mr-2 size-4" />
          Back
        </Button>
        <p className="text-muted-foreground text-center py-12">
          No cards in this category.
        </p>
      </div>
    )
  }

  return (
    <div className="container mx-auto py-8 px-4 flex flex-col items-center gap-8">
      <div className="w-full max-w-md">
        <Button variant="ghost" onClick={() => router.push('/')}>
          <ArrowLeft className="mr-2 size-4" />
          Back
        </Button>
      </div>

      <Flashcard key={cards[index].id} card={cards[index]} />

      <div className="flex items-center gap-4">
        <Button
          variant="outline"
          size="lg"
          onClick={prev}
          disabled={index === 0}
        >
          <ChevronLeft className="size-4" />
          Previous
        </Button>

        <span className="text-sm text-muted-foreground tabular-nums">
          {index + 1} / {cards.length}
        </span>

        <Button
          variant="outline"
          size="lg"
          onClick={next}
          disabled={index === cards.length - 1}
        >
          Next
          <ChevronRight className="size-4" />
        </Button>
      </div>
    </div>
  )
}
