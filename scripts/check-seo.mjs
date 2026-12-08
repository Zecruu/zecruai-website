import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';

const pages = [
  ['index.html', '', 'Your AI team. One free, local IDE.'],
  ['why-us/index.html', 'why-us/', 'An IDE built around your AI team.'],
  ['getting-started/index.html', 'getting-started/', 'Getting started'],
  ['faq/index.html', 'faq/', 'Is ZecruAI free?'],
  ['zerufast/index.html', 'zerufast/', 'Building a language for people and AI agents.'],
  ['404.html', '404.html', 'This page is not in the mission plan.'],
];
const titles = new Set();
const descriptions = new Set();
const sitemap = await fs.readFile('dist/sitemap.xml', 'utf8');
const robots = await fs.readFile('dist/robots.txt', 'utf8');
assert.ok(robots.includes('Sitemap: https://www.zecruai.com/sitemap.xml'));
const png = await fs.readFile('dist/og-zecruai.png');
assert.equal(png.subarray(1, 4).toString(), 'PNG');
assert.equal(png.readUInt32BE(16), 1200);
assert.equal(png.readUInt32BE(20), 630);

function meta(html, key) {
  return html.match(new RegExp(`<meta\\s+(?:name|property)="${key}"\\s+content="([^"]+)"`))?.[1];
}

for (const [file, route, copy] of pages) {
  const html = await fs.readFile(path.join('dist', file), 'utf8');
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
  const description = meta(html, 'description');
  assert.ok(title && description, `${file}: title/description`);
  assert.ok(!titles.has(title) && !descriptions.has(description), `${file}: unique metadata`);
  titles.add(title); descriptions.add(description);
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  assert.equal(canonical, `https://www.zecruai.com/${route}`, `${file}: canonical`);
  assert.equal(meta(html, 'og:url'), canonical);
  assert.equal(meta(html, 'og:title'), title);
  assert.ok(meta(html, 'og:description'));
  assert.ok(meta(html, 'twitter:title') && meta(html, 'twitter:description'));
  assert.equal(meta(html, 'twitter:card'), 'summary_large_image');
  for (const name of ['og:image', 'twitter:image']) {
    assert.equal(meta(html, name), 'https://www.zecruai.com/og-zecruai.png');
    assert.ok(meta(html, `${name}:alt`));
  }
  assert.equal(meta(html, 'og:image:width'), '1200');
  assert.equal(meta(html, 'og:image:height'), '630');
  assert.ok(html.includes('<html lang="en">'));
  assert.equal((html.match(/<h1\b/g) ?? []).length, 1, `${file}: single h1`);
  const body = html.slice(html.indexOf('<div id="root">'));
  assert.ok(body.toLowerCase().includes(copy.toLowerCase()), `${file}: prerendered body copy`);
  let previous = 0;
  for (const heading of html.matchAll(/<h([1-6])\b/g)) {
    const level = Number(heading[1]);
    assert.ok(level <= previous + 1, `${file}: heading level ${previous} -> ${level}`);
    previous = level;
  }
  for (const image of html.matchAll(/<img\b[^>]*>/g)) {
    assert.ok(/\balt="[^"]*"/.test(image[0]), `${file}: image alt`);
    const src = image[0].match(/\bsrc="([^"]+)"/)?.[1];
    if (src && !/^https?:/.test(src)) await fs.access(path.resolve('dist', path.dirname(file), src));
  }
  const schemas = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    .map(match => JSON.parse(match[1]));
  if (route === '') {
    const app = schemas.flatMap(schema => schema['@graph'] ?? [schema])
      .find(schema => schema['@type'] === 'SoftwareApplication');
    assert.equal(app?.offers?.price, '0');
    assert.equal(app?.operatingSystem, 'Windows x64, macOS Apple Silicon');
  }
  if (route === 'faq/') {
    const faq = schemas.find(schema => schema['@type'] === 'FAQPage');
    assert.ok(faq?.mainEntity?.length > 0);
    for (const item of faq.mainEntity) {
      assert.ok(html.includes(item.name), `${file}: schema question visible`);
      assert.ok(html.includes(item.acceptedAnswer.text), `${file}: schema answer visible`);
    }
  }
  if (file === '404.html') {
    assert.equal(meta(html, 'robots'), 'noindex, follow');
    assert.ok(!sitemap.includes(canonical));
  } else assert.ok(sitemap.includes(`<loc>${canonical}</loc>`));
  console.log(JSON.stringify({ file, title, description, canonical, body: 'present', h1: 1 }));
}
console.log('SEO checks passed: 6 prerendered pages; 5 indexable routes; 1200×630 share image');
