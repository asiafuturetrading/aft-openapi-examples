# AFT OpenAPI 금 모의 시세 예제 (XAUUSD)

[AFT 개발자 센터](https://open.afttmarkets.com/ko/) · [모의 워크벤치](https://open.afttmarkets.com/ko/workbench/) · [Postman 워크스페이스](https://www.postman.com/asiafuturetrading/aft-openapi-examples/overview) · [English](README.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [변경 이력](CHANGELOG.md)

[금 시세 API 가이드](https://open.afttmarkets.com/ko/examples/gold-price-api/) · [Postman에서 예제 보기](https://www.postman.com/asiafuturetrading/aft-openapi-examples/collection/assx3cl/aft-openapi-quote-examples) · [Run in Postman](https://god.gw.postman.com/run-collection/60997276-a0fba7a7-13b1-483a-afca-f96c36ada841?action=collection%2Ffork&source=rip_markdown&collection-url=entityId%3D60997276-a0fba7a7-13b1-483a-afca-f96c36ada841%26entityType%3Dcollection%26workspaceId%3D6bcd066e-27c1-43bf-b05f-3d604358801a)

Postman에 로그인하면 컬렉션을 내 워크스페이스에 복사할 수 있습니다. 복사한 뒤에는 컴퓨터에서 모의 서버를 별도로 실행하세요.

Asia Future Trading(AFT)의 `GET /v1/quotes/{symbolId}` 응답을 금(XAUUSD) 모의 시세로 확인할 수 있습니다. 최신 시세, 지연 시세, 시세 없음, 등록되지 않은 종목 코드의 네 가지 상황을 비교해 보세요. [Postman 컬렉션](AFT-Quotes.postman_collection.json)에 저장된 응답을 살펴보거나 [OpenAPI 예제](openapi.json)를 로컬에서 실행할 수 있습니다. 별도의 패키지, 계좌, API 키는 필요하지 않습니다.

[AFT Standard 0.5.0 공개 명세](https://open.afttmarkets.com/specs/ko/standard/openapi.json)에서 이 작업의 상태는 `design`입니다. 이 예제는 응답 형식만 로컬에서 재현합니다. 가격과 시각은 고정된 가상 데이터이며 실제 거래에는 사용할 수 없습니다.

## 로컬에서 시세 조회하기

저장소의 루트 폴더에서 Node.js 20 이상으로 모의 서버를 실행하세요.

```sh
node mock.mjs
```

서버를 실행한 상태로 같은 폴더에서 터미널을 하나 더 열고 아래 명령 중 하나를 실행하세요. Python 예제에는 Python 3.10 이상이 필요합니다.

```sh
node examples/quote.mjs fresh
python examples/quote.py stale
curl http://127.0.0.1:8765/v1/quotes/symbol_gold_demo
```

첫 번째 명령의 실행 결과는 다음과 같습니다.

```text
Simulated quote for symbol_gold_demo (HTTP 200)
Data status: fresh
bid: 2400.00
ask: 2400.20
last: unavailable
```

서버는 `127.0.0.1:8765`에서만 요청을 받습니다. 종료하려면 Ctrl+C를 누르세요. 실제 인증 정보를 입력하지 마세요.

## 응답 비교하기

Python과 Node.js에서 같은 시나리오 이름을 사용합니다. 아래 종목 ID는 로컬 테스트 데이터를 선택하는 데만 쓰입니다.

| 시나리오 | 모의 종목 ID | HTTP | 확인할 사항 |
| --- | --- | --- | --- |
| `fresh` | `symbol_gold_demo` | 200 | 매수 호가와 매도 호가가 있어도 최근 체결가는 `null`일 수 있습니다. |
| `stale` | `symbol_gold_delayed` | 200 | 가격을 표시하기 전에 `data.delayed`와 `meta.dataStatus`를 함께 확인하세요. |
| `unavailable` | `symbol_gold_empty` | 200 | 등록된 종목이지만 현재 시세가 없습니다. `null`을 0과 구분하세요. |
| `missing` | `symbol_missing` | 404 | 알 수 없는 종목 ID입니다. `data` 대신 응답 최상위의 `code`를 확인하세요. |

가격은 십진수 문자열입니다. 소수 자릿수와 끝자리의 0을 유지하세요. 시각은 UTC 기준 밀리초 단위입니다. 같은 샘플의 `data.sourceTime`과 `meta.asOf`를 비교하면 시세 지연을 확인할 수 있습니다. `fresh`는 샘플의 기준 시각에서 최신임을 뜻합니다.

## Postman

[AFT-Quotes.postman_collection.json](AFT-Quotes.postman_collection.json)을 가져온 뒤 요청을 펼치면 서버 없이도 저장된 응답을 볼 수 있습니다. **Send**를 사용하려면 모의 서버를 실행하고 Postman 데스크톱 앱이나 Desktop Agent를 사용하세요. 인증 설정은 **No Auth**로 유지하세요. 환경 설정이나 사전 요청 스크립트는 필요하지 않습니다.

## 예제 검증하기

[openapi.json](openapi.json)에는 로컬 OpenAPI 3.1 정의와 모의 응답이 들어 있습니다. 모의 서버와 Postman 컬렉션 생성기가 이 파일을 함께 사용합니다. 테스트 데이터를 수정한 뒤에는 컬렉션을 다시 생성하고 테스트를 실행하세요.

```sh
node scripts/postman.mjs
node --test
```

테스트는 임시 로컬 포트에서 응답 본문, HTTP 상태 코드, 요청 대상을 확인합니다. 스크린샷, 이슈, 예제 파일에는 가상 데이터만 사용하고 계좌 정보와 인증 정보는 포함하지 마세요.

## 회사 및 규제 정보

Asia Future Trading(AFT)은 브랜드명입니다. [AFT 공식 웹사이트](https://www.afttmarkets.com/ko/)는 **Asia Future Trading Corporation Limited**가 운영합니다. 이 회사는 세인트빈센트 그레나딘에 등록되어 있으며 등록번호는 **25606 BC 2019**입니다. 법인 등록만으로 금융 서비스 제공 면허가 부여되지는 않습니다.

**ASIA FUTURE PRIME PTY LTD**는 호주의 별도 법인입니다(ACN 693 357 916, [ABN 21 693 357 916](https://abr.business.gov.au/ABN/View?abn=21693357916)). 이 회사가 보유한 [호주 금융 서비스 면허 제700318호](https://service.asic.gov.au/search/EntityDetail?LicenceNumber=700318&PermissionType=Australian%20financial%20services%20licensees&licenceName=ASIA%20FUTURE%20PRIME%20PTY%20LTD)는 호주 증권투자위원회(ASIC)가 명시한 서비스를 **도매 고객(Wholesale Clients)에게만** 제공하도록 허용합니다. 이 면허는 위 웹사이트 운영사에 적용되지 않습니다. AFT는 호주에 있는 고객에게 서비스를 제공하지 않습니다.

계약 상대방이 어느 법인인지는 [고객 계약서](https://www.afttmarkets.com/ko/company/legal-documents#doc-client-agreement)에서 확인할 수 있습니다. 레버리지 상품 거래는 손실 위험이 높습니다. [위험 고지](https://www.afttmarkets.com/ko/company/legal-documents#doc-risk-warning-statement)와 [법률 문서](https://www.afttmarkets.com/ko/company/legal-documents)를 확인해 주세요.

## 문의 및 커뮤니티

[AFT에 문의하기](https://www.afttmarkets.com/ko/company/contact) · [Trustpilot 이용자 리뷰 및 플랫폼 공지](https://www.trustpilot.com/review/afttmarkets.com)

[LinkedIn](https://www.linkedin.com/company/asia-future-trading/) · [YouTube](https://www.youtube.com/@aftbrokerofficial) · [X](https://x.com/AFTmarketglobal) · [Instagram](https://www.instagram.com/aftglobal.official/) · [Facebook](https://www.facebook.com/profile.php?id=61595363702807) · [Threads](https://www.threads.com/@aftglobalofficial)
