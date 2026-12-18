export const residenceStorageKey = "fire-service-law:residence";
export const conversationStorageKey = "fire-service-law:conversation";
export const draftQuestionStorageKey = "fire-service-law:draft-question";

export type Residence = {
  prefectureCode: string;
  municipalityCode: string;
};

export type Citation = {
  id: string;
  lawName: string;
  article: string;
  excerpt: string;
  scope: "national" | "local";
};

export type ChatTurn = {
  question: string;
  answer: string;
  disclaimer: string;
  place: string;
  citations: Citation[];
};

const listeners = new Set<() => void>();
const noConversation: ChatTurn[] = [];
let residenceCache: { raw: string | null; value: Residence | null } | null = null;
let conversationCache: { raw: string | null; value: ChatTurn[] } | null = null;

function emit() {
  for (const listener of listeners) {
    listener();
  }
}

export function subscribeResidence(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function readResidence(): Residence | null {
  if (typeof window === "undefined") {
    return null;
  }
  const raw = window.localStorage.getItem(residenceStorageKey);
  if (residenceCache && residenceCache.raw === raw) {
    return residenceCache.value;
  }
  let value: Residence | null = null;
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as Residence;
      if (parsed.prefectureCode && parsed.municipalityCode) {
        value = parsed;
      }
    } catch {
      value = null;
    }
  }
  residenceCache = { raw, value };
  return value;
}

export function writeResidence(residence: Residence) {
  window.localStorage.setItem(residenceStorageKey, JSON.stringify(residence));
  emit();
}

export function readConversation(): ChatTurn[] {
  if (typeof window === "undefined") {
    return [];
  }
  const raw = window.sessionStorage.getItem(conversationStorageKey);
  if (conversationCache && conversationCache.raw === raw) {
    return conversationCache.value;
  }
  let value = noConversation;
  if (raw) {
    try {
      value = JSON.parse(raw) as ChatTurn[];
    } catch {
      value = noConversation;
    }
  }
  conversationCache = { raw, value };
  return value;
}

export function writeConversation(turns: ChatTurn[]) {
  window.sessionStorage.setItem(conversationStorageKey, JSON.stringify(turns));
  emit();
}

export function emptyConversation(): ChatTurn[] {
  return noConversation;
}

export function readDraftQuestion(): string {
  if (typeof window === "undefined") {
    return "";
  }
  return window.sessionStorage.getItem(draftQuestionStorageKey) ?? "";
}

export function writeDraftQuestion(question: string) {
  if (question) {
    window.sessionStorage.setItem(draftQuestionStorageKey, question);
  } else {
    window.sessionStorage.removeItem(draftQuestionStorageKey);
  }
}
