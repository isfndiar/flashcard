import { getCategoriesWithCount } from "@/lib/data"
import { CategoryCard } from "@/components/category-card"
import { SettingsSheet } from "@/components/settings-sheet"
import { Button } from "@/components/ui/button"
import { Sparkles, Brain, GraduationCap, PenTool, Shuffle } from "lucide-react"
import Link from "next/link"

export default async function Home() {
  let categories
  try {
    categories = await getCategoriesWithCount()
  } catch {
    return (
      <div className="container mx-auto py-8 px-4">
        <p className="text-destructive">Failed to load categories. Please check database connection.</p>
      </div>
    )
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Flashcard</h1>
          <p className="text-muted-foreground">Learn English vocabulary</p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/generate">
            <Button>
              <Sparkles className="mr-2 size-4" />
              Generate
            </Button>
          </Link>
          <SettingsSheet />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-8">
        <Link href="/test">
          <Button variant="outline" className="w-full h-14 flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <Brain className="size-5" />
              <span className="font-semibold">Test</span>
            </div>
            <span className="text-xs text-muted-foreground font-normal">Practice until you know all</span>
          </Button>
        </Link>
        <Link href="/exam">
          <Button variant="outline" className="w-full h-14 flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <GraduationCap className="size-5" />
              <span className="font-semibold">Exam</span>
            </div>
            <span className="text-xs text-muted-foreground font-normal">One pass with scoring</span>
          </Button>
        </Link>
        <Link href="/cloze">
          <Button variant="outline" className="w-full h-14 flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <PenTool className="size-5" />
              <span className="font-semibold">Cloze</span>
            </div>
            <span className="text-xs text-muted-foreground font-normal">Fill in the blank</span>
          </Button>
        </Link>
        <Link href="/scramble">
          <Button variant="outline" className="w-full h-14 flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <Shuffle className="size-5" />
              <span className="font-semibold">Scramble</span>
            </div>
            <span className="text-xs text-muted-foreground font-normal">Arrange the sentence</span>
          </Button>
        </Link>
      </div>

      {categories.length === 0 ? (
        <p className="text-muted-foreground text-center py-12">No categories found. Run seed first.</p>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {categories.map((category) => (
            <CategoryCard key={category.id} category={category} />
          ))}
        </div>
      )}
    </div>
  )
}
