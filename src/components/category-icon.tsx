import {
  BookOpen,
  Briefcase,
  Cpu,
  GraduationCap,
  HeartPulse,
  Leaf,
  PawPrint,
  Plane,
  Trophy,
  UtensilsCrossed,
  Home,
  type LucideIcon,
} from "lucide-react"

const ICONS: Record<string, LucideIcon> = {
  "food-drink": UtensilsCrossed,
  animals: PawPrint,
  "daily-life": Home,
  business: Briefcase,
  travel: Plane,
  technology: Cpu,
  education: GraduationCap,
  "health-fitness": HeartPulse,
  sports: Trophy,
  nature: Leaf,
}

export function CategoryIcon({
  slug,
  className,
}: {
  slug: string
  className?: string
}) {
  const Icon = ICONS[slug] ?? BookOpen
  return <Icon aria-hidden className={className} />
}
