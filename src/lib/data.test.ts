import { describe, expect, it } from "bun:test"
import { categories, flashcards } from "./data"

describe("seed data", () => {
  it("has ten categories with unique slugs", () => {
    expect(categories).toHaveLength(10)
    expect(new Set(categories.map((category) => category.slug)).size).toBe(categories.length)
  })

  it("has unique card ids", () => {
    expect(new Set(flashcards.map((card) => card.id)).size).toBe(flashcards.length)
  })

  it("points every card at a known category", () => {
    const categoryIds = new Set(categories.map((category) => category.id))
    for (const card of flashcards) {
      expect(categoryIds.has(card.categoryId)).toBe(true)
    }
  })

  it("gives every card non-empty study fields", () => {
    for (const card of flashcards) {
      expect(card.english.trim().length).toBeGreaterThan(0)
      expect(card.indonesian.trim().length).toBeGreaterThan(0)
      expect(card.example?.trim().length ?? 0).toBeGreaterThan(0)
    }
  })

  it("fills every category with cards", () => {
    for (const category of categories) {
      expect(flashcards.some((card) => card.categoryId === category.id)).toBe(true)
    }
  })
})
