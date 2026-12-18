"use client";

import { copy, findMunicipality } from "@fire-service-law/laws";
import { useRef, useState, useSyncExternalStore } from "react";
import { ResidencePicker } from "@/components/residence-picker";
import {
  emptyConversation,
  readConversation,
  readDraftQuestion,
  readResidence,
  subscribeResidence,
  writeConversation,
  writeDraftQuestion,
  type ChatTurn,
  type Residence,
} from "@/lib/residence";

export function QuestionForm() {
  const storedResidence = useSyncExternalStore(
    subscribeResidence,
    readResidence,
    () => null,
  );
  const turns = useSyncExternalStore(
    subscribeResidence,
    readConversation,
    emptyConversation,
  );
  const storedDraft = useSyncExternalStore(
    subscribeResidence,
    readDraftQuestion,
    () => "",
  );
  const [draft, setDraft] = useState<Residence | null | undefined>(undefined);
  const residence = draft === undefined ? storedResidence : draft;
  const [questionDraft, setQuestionDraft] = useState<string | undefined>(undefined);
  const question = questionDraft ?? storedDraft;
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);
  const pendingRef = useRef(false);

  function updateQuestion(next: string) {
    setQuestionDraft(next);
    writeDraftQuestion(next);
  }

  async function ask(text: string) {
    if (pendingRef.current) {
      return;
    }
    const municipalityCode = residence?.municipalityCode ?? "";
    if (!findMunicipality(municipalityCode)) {
      setError(copy.home.placeError);
      setFailed(false);
      return;
    }
    if (!text) {
      setError(copy.home.emptyError);
      setFailed(false);
      return;
    }
    pendingRef.current = true;
    setError("");
    setFailed(false);
    setPending(true);
    updateQuestion(text);
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: text, municipalityCode }),
      });
      const payload = (await response.json()) as ChatTurn & { error?: string };
      if (!response.ok) {
        setError(payload.error || copy.answer.failed);
        setFailed(true);
        return;
      }
      writeConversation([
        ...turns,
        {
          question: text,
          answer: payload.answer,
          disclaimer: payload.disclaimer,
          place: payload.place,
          citations: payload.citations,
        },
      ]);
      updateQuestion("");
    } catch {
      setError(copy.answer.failed);
      setFailed(true);
    } finally {
      pendingRef.current = false;
      setPending(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <ResidencePicker
        value={residence}
        disabled={pending}
        onChange={setDraft}
      />
      <form
        className="flex flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          void ask(question.trim());
        }}
      >
        <label htmlFor="question" className="text-sm font-medium">
          {copy.home.label}
        </label>
        <textarea
          id="question"
          name="question"
          value={question}
          onChange={(event) => updateQuestion(event.target.value)}
          placeholder={copy.home.placeholder}
          rows={5}
          className="w-full resize-y rounded-xl border border-stone-300 bg-white px-3 py-3 text-base leading-7 text-stone-900 outline-none focus:border-red-800"
        />
        {error ? (
          <p role="alert" className="text-sm text-red-700">
            {error}
          </p>
        ) : null}
        <div className="sticky bottom-0 flex flex-col gap-2 bg-stone-50 py-2">
          <button
            type="submit"
            disabled={pending}
            className="h-12 rounded-xl bg-red-900 px-4 text-base font-medium text-white hover:bg-red-950 disabled:bg-stone-400"
          >
            {pending ? copy.home.sending : copy.home.submit}
          </button>
          {failed ? (
            <button
              type="button"
              disabled={pending}
              onClick={() => {
                void ask(question.trim());
              }}
              className="h-12 rounded-xl border border-red-900 px-4 text-base font-medium text-red-900 disabled:border-stone-400 disabled:text-stone-400"
            >
              {copy.home.retry}
            </button>
          ) : null}
        </div>
        <p className="text-xs leading-5 text-stone-500">{copy.home.note}</p>
      </form>

      {turns.length > 0 ? (
        <p className="text-sm text-stone-600">{copy.home.followUp}</p>
      ) : null}

      <ol className="flex flex-col gap-5">
        {turns.map((turn, index) => (
          <li key={`${turn.question}-${index}`} className="flex flex-col gap-3">
            <p className="text-sm text-stone-500">{turn.place}</p>
            <p className="rounded-xl border border-stone-200 bg-white px-4 py-3 text-base leading-7 whitespace-pre-wrap">
              {turn.question}
            </p>
            <p className="rounded-xl border border-orange-300 bg-orange-50 px-4 py-3 text-sm leading-6 text-orange-900">
              {turn.disclaimer}
            </p>
            <p className="text-base leading-7 whitespace-pre-wrap">{turn.answer}</p>
            <ul className="flex flex-col gap-3">
              {turn.citations.map((citation) => (
                <li
                  key={citation.id}
                  className="rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm leading-6"
                >
                  <p className="text-stone-500">
                    {citation.scope === "local"
                      ? copy.answer.scopeLocal
                      : copy.answer.scopeNational}
                  </p>
                  <p className="font-medium">
                    {citation.lawName} {citation.article}
                  </p>
                  <p>{citation.excerpt}</p>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </div>
  );
}
