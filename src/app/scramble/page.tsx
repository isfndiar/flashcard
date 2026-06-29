'use client'

import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { getCardsByCategorySlug, getAllCards, getCategoriesWithCount } from '@/lib/data'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Card, CardContent } from '@/components/ui/card'
import { Check, ArrowLeft, Loader2, RotateCcw } from 'lucide-react'
import type { Flashcard as FlashcardType } from '@/types'
import type { Category } from '@/types'

function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled
}

function tokenizeSentence(sentence: string): string[] {
  return sentence.split(/\s+/).filter(Boolean)
}

function normalizeSentence(s: string): string {
  return s.toLowerCase().replace(/[^\w\s]/g, '').trim()
}

export default function ScramblePage() {
  const router = useRouter()
  const [categories, setCategories] = useState<Category[]>([])
  const [selectedCategory, setSelectedCategory] = useState<string>('')
  const [queue, setQueue] = useState<FlashcardType[]>([])
  const [index, setIndex] = useState(0)
  const [loading, setLoading] = useState(false)
  const [started, setStarted] = useState(false)
  const [loadingCategories, setLoadingCategories] = useState(true)
  const [finished, setFinished] = useState(false)
  const [correct, setCorrect] = useState(0)
  const [wrong, setWrong] = useState(0)
  const [total, setTotal] = useState(0)

  const [originalWords, setOriginalWords] = useState<string[]>([])
  const [scrambledWords, setScrambledWords] = useState<string[]>([])
  const [selectedWords, setSelectedWords] = useState<number[]>([])
  const [checked, setChecked] = useState(false)
  const [isCorrect, setIsCorrect] = useState(false)

  useEffect(() => {
    getCategoriesWithCount()
      .then(setCategories)
      .catch(console.error)
      .finally(() => setLoadingCategories(false))
  }, [])

  useEffect(() => {
    if (started && queue.length > 0 && index < queue.length) {
      const card = queue[index]
      const words = tokenizeSentence(card.example!)
      setOriginalWords(words)
      let scrambled = shuffleArray(words)
      // Keep scrambling until it's different from original
      while (scrambled.join(' ') === words.join(' ') && words.length > 1) {
        scrambled = shuffleArray(words)
      }
      setScrambledWords(scrambled)
      setSelectedWords([])
      setChecked(false)
      setIsCorrect(false)
    }
  }, [started, index, queue])

  async function handleStart() {
    setLoading(true)
    try {
      let cards: FlashcardType[]
      if (selectedCategory === 'all') {
        cards = await getAllCards()
      } else {
        cards = await getCardsByCategorySlug(selectedCategory)
      }
      const withExamples = cards.filter((c) => c.example)
      const shuffled = shuffleArray(withExamples)
      setQueue(shuffled)
      setTotal(shuffled.length)
      setIndex(0)
      setCorrect(0)
      setWrong(0)
      setStarted(true)
      setFinished(false)
    } finally {
      setLoading(false)
    }
  }

  function handlePickWord(scrambledIndex: number) {
    if (checked) return
    if (selectedWords.includes(scrambledIndex)) return
    setSelectedWords((prev) => [...prev, scrambledIndex])
  }

  function handleRemoveWord(positionIndex: number) {
    if (checked) return
    setSelectedWords((prev) => prev.filter((_, i) => i !== positionIndex))
  }

  function handleCheck() {
    const answer = selectedWords.map((i) => scrambledWords[i]).join(' ')
    const match = normalizeSentence(answer) === normalizeSentence(originalWords.join(' '))
    setIsCorrect(match)
    setChecked(true)
  }

  function handleNext() {
    if (isCorrect) {
      setCorrect((c) => c + 1)
    } else {
      setWrong((w) => w + 1)
    }
    const nextIndex = index + 1
    if (nextIndex >= queue.length) {
      setFinished(true)
    } else {
      setIndex(nextIndex)
    }
  }

  function handleShuffle() {
    if (!queue[index]) return
    let scrambled = shuffleArray(originalWords)
    while (scrambled.join(' ') === originalWords.join(' ') && originalWords.length > 1) {
      scrambled = shuffleArray(originalWords)
    }
    setScrambledWords(scrambled)
    setSelectedWords([])
    setChecked(false)
    setIsCorrect(false)
  }

  if (!started && loading) {
    return (
      <div className="container mx-auto max-w-md py-12 px-4 flex flex-col items-center gap-6">
        <Button variant="ghost" onClick={() => router.push('/')}>
          <ArrowLeft className="mr-2 size-4" />
          Back
        </Button>
        <Loader2 className="size-8 animate-spin" />
      </div>
    )
  }

  if (finished) {
    const score = total > 0 ? Math.round((correct / total) * 100) : 0
    const grade = score >= 90 ? 'A' : score >= 80 ? 'B' : score >= 70 ? 'C' : score >= 60 ? 'D' : 'F'
    const emoji = score >= 80 ? '🎉' : score >= 60 ? '👍' : '📚'

    return (
      <div className="container mx-auto max-w-md py-12 px-4 flex flex-col items-center gap-6">
        <Button variant="ghost" onClick={() => router.push('/')}>
          <ArrowLeft className="mr-2 size-4" />
          Back
        </Button>
        <Card className="w-full">
          <CardContent className="flex flex-col items-center gap-6 py-12">
            <div className="text-6xl">{emoji}</div>
            <div className="text-center space-y-2">
              <h1 className="text-2xl font-bold">Sentence Scramble Complete!</h1>
              <div className="text-5xl font-bold text-primary">{score}%</div>
              <div className="text-3xl font-semibold">Grade: {grade}</div>
            </div>

            <div className="grid grid-cols-3 gap-4 w-full text-center">
              <div className="space-y-1">
                <div className="text-2xl font-bold">{total}</div>
                <div className="text-sm text-muted-foreground">Total</div>
              </div>
              <div className="space-y-1">
                <div className="text-2xl font-bold text-green-500">{correct}</div>
                <div className="text-sm text-muted-foreground">Correct</div>
              </div>
              <div className="space-y-1">
                <div className="text-2xl font-bold text-red-500">{wrong}</div>
                <div className="text-sm text-muted-foreground">Wrong</div>
              </div>
            </div>

            <div className="flex gap-4 w-full">
              <Button variant="outline" className="flex-1" onClick={() => router.push('/')}>
                Home
              </Button>
              <Button className="flex-1" onClick={() => {
                setFinished(false)
                setIndex(0)
                setCorrect(0)
                setWrong(0)
                setStarted(true)
                setQueue((q) => shuffleArray(q))
              }}>
                Retry
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!started) {
    return (
      <div className="container mx-auto max-w-md py-12 px-4">
        <Button variant="ghost" onClick={() => router.push('/')} className="mb-8">
          <ArrowLeft className="mr-2 size-4" />
          Back
        </Button>
        <div className="space-y-8">
          <div>
            <h1 className="text-2xl font-bold">Sentence Scramble</h1>
            <p className="text-muted-foreground">
              Arrange the words to form the correct sentence.
            </p>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Category</label>
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">📚 All Categories</SelectItem>
                  {categories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.slug}>
                      {cat.icon} {cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Button
              className="w-full"
              onClick={handleStart}
              disabled={!selectedCategory || loading}
            >
              {loading ? <Loader2 className="mr-2 size-4 animate-spin" /> : null}
              Start Scramble
            </Button>
          </div>
        </div>
      </div>
    )
  }

  const card = queue[index]
  if (!card) return null

  const progress = total > 0 ? ((index + 1) / total) * 100 : 0

  return (
    <div className="container mx-auto max-w-lg py-8 px-4 flex flex-col items-center gap-8">
      <div className="w-full space-y-2">
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="sm" onClick={() => { setStarted(false); setQueue([]) }}>
            <ArrowLeft className="mr-2 size-4" />
            Quit
          </Button>
          <div className="flex items-center gap-4 text-sm">
            <span className="text-green-500">{correct} ✓</span>
            <span className="text-red-500">{wrong} ✗</span>
            <span className="text-muted-foreground">{index + 1} / {total}</span>
          </div>
        </div>
        <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
          <div
            className="h-full bg-primary transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <Card className="w-full">
        <CardContent className="flex flex-col items-center gap-8 py-12 px-6">
          {/* Hint */}
          <div className="w-full text-center space-y-2">
            <p className="text-sm text-muted-foreground">Word</p>
            <p className="text-2xl font-bold">{card.english}</p>
            <p className="text-sm text-muted-foreground">= {card.indonesian}</p>
            {card.indonesianExample && (
              <p className="text-base text-muted-foreground italic">"{card.indonesianExample}"</p>
            )}
          </div>

          {/* Answer area */}
          <div className="w-full min-h-[60px] rounded-lg border-2 border-dashed border-muted p-3">
            {selectedWords.length === 0 ? (
              <div className="text-muted-foreground text-sm text-center py-2">
                Tap words below to build the sentence
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {selectedWords.map((scrambledIdx, posIdx) => (
                  <button
                    key={`selected-${posIdx}`}
                    onClick={() => handleRemoveWord(posIdx)}
                    className={`px-3 py-2 rounded-lg border-2 font-medium transition-colors ${
                      checked
                        ? isCorrect
                          ? 'bg-green-500/20 border-green-500 text-green-500'
                          : 'bg-red-500/20 border-red-500 text-red-500'
                        : 'bg-primary/10 border-primary text-primary hover:bg-primary/20'
                    }`}
                  >
                    {scrambledWords[scrambledIdx]}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Scrambled words */}
          <div className="flex flex-wrap justify-center gap-2">
            {scrambledWords.map((word, i) => (
              <button
                key={`scrambled-${i}`}
                onClick={() => handlePickWord(i)}
                disabled={selectedWords.includes(i) || checked}
                className={`px-3 py-2 rounded-lg border-2 font-medium transition-colors ${
                  selectedWords.includes(i)
                    ? 'bg-muted/50 border-muted text-muted-foreground/50 cursor-not-allowed'
                    : 'bg-card border-border hover:border-primary hover:text-primary cursor-pointer'
                }`}
              >
                {word}
              </button>
            ))}
          </div>

          {/* Actions */}
          <div className="flex gap-3 w-full">
            {!checked ? (
              <>
                <Button variant="outline" onClick={handleShuffle} disabled={checked}>
                  <RotateCcw className="mr-2 size-4" />
                  Shuffle
                </Button>
                <Button
                  className="flex-1"
                  onClick={handleCheck}
                  disabled={selectedWords.length !== originalWords.length}
                >
                  <Check className="mr-2 size-4" />
                  Check
                </Button>
              </>
            ) : (
              <>
                {isCorrect ? (
                  <div className="flex-1 flex items-center justify-center gap-2 text-green-500 font-semibold">
                    <Check className="size-5" />
                    Correct!
                  </div>
                ) : (
                  <div className="flex-1 text-center">
                    <p className="text-red-500 font-semibold mb-1">Wrong!</p>
                    <p className="text-sm text-muted-foreground">
                      Answer: <span className="font-bold text-foreground">{card.example}</span>
                    </p>
                  </div>
                )}
                <Button onClick={handleNext}>
                  Next
                </Button>
              </>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
