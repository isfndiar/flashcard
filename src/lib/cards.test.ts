import { afterAll, beforeEach, describe, expect, it } from "bun:test"
import {
  addGeneratedCards,
  clearGeneratedCards,
  getAllCards,
  getCardsByCategorySlug,
  getCategoriesWithCount,
  readGeneratedCards,
} from "./cards"
import { flashcards } from "./data"

class MemoryStorage implements Storage {
  private store = new Map<string, string>()

  get length() {
    return this.store.size
  }

  clear() {
    this.store.clear()
  }

  getItem(key: string) {
    return this.store.get(key) ?? null
  }

  key(index: number) {
    return [...this.store.keys()][index] ?? null
  }

  removeItem(key: string) {
    this.store.delete(key)
  }

  setItem(key: string, value: string) {
    this.store.set(key, value)
  }
}

type TestWindow = {
  localStorage: Storage
  dispatchEvent: (event: Event) => boolean
  addEventListener: () => void
  removeEventListener: () => void
}

const windowMock: TestWindow = {
  localStorage: new MemoryStorage(),
  dispatchEvent: () => true,
  addEventListener: () => {},
  removeEventListener: () => {},
}

const scope = globalThis as unknown as { window?: TestWindow }
const originalWindow = scope.window
scope.window = windowMock

afterAll(() => {
  scope.window = originalWindow
})

beforeEach(() => {
  windowMock.localStorage.clear()
})

describe("generated card store", () => {
  it("appends cards and exposes them to every deck query", () => {
    const baseFoodCards = getCardsByCategorySlug("food-drink").length
    const baseTotal = getAllCards().length

    const created = addGeneratedCards(1, [
      {
        english: "Saffron",
        indonesian: "Safron",
        example: "Saffron gives the rice a golden color.",
        indonesianExample: "Safron memberi nasi warna keemasan.",
      },
    ])

    expect(created).toHaveLength(1)
    expect(created[0]?.id).toBeGreaterThan(Math.max(...flashcards.map((card) => card.id)))
    expect(readGeneratedCards()).toHaveLength(1)
    expect(getAllCards()).toHaveLength(baseTotal + 1)
    expect(getCardsByCategorySlug("food-drink")).toHaveLength(baseFoodCards + 1)
    expect(getCardsByCategorySlug("food-drink").some((card) => card.english === "Saffron")).toBe(
      true
    )
  })

  it("increments the category count", () => {
    const before = getCategoriesWithCount().find((category) => category.slug === "food-drink")
    addGeneratedCards(1, [
      { english: "Whisk", indonesian: "Mengocok", example: "Whisk the eggs." },
    ])
    const after = getCategoriesWithCount().find((category) => category.slug === "food-drink")
    expect(after?.count).toBe((before?.count ?? 0) + 1)
  })

  it("assigns sequential ids to cards saved in one batch", () => {
    const created = addGeneratedCards(2, [
      { english: "Alpha", indonesian: "Alfa", example: "Alpha comes first." },
      { english: "Beta", indonesian: "Beta", example: "Beta comes second." },
    ])
    expect(created[1]?.id).toBe((created[0]?.id ?? 0) + 1)
  })

  it("ignores malformed stored entries", () => {
    windowMock.localStorage.setItem(
      "generatedCards",
      JSON.stringify([
        null,
        { english: "", indonesian: "Kosong", categoryId: 1 },
        { english: "Valid", indonesian: "Valid", categoryId: 1, example: "Valid card." },
        { english: "No category", indonesian: "Tanpa kategori" },
      ])
    )
    expect(readGeneratedCards()).toHaveLength(1)
    expect(readGeneratedCards()[0]?.english).toBe("Valid")
  })

  it("returns an empty list for invalid JSON", () => {
    windowMock.localStorage.setItem("generatedCards", "{bad json")
    expect(readGeneratedCards()).toEqual([])
  })

  it("clears generated cards without touching seed cards", () => {
    addGeneratedCards(1, [
      { english: "Rind", indonesian: "Kulit buah", example: "Grate the rind." },
    ])
    clearGeneratedCards()
    expect(readGeneratedCards()).toEqual([])
    expect(getAllCards()).toHaveLength(flashcards.length)
  })
})
