import { get } from 'node:http';

const symbols = new Map([
  ['fresh', 'symbol_gold_demo'],
  ['stale', 'symbol_gold_delayed'],
  ['unavailable', 'symbol_gold_empty'],
  ['missing', 'symbol_missing'],
]);

const scenario = process.argv[2] ?? 'fresh';
const symbolId = symbols.get(scenario);
if (!symbolId) {
  console.error('Choose one of: ' + [...symbols.keys()].join(', '));
  process.exit(1);
}

function readQuote(id) {
  const path = '/v1/quotes/' + encodeURIComponent(id);
  return new Promise((resolve, reject) => {
    const request = get({
      host: '127.0.0.1', port: 8765, path, headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(5000),
    }, response => {
      let body = '';
      response.setEncoding('utf8');
      response.on('data', chunk => { body += chunk; });
      response.on('error', reject);
      response.on('end', () => resolve({ status: response.statusCode, body }));
    });
    request.on('error', reject);
  });
}

try {
  const { status, body } = await readQuote(symbolId);
  const payload = JSON.parse(body);
  console.log('Simulated quote for ' + symbolId + ' (HTTP ' + status + ')');
  if (status !== 200) {
    console.log(payload.code + ': ' + payload.message);
    if (scenario !== 'missing' || status !== 404 || payload.code !== 'NOT_FOUND') process.exitCode = 1;
  } else {
    const { data, meta } = payload;
    console.log('Data status: ' + meta.dataStatus);
    if (meta.dataStatus === 'unavailable') console.log('No current quote is available.');
    if (meta.dataStatus === 'stale' || data.delayed) console.log('Caution: this quote is delayed.');
    // Keep decimal strings intact. Null means the field has no price.
    for (const key of ['bid', 'ask', 'last']) {
      console.log(key + ': ' + (data[key] ?? 'unavailable'));
    }
  }
} catch (error) {
  console.error('Could not read the local quote. Start the server with node mock.mjs.', error.message);
  process.exitCode = 1;
}
