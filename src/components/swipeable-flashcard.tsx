'use client'

import { useRef, useCallback, useEffect } from 'react'
import gsap from 'gsap'
import { Card, CardContent } from '@/components/ui/card'
import type { Flashcard as FlashcardType } from '@/types'

interface SwipeableFlashcardProps {
  card: FlashcardType
  flipped: boolean
  onFlip: () => void
  onSwipeLeft: () => void
  onSwipeRight: () => void
  disabled?: boolean
}

const SWIPE_THRESHOLD = 80
const ROTATION_FACTOR = 0.15

export function SwipeableFlashcard({
  card,
  flipped,
  onFlip,
  onSwipeLeft,
  onSwipeRight,
  disabled,
}: SwipeableFlashcardProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const cardRef = useRef<HTMLDivElement>(null)
  const startX = useRef(0)
  const currentX = useRef(0)
  const isDragging = useRef(false)
  const tlRef = useRef<gsap.core.Timeline | null>(null)

  const resetPosition = useCallback(() => {
    if (!cardRef.current) return
    gsap.to(cardRef.current, {
      x: 0,
      rotation: 0,
      duration: 0.4,
      ease: 'power3.out',
    })
  }, [])

  const swipeOut = useCallback(
    (direction: 'left' | 'right') => {
      if (!cardRef.current) return
      const xTarget = direction === 'left' ? -window.innerWidth : window.innerWidth
      const rotTarget = direction === 'left' ? -30 : 30

      gsap.to(cardRef.current, {
        x: xTarget,
        rotation: rotTarget,
        opacity: 0,
        duration: 0.3,
        ease: 'power2.in',
        onComplete: () => {
          if (direction === 'left') {
            onSwipeLeft()
          } else {
            onSwipeRight()
          }
          // Reset position for next card
          gsap.set(cardRef.current, { x: 0, rotation: 0, opacity: 1 })
        },
      })
    },
    [onSwipeLeft, onSwipeRight]
  )

  const handlePointerDown = useCallback(
    (e: React.PointerEvent) => {
      if (disabled) return
      // Only left mouse button or touch
      if (e.pointerType === 'mouse' && e.button !== 0) return
      ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
      startX.current = e.clientX
      currentX.current = 0
      isDragging.current = true
    },
    [disabled]
  )

  const handlePointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!isDragging.current || !cardRef.current || disabled) return
      const dx = e.clientX - startX.current
      currentX.current = dx
      const rotation = dx * ROTATION_FACTOR
      const opacity = Math.max(0.5, 1 - Math.abs(dx) / 300)
      gsap.set(cardRef.current, { x: dx, rotation, opacity })
    },
    [disabled]
  )

  const handlePointerUp = useCallback(() => {
    if (!isDragging.current || disabled) return
    isDragging.current = false

    if (currentX.current > SWIPE_THRESHOLD) {
      swipeOut('right')
    } else if (currentX.current < -SWIPE_THRESHOLD) {
      swipeOut('left')
    } else {
      resetPosition()
    }
  }, [swipeOut, resetPosition, disabled])

  // Flip animation with GSAP
  const handleFlip = useCallback(() => {
    if (disabled || isDragging.current) return
    if (!cardRef.current) return

    // If a flip animation is already running, don't start another
    if (tlRef.current && tlRef.current.isActive()) return

    const tl = gsap.timeline()
    tlRef.current = tl

    if (!flipped) {
      tl.to(cardRef.current, {
        rotationY: 90,
        duration: 0.25,
        ease: 'power2.in',
      })
        .call(() => onFlip())
        .to(cardRef.current, {
          rotationY: 0,
          duration: 0.25,
          ease: 'power2.out',
        })
    } else {
      tl.to(cardRef.current, {
        rotationY: -90,
        duration: 0.25,
        ease: 'power2.in',
      })
        .call(() => onFlip())
        .to(cardRef.current, {
          rotationY: 0,
          duration: 0.25,
          ease: 'power2.out',
        })
    }
  }, [flipped, onFlip, disabled])

  // Cleanup
  useEffect(() => {
    return () => {
      tlRef.current?.kill()
    }
  }, [])

  // Reset position when card changes
  useEffect(() => {
    if (cardRef.current) {
      gsap.set(cardRef.current, { x: 0, rotation: 0, opacity: 1 })
    }
  }, [card.id])

  return (
    <div
      ref={containerRef}
      className="w-full touch-none select-none"
      style={{ perspective: 1000 }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onClick={handleFlip}
    >
      <div
        ref={cardRef}
        className="relative"
        style={{ transformStyle: 'preserve-3d' }}
      >
        {/* Front - English */}
        <Card className="backface-hidden">
          <CardContent className="flex flex-col items-center justify-center gap-4 py-12">
            <p className="text-sm text-muted-foreground">ENGLISH</p>
            <p className="text-3xl font-bold">{card.english}</p>
            <p className="text-sm text-muted-foreground">← Don&apos;t Know | Remember →</p>
          </CardContent>
        </Card>

        {/* Back - Indonesian */}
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
            <p className="text-sm text-muted-foreground">← Don&apos;t Know | Remember →</p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
