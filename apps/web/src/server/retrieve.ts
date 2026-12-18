import { loadNationalCorpus, type LawChunk } from "./corpus";

export type RetrievedChunk = LawChunk & {
  score: number;
};

function grams(query: string): string[] {
  const compact = query.replace(/\s+/g, "");
  const found = new Set<string>();
  for (const token of query.toLowerCase().match(/[a-z0-9]{2,}|[ぁ-んァ-ン一-龯]{2,}/g) ?? []) {
    found.add(token);
  }
  for (let index = 0; index < compact.length - 1; index += 1) {
    const gram = compact.slice(index, index + 2);
    if (/[ぁ-んァ-ン一-龯]{2}/.test(gram)) {
      found.add(gram);
    }
  }
  return [...found];
}

function scoreChunk(query: string, chunk: LawChunk): number {
  const haystack = `${chunk.lawName}\n${chunk.article}\n${chunk.caption}\n${chunk.content}`;
  let score = 0;
  if (chunk.lawName && query.includes(chunk.lawName)) {
    score += 12;
  }
  if (chunk.article && query.includes(chunk.article)) {
    score += 8;
  }
  for (const gram of grams(query)) {
    if (chunk.lawName.includes(gram) || chunk.article.includes(gram)) {
      score += 4;
    } else if (haystack.includes(gram)) {
      score += 1;
    }
  }
  return score;
}

export function retrieveNationalChunks(query: string, limit = 6): RetrievedChunk[] {
  const chunks = loadNationalCorpus().chunks;
  return chunks
    .map((chunk) => ({ ...chunk, score: scoreChunk(query, chunk) }))
    .filter((chunk) => chunk.score > 0)
    .sort((left, right) => right.score - left.score)
    .slice(0, limit);
}

export function excerptOf(content: string, max = 180): string {
  if (content.length <= max) {
    return content;
  }
  return `${content.slice(0, max)}…`;
}
