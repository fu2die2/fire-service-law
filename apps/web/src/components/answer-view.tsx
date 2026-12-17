"use client";

import { copy, sampleAnswer } from "@fire-service-law/laws";
import { useSearchParams } from "next/navigation";

export function AnswerView() {
  const question = useSearchParams().get("q")?.trim() ?? "";

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-2xl font-semibold tracking-tight">{copy.answer.title}</h1>
      <p className="rounded-xl border border-orange-300 bg-orange-50 px-4 py-3 text-sm leading-6 text-orange-900">
        {sampleAnswer.disclaimer}
      </p>

      <section className="flex flex-col gap-2">
        <h2 className="text-sm font-semibold text-stone-500">
          {copy.answer.questionHeading}
        </h2>
        {question ? (
          <p className="rounded-xl border border-stone-200 bg-white px-4 py-3 text-base leading-7 break-words whitespace-pre-wrap">
            {question}
          </p>
        ) : (
          <p className="text-sm leading-6 text-stone-600">{copy.answer.emptyQuestion}</p>
        )}
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="text-sm font-semibold text-stone-500">
          {copy.answer.answerHeading}
        </h2>
        <p className="text-base leading-7">{sampleAnswer.body}</p>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-semibold text-stone-500">
          {copy.answer.citationHeading}
        </h2>
        <ul className="flex flex-col gap-3">
          {sampleAnswer.citations.map((citation) => (
            <li
              key={citation.id}
              className="rounded-xl border border-stone-200 bg-white px-4 py-3"
            >
              <dl className="flex flex-col gap-2 text-sm leading-6">
                <div>
                  <dt className="text-stone-500">{copy.answer.lawNameLabel}</dt>
                  <dd className="font-medium">{citation.lawName}</dd>
                </div>
                <div>
                  <dt className="text-stone-500">{copy.answer.articleLabel}</dt>
                  <dd>{citation.article}</dd>
                </div>
                <div>
                  <dt className="text-stone-500">{copy.answer.excerptLabel}</dt>
                  <dd>{citation.excerpt}</dd>
                </div>
              </dl>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
