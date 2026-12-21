import { test, after, before } from 'node:test';
import { once } from 'node:events';
import assert from 'node:assert/strict';
import { createPreview } from '../scripts/server.mjs';

let server, base;
before(async () => {
  server = await createPreview();
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  base = 'http://127.0.0.1:' + server.address().port;
});
after(() => server.close());

test('the portfolio, certificates and their local assets are available', async () => {
  const paths = new Set();
  for (const page of ['/', '/certificates.html']) {
    const response = await fetch(base + page);
    assert.equal(response.status, 200);
    const html = await response.text();
    assert.match(html, /Sidharth S/);
    for (const [, value] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
      const url = new URL(value, base + page);
      if (url.origin === base) paths.add(url.pathname);
    }
  }
  for (const path of paths) {
    const response = await fetch(base + path, { method: 'HEAD' });
    assert.equal(response.status, 200, path);
    assert.ok(Number(response.headers.get('content-length')) > 0, path);
  }
});

test('the résumé and local font are valid binary files', async () => {
  for (const [path, mime, signature] of [
    ['/Sidharth-S-Resume.pdf', 'application/pdf', '%PDF-'],
    ['/fonts/inter-variable.woff2', 'font/woff2', 'wOF2']
  ]) {
    const response = await fetch(base + path);
    assert.equal(response.headers.get('content-type'), mime);
    const content = Buffer.from(await response.arrayBuffer());
    assert.equal(content.toString('ascii', 0, signature.length), signature);
  }
});

test('the preview hides source and accepts read requests only', async () => {
  for (const path of ['/package.json', '/lib/github-activity.js', '/%2e%2e%2fpackage.json']) {
    const response = await fetch(base + path);
    assert.equal(response.status, 404);
  }
  assert.equal((await fetch(base + '/api/github-activity', { method: 'POST' })).status, 405);
});
