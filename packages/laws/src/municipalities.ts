import raw from "../data/municipalities.json";

export type Prefecture = {
  code: string;
  name: string;
};

export type MunicipalityKind =
  | "designated_city"
  | "city"
  | "ward"
  | "special_ward"
  | "town"
  | "village";

export type Municipality = {
  code: string;
  prefectureCode: string;
  name: string;
  kind: MunicipalityKind;
  parentCode: string | null;
  ordinanceAuthorityType: "municipality" | "prefecture";
  ordinanceAuthorityCode: string;
  ordinanceAuthorityName: string;
};

type MunicipalityFile = {
  asOf: string;
  source: string;
  sourceUrl: string;
  prefectures: Prefecture[];
  municipalities: Municipality[];
};

const file = raw as MunicipalityFile;

export const municipalityMaster = {
  asOf: file.asOf,
  source: file.source,
  sourceUrl: file.sourceUrl,
};

export const prefectures: Prefecture[] = file.prefectures;

export const municipalities: Municipality[] = file.municipalities;

const municipalityByCode = new Map(municipalities.map((item) => [item.code, item]));

export function findMunicipality(code: string): Municipality | undefined {
  return municipalityByCode.get(code);
}

export function municipalitiesIn(prefectureCode: string): Municipality[] {
  return municipalities.filter((item) => item.prefectureCode === prefectureCode);
}

export function prefectureName(code: string): string {
  return prefectures.find((item) => item.code === code)?.name ?? "";
}
