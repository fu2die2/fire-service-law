import { findMunicipality, prefectureName } from "@fire-service-law/laws";
import { NextResponse } from "next/server";
import { generateGroundedAnswer, hasGeminiKey } from "@/server/gemini";
import { excerptOf, retrieveNationalChunks } from "@/server/retrieve";

type ChatRequest = {
  question?: string;
  municipalityCode?: string;
};

function localNotice(municipalityCode: string) {
  const municipality = findMunicipality(municipalityCode);
  if (!municipality) {
    return null;
  }
  const place = `${prefectureName(municipality.prefectureCode)}${municipality.name}`;
  return {
    municipalityCode: municipality.code,
    place,
    authorityName: municipality.ordinanceAuthorityName,
    status: "not_imported" as const,
    message: `${place}の火災予防条例など（${municipality.ordinanceAuthorityName}）は未取込です。回答は全国の法令だけを使います。`,
  };
}

export async function POST(request: Request) {
  const body = (await request.json()) as ChatRequest;
  const question = body.question?.trim() ?? "";
  const municipalityCode = body.municipalityCode?.trim() ?? "";
  if (!question) {
    return NextResponse.json({ error: "質問を入力してください。" }, { status: 400 });
  }
  const local = localNotice(municipalityCode);
  if (!local) {
    return NextResponse.json(
      { error: "都道府県と市区町村を選んでください。" },
      { status: 400 },
    );
  }

  const retrievedResult = await retrieveNationalChunks(question);
  const retrieved = retrievedResult.chunks;
  const citations = retrieved.map((chunk) => ({
    id: chunk.id,
    lawName: chunk.lawName,
    article: chunk.article,
    excerpt: excerptOf(chunk.content),
    scope: "national" as const,
  }));

  const sources = retrieved
    .map(
      (chunk, index) =>
        `[${index + 1}] ${chunk.lawName} ${chunk.article}\n${chunk.content.slice(0, 1200)}`,
    )
    .join("\n\n");

  let answer: string;
  let mode: "gemini" | "retrieval";
  if (retrieved.length === 0) {
    mode = "retrieval";
    answer = `${local.message}\n\n取り込んだ全国の法令から、質問に近い条文は見つかりませんでした。`;
  } else if (!hasGeminiKey()) {
    mode = "retrieval";
    answer = `${local.message}\n\n質問に近い条文を示します。Gemini のキーがこの環境に無いため、文章での回答はまだ作っていません。`;
  } else {
    try {
      mode = "gemini";
      answer = await generateGroundedAnswer(
        `場所: ${local.place}\n条例: ${local.message}\n\n質問:\n${question}\n\n条文:\n${sources}`,
      );
      if (!answer.includes("未取込")) {
        answer = `${local.message}\n\n${answer}`;
      }
    } catch (error) {
      mode = "retrieval";
      const reason = error instanceof Error ? error.message : "Gemini を呼び出せませんでした";
      answer = `${local.message}\n\n文章の回答を作れませんでした（${reason}）。近い条文を示します。`;
    }
  }

  return NextResponse.json({
    answer,
    mode,
    place: local.place,
    localOrdinance: local,
    citations,
    corpus: retrievedResult.origin,
    disclaimer:
      "取り込んだ条文に基づく回答です。個別の申請や設置の判断は、所轄の消防署に確認してください。",
  });
}
