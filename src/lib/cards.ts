import { categories, flashcards } from "@/lib/data"
import type { CategoryWithCount, Flashcard, GeneratedCard } from "@/types"

export const GENERATED_CARDS_KEY = "generatedCards"
const GENERATED_ID_BASE = 100000
const MAX_GENERATED_CARDS = 500
const EMPTY_CARDS: Flashcard[] = []
let cachedRaw: string | null = null
let cachedCards: Flashcard[] = EMPTY_CARDS

function normalizeStoredCard(value: unknown, index: number): Flashcard | null {
  if (!value || typeof value !== "object") return null
  const entry = value as Record<string, unknown>
  const english = typeof entry.english === "string" ? entry.english.trim() : ""
  const indonesian = typeof entry.indonesian === "string" ? entry.indonesian.trim() : ""
  const categoryId = typeof entry.categoryId === "number" ? entry.categoryId : Number(entry.categoryId)
  if (!english || !indonesian || !Number.isInteger(categoryId)) return null
  const example = typeof entry.example === "string" && entry.example.trim() ? entry.example.trim() : null
  const indonesianExample =
    typeof entry.indonesianExample === "string" && entry.indonesianExample.trim()
      ? entry.indonesianExample.trim()
      : null
  const id =
    typeof entry.id === "number" && Number.isFinite(entry.id)
      ? entry.id
      : GENERATED_ID_BASE + index
  return { id, english, indonesian, example, indonesianExample, categoryId }
}

function parseStoredCards(raw: string | null): Flashcard[] {
  if (!raw) return EMPTY_CARDS
  try {
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return EMPTY_CARDS
    return parsed
      .slice(0, MAX_GENERATED_CARDS)
      .map((entry, index) => normalizeStoredCard(entry, index))
      .filter((card): card is Flashcard => card !== null)
  } catch {
    return EMPTY_CARDS
  }
}

export function getGeneratedCardsSnapshot(): Flashcard[] {
  if (typeof window === "undefined") return EMPTY_CARDS
  const raw = window.localStorage.getItem(GENERATED_CARDS_KEY)
  if (raw === cachedRaw) return cachedCards
  cachedRaw = raw
  cachedCards = parseStoredCards(raw)
  return cachedCards
}

export function getServerGeneratedCards(): Flashcard[] {
  return EMPTY_CARDS
}

export function subscribeGeneratedCards(listener: () => void): () => void {
  if (typeof window === "undefined") return () => {}
  window.addEventListener("storage", listener)
  window.addEventListener("flashcard:generated", listener)
  return () => {
    window.removeEventListener("storage", listener)
    window.removeEventListener("flashcard:generated", listener)
  }
}

export function readGeneratedCards(): Flashcard[] {
  return getGeneratedCardsSnapshot()
}

export function getAllCards(generated: Flashcard[] = readGeneratedCards()): Flashcard[] {
  return [...flashcards, ...generated]
}

export function getCardsByCategorySlug(
  slug: string,
  generated: Flashcard[] = readGeneratedCards()
): Flashcard[] {
  const category = categories.find((item) => item.slug === slug)
  if (!category) return []
  return getAllCards(generated).filter((card) => card.categoryId === category.id)
}

export function getCategoriesWithCount(generated: Flashcard[] = readGeneratedCards()): CategoryWithCount[] {
  const counts = new Map<number, number>()
  for (const card of getAllCards(generated)) {
    counts.set(card.categoryId, (counts.get(card.categoryId) ?? 0) + 1)
  }
  return categories.map((category) => ({
    ...category,
    count: counts.get(category.id) ?? 0,
  }))
}

export function addGeneratedCards(categoryId: number, cards: GeneratedCard[]): Flashcard[] {
  if (typeof window === "undefined") return []
  const stored = readGeneratedCards()
  const nextId = stored.reduce((max, card) => Math.max(max, card.id), GENERATED_ID_BASE) + 1
  const created = cards.map((card, index) => ({
    id: nextId + index,
    english: card.english.trim(),
    indonesian: card.indonesian.trim(),
    example: card.example.trim() || null,
    indonesianExample: card.indonesianExample?.trim() || null,
    categoryId,
  }))
  window.localStorage.setItem(
    GENERATED_CARDS_KEY,
    JSON.stringify([...stored, ...created].slice(-MAX_GENERATED_CARDS))
  )
  window.dispatchEvent(new Event("flashcard:generated"))
  return created
}

export function clearGeneratedCards(): void {
  if (typeof window === "undefined") return
  window.localStorage.removeItem(GENERATED_CARDS_KEY)
  window.dispatchEvent(new Event("flashcard:generated"))
}
