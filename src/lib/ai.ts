import { prisma } from "./prisma";
import type { GeneratedCard } from "@/types";

export async function generateCards(
  category: string,
  count: number
): Promise<GeneratedCard[]> {
  const settings = await prisma.settings.findFirst();

  const apiBase = settings?.apiBase ?? "http://localhost:20128/v1";
  const modelName = settings?.modelName ?? "orca/orcarouter/auto";

  const prompt = `Generate ${count} English vocabulary flashcards for the category "${category}".

Return ONLY a JSON array (no markdown, no explanation) with objects containing these fields:
- "english": the English word or phrase
- "indonesian": the Indonesian translation
- "example": an example sentence using the English word

Example format:
[{"english":"hello","indonesian":"halo","example":"Hello, how are you?"}]`;

  const response = await fetch(`${apiBase}/chat/completions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: modelName,
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
    }),
  });

  if (!response.ok) {
    throw new Error(`AI API error: ${response.status} ${response.statusText}`);
  }

  const data = await response.json();
  const content: string = data.choices[0].message.content;

  const cleaned = content
    .replace(/^```(?:json)?\n?/m, "")
    .replace(/\n?```$/m, "")
    .trim();

  return JSON.parse(cleaned) as GeneratedCard[];
}
