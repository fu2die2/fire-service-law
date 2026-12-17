"use client";

import { copy } from "@fire-service-law/laws";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function QuestionForm() {
  const router = useRouter();
  const [question, setQuestion] = useState("");
  const [error, setError] = useState("");

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = question.trim();
    if (!trimmed) {
      setError(copy.home.emptyError);
      return;
    }
    setError("");
    router.push(`/answer?q=${encodeURIComponent(trimmed)}`);
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-3">
      <label htmlFor="question" className="text-sm font-medium">
        {copy.home.label}
      </label>
      <textarea
        id="question"
        name="question"
        value={question}
        onChange={(event) => setQuestion(event.target.value)}
        placeholder={copy.home.placeholder}
        rows={6}
        className="w-full resize-y rounded-xl border border-stone-300 bg-white px-3 py-3 text-base leading-7 text-stone-900 outline-none focus:border-red-800"
      />
      {error ? (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      ) : null}
      <button
        type="submit"
        className="h-12 rounded-xl bg-red-900 px-4 text-base font-medium text-white hover:bg-red-950"
      >
        {copy.home.submit}
      </button>
      <p className="text-xs leading-5 text-stone-500">{copy.home.note}</p>
    </form>
  );
}
