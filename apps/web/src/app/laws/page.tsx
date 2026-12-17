import { copy, importStatusLabel, lawCatalog } from "@fire-service-law/laws";

export const metadata = {
  title: copy.laws.title,
};

export default function LawsPage() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold tracking-tight">{copy.laws.title}</h1>
        <p className="text-sm leading-6 text-stone-600">{copy.laws.lead}</p>
      </div>
      {lawCatalog.map((category) => (
        <section key={category.id} className="flex flex-col gap-2">
          <h2 className="text-lg font-semibold">{category.name}</h2>
          <ul className="overflow-hidden rounded-xl border border-stone-200 bg-white">
            {category.items.map((item) => (
              <li
                key={item.id}
                className="flex items-start justify-between gap-3 border-b border-stone-200 px-4 py-3 last:border-b-0"
              >
                <span className="min-w-0 flex-1 text-base leading-6">{item.name}</span>
                <span className="shrink-0 rounded-full bg-stone-200 px-2.5 py-1 text-xs font-medium text-stone-700">
                  {importStatusLabel[item.status]}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
