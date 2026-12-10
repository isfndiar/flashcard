"use client"

import { useEffect, useRef, type ReactNode } from "react"
import gsap from "gsap"
import { cn } from "@/lib/utils"

export function FlipCard({
  front,
  back,
  flipped,
  onFlip,
  label,
  className,
}: {
  front: ReactNode
  back: ReactNode
  flipped: boolean
  onFlip: () => void
  label: string
  className?: string
}) {
  const inner = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const element = inner.current
    if (!element) return
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const tween = gsap.to(element, {
      rotationY: flipped ? 180 : 0,
      duration: reduced ? 0 : 0.55,
      ease: "power3.inOut",
    })
    return () => {
      tween.kill()
    }
  }, [flipped])

  return (
    <button
      type="button"
      data-flip-card
      aria-label={label}
      aria-pressed={flipped}
      onClick={onFlip}
      className={cn(
        "group relative block w-full cursor-pointer rounded-2xl text-left outline-none [perspective:1400px] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background",
        className
      )}
    >
      <div
        ref={inner}
        className="relative grid w-full [transform-style:preserve-3d]"
      >
        <div aria-hidden={flipped} className="flip-face [grid-area:1/1]">
          {front}
        </div>
        <div aria-hidden={!flipped} className="flip-face flip-face-back [grid-area:1/1]">
          {back}
        </div>
      </div>
    </button>
  )
}
