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

test('visitors can select and activate each contact topic in order', async ({ page, isMobile }) => {
  if (isMobile) await page.setViewportSize({ width: 320, height: 640 });
  const topics = [
    ['General inquiries', 'office@signwriting.org'],
    ['Help with SignWriting', 'help@signwriting.org'],
    ['Teaching and learning', 'education@signwriting.org'],
    ['Research collaboration', 'research@signwriting.org'],
    ['Institutional partnerships', 'partnerships@signwriting.org'],
    ['Funding and grants', 'funding@signwriting.org'],
    ['Translations and corrections', 'translations@signwriting.org'],
    ['Private security reports', 'security@signwriting.org', 'Private security report']
  ];
  await page.goto('/');
  await page.getByRole('link', { name: 'Contact the Office' }).press('Enter');
  const contact = page.getByRole('region', { name: 'Contact the Office' });
  await expect(contact).toContainText(
    'Steve Slevinski coordinates correspondence for the Office. If you’re unsure where to begin, write to office@signwriting.org.'
  );
  const items = contact.getByRole('listitem');
  await expect(items).toHaveCount(8);
  const cdpSession = await page.context().newCDPSession(page);
  await cdpSession.send('Page.enable');
  const requests: string[] = [];
  cdpSession.on('Page.frameRequestedNavigation', ({ url }) => requests.push(url));
  for (const [index, [topic, address, subject = topic]] of topics.entries()) {
    const item = items.nth(index);
    await expect(item.getByText(topic, { exact: true })).toBeVisible();
    const link = item.getByRole('link', { name: address, exact: true });
    await expect(link).toHaveText(address);
    await page.keyboard.press('Tab');
    await expect(link).toBeFocused();
    await page.keyboard.press('Enter');
    await expect.poll(() => requests[index]).toBe(await link.getAttribute('href'));
    const target = new URL(requests[index]);
    expect(target.protocol + target.pathname).toBe('mailto:' + address);
    expect([...target.searchParams]).toEqual([['subject', subject]]);
    expect(target.hash).toBe('');
    expect(target.search).toBe(`?subject=${encodeURIComponent(subject)}`);
    await link.selectText();
    expect(await page.evaluate(() => window.getSelection()?.toString())).toBe(address);
  }
  expect(await page.evaluate(() => document.body.scrollWidth <= innerWidth)).toBe(true);
  expect(new Set(requests.map(url => new URL(url).pathname)).size).toBe(8);
  await expect(items.last()).toContainText('Please leave passwords and other credentials out of your message');
});
