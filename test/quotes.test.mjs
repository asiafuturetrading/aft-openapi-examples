import assert from 'node:assert/strict';
import { once } from 'node:events';
import { readFileSync } from 'node:fs';
import { test, before, after } from 'node:test';
import { startMock } from '../mock.mjs';

const read = name => JSON.parse(readFileSync(new URL('../' + name, import.meta.url), 'utf8'));
const spec = read('openapi.json');
const collection = read('AFT-Quotes.postman_collection.json');
const operation = spec.paths['/v1/quotes/{symbolId}'].get;
let server, origin;

before(async () => {
  server = startMock(0);
  await once(server, 'listening');
  origin = 'http://127.0.0.1:' + server.address().port;
});
after(() => server.close());

test('The OpenAPI document and collection point to the AFT Developer Center', () => {
  assert.equal(spec.externalDocs.url, 'https://open.afttmarkets.com/en/');
  assert.ok(collection.info.description.includes(spec.externalDocs.url));
  assert.ok(collection.info.description.includes('https://open.afttmarkets.com/zh/'));
  assert.ok(collection.info.description.includes('https://github.com/asiafuturetrading/aft-openapi-examples'));
});

test('Only one local, read-only operation is exposed', () => {
  assert.equal(server.address().address, '127.0.0.1');
  assert.deepEqual(spec.servers.map(s => s.url), ['http://127.0.0.1:8765']);
  assert.deepEqual(Object.keys(spec.paths), ['/v1/quotes/{symbolId}']);
  assert.deepEqual(Object.keys(spec.paths['/v1/quotes/{symbolId}']), ['get']);
  assert.deepEqual(spec.security, []);
  assert.equal(collection.item.length, 4);
  assert.equal(collection.auth.type, 'noauth');
  assert.doesNotMatch(JSON.stringify(collection), /"event":|"variable":|\{\{/);
});

for (const [scenario, fixture] of Object.entries(operation.parameters[0].examples)) {
  test(scenario + ' matches the OpenAPI and Postman examples', async () => {
    const path = '/v1/quotes/' + fixture.value;
    const item = collection.item.find(i => i.request.url.raw === 'http://127.0.0.1:8765' + path);
    assert.ok(item, 'Expected the exact local request for ' + scenario);
    assert.deepEqual(item.request.url.host, ['127', '0', '0', '1']);
    assert.equal(item.request.url.protocol, 'http');
    assert.equal(item.request.url.port, '8765');
    assert.deepEqual(item.request.url.path, ['v1', 'quotes', fixture.value]);
    assert.deepEqual(item.request.header, [{ key: 'Accept', value: 'application/json' }]);
    assert.equal(item.request.method, 'GET');
    assert.equal(item.request.auth.type, 'noauth');
    assert.equal(item.protocolProfileBehavior.followRedirects, false);
    assert.equal(item.protocolProfileBehavior.disableCookies, true);
    assert.deepEqual(item.response[0].originalRequest, item.request);
    const expected = scenario === 'missing' ? 404 : 200;
    const response = await fetch(origin + path, { redirect: 'error' });
    assert.equal(response.status, expected);
    assert.equal(item.response[0].code, expected);
    const result = await response.json();
    assert.deepEqual(result, JSON.parse(item.response[0].body));
    const samples = operation.responses[expected].content['application/json'].examples;
    assert.deepEqual(result, samples[scenario].value);
    if (expected === 404) {
      assert.equal(result.code, 'NOT_FOUND');
      assert.equal(result.retryable, false);
      return;
    }
    assert.equal(result.data.symbolId, fixture.value);
    assert.equal(result.meta.dataStatus, scenario);
    assert.equal(result.data.delayed, scenario === 'stale');
    assert.equal(result.data.last, null);
    assert.ok(result.data.sourceTime <= result.data.receivedAt);
    assert.ok(result.data.receivedAt <= result.meta.asOf);
    for (const price of [result.data.bid, result.data.ask]) {
      if (scenario === 'unavailable') assert.equal(price, null);
      else assert.match(price, /^\d+\.\d{2}$/);
    }
  });
}

test('Reject unsupported methods and paths', async () => {
  const res = await fetch(origin + '/v1/quotes/symbol_gold_demo', { method: 'POST' });
  assert.equal(res.status, 405);
  assert.equal(res.headers.get('allow'), 'GET');
  assert.equal((await fetch(origin + '/')).status, 404);
});
