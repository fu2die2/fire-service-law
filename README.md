# 消防法令Q&A

消防法令の質問に答えるアプリの画面骨組みです。法令の取り込み、検索、AI回答、認証、課金はまだありません。表示している回答と法令一覧はサンプルです。

## 必要環境

- Node.js 22
- pnpm 10

## 起動

```bash
pnpm install
pnpm --filter @fire-service-law/web dev
```

Web は http://localhost:3000 です。

モバイルアプリの型チェック:

```bash
pnpm --filter @fire-service-law/mobile typecheck
```

開発サーバー:

```bash
pnpm --filter @fire-service-law/mobile dev
```

## 画面

- ホーム: 質問を入力して送信すると、回答画面へ進みます
- 回答: 入力した質問、サンプル回答、根拠法令のダミー引用
- 法令一覧: 未取込の法令をカテゴリごとに表示します

共通の文言とダミーデータは `packages/laws` にあります。

## CI

pull request と `main` への push で、共通パッケージと Mobile の型チェック、Web の lint とビルドが動きます。定義は `.github/workflows/ci.yml` です。
