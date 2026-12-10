"use client"

import { useSyncExternalStore } from "react"
import {
  getGeneratedCardsSnapshot,
  getServerGeneratedCards,
  subscribeGeneratedCards,
} from "@/lib/cards"
import type { Flashcard } from "@/types"

export function useGeneratedCards(): Flashcard[] {
  return useSyncExternalStore(
    subscribeGeneratedCards,
    getGeneratedCardsSnapshot,
    getServerGeneratedCards
  )
}
