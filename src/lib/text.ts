import { shuffle } from "@/lib/utils"

export function blankOutWord(sentence: string, word: string): string | null {
  const trimmed = word.trim()
  if (!trimmed) return null
  const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  const prefix = /^\w/.test(trimmed) ? "\\b" : ""
  const suffix = /\w$/.test(trimmed) ? "\\b" : ""
  const pattern = new RegExp(`${prefix}${escaped}${suffix}`, "i")
  if (!pattern.test(sentence)) return null
  return sentence.replace(pattern, "________")
}

export function normalizeSentence(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^\w\s]/g, "")
    .replace(/\s+/g, " ")
    .trim()
}

export function scrambledWords(words: string[]): string[] {
  if (new Set(words.map((word) => word.toLowerCase())).size <= 1) return [...words]
  let next = shuffle(words)
  let attempts = 0
  while (next.join(" ") === words.join(" ") && attempts < 12) {
    next = shuffle(words)
    attempts += 1
  }
  return next
}
