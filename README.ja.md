# AFT OpenAPI 金の模擬レート取得サンプル（XAUUSD）

[AFT 開発者センター](https://open.afttmarkets.com/ja/) · [模擬ワークベンチ](https://open.afttmarkets.com/ja/workbench/) · [Postman ワークスペース](https://www.postman.com/asiafuturetrading/aft-openapi-examples/overview) · [English](README.md) · [简体中文](README.zh-CN.md) · [한국어](README.ko.md) · [変更履歴](CHANGELOG.md)

[金価格 API ガイド](https://open.afttmarkets.com/ja/examples/gold-price-api/) · [Postman でサンプルを見る](https://www.postman.com/asiafuturetrading/aft-openapi-examples/collection/assx3cl/aft-openapi-quote-examples) · [Run in Postman](https://god.gw.postman.com/run-collection/60997276-a0fba7a7-13b1-483a-afca-f96c36ada841?action=collection%2Ffork&source=rip_markdown&collection-url=entityId%3D60997276-a0fba7a7-13b1-483a-afca-f96c36ada841%26entityType%3Dcollection%26workspaceId%3D6bcd066e-27c1-43bf-b05f-3d604358801a)

Postman にサインインすると、ご自身のワークスペースにコレクションをコピーできます。コピー後、模擬サーバーを別途起動してください。

金（XAUUSD）の模擬レートを使って、Asia Future Trading（AFT）の `GET /v1/quotes/{symbolId}` のレスポンスを比較できます。最新レート、遅延レート、レートがない場合、未登録の銘柄コードの 4 種類を用意しています。[Postman コレクション](AFT-Quotes.postman_collection.json)に保存された例を確認するか、[OpenAPI サンプル](openapi.json)をローカルで実行してください。追加パッケージ、取引口座、API キーは不要です。

[AFT Standard 0.5.0 公開仕様](https://open.afttmarkets.com/specs/ja/standard/openapi.json)では、この操作のステータスは `design` です。サンプルはレスポンスの形式だけをローカルで再現します。価格と時刻は固定された架空のデータで、実際の取引には使えません。

## ローカルでレートを取得する

リポジトリのルートフォルダーで Node.js 20 以降を使い、模擬サーバーを起動します。

```sh
node mock.mjs
```

サーバーを起動したまま、同じフォルダーで別のターミナルを開き、次のいずれかを実行します。Python のサンプルには Python 3.10 以降が必要です。

```sh
node examples/quote.mjs fresh
python examples/quote.py stale
curl http://127.0.0.1:8765/v1/quotes/symbol_gold_demo
```

最初のコマンドの出力例です。

```text
Simulated quote for symbol_gold_demo (HTTP 200)
Data status: fresh
bid: 2400.00
ask: 2400.20
last: unavailable
```

サーバーは `127.0.0.1:8765` でのみリクエストを受け付けます。停止するには Ctrl+C を押してください。実際の認証情報は入力しないでください。

## レスポンスを比較する

Python と Node.js で共通のシナリオ名を使います。表の銘柄 ID はローカルのテストデータを選ぶためのものです。

| シナリオ | 模擬銘柄 ID | HTTP | 確認する点 |
| --- | --- | --- | --- |
| `fresh` | `symbol_gold_demo` | 200 | 買い気配と売り気配があっても、直近の約定価格が `null` の場合があります。 |
| `stale` | `symbol_gold_delayed` | 200 | 価格を表示する前に `data.delayed` と `meta.dataStatus` の両方を確認します。 |
| `unavailable` | `symbol_gold_empty` | 200 | 登録済みの銘柄ですが、レートがありません。`null` と 0 を区別してください。 |
| `missing` | `symbol_missing` | 404 | 未登録の銘柄 ID です。`data` の代わりにレスポンスの最上位にある `code` を確認します。 |

価格は 10 進数の文字列です。小数点以下の桁数と末尾のゼロを保持してください。時刻は UTC のミリ秒単位です。同じサンプルの `data.sourceTime` と `meta.asOf` を比較すると遅延を確認できます。`fresh` はサンプルの基準時刻で最新であることを表します。

## Postman

[AFT-Quotes.postman_collection.json](AFT-Quotes.postman_collection.json) をインポートし、リクエストを展開すると、サーバーを起動せずに保存済みの例を確認できます。**Send** を使うには、模擬サーバーを起動し、Postman デスクトップアプリまたは Desktop Agent を使用してください。認証は **No Auth** のままにします。環境やリクエスト前のスクリプトは不要です。

## サンプルを検証する

[openapi.json](openapi.json) にはローカル用の OpenAPI 3.1 定義と模擬レスポンスが含まれます。模擬サーバーと Postman コレクション生成ツールはこのファイルを参照します。テストデータを変更したら、コレクションを再生成してテストを実行します。

```sh
node scripts/postman.mjs
node --test
```

テストでは一時的なローカルポートを使い、レスポンス本文、HTTP ステータス、リクエストの送信先を検証します。スクリーンショット、Issue、サンプルファイルには架空のデータだけを使い、口座情報や認証情報は含めないでください。

## 会社情報と規制について

Asia Future Trading（AFT）はブランド名です。[AFT 公式サイト](https://www.afttmarkets.com/ja/)は **Asia Future Trading Corporation Limited** が運営しています。同社はセントビンセントおよびグレナディーン諸島で法人登録されています。登録番号は **25606 BC 2019** です。法人登録だけでは金融サービスの提供は許可されません。

**ASIA FUTURE PRIME PTY LTD** は、上記の運営会社とは別のオーストラリア法人です（ACN 693 357 916、[ABN 21 693 357 916](https://abr.business.gov.au/ABN/View?abn=21693357916)）。同社が保有する[オーストラリア金融サービスライセンス第 700318 号](https://service.asic.gov.au/search/EntityDetail?LicenceNumber=700318&PermissionType=Australian%20financial%20services%20licensees&licenceName=ASIA%20FUTURE%20PRIME%20PTY%20LTD)の対象は、オーストラリア証券投資委員会（ASIC）が明示するサービスのうち、**ホールセール顧客（Wholesale Clients）向けのものに限られます**。このライセンスは上記のサイト運営会社には適用されません。AFT はオーストラリア国内のお客様にサービスを提供していません。

契約の相手方となる法人は[顧客契約書](https://www.afttmarkets.com/ja/company/legal-documents#doc-client-agreement)でご確認ください。レバレッジ商品の取引には高い損失リスクが伴います。[リスクに関する警告](https://www.afttmarkets.com/ja/company/legal-documents#doc-risk-warning-statement)と[法的文書](https://www.afttmarkets.com/ja/company/legal-documents)をご確認ください。

## お問い合わせとコミュニティ

[AFT へのお問い合わせ](https://www.afttmarkets.com/ja/company/contact) · [Trustpilot のユーザーレビューと運営からのお知らせ](https://www.trustpilot.com/review/afttmarkets.com)

[LinkedIn](https://www.linkedin.com/company/asia-future-trading/) · [YouTube](https://www.youtube.com/@aftbrokerofficial) · [X](https://x.com/AFTmarketglobal) · [Instagram](https://www.instagram.com/aftglobal.official/) · [Facebook](https://www.facebook.com/profile.php?id=61595363702807) · [Threads](https://www.threads.com/@aftglobalofficial)
