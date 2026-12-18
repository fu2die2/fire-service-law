#!/usr/bin/env python3
"""総務省の団体コードと e-Gov の全国法令から、選択用マスタと条文チャンクを作る。"""

from __future__ import annotations

import json
import urllib.request
import xml.etree.ElementTree as ET
import zipfile
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "packages" / "laws" / "data"
WEB_DATA = ROOT / "apps" / "web" / "data"
NS = {"m": "http://schemas.openxmlformats.org/spreadsheetml/2006/main"}
CODE_URL = "https://www.soumu.go.jp/main_content/000925835.xlsx"
CODE_AS_OF = "2024-01-01"

LAWS = [
    ("fire-service-act", "323AC1000000186", "消防法"),
    ("fire-service-order", "336CO0000000037", "消防法施行令"),
    ("fire-service-regulation", "336M50000008006", "消防法施行規則"),
    ("hazmat-cabinet-order", "334CO0000000306", "危険物の規制に関する政令"),
    ("hazmat-ministerial-rule", "334M50000002055", "危険物の規制に関する規則"),
    ("building-standards-act", "325AC0000000201", "建築基準法"),
    ("building-standards-order", "325CO0000000338", "建築基準法施行令"),
]


def fetch(url: str) -> bytes:
    request = urllib.request.Request(url, headers={"User-Agent": "fire-service-law-corpus/1.0"})
    with urllib.request.urlopen(request, timeout=120) as response:
        return response.read()


def shared_strings(archive: zipfile.ZipFile) -> list[str]:
    root = ET.fromstring(archive.read("xl/sharedStrings.xml"))
    strings: list[str] = []
    for item in root.findall("m:si", NS):
        parts: list[str] = []
        for child in list(item):
            tag = child.tag.split("}")[-1]
            if tag == "t":
                parts.append(child.text or "")
            elif tag == "r":
                for text in child.findall("m:t", NS):
                    parts.append(text.text or "")
        strings.append("".join(parts))
    return strings


def sheet_rows(archive: zipfile.ZipFile, sheet: str, strings: list[str]) -> list[list[str]]:
    root = ET.fromstring(archive.read(sheet))
    rows: list[list[str]] = []
    for row in root.findall("m:sheetData/m:row", NS):
        values: list[str] = []
        for cell in row.findall("m:c", NS):
            value = cell.find("m:v", NS)
            if cell.get("t") == "s" and value is not None and value.text:
                values.append(strings[int(value.text)])
            elif value is not None and value.text:
                values.append(value.text)
            else:
                values.append("")
        rows.append((values + ["", "", "", "", ""])[:5])
    return rows


def kind_of(name: str, designated: set[str]) -> str:
    if name in designated:
        return "designated_city"
    if name.endswith("区"):
        return "ward"
    if name.endswith("市"):
        return "city"
    if name.endswith("町"):
        return "town"
    if name.endswith("村"):
        return "village"
    return "city"


def build_municipalities(xlsx: Path) -> dict:
    archive = zipfile.ZipFile(xlsx)
    strings = shared_strings(archive)
    bodies = sheet_rows(archive, "xl/worksheets/sheet1.xml", strings)[1:]
    designated_rows = sheet_rows(archive, "xl/worksheets/sheet2.xml", strings)[1:]

    prefectures = []
    municipalities = []
    for code, pref_name, city_name, _pref_kana, _city_kana in bodies:
        if not city_name:
            prefectures.append({"code": code[:2], "name": pref_name})
            continue
        municipalities.append(
            {
                "code": code,
                "prefectureCode": code[:2],
                "name": city_name,
                "parentCode": None,
            }
        )

    designated_codes = {row[0] for row in designated_rows if not row[2].endswith("区") or any(
        body[0] == row[0] for body in bodies
    )}
    # 政令市の本体は sheet1 にあり、sheet2 にも再掲される。区だけを足す。
    body_codes = {item["code"] for item in municipalities}
    designated_city_codes = {row[0] for row in designated_rows if row[0] in body_codes}
    designated_names = {
        item["name"] for item in municipalities if item["code"] in designated_city_codes
    }

    for code, _pref_name, name, _pref_kana, _city_kana in designated_rows:
        if code in body_codes:
            continue
        parent = next(
            (
                item
                for item in municipalities
                if item["code"] in designated_city_codes and name.startswith(item["name"])
            ),
            None,
        )
        municipalities.append(
            {
                "code": code,
                "prefectureCode": code[:2],
                "name": name,
                "parentCode": parent["code"] if parent else None,
            }
        )

    by_code = {item["code"]: item for item in municipalities}
    for item in municipalities:
        name = item["name"]
        item["kind"] = "ward" if item["parentCode"] else kind_of(name, designated_names)
        if item["prefectureCode"] == "13" and name.endswith("区") and item["parentCode"] is None:
            item["kind"] = "special_ward"
            item["ordinanceAuthorityType"] = "prefecture"
            item["ordinanceAuthorityCode"] = "13"
        elif item["parentCode"]:
            item["ordinanceAuthorityType"] = "municipality"
            item["ordinanceAuthorityCode"] = item["parentCode"]
        else:
            item["ordinanceAuthorityType"] = "municipality"
            item["ordinanceAuthorityCode"] = item["code"]
        item["ordinanceAuthorityName"] = (
            "東京都"
            if item["ordinanceAuthorityType"] == "prefecture"
            else by_code[item["ordinanceAuthorityCode"]]["name"]
        )

    municipalities.sort(key=lambda item: item["code"])
    return {
        "asOf": CODE_AS_OF,
        "source": "総務省 全国地方公共団体コード",
        "sourceUrl": "https://www.soumu.go.jp/denshijiti/code.html",
        "prefectures": prefectures,
        "municipalities": municipalities,
    }


