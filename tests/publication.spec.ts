import { expect, test } from '@playwright/test';
import { readdirSync, readFileSync } from 'node:fs';
import { relative } from 'node:path';
import { topics } from './topics';

const retired = [
  /\b(?:front|back)[ -]office\b|\bAI[ -]specialists?\b|\b(?:chat)?bots?\b|eight[ -]series/i,
  /\b(?:sign[ -]?(?:in|up)|log[ -]?in|registration|register|callback|oauth|create an account)\b/i,
  /ISWA[ -]?2026|\/api\/|\bmodel\.(?:pdf|html|md)\b/i
];

function checkCopy(path: string, content: string) {
  const addresses = content.match(/[\w.+%-]+@[\w.-]+\.[a-z]+/gi) ?? [];
  if (addresses.some(value => !topics.some(([, address]) => address === value))) {
    throw Error(`Excluded address in ${path}`);
  }
  for (const pattern of retired) {
    if (pattern.test(content)) throw Error(`Excluded content in ${path} matching ${pattern}`);
  }
}

const root = 'work/test-build';
const publicFiles = [
  'index.html', '404.html', '__data.json', 'robots.txt', 'sitemap.xml', 'directory.js',
  'favicon.svg', 'sign.svg', 'writing.svg', 'office.png',
  'licenses/public-sans.txt', 'licenses/source-serif-4.txt'
];
const generatedAsset = /^_app\/immutable\/assets\/(?:office\.[\w-]+\.css|(?:public-sans|source-serif-4)-latin-wght-normal\.[\w-]+\.woff2)$/;

function checkFile(path: string, content: string) {
  if (!publicFiles.includes(path) && !generatedAsset.test(path)) throw Error(`Unexpected file: ${path}`);
  checkCopy(path, content);
}

test('publication excludes files outside the public inventory', () => {
  for (const path of ['.env', 'src/app.html', 'archive.json', 'assets/notes.txt', 'callback.html']) {
    expect(() => checkFile(path, '')).toThrow(/Unexpected file/);
  }
});

function publicationFiles() {
  const files: string[] = [];
  for (const entry of readdirSync(root, { recursive: true, withFileTypes: true })) {
    if (entry.isDirectory()) continue;
    const file = `${entry.parentPath}/${entry.name}`;
    expect(entry.isFile(), file).toBe(true);
    files.push(relative(root, file));
  }
  return files;
}

test('the tested directory contains only public assets and copy', () => {
  for (const path of publicationFiles()) {
    const file = `${root}/${path}`;
    checkFile(path, /\.(png|woff2)$/.test(file) ? '' : readFileSync(file, 'utf8'));
  }
});

test('publication rejects retired material and unlisted addresses even outside HTML', () => {
  for (const text of ['Front Office', 'Back Office', 'AI specialist', 'Chatbot', 'Sign in',
    'Create an account', '/auth/callback', 'registration', 'ISWA 2026', '/model.pdf',
    '/api/old', 'extra@example.invalid']) {
    expect(() => checkFile('directory.js', text)).toThrow(/Excluded/);
  }
});

const actions = topics.map(([topic, address, subject = topic]) =>
  `mailto:${address}?subject=${encodeURIComponent(subject)}`
);
const origin = 'https://office.signwriting.org';

function checkDestination(value: string, from: string, ids: Map<string, string[]>, files: string[]) {
  const url = new URL(value, origin + from);
  if (actions.includes(value)) return;
  if (url.protocol === 'https:' && url.hostname !== 'office.signwriting.org') return;
  if (value && url.origin === origin) {
    const path = decodeURIComponent(url.pathname);
    const targets = ids.get(path === '/index.html' ? '/' : path);
    if (targets && (!url.hash || targets.includes(decodeURIComponent(url.hash.slice(1))))) return;
    if (!targets && !url.hash && files.includes(path.slice(1))) return;
  }
  throw Error(`Invalid destination on ${from}: ${value}`);
}

test('publication rejects broken local links and malformed email actions', () => {
  const ids = new Map([['/', ['contact']]]);
  for (const value of ['#missing', '/missing', 'https://office.signwriting.org/#gone',
    'mailto:extra@example.invalid', 'mailto:help@signwriting.org?subject=Wrong',
    'mailto:office@signwriting.org?subject=General%20inquiries&body=Hello']) {
    expect(() => checkDestination(value, '/', ids, [])).toThrow(/Invalid destination/);
  }
});

test('all public links, fragments and asset references resolve', async ({ page }) => {
  const files = publicationFiles();
  const ids = new Map<string, string[]>();
  const references = new Map<string, string[]>();
  for (const path of ['/', '/404.html']) {
    await page.goto(path);
    checkCopy(path, await page.locator('body').textContent() ?? '');
    ids.set(path, await page.locator('[id]').evaluateAll(nodes => nodes.map(node => node.id)));
    references.set(path, await page.locator('[href], [src]').evaluateAll(nodes =>
      nodes.map(node => node.getAttribute('href') ?? node.getAttribute('src') ?? '')
    ));
  }
  for (const file of files.filter(file => file.endsWith('.css'))) {
    const css = readFileSync(`${root}/${file}`, 'utf8');
    references.set('/' + file, Array.from(css.matchAll(/url\(['"]?([^'")]+)['"]?\)/g), match => match[1]));
  }
  for (const [path, values] of references) {
    for (const value of values) checkDestination(value, path, ids, files);
  }
});
