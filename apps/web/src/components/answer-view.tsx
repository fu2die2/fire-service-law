"use client";

import { copy } from "@fire-service-law/laws";
import Link from "next/link";
import { useSyncExternalStore } from "react";
import {
  emptyConversation,
  readConversation,
  subscribeResidence,
} from "@/lib/residence";

export function AnswerView() {
  const turns = useSyncExternalStore(
    subscribeResidence,
    readConversation,
    emptyConversation,
  );
  const latest = turns.at(-1);

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-2xl font-semibold tracking-tight">{copy.answer.title}</h1>
      {!latest ? (
        <div className="flex flex-col gap-3">
          <p className="text-sm leading-6 text-stone-600">{copy.answer.emptyQuestion}</p>
          <Link
            href="/"
            className="inline-flex h-12 items-center justify-center rounded-xl bg-red-900 px-4 text-base font-medium text-white"
          >
            {copy.answer.backHome}
          </Link>
        </div>
      ) : (
        <>
          <p className="text-sm text-stone-600">{latest.place}</p>
          <p className="rounded-xl border border-orange-300 bg-orange-50 px-4 py-3 text-sm leading-6 text-orange-900">
            {latest.disclaimer}
          </p>
          <section className="flex flex-col gap-2">
            <h2 className="text-sm font-semibold text-stone-500">
              {copy.answer.questionHeading}
            </h2>
            <p className="rounded-xl border border-stone-200 bg-white px-4 py-3 text-base leading-7 whitespace-pre-wrap">
              {latest.question}
            </p>
          </section>
          <section className="flex flex-col gap-2">
            <h2 className="text-sm font-semibold text-stone-500">
              {copy.answer.answerHeading}
            </h2>
            <p className="text-base leading-7 whitespace-pre-wrap">{latest.answer}</p>
          </section>
          <section className="flex flex-col gap-3">
            <h2 className="text-sm font-semibold text-stone-500">
              {copy.answer.citationHeading}
            </h2>
            <ul className="flex flex-col gap-3">
              {latest.citations.map((citation) => (
                <li
                  key={citation.id}
                  className="rounded-xl border border-stone-200 bg-white px-4 py-3"
                >
                  <p className="text-sm text-stone-500">
                    {citation.scope === "local"
                      ? copy.answer.scopeLocal
                      : copy.answer.scopeNational}
                  </p>
                  <p className="font-medium">
                    {citation.lawName} {citation.article}
                  </p>
                  <p className="text-sm leading-6">{citation.excerpt}</p>
                </li>
              ))}
            </ul>
          </section>
          <Link
            href="/"
            className="inline-flex h-12 items-center justify-center rounded-xl bg-red-900 px-4 text-base font-medium text-white"
          >
            {copy.answer.backHome}
          </Link>
        </>
      )}
    </div>
  );
}
