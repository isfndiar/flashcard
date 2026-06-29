"use client"

import { useState, useEffect } from "react"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Settings } from "lucide-react"
import { toast } from "sonner"

function getSettingsFromStorage(): { apiBase: string; modelName: string } {
  const apiBase = localStorage.getItem("apiBase") || "http://localhost:20128/v1"
  const modelName = localStorage.getItem("modelName") || "orca/orcarouter/auto"
  return { apiBase, modelName }
}

function saveSettingsToStorage(apiBase: string, modelName: string) {
  localStorage.setItem("apiBase", apiBase)
  localStorage.setItem("modelName", modelName)
}

export function SettingsSheet() {
  const [open, setOpen] = useState(false)
  const [apiBase, setApiBase] = useState("")
  const [modelName, setModelName] = useState("")
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (open) {
      const settings = getSettingsFromStorage()
      setApiBase(settings.apiBase)
      setModelName(settings.modelName)
      setLoading(false)
    }
  }, [open])

  async function handleSave() {
    if (!apiBase.trim() || !modelName.trim()) {
      toast.error("Fields cannot be empty")
      return
    }
    setSaving(true)
    try {
      saveSettingsToStorage(apiBase, modelName)
      toast.success("Settings saved")
      setOpen(false)
    } catch {
      toast.error("Failed to save settings")
    } finally {
      setSaving(false)
    }
  }

  function handleOpenChange(value: boolean) {
    setOpen(value)
    if (!value) setLoading(true)
  }

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetTrigger asChild>
        <Button variant="outline" size="icon">
          <Settings className="size-4" />
        </Button>
      </SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Settings</SheetTitle>
        </SheetHeader>
        <div className="p-4 space-y-4">
          {loading ? (
            <p className="text-sm text-muted-foreground">Loading...</p>
          ) : (
            <>
              <div className="space-y-2">
                <label htmlFor="apiBase" className="text-sm font-medium">API Base URL</label>
                <Input
                  id="apiBase"
                  value={apiBase}
                  onChange={(e) => setApiBase(e.target.value)}
                  placeholder="http://localhost:20128/v1"
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="modelName" className="text-sm font-medium">Model Name</label>
                <Input
                  id="modelName"
                  value={modelName}
                  onChange={(e) => setModelName(e.target.value)}
                  placeholder="orca/orcarouter/auto"
                />
              </div>
              <Button onClick={handleSave} disabled={saving} className="w-full">
                {saving ? "Saving..." : "Save"}
              </Button>
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}
