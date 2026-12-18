#!/usr/bin/env python3
"""取得済みの団体コードと全国法令を PostgreSQL に保存し、条文チャンクにする。"""

from __future__ import annotations

import hashlib
import json
import os
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import parse_qsl, urlencode, urlsplit, urlunsplit

import psycopg2
from psycopg2.extras import execute_values

ROOT = Path(__file__).resolve().parents[1]
MUNICIPALITIES = ROOT / "packages" / "laws" / "data" / "municipalities.json"
CORPUS = ROOT / "apps" / "web" / "data" / "national-chunks.json"
MIGRATION = ROOT / "packages" / "db" / "prisma" / "migrations" / "0001_init.sql"
BUILD_CORPUS = ROOT / "scripts" / "build-corpus.py"

FDMA_SOURCES = [
    ("fdma-notice", "通知"),
    ("fdma-guideline", "ガイドライン"),
    ("fdma-manual", "マニュアル"),
]
MUNICIPAL_SOURCES = [
    ("fire-prevention-ordinance", "火災予防条例"),
    ("fire-prevention-rule", "火災予防規則"),
    ("fire-prevention-protocol", "火災予防規程"),
    ("municipal-review-hazmat", "危険物の審査基準"),
    ("municipal-review-equipment", "設備等の審査基準"),
]


def load_env_file(path: Path) -> None:
    if not path.is_file():
        return
    for raw in path.read_text().splitlines():
        line = raw.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        key = key.strip()
        value = value.strip().strip('"').strip("'")
        os.environ.setdefault(key, value)


def database_url() -> str:
    load_env_file(ROOT / "apps" / "web" / ".env.local")
    load_env_file(ROOT / ".env.local")
    url = os.environ.get("DATABASE_URL", "").strip()
    if not url:
        raise SystemExit("DATABASE_URL がありません。")
    parts = urlsplit(url)
    query = [(key, value) for key, value in parse_qsl(parts.query) if key != "schema"]
    return urlunsplit((parts.scheme, parts.netloc, parts.path, urlencode(query), parts.fragment))


