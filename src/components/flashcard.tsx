'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import type { Flashcard as FlashcardType } from '@/types'

export function Flashcard({ card }: { card: FlashcardType }) {
  const [flipped, setFlipped] = useState(false)

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === ' ') {
        e.preventDefault()
        setFlipped((f) => !f)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <div
      className="w-full max-w-lg cursor-pointer"
      style={{ perspective: 1000 }}
      onClick={() => setFlipped((f) => !f)}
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
            <p className="text-3xl font-bold">{card.english}</p>
            <p className="text-sm text-muted-foreground">Tap to reveal</p>
          </CardContent>
        </Card>

        <Card
          className="backface-hidden absolute inset-0"
          style={{ transform: 'rotateY(180deg)' }}
        >
          <CardContent className="flex flex-col items-center justify-center gap-3 py-12">
            <p className="text-3xl font-bold">{card.indonesian}</p>
            {card.example && (
              <p className="text-sm text-muted-foreground text-center max-w-md">
                {card.example}
              </p>
            )}
            <p className="text-sm text-muted-foreground">Tap to flip back</p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
