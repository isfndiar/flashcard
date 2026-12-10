import { afterAll, afterEach, beforeEach, describe, expect, it } from "bun:test"
import { generateCards, testConnection } from "./ai"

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
const originalFetch = globalThis.fetch
scope.window = windowMock

type FetchHandler = (input: string | URL | Request, init?: RequestInit) => Promise<Response>

function installFetch(handler: FetchHandler) {
  globalThis.fetch = ((input: string | URL | Request, init?: RequestInit) =>
    handler(input, init)) as unknown as typeof fetch
}

function completionResponse(content: string, status = 200) {
  return new Response(JSON.stringify({ choices: [{ message: { content } }] }), {
    status,
    headers: { "Content-Type": "application/json" },
  })
}

afterEach(() => {
  globalThis.fetch = originalFetch
})

afterAll(() => {
  scope.window = originalWindow
})

beforeEach(() => {
  windowMock.localStorage.clear()
  windowMock.localStorage.setItem("apiBase", "http://model.test/v1")
  windowMock.localStorage.setItem("modelName", "test-model")
  windowMock.localStorage.setItem("apiKey", "secret")
})

describe("generateCards", () => {
  it("sends the configured model and bearer token", async () => {
    let requestUrl = ""
    let requestInit: RequestInit | undefined
    installFetch(async (input, init) => {
      requestUrl = String(input)
      requestInit = init
      return completionResponse(
        JSON.stringify([
          { english: "Saffron", indonesian: "Safron", example: "Saffron adds color." },
          { english: "Simmer", indonesian: "Mendidih perlahan", example: "Simmer the sauce." },
        ])
      )
    })

    const cards = await generateCards("Food & Drink", 2)
    const body = JSON.parse(String(requestInit?.body)) as {
      model: string
      messages: { content: string }[]
    }

    expect(cards.map((card) => card.english)).toEqual(["Saffron", "Simmer"])
    expect(requestUrl).toBe("http://model.test/v1/chat/completions")
    expect(body.model).toBe("test-model")
    expect(body.messages[0]?.content).toContain("Food & Drink")
    expect(new Headers(requestInit?.headers).get("authorization")).toBe("Bearer secret")
  })

  it("strips markdown fences and limits the result count", async () => {
    installFetch(async () =>
      completionResponse(
        "```json\n" +
          JSON.stringify([
            { english: "One", indonesian: "Satu", example: "One card." },
            { english: "Two", indonesian: "Dua", example: "Two cards." },
            { english: "Three", indonesian: "Tiga", example: "Three cards." },
          ]) +
          "\n```"
      )
    )

    const cards = await generateCards("Animals", 2)
    expect(cards).toHaveLength(2)
    expect(cards[0]?.english).toBe("One")
  })

  it("drops entries without a usable word pair", async () => {
    installFetch(async () =>
      completionResponse(
        JSON.stringify([
          { english: "Valid", indonesian: "Valid", example: "Valid card." },
          { english: "", indonesian: "Kosong", example: "Empty English." },
          { english: "No translation", example: "Missing Indonesian." },
        ])
      )
    )

    const cards = await generateCards("Animals", 5)
    expect(cards).toHaveLength(1)
    expect(cards[0]?.english).toBe("Valid")
  })

  it("omits authorization when no key is configured", async () => {
    windowMock.localStorage.removeItem("apiKey")
    let requestInit: RequestInit | undefined
    installFetch(async (_input, init) => {
      requestInit = init
      return completionResponse(
        JSON.stringify([{ english: "One", indonesian: "Satu", example: "One card." }])
      )
    })

    await generateCards("Animals", 1)
    expect(new Headers(requestInit?.headers).get("authorization")).toBeNull()
  })

  it("rejects malformed JSON", async () => {
    installFetch(async () => completionResponse("not json"))
    await expect(generateCards("Animals", 1)).rejects.toThrow("not valid JSON")
  })

  it("rejects a response that is not an array", async () => {
    installFetch(async () => completionResponse(JSON.stringify({ cards: [] })))
    await expect(generateCards("Animals", 1)).rejects.toThrow("not a JSON array")
  })

  it("rejects an empty completion", async () => {
    installFetch(async () => completionResponse(""))
    await expect(generateCards("Animals", 1)).rejects.toThrow("empty response")
  })

  it("rejects a failed HTTP response", async () => {
    installFetch(async () => new Response("nope", { status: 500 }))
    await expect(generateCards("Animals", 1)).rejects.toThrow("status 500")
  })
})

describe("testConnection", () => {
  it("requests the model list with authorization", async () => {
    let requestUrl = ""
    let requestInit: RequestInit | undefined
    installFetch(async (input, init) => {
      requestUrl = String(input)
      requestInit = init
      return new Response("{}", { status: 200 })
    })

    await testConnection({
      apiBase: "http://model.test/v1/",
      modelName: "test-model",
      apiKey: "secret",
    })

    expect(requestUrl).toBe("http://model.test/v1/models")
    expect(new Headers(requestInit?.headers).get("authorization")).toBe("Bearer secret")
  })

  it("rejects a failed endpoint", async () => {
    installFetch(async () => new Response("nope", { status: 503 }))
    await expect(
      testConnection({ apiBase: "http://model.test/v1", modelName: "test", apiKey: "" })
    ).rejects.toThrow("Endpoint returned 503")
  })
})
