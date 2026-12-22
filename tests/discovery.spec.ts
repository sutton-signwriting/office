import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('Around SignWriting identifies the Office and explains each destination', async ({ page }) => {
  await page.goto('/#resources');
  const footer = page.getByRole('contentinfo');
  await expect(footer.getByRole('heading', { name: 'Around SignWriting' })).toBeInViewport();
  await expect(footer.getByRole('link', { name: 'Sutton SignWriting Office' })).toHaveAttribute('href', '#top');
  await expect(page.getByRole('banner').locator('[href="#resources"]')).toHaveCount(0);
  for (const [name, url, description] of [
    ['SignWriting.org', 'https://www.signwriting.org/', 'Learn SignWriting, explore its history, and discover community projects.'],
    ['SteveSlevinski.me', 'https://steveslevinski.me/', 'Read Steve’s research, publications, and account of his work.'],
    ['Sutton-SignWriting.io', 'https://www.sutton-signwriting.io/', 'Find Formal SignWriting, fonts, software packages, and developer tools.']
  ]) {
    const link = footer.getByRole('link', { name, exact: true });
    await expect(link).toHaveAttribute('href', url);
    expect(await link.getAttribute('target')).toBeNull();
    await expect(footer.getByRole('listitem').filter({ has: page.getByText(name, { exact: false }) })).toContainText(description);
  }
});

test('search and sharing point to the English homepage alone', async ({ page, request }) => {
  const root = 'https://office.signwriting.org/';
  await page.goto('/?country=IT');
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', root);
  const description = await page.locator('meta[name=description]').getAttribute('content');
  expect(description).toMatch(/stewards.*partner.*contact/i);
  for (const [property, value] of Object.entries({
    title: 'Sutton SignWriting Office', description: description!, url: root, type: 'website', locale: 'en_US'
  })) {
    await expect(page.locator(`meta[property="og:${property}"]`)).toHaveAttribute('content', value);
  }
  const image = await page.locator('meta[property="og:image"]').getAttribute('content');
  expect(image).toMatch(/^https:\/\/office\.signwriting\.org\//);
  expect(await page.evaluate(async path => {
    const preview = new Image();
    preview.src = path;
    await preview.decode();
    return preview.naturalWidth;
  }, new URL(image!).pathname)).toBeGreaterThanOrEqual(1200);

  const robots = await (await request.get('/robots.txt')).text();
  expect(robots).toContain('User-agent: *');
  expect(robots).toContain('Allow: /');
  expect(robots).toContain('Sitemap: https://office.signwriting.org/sitemap.xml');
  const sitemap = await (await request.get('/sitemap.xml')).text();
  expect(await page.evaluate(xml => {
    const doc = new DOMParser().parseFromString(xml, 'application/xml');
    return Array.from(doc.querySelectorAll('urlset > url > loc'), loc => loc.textContent);
  }, sitemap)).toEqual([root]);
});

test('nested missing documents offer keyboard routes home and to Contact', async ({ page, request }) => {
  const missing = '/archive/documents/missing.pdf';
  const response = await page.goto(missing);
  expect(response?.status()).toBe(404);
  await expect(page).toHaveURL(missing);
  expect(await response?.text()).toBe(await (await request.get('/404.html')).text());
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
  await page.getByRole('link', { name: 'Home' }).press('Enter');
  await expect(page).toHaveURL('/');
  await page.goto(missing);
  await page.getByRole('link', { name: 'Contact' }).press('Enter');
  await expect(page).toHaveURL('/#contact');
  await expect(page.getByRole('heading', { name: 'Contact the Office' })).toBeInViewport();
});

test.describe('with JavaScript enabled', () => {
  test.use({ javaScriptEnabled: true });

  test('missing pages pass axe checks', async ({ page }) => {
    await page.goto('/archive/documents/missing.pdf');
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  });

  test('retired parameters and unknown fragments leave current navigation usable', async ({ page }) => {
    const url = '/?lang=es&callback=old#retired';
    await page.goto(url);
    await expect(page).toHaveURL(url);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Sutton SignWriting Office');
    await page.getByRole('navigation').getByRole('link', { name: 'Contact' }).click();
    await expect(page.getByRole('heading', { name: 'Contact the Office' })).toBeInViewport();
  });
});
