# Web3Auth SFA (Single Factor Auth) 実装

## 🎯 概要

このプロジェクトは Web3Auth の Single Factor Auth SDK を使用して、Email Passwordless ログインを実装しています。

**重要**: この実装は **Lookup API と完全互換** です。

## 📦 必要なパッケージ

```bash
npm install @web3auth/single-factor-auth @web3auth/ethereum-provider ethers
```

## 🚀 使い方

### 1. 開発サーバーの起動

```bash
npm install
npm run dev
```

### 2. ログインフロー

1. Email アドレスを入力
2. "Send Verification Code" をクリック
3. Email に届いた 6 桁のコードを入力
4. "Verify Code" をクリック
5. ウォレットアドレスが表示される

### 3. Lookup API でアドレスを確認

```bash
node lookup.js your-email@example.com
```

**結果**: SFA でログインしたアドレスと Lookup API のアドレスが一致するはずです！

## 📁 ファイル構成

- `src/AppSFA.tsx` - SFA SDK を使用したメイン実装
- `src/index.tsx` - エントリーポイント（SFA を使用するように変更済み）
- `lookup.js` - Lookup API でアドレスを取得するスクリプト

## 🔧 実装の詳細

### AppSFA.tsx の主要な部分

```typescript
import { Web3Auth } from '@web3auth/single-factor-auth';
import { EthereumPrivateKeyProvider } from '@web3auth/ethereum-provider';

// 1. Provider を作成
const privateKeyProvider = new EthereumPrivateKeyProvider({
  config: { chainConfig }
});

// 2. Web3Auth インスタンスを作成
const web3auth = new Web3Auth({
  clientId,
  web3AuthNetwork: 'sapphire_devnet',
  privateKeyProvider,
});

// 3. 初期化
await web3auth.init();

// 4. Email Passwordless で取得した idToken でログイン
await web3auth.connect({
  verifier: 'web3auth-auth0-email-passwordless-sapphire-devnet',
  verifierId: email,
  idToken: token,
});

// 5. アドレスを取得
const ethersProvider = new ethers.BrowserProvider(web3auth.provider);
const signer = await ethersProvider.getSigner();
const address = await signer.getAddress();
```

## ✅ Modal SDK との違い

### Modal SDK (@web3auth/modal)
- ❌ UI 付き（モーダル）
- ❌ Lookup API と互換性なし（useSFAKey: true でも不一致）
- ✅ 簡単に実装できる

### SFA SDK (@web3auth/single-factor-auth)
- ✅ Lookup API と完全互換
- ✅ 決定的なウォレットアドレス生成
- ❌ UI を自分で実装する必要がある
- ❌ Email Passwordless のフローも自分で実装

## 🔑 環境変数

`.env` ファイルに以下を設定:

```bash
WEB3AUTH_CLIENT_ID=your_client_id_here
WEB3AUTH_VERIFIER_NAME=web3auth-auth0-email-passwordless-sapphire-devnet
WEB3AUTH_NETWORK=sapphire_devnet
```

## 📝 Email Passwordless API

SFA SDK は UI を提供しないため、Email Passwordless のフローを自分で実装する必要があります：

### 1. 検証コードを送信

```javascript
POST https://api.web3auth.io/passwordless-service/api/v3/auth/passwordless/start
{
  "client_id": "YOUR_CLIENT_ID",
  "web3auth_client_id": "YOUR_CLIENT_ID",
  "connection": "email",
  "login_hint": "user@example.com",
  "network": "sapphire_devnet",
  "flow_type": "code",
  "version": "web3auth-10"
}
```

### 2. コードを検証して ID トークンを取得

```javascript
POST https://api.web3auth.io/passwordless-service/api/v3/auth/passwordless/verify
{
  "client_id": "YOUR_CLIENT_ID",
  "login_hint": "user@example.com",
  "code": "123456",
  "connection": "email",
  "network": "sapphire_devnet",
  "flow_type": "code",
  "version": "web3auth-10"
}
```

レスポンスの `data.id_token` を使用して `web3auth.connect()` を呼び出します。

## 🎯 アドレスの一致を確認

### ステップ 1: Lookup API でアドレスを取得

```bash
node lookup.js test@example.com
```

出力例:
```
Wallet address: 0x19623be349f88F089F8C1811f8AC810ff6820b36
```

### ステップ 2: SFA でログイン

1. アプリを起動: `npm run dev`
2. `test@example.com` でログイン
3. 表示されるアドレスを確認

### ステップ 3: 一致を確認

両方のアドレスが **完全に一致**するはずです！

## 🚨 トラブルシューティング

### Q: アドレスが一致しない
A: Verifier 名が完全一致しているか確認してください。`.env` ファイルと Dashboard の Verifier 名を確認。

### Q: Email が届かない
A: 迷惑メールフォルダを確認してください。または、別のメールアドレスで試してください。

### Q: ビルドエラーが発生する
A: `node_modules` を削除して再インストール:
```bash
rm -rf node_modules package-lock.json
npm install
```

## 📚 参考リンク

- [Web3Auth SFA SDK Documentation](https://web3auth.io/docs/sdk/core-kit/sfa-web)
- [SFA SDK Repository](https://github.com/Web3Auth/single-factor-auth)
- [Wallet Pregeneration API](https://docs.metamask.io/embedded-wallets/features/wallet-pregeneration/)

## 🎉 まとめ

SFA SDK を使用することで:
- ✅ Lookup API と完全に一致するアドレスが取得できる
- ✅ ログイン前にアドレスを予測できる
- ✅ 決定的なウォレット生成が可能

Modal SDK の `useSFAKey: true` では実現できなかった、**真の事前生成**が可能になります！
