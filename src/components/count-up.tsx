"use client"

import { useEffect, useRef } from "react"
import gsap from "gsap"

export function CountUp({ value, className }: { value: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const element = ref.current
    if (!element) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      element.textContent = String(value)
      return
    }

    const state = { current: Number(element.textContent) || 0 }
    const tween = gsap.to(state, {
      current: value,
      duration: 1.1,
      ease: "power2.out",
      onUpdate: () => {
        element.textContent = String(Math.round(state.current))
      },
    })

    return () => {
      tween.kill()
    }
  }, [value])

  return (
    <span ref={ref} className={className}>
      {value}
    </span>
  )
}
