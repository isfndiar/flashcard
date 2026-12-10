"use client"

import { ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ProgressBar } from "@/components/progress-bar"
import { cn } from "@/lib/utils"

type Stat = {
  label: string
  value: string | number
  tone?: "primary" | "destructive" | "muted"
}

export function SessionHeader({
  onExit,
  stats,
  counter,
  progress,
}: {
  onExit: () => void
  stats: Stat[]
  counter?: string
  progress: number
}) {
  return (
    <div className="w-full space-y-4">
      <div className="flex items-center justify-between gap-4">
        <Button variant="ghost" size="sm" onClick={onExit} className="gap-1.5 text-muted-foreground">
          <ArrowLeft className="size-4" />
          Exit
        </Button>
        <div className="flex items-center gap-4 field-mono text-[11px]">
          {stats.map((stat) => (
            <span
              key={stat.label}
              className={cn(
                stat.tone === "primary" && "text-primary",
                stat.tone === "destructive" && "text-destructive",
                (!stat.tone || stat.tone === "muted") && "text-muted-foreground"
              )}
            >
              {stat.value} {stat.label}
            </span>
          ))}
          {counter ? <span className="text-muted-foreground">{counter}</span> : null}
        </div>
      </div>
      <ProgressBar value={progress} />
    </div>
  )
}
