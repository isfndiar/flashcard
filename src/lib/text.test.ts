import { describe, expect, it } from "bun:test"
import { blankOutWord, normalizeSentence, scrambledWords } from "./text"

describe("blankOutWord", () => {
  it("replaces a whole word regardless of case", () => {
    expect(blankOutWord("The chef added a Garnish to the plate.", "garnish")).toBe(
      "The chef added a ________ to the plate."
    )
  })

  it("returns null when the exact word is absent", () => {
    expect(blankOutWord("She accomplished her goal.", "Accomplish")).toBeNull()
  })

  it("does not replace a partial word", () => {
    expect(blankOutWord("The ingredients are ready.", "Ingredient")).toBeNull()
  })

  it("escapes regular expression characters", () => {
    expect(blankOutWord("I use C++ daily.", "C++")).toBe("I use ________ daily.")
  })

  it("rejects an empty word", () => {
    expect(blankOutWord("Any sentence.", "  ")).toBeNull()
  })
})

describe("normalizeSentence", () => {
  it("lowercases, removes punctuation, and collapses spaces", () => {
    expect(normalizeSentence("  What   are the ingredients, in this recipe? ")).toBe(
      "what are the ingredients in this recipe"
    )
  })
})

describe("scrambledWords", () => {
  it("returns the same set of words", () => {
    const words = ["one", "two", "three", "four", "five"]
    const result = scrambledWords(words)
    expect(result).toHaveLength(words.length)
    expect([...result].sort()).toEqual([...words].sort())
  })

  it("changes the order when words are unique", () => {
    const originalRandom = Math.random
    Math.random = () => 0
    try {
      const words = ["alpha", "beta", "gamma"]
      expect(scrambledWords(words).join(" ")).not.toBe(words.join(" "))
    } finally {
      Math.random = originalRandom
    }
  })

  it("keeps identical words unchanged", () => {
    expect(scrambledWords(["the", "the", "the"])).toEqual(["the", "the", "the"])
  })
})
