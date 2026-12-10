"use client"

import { useState } from "react"
import { Loader2, RotateCcw, Settings, Sparkles, Trash2 } from "lucide-react"
import { toast } from "sonner"
import {
  DEFAULT_API_BASE,
  DEFAULT_MODEL,
  readSettings,
  resetSettings,
  testConnection,
  writeSettings,
} from "@/lib/ai"
import { clearGeneratedCards, readGeneratedCards } from "@/lib/cards"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"

type Status = {
  tone: "success" | "error"
  message: string
}

export function SettingsSheet() {
  const [open, setOpen] = useState(false)
  const [apiBase, setApiBase] = useState(DEFAULT_API_BASE)
  const [modelName, setModelName] = useState(DEFAULT_MODEL)
  const [apiKey, setApiKey] = useState("")
  const [testing, setTesting] = useState(false)
  const [status, setStatus] = useState<Status | null>(null)
  const [generatedCount, setGeneratedCount] = useState(0)
  const [confirmClear, setConfirmClear] = useState(false)

  function handleOpen() {
    const settings = readSettings()
    setApiBase(settings.apiBase)
    setModelName(settings.modelName)
    setApiKey(settings.apiKey)
    setGeneratedCount(readGeneratedCards().length)
    setStatus(null)
    setConfirmClear(false)
    setOpen(true)
  }

  function handleSave() {
    if (!apiBase.trim() || !modelName.trim()) {
      setStatus({ tone: "error", message: "Endpoint and model name are required." })
      return
    }
    writeSettings({ apiBase, modelName, apiKey })
    setStatus({ tone: "success", message: "Settings saved to this browser." })
    toast.success("Settings saved")
  }

  async function handleTest() {
    if (!apiBase.trim()) {
      setStatus({ tone: "error", message: "Enter an endpoint first." })
      return
    }
    setTesting(true)
    setStatus(null)
    try {
      await testConnection({ apiBase, modelName, apiKey })
      setStatus({ tone: "success", message: "Endpoint is reachable." })
    } catch (error) {
      setStatus({
        tone: "error",
        message: error instanceof Error ? error.message : "Connection failed.",
      })
    } finally {
      setTesting(false)
    }
  }

  function handleReset() {
    const defaults = resetSettings()
    setApiBase(defaults.apiBase)
    setModelName(defaults.modelName)
    setApiKey(defaults.apiKey)
    setStatus({ tone: "success", message: "Defaults restored." })
  }

  function handleClearGenerated() {
    clearGeneratedCards()
    setGeneratedCount(0)
    setConfirmClear(false)
    toast.success("AI cards removed")
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <Button variant="ghost" size="icon" aria-label="Open settings" onClick={handleOpen}>
        <Settings className="size-4" />
      </Button>
      <SheetContent className="w-full overflow-y-auto border-border bg-popover sm:max-w-md">
        <SheetHeader className="gap-1 border-b border-border p-5">
          <SheetTitle className="text-lg">Settings</SheetTitle>
          <SheetDescription>Point the app at your local model endpoint.</SheetDescription>
        </SheetHeader>

        <div className="space-y-6 p-5">
          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <Sparkles className="size-4 text-primary" />
              <h3 className="text-sm font-medium">Model connection</h3>
            </div>

            <div className="space-y-2">
              <label htmlFor="api-base" className="text-xs text-muted-foreground">
                Endpoint URL
              </label>
              <Input
                id="api-base"
                value={apiBase}
                onChange={(event) => setApiBase(event.target.value)}
                placeholder={DEFAULT_API_BASE}
                className="field-mono h-10 text-xs"
                spellCheck={false}
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="model-name" className="text-xs text-muted-foreground">
                Model name
              </label>
              <Input
                id="model-name"
                value={modelName}
                onChange={(event) => setModelName(event.target.value)}
                placeholder={DEFAULT_MODEL}
                className="field-mono h-10 text-xs"
                spellCheck={false}
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="api-key" className="text-xs text-muted-foreground">
                API key
              </label>
              <Input
                id="api-key"
                type="password"
                value={apiKey}
                onChange={(event) => setApiKey(event.target.value)}
                placeholder="Optional bearer token"
                className="field-mono h-10 text-xs"
                autoComplete="off"
              />
            </div>

            <div className="flex gap-2">
              <Button onClick={handleSave} className="h-10 flex-1">
                Save settings
              </Button>
              <Button
                variant="outline"
                onClick={handleTest}
                disabled={testing}
                className="h-10"
              >
                {testing ? <Loader2 className="size-4 animate-spin" /> : null}
                Test
              </Button>
            </div>

            {status ? (
              <p
                role="status"
                className={
                  status.tone === "success"
                    ? "text-xs text-primary"
                    : "text-xs text-destructive"
                }
              >
                {status.message}
              </p>
            ) : null}
          </section>

          <section className="space-y-3 rounded-xl border border-border bg-background/40 p-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-medium">AI cards</h3>
                <p className="text-xs text-muted-foreground">
                  {generatedCount} card{generatedCount === 1 ? "" : "s"} stored in this browser.
                </p>
              </div>
              <Trash2 className="size-4 text-muted-foreground" />
            </div>

            {confirmClear ? (
              <div className="flex gap-2">
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={handleClearGenerated}
                  className="flex-1"
                >
                  Confirm clear
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setConfirmClear(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
              </div>
            ) : (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setConfirmClear(true)}
                disabled={generatedCount === 0}
                className="w-full"
              >
                Clear AI cards
              </Button>
            )}
          </section>

          <div className="flex items-center justify-between border-t border-border pt-4">
            <p className="text-xs text-muted-foreground">Requests stay on this machine.</p>
            <Button variant="ghost" size="sm" onClick={handleReset} className="gap-1.5">
              <RotateCcw className="size-3.5" />
              Reset
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
