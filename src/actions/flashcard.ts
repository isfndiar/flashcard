'use server'

import { prisma } from '@/lib/prisma'
import { generateCards } from '@/lib/ai'
import { revalidatePath } from 'next/cache'
import type { Category, Flashcard, Settings, GeneratedCard } from '@/types'

export async function getCategories(): Promise<Category[]> {
  return prisma.category.findMany({
    include: {
      _count: {
        select: { cards: true },
      },
    },
  })
}

export async function getCardsByCategory(slug: string): Promise<Flashcard[]> {
  const category = await prisma.category.findUnique({
    where: { slug },
  })

  if (!category) {
    return []
  }

  return prisma.flashcard.findMany({
    where: { categoryId: category.id },
  })
}

export async function getSettings(): Promise<Settings> {
  let settings = await prisma.settings.findFirst()

  if (!settings) {
    settings = await prisma.settings.create({
      data: {
        apiBase: 'http://localhost:20128/v1',
        modelName: 'orca/orcarouter/auto',
      },
    })
  }

  return {
    apiBase: settings.apiBase,
    modelName: settings.modelName,
  }
}

export async function updateSettings(
  apiBase: string,
  modelName: string
): Promise<Settings> {
  const existing = await prisma.settings.findFirst()

  let settings
  if (existing) {
    settings = await prisma.settings.update({
      where: { id: existing.id },
      data: { apiBase, modelName },
    })
  } else {
    settings = await prisma.settings.create({
      data: { apiBase, modelName },
    })
  }

  revalidatePath('/')

  return {
    apiBase: settings.apiBase,
    modelName: settings.modelName,
  }
}

export async function bulkInsertCards(
  categoryId: number,
  cards: GeneratedCard[]
): Promise<{ count: number }> {
  const result = await prisma.flashcard.createMany({
    data: cards.map((card) => ({
      english: card.english,
      indonesian: card.indonesian,
      example: card.example,
      categoryId,
    })),
  })

  revalidatePath('/')

  return { count: result.count }
}

export async function generateAndInsertCards(
  categoryId: number,
  categoryName: string,
  count: number
): Promise<{ count: number }> {
  const cards = await generateCards(categoryName, count)
  return bulkInsertCards(categoryId, cards)
}

export async function getAllCards(): Promise<Flashcard[]> {
  return prisma.flashcard.findMany({
    orderBy: { id: 'asc' },
  })
}
