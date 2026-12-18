const DEFAULT_MODEL = "gemini-3.5-flash-lite";
const FALLBACK_MODEL = "gemini-2.5-flash";

export function hasGeminiKey(): boolean {
  return Boolean(process.env.GEMINI_API_KEY?.trim());
}

function modelCandidates(): string[] {
  const preferred = process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL;
  return [...new Set([preferred, DEFAULT_MODEL, FALLBACK_MODEL])];
}

type GeminiResponse = {
  candidates?: Array<{
    content?: { parts?: Array<{ text?: string }> };
  }>;
  error?: { message?: string };
};

export async function generateGroundedAnswer(prompt: string): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY が設定されていません");
  }

  let lastError = "Gemini を呼び出せませんでした";
  for (const model of modelCandidates()) {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [
              {
                text: "あなたは消防法令の案内役です。渡された条文だけを根拠に、日本語で答えてください。条文に無いことは断定しないでください。市町村の条例が未取込なら、そのことを先に書いてください。回答の最後に、使った法令名と条を列挙してください。",
              },
            ],
          },
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.2 },
        }),
      },
    );
    const payload = (await response.json()) as GeminiResponse;
    const text = payload.candidates?.[0]?.content?.parts
      ?.map((part) => part.text ?? "")
      .join("")
      .trim();
    if (response.ok && text) {
      return text;
    }
    lastError = payload.error?.message || `Gemini ${model} が ${response.status} を返しました`;
    if (response.status !== 404 && response.status !== 429 && response.status !== 503) {
      break;
    }
  }
  throw new Error(lastError);
}
