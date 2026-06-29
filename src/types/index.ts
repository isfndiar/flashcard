export type Category = {
  id: number
  name: string
  slug: string
  icon: string
  _count: { cards: number }
}

export type Flashcard = {
  id: number
  english: string
  indonesian: string
  example: string | null
  indonesianExample: string | null
  categoryId: number
}

export type Settings = {
  apiBase: string
  modelName: string
}

export type GeneratedCard = {
  english: string
  indonesian: string
  example: string
  indonesianExample?: string
}
