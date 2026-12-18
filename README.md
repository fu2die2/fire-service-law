# 消防法令Q&A

住んでいる都道府県と市区町村を選び、消防法令について質問するアプリです。全国の法令は e-Gov 法令検索から条文を取り込んでいます。市町村の火災予防条例などは、自治体ごとの公式本文を取り込むまで未取込です。

## 必要環境

- Node.js 22
- pnpm 10

## 起動

```bash
pnpm install
pnpm --filter @fire-service-law/web dev
```

Web は http://localhost:3000 です。

文章の回答には、サーバーの環境変数 `GEMINI_API_KEY` を使います。名前は `ai-agent` と同じです。キーが無いときは、近い条文だけを返します。キーをブラウザやアプリに置かないでください。

モバイルアプリの型チェック:

```bash
pnpm --filter @fire-service-law/mobile typecheck
```

開発サーバー:

```bash
pnpm --filter @fire-service-law/mobile dev
```

モバイルの質問は `EXPO_PUBLIC_API_URL` の Web API に送ります。未指定なら `http://localhost:3000` です。

## 画面

- ホーム: 都道府県と市区町村を選び、質問して回答を続けて読めます
- 回答: 直前の質問と回答、根拠の条文
- 法令一覧: 全国共通は取込済、選んだ市町村の条例は未取込

市区町村の一覧は総務省の全国地方公共団体コード（令和6年1月1日）です。政令市の区は親の市の条例、東京23区は東京都の条例を見ます。

条文と団体コードを取り直し、PostgreSQL に保存して条文チャンクにするとき:

```bash
python3 scripts/build-corpus.py
python3 scripts/import-db.py
```

`python3 scripts/import-db.py --fetch` は、取得から保存、チャンクまでを続けて行います。`DATABASE_URL` が必要です。表定義は `packages/db/prisma/schema.prisma` です。市町村の火災予防条例などは全国の取得元が無いため、取り込みでは未取込として登録します。

`DATABASE_URL` があり、条文チャンクが入っていれば、回答はデータベースのチャンクを使います。無いときは条文ファイルを使います。

## CI

pull request と `main` への push で、共通パッケージと Mobile の型チェック、DB スキーマの検証、Web の lint とビルドが動きます。定義は `.github/workflows/ci.yml` です。
