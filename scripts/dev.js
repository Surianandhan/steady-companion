// Local development server: serves public/ and runs api/chat.js at /api/chat.
//   npm run dev              uses the real Claude API (needs ANTHROPIC_API_KEY)
//   npm run dev -- --mock    uses a free stand-in that streams a canned reply
// Options for --mock: --fail=rate_limit|auth|overloaded, --refuse
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import Anthropic from '@anthropic-ai/sdk';
import { createHandler } from '../api/chat.js';
import { mockClient } from './mock-client.js';

const root = fileURLToPath(new URL('../public/', import.meta.url));
const args = process.argv.slice(2);
const port = Number((args.find((a) => a.startsWith('--port=')) || '').split('=')[1] || process.env.PORT || 3000);
const mock = args.includes('--mock');
const fail = (args.find((a) => a.startsWith('--fail=')) || '').split('=')[1] || null;
const refuse = args.includes('--refuse');
if (!mock) { try { process.loadEnvFile(fileURLToPath(new URL('../.env.local', import.meta.url))); } catch {} }

let real;
const handle = createHandler({
  getClient: () => {
    if (mock) return mockClient({ fail, stopReason: refuse ? 'refusal' : 'end_turn', reply: refuse ? 'I was about to' : undefined, delayMs: 40 });
    if (!process.env.ANTHROPIC_API_KEY) return null;
    real ||= new Anthropic({ maxRetries: 1 });
    return real;
  },
});

const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8', '.json': 'application/json' };

http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  if (url.pathname === '/api/chat') {
    const chunks = [];
    for await (const c of req) chunks.push(c);
    const ac = new AbortController();
    res.on('close', () => ac.abort());
    const request = new Request(url, { method: req.method, headers: req.headers, body: ['GET', 'HEAD'].includes(req.method) ? undefined : Buffer.concat(chunks), signal: ac.signal });
    const response = await handle(request);
    res.writeHead(response.status, Object.fromEntries(response.headers));
    if (!response.body) return res.end();
    for await (const chunk of response.body) res.write(chunk);
    return res.end();
  }
  const path = normalize(join(root, url.pathname === '/' ? 'index.html' : decodeURIComponent(url.pathname)));
  if (!path.startsWith(root)) { res.writeHead(403); return res.end(); }
  try {
    const body = await readFile(path);
    res.writeHead(200, { 'Content-Type': TYPES[extname(path)] || 'application/octet-stream' });
    res.end(body);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Not found');
  }
}).listen(port, '127.0.0.1', () => console.log(`Steady on http://localhost:${port} (${mock ? 'mock Claude' : 'real Claude API'})`));
