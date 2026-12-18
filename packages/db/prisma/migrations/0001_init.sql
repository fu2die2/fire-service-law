CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE prefectures (
  code CHAR(2) PRIMARY KEY,
  name TEXT NOT NULL,
  as_of DATE NOT NULL
);

CREATE TABLE municipalities (
  code CHAR(6) PRIMARY KEY,
  prefecture_code CHAR(2) NOT NULL REFERENCES prefectures(code),
  name TEXT NOT NULL,
  kind TEXT NOT NULL,
  parent_code CHAR(6) REFERENCES municipalities(code),
  ordinance_authority_type TEXT NOT NULL,
  ordinance_authority_code TEXT NOT NULL,
  ordinance_authority_name TEXT NOT NULL,
  abolished_on DATE,
  as_of DATE NOT NULL
);

CREATE INDEX municipalities_prefecture_name_idx ON municipalities (prefecture_code, name);

CREATE TABLE law_sources (
  id TEXT PRIMARY KEY,
  catalog_item_id TEXT NOT NULL,
  scope TEXT NOT NULL,
  municipality_code CHAR(6),
  prefecture_code CHAR(2),
  title TEXT NOT NULL,
  source_url TEXT NOT NULL,
  source_kind TEXT NOT NULL,
  status TEXT NOT NULL,
  content_hash TEXT,
  retrieved_at TIMESTAMPTZ,
  note TEXT NOT NULL DEFAULT ''
);

CREATE UNIQUE INDEX law_sources_identity_idx
  ON law_sources (
    catalog_item_id,
    scope,
    COALESCE(municipality_code, ''),
    COALESCE(prefecture_code, '')
  );

CREATE TABLE law_documents (
  id TEXT PRIMARY KEY,
  source_id TEXT NOT NULL REFERENCES law_sources(id) ON DELETE CASCADE,
  retrieved_at TIMESTAMPTZ NOT NULL,
  content_hash TEXT NOT NULL,
  raw_text TEXT NOT NULL,
  is_current BOOLEAN NOT NULL
);

CREATE UNIQUE INDEX law_documents_current_idx
  ON law_documents (source_id)
  WHERE is_current;

CREATE TABLE law_chunks (
  id TEXT PRIMARY KEY,
  document_id TEXT NOT NULL REFERENCES law_documents(id) ON DELETE CASCADE,
  chunk_index INTEGER NOT NULL,
  article TEXT NOT NULL,
  content TEXT NOT NULL,
  scope TEXT NOT NULL,
  municipality_code CHAR(6),
  prefecture_code CHAR(2),
  catalog_item_id TEXT NOT NULL,
  embedding vector(768),
  embedding_model TEXT,
  UNIQUE (document_id, chunk_index)
);

CREATE INDEX law_chunks_scope_idx ON law_chunks (scope, municipality_code, prefecture_code);

CREATE TABLE import_runs (
  id TEXT PRIMARY KEY,
  source_id TEXT NOT NULL REFERENCES law_sources(id) ON DELETE CASCADE,
  started_at TIMESTAMPTZ NOT NULL,
  finished_at TIMESTAMPTZ,
  status TEXT NOT NULL,
  message TEXT NOT NULL DEFAULT ''
);
