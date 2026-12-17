import { copy } from "@fire-service-law/laws";
import { QuestionForm } from "@/components/question-form";

export default function HomePage() {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-semibold tracking-tight">{copy.home.title}</h1>
      <p className="text-sm leading-6 text-stone-600">{copy.home.lead}</p>
      <QuestionForm />
    </div>
  );
}
