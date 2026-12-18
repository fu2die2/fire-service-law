export {
  findMunicipality,
  municipalities,
  municipalitiesIn,
  municipalityMaster,
  prefectureName,
  prefectures,
  type Municipality,
  type MunicipalityKind,
  type Prefecture,
} from "./municipalities";

export type ImportStatus = "not_imported" | "imported";

export type LawItem = {
  id: string;
  name: string;
  status: ImportStatus;
};

export type LawCategory = {
  id: string;
  name: string;
  items: LawItem[];
};

export type Citation = {
  id: string;
  lawName: string;
  article: string;
  excerpt: string;
};

export const importStatusLabel: Record<ImportStatus, string> = {
  not_imported: "未取込",
  imported: "取込済",
};

const notImported = { status: "not_imported" } as const;
const imported = { status: "imported" } as const;

export const nationalCategoryIds = [
  "fire-service",
  "hazardous-materials",
  "fdma",
  "building-standards",
] as const;

export const municipalCategoryIds = [
  "municipality",
  "municipal-review-standards",
] as const;

export const lawCatalog: LawCategory[] = [
  {
    id: "fire-service",
    name: "消防法令",
    items: [
      { id: "fire-service-act", name: "消防法", ...imported },
      { id: "fire-service-order", name: "消防法施行令", ...imported },
      { id: "fire-service-regulation", name: "消防法施行規則", ...imported },
    ],
  },
  {
    id: "hazardous-materials",
    name: "危険物規制",
    items: [
      {
        id: "hazmat-cabinet-order",
        name: "危険物の規制に関する政令",
        ...imported,
      },
      {
        id: "hazmat-ministerial-rule",
        name: "危険物の規制に関する規則",
        ...imported,
      },
    ],
  },
  {
    id: "municipality",
    name: "市町村",
    items: [
      { id: "fire-prevention-ordinance", name: "火災予防条例", ...notImported },
      { id: "fire-prevention-rule", name: "火災予防規則", ...notImported },
      { id: "fire-prevention-protocol", name: "火災予防規程", ...notImported },
    ],
  },
  {
    id: "fdma",
    name: "総務省消防庁",
    items: [
      { id: "fdma-notice", name: "通知", ...notImported },
      { id: "fdma-guideline", name: "ガイドライン", ...notImported },
      { id: "fdma-manual", name: "マニュアル", ...notImported },
    ],
  },
  {
    id: "building-standards",
    name: "建築基準",
    items: [
      { id: "building-standards-act", name: "建築基準法", ...imported },
      {
        id: "building-standards-order",
        name: "建築基準法施行令",
        ...imported,
      },
    ],
  },
  {
    id: "municipal-review-standards",
    name: "市町村の審査基準",
    items: [
      { id: "municipal-review-hazmat", name: "危険物", ...notImported },
      { id: "municipal-review-equipment", name: "設備等", ...notImported },
    ],
  },
];

export const copy = {
  appName: "消防法令Q&A",
  nav: {
    home: "ホーム",
    answer: "回答",
    laws: "法令一覧",
  },
  residence: {
    heading: "住んでいる場所",
    prefecture: "都道府県",
    municipality: "市区町村",
    prefecturePlaceholder: "都道府県を選ぶ",
    municipalityPlaceholder: "市区町村を選ぶ",
    search: "市区町村を探す",
    searchPlaceholder: "例: 横浜",
    unset: "都道府県と市区町村を選んでください。",
    selected: "選択中",
    change: "場所を変える",
  },
  home: {
    title: "質問する",
    lead: "住んでいる場所を選び、消防法令について質問します。回答は、全国の法令と、その場所の条例の取込状況に基づきます。",
    label: "質問",
    placeholder: "例: 防火対象物に置く消火器の基準を教えてください",
    submit: "送信",
    sending: "調べています",
    emptyError: "質問を入力してください。",
    placeError: "都道府県と市区町村を選んでください。",
    retry: "もう一度送る",
    followUp: "続けて質問できます。場所は選んだままです。",
    note: "回答は取り込んだ条文に基づきます。個別の申請や設置の判断は、所轄の消防署に確認してください。",
  },
  answer: {
    title: "回答",
    questionHeading: "質問",
    emptyQuestion: "質問がまだありません。ホームから質問を送ってください。",
    backHome: "ホームで質問する",
    answerHeading: "回答",
    citationHeading: "根拠法令",
    lawNameLabel: "法令名",
    articleLabel: "条",
    excerptLabel: "該当箇所",
    scopeNational: "全国共通",
    scopeLocal: "この市町村",
    loading: "回答を用意しています。",
    failed: "回答を取得できませんでした。",
  },
  laws: {
    title: "法令一覧",
    lead: "全国共通の法令と、選んだ市町村の条例です。市町村の条例は、公式の本文を取り込むまで未取込です。",
    national: "全国共通",
    local: "選んだ市町村",
    needPlace: "市町村の条例を見るには、ホームで都道府県と市区町村を選んでください。",
    localNote: "火災予防条例などの本文は、自治体ごとの公式ページから取り込みます。未取込のあいだ、回答は全国の法令だけを使います。",
  },
} as const;
