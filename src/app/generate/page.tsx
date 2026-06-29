'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { categories, flashcards } from '@/lib/data'
import { generateCards } from '@/lib/ai'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Sparkles, Loader2 } from 'lucide-react'
import type { Category } from '@/types'

export default function GeneratePage() {
  const router = useRouter()
  const [selectedCategory, setSelectedCategory] = useState<string>('')
  const [count, setCount] = useState(5)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    const category = categories.find((c) => c.id.toString() === selectedCategory)
    if (!category) {
      toast.error('Please select a category')
      return
    }

    if (count < 5 || count > 20) {
      toast.error('Card count must be between 5 and 20')
      return
    }

    setLoading(true)
    try {
      const generated = await generateCards(category.name, count)
      
      // Store generated cards in localStorage
      const stored = JSON.parse(localStorage.getItem('generatedCards') || '[]')
      const newCards = generated.map((card, i) => ({
        id: flashcards.length + stored.length + i + 1,
        ...card,
        indonesianExample: card.indonesianExample || null,
        categoryId: category.id,
      }))
      localStorage.setItem('generatedCards', JSON.stringify([...stored, ...newCards]))
      
      toast.success(`Generated ${generated.length} flashcards`)
      router.push('/')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Generation failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container mx-auto max-w-md py-12 px-4">
      <div className="mb-8">
        <h1 className="text-2xl font-bold">Generate Flashcards</h1>
        <p className="text-muted-foreground">Use AI to create vocabulary cards</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-2">
          <label className="text-sm font-medium">Category</label>
          <Select
            value={selectedCategory}
            onValueChange={setSelectedCategory}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select a category" />
            </SelectTrigger>
            <SelectContent>
              {categories.map((cat) => (
                <SelectItem key={cat.id} value={cat.id.toString()}>
                  {cat.icon} {cat.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Number of cards</label>
          <Input
            type="number"
            min={5}
            max={20}
            value={count}
            onChange={(e) => setCount(Number(e.target.value) || 5)}
          />
        </div>

        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? (
            <Loader2 className="mr-2 size-4 animate-spin" />
          ) : (
            <Sparkles className="mr-2 size-4" />
          )}
          {loading ? 'Generating...' : 'Generate'}
        </Button>
      </form>
    </div>
  )
}
