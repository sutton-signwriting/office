import { test, expect } from '@playwright/test';

test.describe('Static Office', () => {
  test.use({ javaScriptEnabled: false });

  test('serves the complete homepage and working section links without JavaScript', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', 'https://office.signwriting.org/');
    await expect(page.locator('h1')).toHaveText(/Sutton SignWriting\s*Office/);
    await expect(page.locator('#stewards h3')).toHaveText(['Valerie Sutton', 'Adam Frost', 'Steve Slevinski']);
    await expect(page.locator('footer a')).toHaveCount(3);
    for (const link of await page.locator('a[href^="#"]').all()) {
      await expect(page.locator((await link.getAttribute('href'))!)).toHaveCount(1);
    }
    await page.locator('summary').click();
    await expect(page.getByText('Brazilian Sign Language', { exact: false })).toBeVisible();
    await expect(page.getByRole('searchbox')).toHaveCount(0);
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => Array.from(document.images).every(img => img.naturalWidth > 0))).toBeTruthy();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
  });

  test('shows topic addresses and excludes retired contact and account links', async ({ page }) => {
    await page.goto('/');
    const links = page.locator('#contact a');
    await expect(links).toHaveCount(8);
    await expect(links.first()).toHaveText('office@signwriting.org');
    for (const link of await links.all()) {
      const url = new URL((await link.getAttribute('href'))!);
      expect(url.protocol).toBe('mailto:');
      expect(url.pathname).toBe(await link.innerText());
      expect(url.searchParams.get('subject')).toBeTruthy();
    }
    expect(await page.content()).not.toMatch(/(?:steve|register)@signwriting\.org|ISWA 2026|auth\/callback|#bots/);
  });
});

test('country links, searches and clearing a search work', async ({ page }) => {
  await page.goto('/?country=BR&lang=pt#places');
  const input = page.getByRole('searchbox');
  await expect(input).toHaveValue('Brazil');
  const rows = page.locator('[data-code]:visible');
  await expect(rows).toHaveCount(1);
  await expect(rows).toContainText('Urubú-Kaapor');
  await input.fill('quebec');
  await expect(rows).toHaveCount(1);
  await expect(rows).toContainText('Canada');
  await input.fill('no such place');
  await expect(page.getByRole('status')).toContainText('No matches');
  await input.clear();
  await expect(rows).toHaveCount(102);
});
