import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import type { Category } from "@/types"

export function CategoryCard({ category }: { category: Category }) {
  return (
    <Link href={`/study/${category.slug}`}>
      <Card className="transition-colors hover:bg-muted/50">
        <CardContent className="flex flex-col items-center gap-2 py-6">
          <span className="text-4xl">{category.icon}</span>
          <h3 className="font-medium">{category.name}</h3>
          <p className="text-sm text-muted-foreground">
            {category._count.cards} cards
          </p>
        </CardContent>
      </Card>
    </Link>
  )
}
