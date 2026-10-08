# Cost Sheet 取り込みマニュアル（媒体・代理店様向け）

弊社より発行された共有リンク情報を使って、Cost Sheet データをアップロードする手順です。
JWT等のログインは不要です。

---

## 1. 事前にお渡しする情報

弊社担当者より、以下を安全な方法（URLとパスワードは別経路）で共有します。

| 項目 | 説明 |
|---|---|
| ベース URL | 接続先ホスト（例: `https://<環境ホスト>`） |
| token | 共有リンクのURLに含まれる識別子（`/cost-sheet/share/<token>`） |
| パスワード | リクエストヘッダ `X-Share-Password` に設定する値（**一度だけ表示**されるため保管必須） |
| 有効期限 | 期限切れ後は再発行が必要です |
| agent 固定値 | 共有リンク作成時に指定された値。送信データの `agent` はこれと**完全一致**が必須 |

---

## 2. API 概要

| 項目 | 内容 |
|---|---|
| Method | `POST` |
| Path | `/marketing/api/v1/cost-sheet/shared/{token}/upload` |
| 認証 | JWT不要。ヘッダ `X-Share-Password` 必須 |
| Content-Type | `application/json` |
| Body | **JSON 配列**（CSVファイル添付やmultipartではありません） |
| 上限 | 1リクエストあたり最大 **500行** |

---

## 3. リクエスト例

### ヘッダ

```
Content-Type: application/json
X-Share-Password: <共有パスワード>
```

### Body（配列）

```json
[
  {
    "date": "2026-07-01",
    "agent": "google",
    "appid": "g123",
    "campaign": "g123_Summer_A",
    "adgroup": "AG_kw_10",
    "origin_cost": 260000,
    "currency": "JPY",
    "country": "JP"
  }
]
```

### フィールド説明

| フィールド | 必須 | 説明 |
|---|---|---|
| `date` | ○ | `YYYY-MM-DD` |
| `agent` | ○ | 弊社指定の値と**完全一致**必須 |
| `appid` | ○ | アプリID |
| `campaign` | ○ | キャンペーン名 |
| `adgroup` | | デフォルト `""` |
| `origin_cost` | | 原価。デフォルト `0` |
| `currency` | | デフォルト `JPY` |
| `country` | | デフォルト `""` |
| `cv` / `clicks` / `impressions` | | デフォルト `0` |
| `game_region` | | デフォルト `GLOBAL` |
| `is_excluded` | | デフォルト `false` |

> **重要:** `agent` が指定値と異なる行があるとエラーになります。

---

## 4. 実行手順（curl 例）

```bash
curl -X POST "https://<ホスト>/marketing/api/v1/cost-sheet/shared/<TOKEN>/upload" \
  -H "Content-Type: application/json" \
  -H "X-Share-Password: <PASSWORD>" \
  -d '[
    {
      "date": "2026-07-01",
      "agent": "google",
      "appid": "g123",
      "campaign": "g123_Summer_A",
      "adgroup": "AG_kw_10",
      "origin_cost": 260000,
      "currency": "JPY",
      "country": "JP"
    }
  ]'
```

Python等、他言語で実装される場合も上記のURL・ヘッダ・Bodyの形式に沿って送信してください。

---

## 5. 結果の見方

| HTTP | 意味 |
|---|---|
| `200` | 成功（upsert結果がJSONで返る） |
| `401` | パスワード不正・認証失敗 |
| `404` | token無効・期限切れ・取り消し済み |
| `400` | 行数超過、agent不一致など |
| `422` | 行データのバリデーション失敗（詳細は `errors`） |

---

## 6. 注意事項

* CSVファイルの直接アップロードではなく、**JSON配列**で送信してください
* 同一キーのデータは upsert（更新）されます
* パスワードを他者に転送する場合は、URLとは別の経路で共有してください
* リンク期限切れ後は弊社担当者へ再発行をご依頼ください
* ブラウザから同じ共有リンクで画面操作も可能です（APIは自動化用）

---

## 7. 補足API（任意）

送信前の疎通確認や、送信済みデータの確認に利用できます。

**接続確認 / マスタ確認**
```
GET /marketing/api/v1/cost-sheet/shared/{token}/meta
Header: X-Share-Password: <PASSWORD>
```

**送信済みデータの一覧参照**（弊社側で `read` 権限を付与している場合のみ）
```
GET /marketing/api/v1/cost-sheet/shared/{token}?page=1&page_size=100
Header: X-Share-Password: <PASSWORD>
```
