import { getCategories } from "@/actions/flashcard"
import { CategoryCard } from "@/components/category-card"
import { SettingsSheet } from "@/components/settings-sheet"
import { Button } from "@/components/ui/button"
import { Sparkles } from "lucide-react"

export default async function Home() {
  const categories = await getCategories()

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Flashcard</h1>
          <p className="text-muted-foreground">Learn English vocabulary</p>
        </div>
        <div className="flex items-center gap-2">
          <Button>
            <Sparkles className="mr-2 size-4" />
            Generate
          </Button>
          <SettingsSheet />
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {categories.map((category) => (
          <CategoryCard key={category.id} category={category} />
        ))}
      </div>
    </div>
  )
}
