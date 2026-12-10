"use client"

import { useSyncExternalStore } from "react"
import {
  getServerSettingsSnapshot,
  getSettingsSnapshot,
  subscribeSettings,
} from "@/lib/ai"
import type { Settings } from "@/types"

export function useSettings(): Settings {
  return useSyncExternalStore(
    subscribeSettings,
    getSettingsSnapshot,
    getServerSettingsSnapshot
  )
}
