// Local preview. Only files under public/ and the calendar endpoint are served.
import { createServer } from 'node:http';
import { readdir, readFile } from 'node:fs/promises';
import { extname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { GET } from '../api/github-activity.js';

const root = fileURLToPath(new URL('../public/', import.meta.url));
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.pdf': 'application/pdf',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.ico': 'image/x-icon'
};

export async function createPreview() {
  const files = new Map();
  for (const entry of await readdir(root, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile()) continue;
    const path = join(entry.parentPath, entry.name);
    const parts = relative(root, path).split(sep);
    if (parts.some(part => part.startsWith('.'))) continue;
    files.set('/' + parts.join('/'), path);
  }

  return createServer(async (req, res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'no-store');
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, { Allow: 'GET, HEAD' }).end();
      return;
    }
    let url, pathname;
    try {
      url = new URL(req.url, 'http://127.0.0.1');
      pathname = decodeURIComponent(url.pathname);
    } catch {
      res.writeHead(400).end('Invalid request');
      return;
    }
    try {
      if (pathname === '/api/github-activity') {
        const reply = await GET(new Request(url));
        const body = Buffer.from(await reply.arrayBuffer());
        res.writeHead(reply.status, Object.fromEntries(reply.headers));
        res.end(req.method === 'HEAD' ? undefined : body);
        return;
      }
      const path = files.get(pathname === '/' ? '/index.html' : pathname);
      if (!path) {
        res.writeHead(404).end('File not found');
        return;
      }
      const data = await readFile(path);
      res.writeHead(200, {
        'Content-Type': types[extname(path).toLowerCase()] || 'application/octet-stream',
        'Content-Length': data.length
      });
      res.end(req.method === 'HEAD' ? undefined : data);
    } catch (error) {
      console.error(error.message);
      res.writeHead(500).end('Could not load preview');
    }
  });
}
