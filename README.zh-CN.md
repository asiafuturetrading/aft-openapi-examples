# AFT OpenAPI 黄金模拟报价示例（XAUUSD）

[AFT 开发者中心](https://open.afttmarkets.com/zh/) · [体验模拟工作台](https://open.afttmarkets.com/zh/workbench/) · [Postman 工作区](https://www.postman.com/asiafuturetrading/aft-openapi-examples/overview) · [English](README.md) · [한국어](README.ko.md) · [日本語](README.ja.md) · [更新记录](CHANGELOG.md)

[黄金报价 API 教程](https://open.afttmarkets.com/zh/examples/gold-price-api/) · [在 Postman 查看示例](https://www.postman.com/asiafuturetrading/aft-openapi-examples/collection/assx3cl/aft-openapi-quote-examples) · [Run in Postman](https://god.gw.postman.com/run-collection/60997276-a0fba7a7-13b1-483a-afca-f96c36ada841?action=collection%2Ffork&source=rip_markdown&collection-url=entityId%3D60997276-a0fba7a7-13b1-483a-afca-f96c36ada841%26entityType%3Dcollection%26workspaceId%3D6bcd066e-27c1-43bf-b05f-3d604358801a)

登录 Postman 后，您可以将集合复制到自己的工作区。复制集合后仍需在本机启动模拟服务。

以模拟黄金报价 XAUUSD 演示 `GET /v1/quotes/{symbolId}` 如何返回正常报价、延时报价、暂无报价和找不到品种四种结果。可以在 [Postman](AFT-Quotes.postman_collection.json) 中查看已保存的响应，也可以启动本机服务运行 [OpenAPI 示例](openapi.json)。无需安装依赖包、登录或填写密钥。

[AFT Standard 0.5.0 公开规范](https://open.afttmarkets.com/specs/zh/standard/openapi.json)将该操作标记为设计阶段。示例只在本机模拟响应格式。时间和价格均为虚构的固定样本，不能用于交易。

## 本地运行

在当前目录使用 Node.js 20 或更高版本启动模拟服务。

```sh
node mock.mjs
```

保持服务运行，在同一目录打开另一个终端，任选一条命令。Python 示例需要 Python 3.10 或更高版本。

```sh
node examples/quote.mjs fresh
python examples/quote.py stale
curl http://127.0.0.1:8765/v1/quotes/symbol_gold_demo
```

第一条命令返回模拟买价 `2400.00` 和卖价 `2400.20`。最新成交价缺失时会显示 `unavailable`。服务仅监听 `127.0.0.1:8765`，按 Ctrl+C 停止。请勿加入真实凭据。

## 四种场景

两个客户端都接受下列场景名。表中的品种 ID 仅用于选择本地样本。

| 场景参数 | 模拟品种 ID | HTTP | 观察要点 |
| --- | --- | --- | --- |
| `fresh` | `symbol_gold_demo` | 200 | 买卖报价可用，最新成交价仍可能为 null。 |
| `stale` | `symbol_gold_delayed` | 200 | 价格有延迟，显示前应同时检查 `data.delayed` 和 `meta.dataStatus`。 |
| `unavailable` | `symbol_gold_empty` | 200 | 品种存在，当前无报价。空值不能当作零。 |
| `missing` | `symbol_missing` | 404 | 找不到品种，读取顶层 `code`，无需再次请求同一 ID。 |

价格使用十进制字符串，保留原始精度和末尾的零。时间戳以 UTC 毫秒表示。可比较 `data.sourceTime` 与 `meta.asOf` 判断样本内的延迟。`fresh` 只表示该模拟时刻的状态。

## Postman

导入 [AFT-Quotes.postman_collection.json](AFT-Quotes.postman_collection.json) 后，展开每个请求即可离线查看已保存的示例响应。需要点击 **Send** 时，启动本地模拟服务，使用 Postman 桌面应用或 Desktop Agent。保持 **No Auth**，无需环境变量或前置脚本。

## 一致性测试

[openapi.json](openapi.json) 包含本地 OpenAPI 3.1 定义和模拟响应。服务与 Postman 生成脚本共用这份数据。调整样本后可重新生成集合并执行测试。

```sh
node scripts/postman.mjs
node --test
```

测试使用临时本机端口，核对请求目标、HTTP 状态码和响应内容。

截图、问题反馈和示例文件中只使用模拟数据。请勿提交账户资料或任何凭据。

## 公司与监管信息

Asia Future Trading（AFT）为品牌名称。[AFT 官网](https://www.afttmarkets.com/zh-CN/)由 **Asia Future Trading Corporation Limited** 运营。该公司在圣文森特和格林纳丁斯注册，注册号为 **25606 BC 2019**。公司注册本身不授予金融服务许可。

**ASIA FUTURE PRIME PTY LTD** 是独立的澳大利亚公司（ACN 693 357 916，[ABN 21 693 357 916](https://abr.business.gov.au/ABN/View?abn=21693357916)）。该公司持有[澳大利亚金融服务牌照 700318](https://service.asic.gov.au/search/EntityDetail?LicenceNumber=700318&PermissionType=Australian%20financial%20services%20licensees&licenceName=ASIA%20FUTURE%20PRIME%20PTY%20LTD)，澳大利亚证券和投资委员会（ASIC）列明的许可业务**仅限批发客户**。该牌照不涵盖上述网站运营主体。AFT 不向位于澳大利亚的客户提供服务。

请查阅[客户协议](https://www.afttmarkets.com/zh-CN/company/legal-documents#doc-client-agreement)确认签约主体。杠杆产品交易存在较高的亏损风险，详情请参阅[风险提示](https://www.afttmarkets.com/zh-CN/company/legal-documents#doc-risk-warning-statement)和[法律文件](https://www.afttmarkets.com/zh-CN/company/legal-documents)。

## 联系与社交渠道

[联系 AFT](https://www.afttmarkets.com/zh-CN/company/contact) · [查看 Trustpilot 用户评价与平台公告](https://www.trustpilot.com/review/afttmarkets.com)

[LinkedIn](https://www.linkedin.com/company/asia-future-trading/) · [YouTube](https://www.youtube.com/@aftbrokerofficial) · [X](https://x.com/AFTmarketglobal) · [Instagram](https://www.instagram.com/aftglobal.official/) · [Facebook](https://www.facebook.com/profile.php?id=61595363702807) · [Threads](https://www.threads.com/@aftglobalofficial)
