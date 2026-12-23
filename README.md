# AFT OpenAPI examples for simulated gold quotes (XAUUSD)

[AFT Developer Center](https://open.afttmarkets.com/en/) · [Simulated workbench](https://open.afttmarkets.com/en/workbench/) · [Postman workspace](https://www.postman.com/asiafuturetrading/aft-openapi-examples/overview) · [简体中文](README.zh-CN.md) · [한국어](README.ko.md) · [日本語](README.ja.md) · [Changelog](CHANGELOG.md)

[gold price API tutorial](https://open.afttmarkets.com/en/examples/gold-price-api/) · [View examples in Postman](https://www.postman.com/asiafuturetrading/aft-openapi-examples/collection/assx3cl/aft-openapi-quote-examples) · [Run in Postman](https://god.gw.postman.com/run-collection/60997276-a0fba7a7-13b1-483a-afca-f96c36ada841?action=collection%2Ffork&source=rip_markdown&collection-url=entityId%3D60997276-a0fba7a7-13b1-483a-afca-f96c36ada841%26entityType%3Dcollection%26workspaceId%3D6bcd066e-27c1-43bf-b05f-3d604358801a)

Sign in to fork the collection into your workspace. A fork only copies the requests. Start the mock separately on your computer.

Explore how Asia Future Trading (AFT) represents a quote in `GET /v1/quotes/{symbolId}`. The four XAUUSD examples cover current, delayed, unavailable and unknown-symbol responses. Inspect saved responses in [Postman](AFT-Quotes.postman_collection.json) or run the [OpenAPI example](openapi.json) locally. No packages, API keys, or account required.

The [AFT Standard 0.5.0 specification](https://open.afttmarkets.com/specs/en/standard/openapi.json) marks this operation as **design**. This example implements only its response shapes on your computer. It uses fixed, fictional prices and times. A quote cannot be traded here.

## Try a quote

Start the server from this folder with Node.js 20 or later.

```sh
node mock.mjs
```

Keep that terminal open. In a second terminal in this folder, run one of the following commands. The Python example requires Python 3.10 or later.

```sh
node examples/quote.mjs fresh
python examples/quote.py stale
curl http://127.0.0.1:8765/v1/quotes/symbol_gold_demo
```

Expected output for the first command

```text
Simulated quote for symbol_gold_demo (HTTP 200)
Data status: fresh
bid: 2400.00
ask: 2400.20
last: unavailable
```

Stop the server with Ctrl+C. The mock listens only on `127.0.0.1:8765`. Keep the examples local and never add real credentials.

## Compare responses

Both clients accept the same scenario names. The identifiers below select fixtures on the mock server.

| Scenario | Local symbol ID | HTTP | What to check |
| --- | --- | --- | --- |
| `fresh` | `symbol_gold_demo` | 200 | A bid and ask can exist even when the last price is null. |
| `stale` | `symbol_gold_delayed` | 200 | Check `data.delayed` and `meta.dataStatus` before displaying a price. |
| `unavailable` | `symbol_gold_empty` | 200 | This product exists but has no quote. Keep nulls distinct from zero. |
| `missing` | `symbol_missing` | 404 | The ID is unknown. The error object has a top-level `code` instead of `data`. |

Prices are decimal strings. Keep their precision and trailing zeros. The UTC millisecond timestamps describe a fixed snapshot. Compare `data.sourceTime` against `meta.asOf` within that snapshot. Here `fresh` refers to the example time.

## Postman

Import [AFT-Quotes.postman_collection.json](AFT-Quotes.postman_collection.json) as a collection. Expand any request to inspect its saved response without starting the server. To use **Send**, run the mock and use the Postman desktop app or Desktop Agent. Leave authorization set to **No Auth**. No environment or pre-request script is needed.

## Verify the examples

[openapi.json](openapi.json) contains the local OpenAPI 3.1 definition and synthetic responses. The mock and Postman generator both read this file. After editing a fixture, regenerate the collection and run the tests.

```sh
node scripts/postman.mjs
node --test
```

The tests use a temporary loopback port and check the response bodies, expected statuses, and request destinations.

Use only synthetic data in screenshots, issues and example files. Keep account information and credentials private.

## Company and regulatory information

Asia Future Trading (AFT) is a brand. **Asia Future Trading Corporation Limited** operates the [AFT website](https://www.afttmarkets.com/). It is registered in Saint Vincent and the Grenadines under **25606 BC 2019**. Company registration does not confer a financial services licence.

**ASIA FUTURE PRIME PTY LTD** (ACN 693 357 916, [ABN 21 693 357 916](https://abr.business.gov.au/ABN/View?abn=21693357916)) is a separate Australian company. Its [Australian financial services licence 700318](https://service.asic.gov.au/search/EntityDetail?LicenceNumber=700318&PermissionType=Australian%20financial%20services%20licensees&licenceName=ASIA%20FUTURE%20PRIME%20PTY%20LTD) covers the services listed by ASIC for **wholesale clients only**. The licence does not extend to the website operator. AFT does not offer services to clients located in Australia.

Your [client agreement](https://www.afttmarkets.com/company/legal-documents#doc-client-agreement) identifies the company you contract with. Trading leveraged products carries a high risk of loss. Read the [risk warning](https://www.afttmarkets.com/company/legal-documents#doc-risk-warning-statement) and [legal documents](https://www.afttmarkets.com/company/legal-documents).

## Contact and community

[Contact AFT](https://www.afttmarkets.com/company/contact) · [Reviews and platform notices on Trustpilot](https://www.trustpilot.com/review/afttmarkets.com)

[LinkedIn](https://www.linkedin.com/company/asia-future-trading/) · [YouTube](https://www.youtube.com/@aftbrokerofficial) · [X](https://x.com/AFTmarketglobal) · [Instagram](https://www.instagram.com/aftglobal.official/) · [Facebook](https://www.facebook.com/profile.php?id=61595363702807) · [Threads](https://www.threads.com/@aftglobalofficial)
