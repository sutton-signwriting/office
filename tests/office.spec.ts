import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('visitors can identify the Office and its mission', async ({ page }) => {
  await page.goto('/');
  const main = page.getByRole('main');
  await expect(main.getByRole('heading', { level: 1, name: 'Sutton SignWriting Office' })).toBeVisible();
  await expect(main.getByText(
    'We connect people and institutions working to teach, research, develop and preserve Sutton SignWriting.',
    { exact: true }
  )).toBeVisible();
});

test('general inquiries reach a selectable address with only a subject', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Contact the Office' }).click();
  await expect(page).toHaveURL('/#contact');
  const heading = page.getByRole('heading', { level: 2, name: 'Contact the Office' });
  await expect(heading).toBeInViewport();
  const address = page.getByRole('link', { name: 'office@signwriting.org' });
  await expect(address).toBeInViewport();
  await expect(address).toHaveAttribute('href', 'mailto:office@signwriting.org?subject=General%20inquiries');
  await address.selectText();
  expect(await page.evaluate(() => window.getSelection()?.toString())).toBe('office@signwriting.org');
  expect(await page.evaluate(() => document.body.scrollWidth <= innerWidth)).toBe(true);
});

test('keyboard users can skip to main and reach the email link', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Skip to main content' });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();
  await page.keyboard.press('Tab');
  const action = page.getByRole('link', { name: 'Contact the Office' });
  await expect(action).toBeFocused();
  await expect(action).toHaveCSS('outline-style', 'solid');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { level: 2, name: 'Contact the Office' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'office@signwriting.org' })).toBeFocused();
});

test.describe('automated accessibility review', () => {
  test.use({ javaScriptEnabled: true });

  test('the Office page passes axe checks', async ({ page }) => {
    await page.goto('/');
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations).toEqual([]);
  });
});
