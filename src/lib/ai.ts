import type { GeneratedCard, Settings } from "@/types"

export const DEFAULT_API_BASE = "http://localhost:20128/v1"
export const DEFAULT_MODEL = "orca/orcarouter/auto"
export const DEFAULT_API_KEY = ""

export function normalizeApiBase(value: string): string {
  return value.trim().replace(/\/+$/, "")
}

const SERVER_SETTINGS: Settings = {
  apiBase: DEFAULT_API_BASE,
  modelName: DEFAULT_MODEL,
  apiKey: DEFAULT_API_KEY,
}

function authHeaders(apiKey: string): Record<string, string> {
  return apiKey.trim() ? { Authorization: `Bearer ${apiKey.trim()}` } : {}
}
const SETTINGS_EVENT = "flashcard:settings"
let cachedSettingsKey: string | null = null
let cachedSettings: Settings = SERVER_SETTINGS

export function getSettingsSnapshot(): Settings {
  if (typeof window === "undefined") return SERVER_SETTINGS
  const apiBase = window.localStorage.getItem("apiBase") ?? ""
  const modelName = window.localStorage.getItem("modelName") ?? ""
  const apiKey = window.localStorage.getItem("apiKey") ?? ""
  const key = `${apiBase}\u0000${modelName}\u0000${apiKey}`
  if (key === cachedSettingsKey) return cachedSettings
  cachedSettingsKey = key
  cachedSettings = {
    apiBase: normalizeApiBase(apiBase || DEFAULT_API_BASE),
    modelName: modelName || DEFAULT_MODEL,
    apiKey,
  }
  return cachedSettings
}

export function getServerSettingsSnapshot(): Settings {
  return SERVER_SETTINGS
}

export function subscribeSettings(listener: () => void): () => void {
  if (typeof window === "undefined") return () => {}
  window.addEventListener(SETTINGS_EVENT, listener)
  window.addEventListener("storage", listener)
  return () => {
    window.removeEventListener(SETTINGS_EVENT, listener)
    window.removeEventListener("storage", listener)
  }
}

export function readSettings(): Settings {
  return getSettingsSnapshot()
}

export function writeSettings(settings: Settings): void {
  window.localStorage.setItem("apiBase", normalizeApiBase(settings.apiBase))
  window.localStorage.setItem("modelName", settings.modelName.trim())
  window.localStorage.setItem("apiKey", settings.apiKey.trim())
  window.dispatchEvent(new Event(SETTINGS_EVENT))
}

export function resetSettings(): Settings {
  window.localStorage.removeItem("apiBase")
  window.localStorage.removeItem("modelName")
  window.localStorage.removeItem("apiKey")
  window.dispatchEvent(new Event(SETTINGS_EVENT))
  return { ...SERVER_SETTINGS }
}

export async function testConnection(settings: Settings): Promise<void> {
  const response = await fetch(`${normalizeApiBase(settings.apiBase)}/models`, {
    headers: authHeaders(settings.apiKey),
    signal: AbortSignal.timeout(8000),
  })
  if (!response.ok) {
    throw new Error(`Endpoint returned ${response.status}`)
  }
}

function parseGeneratedCard(value: unknown): GeneratedCard | null {
  if (!value || typeof value !== "object") return null
  const entry = value as Record<string, unknown>
  const english = typeof entry.english === "string" ? entry.english.trim() : ""
  const indonesian = typeof entry.indonesian === "string" ? entry.indonesian.trim() : ""
  if (!english || !indonesian) return null
  return {
    english,
    indonesian,
    example: typeof entry.example === "string" ? entry.example.trim() : "",
    indonesianExample:
      typeof entry.indonesianExample === "string" ? entry.indonesianExample.trim() : undefined,
  }
}

export async function generateCards(category: string, count: number): Promise<GeneratedCard[]> {
  const settings = readSettings()
  const prompt = `Generate ${count} English vocabulary flashcards for the category "${category}".

Return ONLY a JSON array with no markdown and no explanation. Each object must contain:
"english" for the English word or phrase
"indonesian" for the Indonesian translation
"example" for an example sentence that contains the English word
"indonesianExample" for the Indonesian translation of the example sentence

Example:
[{"english":"hello","indonesian":"halo","example":"Hello, how are you?","indonesianExample":"Halo, apa kabar?"}]`

  const response = await fetch(`${settings.apiBase}/chat/completions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...authHeaders(settings.apiKey) },
    body: JSON.stringify({
      model: settings.modelName,
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
    }),
    signal: AbortSignal.timeout(60000),
  })

  if (!response.ok) {
    throw new Error(`Model request failed with status ${response.status}`)
  }

  const data: unknown = await response.json()
  const content = (data as { choices?: { message?: { content?: unknown } }[] }).choices?.[0]?.message
    ?.content
  if (typeof content !== "string" || !content.trim()) {
    throw new Error("Model returned an empty response")
  }

  const cleaned = content
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "")
    .trim()

  let parsed: unknown
  try {
    parsed = JSON.parse(cleaned)
  } catch {
    throw new Error("Model response was not valid JSON")
  }

  if (!Array.isArray(parsed)) {
    throw new Error("Model response was not a JSON array")
  }

  const cards = parsed
    .map(parseGeneratedCard)
    .filter((card): card is GeneratedCard => card !== null)
    .slice(0, count)

  if (cards.length === 0) {
    throw new Error("Model response did not contain usable cards")
  }

  return cards
}
