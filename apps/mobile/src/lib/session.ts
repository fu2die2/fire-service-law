export type Residence = {
  prefectureCode: string;
  municipalityCode: string;
};

export type Citation = {
  id: string;
  lawName: string;
  article: string;
  excerpt: string;
  scope: 'national' | 'local';
};

export type ChatTurn = {
  question: string;
  answer: string;
  disclaimer: string;
  place: string;
  citations: Citation[];
};

let residence: Residence | null = null;
let turns: ChatTurn[] = [];
let draftQuestion = '';

export function getResidence() {
  return residence;
}

export function setResidence(next: Residence | null) {
  residence = next;
}

export function getTurns() {
  return turns;
}

export function setTurns(next: ChatTurn[]) {
  turns = next;
}

export function getDraftQuestion() {
  return draftQuestion;
}

export function setDraftQuestion(next: string) {
  draftQuestion = next;
}

export function apiBaseUrl() {
  return process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, '') || 'http://localhost:3000';
}
