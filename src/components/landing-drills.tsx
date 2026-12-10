"use client"

import { useEffect, useRef } from "react"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { DRILLS } from "@/lib/landing"

export function LandingDrills() {
  const section = useRef<HTMLElement>(null)
  const viewport = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const progress = useRef<HTMLDivElement>(null)

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger)

    const sectionNode = section.current
    const viewportNode = viewport.current
    const trackNode = track.current
    const progressElement = progress.current
    if (!sectionNode || !viewportNode || !trackNode) return
    const sectionElement: HTMLElement = sectionNode
    const viewportElement: HTMLDivElement = viewportNode
    const trackElement: HTMLDivElement = trackNode

    const query = window.matchMedia(
      "(min-width: 1024px) and (prefers-reduced-motion: no-preference)"
    )
    let timeline: gsap.core.Timeline | null = null

    function teardown() {
      if (timeline) {
        timeline.scrollTrigger?.kill()
        timeline.kill()
        timeline = null
      }
      sectionElement.classList.remove("drills-pinned")
      gsap.set(trackElement, { clearProps: "transform" })
    }

    function setup() {
      if (!query.matches) return

      sectionElement.classList.add("drills-pinned")
      const distance = () =>
        Math.max(0, trackElement.offsetLeft + trackElement.scrollWidth - window.innerWidth)

      timeline = gsap.timeline({
        scrollTrigger: {
          trigger: sectionElement,
          start: "top 64px",
          end: () => `+=${distance() + window.innerHeight * 0.5}`,
          pin: viewportElement,
          scrub: 0.8,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      })

      timeline.to(trackElement, { x: () => -distance(), ease: "none" }, 0)
      if (progressElement) {
        timeline.fromTo(
          progressElement,
          { scaleX: 0 },
          { scaleX: 1, ease: "none" },
          0
        )
      }
    }

    function onChange() {
      teardown()
      setup()
    }

    setup()
    query.addEventListener("change", onChange)

    return () => {
      query.removeEventListener("change", onChange)
      teardown()
    }
  }, [])

  return (
    <section id="drills" ref={section} className="scroll-mt-16 border-b border-border bg-background">
      <div ref={viewport} className="drills-viewport">
        <div className="mx-auto w-full max-w-7xl px-5">
          <div className="grid gap-6 border-b border-border pb-8 md:grid-cols-[1fr_1.1fr] md:items-end">
            <div>
              <p className="field-mono text-[10px] uppercase tracking-[0.24em] text-primary">
                02 / Drills
              </p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight md:text-5xl">
                Four ways to test a word.
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-muted-foreground md:justify-self-end">
              Same deck, different pressure. Pick the mode that matches your attention today.
            </p>
          </div>
        </div>

        <div className="drills-track-wrap mx-auto mt-8 w-full max-w-7xl px-5">
          <div ref={track} className="drills-track grid border-l border-t border-border md:grid-cols-2">
            {DRILLS.map((drill, index) => (
              <Link
                key={drill.href}
                href={drill.href}
                className="drills-panel group flex min-h-56 flex-col justify-between border-b border-r border-border p-6 transition-colors duration-150 hover:bg-primary hover:text-primary-foreground md:p-8"
              >
                <div className="flex items-center justify-between field-mono text-[10px] uppercase tracking-[0.18em]">
                  <span className="text-primary group-hover:text-primary-foreground">
                    {String(index + 1).padStart(2, "0")} / Drill
                  </span>
                  <ArrowUpRight className="size-4 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </div>
                <div className="mt-12">
                  <h3 className="text-3xl font-semibold tracking-tight">{drill.title}</h3>
                  <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground group-hover:text-primary-foreground/80">
                    {drill.copy}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div className="drills-progress mx-auto mt-6 w-full max-w-7xl px-5">
          <div className="h-px w-full bg-border">
            <div ref={progress} className="h-px origin-left bg-primary" />
          </div>
          <div className="mt-2 flex items-center justify-between field-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
            <span>Scroll to move through drills</span>
            <span>04 drills</span>
          </div>
        </div>
      </div>
    </section>
  )
}
