import { describe, expect, it } from "bun:test"
import { shuffle } from "./utils"

describe("shuffle", () => {
  it("returns a new array with the same items", () => {
    const input = [1, 2, 3, 4, 5]
    const result = shuffle(input)
    expect(result).not.toBe(input)
    expect([...result].sort()).toEqual([...input].sort())
  })

  it("does not mutate the input", () => {
    const input = ["a", "b", "c"]
    shuffle(input)
    expect(input).toEqual(["a", "b", "c"])
  })
})
