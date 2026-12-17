/** 画面確認用の静的データ。法令本文は持たない。 */

export type ImportStatus = "not_imported";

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
};

const notImported = { status: "not_imported" } as const;

export const lawCatalog: LawCategory[] = [
  {
    id: "fire-service",
    name: "消防法令",
    items: [
      { id: "fire-service-act", name: "消防法", ...notImported },
      { id: "fire-service-order", name: "消防法施行令", ...notImported },
      { id: "fire-service-regulation", name: "消防法施行規則", ...notImported },
    ],
  },
  {
    id: "hazardous-materials",
    name: "危険物規制",
    items: [
      {
        id: "hazmat-cabinet-order",
        name: "危険物の規制に関する政令",
        ...notImported,
      },
      {
        id: "hazmat-ministerial-rule",
        name: "危険物の規制に関する規則",
        ...notImported,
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
      { id: "building-standards-act", name: "建築基準法", ...notImported },
      {
        id: "building-standards-order",
        name: "建築基準法施行令",
        ...notImported,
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

export const sampleAnswer = {
  disclaimer: "これはサンプルで、法令本文は未接続です。",
  body: "これは画面確認用のサンプル回答です。質問の内容を法令から調べた結果ではありません。下に並べている法令名・条・該当箇所もダミーであり、設置基準や手続きの判断には使えません。",
  citations: [
    {
      id: "sample-fire-service-act",
      lawName: "消防法",
      article: "第○条（ダミー）",
      excerpt:
        "（ダミー）消防用設備等の設置および維持について書かれている箇所、という体裁の見本です。本文は未取込です。",
    },
    {
      id: "sample-hazmat-order",
      lawName: "危険物の規制に関する政令",
      article: "第○条（ダミー）",
      excerpt:
        "（ダミー）危険物の指定について書かれている箇所、という体裁の見本です。本文は未取込です。",
    },
    {
      id: "sample-building-standards-act",
      lawName: "建築基準法",
      article: "第○条（ダミー）",
      excerpt:
        "（ダミー）建築物の防火に関する箇所、という体裁の見本です。本文は未取込です。",
    },
  ] satisfies Citation[],
};

export const copy = {
  appName: "消防法令Q&A",
  nav: {
    home: "ホーム",
    answer: "回答",
    laws: "法令一覧",
  },
  home: {
    title: "質問する",
    lead: "消防法令について質問を入力します。送信すると回答画面で、入力した内容を確認できます。",
    label: "質問",
    placeholder: "例: 防火対象物に置く消火器の基準を教えてください",
    submit: "送信",
    emptyError: "質問を入力してください。",
    note: "回答はサンプルです。法令本文にはまだ接続していません。",
  },
  answer: {
    title: "回答",
    questionHeading: "質問",
    emptyQuestion: "質問がまだありません。ホームから質問を送ってください。",
    answerHeading: "サンプル回答",
    citationHeading: "根拠法令",
    lawNameLabel: "法令名",
    articleLabel: "条",
    excerptLabel: "該当箇所",
  },
  laws: {
    title: "法令一覧",
    lead: "収録予定の法令です。更新日や本文はまだありません。",
  },
} as const;
