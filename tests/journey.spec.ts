import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

test('print keeps addresses and web destinations and omits interactive controls', async ({ page }) => {
  await page.goto('/');
  // The directory is included in print only when the reader has opened it.
  await page.locator('summary').click();
  await page.emulateMedia({ media: 'print' });
  await expect(page.getByRole('navigation')).toBeHidden();
  await expect(page.locator('summary')).toBeHidden();
  await expect(page.getByRole('heading', { level: 2 })).toHaveCount(5);
  await expect(page.getByRole('region', { name: 'Contact the Office' }).getByRole('link', { name: /@signwriting.org/ })).toHaveCount(8);
  for (const link of await page.locator('a[href^="https:"]').all()) {
    await expect(link).toBeVisible();
    expect(await link.evaluate(a => getComputedStyle(a, '::after').content)).toContain(await link.getAttribute('href'));
  }
});

async function expectNoHorizontalOverflow(page: Page) {
  const { scrollWidth, clientWidth } = await page.evaluate(() => {
    const { scrollWidth, clientWidth } = document.documentElement;
    return { scrollWidth, clientWidth };
  });
  expect(scrollWidth).toBe(clientWidth);
}

const widths = [320, 375, 768, 1024, 1440];

test('the complete Office journey works without scripts', async ({ page }) => {
  await page.goto('/');
  const links = page.getByRole('link');
  await expect(links.first()).toHaveAccessibleName('Skip to main content');
  await expect(links.last()).toHaveAccessibleName('Sutton-SignWriting.io');
  const nav = page.getByRole('navigation').getByRole('link');
  await expect(nav).toHaveText(['Stewards', 'Work with us', 'Contact', 'International']);
  expect(await nav.evaluateAll(items => items.map(a => a.getAttribute('href'))))
    .toEqual(['#stewards', '#work', '#contact', '#places']);
  await expect(page.locator('h1, h2')).toHaveText([
    'Sutton SignWriting Office', 'Three Stewards', 'Work with us',
    'Contact the Office', 'International', 'Around SignWriting'
  ]);
  await page.evaluate(() => document.fonts.ready);
  for (const width of widths) {
    await page.setViewportSize({ width, height: 800 });
    for (const link of await nav.all()) await expect(link).toBeInViewport({ ratio: 1 });
    for (const open of [true, false]) {
      await page.locator('summary').press('Enter');
      await expect(page.getByRole('heading', { name: 'Zimbabwe' })).toBeVisible({ visible: open });
      await expectNoHorizontalOverflow(page);
    }
    await page.evaluate(() => window.scrollTo(0, 0));
  }
});

test.describe('enhanced directory', () => {
  test.use({ javaScriptEnabled: true, reducedMotion: 'reduce' });

  test('keyboard focus stays visible on the Clear button', async ({ page }) => {
    await page.goto('/');
    await page.locator('summary').press('Enter');
    for (const role of ['combobox', 'searchbox', 'button'] as const) {
      await page.keyboard.press('Tab');
      const control = page.getByRole(role);
      await expect(control).toBeFocused();
      await expect(control).toBeInViewport();
      await expect(control).toHaveCSS('outline-style', 'solid');
    }
    const ring = await page.getByRole('button').evaluate(button => getComputedStyle(button).outlineColor);
    expect(ring).toBe('rgb(5, 104, 96)');
  });

  test('the directory reflows with longer right-to-left labels and double text size', async ({ page }) => {
    await page.goto('/');
    await page.locator('summary').press('Enter');
    await page.evaluate(() => {
      document.documentElement.dir = 'rtl';
      document.documentElement.style.fontSize = '200%';
      document.querySelector('nav a')!.textContent = 'التعرّف على المسؤولين الثلاثة';
    });
    await page.evaluate(() => document.fonts.ready);
    for (const width of widths) {
      await page.setViewportSize({ width, height: 800 });
      await expectNoHorizontalOverflow(page);
      const [sign, writing] = await page.getByRole('img').locator('img').evaluateAll(images =>
        images.map(image => image.getBoundingClientRect().left));
      expect(sign).toBeLessThan(writing);
    }
  });

  test('open and closed directory pass axe and reflow with reduced motion', async ({ page, isMobile }) => {
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    for (const width of widths.filter(w => (w < 768) === isMobile)) {
      await page.setViewportSize({ width, height: 800 });
      for (const open of [true, false]) {
        const summary = page.locator('summary');
        if (isMobile) await summary.tap();
        else await summary.click();
        await expect(page.getByRole('searchbox')).toBeVisible({ visible: open });
        await expectNoHorizontalOverflow(page);
        expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
        const { violations } = await new AxeBuilder({ page }).analyze();
        expect(violations, `width ${width}, open ${open}`).toEqual([]);
      }
    }
  });
});

test('wide screens align contact topics with the Stewards and give each address a comfortable target', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  const contacts = page.getByRole('region', { name: 'Contact the Office' }).getByRole('link');
  const profiles = page.getByRole('region', { name: 'Three Stewards' }).getByRole('article');
  for (let i = 0; i < 3; i++) {
    const address = await contacts.nth(i).boundingBox();
    expect(address?.x).toEqual((await profiles.nth(i).boundingBox())?.x);
    expect(address?.height).toBeGreaterThanOrEqual(44);
  }
});

test.describe('cold visit', () => {
  test.use({ javaScriptEnabled: true });

  test('reading and filtering stay local, under 500 KB and free of stored data', async ({ page, context }) => {
    const requests: URL[] = [];
    page.on('request', request => requests.push(new URL(request.url())));
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    await page.locator('summary').click();
    await page.getByRole('searchbox').fill('ASL');
    await expect(page.getByRole('status')).toHaveText('2 countries');
    expect([...new Set(requests.map(url => url.origin))]).toEqual([new URL(page.url()).origin]);
    const sizes = await page.evaluate(() =>
      [...performance.getEntriesByType('navigation'), ...performance.getEntriesByType('resource')]
        .map(entry => (entry as PerformanceResourceTiming).transferSize));
    expect(sizes.length).toBeGreaterThan(1);
    expect(sizes.reduce((total, size) => total + size, 0)).toBeLessThan(500_000);
    expect(await context.cookies()).toEqual([]);
    expect(await page.evaluate(async () => [
      localStorage.length, sessionStorage.length, (await indexedDB.databases()).length,
      (await caches.keys()).length, (await navigator.serviceWorker.getRegistrations()).length
    ])).toEqual([0, 0, 0, 0, 0]);
  });
});

test('a printed missing page includes both recovery destinations', async ({ page }) => {
  await page.goto('/missing/page');
  await page.emulateMedia({ media: 'print' });
  for (const [name, url] of [
    ['Home', 'https://office.signwriting.org/'],
    ['Contact the Office', 'https://office.signwriting.org/#contact']
  ]) {
    const link = page.getByRole('link', { name });
    await expect(link).toBeVisible();
    expect(await link.evaluate(a => getComputedStyle(a, '::after').content)).toContain(url);
  }
});