def text_of(element: ET.Element) -> str:
    return " ".join("".join(element.itertext()).split())


def chunks_for(catalog_id: str, law_id: str, title: str, xml_bytes: bytes) -> tuple[dict, list[dict]]:
    root = ET.fromstring(xml_bytes)
    revision = root.findtext(".//law_revision_id") or ""
    law_title = root.findtext(".//LawTitle") or root.findtext(".//law_title") or title
    chunks = []
    for index, article in enumerate(root.findall(".//MainProvision//Article")):
        article_title = (article.findtext("ArticleTitle") or "").strip()
        caption = (article.findtext("ArticleCaption") or "").strip()
        body = text_of(article)
        if not body:
            continue
        label = article_title or f"第{index + 1}条"
        chunks.append(
            {
                "id": f"{catalog_id}:{article.get('Num') or index}",
                "catalogItemId": catalog_id,
                "lawName": law_title,
                "article": label,
                "caption": caption,
                "content": body,
                "scope": "national",
            }
        )
    meta = {
        "catalogItemId": catalog_id,
        "lawId": law_id,
        "title": law_title,
        "revisionId": revision,
        "sourceUrl": f"https://laws.e-gov.go.jp/law/{law_id}",
        "chunkCount": len(chunks),
    }
    return meta, chunks


def main() -> None:
    DATA.mkdir(parents=True, exist_ok=True)
    WEB_DATA.mkdir(parents=True, exist_ok=True)
    xlsx = Path("/tmp/lgcode.xlsx")
    xlsx.write_bytes(fetch(CODE_URL))
    municipalities = build_municipalities(xlsx)
    (DATA / "municipalities.json").write_text(
        json.dumps(municipalities, ensure_ascii=False, separators=(",", ":")),
        encoding="utf-8",
    )

    laws = []
    chunks = []
    for catalog_id, law_id, title in LAWS:
        xml_bytes = fetch(f"https://laws.e-gov.go.jp/api/2/law_file/xml/{law_id}")
        meta, law_chunks = chunks_for(catalog_id, law_id, title, xml_bytes)
        listing = json.loads(
            fetch(
                "https://laws.e-gov.go.jp/api/2/laws?"
                + f"law_id={law_id}&limit=1&response_format=json"
            )
        )
        revision = listing["laws"][0]["revision_info"]["law_revision_id"]
        meta["revisionId"] = revision
        if meta["title"] != title:
            raise SystemExit(f"法令名が一致しません: {title} / {meta['title']}")
        laws.append(meta)
        chunks.extend(law_chunks)
        print(f"{title}: {len(law_chunks)} 条")

    corpus = {
        "retrievedAt": datetime.now(timezone.utc).isoformat(),
        "source": "e-Gov法令検索",
        "license": "公共データ利用規約（第1.0版）",
        "laws": laws,
        "chunks": chunks,
    }
    (WEB_DATA / "national-chunks.json").write_text(
        json.dumps(corpus, ensure_ascii=False, separators=(",", ":")),
        encoding="utf-8",
    )
    print(
        f"municipalities {len(municipalities['municipalities'])} chunks {len(chunks)}"
    )


if __name__ == "__main__":
    main()
