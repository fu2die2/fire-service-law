import { readFileSync } from "node:fs";
import path from "node:path";

export type LawChunk = {
  id: string;
  catalogItemId: string;
  lawName: string;
  article: string;
  caption: string;
  content: string;
  scope: "national";
};

type CorpusFile = {
  retrievedAt: string;
  source: string;
  laws: Array<{
    catalogItemId: string;
    lawId: string;
    title: string;
    revisionId: string;
    sourceUrl: string;
    chunkCount: number;
  }>;
  chunks: LawChunk[];
};

let cached: CorpusFile | null = null;

export function loadNationalCorpus(): CorpusFile {
  if (cached) {
    return cached;
  }
  const file = path.join(process.cwd(), "data", "national-chunks.json");
  cached = JSON.parse(readFileSync(file, "utf8")) as CorpusFile;
  return cached;
}
