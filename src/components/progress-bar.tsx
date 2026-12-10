"use client"

import { useEffect, useRef } from "react"
import gsap from "gsap"

export function ProgressBar({ value }: { value: number }) {
  const bar = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const element = bar.current
    if (!element) return
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const tween = gsap.to(element, {
      scaleX: Math.min(100, Math.max(0, value)) / 100,
      duration: reduced ? 0 : 0.45,
      ease: "power2.out",
    })
    return () => {
      tween.kill()
    }
  }, [value])

  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(value)}
      className="h-1.5 w-full overflow-hidden rounded-full bg-foreground/10"
    >
      <div
        ref={bar}
        className="h-full origin-left rounded-full bg-primary"
        style={{ transform: "scaleX(0)" }}
      />
    </div>
  )
}
