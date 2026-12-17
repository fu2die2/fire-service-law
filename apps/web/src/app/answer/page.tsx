import { Suspense } from "react";
import { copy } from "@fire-service-law/laws";
import { AnswerView } from "@/components/answer-view";

export const metadata = {
  title: copy.answer.title,
};

export default function AnswerPage() {
  return (
    <Suspense fallback={<p className="text-sm text-stone-600">読み込み中です。</p>}>
      <AnswerView />
    </Suspense>
  );
}
