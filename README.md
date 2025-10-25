# Web3Auth React Example

## 概要

Web3Auth の pre-generation API と Single Factor Auth SDK で一致するアドレスが取得できることを確認するプロジェクトです。

## 環境設定

- `.env.example` を `.env` に変更して、 Web3Auth から必要なパラメータを設定してください。
- web3auth の project settings -> domains から whitelist で `http://localhost:3000` を追加してください。

## Pre-generation API の実行

以下のコマンドで Pre-generation API を実行し取得した wallet address を表示します。

```sh
npm install
npx tsx lookup.ts email@example.com
```

## フロントエンドの実行

以下のコマンドでフロントエンドが起動します。
email, code を入力してログインに成功すると wallet address などの情報を取得できます。

```sh
npm install
npm run dev
```
