"use client";

import {
  copy,
  findMunicipality,
  importStatusLabel,
  lawCatalog,
  municipalCategoryIds,
  nationalCategoryIds,
  prefectureName,
} from "@fire-service-law/laws";
import { useSyncExternalStore } from "react";
import { readResidence, subscribeResidence } from "@/lib/residence";

export function LawsView() {
  const residence = useSyncExternalStore(subscribeResidence, readResidence, () => null);
  const municipality = findMunicipality(residence?.municipalityCode ?? "");
  const national = lawCatalog.filter((category) =>
    (nationalCategoryIds as readonly string[]).includes(category.id),
  );
  const local = lawCatalog.filter((category) =>
    (municipalCategoryIds as readonly string[]).includes(category.id),
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold tracking-tight">{copy.laws.title}</h1>
        <p className="text-sm leading-6 text-stone-600">{copy.laws.lead}</p>
      </div>

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold">{copy.laws.national}</h2>
        {national.map((category) => (
          <LawGroup key={category.id} name={category.name} items={category.items} />
        ))}
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold">{copy.laws.local}</h2>
        {municipality ? (
          <>
            <p className="text-sm leading-6 text-stone-600">
              {prefectureName(municipality.prefectureCode)}
              {municipality.name}（条例は{municipality.ordinanceAuthorityName}）
            </p>
            <p className="text-sm leading-6 text-stone-600">{copy.laws.localNote}</p>
            {local.map((category) => (
              <LawGroup key={category.id} name={category.name} items={category.items} />
            ))}
          </>
        ) : (
          <p className="text-sm leading-6 text-stone-600">{copy.laws.needPlace}</p>
        )}
      </section>
    </div>
  );
}

function LawGroup({
  name,
  items,
}: {
  name: string;
  items: Array<{ id: string; name: string; status: "not_imported" | "imported" }>;
}) {
  return (
    <section className="flex flex-col gap-2">
      <h3 className="text-base font-semibold">{name}</h3>
      <ul className="overflow-hidden rounded-xl border border-stone-200 bg-white">
        {items.map((item) => (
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
  );
}
