"use client"

import { useEffect, useRef } from "react"
import Link from "next/link"
import { Check, Home, RotateCcw } from "lucide-react"
import gsap from "gsap"
import { Button } from "@/components/ui/button"
import { Reveal } from "@/components/reveal"
import { cn } from "@/lib/utils"

export function ResultPanel({
  eyebrow,
  title,
  description,
  score,
  grade,
  stats,
  onRetry,
  retryLabel = "Try again",
}: {
  eyebrow: string
  title: string
  description: string
  score?: number
  grade?: string
  stats: { label: string; value: string | number; tone?: "primary" | "destructive" }[]
  onRetry: () => void
  retryLabel?: string
}) {
  const ring = useRef<SVGCircleElement>(null)
  const radius = 54
  const circumference = 2 * Math.PI * radius

  useEffect(() => {
    const element = ring.current
    if (!element || score === undefined) return
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const target = circumference * (1 - Math.min(100, Math.max(0, score)) / 100)
    const tween = gsap.fromTo(
      element,
      { strokeDashoffset: circumference },
      { strokeDashoffset: target, duration: reduced ? 0 : 1.2, ease: "power2.out" }
    )
    return () => {
      tween.kill()
    }
  }, [circumference, score])

  return (
    <div className="mx-auto w-full max-w-2xl px-5 py-12 md:py-16">
      <Reveal>
        <div className="glass-panel rounded-2xl border border-border p-8 text-center">
          <p className="field-mono text-[10px] uppercase tracking-[0.24em] text-primary">
            {eyebrow}
          </p>

          {score !== undefined ? (
            <div className="relative mx-auto mt-6 size-32">
              <svg viewBox="0 0 128 128" className="size-full -rotate-90">
                <circle
                  cx="64"
                  cy="64"
                  r={radius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="6"
                  className="text-foreground/10"
                />
                <circle
                  ref={ring}
                  cx="64"
                  cy="64"
                  r={radius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={circumference}
                  className="text-primary"
                />
              </svg>
              <div className="absolute inset-0 grid place-items-center">
                <span className="field-mono text-3xl font-semibold">{score}%</span>
              </div>
            </div>
          ) : (
            <div className="mx-auto mt-6 grid size-24 place-items-center rounded-full border border-primary/25 bg-primary/10 text-primary">
              <Check className="size-9" />
            </div>
          )}

          <h1 className="mt-6 text-3xl font-semibold tracking-tight">{title}</h1>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
            {description}
          </p>
          {grade ? (
            <p className="mt-3 field-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
              Grade {grade}
            </p>
          ) : null}

          <div className="mt-8 grid grid-cols-3 gap-3">
            {stats.map((stat) => (
              <div key={stat.label} className="rounded-xl border border-border bg-background/40 p-3">
                <p
                  className={cn(
                    "field-mono text-xl font-semibold",
                    stat.tone === "primary" && "text-primary",
                    stat.tone === "destructive" && "text-destructive"
                  )}
                >
                  {stat.value}
                </p>
                <p className="mt-0.5 text-[11px] text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-col gap-2 sm:flex-row">
            <Button asChild variant="outline" className="h-10 flex-1">
              <Link href="/">
                <Home className="size-4" />
                Home
              </Link>
            </Button>
            <Button onClick={onRetry} className="h-10 flex-1">
              <RotateCcw className="size-4" />
              {retryLabel}
            </Button>
          </div>
        </div>
      </Reveal>
    </div>
  )
}
