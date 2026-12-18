"use client";

import {
  copy,
  findMunicipality,
  municipalitiesIn,
  prefectureName,
  prefectures,
} from "@fire-service-law/laws";
import { useMemo, useState } from "react";
import { writeResidence, type Residence } from "@/lib/residence";

type ResidencePickerProps = {
  value: Residence | null;
  onChange: (residence: Residence | null) => void;
  disabled?: boolean;
};

export function ResidencePicker({ value, onChange, disabled = false }: ResidencePickerProps) {
  const [query, setQuery] = useState("");
  const prefectureCode = value?.prefectureCode ?? "";
  const options = useMemo(() => {
    const list = prefectureCode ? municipalitiesIn(prefectureCode) : [];
    const needle = query.trim();
    if (!needle) {
      return list;
    }
    return list.filter((item) => item.name.includes(needle));
  }, [prefectureCode, query]);

  const selected = value ? findMunicipality(value.municipalityCode) : undefined;

  return (
    <section className="flex flex-col gap-3 rounded-xl border border-stone-200 bg-white p-4">
      <h2 className="text-sm font-semibold">{copy.residence.heading}</h2>
      {selected ? (
        <p className="text-sm leading-6 text-stone-700">
          {copy.residence.selected}: {prefectureName(selected.prefectureCode)}
          {selected.name}
        </p>
      ) : null}
      <label className="flex flex-col gap-1 text-sm font-medium">
        {copy.residence.prefecture}
        <select
          className="h-12 rounded-xl border border-stone-300 bg-white px-3 text-base font-normal"
          value={prefectureCode}
          disabled={disabled}
          onChange={(event) => {
            const next = event.target.value;
            setQuery("");
            onChange(next ? { prefectureCode: next, municipalityCode: "" } : null);
          }}
        >
          <option value="">{copy.residence.prefecturePlaceholder}</option>
          {prefectures.map((prefecture) => (
            <option key={prefecture.code} value={prefecture.code}>
              {prefecture.name}
            </option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1 text-sm font-medium">
        {copy.residence.search}
        <input
          className="h-12 rounded-xl border border-stone-300 bg-white px-3 text-base font-normal"
          value={query}
          disabled={disabled || !prefectureCode}
          placeholder={copy.residence.searchPlaceholder}
          onChange={(event) => setQuery(event.target.value)}
        />
      </label>
      <label className="flex flex-col gap-1 text-sm font-medium">
        {copy.residence.municipality}
        <select
          className="h-12 rounded-xl border border-stone-300 bg-white px-3 text-base font-normal"
          value={value?.municipalityCode ?? ""}
          disabled={disabled || !prefectureCode}
          onChange={(event) => {
            const municipalityCode = event.target.value;
            if (!prefectureCode || !municipalityCode) {
              onChange(
                prefectureCode ? { prefectureCode, municipalityCode: "" } : null,
              );
              return;
            }
            const residence = { prefectureCode, municipalityCode };
            writeResidence(residence);
            onChange(residence);
          }}
        >
          <option value="">{copy.residence.municipalityPlaceholder}</option>
          {options.map((municipality) => (
            <option key={municipality.code} value={municipality.code}>
              {municipality.name}
            </option>
          ))}
        </select>
      </label>
    </section>
  );
}
