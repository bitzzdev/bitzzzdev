import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve('out');
const types = {
  '.html': 'text/html; charset=utf-8', '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml', '.json': 'application/json', '.js': 'text/javascript',
  '.css': 'text/css', '.woff2': 'font/woff2', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg', '.webp': 'image/webp',
};

createServer(async (request, response) => {
  try {
    const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    const base = path.resolve(root, '.' + pathname);
    if (base !== root && !base.startsWith(root + path.sep)) {
      response.writeHead(404).end();
      return;
    }

    for (const file of [base, base + '.html', path.join(base, 'index.html')]) {
      if (!(await stat(file).catch(() => null))?.isFile()) continue;
      response.writeHead(200, { 'Content-Type': types[path.extname(file)] ?? 'application/octet-stream' });
      if (request.method === 'HEAD') response.end();
      else createReadStream(file).pipe(response);
      return;
    }
    response.writeHead(404).end();
  } catch {
    response.writeHead(400).end();
  }
}).listen(Number(process.argv[2] ?? 3000), '127.0.0.1');