def content_hash(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def chunk_text(caption: str, content: str) -> str:
    caption = caption.strip()
    content = content.strip()
    if caption and caption not in content:
        return f"{caption}\n{content}"
    return content


def ensure_schema(conn) -> None:
    with conn.cursor() as cur:
        cur.execute("SELECT to_regclass('public.prefectures')")
        exists = cur.fetchone()[0]
    if exists:
        return
    sql = MIGRATION.read_text()
    with conn.cursor() as cur:
        cur.execute(sql)
    conn.commit()


def refresh_corpus() -> None:
    subprocess.run([sys.executable, str(BUILD_CORPUS)], check=True)


def import_municipalities(conn, master: dict) -> None:
    as_of = master["asOf"]
    with conn.cursor() as cur:
        execute_values(
            cur,
            """
            INSERT INTO prefectures (code, name, as_of)
            VALUES %s
            ON CONFLICT (code) DO UPDATE
              SET name = EXCLUDED.name, as_of = EXCLUDED.as_of
            """,
            [(row["code"], row["name"], as_of) for row in master["prefectures"]],
        )
        execute_values(
            cur,
            """
            INSERT INTO municipalities (
              code, prefecture_code, name, kind, parent_code,
              ordinance_authority_type, ordinance_authority_code,
              ordinance_authority_name, as_of
            )
            VALUES %s
            ON CONFLICT (code) DO UPDATE SET
              prefecture_code = EXCLUDED.prefecture_code,
              name = EXCLUDED.name,
              kind = EXCLUDED.kind,
              ordinance_authority_type = EXCLUDED.ordinance_authority_type,
              ordinance_authority_code = EXCLUDED.ordinance_authority_code,
              ordinance_authority_name = EXCLUDED.ordinance_authority_name,
              as_of = EXCLUDED.as_of
            """,
            [
                (
                    row["code"],
                    row["prefectureCode"],
                    row["name"],
                    row["kind"],
                    None,
                    row["ordinanceAuthorityType"],
                    row["ordinanceAuthorityCode"],
                    row["ordinanceAuthorityName"],
                    as_of,
                )
                for row in master["municipalities"]
            ],
        )
        execute_values(
            cur,
            """
            UPDATE municipalities AS m
            SET parent_code = v.parent_code
            FROM (VALUES %s) AS v(code, parent_code)
            WHERE m.code = v.code
            """,
            [(row["code"], row["parentCode"]) for row in master["municipalities"]],
        )
    conn.commit()


def upsert_source(
    cur,
    *,
    source_id: str,
    catalog_item_id: str,
    scope: str,
    title: str,
    source_url: str,
    source_kind: str,
    status: str,
    note: str,
    municipality_code: str | None = None,
    prefecture_code: str | None = None,
    content_hash_value: str | None = None,
    retrieved_at: datetime | None = None,
) -> str:
    cur.execute(
        """
        SELECT id FROM law_sources
        WHERE catalog_item_id = %s
          AND scope = %s
          AND COALESCE(municipality_code, '') = COALESCE(%s, '')
          AND COALESCE(prefecture_code, '') = COALESCE(%s, '')
        """,
        (catalog_item_id, scope, municipality_code, prefecture_code),
    )
    found = cur.fetchone()
    if found:
        source_id = found[0]
        cur.execute(
            """
            UPDATE law_sources
            SET title = %s,
                source_url = %s,
                source_kind = %s,
                status = %s,
                note = %s,
                content_hash = %s,
                retrieved_at = %s
            WHERE id = %s
            """,
            (
                title,
                source_url,
                source_kind,
                status,
                note,
                content_hash_value,
                retrieved_at,
                source_id,
            ),
        )
        return source_id
    cur.execute(
        """
        INSERT INTO law_sources (
          id, catalog_item_id, scope, municipality_code, prefecture_code,
          title, source_url, source_kind, status, content_hash, retrieved_at, note
        )
        VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
        """,
        (
            source_id,
            catalog_item_id,
            scope,
            municipality_code,
            prefecture_code,
            title,
            source_url,
            source_kind,
            status,
            content_hash_value,
            retrieved_at,
            note,
        ),
    )
    return source_id


def import_national_laws(conn, corpus: dict) -> tuple[int, int]:
    retrieved_at = datetime.fromisoformat(corpus["retrievedAt"].replace("Z", "+00:00"))
    chunks_by_law: dict[str, list[dict]] = {}
    for chunk in corpus["chunks"]:
        chunks_by_law.setdefault(chunk["catalogItemId"], []).append(chunk)

    imported_laws = 0
    imported_chunks = 0
    with conn.cursor() as cur:
        for law in corpus["laws"]:
            law_chunks = chunks_by_law.get(law["catalogItemId"], [])
            texts = [chunk_text(chunk.get("caption", ""), chunk["content"]) for chunk in law_chunks]
            raw_text = "\n\n".join(
                f"{chunk['article']}\n{text}" for chunk, text in zip(law_chunks, texts)
            )
            digest = content_hash(raw_text)
            source_id = upsert_source(
                cur,
                source_id=f"source:{law['catalogItemId']}",
                catalog_item_id=law["catalogItemId"],
                scope="national",
                title=law["title"],
                source_url=law["sourceUrl"],
                source_kind="egov",
                status="imported",
                note=f"e-Gov {law['lawId']} {law['revisionId']}",
                content_hash_value=digest,
                retrieved_at=retrieved_at,
            )
            cur.execute(
                """
                SELECT id, content_hash FROM law_documents
                WHERE source_id = %s AND is_current
                """,
                (source_id,),
            )
            current = cur.fetchone()
            if current and current[1] == digest:
                cur.execute(
                    "SELECT count(*) FROM law_chunks WHERE document_id = %s",
                    (current[0],),
                )
                imported_chunks += cur.fetchone()[0]
                imported_laws += 1
                continue

            started = datetime.now(timezone.utc)
            run_id = f"run:{law['catalogItemId']}:{started.strftime('%Y%m%d%H%M%S')}"
            cur.execute(
                """
                INSERT INTO import_runs (id, source_id, started_at, status, message)
                VALUES (%s, %s, %s, 'running', '')
                """,
                (run_id, source_id, started),
            )
            if current:
                cur.execute(
                    "UPDATE law_documents SET is_current = FALSE WHERE id = %s",
                    (current[0],),
                )
            document_id = f"doc:{law['catalogItemId']}:{digest[:16]}"
            cur.execute(
                """
                INSERT INTO law_documents (
                  id, source_id, retrieved_at, content_hash, raw_text, is_current
                )
                VALUES (%s, %s, %s, %s, %s, TRUE)
                ON CONFLICT (id) DO UPDATE
                  SET retrieved_at = EXCLUDED.retrieved_at,
                      raw_text = EXCLUDED.raw_text,
                      is_current = TRUE
                """,
                (document_id, source_id, retrieved_at, digest, raw_text),
            )
            cur.execute("DELETE FROM law_chunks WHERE document_id = %s", (document_id,))
            execute_values(
                cur,
                """
                INSERT INTO law_chunks (
                  id, document_id, chunk_index, article, content, scope, catalog_item_id
                )
                VALUES %s
                """,
                [
                    (
                        chunk["id"],
                        document_id,
                        index,
                        chunk["article"],
                        text,
                        "national",
                        chunk["catalogItemId"],
                    )
                    for index, (chunk, text) in enumerate(zip(law_chunks, texts))
                ],
            )
            cur.execute(
                """
                UPDATE import_runs
                SET finished_at = %s, status = 'succeeded', message = %s
                WHERE id = %s
                """,
                (
                    datetime.now(timezone.utc),
                    f"{len(law_chunks)} chunks",
                    run_id,
                ),
            )
            imported_laws += 1
            imported_chunks += len(law_chunks)
    conn.commit()
    return imported_laws, imported_chunks


def import_unfetched_sources(conn, master: dict) -> int:
    rows = []
    for catalog_item_id, title in FDMA_SOURCES:
        rows.append(
            (
                f"source:fdma:{catalog_item_id}",
                catalog_item_id,
                "fdma",
                None,
                None,
                title,
                "",
                "fdma",
                "not_imported",
                "消防庁の通知・ガイドライン・マニュアルは未取得です。",
            )
        )
    for municipality in master["municipalities"]:
        authority = municipality["ordinanceAuthorityName"]
        for catalog_item_id, title in MUNICIPAL_SOURCES:
            rows.append(
                (
                    f"source:{municipality['code']}:{catalog_item_id}",
                    catalog_item_id,
                    "municipality",
                    municipality["code"],
                    municipality["prefectureCode"],
                    f"{municipality['name']} {title}",
                    "",
                    "municipality",
                    "not_imported",
                    f"{authority}の公式本文は未取得です。",
                )
            )
    with conn.cursor() as cur:
        execute_values(
            cur,
            """
            INSERT INTO law_sources (
              id, catalog_item_id, scope, municipality_code, prefecture_code,
              title, source_url, source_kind, status, note
            )
            VALUES %s
            ON CONFLICT (id) DO UPDATE SET
              title = EXCLUDED.title,
              status = EXCLUDED.status,
              note = EXCLUDED.note
            """,
            rows,
        )
    conn.commit()
    return len(rows)


def main() -> None:
    if "--fetch" in sys.argv:
        refresh_corpus()
    if not MUNICIPALITIES.is_file() or not CORPUS.is_file():
        raise SystemExit("先に python3 scripts/build-corpus.py を実行してください。")

    master = json.loads(MUNICIPALITIES.read_text())
    corpus = json.loads(CORPUS.read_text())
    conn = psycopg2.connect(database_url())
    try:
        ensure_schema(conn)
        import_municipalities(conn, master)
        laws, chunks = import_national_laws(conn, corpus)
        pending = import_unfetched_sources(conn, master)
        with conn.cursor() as cur:
            cur.execute("SELECT count(*) FROM prefectures")
            prefectures = cur.fetchone()[0]
            cur.execute("SELECT count(*) FROM municipalities")
            municipalities = cur.fetchone()[0]
            cur.execute(
                """
                SELECT count(*) FROM law_chunks c
                JOIN law_documents d ON d.id = c.document_id
                WHERE d.is_current AND c.scope = 'national'
                """
            )
            current_chunks = cur.fetchone()[0]
        print(
            f"prefectures={prefectures} municipalities={municipalities} "
            f"laws={laws} chunks={chunks} current_chunks={current_chunks} "
            f"pending_sources={pending}"
        )
    finally:
        conn.close()


if __name__ == "__main__":
    main()
