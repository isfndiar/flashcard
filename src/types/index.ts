export type Category = {
  id: number
  name: string
  slug: string
}

export type CategoryWithCount = Category & {
  count: number
}

export type Flashcard = {
  id: number
  english: string
  indonesian: string
  example: string | null
  indonesianExample: string | null
  categoryId: number
}

export type GeneratedCard = {
  english: string
  indonesian: string
  example: string
  indonesianExample?: string
}

export type Settings = {
  apiBase: string
  modelName: string
  apiKey: string
}
