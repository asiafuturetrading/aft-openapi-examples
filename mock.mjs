import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const spec = JSON.parse(readFileSync(new URL('./openapi.json', import.meta.url), 'utf8'));
const { responses } = spec.paths['/v1/quotes/{symbolId}'].get;
const fixtures = Object.values(responses[200].content['application/json'].examples);
const quotes = new Map(fixtures.map(({ value }) => ['/v1/quotes/' + value.data.symbolId, value]));
const missing = responses[404].content['application/json'].examples.missing.value;

export function startMock(port = 8765) {
  // Serve fixed JSON only. Never forward a request or log its headers.
  const server = createServer((request, response) => {
    response.setHeader('Cache-Control', 'no-store');
    if (request.method !== 'GET') {
      response.writeHead(405, { Allow: 'GET' }).end();
      return;
    }
    const result = quotes.get(request.url);
    response.writeHead(result ? 200 : 404, { 'Content-Type': 'application/json' });
    response.end(JSON.stringify(result ?? missing));
  });
  return server.listen(port, '127.0.0.1');
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  startMock()
    .on('listening', () => console.log('AFT simulated quotes at http://127.0.0.1:8765/v1/quotes/symbol_gold_demo\nPress Ctrl+C to stop.'))
    .on('error', error => {
      console.error('Could not start the local mock on port 8765:', error.code);
      process.exitCode = 1;
    });
}
