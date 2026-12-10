"use client"

import { useEffect, useRef, type ReactNode } from "react"
import gsap from "gsap"

export default function Template({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const element = ref.current
    if (!element) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const tween = gsap.fromTo(
      element,
      { autoAlpha: 0, y: 10 },
      { autoAlpha: 1, y: 0, duration: 0.4, ease: "power2.out", clearProps: "transform" }
    )
    return () => {
      tween.kill()
    }
  }, [])

  return <div ref={ref}>{children}</div>
}
