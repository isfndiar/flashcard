import type { GeneratedCard } from "@/types";

function getSettings(): { apiBase: string; modelName: string } {
  if (typeof window === "undefined") {
    return { apiBase: "http://localhost:20128/v1", modelName: "orca/orcarouter/auto" };
  }
  const apiBase = localStorage.getItem("apiBase") || "http://localhost:20128/v1";
  const modelName = localStorage.getItem("modelName") || "orca/orcarouter/auto";
  return { apiBase, modelName };
}

export async function generateCards(
  category: string,
  count: number
): Promise<GeneratedCard[]> {
  const { apiBase, modelName } = getSettings();

  const prompt = `Generate ${count} English vocabulary flashcards for the category "${category}".

Return ONLY a JSON array (no markdown, no explanation) with objects containing these fields:
- "english": the English word or phrase
- "indonesian": the Indonesian translation
- "example": an example sentence using the English word
- "indonesianExample": the Indonesian translation of the example sentence

Example format:
[{"english":"hello","indonesian":"halo","example":"Hello, how are you?","indonesianExample":"Halo, apa kabar?"}]`;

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
  const choice = data.choices?.[0];
  if (!choice?.message?.content) {
    throw new Error("AI returned empty response");
  }

  const content: string = choice.message.content;

  const cleaned = content
    .replace(/^```(?:json)?\n?/m, "")
    .replace(/\n?```$/m, "")
    .trim();

  try {
    const parsed = JSON.parse(cleaned);
    if (!Array.isArray(parsed)) {
      throw new Error("AI response is not an array");
    }
    return parsed as GeneratedCard[];
  } catch {
    throw new Error(`Failed to parse AI response: ${cleaned.slice(0, 100)}`);
  }
}
