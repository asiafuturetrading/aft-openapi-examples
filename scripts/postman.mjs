import { readFile, writeFile } from 'node:fs/promises';

const source = new URL('../openapi.json', import.meta.url);
const destination = new URL('../AFT-Quotes.postman_collection.json', import.meta.url);
const spec = JSON.parse(await readFile(source, 'utf8'));
const { responses } = spec.paths['/v1/quotes/{symbolId}'].get;

const scenarios = [
  ['fresh', 'symbol_gold_demo', 200, 'Fresh quote', 'Read a synthetic XAUUSD quote.'],
  ['stale', 'symbol_gold_delayed', 200, 'Stale quote', 'Identify an older quote before displaying its price.'],
  ['unavailable', 'symbol_gold_empty', 200, 'Quote unavailable', 'Handle a known symbol with no available quote.'],
  ['missing', 'symbol_missing', 404, 'Unknown symbol', 'Inspect the error returned for an unknown symbol.'],
];

function makeItem([key, symbol, code, name, description]) {
  const example = responses[code].content['application/json'].examples[key].value;
  if (example === undefined) throw new Error(`Missing example: ${key}`);

  const request = {
    method: 'GET',
    auth: { type: 'noauth' },
    header: [{ key: 'Accept', value: 'application/json' }],
    url: {
      raw: `http://127.0.0.1:8765/v1/quotes/${symbol}`,
      protocol: 'http',
      host: ['127', '0', '0', '1'],
      port: '8765',
      path: ['v1', 'quotes', symbol],
    },
    description,
  };

  return {
    name,
    protocolProfileBehavior: { followRedirects: false, disableCookies: true },
    request,
    response: [{
      name,
      originalRequest: request,
      status: code === 200 ? 'OK' : 'Not Found',
      code,
      header: [{ key: 'Content-Type', value: 'application/json' }],
      body: JSON.stringify(example, null, 2),
    }],
  };
}

const collection = {
  info: {
    name: 'AFT OpenAPI · Quote examples',
    description: [
      '[AFT Developer Center](https://open.afttmarkets.com/en/) · [中文开发者中心](https://open.afttmarkets.com/zh/)',
      'Explore four simulated XAUUSD quote scenarios from Asia Future Trading (AFT). All requests use synthetic data on your computer. The unknown symbol example intentionally returns HTTP 404.',
      'Open a saved example to inspect the response offline. To use **Send**, download the [example repository](https://github.com/asiafuturetrading/aft-openapi-examples), run `node mock.mjs` in its root folder and use the Postman desktop app or Desktop Agent.',
      'Keep authorization set to **No Auth**. Never enter live credentials. The symbol IDs and prices are local fixtures.',
    ].join('\n\n'),
    schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json',
  },
  auth: { type: 'noauth' },
  item: scenarios.map(makeItem),
};

await writeFile(destination, JSON.stringify(collection, null, 2) + '\n', 'utf8');
