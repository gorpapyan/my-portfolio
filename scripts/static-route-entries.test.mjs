import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

test('public URLs have direct production entry files and route-specific preview metadata', () => {
  const routes = ['', 'lab', 'work', 'work/checkout', 'work/isolation', 'work/events', 'work/ai', 'blog', 'about', 'contact'];
  const titles = new Set();
  for (const route of routes) {
    const file = `dist/${route ? route + '/' : ''}index.html`;
    const html = readFileSync(file, 'utf8');
    const canonical = `https://gorpapyan.github.io/my-portfolio/${route ? route + '/' : ''}`;
    assert.ok(html.includes(`<link rel="canonical" href="${canonical}"`), file);
    assert.ok(html.includes(`property="og:url" content="${canonical}"`), file);
    assert.ok(html.includes('property="og:image" content="https://gorpapyan.github.io/my-portfolio/portrait.png"'), file);
    assert.match(html, /<meta property="og:description" content="[^"]+"/);
    const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
    assert.ok(title && !titles.has(title), file);
    titles.add(title);
    const asset = html.match(/<script type="module"[^>]*src="\/my-portfolio\/([^"]+)"/)?.[1];
    assert.ok(asset && existsSync(`dist/${asset}`), file);
    assert.ok(html.includes('l.pathname === \'/my-portfolio/\''), file);
  }
  assert.ok(existsSync('dist/portrait.png'));
});

test('unknown and admin URLs still use the existing GitHub Pages fallback', () => {
  assert.match(readFileSync('dist/404.html', 'utf8'), /l\.replace\(/);
  assert.equal(existsSync('dist/admin/index.html'), false);
  assert.equal(existsSync('dist/admin/login/index.html'), false);
  assert.equal(existsSync('dist/blog/unknown-article/index.html'), false);
});
