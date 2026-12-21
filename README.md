# AFT OpenAPI quote examples

[AFT Developer Center](https://open.afttmarkets.com/en/) · [Simulated workbench](https://open.afttmarkets.com/en/workbench/) · [Postman workspace](https://www.postman.com/kalshtech-5605562/aft-openapi-examples/overview) · [简体中文](README.zh-CN.md)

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
