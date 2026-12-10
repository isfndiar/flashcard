"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Layers, Sparkles } from "lucide-react"
import { SettingsSheet } from "@/components/settings-sheet"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const NAV = [
  { href: "/test", label: "Test" },
  { href: "/exam", label: "Exam" },
  { href: "/cloze", label: "Cloze" },
  { href: "/scramble", label: "Scramble" },
]

export function SiteHeader() {
  const pathname = usePathname()

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-border bg-background">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5">
        <Link href="/" className="group flex items-center gap-2.5">
          <span className="grid size-8 place-items-center rounded-none bg-primary text-primary-foreground">
            <Layers className="size-4" />
          </span>
          <span className="text-sm font-semibold tracking-tight">Flashcard</span>
          <span className="field-mono hidden text-[10px] uppercase tracking-[0.2em] text-muted-foreground sm:inline">
            vocab lab
          </span>
        </Link>

        <nav className="hidden items-center gap-0.5 md:flex" aria-label="Drills">
          {NAV.map((item) => {
            const active = pathname === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-none px-3 py-1.5 text-sm transition-colors",
                  active
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                )}
              >
                {item.label}
              </Link>
            )
          })}
        </nav>

        <div className="flex items-center gap-2">
          <SettingsSheet />
          <Button asChild size="sm" className="h-9 gap-1.5 rounded-none px-3">
            <Link href="/generate">
              <Sparkles className="size-3.5" />
              <span className="hidden sm:inline">Generate</span>
            </Link>
          </Button>
        </div>
      </div>
    </header>
  )
}
